const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const RefreshToken = require('../models/RefreshToken');

const ACCESS_SECRET  = process.env.JWT_ACCESS_SECRET;
const REFRESH_SECRET = process.env.JWT_REFRESH_SECRET;

function signAccess(payload) {
  return jwt.sign(payload, ACCESS_SECRET, { expiresIn: '15m' });
}

async function issueRefreshToken(userId) {
  const token = crypto.randomBytes(64).toString('hex');
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days
  await RefreshToken.create({ token, userId, expiresAt });
  return token;
}

async function rotateRefreshToken(oldToken) {
  const record = await RefreshToken.findOne({ token: oldToken, revoked: false });
  if (!record || record.expiresAt < new Date()) return null;
  await RefreshToken.updateOne({ _id: record._id }, { revoked: true });
  const newToken = await issueRefreshToken(record.userId);
  return { newToken, userId: record.userId };
}

function verifyAccess(token) {
  return jwt.verify(token, ACCESS_SECRET);
}

module.exports = { signAccess, issueRefreshToken, rotateRefreshToken, verifyAccess };
