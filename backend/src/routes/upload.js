const express = require('express');
const multer = require('multer');
const path = require('path');

const router = express.Router();

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.join(process.cwd(), 'uploads', 'originals'))
  },
  filename: function (req, file, cb) {
    cb(null, file.originalname)
  }
});
const upload = multer({ storage: storage, limits: { fileSize: 100 * 1024 * 1024 } });

router.post('/api/protect', upload.single('file'), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' });

  const filename = req.file.originalname;
  const isVideo = /\.(mp4|mov|avi|webm)$/i.test(filename);
  const savePath = req.file.path;

  const job = await req.app.locals.protectQueue.add('protect', {
    filePath: savePath,
    userId: 'demo_user',
    filename,
    isVideo
  });

  return res.json({ jobId: job.id, status: 'pending' });
});

module.exports = router;
