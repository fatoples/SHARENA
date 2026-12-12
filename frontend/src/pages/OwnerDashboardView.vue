<template>
  <RoleSidebarLayout
    panelTitle="Dashboard Pemilik"
    roleBadge="OWNER"
    :userName="auth.user?.full_name"
    :userEmail="auth.user?.email"
    :items="sidebarItems"
    :activeKey="activeTab"
    @select="switchTab"
    @logout="handleLogout"
  >
    <!-- Header -->
    <header class="dashboard-header">
      <div>
        <span class="eyebrow">Dashboard Pemilik Barang</span>
        <h1 class="welcome-title">{{ auth.user?.full_name }}</h1>
        <p class="welcome-desc">Kelola produk sewaan, permintaan booking, jadwal penyewaan, pendapatan simulasi, dan ulasan penyewa.</p>
      </div>
      <router-link to="/dashboard/owner/add-product" class="btn btn-primary">
        + Tambah Barang Sewaan
      </router-link>
    </header>

    <!-- OPEN STATS STRIP -->
    <div class="stats-strip">
      <div class="stat-cell">
        <span class="stat-lbl">Total Pendapatan (Simulasi)</span>
        <div class="stat-val">Rp {{ formatRupiah(dashboardStats.total_revenue) }}</div>
      </div>
      <div class="stat-cell">
        <span class="stat-lbl">Barang Disewakan</span>
        <div class="stat-val">{{ dashboardStats.total_products }}</div>
      </div>
      <div class="stat-cell">
        <span class="stat-lbl">Booking Masuk (Pending)</span>
        <div class="stat-val">{{ dashboardStats.pending_bookings }}</div>
      </div>
      <div class="stat-cell">
        <span class="stat-lbl">Rating Toko Pemilik</span>
        <div class="stat-val">★ {{ dashboardStats.avg_rating }} <span class="sub-stat">({{ dashboardStats.review_count }})</span></div>
      </div>
    </div>

    <!-- OVERVIEW & PERMINTAAN BOOKING -->
    <div v-if="activeTab === 'overview' || activeTab === 'requests'" class="tab-content">
      <div class="section-top-bar">
        <h2 class="section-heading">
          {{ activeTab === 'overview' ? 'Permintaan & Aktivitas Booking' : 'Permintaan Booking Masuk' }}
        </h2>
        <div class="filter-chips" v-if="activeTab === 'overview'">
          <button :class="['chip-btn', { active: bookingFilter === 'pending' }]" @click="bookingFilter = 'pending'">
            Pending ({{ pendingBookings.length }})
          </button>
          <button :class="['chip-btn', { active: bookingFilter === 'all' }]" @click="bookingFilter = 'all'">
            Seluruh Booking ({{ allBookings.length }})
          </button>
        </div>
      </div>

      <div v-if="loading" class="skeleton" style="height: 180px;"></div>
      <div v-else-if="displayedRequests.length === 0" class="empty-state">
        <h3>Tidak Ada Booking</h3>
        <p>Semua permintaan booking sudah ditangani atau belum ada penyewaan baru.</p>
      </div>

      <div v-else class="requests-list">
        <div v-for="b in displayedRequests" :key="b.id" class="request-card card">
          <img :src="b.product_image" :alt="b.product_name" class="request-img" />
          <div class="request-info">
            <div class="request-top">
              <span class="booking-code">#{{ b.booking_code }}</span>
              <span :class="['badge', `badge-${b.status.replace('_', '-')}`]">{{ formatStatus(b.status) }}</span>
            </div>
            <h3 class="request-product">{{ b.product_name }}</h3>
            <div class="renter-info-bar">
              Penyewa: <strong>{{ b.renter_name }}</strong> ({{ b.renter_phone || b.renter_email }})
            </div>
            <div class="request-meta">
              <span>{{ formatDate(b.start_date) }} – {{ formatDate(b.end_date) }} ({{ b.duration }} Hari)</span>
              <span>·</span>
              <span>Sewa: <strong>Rp {{ formatRupiah(b.rental_price) }}</strong></span>
              <span>·</span>
              <span>Deposit: Rp {{ formatRupiah(b.deposit_amount) }}</span>
            </div>
            <div v-if="b.notes" class="request-notes">
              Catatan penyewa: "<em>{{ b.notes }}</em>"
            </div>
          </div>

          <div class="request-actions">
            <button v-if="b.status === 'pending'" class="btn btn-primary btn-sm" @click="handleAction(b.id, 'approved')">
              ✓ Setujui
            </button>
            <button v-if="b.status === 'pending'" class="btn btn-danger btn-sm" @click="handleAction(b.id, 'rejected')">
              ✕ Tolak
            </button>
            <button v-if="b.status === 'paid'" class="btn btn-primary btn-sm" @click="handleAction(b.id, 'ongoing')">
              Konfirmasi Serah Terima
            </button>
            <button v-if="b.status === 'return_requested'" class="btn btn-primary btn-sm" @click="handleAction(b.id, 'completed')">
              Konfirmasi Kembali
            </button>
            <router-link :to="`/booking/${b.id}`" class="btn btn-outline btn-sm">
              Detail &rarr;
            </router-link>
          </div>
        </div>
      </div>
    </div>

    <!-- PRODUK SAYA -->
    <div v-if="activeTab === 'products'" class="tab-content">
      <div class="section-top-bar">
        <h2 class="section-heading">Produk Saya ({{ products.length }})</h2>
        <router-link to="/dashboard/owner/add-product" class="btn btn-primary btn-sm">+ Tambah Barang Sewaan</router-link>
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
              <th>Disewa</th>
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
                  <router-link :to="`/dashboard/owner/edit-product/${p.id}`" class="action-link-btn" title="Edit">Edit</router-link>
                  <button class="action-link-btn" @click="toggleProductStatus(p)">
                    {{ p.status === 'active' ? 'Nonaktifkan' : 'Aktifkan' }}
                  </button>
                  <button class="action-link-btn text-danger" @click="deleteProduct(p)">Hapus</button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- KALENDER PENYEWAAN -->
    <div v-if="activeTab === 'calendar'" class="tab-content">
      <div class="section-top-bar">
        <h2 class="section-heading">Kalender & Jadwal Penyewaan</h2>
        <span class="muted-text">Daftar rentang tanggal booking terkonfirmasi & aktif untuk barang Anda</span>
      </div>

      <div v-if="scheduledBookings.length === 0" class="empty-state">
        <h3>Belum Ada Jadwal Terpesan</h3>
        <p>Jadwal penyewaan aktif atau terkonfirmasi akan tampil berurutan di sini untuk mencegah benturan.</p>
      </div>
      <div v-else class="card products-table-wrapper">
        <table class="data-table">
          <thead>
            <tr>
              <th>Tanggal Mulai</th>
              <th>Tanggal Selesai</th>
              <th>Durasi</th>
              <th>Barang</th>
              <th>Penyewa</th>
              <th>Status</th>
              <th style="text-align: right;">Detail</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="b in scheduledBookings" :key="b.id">
              <td><strong>{{ formatDate(b.start_date) }}</strong></td>
              <td><strong>{{ formatDate(b.end_date) }}</strong></td>
              <td>{{ b.duration }} Hari</td>
              <td>{{ b.product_name }}</td>
              <td>{{ b.renter_name }}</td>
              <td>
                <span :class="['badge', `badge-${b.status.replace('_', '-')}`]">{{ formatStatus(b.status) }}</span>
              </td>
              <td style="text-align: right;">
                <router-link :to="`/booking/${b.id}`" class="btn btn-outline btn-sm">Buka</router-link>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- PENDAPATAN -->
    <div v-if="activeTab === 'revenue'" class="tab-content">
      <h2 class="section-heading mb-4">Ringkasan & Riwayat Pendapatan (Simulasi)</h2>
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
              <td>{{ formatDate(t.start_date) }} – {{ formatDate(t.end_date) }}</td>
              <td>{{ t.payment_method || 'Simulasi Bank' }}</td>
              <td><strong>Rp {{ formatRupiah(t.rental_price) }}</strong></td>
              <td><span :class="['badge', `badge-${t.status.replace('_', '-')}`]">{{ formatStatus(t.status) }}</span></td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- ULASAN DITERIMA -->
    <div v-if="activeTab === 'reviews'" class="tab-content">
      <h2 class="section-heading mb-4">Ulasan dari Penyewa ({{ ownerReviews.length }})</h2>
      <div v-if="ownerReviews.length === 0" class="empty-state">
        <h3>Belum Ada Ulasan</h3>
        <p>Ulasan bintang dan komentar dari penyewa setelah rental selesai akan muncul di sini.</p>
      </div>
      <div v-else class="reviews-grid">
        <div v-for="rev in ownerReviews" :key="rev.id" class="card review-item-card">
          <div class="rev-head">
            <div>
              <strong>{{ rev.reviewer_name }}</strong>
              <div class="rev-sub">{{ rev.product_name }} · #{{ rev.booking_code }}</div>
            </div>
            <span class="rev-stars">{{ '★'.repeat(rev.rating) }}{{ '☆'.repeat(5 - rev.rating) }}</span>
          </div>
          <p class="rev-body">"{{ rev.comment }}"</p>
        </div>
      </div>
    </div>

    <!-- PENGATURAN AKUN -->
    <div v-if="activeTab === 'settings'" class="tab-content">
      <h2 class="section-heading mb-4">Pengaturan Akun & Profil Pemilik</h2>
      <div class="settings-grid">
        <form @submit.prevent="saveProfile" class="card form-panel">
          <h3 class="panel-subtitle">Profil Toko / Pemilik</h3>
          <div class="form-group">
            <label class="form-label">Nama Lengkap / Nama Toko</label>
            <input v-model="profileForm.full_name" type="text" class="form-input" required />
          </div>
          <div class="form-group">
            <label class="form-label">Nomor HP / WhatsApp</label>
            <input v-model="profileForm.phone" type="tel" class="form-input" />
          </div>
          <div class="form-group">
            <label class="form-label">Bio Pemilik</label>
            <textarea v-model="profileForm.bio" rows="3" class="form-textarea"></textarea>
          </div>
          <button type="submit" class="btn btn-primary btn-sm" :disabled="savingProfile">
            {{ savingProfile ? 'Menyimpan...' : 'Simpan Profil' }}
          </button>
        </form>

        <form @submit.prevent="savePassword" class="card form-panel">
          <h3 class="panel-subtitle">Keamanan Password</h3>
          <div class="form-group">
            <label class="form-label">Password Saat Ini</label>
            <input v-model="passwordForm.current_password" type="password" class="form-input" required />
          </div>
          <div class="form-group">
            <label class="form-label">Password Baru (Min. 8 Karakter)</label>
            <input v-model="passwordForm.new_password" type="password" minlength="8" class="form-input" required />
          </div>
          <button type="submit" class="btn btn-outline btn-sm" :disabled="savingPassword">
            {{ savingPassword ? 'Memperbarui...' : 'Perbarui Password' }}
          </button>
        </form>
      </div>
    </div>

    <ConfirmModal
      :show="deleteModal.show"
      title="Hapus Barang Sewaan?"
      :message="`Apakah Anda yakin ingin menghapus '${deleteModal.product?.name}'? Barang dengan riwayat sewa aktif akan dinonaktifkan.`"
      confirmText="Ya, Hapus"
      :danger="true"
      :loading="deleteModal.loading"
      @confirm="confirmDeleteProduct"
      @cancel="deleteModal.show = false"
    />
  </RoleSidebarLayout>
