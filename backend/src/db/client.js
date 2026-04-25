const mongoose = require('mongoose');
require('dotenv').config();

let isConnected = false;

const connectDB = async () => {
  if (isConnected) return;

  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error('[MongoDB] MONGODB_URI is not set in environment');
    process.exit(1);
  }

  try {
    await mongoose.connect(uri, { dbName: 'vaultmark' });
    isConnected = true;
    console.log('[MongoDB] Connected to vaultmark');
  } catch (err) {
    console.error('[MongoDB] Connection failed:', err.message);
    process.exit(1);
  }

  mongoose.connection.on('disconnected', () => {
    isConnected = false;
    console.log('[MongoDB] Disconnected');
  });
};

module.exports = { connectDB, mongoose };
