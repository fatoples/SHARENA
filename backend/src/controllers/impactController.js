const { query } = require('../config/db');

async function getImpactStats(req, res, next) {
  try {
    // 1. Total available products
    const prodRes = await query(
      `SELECT COUNT(*)::int AS total_products,
              COUNT(CASE WHEN social_price = true THEN 1 END)::int AS social_price_products
       FROM products
       WHERE status = 'active'`
    );

    // 2. Total rental transactions (paid, ongoing, completed)
    const bookingRes = await query(
      `SELECT
         COUNT(*)::int AS total_transactions,
         COUNT(CASE WHEN status = 'completed' THEN 1 END)::int AS completed_transactions,
         COALESCE(SUM(rental_price), 0) AS total_owner_earnings
       FROM bookings
       WHERE status IN ('paid', 'ongoing', 'return_requested', 'completed')`
    );

    // 3. Total active users
    const userRes = await query(
      `SELECT COUNT(*)::int AS total_active_users,
              COUNT(CASE WHEN role = 'OWNER' THEN 1 END)::int AS total_owners,
              COUNT(CASE WHEN role = 'RENTER' THEN 1 END)::int AS total_renters
       FROM users`
    );

    // 4. Estimated renter savings calculation
    // savings = SUM(GREATEST(p.est_retail_price - b.rental_price, 0)) across bookings
    const savingsRes = await query(
      `SELECT
         COALESCE(SUM(GREATEST(p.est_retail_price - b.rental_price, 0)), 0) AS estimated_savings,
         COUNT(DISTINCT b.product_id)::int AS reused_items_count
       FROM bookings b
       JOIN products p ON b.product_id = p.id
       WHERE b.status IN ('paid', 'ongoing', 'return_requested', 'completed')`
    );

    // 5. Featured social impact products
    const socialProductsRes = await query(
      `SELECT
         p.id, p.name, p.slug, p.price_per_day, p.location, p.est_retail_price,
         c.name AS category_name,
         u.full_name AS owner_name,
         COALESCE(
           (SELECT image_url FROM product_images WHERE product_id = p.id ORDER BY is_primary DESC, id ASC LIMIT 1),
           'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=800'
         ) AS primary_image
       FROM products p
       JOIN categories c ON p.category_id = c.id
       JOIN users u ON p.owner_id = u.id
       WHERE p.status = 'active' AND p.social_price = true
       LIMIT 6`
    );

    res.json({
      success: true,
      data: {
        total_products: prodRes.rows[0].total_products,
        social_price_products: prodRes.rows[0].social_price_products,
        total_transactions: bookingRes.rows[0].total_transactions,
        completed_transactions: bookingRes.rows[0].completed_transactions,
        total_active_users: userRes.rows[0].total_active_users,
        total_owners: userRes.rows[0].total_owners,
        total_renters: userRes.rows[0].total_renters,
        estimated_owner_earnings: parseFloat(bookingRes.rows[0].total_owner_earnings),
        estimated_renter_savings: parseFloat(savingsRes.rows[0].estimated_savings),
        reused_items_count: savingsRes.rows[0].reused_items_count,
        disclaimer: 'Seluruh angka penghematan dan dampak ekonomi merupakan estimasi berbasis data transaksi nyata SHARENA dan harga acuan ritel, bukan angka penghematan absolut yang terverifikasi pihak ketiga.',
        social_products: socialProductsRes.rows
      }
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getImpactStats
};
