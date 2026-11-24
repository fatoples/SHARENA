<template>
  <div class="explore-page container">
    <!-- Breadcrumbs & Header -->
    <div class="explore-header">
      <div class="breadcrumb">
        <router-link to="/">Beranda</router-link> &gt; <span>Jelajahi Barang</span>
      </div>
      <h1 class="page-title">Jelajahi Barang Rental</h1>
      <p class="page-subtitle">Temukan ribuan barang berkualitas siap sewa dari pemilik terverifikasi di sekitarmu.</p>
    </div>

    <!-- Main Layout: Sidebar Filters + Products Grid -->
    <div class="explore-layout">
      <!-- SIDEBAR FILTER -->
      <aside class="filter-sidebar card">
        <div class="filter-header">
          <h3 class="filter-title">Filter Pencarian</h3>
          <button class="reset-btn" @click="resetFilters">Reset</button>
        </div>

        <!-- Category Filter -->
        <div class="filter-group">
          <label class="filter-label">Kategori</label>
          <select v-model="filters.category" class="form-select" @change="applyFilters">
            <option value="">Semua Kategori</option>
            <option v-for="cat in categories" :key="cat.id" :value="cat.slug">
              {{ cat.name }} ({{ cat.product_count }})
            </option>
          </select>
        </div>

        <!-- Social Price Filter Toggle -->
        <div class="filter-group">
          <label class="checkbox-container">
            <input type="checkbox" v-model="filters.social_price" @change="applyFilters" />
            <span class="checkbox-label">🌱 Hanya Tarif Sosial</span>
          </label>
        </div>

        <!-- Location Filter -->
        <div class="filter-group">
          <label class="filter-label">Lokasi / Kota</label>
          <input
            v-model="filters.location"
            type="text"
            placeholder="Contoh: Jakarta, Bandung..."
            class="form-input"
            @keyup.enter="applyFilters"
            @blur="applyFilters"
          />
        </div>

        <!-- Price Range Filter -->
        <div class="filter-group">
          <label class="filter-label">Harga Sewa / Hari (Rp)</label>
          <div class="price-inputs">
            <input
              v-model="filters.min_price"
              type="number"
              placeholder="Min"
              class="form-input"
              @change="applyFilters"
            />
            <span class="price-sep">-</span>
            <input
              v-model="filters.max_price"
              type="number"
              placeholder="Maks"
              class="form-input"
              @change="applyFilters"
            />
          </div>
        </div>

        <!-- Rating Filter -->
        <div class="filter-group">
          <label class="filter-label">Rating Minimal</label>
          <select v-model="filters.min_rating" class="form-select" @change="applyFilters">
            <option value="">Semua Rating</option>
            <option value="4.5">★ 4.5 ke atas</option>
            <option value="4.0">★ 4.0 ke atas</option>
            <option value="3.0">★ 3.0 ke atas</option>
          </select>
        </div>

        <button class="btn btn-primary w-full" @click="applyFilters">Terapkan Filter</button>
      </aside>

      <!-- MAIN CONTENT -->
      <main class="explore-main">
        <!-- Top Controls: Search Bar & Sort -->
        <div class="top-controls card">
          <div class="search-bar">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2">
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
            <button class="btn btn-sm btn-primary" @click="applyFilters">Cari</button>
          </div>

          <div class="sort-bar">
            <span class="sort-label">Urutkan:</span>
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
          <span class="tags-label">Filter aktif:</span>
          <span v-if="filters.category" class="tag-pill">
            Kategori: {{ filters.category }}
            <button @click="filters.category = ''; applyFilters()">✕</button>
          </span>
          <span v-if="filters.search" class="tag-pill">
            Cari: "{{ filters.search }}"
            <button @click="filters.search = ''; applyFilters()">✕</button>
          </span>
          <span v-if="filters.location" class="tag-pill">
            Lokasi: {{ filters.location }}
            <button @click="filters.location = ''; applyFilters()">✕</button>
          </span>
          <span v-if="filters.social_price" class="tag-pill">
            Tarif Sosial
            <button @click="filters.social_price = false; applyFilters()">✕</button>
          </span>
          <span v-if="filters.min_price || filters.max_price" class="tag-pill">
            Harga: {{ filters.min_price || '0' }} - {{ filters.max_price || 'Max' }}
            <button @click="filters.min_price = ''; filters.max_price = ''; applyFilters()">✕</button>
          </span>
        </div>

        <!-- Result count -->
        <div class="result-count">
          Menampilkan <strong>{{ products.length }}</strong> dari <strong>{{ pagination.total }}</strong> barang
        </div>

        <!-- Products Loading Skeletons -->
        <div v-if="loading" class="products-grid">
          <div v-for="i in 6" :key="i" class="card skeleton" style="height: 380px;"></div>
        </div>

        <!-- Empty State -->
        <div v-else-if="products.length === 0" class="empty-state card">
          <div class="empty-icon">🔍</div>
          <h3>Tidak Ada Barang yang Cocok</h3>
          <p>Coba gunakan kata kunci pencarian yang berbeda atau reset filter Anda.</p>
          <button class="btn btn-outline" @click="resetFilters">Reset Seluruh Filter</button>
        </div>

        <!-- Products Grid -->
        <div v-else class="products-grid">
          <ProductCard
            v-for="product in products"
            :key="product.id"
            :product="product"
          />
        </div>

        <!-- Pagination -->
        <div v-if="pagination.total_pages > 1" class="pagination-container">
          <button
            class="btn btn-outline btn-sm"
            :disabled="pagination.page <= 1"
            @click="goToPage(pagination.page - 1)"
          >
            &laquo; Sebelumnya
          </button>

          <span class="page-indicator">
            Halaman {{ pagination.page }} dari {{ pagination.total_pages }}
          </span>

          <button
            class="btn btn-outline btn-sm"
            :disabled="pagination.page >= pagination.total_pages"
            @click="goToPage(pagination.page + 1)"
          >
            Berikutnya &raquo;
          </button>
        </div>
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
  limit: 12,
  total_pages: 1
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
      limit: 12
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
    if (newQuery.category !== undefined && newQuery.category !== filters.category) {
      filters.category = newQuery.category || '';
      fetchProducts();
    }
    if (newQuery.q !== undefined && newQuery.q !== filters.search) {
      filters.search = newQuery.q || '';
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
  padding-top: 30px;
  padding-bottom: 60px;
}

