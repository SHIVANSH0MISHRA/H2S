const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { signAccess, issueRefreshToken, rotateRefreshToken } = require('../lib/jwt');

router.post('/api/auth/register', async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) return res.status(400).json({ error: 'username and password required' });
    if (password.length < 6) return res.status(400).json({ error: 'Password must be at least 6 characters' });

    const exists = await User.findOne({ username: username.toLowerCase() });
    if (exists) return res.status(409).json({ error: 'Username already taken' });

    const user = await User.create({ username, password });
    const accessToken  = signAccess({ userId: user._id, username: user.username });
    const refreshToken = await issueRefreshToken(user._id);

    return res.status(201).json({ accessToken, refreshToken, username: user.username, userId: user._id });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.post('/api/auth/login', async (req, res) => {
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

router.post('/api/auth/refresh', async (req, res) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) return res.status(400).json({ error: 'refreshToken required' });

    const result = await rotateRefreshToken(refreshToken);
    if (!result) return res.status(401).json({ error: 'Refresh token invalid or expired' });

    const User = require('../models/User');
    const user = await User.findById(result.userId);
    if (!user) return res.status(401).json({ error: 'User not found' });

    const accessToken = signAccess({ userId: user._id, username: user.username });
    return res.json({ accessToken, refreshToken: result.newToken });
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
