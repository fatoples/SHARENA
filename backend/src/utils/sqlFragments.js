const PRODUCT_PLACEHOLDER_IMAGE = '/images/products/product-placeholder.png';

function primaryProductImageSql(productAlias = 'p', columnAlias = 'primary_image') {
  return `COALESCE(
    (SELECT image_url FROM product_images WHERE product_id = ${productAlias}.id ORDER BY is_primary DESC, id ASC LIMIT 1),
    '${PRODUCT_PLACEHOLDER_IMAGE}'
  ) AS ${columnAlias}`;
}

function parsePagination(query = {}, defaultLimit = 20, maxLimit = 50) {
  const pageNum = Math.max(1, parseInt(query.page, 10) || 1);
  const limitNum = Math.max(1, Math.min(maxLimit, parseInt(query.limit, 10) || defaultLimit));
  const offset = (pageNum - 1) * limitNum;
  return { pageNum, limitNum, offset };
}

function buildPaginationMeta(total, pageNum, limitNum) {
  return {
    total,
    page: pageNum,
    limit: limitNum,
    total_pages: Math.ceil(total / limitNum)
  };
}

function slugifyText(text, withTimestampSuffix = false) {
  const base = String(text || '')
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^\w-]+/g, '')
    .replace(/--+/g, '-');

  return withTimestampSuffix ? `${base}-${Date.now().toString().slice(-4)}` : base;
}

module.exports = {
  PRODUCT_PLACEHOLDER_IMAGE,
  primaryProductImageSql,
  parsePagination,
  buildPaginationMeta,
  slugifyText
};
