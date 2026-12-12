const { query, pool } = require('../config/db');
const { createNotification } = require('../services/notificationService');
const { getAdminAnalyticsData } = require('../services/adminAnalyticsService');
const { generateAnalyticsCsv, generateAnalyticsPdfBuffer } = require('../utils/pdfReport');

async function getAdminDashboard(req, res, next) {
  try {
    // User metrics
    const userStatsRes = await query(`
      SELECT
        COUNT(*)::int AS total_users,
        COUNT(CASE WHEN role = 'OWNER' THEN 1 END)::int AS total_owners,
        COUNT(CASE WHEN role = 'RENTER' THEN 1 END)::int AS total_renters,
        COUNT(CASE WHEN verification_status = 'verified' THEN 1 END)::int AS verified_users
      FROM users
    `);

    // Product metrics
    const productStatsRes = await query(`
      SELECT
        COUNT(*)::int AS total_products,
        COUNT(CASE WHEN status = 'active' THEN 1 END)::int AS active_products,
        COUNT(CASE WHEN social_price = true THEN 1 END)::int AS social_products
      FROM products
    `);

    // Booking & Financial metrics
    const bookingStatsRes = await query(`
      SELECT
        COUNT(*)::int AS total_bookings,
        COUNT(CASE WHEN status = 'completed' THEN 1 END)::int AS completed_bookings,
        COUNT(CASE WHEN status = 'ongoing' THEN 1 END)::int AS ongoing_bookings,
        COALESCE(SUM(CASE WHEN status IN ('paid', 'ongoing', 'return_requested', 'completed') THEN total_amount ELSE 0 END), 0) AS total_gmv,
        COALESCE(SUM(CASE WHEN status IN ('paid', 'ongoing', 'return_requested', 'completed') THEN rental_price ELSE 0 END), 0) AS total_rental_value
      FROM bookings
    `);

    // Dispute metrics
    const disputeStatsRes = await query(`
      SELECT
        COUNT(*)::int AS total_disputes,
        COUNT(CASE WHEN status IN ('open', 'under_review') THEN 1 END)::int AS active_disputes
      FROM disputes
    `);

    // Recent admin audit logs
    const logsRes = await query(`
      SELECT l.*, u.full_name AS admin_name
      FROM admin_logs l
      JOIN users u ON l.admin_id = u.id
      ORDER BY l.created_at DESC
      LIMIT 10
    `);

    res.json({
      success: true,
      stats: {
        users: userStatsRes.rows[0],
        products: productStatsRes.rows[0],
        bookings: bookingStatsRes.rows[0],
        disputes: disputeStatsRes.rows[0]
      },
      recent_logs: logsRes.rows
    });
  } catch (error) {
    next(error);
  }
}

