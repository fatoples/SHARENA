const { query } = require('../config/db');

async function getCategories(req, res, next) {
  try {
    const result = await query(
      `SELECT c.*, COUNT(p.id) AS product_count
       FROM categories c
       LEFT JOIN products p ON c.id = p.category_id AND p.status = 'active'
       GROUP BY c.id
       ORDER BY c.id ASC`
    );

    res.json({
      success: true,
      categories: result.rows
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getCategories
};
