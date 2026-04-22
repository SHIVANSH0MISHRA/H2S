const sharp = require('sharp');

function getDCT(signal) {
  const size = signal.length;
  // 1D DCT on rows
  const temp = [];
  for (let i = 0; i < size; i++) {
    const row = [];
    for (let u = 0; u < size; u++) {
      let sum = 0;
      for (let x = 0; x < size; x++) {
        sum += signal[i][x] * Math.cos(((2 * x + 1) * u * Math.PI) / (2 * size));
      }
      let au = (u === 0) ? Math.sqrt(1 / size) : Math.sqrt(2 / size);
      row.push(au * sum);
    }
    temp.push(row);
  }

  // 1D DCT on cols
  const result = [];
  for (let u = 0; u < size; u++) {
    const row = [];
    for (let v = 0; v < size; v++) {
      let sum = 0;
      for (let y = 0; y < size; y++) {
        sum += temp[y][v] * Math.cos(((2 * y + 1) * u * Math.PI) / (2 * size));
      }
      let au = (u === 0) ? Math.sqrt(1 / size) : Math.sqrt(2 / size);
      row.push(au * sum);
    }
    result.push(row);
  }
  return result;
}

async function generatePhash(imageBuffer) {
  // Resize image to 32x32 pixels (grayscale)
  const { data } = await sharp(imageBuffer)
    .resize(32, 32, { fit: 'fill' })
    .grayscale()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const signal = [];
  for (let i = 0; i < 32; i++) {
    const row = [];
    for (let j = 0; j < 32; j++) {
      row.push(data[i * 32 + j]);
    }
    signal.push(row);
  }

  // Apply DCT
  const dctMatrix = getDCT(signal);

  // Take top-left 8x8 of DCT output (low frequencies)
  const dct8x8 = [];
  for (let i = 0; i < 8; i++) {
    for (let j = 0; j < 8; j++) {
      dct8x8.push(dctMatrix[i][j]);
    }
  }

  // Compute mean of the 64 values. (ignoring 0,0 DC value is standard for pHash)
  let sum = 0;
  for (let i = 1; i < 64; i++) {
    sum += dct8x8[i];
  }
  const mean = sum / 63;

  // Each of 64 bits = 1 if value > mean, else 0
  let hashBinary = '';
  for (let i = 0; i < 64; i++) {
    hashBinary += dct8x8[i] > mean ? '1' : '0';
  }

  // Return as 16-character hex string
  let hexString = BigInt('0b' + hashBinary).toString(16).padStart(16, '0');
  return hexString;
}

function hammingDistance(hash1, hash2) {
  const bin1 = BigInt('0x' + hash1).toString(2).padStart(64, '0');
  const bin2 = BigInt('0x' + hash2).toString(2).padStart(64, '0');
  let distance = 0;
  for (let i = 0; i < 64; i++) {
    if (bin1[i] !== bin2[i]) {
      distance++;
    }
  }
  return distance;
}

function confidenceScore(hash1, hash2) {
  const distance = hammingDistance(hash1, hash2);
  return (1 - distance / 64) * 100;
}

module.exports = {
  generatePhash,
  hammingDistance,
  confidenceScore
};
