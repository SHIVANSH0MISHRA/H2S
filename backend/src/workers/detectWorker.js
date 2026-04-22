const { Worker } = require('bullmq');
const Redis = require('ioredis');
const fs = require('fs').promises;
require('dotenv').config();

const { generatePhash, hammingDistance, confidenceScore } = require('../lib/phash');
const { extractWatermark } = require('../lib/watermark');
const db = require('../db/client');

const redis = new Redis(process.env.REDIS_URL, { maxRetriesPerRequest: null });

const detectWorker = new Worker('detect-queue', async job => {
  const { filePath } = job.data;
  
  try {
    const suspiciousBuffer = await fs.readFile(filePath);
    const queryPhash = await generatePhash(suspiciousBuffer);
    
    const { rows: assets } = await db.query('SELECT * FROM assets');
    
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
    
    // Extract LSB watermark
    const watermarkFound = await extractWatermark(suspiciousBuffer);
    
    let matchedAssetId = null;
    let status = 'completed';
    // Match only if reasonably similar
    if (bestMatch && bestConfidence > 50) {
      matchedAssetId = bestMatch.id;
    }
    
    const { rows: inserted } = await db.query(
      `INSERT INTO detections (query_image_path, matched_asset_id, confidence_score, watermark_found, hamming_distance, status)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [filePath, matchedAssetId, bestConfidence, watermarkFound, minDistance, status]
    );

    return {
      matchedAssetId,
      confidenceScore: bestConfidence,
      watermarkFound,
      hammingDistance: minDistance,
      detectionId: inserted[0].id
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
