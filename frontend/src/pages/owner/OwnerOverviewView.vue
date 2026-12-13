<template>
  <div class="owner-overview">
    <div class="overview-greeting">
      <div>
        <h2 class="greeting-title">Halo, {{ firstName }}!</h2>
        <p class="greeting-sub">Ringkasan inventaris, permintaan sewa, dan performa bisnis Anda di SHARENA.</p>
      </div>
      <router-link to="/dashboard/owner/add-product" class="btn btn-primary btn-sm">
        + Tambah Barang Sewaan
      </router-link>
    </div>

    <!-- 4 Key Owner Metrics -->
    <div class="metrics-strip">
      <div class="metric-cell">
        <span class="metric-lbl">Total Produk Aktif</span>
        <div class="metric-val">{{ activeProductCount }}</div>
      </div>
      <div class="metric-cell">
        <span class="metric-lbl">Permintaan Booking</span>
        <div class="metric-val">{{ stats.pending_bookings }}</div>
      </div>
      <div class="metric-cell">
        <span class="metric-lbl">Penyewaan Sedang Berjalan</span>
        <div class="metric-val">{{ stats.active_bookings }}</div>
      </div>
      <div class="metric-cell">
        <span class="metric-lbl">Total Pendapatan (Simulasi)</span>
        <div class="metric-val">Rp {{ formatRupiah(stats.total_revenue) }}</div>
      </div>
    </div>

    <!-- Bookings Needing Action -->
    <section class="overview-block">
      <div class="section-head">
        <h3 class="section-title">Booking Membutuhkan Tindakan</h3>
        <router-link to="/dashboard/owner/requests" class="text-link">Kelola Semua &rarr;</router-link>
      </div>

      <div v-if="loading" class="skeleton" style="height: 140px;"></div>
      <div v-else-if="actionableBookings.length === 0" class="empty-inline">
        Semua permintaan dan serah terima sudah ditangani.
      </div>
      <div v-else class="bookings-list">
        <div v-for="b in actionableBookings" :key="b.id" class="booking-row">
          <img :src="getProductImageUrl(b.product_image)" :alt="b.product_name" class="booking-img" @error="e => handleImgError(e)" />
          <div class="booking-body">
            <div class="booking-top">
              <span class="booking-code">#{{ b.booking_code }}</span>
              <span :class="['badge', `badge-${b.status.replace('_', '-')}`]">{{ formatStatus(b.status) }}</span>
            </div>
            <div class="booking-name">{{ b.product_name }}</div>
            <div class="booking-meta">
              Penyewa: <strong>{{ b.renter_name }}</strong> · {{ formatDate(b.start_date) }} – {{ formatDate(b.end_date) }}
            </div>
          </div>
          <div class="booking-actions">
            <button v-if="b.status === 'pending'" class="btn btn-primary btn-sm" @click="handleAction(b.id, 'approved')">✓ Setujui</button>
            <button v-if="b.status === 'pending'" class="btn btn-danger btn-sm" @click="handleAction(b.id, 'rejected')">✕ Tolak</button>
            <button v-if="b.status === 'paid'" class="btn btn-primary btn-sm" @click="handleAction(b.id, 'ongoing')">Serah Terima</button>
            <button v-if="b.status === 'return_requested'" class="btn btn-primary btn-sm" @click="handleAction(b.id, 'completed')">Selesaikan</button>
            <router-link :to="`/dashboard/owner/booking/${b.id}`" class="btn btn-outline btn-sm">Detail</router-link>
          </div>
        </div>
      </div>
    </section>

    <!-- Product Performance Summary -->
    <section class="overview-block">
      <div class="section-head">
        <h3 class="section-title">Ringkasan Performa Produk</h3>
        <router-link to="/dashboard/owner/products" class="text-link">Lihat Produk Saya &rarr;</router-link>
      </div>
      <div v-if="products.length === 0" class="empty-inline">Belum ada produk terdaftar.</div>
      <div v-else class="card table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>Barang</th>
              <th>Harga / Hari</th>
              <th>Total Disewa</th>
              <th>Rating</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="p in products.slice(0, 5)" :key="p.id">
              <td><strong>{{ p.name }}</strong></td>
              <td>Rp {{ formatRupiah(p.price_per_day) }}</td>
              <td>{{ p.total_rentals || 0 }}x</td>
              <td>★ {{ p.avg_rating }} ({{ p.review_count }})</td>
              <td>
                <span :class="['badge', p.status === 'active' ? 'badge-ongoing' : 'badge-rejected']">
                  {{ p.status === 'active' ? 'Aktif' : 'Nonaktif' }}
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useAuthStore } from '../../stores/auth';
import { useToastStore } from '../../stores/toast';
import { api } from '../../services/api';
import { getProductImageUrl, handleImgError } from '../../utils/media';

