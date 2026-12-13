<template>
  <div class="renter-overview">
    <div class="overview-greeting">
      <div>
        <h2 class="greeting-title">Halo, {{ firstName }}!</h2>
        <p class="greeting-sub">Ringkasan aktivitas penyewaan dan status transaksi Anda di SHARENA.</p>
      </div>
      <router-link to="/explore" class="btn btn-primary btn-sm">
        Jelajahi Produk &rarr;
      </router-link>
    </div>

    <!-- 3 Key Metrics -->
    <div class="metrics-strip">
      <div class="metric-cell">
        <span class="metric-lbl">Total Transaksi</span>
        <div class="metric-val">{{ stats.total }}</div>
      </div>
      <div class="metric-cell">
        <span class="metric-lbl">Menunggu Persetujuan</span>
        <div class="metric-val">{{ stats.pending }}</div>
      </div>
      <div class="metric-cell">
        <span class="metric-lbl">Rental Aktif</span>
        <div class="metric-val">{{ stats.active }}</div>
      </div>
    </div>

    <!-- Recent Rentals -->
    <section class="recent-section">
      <div class="section-head">
        <h3 class="section-title">Penyewaan Terbaru</h3>
        <router-link to="/dashboard/renter/bookings" class="text-link">Lihat Semua &rarr;</router-link>
      </div>

      <div v-if="loading" class="skeleton" style="height: 160px;"></div>
      <div v-else-if="bookings.length === 0" class="empty-block">
        <p>Belum ada penyewaan. Temukan barang yang Anda butuhkan tanpa harus membeli.</p>
        <router-link to="/explore" class="btn btn-primary btn-sm">Cari Barang Sekarang</router-link>
      </div>
      <div v-else class="bookings-list">
        <div v-for="b in bookings.slice(0, 5)" :key="b.id" class="booking-row">
          <img :src="getProductImageUrl(b.product_image)" :alt="b.product_name" class="booking-img" @error="e => handleImgError(e)" />
          <div class="booking-body">
            <div class="booking-top">
              <span class="booking-code">#{{ b.booking_code }}</span>
              <span :class="['badge', `badge-${b.status.replace('_', '-')}`]">{{ formatStatus(b.status) }}</span>
            </div>
            <router-link :to="`/dashboard/renter/booking/${b.id}`" class="booking-name">
              {{ b.product_name }}
            </router-link>
            <div class="booking-meta">
              <span>Pemilik: <strong>{{ b.owner_name }}</strong></span>
              <span>·</span>
              <span>{{ formatDate(b.start_date) }} – {{ formatDate(b.end_date) }} ({{ b.duration }} Hari)</span>
            </div>
          </div>

          <div class="booking-right">
            <div class="booking-price">Rp {{ formatRupiah(b.total_amount) }}</div>
            <div class="booking-actions">
              <button
                v-if="['pending', 'approved', 'awaiting_payment'].includes(b.status)"
                type="button"
                class="btn btn-outline btn-sm text-danger"
                @click="askCancel(b)"
              >
                Batalkan
              </button>
              <router-link :to="`/dashboard/renter/booking/${b.id}`" class="btn btn-outline btn-sm">
                Detail
              </router-link>
            </div>
          </div>
        </div>
      </div>
    </section>

    <ConfirmModal
      :show="confirmModal.show"
      title="Batalkan Pengajuan Booking?"
      :message="`Apakah Anda yakin ingin membatalkan booking #${confirmModal.booking?.booking_code}?`"
      confirmText="Ya, Batalkan"
      :danger="true"
      :loading="confirmModal.loading"
      @confirm="confirmCancel"
      @cancel="confirmModal.show = false"
    />
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue';
import { useAuthStore } from '../../stores/auth';
import { useToastStore } from '../../stores/toast';
import { getProductImageUrl, handleImgError } from '../../utils/media';
import { api } from '../../services/api';
import ConfirmModal from '../../components/ConfirmModal.vue';

const auth = useAuthStore();
const toast = useToastStore();

const bookings = ref([]);
const loading = ref(true);
const confirmModal = reactive({ show: false, booking: null, loading: false });

const firstName = computed(() => auth.user?.full_name?.split(' ')[0] || 'Penyewa');

