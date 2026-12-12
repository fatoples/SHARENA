const { query } = require('../config/db');
const { createNotification } = require('../services/notificationService');

async function createReview(req, res, next) {
  try {
    const { booking_id, rating, comment } = req.body;

    if (!booking_id || !rating) {
      return res.status(400).json({
        success: false,
        message: 'Booking ID dan rating bintang (1-5) wajib diisi.'
      });
    }

    const ratingNum = parseInt(rating, 10);
    if (isNaN(ratingNum) || ratingNum < 1 || ratingNum > 5) {
      return res.status(400).json({
        success: false,
        message: 'Rating harus berupa angka antara 1 sampai 5.'
      });
    }

    // Verify booking
    const bookingRes = await query(
      `SELECT b.*, p.name AS product_name
       FROM bookings b
       JOIN products p ON b.product_id = p.id
       WHERE b.id = $1`,
      [booking_id]
    );

    if (bookingRes.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Data booking tidak ditemukan.'
      });
    }

    const booking = bookingRes.rows[0];

    // Must be renter
    if (booking.renter_id !== req.user.id && req.user.role !== 'ADMIN') {
      return res.status(403).json({
        success: false,
        message: 'Hanya penyewa yang dapat memberikan ulasan.'
      });
    }

    // Must be completed!
    if (booking.status !== 'completed') {
      return res.status(400).json({
        success: false,
        message: 'Ulasan hanya dapat diberikan setelah transaksi rental selesai sepenuhnya.'
      });
    }

    // Check if already reviewed
    const existing = await query('SELECT id FROM reviews WHERE booking_id = $1', [booking_id]);
    if (existing.rows.length > 0) {
      return res.status(409).json({
        success: false,
        message: 'Anda sudah pernah memberikan ulasan untuk booking ini.'
      });
    }

    const insertRes = await query(
      `INSERT INTO reviews (booking_id, reviewer_id, reviewed_user_id, product_id, rating, comment)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [booking_id, req.user.id, booking.owner_id, booking.product_id, ratingNum, comment || '']
    );

    const review = insertRes.rows[0];

    // Notify owner
    await createNotification(
      booking.owner_id,
      'Ulasan Baru Diterima ⭐',
      `Penyewa memberikan ulasan bintang ${ratingNum} untuk '${booking.product_name}'.`,
      `/product/${booking.product_id}`
    );

    res.status(201).json({
      success: true,
      message: 'Ulasan Anda berhasil dikirimkan. Terima kasih atas umpan baliknya!',
      review
    });
  } catch (error) {
    next(error);
  }
}

async function getProductReviews(req, res, next) {
  try {
    const { id } = req.params;

    const sql = `
      SELECT
        r.*,
        u.full_name AS reviewer_name, u.profile_photo AS reviewer_photo
      FROM reviews r
      JOIN users u ON r.reviewer_id = u.id
      WHERE r.product_id = $1
      ORDER BY r.created_at DESC
    `;

    const result = await query(sql, [id]);

    res.json({
      success: true,
      reviews: result.rows
    });
  } catch (error) {
    next(error);
  }
}

async function getMyReviews(req, res, next) {
  try {
    const result = await query(
      `SELECT r.*,
              p.name AS product_name, p.slug AS product_slug,
              b.booking_code,
              u_owner.full_name AS owner_name
       FROM reviews r
       JOIN products p ON r.product_id = p.id
       JOIN bookings b ON r.booking_id = b.id
       JOIN users u_owner ON r.reviewed_user_id = u_owner.id
       WHERE r.reviewer_id = $1
       ORDER BY r.created_at DESC`,
      [req.user.id]
    );

    res.json({
      success: true,
      reviews: result.rows
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  createReview,
  getProductReviews,
  getMyReviews
};
