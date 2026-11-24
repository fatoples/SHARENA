const { query } = require('../config/db');

async function createNotification(userId, title, message, actionUrl = null) {
  try {
    const res = await query(
      `INSERT INTO notifications (user_id, title, message, action_url)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [userId, title, message, actionUrl]
    );
    return res.rows[0];
  } catch (error) {
    console.error('Failed to create notification:', error.message);
  }
}

module.exports = {
  createNotification
};
