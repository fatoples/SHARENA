export const DEFAULT_AVATARS = {
  ADMIN: '/images/avatars/admin-default.png',
  OWNER: '/images/avatars/owner-default.png',
  RENTER: '/images/avatars/renter-default.png'
};

export const PRODUCT_PLACEHOLDER = '/images/products/product-placeholder.png';

export function getDefaultAvatar(role = 'RENTER') {
  const key = String(role || 'RENTER').toUpperCase();
  return DEFAULT_AVATARS[key] || DEFAULT_AVATARS.RENTER;
}

export function getAvatarUrl(photo, role = 'RENTER') {
  if (photo && typeof photo === 'string' && photo.trim()) {
    return photo.trim();
  }
  return getDefaultAvatar(role);
}

export function getProductImageUrl(url) {
  if (url && typeof url === 'string' && url.trim()) {
    return url.trim();
  }
  return PRODUCT_PLACEHOLDER;
}

export function handleImgError(event, fallbackUrl = PRODUCT_PLACEHOLDER) {
  const img = event?.target;
  if (!img || img.dataset.fallbackApplied === '1') return;
  img.dataset.fallbackApplied = '1';
  img.src = fallbackUrl;
}
