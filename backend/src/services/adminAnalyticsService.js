const { query } = require('../config/db');

const VALID_PERIODS = ['7d', '30d', '90d', 'ytd', 'all'];
const VALID_STATUSES = [
  'all',
  'pending',
  'approved',
  'rejected',
  'awaiting_payment',
  'paid',
  'ongoing',
  'return_requested',
  'completed',
  'cancelled',
  'disputed'
];
const VALID_ACTIVITIES = ['all', 'social', 'regular'];

const REALIZED_STATUSES = ['paid', 'ongoing', 'return_requested', 'completed'];

const STATUS_LABELS = {
  pending: 'Menunggu Persetujuan',
  approved: 'Disetujui',
  awaiting_payment: 'Menunggu Pembayaran',
  paid: 'Sudah Dibayar',
  ongoing: 'Sedang Berjalan',
  return_requested: 'Pengajuan Kembali',
  completed: 'Selesai',
  disputed: 'Dalam Sengketa',
  cancelled: 'Dibatalkan',
  rejected: 'Ditolak'
};

const PERIOD_LABELS = {
  '7d': '7 Hari Terakhir',
  '30d': '30 Hari Terakhir',
  '90d': '90 Hari Terakhir',
  'ytd': 'Tahun Ini',
  'all': 'Semua Waktu'
};

function formatDateId(date) {
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'Asia/Jakarta'
  }).format(date);
}

function getJakartaDateParts(date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).formatToParts(date);

  const map = {};
  for (const part of parts) {
    if (part.type !== 'literal') map[part.type] = Number(part.value);
  }
  return map;
}

function makeJakartaBoundary(year, month, day, endOfDay = false) {
  const mm = String(month).padStart(2, '0');
  const dd = String(day).padStart(2, '0');
  const time = endOfDay ? '23:59:59.999' : '00:00:00.000';
  return new Date(`${year}-${mm}-${dd}T${time}+07:00`);
}

function resolvePeriodRange(period) {
  const safePeriod = VALID_PERIODS.includes(period) ? period : '30d';
  const now = new Date();
  const { year, month, day } = getJakartaDateParts(now);
  const todayStart = makeJakartaBoundary(year, month, day, false);
  const todayEnd = makeJakartaBoundary(year, month, day, true);

  if (safePeriod === 'all') {
    return {
      period: safePeriod,
      label: PERIOD_LABELS[safePeriod],
      startDate: null,
      endDate: null,
      prevStartDate: null,
      prevEndDate: null,
      granularity: 'month',
      rangeLabel: 'Seluruh Riwayat Tercatat'
    };
  }

  let startDate;
  let prevStartDate;
  let prevEndDate;
  let granularity = 'day';

  if (safePeriod === '7d') {
    startDate = new Date(todayStart.getTime() - 6 * 86400000);
    prevStartDate = new Date(startDate.getTime() - 7 * 86400000);
    prevEndDate = new Date(startDate.getTime() - 1);
    granularity = 'day';
  } else if (safePeriod === '30d') {
    startDate = new Date(todayStart.getTime() - 29 * 86400000);
    prevStartDate = new Date(startDate.getTime() - 30 * 86400000);
    prevEndDate = new Date(startDate.getTime() - 1);
    granularity = 'day';
  } else if (safePeriod === '90d') {
    startDate = new Date(todayStart.getTime() - 89 * 86400000);
    prevStartDate = new Date(startDate.getTime() - 90 * 86400000);
    prevEndDate = new Date(startDate.getTime() - 1);
    granularity = 'week';
  } else {
    // ytd
    startDate = makeJakartaBoundary(year, 1, 1, false);
    const spanMs = todayEnd.getTime() - startDate.getTime();
    prevStartDate = new Date(startDate.getTime() - spanMs - 1);
    prevEndDate = new Date(startDate.getTime() - 1);
    granularity = 'month';
  }

  return {
    period: safePeriod,
    label: PERIOD_LABELS[safePeriod],
    startDate,
    endDate: todayEnd,
    prevStartDate,
    prevEndDate,
    granularity,
    rangeLabel: `${formatDateId(startDate)} - ${formatDateId(todayEnd)}`
  };
}

