<template>
  <div class="owner-dashboard-page container">
    <!-- Header -->
    <div class="dashboard-header card">
      <div class="user-intro">
        <img :src="auth.user?.profile_photo || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=120'" class="profile-avatar" alt="Avatar" />
        <div>
          <div class="welcome-tag">Dashboard Pemilik Barang</div>
          <h1 class="welcome-title">{{ auth.user?.full_name }} 🏪</h1>
          <p class="welcome-desc">Kelola inventaris barang sewaan, proses booking masuk, dan pantau penghasilan.</p>
        </div>
      </div>
      <div class="header-action">
        <router-link to="/dashboard/owner/add-product" class="btn btn-primary">
          <span>➕ Tambah Barang Baru</span>
        </router-link>
      </div>
    </div>

    <!-- STATS CARDS -->
    <div class="stats-grid">
      <div class="stat-card card">
        <div class="stat-icon-wrap icon-green">💰</div>
        <div>
          <div class="stat-val">Rp {{ formatRupiah(dashboardStats.total_revenue) }}</div>
          <div class="stat-lbl">Total Pendapatan (Simulasi)</div>
        </div>
      </div>

      <div class="stat-card card">
        <div class="stat-icon-wrap icon-blue">📦</div>
        <div>
          <div class="stat-val">{{ dashboardStats.total_products }}</div>
          <div class="stat-lbl">Barang Disewakan</div>
        </div>
      </div>

      <div class="stat-card card">
        <div class="stat-icon-wrap icon-amber">📬</div>
        <div>
          <div class="stat-val">{{ dashboardStats.pending_bookings }}</div>
          <div class="stat-lbl">Booking Masuk (Pending)</div>
        </div>
      </div>

      <div class="stat-card card">
        <div class="stat-icon-wrap icon-purple">★</div>
        <div>
          <div class="stat-val">{{ dashboardStats.avg_rating }} <span class="sub-stat">({{ dashboardStats.review_count }} ulasan)</span></div>
          <div class="stat-lbl">Rating Toko Pemilik</div>
        </div>
      </div>
    </div>

    <!-- TABS -->
    <div class="tabs-nav">
      <button
        :class="['tab-nav-btn', { active: activeTab === 'requests' }]"
        @click="activeTab = 'requests'"
      >
        📬 Booking Masuk
        <span v-if="pendingBookings.length > 0" class="badge-count">{{ pendingBookings.length }}</span>
      </button>

      <button
        :class="['tab-nav-btn', { active: activeTab === 'products' }]"
        @click="activeTab = 'products'"
      >
        📦 Manajemen Barang ({{ products.length }})
      </button>

      <button
        :class="['tab-nav-btn', { active: activeTab === 'all-bookings' }]"
        @click="activeTab = 'all-bookings'"
      >
        📋 Seluruh Booking ({{ allBookings.length }})
      </button>

      <button
        :class="['tab-nav-btn', { active: activeTab === 'revenue' }]"
        @click="activeTab = 'revenue'"
      >
        📈 Riwayat Pendapatan
      </button>
    </div>

    <!-- TAB 1: PENDING BOOKINGS REQUESTS -->
    <div v-if="activeTab === 'requests'" class="tab-content">
      <div v-if="loading" class="card skeleton" style="height: 200px;"></div>

      <div v-else-if="pendingBookings.length === 0" class="empty-state card">
        <div class="empty-icon">✨</div>
        <h3>Tidak Ada Booking Pending</h3>
        <p>Semua permintaan booking sewa telah Anda tanggapi.</p>
      </div>

      <div v-else class="requests-list">
        <div v-for="b in pendingBookings" :key="b.id" class="request-card card">
          <img :src="b.product_image" :alt="b.product_name" class="request-img" />

          <div class="request-info">
            <div class="request-top">
              <span class="booking-code">#{{ b.booking_code }}</span>
              <span class="badge badge-pending">Menunggu Persetujuan</span>
            </div>

            <h3 class="request-product">{{ b.product_name }}</h3>

            <div class="renter-info-bar">
              <img :src="b.renter_photo || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100'" class="renter-avatar" alt="Renter" />
              <span>Diajukan oleh: <strong>{{ b.renter_name }}</strong> ({{ b.renter_phone || b.renter_email }})</span>
            </div>

            <div class="request-meta">
              <span>📅 {{ formatDate(b.start_date) }} - {{ formatDate(b.end_date) }} ({{ b.duration }} Hari)</span>
              <span class="dot">•</span>
              <span>Total Sewa: <strong>Rp {{ formatRupiah(b.rental_price) }}</strong></span>
              <span class="dot">•</span>
              <span>Deposit Jaminan: Rp {{ formatRupiah(b.deposit_amount) }}</span>
            </div>

            <div v-if="b.notes" class="request-notes">
              💬 Catatan penyewa: "<em>{{ b.notes }}</em>"
            </div>
          </div>

          <div class="request-actions">
            <button class="btn btn-primary btn-sm" @click="handleAction(b.id, 'approved')">
              ✓ Setujui Booking
            </button>
            <button class="btn btn-danger btn-sm" @click="handleAction(b.id, 'rejected')">
              ✕ Tolak
            </button>
            <router-link :to="`/booking/${b.id}`" class="btn btn-outline btn-sm">
              Lihat Detail
            </router-link>
          </div>
        </div>
      </div>
    </div>

    <!-- TAB 2: PRODUCTS MANAGEMENT -->
    <div v-if="activeTab === 'products'" class="tab-content">
      <div class="table-actions-bar">
        <div>Daftar {{ products.length }} barang yang Anda sewakan di SHARENA.</div>
        <router-link to="/dashboard/owner/add-product" class="btn btn-primary btn-sm">
          + Tambah Barang
        </router-link>
      </div>

      <div class="products-table-wrapper card">
        <table class="data-table">
          <thead>
            <tr>
              <th>Barang</th>
              <th>Kategori</th>
              <th>Harga / Hari</th>
              <th>Deposit</th>
              <th>Status</th>
              <th>Total Disewa</th>
              <th>Rating</th>
              <th style="text-align: right;">Aksi</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="p in products" :key="p.id">
              <td>
                <div class="table-prod-cell">
                  <img :src="p.primary_image" class="table-prod-img" alt="Product" />
                  <div>
                    <div class="table-prod-name">{{ p.name }}</div>
                    <span v-if="p.social_price" class="table-social-tag">Tarif Sosial</span>
                  </div>
                </div>
              </td>
              <td>{{ p.category_name }}</td>
              <td><strong>Rp {{ formatRupiah(p.price_per_day) }}</strong></td>
              <td>Rp {{ formatRupiah(p.deposit_amount) }}</td>
              <td>
                <span :class="['badge', p.status === 'active' ? 'badge-ongoing' : 'badge-rejected']">
                  {{ p.status === 'active' ? 'Aktif' : 'Nonaktif' }}
                </span>
              </td>
              <td>{{ p.total_rentals || 0 }}x</td>
              <td>★ {{ p.avg_rating }} ({{ p.review_count }})</td>
              <td style="text-align: right;">
                <div class="action-btn-group">
                  <router-link :to="`/dashboard/owner/edit-product/${p.id}`" class="action-link-btn" title="Edit Barang">
                    ✏️
                  </router-link>
                  <button class="action-link-btn" @click="toggleProductStatus(p)" :title="p.status === 'active' ? 'Nonaktifkan' : 'Aktifkan'">
                    {{ p.status === 'active' ? '⏸️' : '▶️' }}
                  </button>
                  <button class="action-link-btn text-danger" @click="deleteProduct(p)" title="Hapus Barang">
                    🗑️
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- TAB 3: ALL BOOKINGS -->
    <div v-if="activeTab === 'all-bookings'" class="tab-content">
      <div v-if="allBookings.length === 0" class="empty-state card">
        <p>Belum ada transaksi sewa.</p>
      </div>

      <div v-else class="requests-list">
        <div v-for="b in allBookings" :key="b.id" class="request-card card">
          <img :src="b.product_image" :alt="b.product_name" class="request-img" />

          <div class="request-info">
            <div class="request-top">
              <span class="booking-code">#{{ b.booking_code }}</span>
              <span :class="['badge', `badge-${b.status.replace('_', '-')}`]">
                {{ formatStatus(b.status) }}
              </span>
            </div>

            <h3 class="request-product">{{ b.product_name }}</h3>

            <div class="request-meta">
              <span>Penyewa: <strong>{{ b.renter_name }}</strong></span>
              <span class="dot">•</span>
              <span>📅 {{ formatDate(b.start_date) }} - {{ formatDate(b.end_date) }}</span>
              <span class="dot">•</span>
              <span>Total: <strong>Rp {{ formatRupiah(b.total_amount) }}</strong></span>
            </div>
          </div>

          <div class="request-actions">
            <!-- Conditional Actions for Owner -->
            <button
              v-if="b.status === 'paid'"
              class="btn btn-primary btn-sm"
              @click="handleAction(b.id, 'ongoing')"
              title="Serahkan barang ke penyewa dan mulai masa sewa"
            >
              🤝 Konfirmasi Serah Terima
            </button>

            <button
              v-if="b.status === 'return_requested'"
              class="btn btn-primary btn-sm"
              @click="handleAction(b.id, 'completed')"
              title="Konfirmasi barang kembali baik dan selesaikan sewa"
            >
              ✅ Konfirmasi Barang Kembali
            </button>

            <router-link :to="`/booking/${b.id}`" class="btn btn-outline btn-sm">
              Buka Detail
            </router-link>
          </div>
        </div>
      </div>
    </div>

    <!-- TAB 4: REVENUE -->
    <div v-if="activeTab === 'revenue'" class="tab-content">
      <div class="revenue-summary-row">
        <div class="rev-card card">
          <div class="rev-val">Rp {{ formatRupiah(revenueData.summary?.total_revenue) }}</div>
          <div class="rev-lbl">Total Nilai Sewa Masuk (Simulasi)</div>
        </div>

        <div class="rev-card card">
          <div class="rev-val">{{ revenueData.summary?.total_paid_transactions || 0 }}</div>
          <div class="rev-lbl">Transaksi Berhasil</div>
        </div>

        <div class="rev-card card">
          <div class="rev-val">Rp {{ formatRupiah(revenueData.summary?.total_deposit_handled) }}</div>
          <div class="rev-lbl">Deposit Jaminan Dikelola (Simulasi)</div>
        </div>
      </div>

      <div class="card revenue-table-wrapper">
        <h3 class="section-title-sm">Riwayat Transaksi Masuk</h3>
        <table class="data-table">
          <thead>
            <tr>
              <th>Kode Booking</th>
              <th>Barang</th>
              <th>Penyewa</th>
              <th>Tanggal Sewa</th>
              <th>Metode Pembayaran</th>
              <th>Nominal Sewa</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="t in revenueData.transactions" :key="t.id">
              <td><strong>#{{ t.booking_code }}</strong></td>
              <td>{{ t.product_name }}</td>
              <td>{{ t.renter_name }}</td>
              <td>{{ formatDate(t.start_date) }} - {{ formatDate(t.end_date) }}</td>
              <td>{{ t.payment_method || 'Simulasi Bank' }}</td>
              <td><strong class="text-primary">Rp {{ formatRupiah(t.rental_price) }}</strong></td>
              <td>
                <span :class="['badge', `badge-${t.status.replace('_', '-')}`]">
                  {{ formatStatus(t.status) }}
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useAuthStore } from '../stores/auth';
import { useToastStore } from '../stores/toast';
import { api } from '../services/api';

