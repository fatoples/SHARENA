<template>
  <div class="renter-wishlist">
    <p class="page-desc">Barang-barang pilihan yang Anda simpan untuk disewa di lain waktu.</p>

    <div v-if="loading" class="skeleton" style="height: 220px;"></div>
    <div v-else-if="favorites.length === 0" class="empty-block">
      <h3>Wishlist Masih Kosong</h3>
      <p>Tekan ikon hati pada katalog produk untuk menyimpannya di sini.</p>
      <router-link to="/explore" class="btn btn-primary btn-sm">Jelajahi Produk</router-link>
    </div>
    <div v-else class="wishlist-grid">
      <ProductCard v-for="fav in favorites" :key="fav.id" :product="fav" />
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted } from 'vue';
import { useFavoritesStore } from '../../stores/favorites';
import ProductCard from '../../components/ProductCard.vue';

const favStore = useFavoritesStore();
const favorites = computed(() => favStore.items);
const loading = computed(() => favStore.loading);

onMounted(() => {
  favStore.loadFavorites();
});
</script>

<style scoped>
.page-desc { color: var(--muted); font-size: 0.9rem; margin-bottom: 24px; }
.wishlist-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(230px, 1fr));
  gap: 28px 20px;
}
.empty-block { padding: 48px 0; text-align: center; }
.empty-block p { color: var(--muted); margin: 8px 0 16px; }
</style>