function buildBookingWhere({ startDate, endDate, status, activity }) {
  const conditions = [];
  const params = [];

  if (startDate && endDate) {
    params.push(startDate.toISOString(), endDate.toISOString());
    conditions.push(`b.created_at >= $${params.length - 1} AND b.created_at <= $${params.length}`);
  }

  if (status && status !== 'all') {
    params.push(status);
    conditions.push(`b.status = $${params.length}`);
  }

  if (activity === 'social') {
    conditions.push(`p.social_price = true`);
  } else if (activity === 'regular') {
    conditions.push(`p.social_price = false`);
  }

  return {
    whereClause: conditions.length ? `WHERE ${conditions.join(' AND ')}` : '',
    params
  };
}

function calcGrowth(curr, prev, hasPrevWindow) {
  if (!hasPrevWindow) {
    return {
      available: false,
      prev_value: null,
      percent: null,
      direction: null,
      note: 'Periode Semua Waktu tidak memiliki rentang pembanding.'
    };
  }
  if (!prev || prev === 0) {
    return {
      available: false,
      prev_value: 0,
      percent: null,
      direction: null,
      note: curr > 0 ? 'Belum ada data pembanding periode sebelumnya' : 'Belum ada data pada kedua periode'
    };
  }
  const pct = Number((((curr - prev) / prev) * 100).toFixed(1));
  return {
    available: true,
    prev_value: prev,
    percent: pct,
    direction: pct > 0 ? 'up' : pct < 0 ? 'down' : 'flat',
    note: `vs periode sebelumnya`
  };
}

async function fetchSummaryMetrics(range, status, activity) {
  const { whereClause, params } = buildBookingWhere({
    startDate: range.startDate,
    endDate: range.endDate,
    status,
    activity
  });

  const sql = `
    SELECT
      COUNT(*)::int AS total_bookings,
      COUNT(CASE WHEN b.status = 'completed' THEN 1 END)::int AS completed_bookings,
      COUNT(CASE WHEN b.status IN ('paid', 'ongoing', 'return_requested', 'completed') THEN 1 END)::int AS realized_bookings,
      COALESCE(SUM(CASE WHEN b.status IN ('paid', 'ongoing', 'return_requested', 'completed') THEN b.total_amount ELSE 0 END), 0)::numeric AS total_transaction_value,
      COALESCE(SUM(CASE WHEN b.status IN ('paid', 'ongoing', 'return_requested', 'completed') THEN b.rental_price ELSE 0 END), 0)::numeric AS rental_revenue,
      COALESCE(SUM(CASE WHEN b.status IN ('paid', 'ongoing', 'return_requested', 'completed') THEN b.deposit_amount ELSE 0 END), 0)::numeric AS deposit_total,
      COALESCE(SUM(CASE WHEN b.status IN ('paid', 'ongoing', 'return_requested', 'completed') AND COALESCE(p.est_retail_price, 0) > 0 THEN GREATEST(p.est_retail_price - b.rental_price, 0) ELSE 0 END), 0)::numeric AS estimated_renter_savings,
      COUNT(CASE WHEN b.status IN ('paid', 'ongoing', 'return_requested', 'completed') AND COALESCE(p.est_retail_price, 0) > 0 THEN 1 END)::int AS savings_eligible_bookings,
      COUNT(CASE WHEN p.social_price = true THEN 1 END)::int AS social_bookings_count,
      COUNT(CASE WHEN p.social_price = false THEN 1 END)::int AS regular_bookings_count,
      COALESCE(SUM(CASE WHEN p.social_price = true AND b.status IN ('paid', 'ongoing', 'return_requested', 'completed') THEN b.rental_price ELSE 0 END), 0)::numeric AS social_rental_revenue,
      COALESCE(SUM(CASE WHEN p.social_price = true AND b.status IN ('paid', 'ongoing', 'return_requested', 'completed') AND COALESCE(p.est_retail_price, 0) > 0 THEN GREATEST(p.est_retail_price - b.rental_price, 0) ELSE 0 END), 0)::numeric AS social_estimated_savings
    FROM bookings b
    JOIN products p ON b.product_id = p.id
    ${whereClause}
  `;

  const res = await query(sql, params);
  const row = res.rows[0];
  const realized = row.realized_bookings || 0;
  const totalTx = parseFloat(row.total_transaction_value) || 0;

  return {
    total_bookings: row.total_bookings || 0,
    completed_bookings: row.completed_bookings || 0,
    realized_bookings: realized,
    total_transaction_value: totalTx,
    rental_revenue: parseFloat(row.rental_revenue) || 0,
    deposit_total: parseFloat(row.deposit_total) || 0,
    avg_booking_value: realized > 0 ? Math.round(totalTx / realized) : 0,
    estimated_renter_savings: parseFloat(row.estimated_renter_savings) || 0,
    savings_eligible_bookings: row.savings_eligible_bookings || 0,
    social_bookings_count: row.social_bookings_count || 0,
    regular_bookings_count: row.regular_bookings_count || 0,
    social_rental_revenue: parseFloat(row.social_rental_revenue) || 0,
    social_estimated_savings: parseFloat(row.social_estimated_savings) || 0
  };
}

