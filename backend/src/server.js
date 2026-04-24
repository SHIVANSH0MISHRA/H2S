require('dotenv').config();

const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const { connectDB, mongoose } = require('./db/client');
const Asset = require('./models/Asset');
const Detection = require('./models/Detection');

const app = express();

// Validate required env vars
const REQUIRED_ENV = ['MONGODB_URI', 'REDIS_URL'];
const missingEnv = REQUIRED_ENV.filter(k => !process.env[k]);
if (missingEnv.length > 0) {
  console.error(`[startup] Missing required environment variables: ${missingEnv.join(', ')}`);
  process.exit(1);
}

// Ensure upload directories exist
const UPLOAD_DIRS = ['originals', 'queries', 'protected'].map(d =>
  path.join(process.cwd(), 'uploads', d)
);
UPLOAD_DIRS.forEach(dir => fs.mkdirSync(dir, { recursive: true }));
console.log('[startup] Upload directories ensured:', UPLOAD_DIRS.map(d => path.relative(process.cwd(), d)).join(', '));

app.use(cors({ origin: '*' }));
app.use(express.json());
app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

// Shared Redis + Queues
const { Queue } = require('bullmq');
const Redis = require('ioredis');

const sharedRedis = new Redis(process.env.REDIS_URL, { maxRetriesPerRequest: null });
// Enforce noeviction so BullMQ jobs are never silently dropped
sharedRedis.once('ready', () => {
  sharedRedis.config('SET', 'maxmemory-policy', 'noeviction').catch(err =>
    console.warn('[Redis] Could not set maxmemory-policy:', err.message)
  );
});
const protectQueue = new Queue('protect-queue', { connection: sharedRedis });
const detectQueue  = new Queue('detect-queue',  { connection: sharedRedis });

app.locals.protectQueue = protectQueue;
app.locals.detectQueue = detectQueue;
app.locals.sharedRedis = sharedRedis;

const uploadRoutes = require('./routes/upload');
const detectRoutes = require('./routes/detect');
app.use(uploadRoutes);
app.use(detectRoutes);

app.get('/api/job/:jobId', async (req, res) => {
  const { jobId } = req.params;
  let job = await protectQueue.getJob(jobId);
  if (!job) job = await detectQueue.getJob(jobId);
  if (!job) return res.status(404).json({ error: 'Job not found' });
  const state = await job.getState();
  if (state === 'completed') return res.json({ status: state, result: job.returnvalue });
  if (state === 'failed')    return res.json({ status: state, error: job.failedReason });
  return res.json({ status: state });
});

app.get('/api/assets', async (req, res) => {
  try {
    const cachedAssets = await sharedRedis.get('cache:assets');
    if (cachedAssets) {
      console.log('Serving /api/assets from Redis cache');
      return res.json(JSON.parse(cachedAssets));
    }

    console.log('Serving /api/assets from MongoDB');
    const assets = await Asset.find({}).sort({ uploadedAt: -1 }).lean();
    
    await sharedRedis.set('cache:assets', JSON.stringify(assets), 'EX', 300);
    return res.json(assets);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

app.get('/api/detections', async (req, res) => {
  try {
    const cachedDetections = await sharedRedis.get('cache:detections');
    if (cachedDetections) {
      console.log('Serving /api/detections from Redis cache');
      return res.json(JSON.parse(cachedDetections));
    }

    console.log('Serving /api/detections from MongoDB');
    const detections = await Detection.find({})
      .populate('matchedAsset', 'filename fileType')
      .sort({ detectedAt: -1 })
      .lean();

    await sharedRedis.set('cache:detections', JSON.stringify(detections), 'EX', 300);
    return res.json(detections);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

const start = async () => {
  try {
    await connectDB();
    const port = process.env.PORT || 3001;
    const server = app.listen(port, '0.0.0.0', () => {
      console.log(`Server listening on ${port}`);
    });
    
    const gracefulShutdown = async (signal) => {
      console.log(`Received ${signal}. Shutting down gracefully...`);
      server.close();
      await protectQueue.close();
      await detectQueue.close();
      await sharedRedis.quit();
      await mongoose.disconnect();
      console.log('Shutdown complete.');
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
