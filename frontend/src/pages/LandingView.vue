<template>
  <div class="landing-page">
    <!-- EDITORIAL HERO SECTION -->
    <section class="hero-section">
      <div class="container hero-grid">
        <div class="hero-copy">
          <div class="hero-eyebrow-row">
            <span class="eyebrow">Ekonomi Berbagi — Indonesia</span>
            <span class="hero-dot">·</span>
            <span class="hero-tagline">"Share More, Own Less."</span>
          </div>

          <h1 class="hero-title">
            Barang yang Kamu Butuhkan, <span class="title-italic">Tanpa Harus Membeli.</span>
          </h1>

          <p class="hero-subtitle">
            Temukan dan sewa berbagai peralatan berkualitas dari orang-orang di sekitarmu. Hemat pengeluaran, dapatkan penghasilan tambahan dari barang menganggur, dan mulai berbagi bersama SHARENA.
          </p>

          <!-- Minimal Architectural Search Bar (No chunky card) -->
          <div class="hero-search">
            <div class="search-input-wrap">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" class="search-icon">
                <circle cx="11" cy="11" r="8"></circle>
                <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
              </svg>
              <input
                v-model="searchQuery"
                type="text"
                placeholder="Cari kamera Sony, tenda camping, proyektor..."
                class="hero-search-input"
                @keyup.enter="handleSearch"
              />
            </div>

            <select v-model="selectedCategory" class="hero-cat-select" aria-label="Pilih Kategori">
              <option value="">Semua Kategori</option>
              <option v-for="cat in categories" :key="cat.id" :value="cat.slug">
                {{ cat.name }}
              </option>
            </select>

            <button class="btn btn-primary hero-search-btn" type="button" @click="handleSearch">
              Jelajahi Sekarang
            </button>
          </div>

          <!-- Inline Editorial Metrics (No Stat Cards) -->
          <div class="hero-metrics">
            <div class="metric-unit">
              <span class="metric-val">{{ impactStats?.total_products || '20+' }}</span>
              <span class="metric-lbl">Barang Aktif</span>
            </div>
            <div class="metric-sep"></div>
            <div class="metric-unit">
              <span class="metric-val">Rp {{ formatMillions(impactStats?.estimated_renter_savings || 44000000) }} jt</span>
              <span class="metric-lbl">Est. Penghematan Penyewa</span>
            </div>
            <div class="metric-sep"></div>
            <div class="metric-unit">
              <span class="metric-val">{{ impactStats?.social_price_products || '5' }}+</span>
              <span class="metric-lbl">Koleksi Tarif Sosial</span>
            </div>
          </div>
        </div>

        <!-- 3D LAYERED STUDIO PRODUCT SHOWCASE -->
        <div
          ref="heroStageRef"
          class="hero-visual"
          @mousemove="onHeroMove"
          @mouseleave="onHeroLeave"
        >
          <div class="stage-composition" :style="heroStageStyle">
            <!-- Primary Product Plane -->
            <router-link to="/explore?category=kamera" class="stage-primary">
              <img
                src="/images/banners/hero-primary.jpg"
                alt="Kamera Mirrorless SHARENA"
                class="stage-img"
              />
              <div class="stage-caption">
                <span class="cap-cat">Kamera & Fotografi</span>
                <span class="cap-name">Sony Alpha A7 III · Rp 220.000/hari</span>
              </div>
            </router-link>

            <!-- Secondary Floating Plane -->
            <router-link to="/explore?category=outdoor-camping" class="stage-secondary">
              <img
                src="/images/banners/hero-secondary.jpg"
                alt="Peralatan Outdoor SHARENA"
                class="stage-img"
              />
              <div class="stage-mini-meta">
                <span>Outdoor & Camping</span>
                <strong>Rp 60.000/hari</strong>
              </div>
            </router-link>

            <!-- Minimal Floating Spec Tag -->
            <router-link to="/explore?social_price=true" class="stage-spec-tag">
              <span class="spec-eyebrow">Akses Berkelanjutan</span>
              <span class="spec-value">Tarif Sosial Mahasiswa</span>
            </router-link>
          </div>
        </div>
      </div>
    </section>

    <!-- EDITORIAL CATEGORY INDEX (No Boxed Cards) -->
    <section id="categories" class="categories-section">
      <div class="container">
        <div class="section-head">
          <div>
            <span class="eyebrow">01 / Katalog Terkurasi</span>
            <h2 class="section-title">Kategori Kebutuhan</h2>
          </div>
          <router-link to="/categories" class="editorial-link">
            Lihat Semua Kategori ({{ categories.length }}) &rarr;
          </router-link>
        </div>

        <div class="category-strip">
          <router-link
            v-for="(cat, idx) in categories.slice(0, 6)"
            :key="cat.id"
            :to="`/explore?category=${cat.slug}`"
            class="category-row-item"
          >
            <div class="cat-index">0{{ idx + 1 }}</div>
            <div class="cat-main">
              <h3 class="cat-name">{{ cat.name }}</h3>
              <p class="cat-desc">{{ cat.description }}</p>
            </div>
            <div class="cat-meta">
              <span class="cat-count">{{ cat.product_count || 0 }} unit</span>
              <span class="cat-arrow">&rarr;</span>
            </div>
          </router-link>
        </div>
      </div>
    </section>

    <!-- FEATURED PRODUCTS GALLERY -->
    <section class="featured-section">
      <div class="container">
        <div class="section-head">
          <div>
            <span class="eyebrow">02 / Barang Pilihan</span>
            <h2 class="section-title">Koleksi Siap Disewa</h2>
          </div>

          <div class="filter-tabs" role="tablist">
            <button
              type="button"
              :class="['tab-link', { active: activeTab === 'all' }]"
              @click="filterTab('all')"
            >
              Semua
            </button>
            <button
              type="button"
              :class="['tab-link', { active: activeTab === 'social' }]"
              @click="filterTab('social')"
            >
              Tarif Sosial
            </button>
            <button
              type="button"
              :class="['tab-link', { active: activeTab === 'kamera' }]"
              @click="filterTab('kamera')"
            >
              Kamera
            </button>
            <button
              type="button"
              :class="['tab-link', { active: activeTab === 'outdoor-camping' }]"
              @click="filterTab('outdoor-camping')"
            >
              Outdoor
            </button>
          </div>
        </div>

        <div v-if="loadingProducts" class="products-grid">
          <div v-for="i in 6" :key="i" class="skeleton" style="height: 360px;"></div>
        </div>

        <div v-else-if="featuredProducts.length === 0" class="empty-editorial">
          <p>Belum ada barang tersedia pada kategori ini.</p>
        </div>

        <div v-else class="products-grid">
          <ProductCard
            v-for="product in featuredProducts.slice(0, 6)"
            :key="product.id"
            :product="product"
          />
        </div>

        <div class="section-footer-cta">
          <router-link to="/explore" class="btn btn-outline btn-lg">
            Jelajahi Seluruh {{ totalProductsCount }} Barang &rarr;
          </router-link>
        </div>
      </div>
    </section>

    <!-- HOW IT WORKS — OPEN ARCHITECTURAL STEPS (No Boxes) -->
    <section class="how-section" id="how-it-works">
      <div class="container">
        <div class="how-layout">
          <div class="how-intro">
            <span class="eyebrow">03 / Alur Transaksi</span>
            <h2 class="section-title">Enam Langkah Sederhana</h2>
            <p class="how-lead">
              Dari pencarian jadwal hingga pengembalian deposit simulasi, seluruh proses dirancang transparan dan terdokumentasi di sistem.
            </p>
            <router-link to="/about" class="editorial-link">Pelajari Mekanisme Keamanan &rarr;</router-link>
          </div>

          <div class="steps-list">
            <div v-for="step in howSteps" :key="step.num" class="step-row">
              <div class="step-num">{{ step.num }}</div>
              <div class="step-content">
                <h3 class="step-title">{{ step.title }}</h3>
                <p class="step-desc">{{ step.desc }}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- ECONOMIC & SOCIAL IMPACT ASYMMETRICAL SPLIT -->
    <section class="impact-split-section">
      <div class="container impact-split-grid">
        <div class="impact-dark-panel">
          <span class="eyebrow eyebrow-light">04 / Dampak Ekonomi & Sosial</span>
          <h2 class="impact-dark-title">Akses Lebih Bernilai daripada Kepemilikan.</h2>
          <p class="impact-dark-desc">
            SHARENA menggerakkan sirkularitas barang antarpengguna untuk menekan pembelian konsumtif sementara dan membuka peluang penghasilan tambahan.
          </p>
          <router-link to="/impact" class="btn btn-outline-light">
            Lihat Statistik Dampak & Kalkulator &rarr;
          </router-link>
        </div>

        <div class="impact-details-col">
          <div class="impact-block">
            <span class="eyebrow">Nilai Ekonomi</span>
            <h3>Penghasilan Tambahan & Penghematan Nyata</h3>
            <ul class="editorial-list">
              <li>Membantu pemilik barang mengoptimalkan aset yang jarang digunakan menjadi penghasilan tambahan.</li>
              <li>Membantu penyewa menghemat biaya dibandingkan membeli unit baru untuk kebutuhan temporer.</li>
              <li>Membuka peluang usaha mikro lokal bagi mahasiswa dan pelaku UMKM.</li>
            </ul>
          </div>

          <div class="impact-block">
            <span class="eyebrow">Nilai Sosial & Lingkungan</span>
            <h3>Budaya Berbagi yang Berkelanjutan</h3>
            <ul class="editorial-list">
              <li>Mendorong pemanfaatan barang berulang kali untuk mengurangi limbah konsumsi.</li>
              <li>Program Tarif Sosial membuka akses peralatan edukasi dan proyek bagi mahasiswa.</li>
              <li>Membangun kepercayaan antarmasyarakat melalui verifikasi dan dokumentasi kondisi barang.</li>
            </ul>
          </div>
        </div>
      </div>
    </section>

    <!-- PUBLIC MEET OUR TEAM SECTION -->
    <TeamSection />

    <!-- CLOSING EDITORIAL CTA -->
    <section class="closing-cta-section">
      <div class="container closing-cta-inner">
        <span class="eyebrow">Mulai Bersama SHARENA</span>
        <h2 class="closing-title">Mulai Berbagi dan Ciptakan Dampak Bersama.</h2>
        <p class="closing-sub">
          Sewakan barang yang jarang kamu pakai atau temukan perlengkapan yang kamu butuhkan hari ini tanpa harus membeli.
        </p>
        <div class="closing-actions">
          <router-link to="/register" class="btn btn-primary btn-lg">Daftar Akun Gratis</router-link>
          <router-link to="/explore" class="btn btn-outline btn-lg">Jelajahi Katalog</router-link>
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
import TeamSection from '../components/TeamSection.vue';
import { useTilt3D } from '../composables/useTilt3D';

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

