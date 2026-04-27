const mongoose = require('mongoose');

const detectionSchema = new mongoose.Schema({
  userId:          { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true },
  queryFilename:   { type: String, required: true },
  matchedAsset:    { type: mongoose.Schema.Types.ObjectId, ref: 'Asset', default: null },
  confidenceScore: { type: Number },
  watermarkFound:  { type: String, default: null },
  hammingDistance: { type: Number },
  status:          { type: String, enum: ['pending', 'completed', 'failed'], default: 'pending' },
}, { timestamps: { createdAt: 'detectedAt', updatedAt: false } });

module.exports = mongoose.model('Detection', detectionSchema);