const auth = useAuthStore();
const toast = useToastStore();

const activeTab = ref('requests');
const loading = ref(true);

const dashboardStats = ref({
  total_products: 0,
  total_revenue: 0,
  total_bookings: 0,
  pending_bookings: 0,
  active_bookings: 0,
  completed_bookings: 0,
  avg_rating: 0,
  review_count: 0
});

const products = ref([]);
const allBookings = ref([]);
const revenueData = ref({ summary: {}, transactions: [] });

const pendingBookings = computed(() => {
  return allBookings.value.filter(b => b.status === 'pending');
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
    awaiting_payment: 'Menunggu Bayar',
    paid: 'Sudah Dibayar',
    ongoing: 'Sedang Berjalan',
    return_requested: 'Pengembalian Diajukan',
    completed: 'Selesai',
    cancelled: 'Dibatalkan',
    disputed: 'Sengketa'
  };
  return map[st] || st;
}

async function loadOwnerData() {
  loading.value = true;
  try {
    const dashRes = await api.owner.getDashboard();
    dashboardStats.value = dashRes.stats || dashboardStats.value;

    const prodRes = await api.owner.getProducts();
    products.value = prodRes.products || [];

    const bookRes = await api.owner.getBookings();
    allBookings.value = bookRes.bookings || [];

    const revRes = await api.owner.getRevenue();
    revenueData.value = revRes;
  } catch (e) {
    console.error('Failed to load owner data', e);
  } finally {
    loading.value = false;
  }
}