const {
  targetRef: heroStageRef,
  tiltStyle: heroStageStyle,
  onMouseMove: onHeroMove,
  onMouseLeave: onHeroLeave
} = useTilt3D({ maxTilt: 4, perspective: 1100, liftZ: 8, scale: 1 });

const howSteps = [
  { num: '01', title: 'Cari Barang', desc: 'Temukan barang yang kamu perlukan berdasarkan kategori, lokasi, harga sewa, dan label tarif sosial.' },
  { num: '02', title: 'Pilih Tanggal Penyewaan', desc: 'Tentukan rentang tanggal mulai dan selesai. Sistem otomatis mencegah jadwal benturan dan menghitung biaya sewa serta deposit.' },
  { num: '03', title: 'Ajukan Booking', desc: 'Kirim permintaan sewa dengan catatan untuk pemilik dan persetujuan perjanjian sewa digital SHARENA.' },
  { num: '04', title: 'Tunggu Persetujuan Pemilik', desc: 'Pemilik meninjau permintaan sewa, kemudian kamu dapat menyelesaikan pembayaran simulasi.' },
  { num: '05', title: 'Gunakan Barang', desc: 'Serah terima barang disertai foto kondisi sebelum pemakaian untuk transparansi kedua pihak.' },
  { num: '06', title: 'Kembalikan Barang', desc: 'Ajukan pengembalian disertai foto kondisi sesudah sewa, deposit diproses kembali dalam simulasi, dan berikan ulasan.' }
];

