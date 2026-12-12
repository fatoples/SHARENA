const bcrypt = require('bcryptjs');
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

async function getPublicOwnerProfile(req, res, next) {
  try {
    const { id } = req.params;
    const userRes = await query(
      `SELECT id, full_name, bio, profile_photo, verification_status, role, created_at
       FROM users WHERE id = $1 AND is_active = true`,
      [id]
    );

    if (userRes.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Profil pemilik tidak ditemukan.'
      });
    }

    const owner = userRes.rows[0];

    const ratingRes = await query(
      `SELECT COALESCE(ROUND(AVG(rating), 1), 0) AS avg_rating, COUNT(*)::int AS review_count
       FROM reviews WHERE reviewed_user_id = $1`,
      [id]
    );

    const productsRes = await query(
      `SELECT p.*, c.name AS category_name, c.slug AS category_slug,
              u.full_name AS owner_name, u.profile_photo AS owner_photo,
              u.verification_status AS owner_verification,
              COALESCE(
                (SELECT image_url FROM product_images WHERE product_id = p.id ORDER BY is_primary DESC, id ASC LIMIT 1),
                '/images/products/product-placeholder.png'
              ) AS primary_image,
              COALESCE(ROUND(AVG(r.rating), 1), 0) AS avg_rating,
              COUNT(r.id)::int AS review_count
       FROM products p
       JOIN categories c ON p.category_id = c.id
       JOIN users u ON p.owner_id = u.id
       LEFT JOIN reviews r ON p.id = r.product_id
       WHERE p.owner_id = $1 AND p.status = 'active'
       GROUP BY p.id, c.id, u.id
       ORDER BY p.created_at DESC`,
      [id]
    );

    const reviewsRes = await query(
      `SELECT r.id, r.rating, r.comment, r.created_at,
              p.name AS product_name, p.slug AS product_slug,
              u.full_name AS reviewer_name
       FROM reviews r
       JOIN products p ON r.product_id = p.id
       JOIN users u ON r.reviewer_id = u.id
       WHERE r.reviewed_user_id = $1
       ORDER BY r.created_at DESC
       LIMIT 10`,
      [id]
    );

    res.json({
      success: true,
      owner: {
        ...owner,
        avg_rating: parseFloat(ratingRes.rows[0].avg_rating),
        review_count: ratingRes.rows[0].review_count
      },
      products: productsRes.rows,
      reviews: reviewsRes.rows
    });
  } catch (error) {
    next(error);
  }
}

async function changePassword(req, res, next) {
  try {
    const { current_password, new_password } = req.body;
    if (!current_password || !new_password || new_password.length < 8) {
      return res.status(400).json({
        success: false,
        message: 'Password lama dan password baru (min. 8 karakter) wajib diisi.'
      });
    }
    const userRes = await query('SELECT password_hash FROM users WHERE id = $1', [req.user.id]);
    if (userRes.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Pengguna tidak ditemukan.' });
    }
    const match = await bcrypt.compare(current_password, userRes.rows[0].password_hash);
    if (!match) {
      return res.status(400).json({ success: false, message: 'Password saat ini tidak sesuai.' });
    }
    const nextHash = await bcrypt.hash(new_password, 10);
    await query('UPDATE users SET password_hash = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2', [nextHash, req.user.id]);
    res.json({ success: true, message: 'Password berhasil diperbarui.' });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getProfile,
  updateProfile,
  getPublicOwnerProfile,
  changePassword
};
