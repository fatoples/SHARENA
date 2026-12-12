<template>
  <RoleSidebarLayout
    panelTitle="Dashboard Admin"
    roleBadge="ADMIN"
    :userName="auth.user?.full_name"
    :userEmail="auth.user?.email"
    :items="sidebarItems"
    :activeKey="activeTab"
    @select="switchTab"
    @logout="handleLogout"
  >
    <header class="admin-header">
      <div>
        <span class="eyebrow">Panel Administrator</span>
        <h1 class="admin-title">Pusat Kendali Sistem SHARENA</h1>
        <p class="admin-sub">Pengawasan penuh pengguna, moderasi barang & ulasan, kategori, booking, sengketa, analitik, dan audit log.</p>
      </div>
    </header>

    <!-- OPEN ARCHITECTURAL METRICS STRIP -->
    <div class="metrics-strip">
      <div class="metric-cell">
        <div class="metric-lbl">Total Pengguna ({{ stats.users?.total_owners || 0 }} Owner · {{ stats.users?.total_renters || 0 }} Renter)</div>
        <div class="metric-val">{{ stats.users?.total_users || 0 }}</div>
      </div>

      <div class="metric-cell">
        <div class="metric-lbl">Total Barang ({{ stats.products?.active_products || 0 }} Aktif)</div>
        <div class="metric-val">{{ stats.products?.total_products || 0 }}</div>
      </div>

      <div class="metric-cell">
        <div class="metric-lbl">Total Nilai Transaksi ({{ stats.bookings?.total_bookings || 0 }} Booking)</div>
        <div class="metric-val">Rp {{ formatRupiah(stats.bookings?.total_gmv || 0) }}</div>
      </div>

      <div class="metric-cell">
        <div class="metric-lbl">Pengaduan Sengketa ({{ stats.disputes?.active_disputes || 0 }} Aktif)</div>
        <div class="metric-val">{{ stats.disputes?.total_disputes || 0 }}</div>
      </div>
    </div>

    <!-- OVERVIEW / DASHBOARD ADMIN -->
    <div v-if="activeTab === 'overview'" class="tab-content">
      <div class="overview-grid">
        <div class="card panel-box">
          <div class="panel-head">
            <h3>Ringkasan Aktivitas Terbaru</h3>
            <button type="button" class="link-btn" @click="switchTab('logs')">Lihat Semua Log &rarr;</button>
          </div>
          <div class="table-responsive">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Waktu</th>
                  <th>Aksi</th>
                  <th>Deskripsi</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="log in recentLogs.slice(0, 6)" :key="log.id">
                  <td>{{ formatDate(log.created_at) }}</td>
                  <td><span class="badge">{{ log.action }}</span></td>
                  <td>{{ log.description }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>

    <!-- MANAJEMEN PENGGUNA -->
    <div v-if="activeTab === 'users'" class="tab-content card">
      <div class="table-header-controls">
        <h3 class="table-title">Manajemen Pengguna Platform</h3>
        <input
          v-model="userSearch"
          type="text"
          placeholder="Cari nama atau email..."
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
              <th>Peran</th>
              <th>Verifikasi</th>
              <th>Status Akun</th>
              <th>Statistik</th>
              <th style="text-align: right;">Aksi Admin</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="u in usersList" :key="u.id">
              <td>
                <div class="user-cell">
                  <img :src="u.profile_photo || '/images/avatars/renter-default.png'" class="table-avatar" alt="Avatar" />
                  <div>
                    <strong>{{ u.full_name }}</strong>
                    <div class="text-muted-xs">ID #{{ u.id }}</div>
                  </div>
                </div>
              </td>
              <td>
                <div>{{ u.email }}</div>
                <div class="text-muted-xs">{{ u.phone || '-' }}</div>
              </td>
              <td><span class="badge">{{ u.role }}</span></td>
              <td>
                <span :class="['badge', u.verification_status === 'verified' ? 'badge-verified' : 'badge-pending']">
                  {{ u.verification_status === 'verified' ? '✓ Terverifikasi' : 'Belum Diverifikasi' }}
                </span>
              </td>
              <td>
                <span :class="['badge', u.is_active !== false ? 'badge-ongoing' : 'badge-rejected']">
                  {{ u.is_active !== false ? 'Aktif' : 'Nonaktif' }}
                </span>
              </td>
              <td>
                <div class="text-muted-xs">{{ u.product_count || 0 }} Barang · {{ u.rental_count || 0 }} Rental</div>
              </td>
              <td style="text-align: right;">
                <div class="action-btn-wrap">
                  <button class="btn btn-sm btn-outline" @click="toggleUserVerification(u)">
                    {{ u.verification_status === 'verified' ? 'Batalkan Verif' : 'Verifikasi' }}
                  </button>
                  <button
                    v-if="u.id !== auth.user?.id"
                    :class="['btn btn-sm', u.is_active !== false ? 'btn-danger' : 'btn-primary']"
                    @click="askToggleUserActive(u)"
                  >
                    {{ u.is_active !== false ? 'Nonaktifkan' : 'Aktifkan' }}
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- MODERASI PRODUK + ULASAN -->
    <div v-if="activeTab === 'products'" class="tab-content">
      <div class="card mb-24">
        <div class="table-header-controls">
          <h3 class="table-title">Moderasi Produk Platform</h3>
        </div>
        <div class="table-responsive">
          <table class="data-table">
            <thead>
              <tr>
                <th>Barang</th>
                <th>Pemilik</th>
                <th>Kategori</th>
                <th>Harga Sewa</th>
                <th>Status</th>
                <th style="text-align: right;">Moderasi</th>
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
                <td>
                  <span :class="['badge', p.status === 'active' ? 'badge-ongoing' : 'badge-rejected']">
                    {{ p.status }}
                  </span>
                </td>
                <td style="text-align: right;">
                  <button class="btn btn-sm btn-outline" @click="toggleProductModeration(p)">
                    {{ p.status === 'active' ? 'Nonaktifkan' : 'Aktifkan' }}
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Moderasi Ulasan -->
      <div class="card">
        <div class="table-header-controls">
          <h3 class="table-title">Moderasi Ulasan Pengguna ({{ reviewsList.length }})</h3>
        </div>
        <div v-if="reviewsList.length === 0" class="empty-state" style="padding: 36px;">
          <p>Belum ada ulasan terdaftar.</p>
        </div>
        <div v-else class="table-responsive">
          <table class="data-table">
            <thead>
              <tr>
                <th>Kode</th>
                <th>Barang</th>
                <th>Pengulas</th>
                <th>Rating</th>
                <th>Komentar</th>
                <th style="text-align: right;">Aksi</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="r in reviewsList" :key="r.id">
                <td><strong>#{{ r.booking_code }}</strong></td>
                <td>{{ r.product_name }}</td>
                <td>{{ r.reviewer_name }}</td>
                <td>★ {{ r.rating }}/5</td>
                <td>{{ r.comment || '-' }}</td>
                <td style="text-align: right;">
                  <button class="btn btn-sm btn-danger" @click="askDeleteReview(r)">Hapus</button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- MANAJEMEN BOOKING -->
    <div v-if="activeTab === 'bookings'" class="tab-content card">
      <div class="table-header-controls">
        <h3 class="table-title">Manajemen Booking Platform</h3>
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
              <th>Total</th>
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
              <td><strong>Rp {{ formatRupiah(b.total_amount) }}</strong></td>
              <td><span :class="['badge', `badge-${b.status.replace('_', '-')}`]">{{ b.status }}</span></td>
              <td style="text-align: right;">
                <router-link :to="`/booking/${b.id}`" class="btn btn-sm btn-outline">Buka</router-link>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- MANAJEMEN SENGKETA -->
    <div v-if="activeTab === 'disputes'" class="tab-content">
      <div v-if="disputes.length === 0" class="empty-state card">
        <h3>Tidak Ada Sengketa Aktif</h3>
        <p>Seluruh transaksi berjalan lancar tanpa pengaduan.</p>
      </div>

      <div v-else class="disputes-list">
        <div v-for="d in disputes" :key="d.id" class="dispute-card card">
          <div class="dispute-header">
            <div>
              <span class="booking-code">Sengketa #{{ d.id }} · Booking #{{ d.booking_code }}</span>
              <h3 class="dispute-product">{{ d.product_name }}</h3>
            </div>
            <span :class="['badge', d.status === 'resolved' ? 'badge-completed' : 'badge-disputed']">
              {{ d.status }}
            </span>
          </div>

          <div class="dispute-parties">
            <span>Pelapor: <strong>{{ d.reporter_name }}</strong></span>
            <span>·</span>
            <span>Penyewa: {{ d.renter_name }}</span>
            <span>·</span>
            <span>Pemilik: {{ d.owner_name }}</span>
          </div>

          <div class="dispute-desc-box">
            <strong>Deskripsi Kendala:</strong>
            <p>{{ d.description }}</p>
          </div>

          <div v-if="d.evidence_url" class="dispute-evidence">
            <a :href="d.evidence_url" target="_blank" rel="noopener">
              <img :src="d.evidence_url" class="evidence-thumb" alt="Evidence" />
            </a>
          </div>

          <div v-if="d.admin_notes" class="admin-decision-box">
            <strong>Keputusan Admin:</strong> {{ d.admin_notes }}
          </div>

          <div v-if="d.status !== 'resolved'" class="dispute-actions">
            <input
              v-model="resolutionNotes[d.id]"
              type="text"
              placeholder="Tuliskan catatan putusan penengah..."
              class="form-input flex-1"
            />
            <button class="btn btn-primary btn-sm" @click="resolveDisputeAction(d, 'resolved')">
              ✓ Selesaikan
            </button>
            <button class="btn btn-danger btn-sm" @click="resolveDisputeAction(d, 'rejected')">
              ✕ Tolak
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- KATEGORI PRODUK -->
    <div v-if="activeTab === 'categories'" class="tab-content card">
      <div class="table-header-controls">
        <h3 class="table-title">Manajemen Kategori Produk</h3>
      </div>

      <form @submit.prevent="handleSaveCategory" class="category-form-bar">
        <input v-model="categoryForm.name" type="text" class="form-input" placeholder="Nama kategori baru..." required />
        <input v-model="categoryForm.description" type="text" class="form-input" placeholder="Deskripsi singkat kategori..." />
        <button type="submit" class="btn btn-primary btn-sm">
          {{ categoryForm.id ? 'Simpan Perubahan' : '+ Tambah Kategori' }}
        </button>
        <button v-if="categoryForm.id" type="button" class="btn btn-outline btn-sm" @click="resetCategoryForm">
          Batal
        </button>
      </form>

      <div class="table-responsive">
        <table class="data-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Nama Kategori</th>
              <th>Slug</th>
              <th>Deskripsi</th>
              <th>Total Barang</th>
              <th style="text-align: right;">Aksi</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="c in categoriesList" :key="c.id">
              <td>#{{ c.id }}</td>
              <td><strong>{{ c.name }}</strong></td>
              <td><code>{{ c.slug }}</code></td>
              <td>{{ c.description || '-' }}</td>
              <td>{{ c.product_count || 0 }} barang</td>
              <td style="text-align: right;">
                <div class="action-btn-wrap">
                  <button class="btn btn-sm btn-outline" @click="editCategory(c)">Edit</button>
                  <button class="btn btn-sm btn-danger" @click="askDeleteCategory(c)">Hapus</button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- LAPORAN & ANALITIK -->
    <div v-if="activeTab === 'analytics'" class="tab-content">
      <h2 class="section-heading mb-24">Laporan & Analitik Platform</h2>
      <div class="analytics-grid">
        <div class="card panel-box">
          <span class="eyebrow">Volume Transaksi (Simulasi)</span>
          <div class="big-num">Rp {{ formatRupiah(stats.bookings?.total_gmv || 0) }}</div>
          <p class="muted-text">Total nilai transaksi sewa + deposit yang diproses pada sistem.</p>
        </div>

        <div class="card panel-box">
          <span class="eyebrow">Nilai Sewa Murni</span>
          <div class="big-num">Rp {{ formatRupiah(stats.bookings?.total_rental_value || 0) }}</div>
          <p class="muted-text">Total pendapatan sewa bersih (di luar deposit jaminan).</p>
        </div>

        <div class="card panel-box">
          <span class="eyebrow">Estimasi Penghematan Penyewa</span>
          <div class="big-num">Rp {{ formatRupiah(impactData?.estimated_renter_savings || 0) }}</div>
          <p class="muted-text">Estimasi penghematan dibandingkan pembelian unit baru.</p>
        </div>

        <div class="card panel-box">
          <span class="eyebrow">Produk Tarif Sosial</span>
          <div class="big-num">{{ stats.products?.social_products || 0 }} Unit</div>
          <p class="muted-text">Barang aktif yang berpartisipasi dalam subsidi tarif sosial.</p>
        </div>
      </div>

      <div class="card panel-box">
        <h3 class="mb-16">Distribusi Status Transaksi</h3>
        <div class="status-breakdown">
          <div v-for="(count, st) in bookingStatusCounts" :key="st" class="breakdown-row">
            <span class="badge">{{ st }}</span>
            <strong>{{ count }} transaksi</strong>
          </div>
        </div>
      </div>
    </div>

    <!-- ADMIN LOGS -->
    <div v-if="activeTab === 'logs'" class="tab-content card">
      <div class="table-header-controls">
        <h3 class="table-title">Audit Trail & Log Aktivitas Administrator</h3>
      </div>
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
            <tr v-for="log in fullLogs" :key="log.id">
              <td>{{ formatDate(log.created_at) }}</td>
              <td><strong>{{ log.admin_name }}</strong></td>
              <td><span class="badge">{{ log.action }}</span></td>
              <td>{{ log.description }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- PENGATURAN PLATFORM -->
    <div v-if="activeTab === 'settings'" class="tab-content">
      <h2 class="section-heading mb-24">Pengaturan Platform & Akun Administrator</h2>
      <div class="analytics-grid">
        <div class="card panel-box">
          <h3 class="mb-16">Konfigurasi Mode Platform</h3>
          <div class="spec-list">
            <div class="spec-row"><span>Mode Pembayaran</span><strong>Simulasi Akademik (Virtual)</strong></div>
            <div class="spec-row"><span>Basis Data</span><strong>PostgreSQL (ACID Transactions)</strong></div>
            <div class="spec-row"><span>Autentikasi</span><strong>JWT Bearer + bcryptjs</strong></div>
            <div class="spec-row"><span>Bahasa & Mata Uang</span><strong>Bahasa Indonesia (IDR)</strong></div>
          </div>
        </div>

        <form @submit.prevent="saveAdminPassword" class="card panel-box">
          <h3 class="mb-16">Ubah Password Administrator</h3>
          <div class="form-group">
            <label class="form-label">Password Saat Ini</label>
            <input v-model="passwordForm.current_password" type="password" class="form-input" required />
          </div>
          <div class="form-group">
            <label class="form-label">Password Baru (Min. 8 Karakter)</label>
            <input v-model="passwordForm.new_password" type="password" minlength="8" class="form-input" required />
          </div>
          <button type="submit" class="btn btn-primary btn-sm" :disabled="savingPassword">
            {{ savingPassword ? 'Memperbarui...' : 'Perbarui Password' }}
          </button>
        </form>
      </div>
    </div>

    <ConfirmModal
      :show="confirmModal.show"
      :title="confirmModal.title"
      :message="confirmModal.message"
      :confirmText="confirmModal.confirmText"
      :danger="confirmModal.danger"
      :loading="confirmModal.loading"
      @confirm="executeConfirmModal"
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
import ConfirmModal from '../components/ConfirmModal.vue';

const route = useRoute();
const router = useRouter();
const auth = useAuthStore();
const toast = useToastStore();

const validTabs = ['overview', 'users', 'products', 'bookings', 'disputes', 'categories', 'analytics', 'logs', 'settings'];
const activeTab = ref(validTabs.includes(route.query.tab) ? route.query.tab : 'overview');

const userSearch = ref('');
const stats = ref({});
const recentLogs = ref([]);
const fullLogs = ref([]);
const impactData = ref(null);
const usersList = ref([]);
const productsList = ref([]);
const categoriesList = ref([]);
const bookingsList = ref([]);
const reviewsList = ref([]);
const disputes = ref([]);
const resolutionNotes = reactive({});
const savingPassword = ref(false);

const categoryForm = reactive({ id: null, name: '', description: '' });
const passwordForm = reactive({ current_password: '', new_password: '' });

const confirmModal = reactive({
  show: false,
  title: '',
  message: '',
  confirmText: 'Ya, Lanjutkan',
  danger: true,
  loading: false,
  action: null
});

const sidebarItems = computed(() => [
  { key: 'overview', label: 'Dashboard Admin' },
  { key: 'users', label: 'Manajemen Pengguna', count: usersList.value.length },
  { key: 'products', label: 'Moderasi Produk', count: productsList.value.length },
  { key: 'bookings', label: 'Manajemen Booking', count: bookingsList.value.length },
  { key: 'disputes', label: 'Manajemen Sengketa', count: disputes.value.filter(d => d.status !== 'resolved').length },
  { key: 'categories', label: 'Kategori Produk', count: categoriesList.value.length },
  { key: 'analytics', label: 'Laporan & Analitik' },
  { key: 'logs', label: 'Admin Logs', count: fullLogs.value.length },
  { key: 'settings', label: 'Pengaturan Platform' }
]);

const bookingStatusCounts = computed(() => {
  const counts = {};
  for (const b of bookingsList.value) {
    counts[b.status] = (counts[b.status] || 0) + 1;
  }
  return counts;
});

watch(() => route.query.tab, (tab) => {
  if (tab && validTabs.includes(tab)) activeTab.value = tab;
  else if (!tab) activeTab.value = 'overview';
});

function switchTab(key) {
  activeTab.value = key;
  router.replace({ path: '/admin', query: key === 'overview' ? {} : { tab: key } });
}

function formatRupiah(val) {
  return Number(val || 0).toLocaleString('id-ID');
}

function formatDate(dateStr) {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
}

async function loadDashboardData() {
  const [dashRes, logsRes, impRes] = await Promise.all([
    api.admin.getDashboard(),
    api.admin.getLogs(),
    api.impact.getStats()
  ]);
  stats.value = dashRes.stats || {};
  recentLogs.value = dashRes.recent_logs || [];
  fullLogs.value = logsRes.logs || [];
  impactData.value = impRes.data || null;
}

async function loadUsers() {
  const res = await api.admin.getUsers({ search: userSearch.value });
  usersList.value = res.data || [];
}

async function loadProducts() {
  const res = await api.admin.getProducts();
  productsList.value = res.data || [];
}

async function loadBookings() {
  const res = await api.admin.getBookings();
  bookingsList.value = res.data || [];
}

async function loadDisputes() {
  const res = await api.admin.getDisputes();
  disputes.value = res.disputes || [];
}

async function loadCategories() {
  const res = await api.admin.getCategories();
  categoriesList.value = res.categories || [];
}

async function loadReviews() {
  const res = await api.admin.getReviews();
  reviewsList.value = res.reviews || [];
}

async function toggleUserVerification(user) {
  const newStatus = user.verification_status === 'verified' ? 'unverified' : 'verified';
  try {
    await api.admin.updateUserStatus(user.id, { verification_status: newStatus });
    user.verification_status = newStatus;
    toast.success(`Verifikasi '${user.full_name}' diubah menjadi '${newStatus}'.`);
    await loadDashboardData();
  } catch (e) {
    toast.error(e.message || 'Gagal mengubah verifikasi.');
  }
}

function askToggleUserActive(user) {
  const nextActive = user.is_active === false;
  confirmModal.title = nextActive ? 'Aktifkan Kembali Akun?' : 'Nonaktifkan Akun Pengguna?';
  confirmModal.message = nextActive
    ? `Pengguna '${user.full_name}' akan diizinkan login kembali.`
    : `Pengguna '${user.full_name}' tidak akan bisa login selama dinonaktifkan.`;
  confirmModal.confirmText = nextActive ? 'Ya, Aktifkan' : 'Ya, Nonaktifkan';
  confirmModal.danger = !nextActive;
  confirmModal.action = async () => {
    await api.admin.updateUserStatus(user.id, { is_active: nextActive });
    user.is_active = nextActive;
    toast.success(`Akun '${user.full_name}' sekarang ${nextActive ? 'Aktif' : 'Dinonaktifkan'}.`);
    await loadDashboardData();
  };
  confirmModal.show = true;
}

async function toggleProductModeration(prod) {
  const newStatus = prod.status === 'active' ? 'inactive' : 'active';
  try {
    await api.admin.updateProductStatus(prod.id, { status: newStatus });
    prod.status = newStatus;
    toast.success(`Produk '${prod.name}' sekarang '${newStatus}'.`);
    await loadDashboardData();
  } catch (e) {
    toast.error(e.message || 'Gagal moderasi produk.');
  }
}

function editCategory(cat) {
  categoryForm.id = cat.id;
  categoryForm.name = cat.name;
  categoryForm.description = cat.description || '';
}

function resetCategoryForm() {
  categoryForm.id = null;
  categoryForm.name = '';
  categoryForm.description = '';
}

async function handleSaveCategory() {
  try {
    if (categoryForm.id) {
      await api.admin.updateCategory(categoryForm.id, { name: categoryForm.name, description: categoryForm.description });
      toast.success('Kategori diperbarui.');
    } else {
      await api.admin.createCategory({ name: categoryForm.name, description: categoryForm.description });
      toast.success('Kategori baru ditambahkan.');
    }
    resetCategoryForm();
    await loadCategories();
    await loadDashboardData();
  } catch (e) {
    toast.error(e.message || 'Gagal menyimpan kategori.');
  }
}

function askDeleteCategory(cat) {
  confirmModal.title = 'Hapus Kategori?';
  confirmModal.message = `Hapus kategori '${cat.name}'?`;
  confirmModal.confirmText = 'Hapus Kategori';
  confirmModal.danger = true;
  confirmModal.action = async () => {
    await api.admin.deleteCategory(cat.id);
    toast.success(`Kategori '${cat.name}' dihapus.`);
    await loadCategories();
    await loadDashboardData();
  };
  confirmModal.show = true;
}

function askDeleteReview(rev) {
  confirmModal.title = 'Hapus Ulasan?';
  confirmModal.message = `Hapus ulasan dari ${rev.reviewer_name} untuk '${rev.product_name}'?`;
  confirmModal.confirmText = 'Hapus Ulasan';
  confirmModal.danger = true;
  confirmModal.action = async () => {
    await api.admin.deleteReview(rev.id);
    toast.success('Ulasan dihapus.');
    await loadReviews();
    await loadDashboardData();
  };
  confirmModal.show = true;
}

async function resolveDisputeAction(dispute, status) {
  const notes = resolutionNotes[dispute.id] || `Sengketa diselesaikan oleh admin dengan status ${status}.`;
  try {
    await api.admin.resolveDispute(dispute.id, { status, admin_notes: notes, resolution: notes });
    toast.success(`Sengketa #${dispute.id} berhasil diproses.`);
    await loadDisputes();
    await loadBookings();
    await loadDashboardData();
  } catch (e) {
    toast.error(e.message || 'Gagal menyelesaikan sengketa.');
  }
}

async function saveAdminPassword() {
  savingPassword.value = true;
  try {
    await api.users.changePassword(passwordForm);
    passwordForm.current_password = '';
    passwordForm.new_password = '';
    toast.success('Password administrator berhasil diperbarui.');
  } catch (e) {
    toast.error(e.message || 'Gagal memperbarui password.');
  } finally {
    savingPassword.value = false;
  }
}

async function executeConfirmModal() {
  if (!confirmModal.action) return;
  confirmModal.loading = true;
  try {
    await confirmModal.action();
    confirmModal.show = false;
  } catch (e) {
    toast.error(e.message || 'Tindakan gagal.');
  } finally {
    confirmModal.loading = false;
  }
}

async function handleLogout() {
  await auth.logout();
  toast.info('Anda telah keluar dari Panel Administrator.');
  router.push('/');
}

onMounted(async () => {
  await Promise.all([
    loadDashboardData(),
    loadUsers(),
    loadProducts(),
    loadCategories(),
    loadBookings(),
    loadReviews(),
    loadDisputes()
  ]);
});
</script>

<style scoped>
.admin-header {
  padding-bottom: 24px;
  border-bottom: 1px solid var(--line);
}

.admin-title { font-size: clamp(1.5rem, 2.5vw, 2rem); font-weight: 800; margin: 6px 0 4px; }
.admin-sub { color: var(--muted); font-size: 0.9rem; }

.metrics-strip {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  border-bottom: 1px solid var(--line);
  margin-bottom: 32px;
}

.metric-cell { padding: 22px 16px; border-right: 1px solid var(--line); }
.metric-cell:first-child { padding-left: 0; }
.metric-cell:last-child { border-right: none; }
.metric-lbl { font-size: 0.7rem; color: var(--muted); font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase; }
.metric-val { font-size: 1.55rem; font-weight: 800; font-family: var(--font-heading); margin-top: 6px; }

.panel-box { padding: 24px; }
.panel-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; }
.link-btn { background: none; border: none; font-weight: 700; text-decoration: underline; cursor: pointer; }

.table-header-controls {
  padding: 18px 22px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 1px solid var(--line);
  gap: 16px;
  flex-wrap: wrap;
}

.table-title { font-size: 1.08rem; font-weight: 700; }
.search-mini { max-width: 280px; padding: 8px 12px; font-size: 0.84rem; }
.table-responsive { overflow-x: auto; }
.data-table { width: 100%; border-collapse: collapse; font-size: 0.86rem; }
.data-table th, .data-table td { padding: 13px 16px; border-bottom: 1px solid var(--line); text-align: left; }
.data-table th { background: var(--alabaster); color: var(--muted); font-size: 0.72rem; font-weight: 700; text-transform: uppercase; }

.user-cell, .table-prod-cell { display: flex; align-items: center; gap: 10px; }
.table-avatar { width: 34px; height: 34px; border-radius: 50%; object-fit: cover; }
.table-prod-img { width: 42px; height: 42px; border-radius: 4px; object-fit: cover; }
.text-muted-xs { font-size: 0.74rem; color: var(--muted); }
.action-btn-wrap { display: flex; gap: 6px; justify-content: flex-end; flex-wrap: wrap; }

.category-form-bar {
  display: flex;
  gap: 10px;
  padding: 16px 22px;
  background: var(--alabaster);
  border-bottom: 1px solid var(--line);
  flex-wrap: wrap;
}
.category-form-bar .form-input { flex: 1; min-width: 180px; }

.disputes-list { display: flex; flex-direction: column; gap: 18px; }
.dispute-card { padding: 24px; }
.dispute-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 8px; }
.booking-code { font-size: 0.76rem; color: var(--muted); font-weight: 700; }
.dispute-product { font-size: 1.1rem; font-weight: 700; }
.dispute-parties { font-size: 0.84rem; color: var(--muted); display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 12px; }
.dispute-desc-box { background: var(--alabaster); border-left: 3px solid var(--danger); padding: 10px 14px; font-size: 0.86rem; margin-bottom: 14px; }
.evidence-thumb { width: 100px; height: 76px; border-radius: 4px; object-fit: cover; border: 1px solid var(--line); }
.admin-decision-box { background: var(--alabaster); border: 1px solid var(--line); padding: 10px 14px; font-size: 0.84rem; margin-top: 10px; }
.dispute-actions { display: flex; gap: 10px; margin-top: 14px; padding-top: 14px; border-top: 1px solid var(--line); flex-wrap: wrap; }
.flex-1 { flex: 1; min-width: 200px; }

.analytics-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 18px; margin-bottom: 20px; }
.big-num { font-family: var(--font-heading); font-size: 1.65rem; font-weight: 800; margin: 8px 0 6px; }
.muted-text { font-size: 0.82rem; color: var(--muted); }
.status-breakdown { display: flex; gap: 16px; flex-wrap: wrap; }
.breakdown-row { display: flex; align-items: center; gap: 8px; font-size: 0.86rem; }

.spec-list { display: flex; flex-direction: column; gap: 12px; }
.spec-row { display: flex; justify-content: space-between; padding-bottom: 10px; border-bottom: 1px solid var(--line); font-size: 0.86rem; }

.mb-24 { margin-bottom: 24px; }
.mb-16 { margin-bottom: 16px; }
.section-heading { font-size: 1.25rem; font-weight: 800; }
.empty-state { padding: 48px 20px; text-align: center; }

@media (max-width: 900px) {
  .metrics-strip { grid-template-columns: repeat(2, 1fr); }
  .metric-cell:nth-child(2) { border-right: none; }
  .metric-cell { border-bottom: 1px solid var(--line); padding: 16px 12px; }
}
</style>
