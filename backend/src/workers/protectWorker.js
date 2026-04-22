const { Worker } = require('bullmq');
const Redis = require('ioredis');
const fs = require('fs').promises;
const path = require('path');
const { v4: uuidv4 } = require('uuid');
require('dotenv').config();

const { generatePhash } = require('../lib/phash');
const { embedWatermark } = require('../lib/watermark');
const { extractVideoFrames } = require('../lib/videoFrames');
const db = require('../db/client');

const redis = new Redis(process.env.REDIS_URL, { maxRetriesPerRequest: null });

const protectWorker = new Worker('protect-queue', async job => {
  const { filePath, userId, filename, isVideo } = job.data;
  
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
      const assetId = uuidv4();
      const phash = await generatePhash(frameBuffer);
      const date = new Date().toISOString().split('T')[0];
      const payload = `USER:${userId}|ASSET:${assetId}|${date}`;
      
      const watermarkedBuffer = await embedWatermark(frameBuffer, payload);
      
      const ext = isVideo ? '.png' : (path.extname(filename) || '.png');
      const frameFilename = isVideo ? `${path.basename(filename, path.extname(filename))}_frame${count}${ext}` : filename;
      const protectedPath = path.join(__dirname, '../../../uploads/protected', frameFilename);
      
      await fs.writeFile(protectedPath, watermarkedBuffer);
      
      // Keep relative path for DB
      const relativePath = `/uploads/protected/${frameFilename}`;
      
      await db.query(
        `INSERT INTO assets (id, user_id, filename, original_path, protected_path, phash, watermark, file_type)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
        [assetId, userId, frameFilename, filePath, relativePath, phash, payload, isVideo ? 'video_frame' : 'image']
      );
      
      results.push({
        assetId,
        phash,
        watermarkedPath: relativePath
      });
      count++;
    }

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