</template>

<script setup>
import { ref, reactive, computed, watch, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth';
import { useToastStore } from '../stores/toast';
import { api } from '../services/api';
import RoleSidebarLayout from '../components/RoleSidebarLayout.vue';
import ConfirmModal from '../components/ConfirmModal.vue';

const route = useRoute();
const router = useRouter();
const auth = useAuthStore();
const toast = useToastStore();

const validTabs = ['overview', 'products', 'requests', 'calendar', 'revenue', 'reviews', 'settings'];
const activeTab = ref(validTabs.includes(route.query.tab) ? route.query.tab : 'overview');
const bookingFilter = ref('pending');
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
const ownerReviews = ref([]);
const savingProfile = ref(false);
const savingPassword = ref(false);

const profileForm = reactive({
  full_name: auth.user?.full_name || '',
  phone: auth.user?.phone || '',
  bio: auth.user?.bio || ''
});

const passwordForm = reactive({
  current_password: '',
  new_password: ''
});

const deleteModal = reactive({
  show: false,
  product: null,
  loading: false
});

const pendingBookings = computed(() => allBookings.value.filter(b => b.status === 'pending'));

const displayedRequests = computed(() => {
  if (activeTab.value === 'requests') return pendingBookings.value;
  return bookingFilter.value === 'pending' ? pendingBookings.value : allBookings.value;
});

const scheduledBookings = computed(() =>
  allBookings.value
    .filter(b => ['approved', 'awaiting_payment', 'paid', 'ongoing', 'return_requested'].includes(b.status))
    .slice()
    .sort((a, b) => new Date(a.start_date) - new Date(b.start_date))
);

const sidebarItems = computed(() => [
  { key: 'overview', label: 'Dashboard Pemilik' },
  { key: 'products', label: 'Produk Saya', count: products.value.length },
  { to: '/dashboard/owner/add-product', label: 'Tambah Barang Sewaan' },
  { key: 'requests', label: 'Permintaan Booking', count: pendingBookings.value.length },
  { key: 'calendar', label: 'Kalender Penyewaan', count: scheduledBookings.value.length },
  { key: 'revenue', label: 'Pendapatan' },
  { key: 'reviews', label: 'Ulasan', count: ownerReviews.value.length },
  { to: `/owner/${auth.user?.id}`, label: 'Profil Publik Saya' },
  { to: '/notifications', label: 'Notifikasi' },
  { key: 'settings', label: 'Pengaturan Akun' }
]);

watch(() => route.query.tab, (tab) => {
  if (tab && validTabs.includes(tab)) activeTab.value = tab;
  else if (!tab) activeTab.value = 'overview';
});

function switchTab(key) {
  activeTab.value = key;
  router.replace({ path: '/dashboard/owner', query: key === 'overview' ? {} : { tab: key } });
}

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
    const [dashRes, prodRes, bookRes, revRes, reviewsRes] = await Promise.all([
      api.owner.getDashboard(),
      api.owner.getProducts(),
      api.owner.getBookings(),
      api.owner.getRevenue(),
      api.owner.getReviews()
    ]);
    dashboardStats.value = dashRes.stats || dashboardStats.value;
    products.value = prodRes.products || [];
    allBookings.value = bookRes.bookings || [];
    revenueData.value = revRes;
    ownerReviews.value = reviewsRes.reviews || [];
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

function deleteProduct(prod) {
  deleteModal.product = prod;
  deleteModal.show = true;
}

async function confirmDeleteProduct() {
  const prod = deleteModal.product;
  if (!prod) return;
  deleteModal.loading = true;
  try {
    const res = await api.products.delete(prod.id);
    toast.success(res.message || 'Barang berhasil dihapus.');
    deleteModal.show = false;
    await loadOwnerData();
  } catch (e) {
    toast.error(e.message || 'Gagal menghapus barang.');
  } finally {
    deleteModal.loading = false;
  }
}

async function saveProfile() {
  savingProfile.value = true;
  try {
    const res = await api.users.updateProfile(profileForm);
    auth.user = res.user;
    localStorage.setItem('sharena_user', JSON.stringify(res.user));
    toast.success('Profil pemilik berhasil diperbarui.');
  } catch (e) {
    toast.error(e.message || 'Gagal memperbarui profil.');
  } finally {
    savingProfile.value = false;
  }
}

async function savePassword() {
  savingPassword.value = true;
  try {
    await api.users.changePassword(passwordForm);
    passwordForm.current_password = '';
    passwordForm.new_password = '';
    toast.success('Password berhasil diperbarui.');
  } catch (e) {
    toast.error(e.message || 'Gagal memperbarui password.');
  } finally {
    savingPassword.value = false;
  }
}

async function handleLogout() {
  await auth.logout();
  toast.info('Anda telah keluar dari akun.');
  router.push('/');
}

onMounted(() => {
  loadOwnerData();
});
</script>

<style scoped>
.dashboard-header {
  padding-bottom: 24px;
  border-bottom: 1px solid var(--line);
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  flex-wrap: wrap;
  gap: 16px;
}

.welcome-title { font-size: clamp(1.5rem, 2.5vw, 2rem); font-weight: 800; margin: 6px 0 4px; }
.welcome-desc { font-size: 0.9rem; color: var(--muted); }

.stats-strip {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  border-bottom: 1px solid var(--line);
  margin-bottom: 32px;
}

.stat-cell { padding: 22px 16px; border-right: 1px solid var(--line); }
.stat-cell:first-child { padding-left: 0; }
.stat-cell:last-child { border-right: none; }

.stat-lbl { font-size: 0.7rem; color: var(--muted); font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; }
.stat-val { font-size: 1.55rem; font-weight: 800; font-family: var(--font-heading); margin-top: 4px; }
.sub-stat { font-size: 0.78rem; color: var(--muted); font-weight: 500; }

.section-top-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 18px;
}