function getJakartaDateKey(date) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).format(date);
}

function buildTrendSkeleton(range, minBookingDate, maxBookingDate) {
  const buckets = [];
  const gran = range.granularity;

  if (gran === 'day') {
    const startMs = range.startDate.getTime();
    const endMs = range.endDate.getTime();
    for (let t = startMs; t <= endMs; t += 86400000) {
      const d = new Date(t);
      const key = getJakartaDateKey(d);
      const shortLabel = new Intl.DateTimeFormat('id-ID', {
        day: '2-digit',
        month: 'short',
        timeZone: 'Asia/Jakarta'
      }).format(d);
      buckets.push({
        key,
        label: shortLabel,
        full_label: formatDateId(d),
        total_bookings: 0,
        transaction_value: 0,
        rental_revenue: 0
      });
    }
    return buckets;
  }

  if (gran === 'week') {
    const startMs = range.startDate.getTime();
    const endMs = range.endDate.getTime();
    // Align weekly buckets to Monday in Asia/Jakarta matching Postgres DATE_TRUNC('week', ... AT TIME ZONE 'Asia/Jakarta')
    const startLocal = new Date(getJakartaDateKey(new Date(startMs)) + 'T00:00:00+07:00');
    const dayOfWeek = new Date(startLocal.getTime() + 7 * 3600000).getUTCDay(); // 0=Sun..6=Sat
    const diffToMon = (dayOfWeek + 6) % 7;
    let cursor = new Date(startLocal.getTime() - diffToMon * 86400000);
    while (cursor.getTime() <= endMs) {
      const key = getJakartaDateKey(cursor);
      const weekEnd = new Date(Math.min(cursor.getTime() + 6 * 86400000, endMs));
      const label = new Intl.DateTimeFormat('id-ID', {
        day: '2-digit',
        month: 'short',
        timeZone: 'Asia/Jakarta'
      }).format(cursor);
      buckets.push({
        key,
        label,
        full_label: `${formatDateId(cursor)} - ${formatDateId(weekEnd)}`,
        total_bookings: 0,
        transaction_value: 0,
        rental_revenue: 0
      });
      cursor = new Date(cursor.getTime() + 7 * 86400000);
    }
    return buckets;
  }

  // Month granularity ('ytd' or 'all')
  const { year: curYear, month: curMonth } = getJakartaDateParts(new Date());
  let startYear = curYear;
  let startMonth = 1;

  if (range.period === 'all') {
    if (!minBookingDate) return [];
    const minParts = getJakartaDateParts(new Date(minBookingDate));
    startYear = minParts.year;
    startMonth = minParts.month;
  }

  let endYear = curYear;
  let endMonth = curMonth;
  if (range.period === 'all' && maxBookingDate) {
    const maxParts = getJakartaDateParts(new Date(maxBookingDate));
    if (maxParts.year > endYear || (maxParts.year === endYear && maxParts.month > endMonth)) {
      endYear = maxParts.year;
      endMonth = maxParts.month;
    }
  }

  let y = startYear;
  let m = startMonth;
  while (y < endYear || (y === endYear && m <= endMonth)) {
    const mm = String(m).padStart(2, '0');
    const key = `${y}-${mm}-01`;
    const refDate = makeJakartaBoundary(y, m, 1, false);
    const label = new Intl.DateTimeFormat('id-ID', {
      month: 'short',
      year: startYear !== endYear ? '2-digit' : undefined,
      timeZone: 'Asia/Jakarta'
    }).format(refDate);
    const fullLabel = new Intl.DateTimeFormat('id-ID', {
      month: 'long',
      year: 'numeric',
      timeZone: 'Asia/Jakarta'
    }).format(refDate);
    buckets.push({
      key,
      label,
      full_label: fullLabel,
      total_bookings: 0,
      transaction_value: 0,
      rental_revenue: 0
    });
    m += 1;
    if (m > 12) {
      m = 1;
      y += 1;
    }
  }
  return buckets;
}

