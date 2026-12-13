<template>
  <div class="owner-requests">
    <div class="page-head">
      <p class="page-desc">Tinjau permohonan sewa masuk serta konfirmasi serah terima dan pengembalian unit.</p>
      <div class="filter-chips">
        <button :class="['chip-btn', { active: filter === 'action' }]" @click="filter = 'action'">
          Butuh Tindakan ({{ actionList.length }})
        </button>
        <button :class="['chip-btn', { active: filter === 'all' }]" @click="filter = 'all'">
          Semua Permintaan ({{ bookings.length }})
        </button>
      </div>
    </div>

    <div v-if="loading" class="skeleton" style="height: 200px;"></div>
    <div v-else-if="displayed.length === 0" class="empty-block">
      <h3>Tidak Ada Permintaan Booking</h3>
      <p>Semua permintaan sewa sudah diproses.</p>
    </div>
    <div v-else class="requests-list">
      <div v-for="b in displayed" :key="b.id" class="request-card card">
        <img :src="getProductImageUrl(b.product_image)" :alt="b.product_name" class="request-img" @error="e => handleImgError(e)" />
        <div class="request-info">
          <div class="request-top">
            <span class="booking-code">#{{ b.booking_code }}</span>
            <span :class="['badge', `badge-${b.status.replace('_', '-')}`]">{{ formatStatus(b.status) }}</span>
          </div>
          <h3 class="request-product">{{ b.product_name }}</h3>
          <div class="renter-line">Penyewa: <strong>{{ b.renter_name }}</strong> ({{ b.renter_phone || b.renter_email }})</div>
          <div class="request-meta">
            <span>{{ formatDate(b.start_date) }} – {{ formatDate(b.end_date) }} ({{ b.duration }} Hari)</span>
            <span>·</span>
            <span>Sewa: <strong>Rp {{ formatRupiah(b.rental_price) }}</strong></span>
            <span>·</span>
            <span>Deposit: Rp {{ formatRupiah(b.deposit_amount) }}</span>
          </div>
          <div v-if="b.notes" class="request-notes">Catatan: "<em>{{ b.notes }}</em>"</div>
        </div>
        <div class="request-actions">
          <button v-if="b.status === 'pending'" class="btn btn-primary btn-sm" @click="handleAction(b.id, 'approved')">✓ Setujui</button>
          <button v-if="b.status === 'pending'" class="btn btn-danger btn-sm" @click="handleAction(b.id, 'rejected')">✕ Tolak</button>
          <button v-if="b.status === 'paid'" class="btn btn-primary btn-sm" @click="handleAction(b.id, 'ongoing')">Konfirmasi Serah Terima</button>
          <button v-if="b.status === 'return_requested'" class="btn btn-primary btn-sm" @click="handleAction(b.id, 'completed')">Konfirmasi Kembali</button>
          <router-link :to="`/dashboard/owner/booking/${b.id}`" class="btn btn-outline btn-sm">Detail &rarr;</router-link>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useToastStore } from '../../stores/toast';
import { api } from '../../services/api';
import { getProductImageUrl, handleImgError } from '../../utils/media';

const toast = useToastStore();
const loading = ref(true);
const filter = ref('action');
const bookings = ref([]);

const actionList = computed(() =>
  bookings.value.filter(b => ['pending', 'paid', 'return_requested'].includes(b.status))
);
const displayed = computed(() => filter.value === 'action' ? actionList.value : bookings.value);

function formatRupiah(val) { return Number(val || 0).toLocaleString('id-ID'); }
function formatDate(d) { return d ? new Date(d).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) : ''; }
function formatStatus(st) {
  const map = {
    pending: 'Menunggu Persetujuan', approved: 'Disetujui', rejected: 'Ditolak',
    awaiting_payment: 'Menunggu Bayar', paid: 'Sudah Dibayar', ongoing: 'Sedang Berjalan',
    return_requested: 'Pengembalian Diajukan', completed: 'Selesai', cancelled: 'Dibatalkan', disputed: 'Sengketa'
  };
  return map[st] || st;
}

async function handleAction(id, status) {
  try {
    await api.bookings.updateStatus(id, { status });
    toast.success(`Status booking diperbarui menjadi '${formatStatus(status)}'.`);
    await loadBookings();
  } catch (e) {
    toast.error(e.message || 'Gagal memperbarui status.');
  }
}

async function loadBookings() {
  loading.value = true;
  try {
    const res = await api.owner.getBookings();
    bookings.value = res.bookings || [];
  } finally {
    loading.value = false;
  }
}

onMounted(loadBookings);
</script>

<style scoped>
.page-head { display: flex; justify-content: space-between; align-items: center; gap: 16px; flex-wrap: wrap; margin-bottom: 20px; }
.page-desc { color: var(--muted); font-size: 0.9rem; }
.filter-chips { display: flex; gap: 8px; }
.chip-btn {
  padding: 6px 12px; border: 1px solid var(--line); background: var(--alabaster);
  border-radius: 2px; font-size: 0.78rem; font-weight: 600; cursor: pointer;
}
.chip-btn.active { background: var(--ink); color: var(--white); border-color: var(--ink); }

.requests-list { display: flex; flex-direction: column; gap: 16px; }
.request-card { padding: 20px; display: flex; align-items: center; gap: 18px; }
.request-img { width: 84px; height: 84px; border-radius: var(--radius-sm); object-fit: cover; }
.request-info { flex: 1; min-width: 0; }
.request-top { display: flex; gap: 10px; align-items: center; margin-bottom: 4px; }
.booking-code { font-size: 0.74rem; font-weight: 700; color: var(--muted); }
.request-product { font-size: 1.05rem; font-weight: 700; margin-bottom: 4px; }
.renter-line { font-size: 0.84rem; margin-bottom: 4px; }
.request-meta { font-size: 0.8rem; color: var(--muted); display: flex; gap: 8px; flex-wrap: wrap; }
.request-notes { background: var(--alabaster); border-left: 2px solid var(--ink); padding: 6px 10px; font-size: 0.8rem; margin-top: 8px; }
.request-actions { display: flex; flex-direction: column; gap: 8px; min-width: 165px; }
.empty-block { padding: 48px 0; text-align: center; }
.empty-block p { color: var(--muted); margin-top: 8px; }

@media (max-width: 768px) {
  .request-card { flex-direction: column; align-items: flex-start; }
  .request-actions { width: 100%; flex-direction: row; flex-wrap: wrap; }
}
</style>