async function getAdminUsers(req, res, next) {
  try {
    const { role, verification_status, search, page = 1, limit = 20 } = req.query;
    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.max(1, Math.min(50, parseInt(limit, 10) || 20));
    const offset = (pageNum - 1) * limitNum;

    const conditions = [];
    const params = [];

    if (role) {
      params.push(role.toUpperCase());
      conditions.push(`role = $${params.length}`);
    }

    if (verification_status) {
      params.push(verification_status);
      conditions.push(`verification_status = $${params.length}`);
    }

    if (search) {
      params.push(`%${search.trim()}%`);
      conditions.push(`(full_name ILIKE $${params.length} OR email ILIKE $${params.length})`);
    }

    const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

    const countRes = await query(`SELECT COUNT(*) AS total FROM users ${whereClause}`, params);
    const total = parseInt(countRes.rows[0].total, 10);

    const sql = `
      SELECT id, full_name, email, phone, role, verification_status, is_active, profile_photo, bio, created_at,
             (SELECT COUNT(*) FROM products WHERE owner_id = users.id) AS product_count,
             (SELECT COUNT(*) FROM bookings WHERE renter_id = users.id) AS rental_count
      FROM users
      ${whereClause}
      ORDER BY created_at DESC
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

async function updateUserStatus(req, res, next) {
  const client = await pool.connect();
  try {
    const { id } = req.params;
    const { role, verification_status, is_active } = req.body;

    if (parseInt(id, 10) === req.user.id && is_active === false) {
      return res.status(400).json({
        success: false,
        message: 'Administrator tidak dapat menonaktifkan akun dirinya sendiri.'
      });
    }

    await client.query('BEGIN');

    const updateRes = await client.query(
      `UPDATE users
       SET role = COALESCE($1, role),
           verification_status = COALESCE($2, verification_status),
           is_active = COALESCE($3, is_active),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $4
       RETURNING id, full_name, email, role, verification_status, is_active`,
      [role ?? null, verification_status ?? null, typeof is_active === 'boolean' ? is_active : null, id]
    );

    if (updateRes.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({
        success: false,
        message: 'Pengguna tidak ditemukan.'
      });
    }

    const updatedUser = updateRes.rows[0];

    // Log admin action
    await client.query(
      `INSERT INTO admin_logs (admin_id, action, description)
       VALUES ($1, 'UPDATE_USER', $2)`,
      [
        req.user.id,
        `Mengubah status pengguna '${updatedUser.full_name}' (ID: ${id}) -> Role: ${updatedUser.role}, Verifikasi: ${updatedUser.verification_status}, Aktif: ${updatedUser.is_active}`
      ]
    );

    await client.query('COMMIT');

    // Notify user
    await createNotification(
      id,
      'Pembaruan Akun oleh Admin',
      `Status akun Anda telah diperbarui. Status Verifikasi: ${updatedUser.verification_status}, Status Aktif: ${updatedUser.is_active ? 'Aktif' : 'Nonaktif'}.`
    );

    res.json({
      success: true,
      message: 'Status pengguna berhasil diperbarui.',
      user: updatedUser
    });
  } catch (error) {
    await client.query('ROLLBACK');
    next(error);
  } finally {
    client.release();
  }
}

async function getAdminProducts(req, res, next) {
  try {
    const { category, status, search, page = 1, limit = 20 } = req.query;
    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.max(1, Math.min(50, parseInt(limit, 10) || 20));
    const offset = (pageNum - 1) * limitNum;

    const conditions = [];
    const params = [];

    if (category) {
      params.push(category);
      conditions.push(`c.slug = $${params.length}`);
    }

    if (status) {
      params.push(status);
      conditions.push(`p.status = $${params.length}`);
    }

    if (search) {
      params.push(`%${search.trim()}%`);
      conditions.push(`(p.name ILIKE $${params.length} OR u.full_name ILIKE $${params.length})`);
    }

    const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

    const countRes = await query(`
      SELECT COUNT(*) AS total
      FROM products p
      JOIN categories c ON p.category_id = c.id
      JOIN users u ON p.owner_id = u.id
      ${whereClause}
    `, params);
    const total = parseInt(countRes.rows[0].total, 10);

    const sql = `
      SELECT
        p.*,
        c.name AS category_name,
        u.full_name AS owner_name, u.email AS owner_email,
        COALESCE(
          (SELECT image_url FROM product_images WHERE product_id = p.id ORDER BY is_primary DESC, id ASC LIMIT 1),
          '/images/products/product-placeholder.png'
        ) AS primary_image,
        COALESCE(ROUND(AVG(r.rating), 1), 0) AS avg_rating
      FROM products p
      JOIN categories c ON p.category_id = c.id
      JOIN users u ON p.owner_id = u.id
      LEFT JOIN reviews r ON p.id = r.product_id
      ${whereClause}
      GROUP BY p.id, c.name, u.full_name, u.email
      ORDER BY p.created_at DESC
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

async function updateProductStatus(req, res, next) {
  const client = await pool.connect();
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!['active', 'inactive', 'maintenance'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Status barang tidak valid.'
      });
    }

    await client.query('BEGIN');

    const updateRes = await client.query(
      `UPDATE products SET status = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2 RETURNING *`,
      [status, id]
    );

    if (updateRes.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({
        success: false,
        message: 'Barang tidak ditemukan.'
      });
    }

    const prod = updateRes.rows[0];

    await client.query(
      `INSERT INTO admin_logs (admin_id, action, description)
       VALUES ($1, 'MODERATE_PRODUCT', $2)`,
      [req.user.id, `Mengubah status produk '${prod.name}' (ID: ${id}) menjadi '${status}'`]
    );

    await client.query('COMMIT');

    res.json({
      success: true,
      message: `Status produk berhasil diubah menjadi '${status}'.`,
      product: prod
    });
  } catch (error) {
    await client.query('ROLLBACK');
    next(error);
  } finally {
    client.release();
  }
}

