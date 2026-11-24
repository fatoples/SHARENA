const { query } = require('../config/db');

async function getNotifications(req, res, next) {
  try {
    const listRes = await query(
      `SELECT * FROM notifications
       WHERE user_id = $1
       ORDER BY created_at DESC
       LIMIT 30`,
      [req.user.id]
    );

    const countRes = await query(
      `SELECT COUNT(*)::int AS unread_count
       FROM notifications
       WHERE user_id = $1 AND is_read = false`,
      [req.user.id]
    );

    res.json({
      success: true,
      notifications: listRes.rows,
      unread_count: countRes.rows[0].unread_count
    });
  } catch (error) {
    next(error);
  }
}

async function markAsRead(req, res, next) {
  try {
    const { id } = req.params;

    await query(
      `UPDATE notifications
       SET is_read = true
       WHERE id = $1 AND user_id = $2`,
      [id, req.user.id]
    );

    res.json({
      success: true,
      message: 'Notifikasi ditandai sudah dibaca.'
    });
  } catch (error) {
    next(error);
  }
}

async function markAllAsRead(req, res, next) {
  try {
    await query(
      `UPDATE notifications
       SET is_read = true
       WHERE user_id = $1`,
      [req.user.id]
    );

    res.json({
      success: true,
      message: 'Semua notifikasi ditandai sudah dibaca.'
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getNotifications,
  markAsRead,
  markAllAsRead
};
