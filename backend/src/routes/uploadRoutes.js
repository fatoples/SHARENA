const express = require('express');
const multer = require('multer');
const path = require('path');
const { authenticate } = require('../middleware/auth');
const { storeUploadedImage } = require('../services/imageStorageService');

const router = express.Router();

const ALLOWED_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp'];
const ALLOWED_MIMETYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 6
  },
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    const mimeOk = ALLOWED_MIMETYPES.includes((file.mimetype || '').toLowerCase());
    const extOk = !ext || ALLOWED_EXTENSIONS.includes(ext);

    if (mimeOk && extOk) {
      cb(null, true);
    } else {
      const err = new Error('Format gambar tidak didukung. Gunakan JPG, JPEG, PNG, atau WEBP.');
      err.statusCode = 400;
      cb(err);
    }
  }
});

router.post('/', authenticate, upload.single('image'), async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'File gambar wajib dipilih.'
      });
    }

    const folder = req.query.folder === 'avatars' ? 'sharena/avatars' : 'sharena/products';
    const result = await storeUploadedImage(req.file, folder);

    res.status(201).json({
      success: true,
      message: 'Gambar berhasil diunggah.',
      url: result.url,
      storage: result.storage
    });
  } catch (error) {
    next(error);
  }
});

router.post('/multiple', authenticate, upload.array('images', 6), async (req, res, next) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Pilih minimal satu file gambar.'
      });
    }

    const folder = req.query.folder === 'avatars' ? 'sharena/avatars' : 'sharena/products';
    const uploaded = [];
    for (const file of req.files) {
      const result = await storeUploadedImage(file, folder);
      uploaded.push(result.url);
    }

    res.status(201).json({
      success: true,
      message: `${uploaded.length} gambar berhasil diunggah.`,
      urls: uploaded
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
