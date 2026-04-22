const path = require('path');
const fs = require('fs');
const util = require('util');
const { pipeline } = require('stream');
const pump = util.promisify(pipeline);
const { Queue } = require('bullmq');
const Redis = require('ioredis');

async function detectRoutes(fastify, options) {
  const connection = new Redis(process.env.REDIS_URL, { maxRetriesPerRequest: null });
  const detectQueue = new Queue('detect-queue', { connection });

  fastify.post('/api/detect', async (request, reply) => {
    const data = await request.file();
    if (!data) {
      return reply.code(400).send({ error: 'No file uploaded' });
    }

    const filename = data.filename;
    const savePath = path.join(__dirname, '../../../uploads/queries', filename);

    await pump(data.file, fs.createWriteStream(savePath));

    const job = await detectQueue.add('detect', { filePath: savePath });

    return { jobId: job.id, status: 'pending' };
  });
}

module.exports = detectRoutes;
