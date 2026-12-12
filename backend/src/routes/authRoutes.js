const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { authenticate } = require('../middleware/auth');
const { rateLimit } = require('../middleware/rateLimit');

const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 60,
  message: 'Terlalu banyak percobaan autentikasi. Silakan tunggu beberapa menit.'
});

router.post('/register', authRateLimiter, authController.register);
router.post('/login', authRateLimiter, authController.login);
router.post('/logout', authController.logout);
router.get('/me', authenticate, authController.getMe);

module.exports = router;
