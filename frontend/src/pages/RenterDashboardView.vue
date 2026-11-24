<template>
  <div class="dashboard-page container">
    <!-- Top Welcome Header -->
    <div class="dashboard-header card">
      <div class="user-intro">
        <img :src="auth.user?.profile_photo || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=120'" class="profile-avatar" alt="Avatar" />
        <div>
          <div class="welcome-tag">Dashboard Penyewa</div>
          <h1 class="welcome-title">Halo, {{ auth.user?.full_name }}! 👋</h1>
          <p class="welcome-desc">Pantau status transaksi sewa, barang favorit, dan riwayat aktivitas Anda.</p>
        </div>
      </div>
      <div class="header-action">
        <router-link to="/explore" class="btn btn-primary">
          <span>🔍 Cari Barang Rental</span>
        </router-link>
      </div>
    </div>

    <!-- STATS CARDS -->
    <div class="stats-grid">
      <div class="stat-card card">
        <div class="stat-icon-wrap icon-blue">📦</div>
        <div>
          <div class="stat-val">{{ stats.total }}</div>
          <div class="stat-lbl">Total Transaksi</div>
        </div>
      </div>

      <div class="stat-card card">
        <div class="stat-icon-wrap icon-amber">⏳</div>
        <div>
          <div class="stat-val">{{ stats.pending }}</div>
          <div class="stat-lbl">Menunggu Persetujuan</div>
        </div>
      </div>

      <div class="stat-card card">
        <div class="stat-icon-wrap icon-green">⚡</div>
        <div>
          <div class="stat-val">{{ stats.active }}</div>
          <div class="stat-lbl">Rental Aktif / Berjalan</div>
        </div>
      </div>

      <div class="stat-card card">
        <div class="stat-icon-wrap icon-emerald">✅</div>
        <div>
          <div class="stat-val">{{ stats.completed }}</div>
          <div class="stat-lbl">Sewa Selesai</div>
        </div>
      </div>
    </div>

    <!-- MAIN DASHBOARD CONTENT TABS -->
    <div class="dashboard-tabs-container">
      <div class="tabs-nav">
        <button
          :class="['tab-nav-btn', { active: activeTab === 'bookings' }]"
          @click="activeTab = 'bookings'"
        >
          📋 Daftar Booking Saya ({{ bookings.length }})
        </button>
        <button
          :class="['tab-nav-btn', { active: activeTab === 'favorites' }]"
          @click="activeTab = 'favorites'"
        >
          ❤️ Barang Favorit ({{ favorites.length }})
        </button>
      </div>

      <!-- TAB 1: BOOKINGS -->
      <div v-if="activeTab === 'bookings'" class="tab-content">
        <!-- Status Filter Bar -->
        <div class="booking-filters card">
          <span class="filter-title">Filter Status:</span>
          <div class="filter-chips">
            <button
              v-for="st in statusFilters"
              :key="st.key"
              :class="['chip-btn', { active: selectedStatus === st.key }]"
              @click="filterStatus(st.key)"
            >
              {{ st.label }}
            </button>
          </div>
        </div>

        <div v-if="loadingBookings" class="loading-state">
          <div v-for="i in 3" :key="i" class="card skeleton" style="height: 120px; margin-bottom: 16px;"></div>
        </div>

        <div v-else-if="filteredBookings.length === 0" class="empty-state card">
          <div class="empty-icon">📦</div>
          <h3>Belum Ada Transaksi</h3>
          <p>Anda belum memiliki riwayat booking untuk status ini.</p>
          <router-link to="/explore" class="btn btn-primary">Mulai Sewa Barang</router-link>
        </div>

        <div v-else class="bookings-list">
          <div v-for="b in filteredBookings" :key="b.id" class="booking-item-card card">
            <img :src="b.product_image" :alt="b.product_name" class="booking-item-img" />

            <div class="booking-item-body">
              <div class="booking-item-top">
                <span class="booking-code">#{{ b.booking_code }}</span>
                <span :class="['badge', `badge-${b.status.replace('_', '-')}`]">
                  {{ formatStatus(b.status) }}
                </span>
              </div>

              <h3 class="booking-product-title">
                <router-link :to="`/booking/${b.id}`">{{ b.product_name }}</router-link>
              </h3>

              <div class="booking-dates">
                <span>📅 {{ formatDate(b.start_date) }} - {{ formatDate(b.end_date) }}</span>
                <span class="dot">•</span>
                <span>⏱️ {{ b.duration }} Hari</span>
                <span class="dot">•</span>
                <span>Pemilik: <strong>{{ b.owner_name }}</strong></span>
              </div>
            </div>

            <div class="booking-item-price-side">
              <div class="booking-total-price">
                <span class="total-lbl">Total Biaya:</span>
                <span class="total-val">Rp {{ formatRupiah(b.total_amount) }}</span>
              </div>
              <router-link :to="`/booking/${b.id}`" class="btn btn-outline btn-sm">
                Lihat Detail Transaksi &rarr;
              </router-link>
            </div>
          </div>
        </div>
      </div>

      <!-- TAB 2: FAVORITES -->
      <div v-if="activeTab === 'favorites'" class="tab-content">
        <div v-if="loadingFavorites" class="loading-state">
          <div v-for="i in 3" :key="i" class="card skeleton" style="height: 200px; margin-bottom: 16px;"></div>
        </div>

        <div v-else-if="favorites.length === 0" class="empty-state card">
          <div class="empty-icon">💔</div>
          <h3>Belum Ada Barang Favorit</h3>
          <p>Simpan barang yang Anda sukai dengan menekan ikon hati pada katalog produk.</p>
          <router-link to="/explore" class="btn btn-primary">Jelajahi Sekarang</router-link>
        </div>

        <div v-else class="favorites-grid">
          <ProductCard
            v-for="fav in favorites"
            :key="fav.id"
            :product="fav"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useAuthStore } from '../stores/auth';