async function fetchTrendSeries(range, status, activity) {
  const { whereClause, params } = buildBookingWhere({
    startDate: range.startDate,
    endDate: range.endDate,
    status,
    activity
  });

  const truncUnit = range.granularity;
  const sql = `
    SELECT
      TO_CHAR(DATE_TRUNC('${truncUnit}', b.created_at AT TIME ZONE 'Asia/Jakarta'), 'YYYY-MM-DD') AS bucket_key,
      COUNT(*)::int AS total_bookings,
      COALESCE(SUM(CASE WHEN b.status IN ('paid', 'ongoing', 'return_requested', 'completed') THEN b.total_amount ELSE 0 END), 0)::numeric AS transaction_value,
      COALESCE(SUM(CASE WHEN b.status IN ('paid', 'ongoing', 'return_requested', 'completed') THEN b.rental_price ELSE 0 END), 0)::numeric AS rental_revenue
    FROM bookings b
    JOIN products p ON b.product_id = p.id
    ${whereClause}
    GROUP BY 1
    ORDER BY 1 ASC
  `;

  const res = await query(sql, params);
  let minDate = null;
  let maxDate = null;
  if (range.period === 'all' && res.rows.length > 0) {
    minDate = `${res.rows[0].bucket_key}T00:00:00+07:00`;
    maxDate = `${res.rows[res.rows.length - 1].bucket_key}T00:00:00+07:00`;
  }

  const skeleton = buildTrendSkeleton(range, minDate, maxDate);
  const byKey = new Map(skeleton.map((b) => [b.key, b]));

  for (const row of res.rows) {
    const target = byKey.get(row.bucket_key);
    if (target) {
      target.total_bookings = row.total_bookings;
      target.transaction_value = parseFloat(row.transaction_value) || 0;
      target.rental_revenue = parseFloat(row.rental_revenue) || 0;
    }
  }

  return skeleton;
}

async function fetchStatusDistribution(range, status, activity, totalBookings) {
  const { whereClause, params } = buildBookingWhere({
    startDate: range.startDate,
    endDate: range.endDate,
    status,
    activity
  });

  const res = await query(
    `SELECT b.status, COUNT(*)::int AS count
     FROM bookings b
     JOIN products p ON b.product_id = p.id
     ${whereClause}
     GROUP BY b.status`,
    params
  );

  const countMap = {};
  for (const row of res.rows) {
    countMap[row.status] = row.count;
  }

  const orderedStatuses = [
    'pending',
    'awaiting_payment',
    'paid',
    'ongoing',
    'return_requested',
    'completed',
    'disputed',
    'cancelled'
  ];

  // Include approved/rejected only if present in filtered dataset
  if (countMap.approved) orderedStatuses.splice(1, 0, 'approved');
  if (countMap.rejected) orderedStatuses.push('rejected');

  const items = orderedStatuses.map((st) => {
    const count = countMap[st] || 0;
    return {
      status: st,
      label: STATUS_LABELS[st] || st,
      count,
      percentage: totalBookings > 0 ? Number(((count / totalBookings) * 100).toFixed(1)) : 0
    };
  });

  let dominant = null;
  for (const item of items) {
    if (item.count > 0 && (!dominant || item.count > dominant.count)) {
      dominant = item;
    }
  }

  return { items, dominant };
}

