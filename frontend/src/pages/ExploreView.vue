<template>
  <div class="explore-page container">
    <!-- Minimal Editorial Header -->
    <header class="explore-header">
      <div class="breadcrumb">
        <router-link to="/">Beranda</router-link>
        <span>/</span>
        <span>Jelajahi Barang</span>
      </div>
      <div class="header-row">
        <div>
          <h1 class="page-title">Katalog Barang Rental</h1>
          <p class="page-subtitle">Temukan peralatan terkurasi dari pemilik terverifikasi di sekitarmu.</p>
        </div>

        <!-- Mobile Filter Drawer Toggle -->
        <button
          type="button"
          class="btn btn-outline btn-sm mobile-filter-toggle"
          @click="mobileFiltersOpen = !mobileFiltersOpen"
        >
          {{ mobileFiltersOpen ? 'Tutup Filter ✕' : 'Filter Pencarian ☰' }}
        </button>
      </div>
    </header>

    <!-- Main Layout: Lightweight Sidebar Filters + Studio Product Grid -->
    <div class="explore-layout">
      <!-- LIGHTWEIGHT EDITORIAL SIDEBAR (No chunky box) -->
      <aside :class="['filter-sidebar', { open: mobileFiltersOpen }]">
        <div class="filter-head">
          <span class="eyebrow">Filter</span>
          <button type="button" class="reset-btn" @click="resetFilters">Reset Semua</button>
        </div>

        <div class="filter-group">
          <label class="filter-label">Kategori</label>
          <select v-model="filters.category" class="form-select" @change="applyFilters">
            <option value="">Semua Kategori</option>
            <option v-for="cat in categories" :key="cat.id" :value="cat.slug">
              {{ cat.name }} ({{ cat.product_count }})
            </option>
          </select>
        </div>

        <div class="filter-group">
          <label class="checkbox-container">
            <input type="checkbox" v-model="filters.social_price" @change="applyFilters" />
            <span class="checkbox-label">Hanya Tarif Sosial</span>
          </label>
        </div>

        <div class="filter-group">
          <label class="filter-label">Lokasi / Kota</label>
          <input
            v-model="filters.location"
            type="text"
            placeholder="Jakarta, Bandung..."
            class="form-input"
            @keyup.enter="applyFilters"
            @blur="applyFilters"
          />
        </div>

        <div class="filter-group">
          <label class="filter-label">Harga / Hari (Rp)</label>
          <div class="price-inputs">
            <input
              v-model="filters.min_price"
              type="number"
              placeholder="Min"
              class="form-input"
              @change="applyFilters"
            />
            <span class="price-sep">–</span>
            <input
              v-model="filters.max_price"
              type="number"
              placeholder="Maks"
              class="form-input"
              @change="applyFilters"
            />
          </div>
        </div>

        <div class="filter-group">
          <label class="filter-label">Rating Minimal</label>
          <select v-model="filters.min_rating" class="form-select" @change="applyFilters">
            <option value="">Semua Rating</option>
            <option value="4.5">★ 4.5 ke atas</option>
            <option value="4.0">★ 4.0 ke atas</option>
            <option value="3.0">★ 3.0 ke atas</option>
          </select>
        </div>

        <button type="button" class="btn btn-primary w-full" @click="applyFilters">
          Terapkan Filter
        </button>
      </aside>

      <!-- MAIN CATALOG COLUMN -->
      <main class="explore-main">
        <!-- Hairline Top Search & Sort Bar -->
        <div class="top-controls">
          <div class="search-bar">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8">
              <circle cx="11" cy="11" r="8"></circle>
              <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
            <input
              v-model="filters.search"
              type="text"
              placeholder="Cari nama barang atau merek..."
              class="search-input-field"
              @keyup.enter="applyFilters"
            />
            <button type="button" class="btn btn-sm btn-primary" @click="applyFilters">Cari</button>
          </div>

          <div class="sort-bar">
            <span class="sort-label">Urutkan</span>
            <select v-model="filters.sort" class="form-select sort-select" @change="applyFilters">
              <option value="newest">Paling Baru</option>
              <option value="price_asc">Harga Terendah</option>
              <option value="price_desc">Harga Tertinggi</option>
              <option value="rating_desc">Rating Tertinggi</option>
            </select>
          </div>
        </div>

        <!-- Active Filter Tags -->
        <div class="active-tags" v-if="hasActiveFilters">
          <span v-if="filters.category" class="tag-pill">
            Kategori: {{ filters.category }}
            <button type="button" @click="filters.category = ''; applyFilters()">✕</button>
          </span>
          <span v-if="filters.search" class="tag-pill">
            Cari: "{{ filters.search }}"
            <button type="button" @click="filters.search = ''; applyFilters()">✕</button>
          </span>
          <span v-if="filters.location" class="tag-pill">
            Lokasi: {{ filters.location }}
            <button type="button" @click="filters.location = ''; applyFilters()">✕</button>
          </span>
          <span v-if="filters.social_price" class="tag-pill">
            Tarif Sosial
            <button type="button" @click="filters.social_price = false; applyFilters()">✕</button>
          </span>
          <span v-if="filters.min_price || filters.max_price" class="tag-pill">
            Harga: {{ filters.min_price || '0' }} – {{ filters.max_price || 'Maks' }}
            <button type="button" @click="filters.min_price = ''; filters.max_price = ''; applyFilters()">✕</button>
          </span>
        </div>

        <div class="result-count">
          Menampilkan <strong>{{ products.length }}</strong> dari <strong>{{ pagination.total }}</strong> barang
        </div>

        <div v-if="loading" class="products-grid">
          <div v-for="i in 9" :key="i" class="skeleton" style="height: 360px;"></div>
        </div>

        <div v-else-if="products.length === 0" class="empty-editorial">
          <h3>Tidak Ada Barang yang Cocok</h3>
          <p>Coba kata kunci pencarian lain atau reset filter Anda.</p>
          <button type="button" class="btn btn-outline" @click="resetFilters">Reset Seluruh Filter</button>
        </div>

        <div v-else class="products-grid">
          <ProductCard
            v-for="product in products"
            :key="product.id"
            :product="product"
          />
        </div>

        <!-- Pagination -->
        <nav v-if="pagination.total_pages > 1" class="pagination-container" aria-label="Navigasi Halaman Katalog">
          <button
            type="button"
            class="btn btn-outline btn-sm"
            :disabled="pagination.page <= 1"
            @click="goToPage(pagination.page - 1)"
          >
            &laquo; Sebelumnya
          </button>

          <div class="page-numbers">
            <button
              v-for="pNum in visiblePages"
              :key="pNum"
              type="button"
              :class="['page-num-btn', { active: pNum === pagination.page }]"
              :aria-current="pNum === pagination.page ? 'page' : undefined"
              @click="goToPage(pNum)"
            >
              {{ pNum }}
            </button>
          </div>

          <button
            type="button"
            class="btn btn-outline btn-sm"
            :disabled="pagination.page >= pagination.total_pages"
            @click="goToPage(pagination.page + 1)"
          >
            Berikutnya &raquo;
          </button>
        </nav>
      </main>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { api } from '../services/api';
