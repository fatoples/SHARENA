<template>
  <RoleSidebarLayout
    panelTitle="Dashboard Penyewa"
    roleBadge="RENTER"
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
        <span class="eyebrow">Dashboard Penyewa</span>
        <h1 class="welcome-title">Halo, {{ auth.user?.full_name }}</h1>
        <p class="welcome-desc">Kelola penyewaan aktif, riwayat booking, wishlist, pembayaran simulasi, dan akun Anda.</p>
      </div>
      <router-link to="/explore" class="btn btn-primary">
        Jelajahi Produk &rarr;
      </router-link>
    </header>

    <!-- OPEN ARCHITECTURAL STATS STRIP -->
    <div class="stats-strip">
      <div class="stat-cell">
        <span class="stat-lbl">Total Transaksi</span>
        <div class="stat-val">{{ stats.total }}</div>
      </div>
      <div class="stat-cell">
        <span class="stat-lbl">Menunggu Persetujuan</span>
        <div class="stat-val">{{ stats.pending }}</div>
      </div>
      <div class="stat-cell">
        <span class="stat-lbl">Rental Aktif / Berjalan</span>
        <div class="stat-val">{{ stats.active }}</div>
      </div>
      <div class="stat-cell">
        <span class="stat-lbl">Sewa Selesai</span>
        <div class="stat-val">{{ stats.completed }}</div>
      </div>
    </div>

    <!-- OVERVIEW + PENYEWAAN SAYA -->
    <div v-if="activeTab === 'overview' || activeTab === 'bookings'" class="tab-content">
      <div class="section-top-bar">
        <h2 class="section-heading">
          {{ activeTab === 'overview' ? 'Ringkasan Penyewaan Terbaru' : 'Penyewaan Saya (Aktif & Berjalan)' }}
        </h2>
        <div class="filter-chips">
          <button
            v-for="st in activeStatusFilters"
            :key="st.key"
            :class="['chip-btn', { active: selectedStatus === st.key }]"
            @click="selectedStatus = st.key"
          >
            {{ st.label }}
          </button>
        </div>
      </div>

      <div v-if="loadingBookings" class="skeleton" style="height: 160px;"></div>
      <div v-else-if="displayedBookings.length === 0" class="empty-state">
        <h3>Belum Ada Penyewaan</h3>
        <p>Belum ada transaksi pada kategori status ini.</p>
        <router-link to="/explore" class="btn btn-primary btn-sm">Mulai Sewa Barang</router-link>
      </div>
      <div v-else class="bookings-list">
        <div v-for="b in displayedBookings" :key="b.id" class="booking-item-row">
          <img :src="b.product_image" :alt="b.product_name" class="booking-item-img" />
          <div class="booking-item-body">
            <div class="booking-item-top">
              <span class="booking-code">#{{ b.booking_code }}</span>
              <span :class="['badge', `badge-${b.status.replace('_', '-')}`]">{{ formatStatus(b.status) }}</span>
            </div>
            <h3 class="booking-product-title">
              <router-link :to="`/booking/${b.id}`">{{ b.product_name }}</router-link>
            </h3>
            <div class="booking-dates">
              <span>{{ formatDate(b.start_date) }} – {{ formatDate(b.end_date) }}</span>
              <span>·</span>
              <span>{{ b.duration }} Hari</span>
              <span>·</span>
              <span>Pemilik: <strong>{{ b.owner_name }}</strong></span>
              <span>·</span>
              <span>Pengembalian: <strong>{{ returnStatusLabel(b.status) }}</strong></span>
            </div>
          </div>
          <div class="booking-item-price-side">
            <div class="booking-total-price">
              <span class="total-lbl">Total Biaya</span>
              <span class="total-val">Rp {{ formatRupiah(b.total_amount) }}</span>
            </div>
            <div class="booking-actions-row">
              <button
                v-if="['pending', 'approved', 'awaiting_payment'].includes(b.status)"
                class="btn btn-outline btn-sm text-danger"
                @click="askCancelBooking(b)"
              >
                Batalkan
              </button>
              <router-link :to="`/booking/${b.id}`" class="btn btn-outline btn-sm">
                Detail &rarr;
              </router-link>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- RIWAYAT BOOKING + PEMBAYARAN + ULASAN -->
    <div v-if="activeTab === 'history'" class="tab-content">
      <div class="sub-tabs">
        <button :class="['sub-tab-btn', { active: historySubTab === 'bookings' }]" @click="historySubTab = 'bookings'">
          Riwayat Transaksi ({{ bookings.length }})
        </button>
        <button :class="['sub-tab-btn', { active: historySubTab === 'payments' }]" @click="historySubTab = 'payments'">
          Informasi Pembayaran ({{ payments.length }})
        </button>
        <button :class="['sub-tab-btn', { active: historySubTab === 'reviews' }]" @click="historySubTab = 'reviews'">
          Ulasan Diberikan ({{ myReviews.length }})
        </button>
      </div>

      <div v-if="historySubTab === 'bookings'">
        <div v-if="bookings.length === 0" class="empty-state">
          <p>Belum ada riwayat booking.</p>
        </div>
        <div v-else class="bookings-list">
          <div v-for="b in bookings" :key="b.id" class="booking-item-row">
            <img :src="b.product_image" :alt="b.product_name" class="booking-item-img" />
            <div class="booking-item-body">
              <div class="booking-item-top">
                <span class="booking-code">#{{ b.booking_code }}</span>
                <span :class="['badge', `badge-${b.status.replace('_', '-')}`]">{{ formatStatus(b.status) }}</span>
              </div>
              <h3 class="booking-product-title">
                <router-link :to="`/booking/${b.id}`">{{ b.product_name }}</router-link>
              </h3>
              <div class="booking-dates">
                <span>{{ formatDate(b.start_date) }} – {{ formatDate(b.end_date) }}</span>
                <span>·</span>
                <span>Pemilik: <strong>{{ b.owner_name }}</strong></span>
              </div>
            </div>
            <div class="booking-item-price-side">
              <div class="total-val">Rp {{ formatRupiah(b.total_amount) }}</div>
              <router-link :to="`/booking/${b.id}`" class="btn btn-outline btn-sm">Lihat Detail &rarr;</router-link>
            </div>
          </div>
        </div>
      </div>

      <div v-if="historySubTab === 'payments'">
        <div class="sim-notice">
          <strong>Mode Simulasi Akademik:</strong> Catatan pembayaran dan pengembalian deposit adalah simulasi untuk demonstrasi proyek.
        </div>
        <div v-if="payments.length === 0" class="empty-state">
          <p>Belum ada riwayat pembayaran simulasi.</p>
        </div>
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
                  <router-link :to="`/booking/${pay.booking_id}`" class="link-primary">{{ pay.product_name }}</router-link>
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

      <div v-if="historySubTab === 'reviews'">
        <div v-if="myReviews.length === 0" class="empty-state">
          <p>Anda belum memberikan ulasan untuk transaksi selesai.</p>
        </div>
        <div v-else class="reviews-grid">
          <div v-for="rev in myReviews" :key="rev.id" class="card review-card-item">
            <div class="rev-top">
              <router-link :to="`/booking/${rev.booking_id}`" class="rev-prod">{{ rev.product_name }}</router-link>
              <span class="rev-stars">{{ '★'.repeat(rev.rating) }}{{ '☆'.repeat(5 - rev.rating) }}</span>
            </div>
            <div class="rev-meta">Booking #{{ rev.booking_code }} · Pemilik: {{ rev.owner_name }}</div>
            <p class="rev-comment">"{{ rev.comment || 'Tidak ada komentar tambahan.' }}"</p>
          </div>
        </div>
      </div>
    </div>

    <!-- WISHLIST -->
    <div v-if="activeTab === 'favorites'" class="tab-content">
      <h2 class="section-heading mb-4">Wishlist Barang Favorit ({{ favorites.length }})</h2>
      <div v-if="loadingFavorites" class="skeleton" style="height: 200px;"></div>
      <div v-else-if="favorites.length === 0" class="empty-state">
        <h3>Wishlist Masih Kosong</h3>
        <p>Simpan barang favorit dari halaman Explore untuk membandingkan harga dan jadwal.</p>
        <router-link to="/explore" class="btn btn-primary btn-sm">Jelajahi Produk</router-link>
      </div>
      <div v-else class="favorites-grid">
        <ProductCard v-for="fav in favorites" :key="fav.id" :product="fav" />
      </div>
    </div>

    <!-- PROFIL SAYA -->
    <div v-if="activeTab === 'profile'" class="tab-content">
      <h2 class="section-heading mb-4">Profil Penyewa Saya</h2>
      <form @submit.prevent="saveProfile" class="card form-panel">
        <div class="form-group">
          <label class="form-label">Nama Lengkap</label>
          <input v-model="profileForm.full_name" type="text" class="form-input" required />
        </div>
        <div class="form-group">
          <label class="form-label">Nomor HP / WhatsApp</label>
          <input v-model="profileForm.phone" type="tel" class="form-input" />
        </div>
        <div class="form-group">
          <label class="form-label">Bio Singkat</label>
          <textarea v-model="profileForm.bio" rows="3" class="form-textarea" placeholder="Ceritakan sedikit tentang Anda..."></textarea>
        </div>
        <button type="submit" class="btn btn-primary" :disabled="savingProfile">
          {{ savingProfile ? 'Menyimpan...' : 'Simpan Profil' }}
        </button>
      </form>
    </div>

    <!-- PENGATURAN AKUN -->
    <div v-if="activeTab === 'settings'" class="tab-content">
      <h2 class="section-heading mb-4">Pengaturan Akun & Keamanan</h2>
      <form @submit.prevent="savePassword" class="card form-panel">
        <div class="form-group">
          <label class="form-label">Email Terdaftar</label>
          <input :value="auth.user?.email" type="email" class="form-input" disabled />
        </div>
        <div class="form-group">
          <label class="form-label">Password Saat Ini</label>
          <input v-model="passwordForm.current_password" type="password" class="form-input" required />
        </div>
        <div class="form-group">
          <label class="form-label">Password Baru (Min. 8 Karakter)</label>
          <input v-model="passwordForm.new_password" type="password" minlength="8" class="form-input" required />
        </div>
        <button type="submit" class="btn btn-primary" :disabled="savingPassword">
          {{ savingPassword ? 'Memperbarui...' : 'Perbarui Password' }}
        </button>
      </form>
    </div>

    <ConfirmModal
      :show="confirmModal.show"
      title="Batalkan Pengajuan Booking?"
      :message="`Apakah Anda yakin ingin membatalkan booking #${confirmModal.booking?.booking_code}?`"
      confirmText="Ya, Batalkan"
      :danger="true"
      :loading="confirmModal.loading"
      @confirm="confirmCancelBooking"
      @cancel="confirmModal.show = false"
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
import ProductCard from '../components/ProductCard.vue';
import ConfirmModal from '../components/ConfirmModal.vue';