async function fetchOwnerAndProductPerformance(range, status, activity, totalBookings) {
  const { whereClause, params } = buildBookingWhere({
    startDate: range.startDate,
    endDate: range.endDate,
    status,
    activity
  });

  const [ownerCountsRes, productCountsRes, ownerRankRes, productRankRes, categoryRankRes] = await Promise.all([
    query(`
      SELECT
        COUNT(CASE WHEN role = 'OWNER' AND is_active = true THEN 1 END)::int AS active_owners,
        (SELECT COUNT(DISTINCT p.owner_id)::int
         FROM products p
         JOIN users u ON p.owner_id = u.id
         WHERE p.status = 'active' AND u.role = 'OWNER' AND u.is_active = true) AS owners_with_active_products
      FROM users
    `),
    query(`
      SELECT
        COUNT(*)::int AS total_products,
        COUNT(CASE WHEN status = 'active' THEN 1 END)::int AS active_products,
        COUNT(CASE WHEN status = 'inactive' THEN 1 END)::int AS inactive_products,
        COUNT(CASE WHEN status = 'maintenance' THEN 1 END)::int AS maintenance_products,
        COUNT(CASE WHEN social_price = true THEN 1 END)::int AS total_social_products,
        COUNT(CASE WHEN status = 'active' AND social_price = true THEN 1 END)::int AS active_social_products
      FROM products
    `),
    query(
      `SELECT
         u.id AS owner_id,
         u.full_name AS owner_name,
         COUNT(b.id)::int AS booking_count,
         COALESCE(SUM(CASE WHEN b.status IN ('paid', 'ongoing', 'return_requested', 'completed') THEN b.total_amount ELSE 0 END), 0)::numeric AS transaction_value,
         COALESCE(SUM(CASE WHEN b.status IN ('paid', 'ongoing', 'return_requested', 'completed') THEN b.rental_price ELSE 0 END), 0)::numeric AS rental_revenue
       FROM bookings b
       JOIN products p ON b.product_id = p.id
       JOIN users u ON b.owner_id = u.id
       ${whereClause}
       GROUP BY u.id, u.full_name
       ORDER BY booking_count DESC, transaction_value DESC`,
      params
    ),
    query(
      `SELECT
         p.id AS product_id,
         p.name AS product_name,
         c.name AS category_name,
         p.social_price,
         p.status AS product_status,
         COUNT(b.id)::int AS booking_count,
         COALESCE(SUM(CASE WHEN b.status IN ('paid', 'ongoing', 'return_requested', 'completed') THEN b.total_amount ELSE 0 END), 0)::numeric AS transaction_value,
         COALESCE(SUM(CASE WHEN b.status IN ('paid', 'ongoing', 'return_requested', 'completed') THEN b.rental_price ELSE 0 END), 0)::numeric AS rental_revenue
       FROM bookings b
       JOIN products p ON b.product_id = p.id
       JOIN categories c ON p.category_id = c.id
       ${whereClause}
       GROUP BY p.id, p.name, c.name, p.social_price, p.status
       ORDER BY booking_count DESC, transaction_value DESC`,
      params
    ),
    query(
      `SELECT
         c.id AS category_id,
         c.name AS category_name,
         COUNT(b.id)::int AS booking_count,
         COALESCE(SUM(CASE WHEN b.status IN ('paid', 'ongoing', 'return_requested', 'completed') THEN b.total_amount ELSE 0 END), 0)::numeric AS transaction_value,
         COALESCE(SUM(CASE WHEN b.status IN ('paid', 'ongoing', 'return_requested', 'completed') THEN b.rental_price ELSE 0 END), 0)::numeric AS rental_revenue
       FROM bookings b
       JOIN products p ON b.product_id = p.id
       JOIN categories c ON p.category_id = c.id
       ${whereClause}
       GROUP BY c.id, c.name
       ORDER BY booking_count DESC, transaction_value DESC`,
      params
    )
  ]);

  const owners = ownerRankRes.rows.map((r) => ({
    ...r,
    transaction_value: parseFloat(r.transaction_value) || 0,
    rental_revenue: parseFloat(r.rental_revenue) || 0
  }));

  const products = productRankRes.rows.map((r) => ({
    ...r,
    transaction_value: parseFloat(r.transaction_value) || 0,
    rental_revenue: parseFloat(r.rental_revenue) || 0
  }));

  const categories = categoryRankRes.rows.map((r) => ({
    ...r,
    transaction_value: parseFloat(r.transaction_value) || 0,
    rental_revenue: parseFloat(r.rental_revenue) || 0,
    share_percent: totalBookings > 0 ? Number(((r.booking_count / totalBookings) * 100).toFixed(1)) : 0
  }));

  return {
    ownerCounts: ownerCountsRes.rows[0],
    productCounts: productCountsRes.rows[0],
    topOwnersByBookings: owners.slice(0, 5),
    topOwnersByRevenue: [...owners]
      .filter((o) => o.transaction_value > 0)
      .sort((a, b) => b.transaction_value - a.transaction_value || b.booking_count - a.booking_count)
      .slice(0, 5),
    topProductsByBookings: products.slice(0, 5),
    topProductsByRevenue: [...products]
      .filter((p) => p.transaction_value > 0)
      .sort((a, b) => b.transaction_value - a.transaction_value || b.booking_count - a.booking_count)
      .slice(0, 5),
    categories
  };
}