import ProductCard from '../components/ProductCard.vue';

const route = useRoute();
const router = useRouter();

const categories = ref([]);
const products = ref([]);
const loading = ref(true);
const mobileFiltersOpen = ref(false);

const filters = reactive({
  search: route.query.q || '',
  category: route.query.category || '',
  location: route.query.location || '',
  social_price: route.query.social_price === 'true',
  min_price: route.query.min_price || '',
  max_price: route.query.max_price || '',
  min_rating: route.query.min_rating || '',
  sort: route.query.sort || 'newest',
  page: parseInt(route.query.page, 10) || 1
});

const pagination = reactive({
  total: 0,
  page: 1,
  limit: 9,
  total_pages: 1
});

const visiblePages = computed(() => {
  const total = Math.max(1, pagination.total_pages || 1);
  return Array.from({ length: total }, (_, idx) => idx + 1);
});

const hasActiveFilters = computed(() => {
  return (
    !!filters.search ||
    !!filters.category ||
    !!filters.location ||
    filters.social_price ||
    !!filters.min_price ||
    !!filters.max_price ||
    !!filters.min_rating
  );
});

async function loadCategories() {
  try {
    const res = await api.categories.getAll();
    categories.value = res.categories || [];
  } catch (e) {
    console.error('Failed to load categories', e);
  }
}

