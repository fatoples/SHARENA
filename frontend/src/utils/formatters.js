export const BOOKING_STATUS_LABELS = {
  pending: 'Menunggu Persetujuan',
  approved: 'Disetujui',
  rejected: 'Ditolak',
  awaiting_payment: 'Menunggu Pembayaran',
  paid: 'Sudah Dibayar',
  ongoing: 'Sedang Berjalan',
  return_requested: 'Pengembalian Diajukan',
  completed: 'Selesai',
  cancelled: 'Dibatalkan',
  disputed: 'Sengketa'
};

export function formatRupiah(value) {
  return Math.round(Number(value || 0)).toLocaleString('id-ID');
}

export function formatDate(dateStr, options = { day: 'numeric', month: 'short', year: 'numeric' }) {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('id-ID', options);
}

export function formatDateTime(dateStr) {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

export function formatBookingStatus(status) {
  return BOOKING_STATUS_LABELS[status] || status;
}

export function statusBadgeClass(status) {
  return status ? `badge-${String(status).replace('_', '-')}` : '';
}
