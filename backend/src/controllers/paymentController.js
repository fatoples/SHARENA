const { query, pool } = require('../config/db');
const { createNotification } = require('../services/notificationService');

async function simulatePayment(req, res, next) {
  const client = await pool.connect();
  try {
    const { booking_id, payment_method } = req.body;

    if (!booking_id) {
      return res.status(400).json({
        success: false,
        message: 'ID booking wajib disertakan.'
      });
    }

    const bookingRes = await client.query(
      `SELECT b.*, p.name AS product_name, u_owner.full_name AS owner_name
       FROM bookings b
       JOIN products p ON b.product_id = p.id
       JOIN users u_owner ON b.owner_id = u_owner.id
       WHERE b.id = $1`,
      [booking_id]
    );

    if (bookingRes.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Booking tidak ditemukan.'
      });
    }

    const booking = bookingRes.rows[0];

    // Only renter can pay
    if (booking.renter_id !== req.user.id && req.user.role !== 'ADMIN') {
      return res.status(403).json({
        success: false,
        message: 'Anda tidak memiliki hak untuk membayar booking ini.'
      });
    }

    // Must be in approved or awaiting_payment status
    if (!['approved', 'awaiting_payment'].includes(booking.status)) {
      return res.status(400).json({
        success: false,
        message: `Pembayaran tidak dapat diproses untuk booking berstatus '${booking.status}'.`
      });
    }

    await client.query('BEGIN');

    // Update booking status to paid
    await client.query(
      `UPDATE bookings SET status = 'paid', updated_at = CURRENT_TIMESTAMP WHERE id = $1`,
      [booking_id]
    );

    const ref = `TXN-${booking.booking_code}-${Date.now().toString().slice(-4)}`;

    // Create payment record
    const paymentRes = await client.query(
      `INSERT INTO payments (
        booking_id, amount, payment_method, payment_status,
        transaction_reference, refund_deposit_status
      ) VALUES ($1, $2, $3, 'completed', $4, 'held')
      RETURNING *`,
      [
        booking_id,
        booking.total_amount,
        payment_method || 'BCA Virtual Account (Simulasi)',
        ref
      ]
    );

    const payment = paymentRes.rows[0];

    await client.query(
      `INSERT INTO booking_status_history (booking_id, status, changed_by, notes)
       VALUES ($1, 'paid', $2, $3)`,
      [booking_id, req.user.id, `Pembayaran simulasi selesai (${payment.payment_method}, Ref: ${ref}).`]
    );

    await client.query('COMMIT');

    // Notify owner and renter
    await createNotification(
      booking.owner_id,
      'Pembayaran Masuk (Simulasi)',
      `Penyewa telah membayar lunas sewa #${booking.booking_code} sebesar Rp ${parseFloat(booking.total_amount).toLocaleString('id-ID')}. Siapkan barang untuk serah terima!`,
      `/booking/${booking_id}`
    );

    await createNotification(
      booking.renter_id,
      'Pembayaran Berhasil Disimulasikan',
      `Pembayaran Rp ${parseFloat(booking.total_amount).toLocaleString('id-ID')} untuk booking #${booking.booking_code} sukses dicatat dalam mode simulasi akademik.`,
      `/booking/${booking_id}`
    );

    res.json({
      success: true,
      message: 'Pembayaran simulasi berhasil diselesaikan!',
      payment
    });
  } catch (error) {
    await client.query('ROLLBACK');
    next(error);
  } finally {
    client.release();
  }
}

async function getPaymentHistory(req, res, next) {
  try {
    const isOwner = req.user.role === 'OWNER';
    const isAdmin = req.user.role === 'ADMIN';

    let sql = `
      SELECT
        pay.*,
        b.booking_code, b.duration, b.start_date, b.end_date, b.status AS booking_status,
        p.name AS product_name,
        u_renter.full_name AS renter_name,
        u_owner.full_name AS owner_name
      FROM payments pay
      JOIN bookings b ON pay.booking_id = b.id
      JOIN products p ON b.product_id = p.id
      JOIN users u_renter ON b.renter_id = u_renter.id
      JOIN users u_owner ON b.owner_id = u_owner.id
    `;

    const params = [];
    if (!isAdmin) {
      if (isOwner) {
        params.push(req.user.id);
        sql += ` WHERE b.owner_id = $1`;
      } else {
        params.push(req.user.id);
        sql += ` WHERE b.renter_id = $1`;
      }
    }

    sql += ` ORDER BY pay.created_at DESC`;

    const result = await query(sql, params);

    res.json({
      success: true,
      payments: result.rows
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  simulatePayment,
  getPaymentHistory
};
