const path = require('path');
const fs = require('fs');
const util = require('util');
const { pipeline } = require('stream');
const pump = util.promisify(pipeline);
const { Queue } = require('bullmq');
const Redis = require('ioredis');

async function uploadRoutes(fastify, options) {
  // Create queue lazily inside route or globally
  const connection = new Redis(process.env.REDIS_URL, { maxRetriesPerRequest: null });
  const protectQueue = new Queue('protect-queue', { connection });

  fastify.post('/api/protect', async (request, reply) => {
    const data = await request.file();
    if (!data) {
      return reply.code(400).send({ error: 'No file uploaded' });
    }

    const filename = data.filename;
    const isVideo = /\.(mp4|mov|avi|webm)$/i.test(filename);
    const savePath = path.join(__dirname, '../../../uploads/originals', filename);

    await pump(data.file, fs.createWriteStream(savePath));

    const job = await protectQueue.add('protect', {
      filePath: savePath,
      userId: 'demo_user',
      filename,
      isVideo
    });

    return { jobId: job.id, status: 'pending' };
  });
}

module.exports = uploadRoutes;
