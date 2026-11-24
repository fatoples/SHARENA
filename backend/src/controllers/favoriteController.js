const { query } = require('../config/db');

async function getFavorites(req, res, next) {
  try {
    const sql = `
      SELECT
        f.id AS favorite_id, f.created_at AS favorited_at,
        p.id, p.name, p.slug, p.description, p.price_per_day, p.deposit_amount,
        p.condition, p.location, p.status, p.social_price,
        c.name AS category_name,
        u.full_name AS owner_name,
        COALESCE(
          (SELECT image_url FROM product_images WHERE product_id = p.id ORDER BY is_primary DESC, id ASC LIMIT 1),
          'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=800'
        ) AS primary_image,
        COALESCE(ROUND(AVG(r.rating), 1), 0) AS avg_rating,
        COUNT(r.id)::int AS review_count
      FROM favorites f
      JOIN products p ON f.product_id = p.id
      JOIN categories c ON p.category_id = c.id
      JOIN users u ON p.owner_id = u.id
      LEFT JOIN reviews r ON p.id = r.product_id
      WHERE f.user_id = $1
      GROUP BY f.id, p.id, c.id, u.id
      ORDER BY f.created_at DESC
    `;

    const result = await query(sql, [req.user.id]);

    res.json({
      success: true,
      favorites: result.rows
    });
  } catch (error) {
    next(error);
  }
}

async function addFavorite(req, res, next) {
  try {
    const { product_id } = req.body;

    if (!product_id) {
      return res.status(400).json({
        success: false,
        message: 'Product ID wajib disertakan.'
      });
    }

    const resFavorite = await query(
      `INSERT INTO favorites (user_id, product_id)
       VALUES ($1, $2)
       ON CONFLICT (user_id, product_id) DO NOTHING
       RETURNING *`,
      [req.user.id, product_id]
    );

    res.status(201).json({
      success: true,
      message: 'Barang berhasil ditambahkan ke daftar favorit.',
      favorite: resFavorite.rows[0] || null
    });
  } catch (error) {
    next(error);
  }
}

async function removeFavorite(req, res, next) {
  try {
    const { id } = req.params; // product_id or favorite_id

    await query(
      `DELETE FROM favorites
       WHERE user_id = $1 AND (product_id = $2 OR id = $2)`,
      [req.user.id, parseInt(id, 10)]
    );

    res.json({
      success: true,
      message: 'Barang dihapus dari daftar favorit.'
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getFavorites,
  addFavorite,
  removeFavorite
};
