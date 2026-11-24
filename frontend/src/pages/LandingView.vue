<template>
  <div class="landing-page">
    <!-- HERO SECTION -->
    <section class="hero-section">
      <div class="container hero-container">
        <div class="hero-content">
          <div class="hero-pill">
            <span class="pill-badge">Ekonomi Berbagi</span>
            <span class="pill-text">"Share More, Own Less."</span>
          </div>

          <h1 class="hero-title">
            Barang yang Kamu Butuhkan, <span class="text-highlight">Tanpa Harus Membeli.</span>
          </h1>

          <p class="hero-subtitle">
            Temukan dan sewa berbagai barang dari orang-orang di sekitarmu. Hemat pengeluaran hingga 90%, dapatkan penghasilan tambahan dari aset menganggur, dan ciptakan gaya hidup berkelanjutan bersama SHARENA.
          </p>

          <!-- SEARCH BAR -->
          <div class="search-box card">
            <div class="search-field">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="11" cy="11" r="8"></circle>
                <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
              </svg>
              <input
                v-model="searchQuery"
                type="text"
                placeholder="Cari kamera Sony, tenda camping, proyektor..."
                class="search-input"
                @keyup.enter="handleSearch"
              />
            </div>

            <div class="search-divider"></div>

            <div class="search-category">
              <select v-model="selectedCategory" class="category-select">
                <option value="">Semua Kategori</option>
                <option v-for="cat in categories" :key="cat.id" :value="cat.slug">
                  {{ cat.name }}
                </option>
              </select>
            </div>

            <button class="btn btn-primary btn-search" @click="handleSearch">
              <span>Cari Barang</span>
            </button>
          </div>

          <!-- Quick Stats Highlights -->
          <div class="hero-stats">
            <div class="stat-item">
              <div class="stat-number">{{ impactStats?.total_products || '20+' }}</div>
              <div class="stat-label">Barang Aktif</div>
            </div>
            <div class="stat-sep">•</div>
            <div class="stat-item">
              <div class="stat-number">Rp {{ formatMillions(impactStats?.estimated_renter_savings || 44000000) }}jt</div>
              <div class="stat-label">Est. Penghematan</div>
            </div>
            <div class="stat-sep">•</div>
            <div class="stat-item">
              <div class="stat-number">100%</div>
              <div class="stat-label">Terverifikasi & Aman</div>
            </div>
          </div>
        </div>

        <!-- HERO VISUAL -->
        <div class="hero-visual hide-mobile">
          <div class="visual-stack">
            <div class="floating-card card card-1">
              <img src="https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=400" alt="Sony Alpha" class="float-img" />
              <div class="float-info">
                <span class="float-title">Sony Alpha A7 III</span>
                <span class="float-price">Rp 220.000 / hari</span>
              </div>
              <span class="float-badge">⭐ 5.0</span>
            </div>

            <div class="floating-card card card-2">
              <img src="https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?w=400" alt="Tenda Camping" class="float-img" />
              <div class="float-info">
                <span class="float-title">Tenda Eiger 4P</span>
                <span class="float-price">Rp 60.000 / hari</span>
              </div>
              <span class="float-badge">Outdoor</span>
            </div>

            <div class="floating-card card card-3">
              <div class="impact-badge-content">
                <span class="impact-icon">🌱</span>
                <div>
                  <div class="impact-title">Tarif Sosial</div>
                  <div class="impact-sub">Mulai Rp 30.000 / hari</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- CATEGORIES SECTION -->
    <section class="section categories-section">
      <div class="container">
        <div class="section-header">
          <div>
            <span class="section-tag">Katalog Barang</span>
            <h2 class="section-title">Kategori Kebutuhan Anda</h2>
          </div>
          <router-link to="/explore" class="view-all-link">
            Lihat Semua ({{ categories.length }}) &rarr;
          </router-link>
        </div>

        <div class="categories-grid">
          <router-link
            v-for="cat in categories"
            :key="cat.id"
            :to="`/explore?category=${cat.slug}`"
            class="category-card card"
          >
            <div class="cat-icon-box">
              <span v-if="cat.slug === 'kamera'">📷</span>
              <span v-else-if="cat.slug === 'outdoor-camping'">🏕️</span>
              <span v-else-if="cat.slug === 'elektronik'">💻</span>
              <span v-else-if="cat.slug === 'olahraga'">🚴</span>
              <span v-else-if="cat.slug === 'rumah-tangga'">🧹</span>
              <span v-else-if="cat.slug === 'event-party'">🎉</span>
              <span v-else>💼</span>
            </div>
            <h3 class="cat-name">{{ cat.name }}</h3>
            <p class="cat-desc">{{ cat.description }}</p>
            <span class="cat-count">{{ cat.product_count || 0 }} barang tersedia</span>
          </router-link>
        </div>
      </div>
    </section>

    <!-- FEATURED PRODUCTS SECTION -->
    <section class="section featured-section">
      <div class="container">
        <div class="section-header">
          <div>
            <span class="section-tag">Pilihan Terbaik</span>
            <h2 class="section-title">Barang Populer Siap Disewa</h2>
          </div>
          <div class="filter-tabs">
            <button
              :class="['tab-btn', { active: activeTab === 'all' }]"
              @click="filterTab('all')"
            >
              Semua
            </button>
            <button
              :class="['tab-btn', { active: activeTab === 'social' }]"
              @click="filterTab('social')"
            >
              🌱 Tarif Sosial
            </button>
            <button
              :class="['tab-btn', { active: activeTab === 'kamera' }]"
              @click="filterTab('kamera')"
            >
              Kamera
            </button>
            <button
              :class="['tab-btn', { active: activeTab === 'outdoor-camping' }]"
              @click="filterTab('outdoor-camping')"
            >
              Outdoor
            </button>
          </div>
        </div>

        <!-- Product Cards Grid -->
        <div v-if="loadingProducts" class="products-grid">
          <div v-for="i in 4" :key="i" class="card skeleton" style="height: 380px;"></div>
        </div>

        <div v-else-if="featuredProducts.length === 0" class="empty-state card">
          <p>Belum ada barang untuk kategori ini.</p>
        </div>

        <div v-else class="products-grid">
          <ProductCard
            v-for="product in featuredProducts.slice(0, 8)"
            :key="product.id"
            :product="product"
          />
        </div>

        <div class="center-cta">
          <router-link to="/explore" class="btn btn-outline btn-lg">
            Jelajahi Seluruh {{ totalProductsCount }} Barang &rarr;
          </router-link>
        </div>
      </div>
    </section>

    <!-- HOW IT WORKS SECTION -->
    <section class="section how-it-works-section" id="how-it-works">
      <div class="container">
        <div class="section-header-center">
          <span class="section-tag">Sederhana & Transparan</span>
          <h2 class="section-title">Cara Kerja SHARENA</h2>
          <p class="section-desc">Mulai menyewa atau menyewakan dalam 6 langkah mudah dengan perlindungan deposit dan perjanjian digital.</p>
        </div>

        <div class="steps-grid">
          <div class="step-card card">
            <div class="step-num">01</div>
            <div class="step-icon">🔍</div>
            <h3 class="step-title">Cari Barang</h3>
            <p class="step-desc">Temukan barang yang kamu perlukan di sekitarmu dengan filter kategori, harga, dan tarif sosial mahasiswa.</p>
          </div>

          <div class="step-card card">
            <div class="step-num">02</div>
            <div class="step-icon">📅</div>
            <h3 class="step-title">Pilih Tanggal</h3>
            <p class="step-desc">Tentukan durasi sewa. Sistem otomatis mencegah jadwal tabrakan dan menghitung biaya serta deposit jaminan.</p>
          </div>

          <div class="step-card card">
            <div class="step-num">03</div>
            <div class="step-icon">📝</div>
            <h3 class="step-title">Ajukan Booking</h3>
            <p class="step-desc">Kirim permintaan sewa beserta catatan dan setujui perjanjian sewa digital SHARENA.</p>
          </div>

          <div class="step-card card">
            <div class="step-num">04</div>
            <div class="step-icon">🤝</div>
            <h3 class="step-title">Persetujuan Pemilik</h3>
            <p class="step-desc">Pemilik memeriksa permintaan dan menyetujuinya. Kamu dapat melanjutkan ke pembayaran simulasi.</p>
          </div>

          <div class="step-card card">
            <div class="step-num">05</div>
            <div class="step-icon">✨</div>
            <h3 class="step-title">Gunakan Barang</h3>
            <p class="step-desc">Serah terima dilakukan dengan foto kondisi barang sebelum dipakai untuk menjaga transparansi kedua pihak.</p>
          </div>

          <div class="step-card card">
            <div class="step-num">06</div>
            <div class="step-icon">🔄</div>
            <h3 class="step-title">Kembalikan & Selesai</h3>
            <p class="step-desc">Kembalikan barang, deposit jaminan otomatis dikembalikan simulasi, dan berikan ulasan bintang 5!</p>
          </div>
        </div>
      </div>
    </section>

    <!-- IMPACT SECTION: ECONOMIC & SOCIAL -->
    <section class="section impact-section">
      <div class="container">
        <div class="impact-banner card">
          <div class="impact-content">
            <span class="impact-pill">Dampak Nyata</span>
            <h2 class="impact-title">Bukan Sekadar Sewa Menyewa, Ini Gerakan Berbagi Berkelanjutan.</h2>
            <p class="impact-desc">
              SHARENA menggerakkan sirkularitas barang untuk mengurangi pemborosan dan membuka peluang finansial bagi siapa saja.
            </p>

            <div class="impact-two-cols">
              <div class="impact-col">
                <div class="impact-col-icon">💰</div>
                <h4 class="impact-col-title">Nilai Ekonomi</h4>
                <ul class="impact-col-list">
                  <li>Pemilik memperoleh passive income dari barang yang jarang dipakai.</li>
                  <li>Penyewa menghemat hingga 90% dibanding membeli baru untuk kebutuhan sesaat.</li>
                  <li>Membuka peluang usaha mikro bagi pegiat kreatif dan komunitas.</li>
                </ul>
              </div>

              <div class="impact-col">
                <div class="impact-col-icon">🌿</div>
                <h4 class="impact-col-title">Nilai Sosial & Lingkungan</h4>
                <ul class="impact-col-list">
                  <li>Mengurangi limbah konsumsi dan jejak karbon manufaktur barang baru.</li>
                  <li>Subsidi Tarif Sosial membuka akses teknologi bagi mahasiswa & pelajar.</li>
                  <li>Membangun ikatan kepercayaan dan gotong royong antaranggota masyarakat.</li>
                </ul>
              </div>
            </div>

            <div class="impact-cta-row">
              <router-link to="/impact" class="btn btn-primary">
                Pelajari Detail Dampak & Statistik &rarr;
              </router-link>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- CALL TO ACTION BANNER -->
    <section class="section cta-section">
      <div class="container">
        <div class="cta-box">
          <div class="cta-inner">
            <h2 class="cta-headline">Mulai Berbagi dan Ciptakan Dampak Bersama SHARENA.</h2>
            <p class="cta-sub">
              Punya kamera, tenda, atau proyektor yang hanya dipakai sesekali? Daftarkan barangmu hari ini dan dapatkan penghasilan tambahan, atau temukan barang impianmu untuk proyek esok hari.
            </p>
            <div class="cta-buttons">
              <router-link to="/register" class="btn btn-primary btn-lg">Daftar Akun Gratis</router-link>
              <router-link to="/explore" class="btn btn-outline btn-lg cta-btn-white">Jelajahi Katalog</router-link>
            </div>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { api } from '../services/api';
