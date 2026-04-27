const express = require('express');
const router = express.Router();
const rateLimit = require('express-rate-limit');
const User = require('../models/User');
const { signAccess, issueRefreshToken, rotateRefreshToken } = require('../lib/jwt');

// Issue #4 — brute-force protection: max 20 auth requests per IP per 15 minutes
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests, please try again later.' },
});

// Issue #11 — username validation: 3-30 chars, letters/numbers/underscores only
const USERNAME_RE = /^[a-z0-9_]{3,30}$/;

router.post('/api/auth/register', authLimiter, async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) return res.status(400).json({ error: 'username and password required' });

    const normalised = username.toLowerCase();
    if (!USERNAME_RE.test(normalised))
      return res.status(400).json({ error: 'Username must be 3-30 characters (letters, numbers, underscores)' });
    if (password.length < 6) return res.status(400).json({ error: 'Password must be at least 6 characters' });

    const exists = await User.findOne({ username: normalised });
    if (exists) return res.status(409).json({ error: 'Username already taken' });

    const user = await User.create({ username: normalised, password });
    const accessToken  = signAccess({ userId: user._id, username: user.username });
    const refreshToken = await issueRefreshToken(user._id);

    return res.status(201).json({ accessToken, refreshToken, username: user.username, userId: user._id });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.post('/api/auth/login', authLimiter, async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) return res.status(400).json({ error: 'username and password required' });

    const user = await User.findOne({ username: username.toLowerCase() });
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });

    const valid = await user.comparePassword(password);
    if (!valid) return res.status(401).json({ error: 'Invalid credentials' });

    const accessToken  = signAccess({ userId: user._id, username: user.username });
    const refreshToken = await issueRefreshToken(user._id);

    return res.json({ accessToken, refreshToken, username: user.username, userId: user._id });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.post('/api/auth/refresh', authLimiter, async (req, res) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) return res.status(400).json({ error: 'refreshToken required' });

    const result = await rotateRefreshToken(refreshToken);
    if (!result) return res.status(401).json({ error: 'Refresh token invalid or expired' });

    const User = require('../models/User');
    const user = await User.findById(result.userId);
    if (!user) return res.status(401).json({ error: 'User not found' });

    const accessToken = signAccess({ userId: user._id, username: user.username });
    // Issue #10 — include username & userId so the frontend never needs to decode the JWT payload
    return res.json({ accessToken, refreshToken: result.newToken, username: user.username, userId: user._id });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.post('/api/auth/logout', async (req, res) => {
  try {
    const { refreshToken } = req.body;
    if (refreshToken) {
      const RefreshToken = require('../models/RefreshToken');
      await RefreshToken.updateOne({ token: refreshToken }, { revoked: true });
    }
    return res.json({ ok: true });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

module.exports = router;