.explore-header {
  margin-bottom: 24px;
}

.breadcrumb {
  font-size: 0.85rem;
  color: var(--text-muted);
  margin-bottom: 8px;
}

.breadcrumb a {
  color: var(--primary);
}

.page-title {
  font-size: 2rem;
  font-weight: 800;
  margin-bottom: 4px;
}

.page-subtitle {
  color: var(--text-muted);
  font-size: 0.95rem;
}

.explore-layout {
  display: grid;
  grid-template-columns: 280px 1fr;
  gap: 28px;
  align-items: start;
}

/* SIDEBAR */
.filter-sidebar {
  padding: 24px 20px;
  position: sticky;
  top: 92px;
}

.filter-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--border);
}

.filter-title {
  font-size: 1.05rem;
  font-weight: 700;
}

.reset-btn {
  background: none;
  border: none;
  color: var(--primary);
  font-size: 0.82rem;
  font-weight: 600;
  cursor: pointer;
}

.filter-group {
  margin-bottom: 20px;
}

.filter-label {
  display: block;
  font-size: 0.85rem;
  font-weight: 600;
  margin-bottom: 8px;
  color: var(--text-main);
}

.checkbox-container {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
}

.checkbox-label {
  font-size: 0.88rem;
  font-weight: 600;
  color: #065f46;
}

.price-inputs {
  display: flex;
  align-items: center;
  gap: 8px;
}

.price-sep {
  color: var(--text-muted);
}

/* TOP CONTROLS */
.top-controls {
  padding: 12px 18px;
  margin-bottom: 18px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
}

.search-bar {
  display: flex;
  align-items: center;
  gap: 10px;
  flex: 1;
  min-width: 260px;
  color: var(--text-muted);
}

.search-input-field {
  border: none;
  outline: none;
  font-size: 0.95rem;
  width: 100%;
}

.sort-bar {
  display: flex;
  align-items: center;
  gap: 8px;
}

.sort-label {
  font-size: 0.85rem;
  color: var(--text-muted);
  white-space: nowrap;
}

.sort-select {
  padding: 6px 12px;
  font-size: 0.85rem;
  width: auto;
}

/* ACTIVE TAGS */
.active-tags {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  margin-bottom: 16px;
  font-size: 0.85rem;
}

.tags-label {
  color: var(--text-muted);
}

.tag-pill {
  background: var(--accent);
  color: var(--secondary);
  padding: 4px 10px;
  border-radius: 9999px;
  font-size: 0.78rem;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.tag-pill button {
  background: none;
  border: none;
  cursor: pointer;
  color: var(--secondary);
  font-weight: bold;
}

.result-count {
  font-size: 0.88rem;
  color: var(--text-muted);
  margin-bottom: 18px;
}

/* PRODUCTS GRID */
.products-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  gap: 22px;
  margin-bottom: 36px;
}

/* EMPTY STATE */
.empty-state {
  text-align: center;
  padding: 60px 20px;
}

.empty-icon {
  font-size: 3rem;
  margin-bottom: 12px;
}

.empty-state h3 {
  font-size: 1.3rem;
  margin-bottom: 8px;
}

.empty-state p {
  color: var(--text-muted);
  margin-bottom: 20px;
  max-width: 400px;
  margin-left: auto;
  margin-right: auto;
}

/* PAGINATION */
.pagination-container {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
  margin-top: 20px;
}

.page-indicator {
  font-size: 0.9rem;
  color: var(--text-muted);
  font-weight: 500;
}

@media (max-width: 900px) {
  .explore-layout {
    grid-template-columns: 1fr;
  }
  .filter-sidebar {
    position: static;
  }
}
</style>