.section-heading { font-size: 1.25rem; font-weight: 800; }
.mb-4 { margin-bottom: 18px; }
.muted-text { font-size: 0.84rem; color: var(--muted); }

.filter-chips { display: flex; gap: 8px; }

.chip-btn {
  padding: 6px 14px;
  border-radius: 2px;
  background: var(--alabaster);
  border: 1px solid var(--line);
  font-size: 0.78rem;
  font-weight: 600;
  cursor: pointer;
}

.chip-btn.active { background: var(--ink); color: var(--white); border-color: var(--ink); }

.requests-list { display: flex; flex-direction: column; gap: 16px; }
.request-card { padding: 20px; display: flex; align-items: center; gap: 18px; }
.request-img { width: 84px; height: 84px; border-radius: var(--radius-sm); object-fit: cover; }
.request-info { flex: 1; min-width: 0; }
.request-top { display: flex; align-items: center; gap: 10px; margin-bottom: 4px; }
.booking-code { font-size: 0.76rem; font-weight: 700; color: var(--muted); }
.request-product { font-size: 1.05rem; font-weight: 700; margin-bottom: 4px; }
.renter-info-bar { font-size: 0.84rem; margin-bottom: 4px; }
.request-meta { font-size: 0.8rem; color: var(--muted); display: flex; gap: 8px; flex-wrap: wrap; }
.request-notes { background: var(--alabaster); border-left: 2px solid var(--ink); padding: 6px 10px; font-size: 0.8rem; margin-top: 8px; }
.request-actions { display: flex; flex-direction: column; gap: 8px; min-width: 160px; }