import { api } from '../services/api';
import ProductCard from '../components/ProductCard.vue';

const auth = useAuthStore();

const activeTab = ref('bookings');
const bookings = ref([]);
const favorites = ref([]);
const loadingBookings = ref(true);
const loadingFavorites = ref(true);
const selectedStatus = ref('all');

const statusFilters = [
  { key: 'all', label: 'Semua' },
  { key: 'pending', label: 'Menunggu Persetujuan' },
  { key: 'awaiting_payment', label: 'Menunggu Pembayaran' },
  { key: 'paid', label: 'Sudah Dibayar' },
  { key: 'ongoing', label: 'Berjalan' },
  { key: 'completed', label: 'Selesai' }
];

const stats = computed(() => {
  return {
    total: bookings.value.length,
    pending: bookings.value.filter(b => b.status === 'pending').length,
    active: bookings.value.filter(b => ['paid', 'ongoing', 'return_requested'].includes(b.status)).length,
    completed: bookings.value.filter(b => b.status === 'completed').length
  };
});

const filteredBookings = computed(() => {
  if (selectedStatus.value === 'all') return bookings.value;
  return bookings.value.filter(b => b.status === selectedStatus.value);
});

function formatRupiah(val) {
  return Number(val || 0).toLocaleString('id-ID');
}

function formatDate(dateStr) {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short'
  });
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

function filterStatus(st) {
  selectedStatus.value = st;
}

async function loadData() {
  try {
    const bRes = await api.bookings.getAll({ role: 'renter' });
    bookings.value = bRes.data || [];
  } catch (e) {
    console.error('Failed to load renter bookings', e);
  } finally {
    loadingBookings.value = false;
  }

  try {
    const fRes = await api.favorites.getAll();
    favorites.value = fRes.favorites || [];
  } catch (e) {
    console.error('Failed to load favorites', e);
  } finally {
    loadingFavorites.value = false;
  }
}

onMounted(() => {
  loadData();
});
</script>

<style scoped>
.dashboard-page {
  padding-top: 30px;
  padding-bottom: 70px;
}

/* HEADER */
.dashboard-header {
  padding: 30px;
  margin-bottom: 24px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 20px;
}