const route = useRoute();
const router = useRouter();
const auth = useAuthStore();
const toast = useToastStore();

const validTabs = ['overview', 'bookings', 'history', 'favorites', 'profile', 'settings'];
const activeTab = ref(validTabs.includes(route.query.tab) ? route.query.tab : 'overview');
const historySubTab = ref('bookings');

const bookings = ref([]);
const favorites = ref([]);
const payments = ref([]);
const myReviews = ref([]);
const loadingBookings = ref(true);
const loadingFavorites = ref(true);
const selectedStatus = ref('all');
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

const confirmModal = reactive({
  show: false,
  booking: null,
  loading: false
});

const sidebarItems = computed(() => [
  { key: 'overview', label: 'Dashboard Penyewa' },
  { to: '/explore', label: 'Jelajahi Produk' },
  { key: 'bookings', label: 'Penyewaan Saya', count: stats.value.active + stats.value.pending },
  { key: 'history', label: 'Riwayat Booking', count: bookings.value.length },
  { key: 'favorites', label: 'Wishlist', count: favorites.value.length },
  { to: '/notifications', label: 'Notifikasi' },
  { key: 'profile', label: 'Profil Saya' },
  { key: 'settings', label: 'Pengaturan Akun' }
]);

const activeStatusFilters = [
  { key: 'all', label: 'Semua' },
  { key: 'pending', label: 'Menunggu Persetujuan' },
  { key: 'awaiting_payment', label: 'Menunggu Pembayaran' },
  { key: 'paid', label: 'Sudah Dibayar' },
  { key: 'ongoing', label: 'Berjalan' },
  { key: 'completed', label: 'Selesai' }
];