.products-table-wrapper { overflow-x: auto; }
.data-table { width: 100%; border-collapse: collapse; font-size: 0.86rem; }
.data-table th, .data-table td { padding: 14px; border-bottom: 1px solid var(--line); text-align: left; }
.data-table th { background: var(--alabaster); font-size: 0.72rem; text-transform: uppercase; color: var(--muted); }
.table-prod-cell { display: flex; align-items: center; gap: 12px; }
.table-prod-img { width: 42px; height: 42px; border-radius: 4px; object-fit: cover; }
.table-prod-name { font-weight: 600; }
.table-social-tag { font-size: 0.66rem; background: var(--ink); color: var(--white); padding: 1px 6px; border-radius: 2px; font-weight: 700; }

.action-btn-group { display: flex; justify-content: flex-end; gap: 6px; flex-wrap: wrap; }
.action-link-btn {
  background: var(--alabaster);
  border: 1px solid var(--line);
  border-radius: 2px;
  padding: 4px 10px;
  cursor: pointer;
  font-size: 0.78rem;
  font-weight: 600;
}
.text-danger { color: var(--danger); }

.revenue-summary-row {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 16px;
  margin-bottom: 20px;
}
.rev-card { padding: 20px; }
.rev-val { font-size: 1.55rem; font-weight: 800; font-family: var(--font-heading); margin-bottom: 4px; }
.rev-lbl { font-size: 0.82rem; color: var(--muted); }
.revenue-table-wrapper { overflow-x: auto; }

.reviews-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 16px; }
.review-item-card { padding: 20px; }
.rev-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 10px; margin-bottom: 10px; }
.rev-sub { font-size: 0.76rem; color: var(--muted); }
.rev-stars { font-size: 0.9rem; white-space: nowrap; }
.rev-body { font-size: 0.88rem; color: var(--charcoal); line-height: 1.55; }

.settings-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 20px; }
.form-panel { padding: 24px; }
.panel-subtitle { font-size: 1rem; margin-bottom: 16px; }

.empty-state { padding: 48px 20px; text-align: center; border-bottom: 1px solid var(--line); }
.empty-state p { color: var(--muted); margin-top: 8px; }

@media (max-width: 900px) {
  .stats-strip { grid-template-columns: repeat(2, 1fr); }
  .stat-cell:nth-child(2) { border-right: none; }
  .stat-cell { border-bottom: 1px solid var(--line); padding: 16px 12px; }
}

@media (max-width: 768px) {
  .request-card { flex-direction: column; align-items: flex-start; }
  .request-actions { width: 100%; flex-direction: row; flex-wrap: wrap; }
}
</style>
