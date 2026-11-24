const { query, pool } = require('../config/db');
const { createNotification } = require('../services/notificationService');

function generateBookingCode() {
  const now = new Date();
  const yearMonth = now.toISOString().slice(0, 7).replace('-', '');
  const randomSuffix = Math.floor(1000 + Math.random() * 9000);
  return `BK-${yearMonth}-${randomSuffix}`;
}

async function createBooking(req, res, next) {
  const client = await pool.connect();
  try {
    const { product_id, start_date, end_date, notes } = req.body;

    if (!product_id || !start_date || !end_date) {
      return res.status(400).json({
        success: false,
        message: 'Barang, tanggal mulai, dan tanggal selesai wajib diisi.'
      });
    }

    const start = new Date(start_date);
    const end = new Date(end_date);

    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
      return res.status(400).json({
        success: false,
        message: 'Format tanggal tidak valid.'
      });
    }

    if (end < start) {
      return res.status(400).json({
        success: false,
        message: 'Tanggal selesai tidak boleh lebih awal dari tanggal mulai.'
      });
    }

    // Check product
    const prodRes = await client.query(
      `SELECT id, owner_id, name, price_per_day, deposit_amount, status
       FROM products WHERE id = $1`,
      [product_id]
    );

    if (prodRes.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Barang tidak ditemukan.'
      });
    }

    const product = prodRes.rows[0];

    if (product.status !== 'active') {
      return res.status(400).json({
        success: false,
        message: 'Barang ini sedang tidak aktif atau dalam masa pemeliharaan.'
      });
    }

    // Prevent self-renting
    if (product.owner_id === req.user.id) {
      return res.status(400).json({
        success: false,
        message: 'Anda tidak dapat menyewa barang milik Anda sendiri.'
      });
    }

    // Check date collisions with active bookings
    const collisionRes = await client.query(
      `SELECT id, start_date, end_date, status
       FROM bookings
       WHERE product_id = $1
         AND status IN ('approved', 'awaiting_payment', 'paid', 'ongoing', 'return_requested')
         AND (start_date <= $2 AND end_date >= $3)`,
      [product_id, end_date, start_date]
    );

    if (collisionRes.rows.length > 0) {
      return res.status(409).json({
        success: false,
        message: 'Barang sudah dibooking pada rentang tanggal tersebut. Silakan pilih tanggal lain.'
      });
    }

    // Calculate duration in days (minimum 1 day)
    const diffTime = Math.abs(end.getTime() - start.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1; // inclusive of start and end day
    const duration = Math.max(1, diffDays);

    const rentalPrice = duration * parseFloat(product.price_per_day);
    const depositAmount = parseFloat(product.deposit_amount || 0);
    const totalAmount = rentalPrice + depositAmount;
    const bookingCode = generateBookingCode();

    await client.query('BEGIN');

    const insertRes = await client.query(
      `INSERT INTO bookings (
        booking_code, renter_id, owner_id, product_id,
        start_date, end_date, duration, rental_price, deposit_amount,
        total_amount, status, notes
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, 'pending', $11)
      RETURNING *`,
      [
        bookingCode,
        req.user.id,
        product.owner_id,
        product.id,
        start_date,
        end_date,
        duration,
        rentalPrice,
        depositAmount,
        totalAmount,
        notes || ''
      ]
    );

    const booking = insertRes.rows[0];

    // Digital agreement record
    await client.query(
      `INSERT INTO rental_agreements (booking_id, agreement_text, accepted_by_renter, accepted_by_owner)
       VALUES ($1, $2, true, true)`,
      [
        booking.id,
        `Perjanjian Sewa Digital SHARENA untuk #${bookingCode}. Penyewa (${req.user.full_name}) berjanji merawat unit '${product.name}' dan mengembalikan tepat waktu pada ${end_date}.`
      ]
    );

    await client.query('COMMIT');

    // Send notifications
    await createNotification(
      product.owner_id,
      'Permintaan Booking Baru Masuk',
      `${req.user.full_name} mengajukan sewa untuk '${product.name}' (${bookingCode}). Mohon tinjau permintaan ini.`,
      `/booking/${booking.id}`
    );

    await createNotification(
      req.user.id,
      'Permintaan Booking Berhasil Dikirim',
      `Booking Anda untuk '${product.name}' (${bookingCode}) sedang menunggu persetujuan pemilik.`,
      `/booking/${booking.id}`
    );

    res.status(201).json({
      success: true,
      message: 'Permintaan booking berhasil diajukan.',
      booking
    });
  } catch (error) {
    await client.query('ROLLBACK');
    next(error);
  } finally {
    client.release();
  }
}

