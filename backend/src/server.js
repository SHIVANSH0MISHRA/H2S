const fastify = require('fastify')({ logger: true });
const fastifyMultipart = require('@fastify/multipart');
const fastifyCors = require('@fastify/cors');
const fastifyStatic = require('@fastify/static');
const path = require('path');
const db = require('./db/client');
require('dotenv').config();

fastify.register(fastifyCors, {
  origin: '*'
});

fastify.register(fastifyMultipart, {
  limits: {
    fileSize: 100 * 1024 * 1024 // 100MB
  }
});

fastify.register(fastifyStatic, {
  root: path.join(__dirname, '../../uploads'),
  prefix: '/uploads/'
});

// Import queues for status endpoint
const { Queue } = require('bullmq');
const Redis = require('ioredis');

const uploadRoutes = require('./routes/upload');
const detectRoutes = require('./routes/detect');
fastify.register(uploadRoutes);
fastify.register(detectRoutes);

fastify.get('/api/job/:jobId', async (request, reply) => {
  const { jobId } = request.params;
  const connection = new Redis(process.env.REDIS_URL, { maxRetriesPerRequest: null });
  const protectQueue = new Queue('protect-queue', { connection });
  const detectQueue = new Queue('detect-queue', { connection });
  
  let queueUsed = protectQueue;
  let job = await protectQueue.getJob(jobId);
  if (!job) {
    job = await detectQueue.getJob(jobId);
    queueUsed = detectQueue;
  }

  if (!job) {
    return reply.code(404).send({ error: 'Job not found' });
  }

  const state = await job.getState();
  if (state === 'completed') {
    return { status: state, result: job.returnvalue };
  } else if (state === 'failed') {
    return { status: state, error: job.failedReason };
  } else {
    return { status: state };
  }
});

fastify.get('/api/assets', async (request, reply) => {
  try {
    const { rows } = await db.query('SELECT * FROM assets ORDER BY uploaded_at DESC');
    return rows;
  } catch (err) {
    return reply.code(500).send({ error: err.message });
  }
});

fastify.get('/api/detections', async (request, reply) => {
  try {
    const { rows } = await db.query(`
      SELECT d.*, a.filename as matched_filename, a.file_type
      FROM detections d 
      LEFT JOIN assets a ON d.matched_asset_id = a.id 
      ORDER BY d.detected_at DESC
    `);
    return rows;
  } catch (err) {
    return reply.code(500).send({ error: err.message });
  }
});

const start = async () => {
  try {
    // Ensure DB connection with retries for docker robustness
    let retries = 5;
    while (retries > 0) {
      try {
        await db.query('SELECT 1');
        break;
      } catch (err) {
        retries -= 1;
        fastify.log.info(`Waiting for PostgreSQL... ${retries} retries left`);
        await new Promise(resolve => setTimeout(resolve, 3000));
        if (retries === 0) throw err;
      }
    }
    fastify.log.info('Connected to PostgreSQL');

    const port = process.env.PORT || 3001;
    await fastify.listen({ port, host: '0.0.0.0' });
    fastify.log.info(`Server listening on ${port}`);
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

start();