const stats = computed(() => ({
  total: bookings.value.length,
  pending: bookings.value.filter(b => b.status === 'pending').length,
  active: bookings.value.filter(b => ['approved', 'awaiting_payment', 'paid', 'ongoing', 'return_requested'].includes(b.status)).length,
  completed: bookings.value.filter(b => b.status === 'completed').length
}));

const displayedBookings = computed(() => {
  const base = activeTab.value === 'bookings'
    ? bookings.value.filter(b => !['completed', 'rejected', 'cancelled'].includes(b.status))
    : bookings.value;
  if (selectedStatus.value === 'all') return base;
  return bookings.value.filter(b => b.status === selectedStatus.value);
});

watch(() => route.query.tab, (tab) => {
  if (tab && validTabs.includes(tab)) activeTab.value = tab;
  else if (!tab) activeTab.value = 'overview';
});

function switchTab(key) {
  activeTab.value = key;
  router.replace({ path: '/dashboard/renter', query: key === 'overview' ? {} : { tab: key } });
}

function formatRupiah(val) {
  return Number(val || 0).toLocaleString('id-ID');
}

function formatDate(dateStr) {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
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

function returnStatusLabel(st) {
  if (st === 'completed') return 'Sudah Dikembalikan';
  if (st === 'return_requested') return 'Menunggu Konfirmasi Pemilik';
  if (st === 'ongoing') return 'Sedang Dipakai';
  if (st === 'disputed') return 'Dalam Sengketa';
  if (st === 'cancelled' || st === 'rejected') return 'Dibatalkan / Ditolak';
  return 'Belum Dimulai';
}

function askCancelBooking(booking) {
  confirmModal.booking = booking;
  confirmModal.show = true;
}

async function confirmCancelBooking() {
  if (!confirmModal.booking) return;
  confirmModal.loading = true;
  try {
    await api.bookings.updateStatus(confirmModal.booking.id, { status: 'cancelled' });
    toast.success(`Booking #${confirmModal.booking.booking_code} berhasil dibatalkan.`);
    confirmModal.show = false;
    await loadData();
  } catch (e) {
    toast.error(e.message || 'Gagal membatalkan booking.');
  } finally {
    confirmModal.loading = false;
  }
}

async function saveProfile() {
  savingProfile.value = true;
  try {
    const res = await api.users.updateProfile(profileForm);
    auth.user = res.user;
    localStorage.setItem('sharena_user', JSON.stringify(res.user));
    toast.success('Profil Anda berhasil diperbarui.');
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

async function loadData() {
  try {
    const [bRes, fRes, pRes, rRes] = await Promise.all([
      api.bookings.getAll({ role: 'renter' }),
      api.favorites.getAll(),
      api.payments.getHistory(),
      api.reviews.getMy()
    ]);
    bookings.value = bRes.data || [];
    favorites.value = fRes.favorites || [];
    payments.value = pRes.payments || [];
    myReviews.value = rRes.reviews || [];
  } catch (e) {
    console.error('Failed to load renter data', e);
  } finally {
    loadingBookings.value = false;
    loadingFavorites.value = false;
  }
}

onMounted(() => {
  loadData();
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

.welcome-title {
  font-size: clamp(1.5rem, 2.5vw, 2rem);
  font-weight: 800;
  margin: 6px 0 4px;
}

.welcome-desc {
  font-size: 0.9rem;
  color: var(--muted);
}

.stats-strip {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  border-bottom: 1px solid var(--line);
  margin-bottom: 32px;
}

.stat-cell {
  padding: 22px 16px;
  border-right: 1px solid var(--line);
}

.stat-cell:first-child { padding-left: 0; }
.stat-cell:last-child { border-right: none; }

.stat-lbl {
  font-size: 0.7rem;
  color: var(--muted);
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.stat-val {
  font-size: 1.75rem;
  font-weight: 800;
  font-family: var(--font-heading);
  margin-top: 4px;
}

.section-top-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 16px;
}

.section-heading {
  font-size: 1.25rem;
  font-weight: 800;
}

.mb-4 { margin-bottom: 18px; }

.filter-chips, .sub-tabs {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.sub-tabs {
  margin-bottom: 22px;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--line);
}

.chip-btn, .sub-tab-btn {
  padding: 6px 14px;
  border-radius: 2px;
  background: var(--alabaster);
  border: 1px solid var(--line);
  font-size: 0.78rem;
  font-weight: 600;
  color: var(--charcoal);
  cursor: pointer;
}

.chip-btn.active, .sub-tab-btn.active {
  background: var(--ink);
  color: var(--white);
  border-color: var(--ink);
}

.bookings-list { display: flex; flex-direction: column; }

.booking-item-row {
  display: flex;
  align-items: center;
  padding: 20px 10px;
  gap: 18px;
  border-bottom: 1px solid var(--line);
  transition: background-color 0.2s;
}

.booking-item-row:hover { background: var(--alabaster); }

.booking-item-img {
  width: 78px;
  height: 78px;
  border-radius: var(--radius-sm);
  object-fit: cover;
}

.booking-item-body { flex: 1; min-width: 0; }

.booking-item-top {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 4px;
}

.booking-code { font-size: 0.76rem; font-weight: 700; color: var(--muted); }

.booking-product-title a { font-size: 1.04rem; font-weight: 700; color: var(--ink); }

.booking-dates {
  font-size: 0.8rem;
  color: var(--muted);
  margin-top: 6px;
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.booking-item-price-side {
  text-align: right;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 8px;
}

.total-lbl { font-size: 0.7rem; color: var(--muted); display: block; }
.total-val { font-size: 1.12rem; font-weight: 800; font-family: var(--font-heading); }

.booking-actions-row { display: flex; gap: 8px; }
.text-danger { color: var(--danger); }

.sim-notice {
  padding: 14px 16px;
  margin-bottom: 16px;
  background: var(--alabaster);
  border-left: 3px solid var(--ink);
  font-size: 0.85rem;
}

.table-wrap { overflow-x: auto; }
.data-table { width: 100%; border-collapse: collapse; font-size: 0.86rem; }
.data-table th, .data-table td { padding: 14px; border-bottom: 1px solid var(--line); text-align: left; }
.data-table th { background: var(--alabaster); font-size: 0.72rem; text-transform: uppercase; color: var(--muted); }
.link-primary { font-weight: 700; text-decoration: underline; }
.sub-xs { font-size: 0.74rem; color: var(--muted); }

.favorites-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(230px, 1fr));
  gap: 28px 20px;
}

.reviews-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 16px;
}

.review-card-item { padding: 20px; }
.rev-top { display: flex; justify-content: space-between; gap: 8px; margin-bottom: 6px; }
.rev-prod { font-weight: 700; }
.rev-meta { font-size: 0.76rem; color: var(--muted); margin-bottom: 8px; }
.rev-comment { font-size: 0.88rem; color: var(--charcoal); }

.form-panel { padding: 28px; max-width: 560px; }

.empty-state {
  padding: 48px 20px;
  text-align: center;
  border-bottom: 1px solid var(--line);
}
.empty-state p { color: var(--muted); margin: 8px 0 16px; }

@media (max-width: 900px) {
  .stats-strip { grid-template-columns: repeat(2, 1fr); }
  .stat-cell:nth-child(2) { border-right: none; }
  .stat-cell { border-bottom: 1px solid var(--line); padding: 16px 12px; }
}

@media (max-width: 640px) {
  .booking-item-row { flex-direction: column; align-items: flex-start; }
  .booking-item-price-side { align-items: flex-start; text-align: left; }
}
</style>