async function getBookings(req, res, next) {
  try {
    const { role, status, page = 1, limit = 20 } = req.query;
    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.max(1, Math.min(50, parseInt(limit, 10) || 20));
    const offset = (pageNum - 1) * limitNum;

    const conditions = [];
    const params = [];

    // Filter by user role/view
    if (req.user.role === 'ADMIN') {
      if (role === 'renter') {
        params.push(req.user.id);
        conditions.push(`b.renter_id = $${params.length}`);
      } else if (role === 'owner') {
        params.push(req.user.id);
        conditions.push(`b.owner_id = $${params.length}`);
      }
      // If no specific role requested, admin sees all
    } else if (role === 'owner' || req.user.role === 'OWNER') {
      params.push(req.user.id);
      conditions.push(`b.owner_id = $${params.length}`);
    } else {
      params.push(req.user.id);
      conditions.push(`b.renter_id = $${params.length}`);
    }

    if (status) {
      params.push(status);
      conditions.push(`b.status = $${params.length}`);
    }

    const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

    const countRes = await query(`SELECT COUNT(*) AS total FROM bookings b ${whereClause}`, params);
    const total = parseInt(countRes.rows[0].total, 10);

    const sql = `
      SELECT
        b.*,
        p.name AS product_name, p.slug AS product_slug, p.location AS product_location,
        COALESCE(
          (SELECT image_url FROM product_images WHERE product_id = p.id ORDER BY is_primary DESC, id ASC LIMIT 1),
          'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=800'
        ) AS product_image,
        u_renter.full_name AS renter_name, u_renter.email AS renter_email, u_renter.phone AS renter_phone,
        u_renter.profile_photo AS renter_photo,
        u_owner.full_name AS owner_name, u_owner.email AS owner_email, u_owner.phone AS owner_phone,
        u_owner.profile_photo AS owner_photo,
        r.id AS review_id, r.rating AS review_rating
      FROM bookings b
      JOIN products p ON b.product_id = p.id
      JOIN users u_renter ON b.renter_id = u_renter.id
      JOIN users u_owner ON b.owner_id = u_owner.id
      LEFT JOIN reviews r ON b.id = r.booking_id
      ${whereClause}
      ORDER BY b.created_at DESC
      LIMIT $${params.length + 1} OFFSET $${params.length + 2}
    `;

    const result = await query(sql, [...params, limitNum, offset]);

    res.json({
      success: true,
      data: result.rows,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        total_pages: Math.ceil(total / limitNum)
      }
    });
  } catch (error) {
    next(error);
  }
}

async function getBookingById(req, res, next) {
  try {
    const { id } = req.params;

    const sql = `
      SELECT
        b.*,
        p.name AS product_name, p.slug AS product_slug, p.description AS product_description,
        p.location AS product_location, p.rules AS product_rules, p.condition AS product_condition,
        COALESCE(
          (SELECT image_url FROM product_images WHERE product_id = p.id ORDER BY is_primary DESC, id ASC LIMIT 1),
          'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=800'
        ) AS product_image,
        u_renter.id AS renter_id, u_renter.full_name AS renter_name, u_renter.email AS renter_email,
        u_renter.phone AS renter_phone, u_renter.profile_photo AS renter_photo,
        u_owner.id AS owner_id, u_owner.full_name AS owner_name, u_owner.email AS owner_email,
        u_owner.phone AS owner_phone, u_owner.profile_photo AS owner_photo
      FROM bookings b
      JOIN products p ON b.product_id = p.id
      JOIN users u_renter ON b.renter_id = u_renter.id
      JOIN users u_owner ON b.owner_id = u_owner.id
      WHERE b.id = $1
    `;

    const result = await query(sql, [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Booking tidak ditemukan.'
      });
    }

    const booking = result.rows[0];

    // Access check: renter, owner, or admin
    if (
      booking.renter_id !== req.user.id &&
      booking.owner_id !== req.user.id &&
      req.user.role !== 'ADMIN'
    ) {
      return res.status(403).json({
        success: false,
        message: 'Anda tidak memiliki hak akses untuk melihat booking ini.'
      });
    }

    // Fetch payments
    const paymentsRes = await query(
      `SELECT * FROM payments WHERE booking_id = $1 ORDER BY created_at DESC`,
      [booking.id]
    );
    booking.payments = paymentsRes.rows;

    // Fetch condition reports
    const reportsRes = await query(
      `SELECT pcr.*, u.full_name AS submitted_by_name
       FROM product_condition_reports pcr
       JOIN users u ON pcr.submitted_by = u.id
       WHERE pcr.booking_id = $1
       ORDER BY pcr.created_at ASC`,
      [booking.id]
    );
    booking.condition_reports = reportsRes.rows;

    // Fetch review if any
    const reviewRes = await query(
      `SELECT * FROM reviews WHERE booking_id = $1`,
      [booking.id]
    );
    booking.review = reviewRes.rows[0] || null;

    // Fetch disputes if any
    const disputeRes = await query(
      `SELECT * FROM disputes WHERE booking_id = $1 ORDER BY created_at DESC`,
      [booking.id]
    );
    booking.disputes = disputeRes.rows;

    // Fetch agreement
    const agreementRes = await query(
      `SELECT * FROM rental_agreements WHERE booking_id = $1`,
      [booking.id]
    );
    booking.agreement = agreementRes.rows[0] || null;

    res.json({
      success: true,
      booking
    });
  } catch (error) {
    next(error);
  }
}