function buildInsights({
  range,
  current,
  comparisons,
  statusDistribution,
  topOwnersByBookings,
  categories,
  socialTariff
}) {
  const insights = [];

  if (current.total_bookings === 0) {
    insights.push({
      type: 'info',
      title: 'Belum Ada Transaksi pada Filter Terpilih',
      text: `Tidak ditemukan data booking untuk periode ${range.label} dengan filter saat ini. Coba perluas rentang waktu atau ubah filter status.`
    });
    return insights;
  }

  // 1. Period growth insight
  if (comparisons.total_bookings.available) {
    const pct = comparisons.total_bookings.percent;
    const prev = comparisons.total_bookings.prev_value;
    const verb = pct > 0 ? `meningkat ${pct}%` : pct < 0 ? `menurun ${Math.abs(pct)}%` : 'stabil (0%)';
    insights.push({
      type: pct > 0 ? 'positive' : pct < 0 ? 'warning' : 'neutral',
      title: 'Pertumbuhan Aktivitas Booking',
      text: `Jumlah booking pada ${range.label} ${verb} (${current.total_bookings} booking vs ${prev} booking pada periode sebelumnya).`
    });
  } else {
    insights.push({
      type: 'neutral',
      title: 'Keterbatasan Pembanding Historis',
      text: `${comparisons.total_bookings.note}. Total tercatat ${current.total_bookings} booking pada periode ${range.label}.`
    });
  }

  // 2. Top category
  if (categories.length > 0) {
    const topCat = categories[0];
    insights.push({
      type: 'neutral',
      title: 'Kategori Paling Diminati',
      text: `Kategori ${topCat.category_name} mencatat penyewaan tertinggi dengan ${topCat.booking_count} booking (${topCat.share_percent}% dari total booking periode ini).`
    });
  }

  // 3. Dominant booking status
  if (statusDistribution.dominant) {
    const dom = statusDistribution.dominant;
    insights.push({
      type: dom.status === 'disputed' ? 'warning' : 'neutral',
      title: 'Status Booking Dominan',
      text: `Status "${dom.label}" mendominasi transaksi sebesar ${dom.percentage}% (${dom.count} dari ${current.total_bookings} booking).`
    });
  }

  // 4. Most active owner
  if (topOwnersByBookings.length > 0) {
    const topOwner = topOwnersByBookings[0];
    insights.push({
      type: 'neutral',
      title: 'Pemilik Paling Aktif',
      text: `${topOwner.owner_name} memimpin aktivitas penyewaan dengan ${topOwner.booking_count} booking (nilai transaksi Rp ${Math.round(topOwner.transaction_value).toLocaleString('id-ID')}).`
    });
  }

  // 5. Social vs Regular tariff usage
  insights.push({
    type: 'neutral',
    title: 'Proporsi Tarif Sosial vs Reguler',
    text: `Tarif Sosial berkontribusi ${socialTariff.social_booking_share_percent}% (${socialTariff.social_bookings_count} booking) dibanding Tarif Reguler sebanyak ${current.regular_bookings_count} booking.`
  });

  return insights;
}