async function handleAction(bookingId, newStatus) {
  try {
    await api.bookings.updateStatus(bookingId, { status: newStatus });
    toast.success(`Status booking berhasil diubah menjadi '${formatStatus(newStatus)}'.`);
    await loadOwnerData();
  } catch (error) {
    toast.error(error.message || 'Gagal mengubah status booking.');
  }
}

async function toggleProductStatus(prod) {
  const newStatus = prod.status === 'active' ? 'inactive' : 'active';
  try {
    await api.products.update(prod.id, { status: newStatus });
    prod.status = newStatus;
    toast.success(`Barang '${prod.name}' sekarang ${newStatus === 'active' ? 'Aktif' : 'Dinonaktifkan'}.`);
  } catch (e) {
    toast.error(e.message || 'Gagal memperbarui status barang.');
  }
}

async function deleteProduct(prod) {
  if (!confirm(`Apakah Anda yakin ingin menghapus '${prod.name}'?`)) return;
  try {
    await api.products.delete(prod.id);
    toast.success('Barang berhasil dihapus.');
    products.value = products.value.filter(p => p.id !== prod.id);
    dashboardStats.value.total_products--;
  } catch (e) {
    toast.error(e.message || 'Gagal menghapus barang.');
  }
}

onMounted(() => {
  loadOwnerData();
});
</script>