async function getAdminBookings(req, res, next) {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.max(1, Math.min(50, parseInt(limit, 10) || 20));
    const offset = (pageNum - 1) * limitNum;

    const conditions = [];
    const params = [];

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
        p.name AS product_name,
        u_renter.full_name AS renter_name, u_renter.email AS renter_email,
        u_owner.full_name AS owner_name, u_owner.email AS owner_email
      FROM bookings b
      JOIN products p ON b.product_id = p.id
      JOIN users u_renter ON b.renter_id = u_renter.id
      JOIN users u_owner ON b.owner_id = u_owner.id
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

async function getAdminDisputes(req, res, next) {
  try {
    const sql = `
      SELECT
        d.*,
        b.booking_code, b.total_amount, b.deposit_amount, b.status AS booking_status,
        p.name AS product_name,
        u_reporter.full_name AS reporter_name, u_reporter.email AS reporter_email,
        u_owner.full_name AS owner_name,
        u_renter.full_name AS renter_name
      FROM disputes d
      JOIN bookings b ON d.booking_id = b.id
      JOIN products p ON b.product_id = p.id
      JOIN users u_reporter ON d.reporter_id = u_reporter.id
      JOIN users u_owner ON b.owner_id = u_owner.id
      JOIN users u_renter ON b.renter_id = u_renter.id
      ORDER BY d.created_at DESC
    `;

    const result = await query(sql);

    res.json({
      success: true,
      disputes: result.rows
    });
  } catch (error) {
    next(error);
  }
}

async function resolveDispute(req, res, next) {
  const client = await pool.connect();
  try {
    const { id } = req.params;
    const { status, admin_notes, resolution } = req.body;

    if (!['resolved', 'rejected', 'under_review'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Status sengketa tidak valid.'
      });
    }

    await client.query('BEGIN');

    const updateRes = await client.query(
      `UPDATE disputes
       SET status = $1, admin_notes = $2, resolution = $3, updated_at = CURRENT_TIMESTAMP
       WHERE id = $4
       RETURNING *`,
      [status, admin_notes || '', resolution || '', id]
    );

    if (updateRes.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({
        success: false,
        message: 'Sengketa tidak ditemukan.'
      });
    }

    const dispute = updateRes.rows[0];

    // If resolved, update booking status to completed & record status history
    if (status === 'resolved') {
      await client.query(
        `UPDATE bookings SET status = 'completed', updated_at = CURRENT_TIMESTAMP WHERE id = $1`,
        [dispute.booking_id]
      );
      await client.query(
        `UPDATE payments SET refund_deposit_status = 'refunded' WHERE booking_id = $1`,
        [dispute.booking_id]
      );
      await client.query(
        `INSERT INTO booking_status_history (booking_id, status, changed_by, notes)
         VALUES ($1, 'completed', $2, $3)`,
        [dispute.booking_id, req.user.id, `Sengketa diselesaikan oleh Admin: ${resolution || admin_notes || 'Selesai'}`]
      );
    }

    // Log admin action
    await client.query(
      `INSERT INTO admin_logs (admin_id, action, description)
       VALUES ($1, 'RESOLVE_DISPUTE', $2)`,
      [req.user.id, `Menyelesaikan sengketa #${id} dengan status '${status}'. Keputusan: ${resolution || admin_notes}`]
    );

    await client.query('COMMIT');

    // Notify reporter
    await createNotification(
      dispute.reporter_id,
      'Keputusan Sengketa SHARENA',
      `Sengketa Anda #${id} telah ditinjau dan diperbarui oleh Admin menjadi: ${status}. Catatan: ${admin_notes || 'Selesai'}`,
      `/booking/${dispute.booking_id}`
    );

    res.json({
      success: true,
      message: 'Sengketa berhasil diproses.',
      dispute
    });
  } catch (error) {
    await client.query('ROLLBACK');
    next(error);
  } finally {
    client.release();
  }
}