async function getAdminAnalyticsData({ period = '30d', status = 'all', activity = 'all' } = {}) {
  const safeStatus = VALID_STATUSES.includes(status) ? status : 'all';
  const safeActivity = VALID_ACTIVITIES.includes(activity) ? activity : 'all';
  const range = resolvePeriodRange(period);
  const hasPrevWindow = Boolean(range.prevStartDate && range.prevEndDate);

  const current = await fetchSummaryMetrics(range, safeStatus, safeActivity);

  let prev = null;
  if (hasPrevWindow) {
    prev = await fetchSummaryMetrics(
      { startDate: range.prevStartDate, endDate: range.prevEndDate },
      safeStatus,
      safeActivity
    );
  }

  const comparisons = {
    total_bookings: calcGrowth(current.total_bookings, prev?.total_bookings, hasPrevWindow),
    total_transaction_value: calcGrowth(current.total_transaction_value, prev?.total_transaction_value, hasPrevWindow),
    rental_revenue: calcGrowth(current.rental_revenue, prev?.rental_revenue, hasPrevWindow),
    completed_bookings: calcGrowth(current.completed_bookings, prev?.completed_bookings, hasPrevWindow),
    avg_booking_value: calcGrowth(current.avg_booking_value, prev?.avg_booking_value, hasPrevWindow),
    estimated_renter_savings: calcGrowth(current.estimated_renter_savings, prev?.estimated_renter_savings, hasPrevWindow)
  };

  const [trend, statusDistribution, perf] = await Promise.all([
    fetchTrendSeries(range, safeStatus, safeActivity),
    fetchStatusDistribution(range, safeStatus, safeActivity, current.total_bookings),
    fetchOwnerAndProductPerformance(range, safeStatus, safeActivity, current.total_bookings)
  ]);

  const socialTariff = {
    active_social_products: perf.productCounts.active_social_products,
    total_social_products: perf.productCounts.total_social_products,
    social_bookings_count: current.social_bookings_count,
    regular_bookings_count: current.regular_bookings_count,
    social_booking_share_percent:
      current.total_bookings > 0
        ? Number(((current.social_bookings_count / current.total_bookings) * 100).toFixed(1))
        : 0,
    social_rental_revenue: current.social_rental_revenue,
    social_estimated_savings: current.social_estimated_savings,
    subsidy_amount_available: false,
    subsidy_note: 'Belum tersedia: tabel produk menandai status tarif sosial tanpa menyimpan tarif reguler pembanding per produk.',
    savings_disclaimer:
      'Estimasi penghematan dihitung hanya dari transaksi terbayar/berjalan/selesai dengan rumus (est_retail_price - rental_price) apabila harga ritel acuan tersedia. Produk tarif sosial yang belum pernah disewa tidak dihitung sebagai penghematan.'
  };

  const insights = buildInsights({
    range,
    current,
    comparisons,
    statusDistribution,
    topOwnersByBookings: perf.topOwnersByBookings,
    categories: perf.categories,
    socialTariff
  });

  return {
    filters: {
      period: range.period,
      period_label: range.label,
      range_label: range.rangeLabel,
      granularity: range.granularity,
      status: safeStatus,
      status_label: safeStatus === 'all' ? 'Semua Status' : (STATUS_LABELS[safeStatus] || safeStatus),
      activity: safeActivity,
      activity_label:
        safeActivity === 'social' ? 'Tarif Sosial' : safeActivity === 'regular' ? 'Tarif Reguler' : 'Semua Aktivitas',
      generated_at: new Date().toISOString()
    },
    kpis: {
      total_bookings: current.total_bookings,
      realized_bookings: current.realized_bookings,
      total_transaction_value: current.total_transaction_value,
      rental_revenue: current.rental_revenue,
      deposit_total: current.deposit_total,
      completed_bookings: current.completed_bookings,
      avg_booking_value: current.avg_booking_value,
      estimated_renter_savings: current.estimated_renter_savings,
      savings_eligible_bookings: current.savings_eligible_bookings,
      comparisons
    },
    trend,
    status_distribution: statusDistribution,
    owner_performance: {
      active_owners: perf.ownerCounts.active_owners,
      owners_with_active_products: perf.ownerCounts.owners_with_active_products,
      top_by_bookings: perf.topOwnersByBookings,
      top_by_revenue: perf.topOwnersByRevenue
    },
    product_performance: {
      total_products: perf.productCounts.total_products,
      active_products: perf.productCounts.active_products,
      inactive_products: perf.productCounts.inactive_products,
      maintenance_products: perf.productCounts.maintenance_products,
      top_by_bookings: perf.topProductsByBookings,
      top_by_revenue: perf.topProductsByRevenue,
      top_categories: perf.categories
    },
    social_tariff: socialTariff,
    insights,
    methodology_notes: [
      'Nilai Transaksi dan Pendapatan Sewa hanya menghitung booking terbayar (paid, ongoing, return_requested, completed) tanpa menghitung transaksi berstatus pending/cancelled/disputed.',
      'Pendapatan Sewa merupakan nilai sewa murni di luar uang jaminan (deposit).',
      'Setiap booking dihitung tepat satu kali berdasarkan baris unik pada tabel bookings.'
    ]
  };
}

module.exports = {
  getAdminAnalyticsData,
  VALID_PERIODS,
  VALID_STATUSES,
  VALID_ACTIVITIES
};