.user-intro {
  display: flex;
  align-items: center;
  gap: 20px;
}

.profile-avatar {
  width: 74px;
  height: 74px;
  border-radius: 50%;
  object-fit: cover;
  border: 3px solid var(--accent);
}

.welcome-tag {
  font-size: 0.8rem;
  font-weight: 700;
  text-transform: uppercase;
  color: var(--primary);
  letter-spacing: 0.5px;
}

.welcome-title {
  font-size: 1.8rem;
  font-weight: 800;
  margin: 4px 0;
}

.welcome-desc {
  font-size: 0.92rem;
  color: var(--text-muted);
}

/* STATS GRID */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 18px;
  margin-bottom: 32px;
}

.stat-card {
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 16px;
}

.stat-icon-wrap {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
}

.icon-blue { background: #EFF6FF; }
.icon-amber { background: #FFFBEB; }
.icon-green { background: #ECFDF5; }
.icon-emerald { background: #D1FAE5; }

.stat-val {
  font-size: 1.6rem;
  font-weight: 800;
  font-family: var(--font-heading);
}

.stat-lbl {
  font-size: 0.78rem;
  color: var(--text-muted);
  font-weight: 600;
}

/* TABS */
.tabs-nav {
  display: flex;
  gap: 12px;
  border-bottom: 2px solid var(--border);
  margin-bottom: 24px;
}

.tab-nav-btn {
  padding: 12px 20px;
  background: none;
  border: none;
  font-size: 0.95rem;
  font-weight: 700;
  color: var(--text-muted);
  cursor: pointer;
  border-bottom: 3px solid transparent;
  margin-bottom: -2px;
  transition: all 0.2s;
}

.tab-nav-btn:hover {
  color: var(--text-main);
}

.tab-nav-btn.active {
  color: var(--primary);
  border-bottom-color: var(--primary);
}

/* BOOKING FILTERS */
.booking-filters {
  padding: 12px 18px;
  margin-bottom: 20px;
  display: flex;
  align-items: center;
  gap: 14px;
  flex-wrap: wrap;
}

.filter-title {
  font-size: 0.85rem;
  font-weight: 700;
  color: var(--text-muted);
}

.filter-chips {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.chip-btn {
  padding: 5px 12px;
  border-radius: 9999px;
  background: #f1f5f3;
  border: 1px solid var(--border);
  font-size: 0.8rem;
  font-weight: 600;
  cursor: pointer;
}

.chip-btn.active {
  background: var(--primary);
  color: #fff;
  border-color: var(--primary);
}

/* BOOKINGS LIST */
.bookings-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.booking-item-card {
  display: flex;
  align-items: center;
  padding: 16px 20px;
  gap: 20px;
}

.booking-item-img {
  width: 90px;
  height: 90px;
  border-radius: 10px;
  object-fit: cover;
}

.booking-item-body {
  flex: 1;
}

.booking-item-top {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 4px;
}

.booking-code {
  font-size: 0.78rem;
  font-weight: 700;
  color: var(--text-muted);
}

.booking-product-title a {
  font-size: 1.1rem;
  font-weight: 700;
  color: var(--text-main);
  transition: color 0.2s;
}

.booking-product-title a:hover {
  color: var(--primary);
}

.booking-dates {
  font-size: 0.82rem;
  color: var(--text-muted);
  margin-top: 6px;
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.booking-item-price-side {
  text-align: right;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 10px;
}

.booking-total-price {
  display: flex;
  flex-direction: column;
}

.total-lbl {
  font-size: 0.72rem;
  color: var(--text-muted);
}

.total-val {
  font-size: 1.2rem;
  font-weight: 800;
  color: var(--primary);
  font-family: var(--font-heading);
}

/* FAVORITES GRID */
.favorites-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: 24px;
}

@media (max-width: 768px) {
  .booking-item-card {
    flex-direction: column;
    align-items: flex-start;
  }
  .booking-item-price-side {
    text-align: left;
    align-items: flex-start;
    width: 100%;
    border-top: 1px solid var(--border);
    padding-top: 12px;
  }
}
</style>
