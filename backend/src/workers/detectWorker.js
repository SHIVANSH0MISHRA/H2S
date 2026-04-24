const { Worker } = require('bullmq');
const Redis = require('ioredis');
const fs = require('fs').promises;
require('dotenv').config();

const { generatePhash, hammingDistance, confidenceScore } = require('../lib/phash');
const { extractWatermark } = require('../lib/watermark');
const { connectDB } = require('../db/client');
const Asset = require('../models/Asset');
const Detection = require('../models/Detection');

const redis = new Redis(process.env.REDIS_URL, { maxRetriesPerRequest: null });

const detectWorker = new Worker('detect-queue', async job => {
  const { filePath } = job.data;
  
  await connectDB();
  
  try {
    const suspiciousBuffer = await fs.readFile(filePath);
    const queryPhash = await generatePhash(suspiciousBuffer);
    
    const assets = await Asset.find({});
    
    let bestMatch = null;
    let minDistance = 65; 
    let bestConfidence = 0;
    
    for (const asset of assets) {
      if (!asset.phash) continue;
      const dist = hammingDistance(queryPhash, asset.phash);
      if (dist < minDistance) {
        minDistance = dist;
        bestMatch = asset;
        bestConfidence = confidenceScore(queryPhash, asset.phash);
      }
    }
    
    const watermarkFound = await extractWatermark(suspiciousBuffer);
    
    let matchedAssetId = null;
    if (bestMatch && bestConfidence > 50) {
      matchedAssetId = bestMatch._id;
    }
    
    const detection = new Detection({
      queryImagePath: filePath,
      matchedAsset: matchedAssetId,
      confidenceScore: bestConfidence,
      watermarkFound,
      hammingDistance: minDistance,
      status: 'completed'
    });
    
    await detection.save();
    
    await redis.del('cache:detections');

    return {
      matchedAssetId,
      confidenceScore: bestConfidence,
      watermarkFound,
      hammingDistance: minDistance,
      detectionId: detection._id
    };
  } catch (err) {
    console.error('DetectWorker Error:', err);
    throw err;
  }
}, { connection: redis });

detectWorker.on('completed', job => {
  console.log(`Detect Job ${job.id} completed!`);
});

detectWorker.on('failed', (job, err) => {
  console.error(`Detect Job ${job.id} failed with ${err.message}`);
});
