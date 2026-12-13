<template>
  <div class="categories-page container">
    <header class="categories-header">
      <div class="breadcrumb">
        <router-link to="/">Beranda</router-link>
        <span>/</span>
        <span>Semua Kategori</span>
      </div>

      <div class="header-row">
        <div>
          <span class="eyebrow">Direktori Kategori SHARENA</span>
          <h1 class="page-title">Semua Kategori Kebutuhan</h1>
          <p class="page-subtitle">
            Jelajahi seluruh kategori peralatan yang tersedia di ekosistem berbagi SHARENA untuk menemukan barang sesuai kebutuhan Anda.
          </p>
        </div>

        <router-link to="/explore" class="btn btn-primary btn-sm">
          Jelajahi Semua Barang &rarr;
        </router-link>
      </div>
    </header>

    <div v-if="loading" class="categories-grid">
      <div v-for="i in 6" :key="i" class="skeleton" style="height: 156px;"></div>
    </div>

    <div v-else-if="categories.length === 0" class="empty-editorial">
      <h3>Belum Ada Kategori</h3>
      <p>Kategori produk belum tersedia saat ini.</p>
      <router-link to="/explore" class="btn btn-outline">Kembali ke Katalog</router-link>
    </div>

    <div v-else class="categories-grid">
      <router-link
        v-for="(cat, idx) in categories"
        :key="cat.id"
        :to="`/explore?category=${cat.slug}`"
        class="category-card"
      >
        <div class="card-top">
          <span class="cat-index">{{ String(idx + 1).padStart(2, '0') }}</span>
          <span class="cat-count">{{ cat.product_count || 0 }} unit tersedia</span>
        </div>

        <h2 class="cat-name">{{ cat.name }}</h2>
        <p class="cat-desc">{{ cat.description || 'Peralatan siap sewa dari pemilik terverifikasi.' }}</p>

        <span class="cat-cta">Lihat Produk &rarr;</span>
      </router-link>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { api } from '../services/api';

const categories = ref([]);
const loading = ref(true);

onMounted(async () => {
  try {
    const res = await api.categories.getAll();
    categories.value = res.categories || [];
  } catch (error) {
    console.error('Failed to load categories', error);
  } finally {
    loading.value = false;
  }
});
</script>

<style scoped>
.categories-page {
  padding-top: 36px;
  padding-bottom: 84px;
}

.categories-header {
  padding-bottom: 28px;
  border-bottom: 1px solid var(--line);
  margin-bottom: 40px;
}

.breadcrumb {
  display: flex;
  gap: 8px;
  font-size: 0.78rem;
  color: var(--muted);
  margin-bottom: 14px;
}

.breadcrumb a {
  color: var(--ink);
  font-weight: 600;
}

.header-row {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  gap: 20px;
  flex-wrap: wrap;
}

.page-title {
  font-size: clamp(1.85rem, 3vw, 2.55rem);
  font-weight: 800;
  margin-top: 6px;
  margin-bottom: 8px;
}

.page-subtitle {
  color: var(--muted);
  font-size: 0.96rem;
  max-width: 620px;
}

.categories-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  border-top: 1px solid var(--line);
  border-left: 1px solid var(--line);
}

.category-card {
  padding: 28px 26px;
  border-right: 1px solid var(--line);
  border-bottom: 1px solid var(--line);
  background: var(--white);
  display: flex;
  flex-direction: column;
  gap: 10px;
  transition: background-color 0.22s ease;
}

.category-card:hover {
  background: var(--alabaster);
}

.card-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
}

.cat-index {
  font-family: var(--font-heading);
  font-size: 0.78rem;
  font-weight: 800;
  color: var(--muted);
  letter-spacing: 0.1em;
}

.cat-count {
  font-size: 0.76rem;
  font-weight: 600;
  color: var(--muted);
}

.cat-name {
  font-size: 1.2rem;
  font-weight: 700;
  color: var(--ink);
  margin-top: 4px;
}

.cat-desc {
  font-size: 0.88rem;
  color: var(--muted);
  line-height: 1.55;
  flex: 1;
}

.cat-cta {
  margin-top: 10px;
  font-family: var(--font-heading);
  font-size: 0.82rem;
  font-weight: 700;
  color: var(--ink);
}

.empty-editorial {
  padding: 64px 20px;
  text-align: center;
  border-top: 1px solid var(--line);
  border-bottom: 1px solid var(--line);
}

@media (max-width: 1024px) {
  .categories-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 600px) {
  .categories-grid {
    grid-template-columns: 1fr;
  }
}
</style>
