const { query } = require('../config/db');

async function getOwnerDashboard(req, res, next) {
  try {
    const ownerId = req.user.id;

    // Total products
    const prodCountRes = await query(
      `SELECT COUNT(*)::int AS total_products FROM products WHERE owner_id = $1`,
      [ownerId]
    );
    const totalProducts = prodCountRes.rows[0].total_products;

    // Bookings count by status
    const bookingStatsRes = await query(
      `SELECT
         COUNT(*)::int AS total_bookings,
         COUNT(CASE WHEN status = 'pending' THEN 1 END)::int AS pending_bookings,
         COUNT(CASE WHEN status IN ('paid', 'ongoing', 'return_requested') THEN 1 END)::int AS active_bookings,
         COUNT(CASE WHEN status = 'completed' THEN 1 END)::int AS completed_bookings,
         COALESCE(SUM(CASE WHEN status IN ('paid', 'ongoing', 'return_requested', 'completed') THEN rental_price ELSE 0 END), 0) AS total_revenue
       FROM bookings
       WHERE owner_id = $1`,
      [ownerId]
    );
    const bookingStats = bookingStatsRes.rows[0];

    // Store / Owner Rating
    const ratingRes = await query(
      `SELECT
         COALESCE(ROUND(AVG(rating), 1), 0) AS avg_rating,
         COUNT(*)::int AS review_count
       FROM reviews
       WHERE reviewed_user_id = $1`,
      [ownerId]
    );
    const ratingStats = ratingRes.rows[0];

    // Recent 5 bookings
    const recentBookingsRes = await query(
      `SELECT
         b.*,
         p.name AS product_name,
         u_renter.full_name AS renter_name,
         u_renter.profile_photo AS renter_photo
       FROM bookings b
       JOIN products p ON b.product_id = p.id
       JOIN users u_renter ON b.renter_id = u_renter.id
       WHERE b.owner_id = $1
       ORDER BY b.created_at DESC
       LIMIT 5`,
      [ownerId]
    );

    res.json({
      success: true,
      stats: {
        total_products: totalProducts,
        total_revenue: parseFloat(bookingStats.total_revenue),
        total_bookings: bookingStats.total_bookings,
        pending_bookings: bookingStats.pending_bookings,
        active_bookings: bookingStats.active_bookings,
        completed_bookings: bookingStats.completed_bookings,
        avg_rating: parseFloat(ratingStats.avg_rating),
        review_count: ratingStats.review_count
      },
      recent_bookings: recentBookingsRes.rows
    });
  } catch (error) {
    next(error);
  }
}

async function getOwnerProducts(req, res, next) {
  try {
    const ownerId = req.user.id;

    const sql = `
      SELECT
        p.*,
        c.name AS category_name,
        COALESCE(
          (SELECT image_url FROM product_images WHERE product_id = p.id ORDER BY is_primary DESC, id ASC LIMIT 1),
          '/images/products/product-placeholder.png'
        ) AS primary_image,
        COALESCE(ROUND(AVG(r.rating), 1), 0) AS avg_rating,
        COUNT(DISTINCT r.id)::int AS review_count,
        COUNT(DISTINCT b.id)::int AS total_rentals
      FROM products p
      JOIN categories c ON p.category_id = c.id
      LEFT JOIN reviews r ON p.id = r.product_id
      LEFT JOIN bookings b ON p.id = b.product_id AND b.status IN ('paid', 'ongoing', 'completed')
      WHERE p.owner_id = $1
      GROUP BY p.id, c.id
      ORDER BY p.created_at DESC
    `;

    const result = await query(sql, [ownerId]);

    res.json({
      success: true,
      products: result.rows
    });
  } catch (error) {
    next(error);
  }
}

async function getOwnerBookings(req, res, next) {
  try {
    const ownerId = req.user.id;
    const { status } = req.query;

    const params = [ownerId];
    let sql = `
      SELECT
        b.*,
        p.name AS product_name, p.slug AS product_slug,
        COALESCE(
          (SELECT image_url FROM product_images WHERE product_id = p.id ORDER BY is_primary DESC, id ASC LIMIT 1),
          '/images/products/product-placeholder.png'
        ) AS product_image,
        u_renter.full_name AS renter_name, u_renter.email AS renter_email,
        u_renter.phone AS renter_phone, u_renter.profile_photo AS renter_photo
      FROM bookings b
      JOIN products p ON b.product_id = p.id
      JOIN users u_renter ON b.renter_id = u_renter.id
      WHERE b.owner_id = $1
    `;

    if (status) {
      params.push(status);
      sql += ` AND b.status = $2`;
    }

    sql += ` ORDER BY b.created_at DESC`;

    const result = await query(sql, params);

    res.json({
      success: true,
      bookings: result.rows
    });
  } catch (error) {
    next(error);
  }
}

async function getOwnerRevenue(req, res, next) {
  try {
    const ownerId = req.user.id;

    const summaryRes = await query(
      `SELECT
         COALESCE(SUM(rental_price), 0) AS total_revenue,
         COALESCE(SUM(deposit_amount), 0) AS total_deposit_handled,
         COUNT(id)::int AS total_paid_transactions
       FROM bookings
       WHERE owner_id = $1 AND status IN ('paid', 'ongoing', 'return_requested', 'completed')`,
      [ownerId]
    );

    const transactionsRes = await query(
      `SELECT
         b.id, b.booking_code, b.rental_price, b.deposit_amount, b.total_amount,
         b.status, b.created_at, b.start_date, b.end_date,
         p.name AS product_name,
         u_renter.full_name AS renter_name,
         pay.payment_method, pay.transaction_reference, pay.created_at AS paid_at
       FROM bookings b
       JOIN products p ON b.product_id = p.id
       JOIN users u_renter ON b.renter_id = u_renter.id
       LEFT JOIN payments pay ON b.id = pay.booking_id
       WHERE b.owner_id = $1 AND b.status IN ('paid', 'ongoing', 'return_requested', 'completed')
       ORDER BY b.created_at DESC`,
      [ownerId]
    );

    res.json({
      success: true,
      summary: summaryRes.rows[0],
      transactions: transactionsRes.rows
    });
  } catch (error) {
    next(error);
  }
}

async function getOwnerReviews(req, res, next) {
  try {
    const ownerId = req.user.id;
    const result = await query(
      `SELECT r.*,
              p.name AS product_name, p.slug AS product_slug,
              b.booking_code,
              u_rev.full_name AS reviewer_name, u_rev.profile_photo AS reviewer_photo
       FROM reviews r
       JOIN products p ON r.product_id = p.id
       JOIN bookings b ON r.booking_id = b.id
       JOIN users u_rev ON r.reviewer_id = u_rev.id
       WHERE r.reviewed_user_id = $1
       ORDER BY r.created_at DESC`,
      [ownerId]
    );
    res.json({ success: true, reviews: result.rows });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getOwnerDashboard,
  getOwnerProducts,
  getOwnerBookings,
  getOwnerRevenue,
  getOwnerReviews
};