async function fetchProducts() {
  loading.value = true;
  try {
    const params = {
      search: filters.search,
      category: filters.category,
      location: filters.location,
      social_price: filters.social_price ? 'true' : '',
      min_price: filters.min_price,
      max_price: filters.max_price,
      min_rating: filters.min_rating,
      sort: filters.sort,
      page: filters.page,
      limit: 9
    };

    const res = await api.products.getAll(params);
    products.value = res.data || [];
    if (res.pagination) {
      pagination.total = res.pagination.total;
      pagination.page = res.pagination.page;
      pagination.total_pages = res.pagination.total_pages;
    }
  } catch (e) {
    console.error('Failed to fetch products', e);
  } finally {
    loading.value = false;
  }
}

function applyFilters() {
  filters.page = 1;
  mobileFiltersOpen.value = false;
  updateRoute();
  fetchProducts();
}

function resetFilters() {
  filters.search = '';
  filters.category = '';
  filters.location = '';
  filters.social_price = false;
  filters.min_price = '';
  filters.max_price = '';
  filters.min_rating = '';
  filters.sort = 'newest';
  filters.page = 1;
  mobileFiltersOpen.value = false;
  updateRoute();
  fetchProducts();
}

function goToPage(page) {
  filters.page = page;
  updateRoute();
  fetchProducts();
  window.scrollTo({ top: 100, behavior: 'smooth' });
}

function updateRoute() {
  const query = {};
  if (filters.search) query.q = filters.search;
  if (filters.category) query.category = filters.category;
  if (filters.location) query.location = filters.location;
  if (filters.social_price) query.social_price = 'true';
  if (filters.min_price) query.min_price = filters.min_price;
  if (filters.max_price) query.max_price = filters.max_price;
  if (filters.min_rating) query.min_rating = filters.min_rating;
  if (filters.sort !== 'newest') query.sort = filters.sort;
  if (filters.page > 1) query.page = filters.page;

  router.replace({ path: '/explore', query });
}

watch(
  () => route.query,
  (newQuery) => {
    let changed = false;
    const nextCat = newQuery.category || '';
    const nextQ = newQuery.q || '';
    const nextSocial = newQuery.social_price === 'true';
    if (nextCat !== filters.category) {
      filters.category = nextCat;
      changed = true;
    }
    if (nextQ !== filters.search) {
      filters.search = nextQ;
      changed = true;
    }
    if (nextSocial !== filters.social_price) {
      filters.social_price = nextSocial;
      changed = true;
    }
    if (changed) {
      filters.page = 1;
      fetchProducts();
    }
  }
);

onMounted(async () => {
  await loadCategories();
  await fetchProducts();
});
</script>

<style scoped>
.explore-page {
  padding-top: 36px;
  padding-bottom: 80px;
}

.explore-header {
  padding-bottom: 28px;
  border-bottom: 1px solid var(--line);
  margin-bottom: 36px;
}

.breadcrumb {
  display: flex;
  gap: 8px;
  font-size: 0.78rem;
  color: var(--muted);
  margin-bottom: 12px;
}

.breadcrumb a {
  color: var(--ink);
  font-weight: 600;
}

.header-row {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  gap: 16px;
  flex-wrap: wrap;
}

.page-title {
  font-size: clamp(1.8rem, 3vw, 2.5rem);
  font-weight: 800;
  margin-bottom: 6px;
}

.page-subtitle {
  color: var(--muted);
  font-size: 0.96rem;
}

.mobile-filter-toggle {
  display: none;
}

.explore-layout {
  display: grid;
  grid-template-columns: 240px 1fr;
  gap: 48px;
  align-items: start;
}