function formatMillions(val) {
  const millions = (Number(val || 0) / 1000000).toFixed(1);
  return millions.replace('.0', '');
}

async function loadData() {
  try {
    const [catRes, prodRes, impactRes] = await Promise.all([
      api.categories.getAll(),
      api.products.getAll({ limit: 12 }),
      api.impact.getStats()
    ]);

    categories.value = catRes.categories || [];
    allFeaturedProducts.value = prodRes.data || [];
    featuredProducts.value = allFeaturedProducts.value;
    totalProductsCount.value = prodRes.pagination?.total || 20;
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
  background: var(--white);
}

/* HERO SECTION */
.hero-section {
  background: linear-gradient(180deg, var(--alabaster) 0%, var(--white) 100%);
  padding: clamp(48px, 6vw, 88px) 0 clamp(64px, 7vw, 100px);
  border-bottom: 1px solid var(--line);
}

.hero-grid {
  display: grid;
  grid-template-columns: 1.1fr 0.9fr;
  gap: clamp(36px, 5vw, 72px);
  align-items: center;
}

.hero-eyebrow-row {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 20px;
  flex-wrap: wrap;
}

.hero-dot {
  color: var(--muted);
}

.hero-tagline {
  font-size: 0.78rem;
  font-weight: 600;
  color: var(--ink);
  letter-spacing: 0.04em;
}

.hero-title {
  font-size: clamp(2.3rem, 4.5vw, 3.85rem);
  font-weight: 800;
  line-height: 1.06;
  letter-spacing: -0.03em;
  color: var(--ink);
  margin-bottom: 24px;
}

.title-italic {
  font-weight: 500;
  color: var(--muted);
}

.hero-subtitle {
  font-size: clamp(0.98rem, 1.3vw, 1.1rem);
  color: var(--charcoal);
  line-height: 1.68;
  max-width: 560px;
  margin-bottom: 36px;
}

/* Integrated Borderless Hairline Search Bar */
.hero-search {
  display: flex;
  align-items: stretch;
  border-bottom: 2px solid var(--ink);
  background: var(--white);
  padding: 6px 6px 6px 14px;
  gap: 8px;
  margin-bottom: 40px;
  box-shadow: var(--shadow-sm);
}

.search-input-wrap {
  flex: 1.4;
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}

.search-icon {
  color: var(--muted);
  flex-shrink: 0;
}

.hero-search-input {
  width: 100%;
  border: none;
  outline: none;
  font-size: 0.94rem;
  color: var(--ink);
  background: transparent;
}

.hero-cat-select {
  border: none;
  border-left: 1px solid var(--line);
  padding: 0 12px;
  font-size: 0.86rem;
  font-weight: 600;
  color: var(--ink);
  background: transparent;
  outline: none;
  cursor: pointer;
}

.hero-search-btn {
  white-space: nowrap;
}

/* Inline Metrics */
.hero-metrics {
  display: flex;
  align-items: center;
  gap: 28px;
  flex-wrap: wrap;
}

.metric-unit {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.metric-val {
  font-family: var(--font-heading);
  font-size: 1.35rem;
  font-weight: 800;
  color: var(--ink);
}

.metric-lbl {
  font-size: 0.74rem;
  letter-spacing: 0.04em;
  color: var(--muted);
}

.metric-sep {
  width: 1px;
  height: 32px;
  background: var(--line);
}

/* 3D Layered Studio Product Showcase */
.hero-visual {
  position: relative;
  perspective: 1100px;
}

.stage-composition {
  position: relative;
  padding-bottom: 44px;
  padding-left: 24px;
  transform-style: preserve-3d;
  will-change: transform;
}

.stage-primary {
  display: block;
  position: relative;
  aspect-ratio: 4 / 4.3;
  overflow: hidden;
  border-radius: var(--radius-md);
  background: var(--alabaster);
  box-shadow: 0 28px 60px rgba(17, 17, 17, 0.16);
  transform: translateZ(20px);
}

.stage-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  transition: transform 0.65s cubic-bezier(0.22, 1, 0.36, 1);
}

.stage-primary:hover .stage-img {
  transform: scale(1.04);
}

.stage-caption {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  padding: 20px 22px;
  background: linear-gradient(180deg, transparent 0%, rgba(17, 17, 17, 0.84) 100%);
  color: var(--white);
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.cap-cat {
  font-size: 0.68rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: #D4D4D4;
}

.cap-name {
  font-family: var(--font-heading);
  font-size: 0.96rem;
  font-weight: 700;
}

.stage-secondary {
  position: absolute;
  left: 0;
  bottom: 0;
  width: 44%;
  aspect-ratio: 4 / 3.2;
  background: var(--white);
  padding: 6px;
  border-radius: var(--radius-sm);
  box-shadow: 0 22px 44px rgba(17, 17, 17, 0.18);
  transform: translateZ(46px);
  overflow: hidden;
  display: flex;
  flex-direction: column;
  transition: transform 0.35s cubic-bezier(0.22, 1, 0.36, 1);
}

.stage-secondary:hover {
  transform: translateZ(60px) translateY(-4px);
}

.stage-secondary .stage-img {
  height: 76%;
  border-radius: 2px;
}

.stage-mini-meta {
  padding: 8px 4px 2px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.7rem;
  color: var(--muted);
}

.stage-mini-meta strong {
  color: var(--ink);
}

.stage-spec-tag {
  position: absolute;
  top: 22px;
  right: -12px;
  background: var(--ink);
  color: var(--white);
  padding: 12px 18px;
  border-radius: var(--radius-sm);
  box-shadow: 0 18px 36px rgba(17, 17, 17, 0.22);
  transform: translateZ(54px);
  display: flex;
  flex-direction: column;
  gap: 2px;
  transition: transform 0.3s ease;
}

.stage-spec-tag:hover {
  transform: translateZ(68px) translateY(-2px);
}

.spec-eyebrow {
  font-size: 0.62rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: #A3A3A3;
}

.spec-value {
  font-family: var(--font-heading);
  font-size: 0.84rem;
  font-weight: 700;
}

/* SHARED SECTION HEADS */
.categories-section,
.featured-section,
.how-section,
.impact-split-section {
  padding: clamp(64px, 7vw, 104px) 0;
  border-bottom: 1px solid var(--line);
}

.section-head {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  gap: 20px;
  flex-wrap: wrap;
  margin-bottom: 40px;
}

.section-title {
  font-size: clamp(1.65rem, 2.8vw, 2.35rem);
  font-weight: 800;
  margin-top: 8px;
}

.editorial-link {
  font-family: var(--font-heading);
  font-size: 0.86rem;
  font-weight: 700;
  color: var(--ink);
  border-bottom: 1px solid var(--ink);
  padding-bottom: 3px;
  transition: opacity 0.2s, transform 0.2s;
  display: inline-block;
}

.editorial-link:hover {
  opacity: 0.65;
  transform: translateX(3px);
}

/* CATEGORIES EDITORIAL STRIP */
.category-strip {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  border-top: 1px solid var(--line);
  border-left: 1px solid var(--line);
}

.category-row-item {
  display: flex;
  align-items: center;
  gap: 18px;
  padding: 24px 20px;
  min-width: 0;
  max-width: 100%;
  border-right: 1px solid var(--line);
  border-bottom: 1px solid var(--line);
  transition: background-color 0.22s ease, transform 0.28s cubic-bezier(0.22, 1, 0.36, 1);
}

.category-row-item:hover {
  background-color: var(--alabaster);
  transform: perspective(700px) translate3d(0, -1px, 8px);
}

.cat-index {
  font-family: var(--font-heading);
  font-size: 0.78rem;
  font-weight: 800;
  color: var(--muted);
  letter-spacing: 0.1em;
}

.cat-main {
  flex: 1;
  min-width: 0;
}

.cat-name {
  font-size: 1.05rem;
  font-weight: 700;
  margin-bottom: 3px;
}

.cat-desc {
  font-size: 0.82rem;
  color: var(--muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.cat-meta {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-shrink: 0;
}

.cat-count {
  font-size: 0.76rem;
  font-weight: 600;
  color: var(--muted);
}

.cat-arrow {
  font-weight: 700;
  transition: transform 0.2s;
}

.category-row-item:hover .cat-arrow {
  transform: translateX(4px);
}

/* FEATURED FILTER TABS */
.filter-tabs {
  display: flex;
  gap: 24px;
  flex-wrap: wrap;
}

.tab-link {
  background: none;
  border: none;
  border-bottom: 2px solid transparent;
  padding: 6px 0;
  font-family: var(--font-heading);
  font-size: 0.88rem;
  font-weight: 600;
  color: var(--muted);
  cursor: pointer;
  transition: color 0.2s, border-color 0.2s;
}

.tab-link:hover {
  color: var(--ink);
}

.tab-link.active {
  color: var(--ink);
  border-bottom-color: var(--ink);
}

.products-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 36px 24px;
  align-items: stretch;
}

.empty-editorial {
  padding: 48px 0;
  text-align: center;
  color: var(--muted);
}

.section-footer-cta {
  margin-top: 52px;
  text-align: center;
}

/* HOW IT WORKS */
.how-layout {
  display: grid;
  grid-template-columns: 0.9fr 1.3fr;
  gap: 64px;
  align-items: start;
}

.how-intro {
  position: sticky;
  top: 100px;
}

.how-lead {
  font-size: 0.98rem;
  color: var(--muted);
  line-height: 1.65;
  margin: 16px 0 28px;
}

.steps-list {
  border-top: 1px solid var(--line);
}

.step-row {
  display: grid;
  grid-template-columns: 56px 1fr;
  gap: 20px;
  padding: 24px 0;
  border-bottom: 1px solid var(--line);
}

.step-num {
  font-family: var(--font-heading);
  font-size: 1.1rem;
  font-weight: 800;
  color: var(--ink);
}

.step-title {
  font-size: 1.08rem;
  font-weight: 700;
  margin-bottom: 6px;
}

.step-desc {
  font-size: 0.9rem;
  color: var(--muted);
  line-height: 1.6;
}

/* IMPACT ASYMMETRICAL SPLIT */
.impact-split-grid {
  display: grid;
  grid-template-columns: 1fr 1.15fr;
  gap: 48px;
  align-items: stretch;
}

.impact-dark-panel {
  background: var(--ink);
  color: var(--white);
  padding: clamp(36px, 5vw, 56px);
  border-radius: var(--radius-md);
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: flex-start;
  gap: 20px;
}

.eyebrow-light {
  color: #A3A3A3;
}

.impact-dark-title {
  color: var(--white);
  font-size: clamp(1.75rem, 2.8vw, 2.35rem);
  font-weight: 800;
  line-height: 1.15;
}

.impact-dark-desc {
  color: #D4D4D4;
  font-size: 0.96rem;
  line-height: 1.65;
}

.btn-outline-light {
  border: 1px solid rgba(255, 255, 255, 0.35);
  color: var(--white);
  background: transparent;
}

.btn-outline-light:hover {
  background: var(--white);
  color: var(--ink);
}

.impact-details-col {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 36px;
}

.impact-block {
  padding-bottom: 28px;
  border-bottom: 1px solid var(--line);
}

.impact-block:last-child {
  border-bottom: none;
  padding-bottom: 0;
}

.impact-block h3 {
  font-size: 1.2rem;
  margin: 8px 0 12px;
}

.editorial-list {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.editorial-list li {
  position: relative;
  padding-left: 16px;
  font-size: 0.9rem;
  color: var(--charcoal);
}

.editorial-list li::before {
  content: '—';
  position: absolute;
  left: 0;
  color: var(--muted);
}

/* CLOSING CTA */
.closing-cta-section {
  padding: clamp(72px, 8vw, 112px) 0 20px;
}

.closing-cta-inner {
  text-align: center;
  max-width: 720px;
}

.closing-title {
  font-size: clamp(1.9rem, 3.4vw, 2.8rem);
  font-weight: 800;
  margin: 14px 0 18px;
}

.closing-sub {
  color: var(--muted);
  font-size: 1rem;
  margin-bottom: 32px;
}

.closing-actions {
  display: flex;
  justify-content: center;
  gap: 14px;
  flex-wrap: wrap;
}

@media (max-width: 1080px) {
  .category-strip {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .products-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .hero-grid {
    grid-template-columns: 1fr;
  }
  .stage-spec-tag {
    right: 12px;
  }
  .how-layout,
  .impact-split-grid {
    grid-template-columns: 1fr;
    gap: 36px;
  }
  .how-intro {
    position: static;
  }
}

@media (max-width: 768px) {
  .hero-search {
    flex-direction: column;
    padding: 12px;
    border: 1px solid var(--ink);
  }
  .hero-cat-select {
    border-left: none;
    border-top: 1px solid var(--line);
    padding: 10px 0;
  }
  .stage-composition {
    padding-left: 0;
    padding-bottom: 0;
  }
  .stage-secondary {
    display: none;
  }
}

@media (max-width: 600px) {
  .category-strip {
    grid-template-columns: minmax(0, 1fr);
  }
  .category-row-item {
    padding: 18px 14px;
    gap: 12px;
  }
  .cat-desc {
    white-space: normal;
  }
  .products-grid {
    grid-template-columns: minmax(0, 1fr);
    gap: 28px;
  }
}
</style>