const auth = useAuthStore();
const toast = useToastStore();

const loading = ref(true);
const stats = ref({ total_products: 0, total_revenue: 0, pending_bookings: 0, active_bookings: 0 });
const bookings = ref([]);
const products = ref([]);

const firstName = computed(() => auth.user?.full_name?.split(' ')[0] || 'Pemilik');
const activeProductCount = computed(() => products.value.filter(p => p.status === 'active').length);
const actionableBookings = computed(() =>
  bookings.value.filter(b => ['pending', 'paid', 'return_requested'].includes(b.status))
);

function formatRupiah(val) { return Number(val || 0).toLocaleString('id-ID'); }
function formatDate(d) { return d ? new Date(d).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' }) : ''; }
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
    toast.success(`Status booking diubah menjadi '${formatStatus(status)}'.`);
    await loadData();
  } catch (e) {
    toast.error(e.message || 'Gagal memperbarui status.');
  }
}

async function loadData() {
  loading.value = true;
  try {
    const [dRes, bRes, pRes] = await Promise.all([
      api.owner.getDashboard(),
      api.owner.getBookings(),
      api.owner.getProducts()
    ]);
    stats.value = dRes.stats || stats.value;
    bookings.value = bRes.bookings || [];
    products.value = pRes.products || [];
  } finally {
    loading.value = false;
  }
}

onMounted(loadData);
</script>

<style scoped>
.overview-greeting {
  display: flex; justify-content: space-between; align-items: flex-end; gap: 16px; flex-wrap: wrap;
  padding-bottom: 24px; border-bottom: 1px solid var(--line);
}
.greeting-title { font-size: clamp(1.5rem, 2.5vw, 1.95rem); font-weight: 800; margin-bottom: 4px; }
.greeting-sub { font-size: 0.9rem; color: var(--muted); }

.metrics-strip {
  display: grid; grid-template-columns: repeat(4, 1fr);
  border-bottom: 1px solid var(--line); margin-bottom: 32px;
}
.metric-cell { padding: 22px 16px; border-right: 1px solid var(--line); }
.metric-cell:first-child { padding-left: 0; }
.metric-cell:last-child { border-right: none; }
.metric-lbl { font-size: 0.7rem; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase; color: var(--muted); }
.metric-val { font-family: var(--font-heading); font-size: 1.5rem; font-weight: 800; margin-top: 6px; }

.overview-block { margin-bottom: 36px; }
.section-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px; }
.section-title { font-size: 1.12rem; font-weight: 800; }
.text-link { font-size: 0.84rem; font-weight: 700; text-decoration: underline; }

.bookings-list { display: flex; flex-direction: column; }
.booking-row { display: flex; align-items: center; gap: 16px; padding: 16px 8px; border-bottom: 1px solid var(--line); }
.booking-img { width: 68px; height: 68px; border-radius: var(--radius-sm); object-fit: cover; }
.booking-body { flex: 1; min-width: 0; }
.booking-top { display: flex; gap: 8px; align-items: center; margin-bottom: 4px; }
.booking-code { font-size: 0.74rem; font-weight: 700; color: var(--muted); }
.booking-name { font-weight: 700; margin-bottom: 2px; }
.booking-meta { font-size: 0.8rem; color: var(--muted); }
.booking-actions { display: flex; gap: 8px; flex-wrap: wrap; }

.table-wrap { overflow-x: auto; }
.data-table { width: 100%; border-collapse: collapse; font-size: 0.86rem; }
.data-table th, .data-table td { padding: 13px 14px; border-bottom: 1px solid var(--line); text-align: left; }
.data-table th { background: var(--alabaster); font-size: 0.72rem; text-transform: uppercase; color: var(--muted); }
.empty-inline { padding: 28px 0; color: var(--muted); border-top: 1px solid var(--line); }

@media (max-width: 900px) {
  .metrics-strip { grid-template-columns: repeat(2, 1fr); }
  .metric-cell:nth-child(2) { border-right: none; }
  .metric-cell { border-bottom: 1px solid var(--line); padding: 14px 10px; }
}
@media (max-width: 640px) {
  .booking-row { flex-direction: column; align-items: flex-start; }
}
</style>
