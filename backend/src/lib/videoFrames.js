const ffmpeg = require('fluent-ffmpeg');
const path = require('path');
const fs = require('fs').promises;
const crypto = require('crypto');
const os = require('os');

async function extractVideoFrames(videoPath) {
  const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'vaultmark-'));
  
  return new Promise((resolve, reject) => {
    ffmpeg(videoPath)
      .on('end', async () => {
        try {
          const files = await fs.readdir(tempDir);
          files.sort();
          
          const buffers = [];
          for (const file of files) {
            if (file.endsWith('.png')) {
              const buf = await fs.readFile(path.join(tempDir, file));
              buffers.push(buf);
            }
          }
          
          // Cleanup
          for (const file of files) {
            await fs.unlink(path.join(tempDir, file));
          }
          await fs.rmdir(tempDir);
          
          resolve(buffers);
        } catch (e) {
          reject(e);
        }
      })
      .on('error', (err) => {
        reject(err);
      })
      .screenshots({
        count: 5,
        folder: tempDir,
        filename: 'frame-%i.png'
      });
  });
}

module.exports = { extractVideoFrames };
