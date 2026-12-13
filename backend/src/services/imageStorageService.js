const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const uploadDir = path.join(__dirname, '../../uploads');

function getCloudinaryConfig() {
  if (process.env.CLOUDINARY_URL) {
    try {
      const parsed = new URL(process.env.CLOUDINARY_URL);
      if (parsed.protocol === 'cloudinary:' && parsed.hostname && parsed.username && parsed.password) {
        return {
          cloudName: parsed.hostname,
          apiKey: decodeURIComponent(parsed.username),
          apiSecret: decodeURIComponent(parsed.password)
        };
      }
    } catch {
      // Fallback to explicit variables
    }
  }

  const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim();
  const apiKey = process.env.CLOUDINARY_API_KEY?.trim();
  const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim();

  if (cloudName && apiKey && apiSecret) {
    return { cloudName, apiKey, apiSecret };
  }

  return null;
}

function isCloudinaryConfigured() {
  return Boolean(getCloudinaryConfig());
}

async function uploadToCloudinary(file, folder = 'sharena/uploads') {
  const cfg = getCloudinaryConfig();
  if (!cfg) {
    throw new Error('Konfigurasi Cloudinary belum tersedia.');
  }

  const timestamp = Math.floor(Date.now() / 1000);
  const signaturePayload = `folder=${folder}&timestamp=${timestamp}${cfg.apiSecret}`;
  const signature = crypto.createHash('sha1').update(signaturePayload).digest('hex');

  const formData = new FormData();
  const mime = file.mimetype || 'image/jpeg';
  const filename = file.originalname || `sharena-${timestamp}.jpg`;
  const blob = new Blob([file.buffer], { type: mime });

  formData.append('file', blob, filename);
  formData.append('api_key', cfg.apiKey);
  formData.append('timestamp', String(timestamp));
  formData.append('folder', folder);
  formData.append('signature', signature);

  const endpoint = `https://api.cloudinary.com/v1_1/${cfg.cloudName}/image/upload`;
  const res = await fetch(endpoint, {
    method: 'POST',
    body: formData
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.secure_url) {
    const errMsg = data?.error?.message || `Status HTTP ${res.status}`;
    throw new Error(`Gagal mengunggah gambar ke Cloudinary: ${errMsg}`);
  }

  return {
    url: data.secure_url,
    storage: 'cloudinary',
    public_id: data.public_id
  };
}

function saveToLocalDisk(file) {
  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
  }

  const ext = path.extname(file.originalname || '.jpg').toLowerCase();
  const safeExt = ['.jpg', '.jpeg', '.png', '.webp'].includes(ext) ? ext : '.jpg';
  const filename = `sharena-${Date.now()}-${Math.round(Math.random() * 1e6)}${safeExt}`;
  const fullPath = path.join(uploadDir, filename);

  fs.writeFileSync(fullPath, file.buffer);

  return {
    url: `/uploads/${filename}`,
    storage: 'local'
  };
}

async function storeUploadedImage(file, folder = 'sharena/products') {
  if (isCloudinaryConfigured()) {
    return uploadToCloudinary(file, folder);
  }

  if (process.env.NODE_ENV === 'production') {
    console.warn(
      '[SHARENA Upload] CLOUDINARY_* belum dikonfigurasi di production. Menggunakan penyimpanan disk lokal yang bersifat sementara pada Render.'
    );
  }

  return saveToLocalDisk(file);
}

module.exports = {
  isCloudinaryConfigured,
  storeUploadedImage,
  uploadDir
};
