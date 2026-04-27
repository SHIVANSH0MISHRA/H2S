require('dotenv').config();

const express = require('express');
const cors    = require('cors');
const path    = require('path');
const fs      = require('fs');
const http    = require('http');
const { WebSocketServer } = require('ws');

const { connectDB, mongoose } = require('./db/client');
const Asset     = require('./models/Asset');
const Detection = require('./models/Detection');
const auth      = require('./middleware/auth');

const app = express();

// Validate required env vars
const REQUIRED_ENV = ['MONGODB_URI', 'REDIS_URL', 'JWT_ACCESS_SECRET', 'JWT_REFRESH_SECRET'];
const missingEnv = REQUIRED_ENV.filter(k => !process.env[k]);
if (missingEnv.length > 0) {
  console.error(`[startup] Missing required environment variables: ${missingEnv.join(', ')}`);
  process.exit(1);
}

// Ensure upload directories exist
['originals', 'queries', 'protected'].forEach(d => {
  fs.mkdirSync(path.join(process.cwd(), 'uploads', d), { recursive: true });
});
console.log('[startup] Upload directories ensured: uploads/originals, uploads/queries, uploads/protected');

// Issue #7 — restrict CORS to known frontend origin (set CORS_ORIGIN in env)
app.use(cors({ origin: process.env.CORS_ORIGIN || 'http://localhost:3000' }));
app.use(express.json());
app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

// Shared Redis + Queues
const { Queue } = require('bullmq');
const Redis     = require('ioredis');

const sharedRedis = new Redis(process.env.REDIS_URL, { maxRetriesPerRequest: null });
sharedRedis.once('ready', () => {
  sharedRedis.config('SET', 'maxmemory-policy', 'noeviction').catch(err =>
    console.warn('[Redis] Could not set maxmemory-policy:', err.message)
  );
});

const protectQueue = new Queue('protect-queue', { connection: sharedRedis });
const detectQueue  = new Queue('detect-queue',  { connection: sharedRedis });

app.locals.protectQueue = protectQueue;
app.locals.detectQueue  = detectQueue;
app.locals.sharedRedis  = sharedRedis;

// Routes
app.use(require('./routes/auth'));
app.use(require('./routes/upload'));
app.use(require('./routes/detect'));

// Protected routes
app.get('/api/job/:jobId', auth, async (req, res) => {
  const { jobId } = req.params;
  let job = await protectQueue.getJob(jobId);
  if (!job) job = await detectQueue.getJob(jobId);
  if (!job) return res.status(404).json({ error: 'Job not found' });
  const state = await job.getState();
  if (state === 'completed') return res.json({ status: state, result: job.returnvalue });
  if (state === 'failed')    return res.json({ status: state, error: job.failedReason });
  return res.json({ status: state });
});

app.get('/api/assets', auth, async (req, res) => {
  try {
    const cached = await sharedRedis.get(`cache:assets:${req.user.userId}`);
    if (cached) return res.json(JSON.parse(cached));
    const assets = await Asset.find({ userId: req.user.userId }).sort({ uploadedAt: -1 }).lean();
    await sharedRedis.set(`cache:assets:${req.user.userId}`, JSON.stringify(assets), 'EX', 300);
    return res.json(assets);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

app.get('/api/detections', auth, async (req, res) => {
  try {
    const cached = await sharedRedis.get(`cache:detections:${req.user.userId}`);
    if (cached) return res.json(JSON.parse(cached));
    // Issue #2 — filter by userId so users only see their own detections
    const detections = await Detection.find({ userId: req.user.userId })
      .populate('matchedAsset', 'filename fileType userId')
      .sort({ detectedAt: -1 })
      .lean();
    await sharedRedis.set(`cache:detections:${req.user.userId}`, JSON.stringify(detections), 'EX', 300);
    return res.json(detections);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// WebSocket server — per-user connections keyed by userId
const server = http.createServer(app);
const wss    = new WebSocketServer({ server, path: '/ws' });

// Global map shared with detectWorker via global.wsClients
global.wsClients = new Map();

wss.on('connection', (ws, req) => {
  // Client must send { type: 'AUTH', token: '<accessToken>' } as first message
  ws.once('message', (raw) => {
    try {
      const { verifyAccess } = require('./lib/jwt');
      const msg = JSON.parse(raw);
      if (msg.type !== 'AUTH' || !msg.token) { ws.close(4001, 'Unauthorized'); return; }
      const payload = verifyAccess(msg.token);
      const userId  = String(payload.userId);
      global.wsClients.set(userId, ws);
      ws.send(JSON.stringify({ type: 'AUTH_OK', userId }));
      console.log(`[WS] User ${payload.username} connected`);

      ws.on('close', () => {
        global.wsClients.delete(userId);
        console.log(`[WS] User ${payload.username} disconnected`);
      });
    } catch {
      ws.close(4001, 'Unauthorized');
    }
  });
});

const start = async () => {
  try {
    await connectDB();
    const port = process.env.PORT || 3001;
    server.listen(port, '0.0.0.0', () => console.log(`Server listening on ${port}`));

    const gracefulShutdown = async (signal) => {
      console.log(`Received ${signal}. Shutting down...`);
      server.close();
      wss.close();
      await protectQueue.close();
      await detectQueue.close();
      await sharedRedis.quit();
      await mongoose.disconnect();
      process.exit(0);
    };
    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.on('SIGINT',  () => gracefulShutdown('SIGINT'));
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

start();
