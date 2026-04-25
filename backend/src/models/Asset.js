const mongoose = require('mongoose');

const assetSchema = new mongoose.Schema({
  userId:        { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  filename:      { type: String, required: true },
  protectedPath: { type: String, default: null },
  phash:         { type: String, index: true },
  watermark:     { type: String },
  fileType:      { type: String, enum: ['image', 'video', 'video_frame'], default: 'image' },
}, { timestamps: { createdAt: 'uploadedAt', updatedAt: false } });

module.exports = mongoose.model('Asset', assetSchema);