import ProductCard from '../components/ProductCard.vue';

const router = useRouter();

const searchQuery = ref('');
const selectedCategory = ref('');
const categories = ref([]);
const featuredProducts = ref([]);
const allFeaturedProducts = ref([]);
const loadingProducts = ref(true);
const totalProductsCount = ref(0);
const activeTab = ref('all');
const impactStats = ref(null);

function formatMillions(val) {
  const millions = (Number(val || 0) / 1000000).toFixed(1);
  return millions.replace('.0', '');
}

async function loadData() {
  try {
    // Categories
    const catRes = await api.categories.getAll();
    categories.value = catRes.categories || [];

    // Products
    const prodRes = await api.products.getAll({ limit: 12 });
    allFeaturedProducts.value = prodRes.data || [];
    featuredProducts.value = allFeaturedProducts.value;
    totalProductsCount.value = prodRes.pagination?.total || 20;

    // Impact
    const impactRes = await api.impact.getStats();
    impactStats.value = impactRes.data || null;
  } catch (error) {
    console.error('Failed to load landing data', error);
  } finally {
    loadingProducts.value = false;
  }
}

function handleSearch() {
  const query = {};
  if (searchQuery.value) query.q = searchQuery.value;
  if (selectedCategory.value) query.category = selectedCategory.value;
  router.push({ path: '/explore', query });
}

