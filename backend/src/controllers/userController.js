const { query } = require('../config/db');

async function getProfile(req, res, next) {
  try {
    const userRes = await query(
      `SELECT id, full_name, email, phone, role, verification_status, profile_photo, bio, created_at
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

async function updateProfile(req, res, next) {
  try {
    const { full_name, phone, bio, profile_photo } = req.body;

    const updateRes = await query(
      `UPDATE users
       SET full_name = COALESCE($1, full_name),
           phone = COALESCE($2, phone),
           bio = COALESCE($3, bio),
           profile_photo = COALESCE($4, profile_photo),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $5
       RETURNING id, full_name, email, phone, role, verification_status, profile_photo, bio, updated_at`,
      [full_name, phone, bio, profile_photo, req.user.id]
    );

    res.json({
      success: true,
      message: 'Profil berhasil diperbarui.',
      user: updateRes.rows[0]
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getProfile,
  updateProfile
};