const stats = computed(() => ({
  total: bookings.value.length,
  pending: bookings.value.filter(b => b.status === 'pending').length,
  active: bookings.value.filter(b => ['approved', 'awaiting_payment', 'paid', 'ongoing', 'return_requested'].includes(b.status)).length
}));

function formatRupiah(val) {
  return Number(val || 0).toLocaleString('id-ID');
}

function formatDate(dateStr) {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
}

function formatStatus(st) {
  const map = {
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
  return map[st] || st;
}

function askCancel(b) {
  confirmModal.booking = b;
  confirmModal.show = true;
}

async function confirmCancel() {
  if (!confirmModal.booking) return;
  confirmModal.loading = true;
  try {
    await api.bookings.updateStatus(confirmModal.booking.id, { status: 'cancelled' });
    toast.success(`Booking #${confirmModal.booking.booking_code} berhasil dibatalkan.`);
    confirmModal.show = false;
    await loadBookings();
  } catch (e) {
    toast.error(e.message || 'Gagal membatalkan booking.');
  } finally {
    confirmModal.loading = false;
  }
}

async function loadBookings() {
  loading.value = true;
  try {
    const res = await api.bookings.getAll({ role: 'renter' });
    bookings.value = res.data || [];
  } catch (e) {
    console.error('Failed to load renter overview bookings', e);
  } finally {
    loading.value = false;
  }
}

onMounted(loadBookings);
</script>

<style scoped>
.overview-greeting {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  gap: 16px;
  flex-wrap: wrap;
  padding-bottom: 24px;
  border-bottom: 1px solid var(--line);
}

.greeting-title {
  font-size: clamp(1.5rem, 2.5vw, 1.95rem);
  font-weight: 800;
  margin-bottom: 4px;
}

.greeting-sub {
  font-size: 0.9rem;
  color: var(--muted);
}

.metrics-strip {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  border-bottom: 1px solid var(--line);
  margin-bottom: 32px;
}

.metric-cell {
  padding: 22px 20px;
  border-right: 1px solid var(--line);
}

.metric-cell:first-child { padding-left: 0; }
.metric-cell:last-child { border-right: none; }

.metric-lbl {
  font-size: 0.7rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--muted);
}

.metric-val {
  font-family: var(--font-heading);
  font-size: 1.8rem;
  font-weight: 800;
  margin-top: 6px;
}

.section-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 14px;
}

.section-title {
  font-size: 1.12rem;
  font-weight: 800;
}

.text-link {
  font-size: 0.84rem;
  font-weight: 700;
  text-decoration: underline;
}

.bookings-list { display: flex; flex-direction: column; }

.booking-row {
  display: flex;
  align-items: center;
  gap: 18px;
  padding: 18px 8px;
  border-bottom: 1px solid var(--line);
  transition: background-color 0.18s;
}

.booking-row:hover { background: var(--alabaster); }

.booking-img {
  width: 72px;
  height: 72px;
  border-radius: var(--radius-sm);
  object-fit: cover;
  flex-shrink: 0;
}

.booking-body { flex: 1; min-width: 0; }
.booking-top { display: flex; align-items: center; gap: 10px; margin-bottom: 4px; }
.booking-code { font-size: 0.74rem; font-weight: 700; color: var(--muted); }

.booking-name {
  display: block;
  font-family: var(--font-heading);
  font-size: 1.02rem;
  font-weight: 700;
  color: var(--ink);
  margin-bottom: 4px;
}

.booking-meta {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  font-size: 0.8rem;
  color: var(--muted);
}

.booking-right {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 8px;
}

.booking-price {
  font-family: var(--font-heading);
  font-size: 1.08rem;
  font-weight: 800;
}

.booking-actions { display: flex; gap: 8px; }
.text-danger { color: var(--danger); }

.empty-block {
  padding: 40px 0;
  border-top: 1px solid var(--line);
  color: var(--muted);
}
.empty-block p { margin-bottom: 14px; }

@media (max-width: 768px) {
  .metrics-strip { grid-template-columns: 1fr; }
  .metric-cell { border-right: none; border-bottom: 1px solid var(--line); padding: 14px 0; }
  .booking-row { flex-direction: column; align-items: flex-start; }
  .booking-right { align-items: flex-start; }
}
</style>