function filterTab(tab) {
  activeTab.value = tab;
  if (tab === 'all') {
    featuredProducts.value = allFeaturedProducts.value;
  } else if (tab === 'social') {
    featuredProducts.value = allFeaturedProducts.value.filter(p => p.social_price);
  } else {
    featuredProducts.value = allFeaturedProducts.value.filter(p => p.category_slug === tab);
  }
}

onMounted(() => {
  loadData();
});
</script>

<style scoped>
.landing-page {
  padding-bottom: 40px;
}

/* HERO */
.hero-section {
  padding: 50px 0 70px;
  background: radial-gradient(circle at top right, rgba(230, 245, 238, 0.7) 0%, rgba(248, 250, 248, 1) 60%);
}

.hero-container {
  display: grid;
  grid-template-columns: 1.15fr 0.85fr;
  gap: 50px;
  align-items: center;
}

.hero-pill {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  background: #ffffff;
  border: 1px solid var(--border);
  padding: 6px 14px;
  border-radius: 9999px;
  box-shadow: var(--shadow-sm);
  margin-bottom: 20px;
}

.pill-badge {
  background: var(--accent);
  color: var(--secondary);
  font-size: 0.75rem;
  font-weight: 700;
  padding: 2px 8px;
  border-radius: 9999px;
}

