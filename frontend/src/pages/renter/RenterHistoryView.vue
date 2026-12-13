<template>
  <div class="renter-history">
    <p class="page-desc">Arsip seluruh transaksi booking, catatan pembayaran simulasi, dan ulasan yang pernah Anda berikan.</p>

    <div class="sub-tabs">
      <button :class="['sub-tab', { active: tab === 'bookings' }]" @click="tab = 'bookings'">
        Riwayat Transaksi ({{ bookings.length }})
      </button>
      <button :class="['sub-tab', { active: tab === 'payments' }]" @click="tab = 'payments'">
        Informasi Pembayaran ({{ payments.length }})
      </button>
      <button :class="['sub-tab', { active: tab === 'reviews' }]" @click="tab = 'reviews'">
        Ulasan Diberikan ({{ reviews.length }})
      </button>
    </div>

    <div v-if="loading" class="skeleton" style="height: 160px;"></div>

    <!-- Bookings History -->
    <div v-else-if="tab === 'bookings'">
      <div v-if="bookings.length === 0" class="empty-block">Belum ada riwayat booking.</div>
      <div v-else class="bookings-list">
        <div v-for="b in bookings" :key="b.id" class="booking-row">
          <img :src="getProductImageUrl(b.product_image)" :alt="b.product_name" class="booking-img" @error="e => handleImgError(e)" />
          <div class="booking-body">
            <div class="booking-top">
              <span class="booking-code">#{{ b.booking_code }}</span>
              <span :class="['badge', `badge-${b.status.replace('_', '-')}`]">{{ formatStatus(b.status) }}</span>
            </div>
            <router-link :to="`/dashboard/renter/booking/${b.id}`" class="booking-name">{{ b.product_name }}</router-link>
            <div class="booking-meta">
              <span>Pemilik: <strong>{{ b.owner_name }}</strong></span>
              <span>·</span>
              <span>{{ formatDate(b.start_date) }} – {{ formatDate(b.end_date) }}</span>
            </div>
          </div>
          <div class="booking-right">
            <div class="booking-price">Rp {{ formatRupiah(b.total_amount) }}</div>
            <router-link :to="`/dashboard/renter/booking/${b.id}`" class="btn btn-outline btn-sm">Detail</router-link>
          </div>
        </div>
      </div>
    </div>

    <!-- Payment History -->
    <div v-else-if="tab === 'payments'">
      <div class="sim-notice">
        <strong>Mode Simulasi Akademik:</strong> Seluruh transaksi pembayaran dan pengembalian deposit adalah simulasi proyek akademik.
      </div>
      <div v-if="payments.length === 0" class="empty-block">Belum ada catatan pembayaran.</div>
      <div v-else class="card table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>Referensi</th>
              <th>Barang & Kode</th>
              <th>Metode</th>
              <th>Nominal</th>
              <th>Status Deposit</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="pay in payments" :key="pay.id">
              <td><strong>{{ pay.transaction_reference }}</strong></td>
              <td>
                <router-link :to="`/dashboard/renter/booking/${pay.booking_id}`" class="link-primary">{{ pay.product_name }}</router-link>
                <div class="sub-xs">#{{ pay.booking_code }}</div>
              </td>
              <td>{{ pay.payment_method }}</td>
              <td><strong>Rp {{ formatRupiah(pay.amount) }}</strong></td>
              <td>
                <span v-if="pay.refund_deposit_status === 'refunded'" class="badge badge-completed">Dikembalikan (Simulasi)</span>
                <span v-else class="badge badge-pending">Ditahan Sementara</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- My Reviews -->
    <div v-else-if="tab === 'reviews'">
      <div v-if="reviews.length === 0" class="empty-block">Anda belum memberikan ulasan.</div>
      <div v-else class="reviews-grid">
        <div v-for="rev in reviews" :key="rev.id" class="card review-card">
          <div class="rev-top">
            <router-link :to="`/dashboard/renter/booking/${rev.booking_id}`" class="rev-prod">{{ rev.product_name }}</router-link>
            <span>{{ '★'.repeat(rev.rating) }}{{ '☆'.repeat(5 - rev.rating) }}</span>
          </div>
          <div class="rev-meta">Booking #{{ rev.booking_code }} · Pemilik: {{ rev.owner_name }}</div>
          <p class="rev-comment">"{{ rev.comment || 'Tidak ada komentar.' }}"</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { api } from '../../services/api';
