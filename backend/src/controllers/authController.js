const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { query } = require('../config/db');
const { JWT_SECRET } = require('../middleware/auth');
const { createNotification } = require('../services/notificationService');

async function register(req, res, next) {
  try {
    const { full_name, email, phone, password, confirm_password, role } = req.body;

    // Validations
    if (!full_name || !email || !phone || !password) {
      return res.status(400).json({
        success: false,
        message: 'Nama lengkap, email, nomor HP, dan password wajib diisi.'
      });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        message: 'Format email tidak valid.'
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: 'Password harus memiliki minimal 8 karakter.'
      });
    }

    if (confirm_password && password !== confirm_password) {
      return res.status(400).json({
        success: false,
        message: 'Konfirmasi password tidak cocok.'
      });
    }

    const assignedRole = (role === 'OWNER') ? 'OWNER' : 'RENTER';

    // Check existing email
    const existingUser = await query('SELECT id FROM users WHERE email = $1', [email.toLowerCase().trim()]);
    if (existingUser.rows.length > 0) {
      return res.status(409).json({
        success: false,
        message: 'Email sudah terdaftar. Silakan gunakan email lain atau login.'
      });
    }

    // Hash password
    const saltRounds = 10;
    const password_hash = await bcrypt.hash(password, saltRounds);

    const defaultAvatar =
      assignedRole === 'ADMIN'
        ? '/images/avatars/admin-default.png'
        : assignedRole === 'OWNER'
        ? '/images/avatars/owner-default.png'
        : '/images/avatars/renter-default.png';

    const newUserRes = await query(
      `INSERT INTO users (full_name, email, phone, password_hash, role, verification_status, is_active, profile_photo)
       VALUES ($1, $2, $3, $4, $5, 'verified', true, $6)
       RETURNING id, full_name, email, phone, role, verification_status, is_active, profile_photo, created_at`,
      [
        full_name.trim(),
        email.toLowerCase().trim(),
        phone.trim(),
        password_hash,
        assignedRole,
        defaultAvatar
      ]
    );

    const user = newUserRes.rows[0];

    // Welcome notification
    await createNotification(
      user.id,
      'Selamat Datang di SHARENA!',
      `Halo ${user.full_name}, selamat bergabung di ekosistem berbagi SHARENA. Nikmati kemudahan menyewa dan menyewakan barang.`
    );

    // Generate JWT
    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role, full_name: user.full_name },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(201).json({
      success: true,
      message: 'Pendaftaran akun berhasil.',
      token,
      user
    });
  } catch (error) {
    next(error);
  }
}

async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    if (!email || !password || typeof email !== 'string' || typeof password !== 'string') {
      return res.status(400).json({
        success: false,
        message: 'Email dan password wajib diisi.'
      });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const userRes = await query(
      `SELECT id, full_name, email, phone, password_hash, role, verification_status, is_active, profile_photo, bio
       FROM users WHERE LOWER(TRIM(email)) = $1`,
      [normalizedEmail]
    );

    if (userRes.rows.length === 0) {
      return res.status(401).json({
        success: false,
        message: 'Email atau password salah.'
      });
    }

    const user = userRes.rows[0];
    if (user.is_active === false) {
      return res.status(403).json({
        success: false,
        message: 'Akun Anda telah dinonaktifkan oleh administrator.'
      });
    }

    if (!user.password_hash) {
      return res.status(401).json({
        success: false,
        message: 'Email atau password salah.'
      });
    }

    const passwordMatch = await bcrypt.compare(password, user.password_hash);
    if (!passwordMatch) {
      return res.status(401).json({
        success: false,
        message: 'Email atau password salah.'
      });
    }

    // Generate JWT
    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role, full_name: user.full_name },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    // Exclude password_hash
    delete user.password_hash;

    res.json({
      success: true,
      message: 'Login berhasil.',
      token,
      user
    });
  } catch (error) {
    next(error);
  }
}

async function logout(req, res) {
  res.json({
    success: true,
    message: 'Logout berhasil. Sesi telah diakhiri.'
  });
}

async function getMe(req, res, next) {
  try {
    const userRes = await query(
      `SELECT id, full_name, email, phone, role, verification_status, is_active, profile_photo, bio, created_at
       FROM users WHERE id = $1`,
      [req.user.id]
    );

    if (userRes.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Pengguna tidak ditemukan.'
      });
    }

    res.json({
      success: true,
      user: userRes.rows[0]
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  register,
  login,
  logout,
  getMe
};