/* LIGHTWEIGHT SIDEBAR (NO CARD BOX) */
.filter-sidebar {
  position: sticky;
  top: 96px;
  padding-right: 16px;
}

.filter-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-bottom: 14px;
  margin-bottom: 22px;
  border-bottom: 1px solid var(--ink);
}

.reset-btn {
  background: none;
  border: none;
  color: var(--muted);
  font-size: 0.78rem;
  font-weight: 600;
  cursor: pointer;
  text-decoration: underline;
}

.reset-btn:hover {
  color: var(--ink);
}

.filter-group {
  margin-bottom: 20px;
}

.filter-label {
  display: block;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--charcoal);
  margin-bottom: 8px;
}

.checkbox-container {
  display: flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
  padding: 10px 0;
  border-top: 1px solid var(--line);
  border-bottom: 1px solid var(--line);
}

.checkbox-label {
  font-size: 0.86rem;
  font-weight: 600;
  color: var(--ink);
}

.price-inputs {
  display: flex;
  align-items: center;
  gap: 8px;
}

.price-sep {
  color: var(--muted);
}

.w-full {
  width: 100%;
}

/* TOP CONTROLS */
.top-controls {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 20px;
  padding-bottom: 18px;
  margin-bottom: 20px;
  border-bottom: 1px solid var(--line);
  flex-wrap: wrap;
}

.search-bar {
  flex: 1;
  min-width: 240px;
  display: flex;
  align-items: center;
  gap: 10px;
}

.search-input-field {
  flex: 1;
  border: none;
  outline: none;
  font-size: 0.96rem;
  color: var(--ink);
  background: transparent;
}

.sort-bar {
  display: flex;
  align-items: center;
  gap: 10px;
}

.sort-label {
  font-size: 0.74rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--muted);
}

.sort-select {
  width: auto;
  min-width: 170px;
  padding: 8px 12px;
}

.active-tags {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  margin-bottom: 16px;
}

.tag-pill {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 4px 10px;
  background: var(--alabaster);
  border: 1px solid var(--line);
  border-radius: 2px;
  font-size: 0.78rem;
  font-weight: 600;
}

.tag-pill button {
  background: none;
  border: none;
  cursor: pointer;
  color: var(--muted);
}

.result-count {
  font-size: 0.82rem;
  color: var(--muted);
  margin-bottom: 24px;
}

.products-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 36px 24px;
  align-items: stretch;
}

.empty-editorial {
  padding: 64px 20px;
  text-align: center;
  border-top: 1px solid var(--line);
  border-bottom: 1px solid var(--line);
}

.empty-editorial h3 {
  margin-bottom: 8px;
}

.empty-editorial p {
  color: var(--muted);
  margin-bottom: 20px;
}

.pagination-container {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 12px;
  margin-top: 56px;
  padding-top: 28px;
  border-top: 1px solid var(--line);
  flex-wrap: wrap;
}

.page-numbers {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}

.page-num-btn {
  min-width: 34px;
  height: 34px;
  padding: 0 10px;
  border: 1px solid var(--line);
  background: var(--white);
  color: var(--ink);
  font-family: var(--font-heading);
  font-size: 0.82rem;
  font-weight: 600;
  border-radius: var(--radius-sm);
  cursor: pointer;
  transition: all 0.18s ease;
}

.page-num-btn:hover {
  border-color: var(--ink);
}

.page-num-btn.active {
  background: var(--ink);
  border-color: var(--ink);
  color: var(--white);
}

@media (max-width: 1120px) {
  .products-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 900px) {
  .mobile-filter-toggle {
    display: inline-flex;
  }
  .explore-layout {
    grid-template-columns: 1fr;
    gap: 24px;
  }
  .filter-sidebar {
    display: none;
    position: static;
    padding: 20px;
    background: var(--alabaster);
    border: 1px solid var(--line);
    border-radius: var(--radius-md);
  }
  .filter-sidebar.open {
    display: block;
  }
}

@media (max-width: 600px) {
  .products-grid {
    grid-template-columns: 1fr;
  }
}
</style>