async function updateBookingStatus(req, res, next) {
  const client = await pool.connect();
  try {
    const { id } = req.params;
    const { status, reason, condition_photo, condition_description } = req.body;

    const validStatuses = [
      'pending', 'approved', 'rejected', 'awaiting_payment',
      'paid', 'ongoing', 'return_requested', 'completed', 'cancelled', 'disputed'
    ];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Status '${status}' tidak valid.`
      });
    }

    const checkRes = await client.query(
      `SELECT b.*, p.name AS product_name, u_renter.full_name AS renter_name, u_owner.full_name AS owner_name
       FROM bookings b
       JOIN products p ON b.product_id = p.id
       JOIN users u_renter ON b.renter_id = u_renter.id
       JOIN users u_owner ON b.owner_id = u_owner.id
       WHERE b.id = $1`,
      [id]
    );

    if (checkRes.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Booking tidak ditemukan.'
      });
    }

    const booking = checkRes.rows[0];
    const isOwner = req.user.id === booking.owner_id;
    const isRenter = req.user.id === booking.renter_id;
    const isAdmin = req.user.role === 'ADMIN';

    if (!isOwner && !isRenter && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Anda tidak memiliki hak akses mengubah status transaksi ini.'
      });
    }

    // Disallow cancelling completed bookings
    if (booking.status === 'completed' && status === 'cancelled') {
      return res.status(400).json({
        success: false,
        message: 'Transaksi yang sudah selesai tidak dapat dibatalkan.'
      });
    }

    // Role-specific transition checks
    if (status === 'approved' && !isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Hanya pemilik barang atau admin yang dapat menyetujui booking.'
      });
    }

    if (status === 'rejected' && !isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Hanya pemilik barang atau admin yang dapat menolak booking.'
      });
    }

    if (status === 'ongoing' && !isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Hanya pemilik barang yang dapat mengonfirmasi penyerahan barang.'
      });
    }

    if (status === 'completed' && !isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Hanya pemilik barang yang dapat mengonfirmasi pengembalian dan penyelesaian transaksi.'
      });
    }

    await client.query('BEGIN');

    // Update status
    const updateRes = await client.query(
      `UPDATE bookings
       SET status = $1, updated_at = CURRENT_TIMESTAMP
       WHERE id = $2
       RETURNING *`,
      [status, id]
    );

    // If ongoing: add before_handover condition report if provided
    if (status === 'ongoing' && condition_photo) {
      await client.query(
        `INSERT INTO product_condition_reports (booking_id, submitted_by, report_type, photo_url, description)
         VALUES ($1, $2, 'before_handover', $3, $4)`,
        [id, req.user.id, condition_photo, condition_description || 'Foto bukti kondisi barang saat diserahkan ke penyewa.']
      );
    }

    // If return_requested: add after_return condition report if provided
    if (status === 'return_requested' && condition_photo) {
      await client.query(
        `INSERT INTO product_condition_reports (booking_id, submitted_by, report_type, photo_url, description)
         VALUES ($1, $2, 'after_return', $3, $4)`,
        [id, req.user.id, condition_photo, condition_description || 'Foto bukti kondisi barang saat disiapkan untuk pengembalian.']
      );
    }

    // If completed: simulate deposit refund
    if (status === 'completed') {
      await client.query(
        `UPDATE payments
         SET refund_deposit_status = 'refunded'
         WHERE booking_id = $1`,
        [id]
      );
    }

    await client.query('COMMIT');

    // Send notifications based on new status
    if (status === 'approved') {
      await createNotification(
        booking.renter_id,
        'Booking Disetujui Pemilik!',
        `Kabar baik! Pemilik telah menyetujui booking #${booking.booking_code} untuk '${booking.product_name}'. Silakan lakukan pembayaran simulasi.`,
        `/booking/${id}`
      );
    } else if (status === 'rejected') {
      await createNotification(
        booking.renter_id,
        'Booking Ditolak Pemilik',
        `Maaf, permintaan booking #${booking.booking_code} ditolak oleh pemilik. Alasan: ${reason || 'Jadwal bertabrakan'}.`,
        `/booking/${id}`
      );
    } else if (status === 'ongoing') {
      await createNotification(
        booking.renter_id,
        'Barang Telah Diserahkan (Masa Sewa Dimulai)',
        `Pemilik telah mengonfirmasi penyerahan barang '${booking.product_name}'. Selamat menggunakan barang dengan bijak!`,
        `/booking/${id}`
      );
    } else if (status === 'return_requested') {
      await createNotification(
        booking.owner_id,
        'Penyewa Mengajukan Pengembalian Barang',
        `Penyewa telah mengembalikan/mengajukan pengembalian untuk #${booking.booking_code}. Silakan periksa barang dan konfirmasi pengembalian.`,
        `/booking/${id}`
      );
    } else if (status === 'completed') {
      await createNotification(
        booking.renter_id,
        'Sewa Selesai & Deposit Dikembalikan',
        `Transaksi #${booking.booking_code} telah selesai. Deposit Rp ${booking.deposit_amount.toLocaleString('id-ID')} telah dikembalikan (simulasi). Silakan berikan ulasan!`,
        `/booking/${id}`
      );
      await createNotification(
        booking.owner_id,
        'Transaksi Selesai',
        `Transaksi #${booking.booking_code} telah selesai dan dana sewa telah masuk ke saldo Anda (simulasi).`,
        `/booking/${id}`
      );
    }

    res.json({
      success: true,
      message: `Status booking berhasil diubah menjadi '${status}'.`,
      booking: updateRes.rows[0]
    });
  } catch (error) {
    await client.query('ROLLBACK');
    next(error);
  } finally {
    client.release();
  }
}

