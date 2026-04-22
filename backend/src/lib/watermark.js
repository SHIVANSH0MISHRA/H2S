const sharp = require('sharp');

async function embedWatermark(imageBuffer, payload) {
  const { data, info } = await sharp(imageBuffer)
    .toColorspace('srgb')
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  // Convert payload string -> binary string
  let payloadBinary = '';
  for (let i = 0; i < payload.length; i++) {
    payloadBinary += payload.charCodeAt(i).toString(2).padStart(8, '0');
  }

  // Prepend 16-bit length header
  const lengthHeader = payloadBinary.length.toString(2).padStart(16, '0');
  const fullBinary = lengthHeader + payloadBinary;

  if (fullBinary.length > info.width * info.height) {
    throw new Error('Image too small to embed watermark payload');
  }

  // Embed into LSB of sequential pixel R-channel values (indices 0, 3, 6, ...)
  for (let i = 0; i < fullBinary.length; i++) {
    const bit = parseInt(fullBinary[i], 10);
    const pixelIndex = i * info.channels;
    
    let rValue = data[pixelIndex];
    rValue = (rValue & ~1) | bit;
    data[pixelIndex] = rValue;
  }

  return sharp(data, {
    raw: {
      width: info.width,
      height: info.height,
      channels: info.channels
    }
  }).png().toBuffer();
}

async function extractWatermark(imageBuffer) {
  try {
    const { data, info } = await sharp(imageBuffer)
      .toColorspace('srgb')
      .removeAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });

    // Read first 16 bits for length
    let lengthBinary = '';
    for (let i = 0; i < 16; i++) {
      const bit = data[i * info.channels] & 1;
      lengthBinary += bit;
    }
    const payloadLength = parseInt(lengthBinary, 2);

    if (payloadLength <= 0 || payloadLength > info.width * info.height - 16 || payloadLength % 8 !== 0) {
      return null;
    }

    // Read payload bits
    let payloadBinary = '';
    for (let i = 0; i < payloadLength; i++) {
      const bit = data[(16 + i) * info.channels] & 1;
      payloadBinary += bit;
    }

    // Convert binary -> string
    let payload = '';
    for (let i = 0; i < payloadLength; i += 8) {
      const byte = payloadBinary.slice(i, i + 8);
      payload += String.fromCharCode(parseInt(byte, 2));
    }

    return payload.startsWith('USER:') ? payload : null;
  } catch (error) {
    return null;
  }
}

module.exports = {
  embedWatermark,
  extractWatermark
};