.pill-text {
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--text-muted);
}

.hero-title {
  font-size: 2.85rem;
  font-weight: 800;
  color: var(--text-main);
  letter-spacing: -1px;
  margin-bottom: 18px;
  line-height: 1.18;
}

.text-highlight {
  color: var(--primary);
  display: inline-block;
}

.hero-subtitle {
  font-size: 1.1rem;
  color: #4A5568;
  line-height: 1.6;
  margin-bottom: 32px;
  max-width: 580px;
}

/* SEARCH BOX */
.search-box {
  display: flex;
  align-items: center;
  background: #ffffff;
  padding: 8px 10px;
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-lg);
  border: 1px solid rgba(21, 150, 107, 0.2);
  margin-bottom: 30px;
}

.search-field {
  display: flex;
  align-items: center;
  gap: 10px;
  flex: 1;
  padding-left: 10px;
  color: var(--text-muted);
}

.search-input {
  border: none;
  outline: none;
  font-size: 0.95rem;
  color: var(--text-main);
  width: 100%;
}

.search-divider {
  width: 1px;
  height: 32px;
  background-color: var(--border);
  margin: 0 12px;
}

.search-category {
  padding-right: 10px;
}

.category-select {
  border: none;
  outline: none;
  font-size: 0.88rem;
  color: var(--text-main);
  background: transparent;
  font-weight: 500;
  cursor: pointer;
}

.btn-search {
  padding: 12px 24px;
}

.hero-stats {
  display: flex;
  align-items: center;
  gap: 16px;
  font-size: 0.85rem;
}