<style scoped>
.owner-dashboard-page {
  padding-top: 30px;
  padding-bottom: 70px;
}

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

.icon-green { background: #ECFDF5; }
.icon-blue { background: #EFF6FF; }
.icon-amber { background: #FFFBEB; }
.icon-purple { background: #F3E8FF; }

.stat-val {
  font-size: 1.45rem;
  font-weight: 800;
  font-family: var(--font-heading);
}

.sub-stat {
  font-size: 0.78rem;
  font-weight: 400;
  color: var(--text-muted);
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
  overflow-x: auto;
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
  display: flex;
  align-items: center;
  gap: 8px;
  white-space: nowrap;
}

.tab-nav-btn:hover {
  color: var(--text-main);
}

.tab-nav-btn.active {
  color: var(--primary);
  border-bottom-color: var(--primary);
}

.badge-count {
  background: var(--danger);
  color: #fff;
  font-size: 0.72rem;
  font-weight: 700;
  padding: 2px 7px;
  border-radius: 9999px;
}

/* REQUESTS LIST */
.requests-list {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.request-card {
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 20px;
}

.request-img {
  width: 90px;
  height: 90px;
  border-radius: 10px;
  object-fit: cover;
}

.request-info {
  flex: 1;
}

.request-top {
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

.request-product {
  font-size: 1.1rem;
  font-weight: 700;
  margin-bottom: 6px;
}

.renter-info-bar {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.85rem;
  color: var(--text-main);
  margin-bottom: 6px;
}

.renter-avatar {
  width: 22px;
  height: 22px;
  border-radius: 50%;
  object-fit: cover;
}

.request-meta {
  font-size: 0.82rem;
  color: var(--text-muted);
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.request-notes {
  background: #f8faf9;
  border-left: 3px solid var(--primary);
  padding: 6px 10px;
  border-radius: 4px;
  font-size: 0.82rem;
  color: #475569;
  margin-top: 8px;
}

.request-actions {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 170px;
}

/* PRODUCTS TABLE */
.table-actions-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  font-size: 0.9rem;
  color: var(--text-muted);
}

.products-table-wrapper {
  overflow-x: auto;
}

.data-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.88rem;
}

.data-table th, .data-table td {
  padding: 14px 18px;
  border-bottom: 1px solid var(--border);
  text-align: left;
}

.data-table th {
  background: #f8faf9;
  font-weight: 700;
  color: var(--text-muted);
  font-size: 0.8rem;
  text-transform: uppercase;
}

.table-prod-cell {
  display: flex;
  align-items: center;
  gap: 12px;
}

.table-prod-img {
  width: 44px;
  height: 44px;
  border-radius: 6px;
  object-fit: cover;
}

.table-prod-name {
  font-weight: 600;
}

.table-social-tag {
  font-size: 0.68rem;
  background: #fef3c7;
  color: #92400e;
  padding: 1px 6px;
  border-radius: 4px;
  font-weight: 700;
}

.action-btn-group {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}

.action-link-btn {
  background: #f1f5f3;
  border: 1px solid var(--border);
  border-radius: 6px;
  padding: 6px 10px;
  cursor: pointer;
  font-size: 0.9rem;
  transition: all 0.2s;
}

.action-link-btn:hover {
  background: #e2e8e5;
}

/* REVENUE SUMMARY */
.revenue-summary-row {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 20px;
  margin-bottom: 24px;
}

.rev-card {
  padding: 24px;
}

.rev-val {
  font-size: 1.8rem;
  font-weight: 800;
  font-family: var(--font-heading);
  color: var(--primary);
  margin-bottom: 4px;
}

.rev-lbl {
  font-size: 0.85rem;
  color: var(--text-muted);
}

.revenue-table-wrapper {
  padding: 24px;
}

.section-title-sm {
  font-size: 1.15rem;
  font-weight: 700;
  margin-bottom: 16px;
}

.text-primary {
  color: var(--primary);
}

@media (max-width: 768px) {
  .request-card {
    flex-direction: column;
    align-items: flex-start;
  }
  .request-actions {
    width: 100%;
    flex-direction: row;
    flex-wrap: wrap;
  }
}
</style>
