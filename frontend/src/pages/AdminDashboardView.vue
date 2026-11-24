<template>
  <div class="admin-dashboard-page container">
    <div class="admin-header card">
      <div>
        <span class="admin-badge">Panel Administrator</span>
        <h1 class="admin-title">Pusat Kendali Sistem SHARENA 🛡️</h1>
        <p class="admin-sub">Pantau seluruh pengguna, transaksi rental, moderasi inventaris, dan resolusi sengketa platform.</p>
      </div>
      <div class="admin-profile-chip">
        <strong>{{ auth.user?.full_name }}</strong>
        <span>{{ auth.user?.email }}</span>
      </div>
    </div>

    <!-- METRICS OVERVIEW -->
    <div class="metrics-grid">
      <div class="metric-card card">
        <div class="metric-icon icon-users">👥</div>
        <div>
          <div class="metric-val">{{ stats.users?.total_users || 0 }}</div>
          <div class="metric-lbl">Total Pengguna ({{ stats.users?.total_owners || 0 }} Owner, {{ stats.users?.total_renters || 0 }} Renter)</div>
        </div>
      </div>

      <div class="metric-card card">
        <div class="metric-icon icon-products">📦</div>
        <div>
          <div class="metric-val">{{ stats.products?.total_products || 0 }}</div>
          <div class="metric-lbl">Total Barang ({{ stats.products?.active_products || 0 }} Aktif)</div>
        </div>
      </div>

      <div class="metric-card card">
        <div class="metric-icon icon-money">💰</div>
        <div>
          <div class="metric-val">Rp {{ formatRupiah(stats.bookings?.total_gmv || 0) }}</div>
          <div class="metric-lbl">Gross Merchandise Value (GMV)</div>
        </div>
      </div>

      <div class="metric-card card">
        <div class="metric-icon icon-disputes">⚠️</div>
        <div>
          <div class="metric-val">{{ stats.disputes?.total_disputes || 0 }}</div>
          <div class="metric-lbl">Pengaduan Sengketa ({{ stats.disputes?.active_disputes || 0 }} Aktif)</div>
        </div>
      </div>
    </div>

    <!-- ADMIN TABS -->
    <div class="tabs-nav">
      <button :class="['tab-nav-btn', { active: activeTab === 'users' }]" @click="activeTab = 'users'">
        👥 Manajemen Pengguna
      </button>
      <button :class="['tab-nav-btn', { active: activeTab === 'products' }]" @click="activeTab = 'products'">
        📦 Moderasi Barang
      </button>
      <button :class="['tab-nav-btn', { active: activeTab === 'bookings' }]" @click="activeTab = 'bookings'">
        📋 Transaksi Booking
      </button>
      <button :class="['tab-nav-btn', { active: activeTab === 'disputes' }]" @click="activeTab = 'disputes'">
        ⚖️ Sengketa & Pengaduan
        <span v-if="disputes.length > 0" class="badge-count">{{ disputes.length }}</span>
      </button>
      <button :class="['tab-nav-btn', { active: activeTab === 'logs' }]" @click="activeTab = 'logs'">
        📜 Audit Log
      </button>
    </div>

    <!-- TAB 1: USERS MANAGEMENT -->
    <div v-if="activeTab === 'users'" class="tab-content card">
      <div class="table-header-controls">
        <h3 class="table-title">Daftar Pengguna Terdaftar</h3>
        <input
          v-model="userSearch"
          type="text"
          placeholder="Cari nama atau email pengguna..."
          class="form-input search-mini"
          @input="loadUsers"
        />
      </div>

      <div class="table-responsive">
        <table class="data-table">
          <thead>
            <tr>
              <th>Pengguna</th>
              <th>Kontak</th>
              <th>Peran (Role)</th>
              <th>Verifikasi Akun</th>
              <th>Statistik</th>
              <th>Bergabung</th>
              <th style="text-align: right;">Aksi Admin</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="u in usersList" :key="u.id">
              <td>
                <div class="user-cell">
                  <img :src="u.profile_photo || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100'" class="table-avatar" alt="Avatar" />
                  <div>
                    <strong>{{ u.full_name }}</strong>
                    <div class="text-muted-xs">ID: #{{ u.id }}</div>
                  </div>
                </div>
              </td>
              <td>
                <div>{{ u.email }}</div>
                <div class="text-muted-xs">{{ u.phone || '-' }}</div>
              </td>
              <td>
                <span :class="['badge', `badge-role-${u.role.toLowerCase()}`]">
                  {{ u.role }}
                </span>
              </td>
              <td>
                <span :class="['badge', u.verification_status === 'verified' ? 'badge-verified' : 'badge-pending']">
                  {{ u.verification_status === 'verified' ? '✓ Terverifikasi' : 'Belum Diverifikasi' }}
                </span>
              </td>
              <td>
                <div class="text-muted-xs">{{ u.product_count || 0 }} Barang • {{ u.rental_count || 0 }} Rental</div>
              </td>
              <td>{{ formatDate(u.created_at) }}</td>
              <td style="text-align: right;">
                <button
                  class="btn btn-sm btn-outline mr-2"
                  @click="toggleUserVerification(u)"
                  title="Toggle Status Verifikasi"
                >
                  {{ u.verification_status === 'verified' ? 'Batalkan Verif' : 'Verifikasi Akun' }}
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- TAB 2: PRODUCTS MODERATION -->
    <div v-if="activeTab === 'products'" class="tab-content card">
      <div class="table-header-controls">
        <h3 class="table-title">Katalog & Moderasi Inventaris</h3>
      </div>

      <div class="table-responsive">
        <table class="data-table">
          <thead>
            <tr>
              <th>Barang</th>
              <th>Pemilik</th>
              <th>Kategori</th>
              <th>Harga Sewa</th>
              <th>Deposit</th>
              <th>Status</th>
              <th style="text-align: right;">Aksi Moderasi</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="p in productsList" :key="p.id">
              <td>
                <div class="table-prod-cell">
                  <img :src="p.primary_image" class="table-prod-img" alt="Product" />
                  <div>
                    <strong>{{ p.name }}</strong>
                    <div class="text-muted-xs">{{ p.location }}</div>
                  </div>
                </div>
              </td>
              <td>
                <div>{{ p.owner_name }}</div>
                <div class="text-muted-xs">{{ p.owner_email }}</div>
              </td>
              <td>{{ p.category_name }}</td>
              <td><strong>Rp {{ formatRupiah(p.price_per_day) }}</strong></td>
              <td>Rp {{ formatRupiah(p.deposit_amount) }}</td>
              <td>
                <span :class="['badge', p.status === 'active' ? 'badge-ongoing' : 'badge-rejected']">
                  {{ p.status }}
                </span>
              </td>
              <td style="text-align: right;">
                <button
                  class="btn btn-sm btn-outline"
                  @click="toggleProductModeration(p)"
                >
                  {{ p.status === 'active' ? 'Nonaktifkan' : 'Aktifkan' }}
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- TAB 3: BOOKINGS MANAGEMENT -->
    <div v-if="activeTab === 'bookings'" class="tab-content card">
      <div class="table-header-controls">
        <h3 class="table-title">Seluruh Transaksi Booking Platform</h3>
      </div>

      <div class="table-responsive">
        <table class="data-table">
          <thead>
            <tr>
              <th>Kode</th>
              <th>Barang</th>
              <th>Penyewa</th>
              <th>Pemilik</th>
              <th>Durasi</th>
              <th>Total Biaya</th>
              <th>Status</th>
              <th style="text-align: right;">Detail</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="b in bookingsList" :key="b.id">
              <td><strong>#{{ b.booking_code }}</strong></td>
              <td>{{ b.product_name }}</td>
              <td>{{ b.renter_name }}</td>
              <td>{{ b.owner_name }}</td>
              <td>{{ b.duration }} Hari ({{ formatDate(b.start_date) }})</td>
              <td><strong class="text-primary">Rp {{ formatRupiah(b.total_amount) }}</strong></td>
              <td>
                <span :class="['badge', `badge-${b.status.replace('_', '-')}`]">
                  {{ b.status }}
                </span>
              </td>
              <td style="text-align: right;">
                <router-link :to="`/booking/${b.id}`" class="btn btn-sm btn-outline">
                  Buka
                </router-link>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- TAB 4: DISPUTES RESOLUTION -->
    <div v-if="activeTab === 'disputes'" class="tab-content">
      <div v-if="disputes.length === 0" class="empty-state card">
        <div class="empty-icon">✅</div>
        <h3>Tidak Ada Sengketa Aktif</h3>
        <p>Seluruh transaksi berjalan lancar tanpa pengaduan.</p>
      </div>

      <div v-else class="disputes-list">
        <div v-for="d in disputes" :key="d.id" class="dispute-card card">
          <div class="dispute-header">
            <div>
              <span class="booking-code">Sengketa #{{ d.id }} (Booking #{{ d.booking_code }})</span>
              <h3 class="dispute-product">{{ d.product_name }}</h3>
            </div>
            <span :class="['badge', d.status === 'resolved' ? 'badge-completed' : 'badge-disputed']">
              {{ d.status }}
            </span>
          </div>

          <div class="dispute-parties">
            <span>Pelapor: <strong>{{ d.reporter_name }}</strong></span>
            <span class="dot">•</span>
            <span>Penyewa: {{ d.renter_name }}</span>
            <span class="dot">•</span>
            <span>Pemilik: {{ d.owner_name }}</span>
          </div>

          <div class="dispute-desc-box">
            <strong>Deskripsi Kendala:</strong>
            <p>{{ d.description }}</p>
          </div>

          <div v-if="d.evidence_url" class="dispute-evidence">
            <span class="evidence-lbl">Bukti Foto:</span>
            <a :href="d.evidence_url" target="_blank" rel="noopener">
              <img :src="d.evidence_url" class="evidence-thumb" alt="Evidence" />
            </a>
          </div>

          <div v-if="d.admin_notes" class="admin-decision-box">
            <strong>Keputusan / Catatan Admin:</strong> {{ d.admin_notes }}
          </div>

          <!-- Dispute Actions -->
          <div v-if="d.status !== 'resolved'" class="dispute-actions">
            <input
              v-model="resolutionNotes[d.id]"
              type="text"
              placeholder="Tuliskan catatan putusan penengah..."
              class="form-input flex-1"
            />
            <button class="btn btn-primary btn-sm" @click="resolveDisputeAction(d, 'resolved')">
              ✓ Selesaikan (Resolve)
            </button>
            <button class="btn btn-danger btn-sm" @click="resolveDisputeAction(d, 'rejected')">
              ✕ Tolak Pengaduan
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- TAB 5: AUDIT LOGS -->
    <div v-if="activeTab === 'logs'" class="tab-content card">
      <h3 class="table-title mb-3">Audit Trail / Log Aktivitas Administrator</h3>
      <div class="table-responsive">
        <table class="data-table">
          <thead>
            <tr>
              <th>Waktu</th>
              <th>Administrator</th>
              <th>Aksi</th>
              <th>Deskripsi Aktivitas</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="log in recentLogs" :key="log.id">
              <td>{{ formatDate(log.created_at) }}</td>
              <td><strong>{{ log.admin_name }}</strong></td>
              <td><span class="badge badge-category">{{ log.action }}</span></td>
              <td>{{ log.description }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import { useAuthStore } from '../stores/auth';
import { useToastStore } from '../stores/toast';
import { api } from '../services/api';

const auth = useAuthStore();
const toast = useToastStore();

const activeTab = ref('users');
const userSearch = ref('');
const stats = ref({});
const recentLogs = ref([]);
const usersList = ref([]);
const productsList = ref([]);
const bookingsList = ref([]);
const disputes = ref([]);
const resolutionNotes = reactive({});

function formatRupiah(val) {
  return Number(val || 0).toLocaleString('id-ID');
}

function formatDate(dateStr) {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
}

async function loadDashboardData() {
  try {
    const res = await api.admin.getDashboard();
    stats.value = res.stats || {};
    recentLogs.value = res.recent_logs || [];
  } catch (e) {
    console.error('Failed to load admin stats', e);
  }
}

async function loadUsers() {
  try {
    const res = await api.admin.getUsers({ search: userSearch.value });
    usersList.value = res.data || [];
  } catch (e) {
    console.error('Failed to load users', e);
  }
}

async function loadProducts() {
  try {
    const res = await api.admin.getProducts();
    productsList.value = res.data || [];
  } catch (e) {
    console.error('Failed to load products', e);
  }
}

async function loadBookings() {
  try {
    const res = await api.admin.getBookings();
    bookingsList.value = res.data || [];
  } catch (e) {
    console.error('Failed to load bookings', e);
  }
}

async function loadDisputes() {
  try {
    const res = await api.admin.getDisputes();
    disputes.value = res.disputes || [];
  } catch (e) {
    console.error('Failed to load disputes', e);
  }
}

async function toggleUserVerification(user) {
  const newStatus = user.verification_status === 'verified' ? 'unverified' : 'verified';
  try {
    await api.admin.updateUserStatus(user.id, { verification_status: newStatus });
    user.verification_status = newStatus;
    toast.success(`Status pengguna '${user.full_name}' diubah menjadi '${newStatus}'.`);
  } catch (e) {
    toast.error(e.message || 'Gagal mengubah status verifikasi.');
  }
}

async function toggleProductModeration(prod) {
  const newStatus = prod.status === 'active' ? 'inactive' : 'active';
  try {
    await api.admin.updateProductStatus(prod.id, { status: newStatus });
    prod.status = newStatus;
    toast.success(`Produk '${prod.name}' sekarang '${newStatus}'.`);
  } catch (e) {
    toast.error(e.message || 'Gagal moderasi produk.');
  }
}

async function resolveDisputeAction(dispute, status) {
  const notes = resolutionNotes[dispute.id] || `Sengketa diselesaikan oleh admin dengan status ${status}.`;
  try {
    await api.admin.resolveDispute(dispute.id, {
      status,
      admin_notes: notes,
      resolution: notes
    });
    toast.success(`Sengketa #${dispute.id} berhasil diproses.`);
    await loadDisputes();
    await loadDashboardData();
  } catch (e) {
    toast.error(e.message || 'Gagal menyelesaikan sengketa.');
  }
}

onMounted(async () => {
  await loadDashboardData();
  await loadUsers();
  await loadProducts();
  await loadBookings();
  await loadDisputes();
});
</script>

<style scoped>
.admin-dashboard-page {
  padding-top: 30px;
  padding-bottom: 70px;
}

.admin-header {
  padding: 30px;
  margin-bottom: 24px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 20px;
}

.admin-badge {
  background: #fef2f2;
  color: #b91c1c;
  padding: 4px 10px;
  border-radius: 9999px;
  font-size: 0.75rem;
  font-weight: 700;
  text-transform: uppercase;
}

.admin-title {
  font-size: 1.8rem;
  font-weight: 800;
  margin: 6px 0;
}

.admin-sub {
  color: var(--text-muted);
  font-size: 0.92rem;
}

.admin-profile-chip {
  background: #f8faf9;
  border: 1px solid var(--border);
  padding: 10px 16px;
  border-radius: var(--radius-md);
  display: flex;
  flex-direction: column;
  font-size: 0.85rem;
}

.metrics-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(230px, 1fr));
  gap: 18px;
  margin-bottom: 32px;
}