async function addConditionReport(req, res, next) {
  try {
    const { id } = req.params;
    const { report_type, photo_url, description } = req.body;

    if (!report_type || !photo_url) {
      return res.status(400).json({
        success: false,
        message: 'Tipe laporan dan foto bukti wajib diisi.'
      });
    }

    const reportRes = await query(
      `INSERT INTO product_condition_reports (booking_id, submitted_by, report_type, photo_url, description)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [id, req.user.id, report_type, photo_url, description || '']
    );

    res.status(201).json({
      success: true,
      message: 'Laporan kondisi fisik barang berhasil disimpan.',
      report: reportRes.rows[0]
    });
  } catch (error) {
    next(error);
  }
}

async function fileDispute(req, res, next) {
  const client = await pool.connect();
  try {
    const { id } = req.params;
    const { description, evidence_url } = req.body;

    if (!description) {
      return res.status(400).json({
        success: false,
        message: 'Deskripsi kendala/pengaduan wajib diisi.'
      });
    }

    await client.query('BEGIN');

    // Update booking status to disputed
    await client.query(
      `UPDATE bookings SET status = 'disputed', updated_at = CURRENT_TIMESTAMP WHERE id = $1`,
      [id]
    );

    // Insert dispute record
    const disputeRes = await client.query(
      `INSERT INTO disputes (booking_id, reporter_id, description, evidence_url, status)
       VALUES ($1, $2, $3, $4, 'open')
       RETURNING *`,
      [id, req.user.id, description, evidence_url || null]
    );

    await client.query('COMMIT');

    // Notify admin
    await createNotification(
      1,
      'Pengaduan Sengketa Baru Masuk',
      `Pengaduan sengketa baru diajukan pada booking #${id}. Memerlukan moderasi admin.`,
      `/admin`
    );

    res.status(201).json({
      success: true,
      message: 'Pengaduan berhasil didaftarkan dan akan ditindaklanjuti oleh Admin SHARENA.',
      dispute: disputeRes.rows[0]
    });
  } catch (error) {
    await client.query('ROLLBACK');
    next(error);
  } finally {
    client.release();
  }
}

module.exports = {
  createBooking,
  getBookings,
  getBookingById,
  updateBookingStatus,
  addConditionReport,
  fileDispute
};