async function getAdminCategories(req, res, next) {
  try {
    const result = await query(`
      SELECT c.*, COUNT(p.id)::int AS product_count
      FROM categories c
      LEFT JOIN products p ON c.id = p.category_id
      GROUP BY c.id
      ORDER BY c.id ASC
    `);
    res.json({ success: true, categories: result.rows });
  } catch (error) {
    next(error);
  }
}

async function createCategory(req, res, next) {
  const client = await pool.connect();
  try {
    const { name, description, icon } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ success: false, message: 'Nama kategori wajib diisi.' });
    }
    const slug = name
      .toLowerCase()
      .trim()
      .replace(/\s+/g, '-')
      .replace(/[^\w\-]+/g, '')
      .replace(/\-\-+/g, '-');

    await client.query('BEGIN');
    const insertRes = await client.query(
      `INSERT INTO categories (name, slug, description, icon) VALUES ($1, $2, $3, $4) RETURNING *`,
      [name.trim(), slug, description || '', icon || 'Box']
    );
    await client.query(
      `INSERT INTO admin_logs (admin_id, action, description) VALUES ($1, 'CREATE_CATEGORY', $2)`,
      [req.user.id, `Menambahkan kategori baru '${name.trim()}'`]
    );
    await client.query('COMMIT');
    res.status(201).json({ success: true, message: 'Kategori berhasil ditambahkan.', category: insertRes.rows[0] });
  } catch (error) {
    await client.query('ROLLBACK');
    next(error);
  } finally {
    client.release();
  }
}

async function updateCategory(req, res, next) {
  const client = await pool.connect();
  try {
    const { id } = req.params;
    const { name, description, icon } = req.body;
    await client.query('BEGIN');
    const updateRes = await client.query(
      `UPDATE categories
       SET name = COALESCE($1, name),
           description = COALESCE($2, description),
           icon = COALESCE($3, icon)
       WHERE id = $4 RETURNING *`,
      [name ? name.trim() : null, description ?? null, icon ?? null, id]
    );
    if (updateRes.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ success: false, message: 'Kategori tidak ditemukan.' });
    }
    await client.query(
      `INSERT INTO admin_logs (admin_id, action, description) VALUES ($1, 'UPDATE_CATEGORY', $2)`,
      [req.user.id, `Memperbarui kategori '${updateRes.rows[0].name}' (ID: ${id})`]
    );
    await client.query('COMMIT');
    res.json({ success: true, message: 'Kategori berhasil diperbarui.', category: updateRes.rows[0] });
  } catch (error) {
    await client.query('ROLLBACK');
    next(error);
  } finally {
    client.release();
  }
}