.stat-item {
  display: flex;
  flex-direction: column;
}

.stat-number {
  font-family: var(--font-heading);
  font-size: 1.25rem;
  font-weight: 800;
  color: var(--secondary);
}

.stat-label {
  color: var(--text-muted);
  font-size: 0.75rem;
}

.stat-sep {
  color: #cbd5e1;
}

/* HERO VISUAL STACK */
.hero-visual {
  position: relative;
  height: 420px;
}

.visual-stack {
  position: relative;
  width: 100%;
  height: 100%;
}

.floating-card {
  position: absolute;
  background: #ffffff;
  padding: 12px;
  box-shadow: var(--shadow-xl);
  display: flex;
  align-items: center;
  gap: 12px;
  transition: transform 0.3s;
}

.floating-card:hover {
  transform: translateY(-4px);
}

.float-img {
  width: 68px;
  height: 68px;
  border-radius: 10px;
  object-fit: cover;
}

.float-info {
  display: flex;
  flex-direction: column;
}

.float-title {
  font-weight: 700;
  font-size: 0.92rem;
  color: var(--text-main);
}

.float-price {
  font-size: 0.82rem;
  color: var(--primary);
  font-weight: 600;
}

.float-badge {
  margin-left: auto;
  font-size: 0.75rem;
  font-weight: 700;
  padding: 4px 8px;
  background: #fef3c7;
  color: #92400e;
  border-radius: 9999px;
}

.card-1 {
  top: 30px;
  left: 20px;
  width: 320px;
  z-index: 2;
}

.card-2 {
  bottom: 50px;
  right: 10px;
  width: 300px;
  z-index: 1;
}

.card-3 {
  top: 190px;
  left: 100px;
  z-index: 3;
  padding: 14px 20px;
}

.impact-badge-content {
  display: flex;
  align-items: center;
  gap: 12px;
}

.impact-icon {
  font-size: 1.8rem;
}

.impact-title {
  font-weight: 700;
  font-size: 0.92rem;
  color: var(--secondary);
}

.impact-sub {
  font-size: 0.78rem;
  color: var(--text-muted);
}

/* SECTIONS COMMON */
.section {
  padding: 60px 0;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  margin-bottom: 32px;
  flex-wrap: wrap;
  gap: 16px;
}

.section-header-center {
  text-align: center;
  max-width: 640px;
  margin: 0 auto 48px;
}

.section-tag {
  color: var(--primary);
  font-size: 0.82rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  display: block;
  margin-bottom: 4px;
}

.section-title {
  font-size: 1.9rem;
  font-weight: 800;
  color: var(--text-main);
  letter-spacing: -0.5px;
}

.section-desc {
  font-size: 0.98rem;
  color: var(--text-muted);
  margin-top: 8px;
  line-height: 1.5;
}

.view-all-link {
  color: var(--primary);
  font-weight: 600;
  font-size: 0.92rem;
}

/* CATEGORIES GRID */
.categories-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
  gap: 18px;
}

.category-card {
  padding: 20px 16px;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  text-decoration: none;
  cursor: pointer;
}

.category-card:hover {
  transform: translateY(-4px);
  border-color: var(--primary);
}

.cat-icon-box {
  width: 54px;
  height: 54px;
  border-radius: 14px;
  background-color: var(--accent);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.6rem;
  margin-bottom: 12px;
}

.cat-name {
  font-size: 0.92rem;
  font-weight: 700;
  color: var(--text-main);
  margin-bottom: 4px;
}

.cat-desc {
  font-size: 0.72rem;
  color: var(--text-muted);
  line-height: 1.3;
  margin-bottom: 8px;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.cat-count {
  font-size: 0.72rem;
  color: var(--primary);
  font-weight: 600;
  margin-top: auto;
}

/* FILTER TABS */
.filter-tabs {
  display: flex;
  gap: 8px;
}

.tab-btn {
  padding: 8px 16px;
  border-radius: 9999px;
  background: #ffffff;
  border: 1px solid var(--border);
  font-size: 0.85rem;
  font-weight: 600;
  cursor: pointer;
  color: var(--text-main);
  transition: all 0.2s;
}

.tab-btn:hover {
  background: #f1f5f3;
}

.tab-btn.active {
  background: var(--primary);
  color: #ffffff;
  border-color: var(--primary);
}

/* PRODUCTS GRID */
.products-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: 24px;
  margin-bottom: 40px;
}

