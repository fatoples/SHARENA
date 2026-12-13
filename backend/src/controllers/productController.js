const { query, pool } = require('../config/db');

function slugify(text) {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^\w\-]+/g, '')
    .replace(/\-\-+/g, '-') + '-' + Date.now().toString().slice(-4);
}

async function getProducts(req, res, next) {
  try {
    const {
      category,
      search,
      min_price,
      max_price,
      location,
      social_price,
      min_rating,
      sort,
      page = 1,
      limit = 9
    } = req.query;

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.max(1, Math.min(50, parseInt(limit, 10) || 9));
    const offset = (pageNum - 1) * limitNum;

    const conditions = ["p.status = 'active'"];
    const params = [];

    if (category) {
      params.push(category);
      conditions.push(`(c.slug = $${params.length} OR CAST(c.id AS TEXT) = $${params.length})`);
    }

    if (search) {
      params.push(`%${search.trim()}%`);
      conditions.push(`(p.name ILIKE $${params.length} OR p.description ILIKE $${params.length})`);
    }

    if (location) {
      params.push(`%${location.trim()}%`);
      conditions.push(`p.location ILIKE $${params.length}`);
    }

    if (min_price) {
      params.push(parseFloat(min_price));
      conditions.push(`p.price_per_day >= $${params.length}`);
    }

    if (max_price) {
      params.push(parseFloat(max_price));
      conditions.push(`p.price_per_day <= $${params.length}`);
    }

    if (social_price === 'true' || social_price === true) {
      conditions.push(`p.social_price = true`);
    }

    let sortClause = 'p.created_at DESC';
    if (sort === 'price_asc') {
      sortClause = 'p.price_per_day ASC';
    } else if (sort === 'price_desc') {
      sortClause = 'p.price_per_day DESC';
    } else if (sort === 'rating_desc') {
      sortClause = 'avg_rating DESC, p.created_at DESC';
    }

    const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

    // Count total matching (accounts for min_rating HAVING filter if present)
    const countSql = min_rating
      ? `
        SELECT COUNT(*)::int AS total FROM (
          SELECT p.id
          FROM products p
          JOIN categories c ON p.category_id = c.id
          LEFT JOIN reviews r ON p.id = r.product_id
          ${whereClause}
          GROUP BY p.id
          HAVING COALESCE(ROUND(AVG(r.rating), 1), 0) >= ${parseFloat(min_rating)}
        ) filtered_products
      `
      : `
        SELECT COUNT(DISTINCT p.id) AS total
        FROM products p
        JOIN categories c ON p.category_id = c.id
        ${whereClause}
      `;
    const countResult = await query(countSql, params);
    const total = parseInt(countResult.rows[0].total, 10);

    // Fetch items with aggregates
    const sql = `
      SELECT
        p.id, p.name, p.slug, p.description, p.price_per_day, p.deposit_amount,
        p.condition, p.location, p.status, p.social_price, p.est_retail_price,
        p.rules, p.created_at,
        c.id AS category_id, c.name AS category_name, c.slug AS category_slug,
        u.id AS owner_id, u.full_name AS owner_name, u.profile_photo AS owner_photo,
        u.verification_status AS owner_verification,
        COALESCE(
          (SELECT image_url FROM product_images WHERE product_id = p.id ORDER BY is_primary DESC, id ASC LIMIT 1),
          '/images/products/product-placeholder.png'
        ) AS primary_image,
        COALESCE(ROUND(AVG(r.rating), 1), 0) AS avg_rating,
        COUNT(r.id)::int AS review_count
      FROM products p
      JOIN categories c ON p.category_id = c.id
      JOIN users u ON p.owner_id = u.id
      LEFT JOIN reviews r ON p.id = r.product_id
      ${whereClause}
      GROUP BY p.id, c.id, u.id
      ${min_rating ? `HAVING COALESCE(ROUND(AVG(r.rating), 1), 0) >= ${parseFloat(min_rating)}` : ''}
      ORDER BY ${sortClause}
      LIMIT $${params.length + 1} OFFSET $${params.length + 2}
    `;

    const itemsResult = await query(sql, [...params, limitNum, offset]);

    res.json({
      success: true,
      data: itemsResult.rows,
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

async function getProductById(req, res, next) {
  try {
    const { id } = req.params;
    const isNumeric = /^\d+$/.test(id);

    const productSql = `
      SELECT
        p.*,
        c.name AS category_name, c.slug AS category_slug,
        u.id AS owner_id, u.full_name AS owner_name, u.email AS owner_email,
        u.phone AS owner_phone, u.profile_photo AS owner_photo,
        u.verification_status AS owner_verification, u.bio AS owner_bio,
        u.created_at AS owner_joined_at,
        COALESCE(ROUND(AVG(r.rating), 1), 0) AS avg_rating,
        COUNT(r.id)::int AS review_count
      FROM products p
      JOIN categories c ON p.category_id = c.id
      JOIN users u ON p.owner_id = u.id
      LEFT JOIN reviews r ON p.id = r.product_id
      WHERE ${isNumeric ? 'p.id = $1' : 'p.slug = $1'}
      GROUP BY p.id, c.id, u.id
    `;

    const productResult = await query(productSql, [id]);
    if (productResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Barang tidak ditemukan.'
      });
    }

    const product = productResult.rows[0];

    // Get all images
    const imagesResult = await query(
      `SELECT id, image_url, is_primary FROM product_images WHERE product_id = $1 ORDER BY is_primary DESC, id ASC`,
      [product.id]
    );
    product.images = imagesResult.rows;
    product.primary_image = imagesResult.rows[0]?.image_url || '/images/products/product-placeholder.png';

    // Get reviews
    const reviewsResult = await query(
      `SELECT r.id, r.rating, r.comment, r.created_at,
              u.id AS reviewer_id, u.full_name AS reviewer_name, u.profile_photo AS reviewer_photo
       FROM reviews r
       JOIN users u ON r.reviewer_id = u.id
       WHERE r.product_id = $1
       ORDER BY r.created_at DESC
       LIMIT 10`,
      [product.id]
    );
    product.reviews = reviewsResult.rows;

    // Get active booked dates for collision avoidance in calendar
    const bookingsResult = await query(
      `SELECT start_date, end_date, status
       FROM bookings
       WHERE product_id = $1
         AND status IN ('approved', 'awaiting_payment', 'paid', 'ongoing', 'return_requested')
         AND end_date >= CURRENT_DATE
       ORDER BY start_date ASC`,
      [product.id]
    );
    product.booked_dates = bookingsResult.rows;

    res.json({
      success: true,
      product
    });
  } catch (error) {
    next(error);
  }
}

async function createProduct(req, res, next) {
  const client = await pool.connect();
  try {
    const {
      name,
      category_id,
      description,
      price_per_day,
      deposit_amount,
      condition,
      location,
      social_price,
      est_retail_price,
      rules,
      images
    } = req.body;

    if (!name || !category_id || price_per_day === undefined || price_per_day === '' || !location) {
      return res.status(400).json({
        success: false,
        message: 'Nama barang, kategori, harga sewa, dan lokasi wajib diisi.'
      });
    }

    const parsedPrice = parseFloat(price_per_day);
    const parsedDeposit = parseFloat(deposit_amount || 0);
    if (isNaN(parsedPrice) || parsedPrice < 0 || isNaN(parsedDeposit) || parsedDeposit < 0) {
      return res.status(400).json({
        success: false,
        message: 'Harga sewa dan deposit harus berupa angka tidak negatif.'
      });
    }

    const slug = slugify(name);

    await client.query('BEGIN');

    const productRes = await client.query(
      `INSERT INTO products (
        owner_id, category_id, name, slug, description,
        price_per_day, deposit_amount, condition, location,
        status, social_price, est_retail_price, rules
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, 'active', $10, $11, $12)
      RETURNING *`,
      [
        req.user.id,
        category_id,
        name.trim(),
        slug,
        description || '',
        parseFloat(price_per_day),
        parseFloat(deposit_amount || 0),
        condition || 'Baik',
        location.trim(),
        Boolean(social_price),
        parseFloat(est_retail_price || parseFloat(price_per_day) * 30),
        rules || ''
      ]
    );

    const product = productRes.rows[0];

    // Insert images (clean, non-empty, deduplicated)
    const cleanedImages = Array.isArray(images)
      ? [...new Set(images.map((u) => (typeof u === 'string' ? u.trim() : '')).filter(Boolean))]
      : [];
    const imageList = cleanedImages.length > 0
      ? cleanedImages
      : ['/images/products/product-placeholder.png'];

    for (let i = 0; i < imageList.length; i++) {
      await client.query(
        `INSERT INTO product_images (product_id, image_url, is_primary) VALUES ($1, $2, $3)`,
        [product.id, imageList[i], i === 0]
      );
    }

    await client.query('COMMIT');

    res.status(201).json({
      success: true,
      message: 'Barang berhasil ditambahkan.',
      product
    });
  } catch (error) {
    await client.query('ROLLBACK');
    next(error);
  } finally {
    client.release();
  }
}

async function updateProduct(req, res, next) {
  const client = await pool.connect();
  try {
    const { id } = req.params;
    const {
      name,
      category_id,
      description,
      price_per_day,
      deposit_amount,
      condition,
      location,
      status,
      social_price,
      est_retail_price,
      rules,
      images
    } = req.body;

    // Check ownership
    const checkRes = await query('SELECT owner_id FROM products WHERE id = $1', [id]);
    if (checkRes.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Barang tidak ditemukan.'
      });
    }

    if (checkRes.rows[0].owner_id !== req.user.id && req.user.role !== 'ADMIN') {
      return res.status(403).json({
        success: false,
        message: 'Anda tidak memiliki izin mengedit barang ini.'
      });
    }

    await client.query('BEGIN');

    const updateRes = await client.query(
      `UPDATE products
       SET name = COALESCE($1, name),
           category_id = COALESCE($2, category_id),
           description = COALESCE($3, description),
           price_per_day = COALESCE($4, price_per_day),
           deposit_amount = COALESCE($5, deposit_amount),
           condition = COALESCE($6, condition),
           location = COALESCE($7, location),
           status = COALESCE($8, status),
           social_price = COALESCE($9, social_price),
           est_retail_price = COALESCE($10, est_retail_price),
           rules = COALESCE($11, rules),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $12
       RETURNING *`,
      [
        name,
        category_id,
        description,
        price_per_day !== undefined ? parseFloat(price_per_day) : null,
        deposit_amount !== undefined ? parseFloat(deposit_amount) : null,
        condition,
        location,
        status,
        social_price !== undefined ? Boolean(social_price) : null,
        est_retail_price !== undefined ? parseFloat(est_retail_price) : null,
        rules,
        id
      ]
    );

    // If images array provided, replace images
    if (Array.isArray(images)) {
      const cleanedImages = [...new Set(images.map((u) => (typeof u === 'string' ? u.trim() : '')).filter(Boolean))];
      if (cleanedImages.length > 0) {
        await client.query('DELETE FROM product_images WHERE product_id = $1', [id]);
        for (let i = 0; i < cleanedImages.length; i++) {
          await client.query(
            `INSERT INTO product_images (product_id, image_url, is_primary) VALUES ($1, $2, $3)`,
            [id, cleanedImages[i], i === 0]
          );
        }
      }
    }

    await client.query('COMMIT');

    res.json({
      success: true,
      message: 'Barang berhasil diperbarui.',
      product: updateRes.rows[0]
    });
  } catch (error) {
    await client.query('ROLLBACK');
    next(error);
  } finally {
    client.release();
  }
}

async function deleteProduct(req, res, next) {
  try {
    const { id } = req.params;

    const checkRes = await query('SELECT owner_id FROM products WHERE id = $1', [id]);
    if (checkRes.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Barang tidak ditemukan.'
      });
    }

    if (checkRes.rows[0].owner_id !== req.user.id && req.user.role !== 'ADMIN') {
      return res.status(403).json({
        success: false,
        message: 'Anda tidak memiliki izin menghapus barang ini.'
      });
    }

    // Check if there are active bookings
    const activeBooking = await query(
      `SELECT id FROM bookings
       WHERE product_id = $1 AND status IN ('pending', 'approved', 'awaiting_payment', 'paid', 'ongoing', 'return_requested')`,
      [id]
    );

    if (activeBooking.rows.length > 0) {
      // Deactivate instead of hard delete
      await query(`UPDATE products SET status = 'inactive' WHERE id = $1`, [id]);
      return res.json({
        success: true,
        message: 'Barang dinonaktifkan karena memiliki riwayat atau transaksi aktif.'
      });
    }

    // If no active booking, soft delete / set inactive or delete
    await query(`DELETE FROM products WHERE id = $1`, [id]);
    res.json({
      success: true,
      message: 'Barang berhasil dihapus.'
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct
};
