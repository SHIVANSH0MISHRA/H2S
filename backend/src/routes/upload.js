const express = require('express');
const multer = require('multer');
const path = require('path');
const auth = require('../middleware/auth');

const router = express.Router();

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, path.join(process.cwd(), 'uploads', 'originals')),
  filename:    (req, file, cb) => cb(null, `${Date.now()}_${file.originalname}`)
});
const upload = multer({ storage, limits: { fileSize: 100 * 1024 * 1024 } });

router.post('/api/protect', auth, upload.single('file'), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' });

  const filename = req.file.originalname;
  const isVideo  = /\.(mp4|mov|avi|webm)$/i.test(filename);
  const savePath = req.file.path;

  const job = await req.app.locals.protectQueue.add('protect', {
    filePath: savePath,
    userId:   req.user.userId,
    username: req.user.username,
    filename,
    isVideo,
  });

  return res.json({ jobId: job.id, status: 'pending' });
});

module.exports = router;