.metric-card {
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 16px;
}

.metric-icon {
  width: 50px;
  height: 50px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.6rem;
}

.icon-users { background: #eff6ff; }
.icon-products { background: #ecfdf5; }
.icon-money { background: #fef3c7; }
.icon-disputes { background: #fef2f2; }

.metric-val {
  font-size: 1.45rem;
  font-weight: 800;
  font-family: var(--font-heading);
}

.metric-lbl {
  font-size: 0.75rem;
  color: var(--text-muted);
  font-weight: 600;
}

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

.table-header-controls {
  padding: 20px 24px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 1px solid var(--border);
  gap: 16px;
  flex-wrap: wrap;
}

.table-title {
  font-size: 1.15rem;
  font-weight: 700;
}

.search-mini {
  max-width: 300px;
  padding: 8px 12px;
  font-size: 0.85rem;
}

.table-responsive {
  overflow-x: auto;
}

.data-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.88rem;
}

.data-table th, .data-table td {
  padding: 14px 20px;
  border-bottom: 1px solid var(--border);
  text-align: left;
}

.data-table th {
  background: #f8faf9;
  color: var(--text-muted);
  font-size: 0.78rem;
  font-weight: 700;
  text-transform: uppercase;
}

.user-cell {
  display: flex;
  align-items: center;
  gap: 12px;
}

.table-avatar {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  object-fit: cover;
}

.text-muted-xs {
  font-size: 0.75rem;
  color: var(--text-muted);
}

.badge-role-admin {
  background: #fef2f2;
  color: #b91c1c;
}

.badge-role-owner {
  background: #eff6ff;
  color: #1d4ed8;
}

.badge-role-renter {
  background: #ecfdf5;
  color: #047857;
}

.mr-2 {
  margin-right: 8px;
}

.disputes-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.dispute-card {
  padding: 24px;
}

.dispute-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 8px;
}

.dispute-product {
  font-size: 1.15rem;
  font-weight: 700;
}

.dispute-parties {
  font-size: 0.85rem;
  color: var(--text-muted);
  display: flex;
  gap: 8px;
  margin-bottom: 12px;
}

.dispute-desc-box {
  background: #f8faf9;
  border-left: 3px solid var(--danger);
  padding: 10px 14px;
  border-radius: 4px;
  font-size: 0.88rem;
  margin-bottom: 14px;
}

.evidence-thumb {
  width: 100px;
  height: 80px;
  border-radius: 8px;
  object-fit: cover;
  border: 1px solid var(--border);
  margin-top: 6px;
}

.admin-decision-box {
  background: #ecfdf5;
  border: 1px solid #a7f3d0;
  color: #065f46;
  padding: 10px 14px;
  border-radius: 4px;
  font-size: 0.85rem;
  margin-bottom: 14px;
}

.dispute-actions {
  display: flex;
  gap: 12px;
  margin-top: 14px;
  padding-top: 14px;
  border-top: 1px solid var(--border);
}
</style>
