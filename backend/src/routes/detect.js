const express = require('express');
const multer = require('multer');
const path = require('path');

const router = express.Router();

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.join(process.cwd(), 'uploads', 'queries'))
  },
  filename: function (req, file, cb) {
    cb(null, file.originalname)
  }
});
const upload = multer({ storage: storage, limits: { fileSize: 100 * 1024 * 1024 } });

router.post('/api/detect', upload.single('file'), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' });

  const savePath = req.file.path;

  const job = await req.app.locals.detectQueue.add('detect', { filePath: savePath });

  return res.json({ jobId: job.id, status: 'pending' });
});

module.exports = router;
