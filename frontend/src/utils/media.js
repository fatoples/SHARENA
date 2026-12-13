const API_ORIGIN = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');

export const DEFAULT_AVATARS = {
  ADMIN: '/images/avatars/admin-default.png',
  OWNER: '/images/avatars/owner-default.png',
  RENTER: '/images/avatars/renter-default.png'
};

export const PRODUCT_PLACEHOLDER = '/images/products/product-placeholder.png';

export function resolveMediaUrl(url) {
  if (!url || typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('/uploads/') && API_ORIGIN) {
    return `${API_ORIGIN}${trimmed}`;
  }
  return trimmed;
}

export function getDefaultAvatar(role = 'RENTER') {
  const key = String(role || 'RENTER').toUpperCase();
  return DEFAULT_AVATARS[key] || DEFAULT_AVATARS.RENTER;
}

export function getAvatarUrl(photo, role = 'RENTER') {
  const resolved = resolveMediaUrl(photo);
  if (resolved) return resolved;
  return getDefaultAvatar(role);
}

export function getProductImageUrl(url) {
  const resolved = resolveMediaUrl(url);
  if (resolved) return resolved;
  return PRODUCT_PLACEHOLDER;
}

export function handleImgError(event, fallbackUrl = PRODUCT_PLACEHOLDER) {
  const img = event?.target;
  if (!img || img.dataset.fallbackApplied === '1') return;
  img.dataset.fallbackApplied = '1';
  img.src = fallbackUrl;
}