async function deleteCategory(req, res, next) {
  const client = await pool.connect();
  try {
    const { id } = req.params;
    const prodCheck = await client.query('SELECT COUNT(*)::int AS cnt FROM products WHERE category_id = $1', [id]);
    if (prodCheck.rows[0].cnt > 0) {
      return res.status(400).json({
        success: false,
        message: 'Kategori tidak dapat dihapus karena masih digunakan oleh barang aktif/terdaftar.'
      });
    }
    await client.query('BEGIN');
    const delRes = await client.query('DELETE FROM categories WHERE id = $1 RETURNING name', [id]);
    if (delRes.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ success: false, message: 'Kategori tidak ditemukan.' });
    }
    await client.query(
      `INSERT INTO admin_logs (admin_id, action, description) VALUES ($1, 'DELETE_CATEGORY', $2)`,
      [req.user.id, `Menghapus kategori '${delRes.rows[0].name}' (ID: ${id})`]
    );
    await client.query('COMMIT');
    res.json({ success: true, message: 'Kategori berhasil dihapus.' });
  } catch (error) {
    await client.query('ROLLBACK');
    next(error);
  } finally {
    client.release();
  }
}

async function getAdminReviews(req, res, next) {
  try {
    const result = await query(`
      SELECT r.*,
             p.name AS product_name,
             b.booking_code,
             u_rev.full_name AS reviewer_name,
             u_own.full_name AS owner_name
      FROM reviews r
      JOIN products p ON r.product_id = p.id
      JOIN bookings b ON r.booking_id = b.id
      JOIN users u_rev ON r.reviewer_id = u_rev.id
      JOIN users u_own ON r.reviewed_user_id = u_own.id
      ORDER BY r.created_at DESC
    `);
    res.json({ success: true, reviews: result.rows });
  } catch (error) {
    next(error);
  }
}

async function deleteReview(req, res, next) {
  const client = await pool.connect();
  try {
    const { id } = req.params;
    await client.query('BEGIN');
    const delRes = await client.query('DELETE FROM reviews WHERE id = $1 RETURNING *', [id]);
    if (delRes.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ success: false, message: 'Ulasan tidak ditemukan.' });
    }
    await client.query(
      `INSERT INTO admin_logs (admin_id, action, description) VALUES ($1, 'MODERATE_REVIEW', $2)`,
      [req.user.id, `Menghapus ulasan #${id} (Rating: ${delRes.rows[0].rating}) dalam moderasi konten.`]
    );
    await client.query('COMMIT');
    res.json({ success: true, message: 'Ulasan berhasil dihapus oleh moderator.' });
  } catch (error) {
    await client.query('ROLLBACK');
    next(error);
  } finally {
    client.release();
  }
}

async function getAdminLogs(req, res, next) {
  try {
    const result = await query(`
      SELECT l.*, u.full_name AS admin_name
      FROM admin_logs l
      JOIN users u ON l.admin_id = u.id
      ORDER BY l.created_at DESC
      LIMIT 100
    `);
    res.json({ success: true, logs: result.rows });
  } catch (error) {
    next(error);
  }
}

async function getAdminAnalytics(req, res, next) {
  try {
    const { period = '30d', status = 'all', activity = 'all' } = req.query;
    const data = await getAdminAnalyticsData({ period, status, activity });
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
}

async function exportAdminAnalytics(req, res, next) {
  try {
    const { period = '30d', status = 'all', activity = 'all', format = 'csv' } = req.query;
    const report = await getAdminAnalyticsData({ period, status, activity });
    const safePeriod = report.filters.period;

    if (format === 'pdf') {
      const pdfBuffer = generateAnalyticsPdfBuffer(report);
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="sharena-laporan-analitik-${safePeriod}.pdf"`);
      return res.send(pdfBuffer);
    }

    const csvText = generateAnalyticsCsv(report);
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="sharena-laporan-analitik-${safePeriod}.csv"`);
    return res.send(csvText);
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getAdminDashboard,
  getAdminUsers,
  updateUserStatus,
  getAdminProducts,
  updateProductStatus,
  getAdminBookings,
  getAdminDisputes,
  resolveDispute,
  getAdminCategories,
  createCategory,
  updateCategory,
  deleteCategory,
  getAdminReviews,
  deleteReview,
  getAdminLogs,
  getAdminAnalytics,
  exportAdminAnalytics
};