.center-cta {
  text-align: center;
}

/* HOW IT WORKS */
.how-it-works-section {
  background-color: #ffffff;
  border-top: 1px solid var(--border);
  border-bottom: 1px solid var(--border);
}

.steps-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
  gap: 24px;
}

.step-card {
  padding: 28px 24px;
  position: relative;
  background: #fcfdfc;
}

.step-num {
  position: absolute;
  top: 16px;
  right: 20px;
  font-family: var(--font-heading);
  font-size: 1.8rem;
  font-weight: 800;
  color: #e2e8e5;
}

.step-icon {
  font-size: 2rem;
  margin-bottom: 14px;
}

.step-title {
  font-size: 1.1rem;
  font-weight: 700;
  margin-bottom: 8px;
}

.step-desc {
  font-size: 0.88rem;
  color: var(--text-muted);
  line-height: 1.5;
}

/* IMPACT BANNER */
.impact-banner {
  background: linear-gradient(135deg, #105C46 0%, #0D3E30 100%);
  color: #ffffff;
  padding: 48px 40px;
  border-radius: var(--radius-xl);
  border: none;
}

.impact-pill {
  background: rgba(230, 245, 238, 0.2);
  color: #A7F3D0;
  padding: 4px 12px;
  border-radius: 9999px;
  font-size: 0.75rem;
  font-weight: 700;
  text-transform: uppercase;
}

.impact-title {
  color: #ffffff;
  font-size: 2rem;
  font-weight: 800;
  margin: 16px 0;
  max-width: 720px;
  line-height: 1.25;
}

.impact-desc {
  font-size: 1rem;
  color: #D1FAE5;
  margin-bottom: 32px;
  max-width: 680px;
}

.impact-two-cols {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 32px;
  margin-bottom: 32px;
}

.impact-col {
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: var(--radius-lg);
  padding: 24px;
}

.impact-col-icon {
  font-size: 1.8rem;
  margin-bottom: 8px;
}

.impact-col-title {
  color: #ffffff;
  font-size: 1.15rem;
  font-weight: 700;
  margin-bottom: 12px;
}

.impact-col-list {
  padding-left: 20px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  font-size: 0.88rem;
  color: #E2E8F0;
}

/* CTA BOX */
.cta-box {
  background: var(--surface);
  border: 2px solid var(--accent);
  border-radius: var(--radius-xl);
  padding: 60px 40px;
  text-align: center;
  box-shadow: var(--shadow-lg);
}

.cta-inner {
  max-width: 640px;
  margin: 0 auto;
}

.cta-headline {
  font-size: 2.1rem;
  font-weight: 800;
  color: var(--secondary);
  margin-bottom: 16px;
  line-height: 1.2;
}

.cta-sub {
  font-size: 1rem;
  color: var(--text-muted);
  line-height: 1.6;
  margin-bottom: 28px;
}

.cta-buttons {
  display: flex;
  justify-content: center;
  gap: 16px;
  flex-wrap: wrap;
}

.cta-btn-white {
  background: #ffffff;
}

/* RESPONSIVE */
@media (max-width: 992px) {
  .hero-container {
    grid-template-columns: 1fr;
  }
  .hero-title {
    font-size: 2.3rem;
  }
  .impact-two-cols {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 640px) {
  .search-box {
    flex-direction: column;
    align-items: stretch;
    gap: 10px;
  }
  .search-divider {
    display: none;
  }
  .btn-search {
    width: 100%;
  }
  .hero-title {
    font-size: 1.9rem;
  }
  .cta-headline {
    font-size: 1.6rem;
  }
}
</style>