import { getProductImageUrl, handleImgError } from '../../utils/media';

const tab = ref('bookings');
const loading = ref(true);
const bookings = ref([]);
const payments = ref([]);
const reviews = ref([]);

function formatRupiah(val) { return Number(val || 0).toLocaleString('id-ID'); }
function formatDate(d) { return d ? new Date(d).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) : ''; }
function formatStatus(st) {
  const map = {
    pending: 'Menunggu Persetujuan', approved: 'Disetujui', rejected: 'Ditolak',
    awaiting_payment: 'Menunggu Pembayaran', paid: 'Sudah Dibayar', ongoing: 'Sedang Berjalan',
    return_requested: 'Pengembalian Diajukan', completed: 'Selesai', cancelled: 'Dibatalkan', disputed: 'Sengketa'
  };
  return map[st] || st;
}

onMounted(async () => {
  try {
    const [bRes, pRes, rRes] = await Promise.all([
      api.bookings.getAll({ role: 'renter' }),
      api.payments.getHistory(),
      api.reviews.getMy()
    ]);
    bookings.value = bRes.data || [];
    payments.value = pRes.payments || [];
    reviews.value = rRes.reviews || [];
  } finally {
    loading.value = false;
  }
});
</script>

<style scoped>
.page-desc { color: var(--muted); font-size: 0.9rem; margin-bottom: 18px; }
.sub-tabs { display: flex; gap: 20px; border-bottom: 1px solid var(--line); margin-bottom: 24px; overflow-x: auto; }
.sub-tab {
  padding: 12px 0; background: none; border: none; border-bottom: 2px solid transparent;
  font-family: var(--font-heading); font-size: 0.88rem; font-weight: 600; color: var(--muted); cursor: pointer; white-space: nowrap;
}
.sub-tab.active { color: var(--ink); border-bottom-color: var(--ink); }

.bookings-list { display: flex; flex-direction: column; }
.booking-row { display: flex; align-items: center; gap: 18px; padding: 18px 8px; border-bottom: 1px solid var(--line); }
.booking-img { width: 70px; height: 70px; border-radius: var(--radius-sm); object-fit: cover; }
.booking-body { flex: 1; min-width: 0; }
.booking-top { display: flex; gap: 10px; align-items: center; margin-bottom: 4px; }
.booking-code { font-size: 0.74rem; font-weight: 700; color: var(--muted); }
.booking-name { display: block; font-weight: 700; font-size: 1rem; margin-bottom: 4px; }
.booking-meta { font-size: 0.8rem; color: var(--muted); display: flex; gap: 8px; flex-wrap: wrap; }
.booking-right { display: flex; flex-direction: column; align-items: flex-end; gap: 8px; }
.booking-price { font-family: var(--font-heading); font-weight: 800; }

.sim-notice { padding: 14px 16px; margin-bottom: 16px; background: var(--alabaster); border-left: 3px solid var(--ink); font-size: 0.86rem; }
.table-wrap { overflow-x: auto; }
.data-table { width: 100%; border-collapse: collapse; font-size: 0.86rem; }
.data-table th, .data-table td { padding: 13px 14px; border-bottom: 1px solid var(--line); text-align: left; }
.data-table th { background: var(--alabaster); font-size: 0.72rem; text-transform: uppercase; color: var(--muted); }
.link-primary { font-weight: 700; text-decoration: underline; }
.sub-xs { font-size: 0.74rem; color: var(--muted); }

.reviews-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 16px; }
.review-card { padding: 20px; }
.rev-top { display: flex; justify-content: space-between; gap: 8px; margin-bottom: 6px; }
.rev-prod { font-weight: 700; }
.rev-meta { font-size: 0.76rem; color: var(--muted); margin-bottom: 8px; }
.rev-comment { font-size: 0.88rem; color: var(--charcoal); }
.empty-block { padding: 48px 0; text-align: center; color: var(--muted); }

@media (max-width: 640px) {
  .booking-row { flex-direction: column; align-items: flex-start; }
  .booking-right { align-items: flex-start; }
}
</style>
