const { Worker } = require('bullmq');
const Redis = require('ioredis');
const fs = require('fs').promises;
const path = require('path');
require('dotenv').config();

const { generatePhash } = require('../lib/phash');
const { embedWatermark } = require('../lib/watermark');
const { extractVideoFrames } = require('../lib/videoFrames');
const { connectDB } = require('../db/client');
const Asset = require('../models/Asset');

const redis = new Redis(process.env.REDIS_URL, { maxRetriesPerRequest: null });

const protectWorker = new Worker('protect-queue', async job => {
  const { filePath, userId = 'demo_user', filename, isVideo } = job.data;
  
  await connectDB();
  
  try {
    let frames = [];
    if (isVideo) {
      frames = await extractVideoFrames(filePath);
    } else {
      frames = [await fs.readFile(filePath)];
    }

    const results = [];
    let count = 0;

    for (const frameBuffer of frames) {
      const phash = await generatePhash(frameBuffer);
      const date = new Date().toISOString().split('T')[0];
      
      const fileType = isVideo ? 'video_frame' : 'image';
      
      const asset = new Asset({
        userId,
        filename,
        originalPath: filePath,
        phash,
        fileType
      });
      await asset.save();
      
      const payload = `USER:${userId}|ASSET:${asset._id}|${date}`;
      const watermarkedBuffer = await embedWatermark(frameBuffer, payload);
      
      const ext = isVideo ? '.png' : (path.extname(filename) || '.png');
      const frameFilename = isVideo ? `${path.basename(filename, path.extname(filename))}_frame${count}${ext}` : filename;
      const protectedPathAbsolute = path.join(process.cwd(), 'uploads', 'protected', frameFilename);
      
      await fs.writeFile(protectedPathAbsolute, watermarkedBuffer);
      
      const relativePath = `/uploads/protected/${frameFilename}`;
      
      asset.protectedPath = relativePath;
      asset.watermark = payload;
      await asset.save();
      
      results.push({
        assetId: asset._id,
        phash,
        watermarkedPath: relativePath
      });
      count++;
    }

    await redis.del('cache:assets');
    return isVideo ? results : results[0];
  } catch (err) {
    console.error('ProtectWorker Error:', err);
    throw err;
  }
}, { connection: redis });

protectWorker.on('completed', job => {
  console.log(`Protect Job ${job.id} completed!`);
});

protectWorker.on('failed', (job, err) => {
  console.error(`Protect Job ${job.id} failed with ${err.message}`);
});
