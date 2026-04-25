const express = require('express');
const multer = require('multer');
const path = require('path');
const auth = require('../middleware/auth');

const router = express.Router();

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, path.join(process.cwd(), 'uploads', 'queries')),
  filename:    (req, file, cb) => cb(null, `${Date.now()}_${file.originalname}`)
});
const upload = multer({ storage, limits: { fileSize: 100 * 1024 * 1024 } });

router.post('/api/detect', auth, upload.single('file'), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' });

  const job = await req.app.locals.detectQueue.add('detect', {
    filePath:        req.file.path,
    queryFilename:   req.file.originalname,
    detectorUserId:  req.user.userId,
    detectorUsername: req.user.username,
  });

  return res.json({ jobId: job.id, status: 'pending' });
});

module.exports = router;
