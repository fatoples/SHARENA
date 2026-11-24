<template>
  <div class="product-card card" @click="goToDetail">
    <div class="image-wrapper">
      <img :src="product.primary_image || 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=800'" :alt="product.name" class="product-img" loading="lazy" />

      <!-- Top badging -->
      <div class="badge-overlay">
        <span v-if="product.social_price" class="badge badge-social" title="Barang dengan subsidi tarif sosial">
          🌱 Tarif Sosial
        </span>
        <span v-else class="badge badge-category">
          {{ product.category_name }}
        </span>

        <!-- Favorite button -->
        <button
          class="favorite-btn"
          :class="{ active: isFav }"
          @click.stop="toggleFav"
          title="Simpan ke Favorit"
        >
          <svg viewBox="0 0 24 24" width="18" height="18" :fill="isFav ? '#EF4444' : 'none'" :stroke="isFav ? '#EF4444' : 'currentColor'" stroke-width="2">
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
          </svg>
        </button>
      </div>

      <!-- Condition pill -->
      <div class="condition-tag">
        Kondisi: {{ product.condition || 'Baik' }}
      </div>
    </div>

    <div class="card-body">
      <!-- Title -->
      <h3 class="product-title" :title="product.name">
        {{ product.name }}
      </h3>

      <!-- Location -->
      <div class="product-meta">
        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
          <circle cx="12" cy="10" r="3"></circle>
        </svg>
        <span class="location-text">{{ product.location }}</span>
      </div>

      <!-- Owner Info -->
      <div class="owner-row">
        <div class="owner-info">
          <img :src="product.owner_photo || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100'" class="owner-avatar" alt="Owner" />
          <span class="owner-name">{{ product.owner_name?.split(' ')[0] }}</span>
          <span v-if="product.owner_verification === 'verified'" class="verified-icon" title="Pemilik Terverifikasi">✓</span>
        </div>

        <!-- Rating -->
        <div class="rating-info">
          <span class="star-icon">★</span>
          <span class="rating-num">{{ parseFloat(product.avg_rating) > 0 ? product.avg_rating : 'Baru' }}</span>
          <span v-if="product.review_count > 0" class="rating-count">({{ product.review_count }})</span>
        </div>
      </div>

      <!-- Price Footer -->
      <div class="card-footer">
        <div class="price-container">
          <span class="price-label">Sewa mulai</span>
          <div class="price-value">
            <span class="amount">Rp {{ formatRupiah(product.price_per_day) }}</span>
            <span class="unit">/ hari</span>
          </div>
        </div>
        <div class="deposit-tag" title="Deposit jaminan aman yang dikembalikan setelah rental">
          Jaminan: Rp {{ formatRupiah(product.deposit_amount) }}
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue';
import { useRouter } from 'vue-router';
import { useFavoritesStore } from '../stores/favorites';
import { useAuthStore } from '../stores/auth';
import { useToastStore } from '../stores/toast';

const props = defineProps({
  product: {
    type: Object,
    required: true
  }
});

const router = useRouter();
const favStore = useFavoritesStore();
const auth = useAuthStore();
const toast = useToastStore();

const isFav = computed(() => favStore.isFavorite(props.product.id));

function formatRupiah(val) {
  return Number(val || 0).toLocaleString('id-ID');
}

function goToDetail() {
  router.push(`/product/${props.product.slug || props.product.id}`);
}

async function toggleFav() {
  if (!auth.isAuthenticated) {
    toast.info('Silakan login terlebih dahulu untuk menyimpan barang favorit.');
    router.push({ name: 'Login', query: { redirect: router.currentRoute.value.fullPath } });
    return;
  }
  const added = await favStore.toggleFavorite(props.product);
  if (added) {
    toast.success(`'${props.product.name}' ditambahkan ke favorit.`);
  } else {
    toast.info(`'${props.product.name}' dihapus dari favorit.`);
  }
}
</script>

<style scoped>
.product-card {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  cursor: pointer;
  height: 100%;
}

.image-wrapper {
  position: relative;
  width: 100%;
  padding-top: 65%; /* 16:10 aspect */
  overflow: hidden;
  background-color: #f1f5f3;
}

.product-img {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.4s ease;
}

.product-card:hover .product-img {
  transform: scale(1.05);
}

.badge-overlay {
  position: absolute;
  top: 12px;
  left: 12px;
  right: 12px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  z-index: 2;
}

.badge-category {
  background-color: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(4px);
  color: var(--text-main);
  border: 1px solid rgba(0, 0, 0, 0.05);
}

.favorite-btn {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(4px);
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: #64748b;
  transition: all 0.2s;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.1);
}

.favorite-btn:hover {
  transform: scale(1.1);
  color: #ef4444;
}

.favorite-btn.active {
  color: #ef4444;
}

.condition-tag {
  position: absolute;
  bottom: 8px;
  left: 12px;
  background: rgba(16, 24, 20, 0.7);
  backdrop-filter: blur(4px);
  color: #ffffff;
  font-size: 0.7rem;
  padding: 2px 8px;
  border-radius: 4px;
  font-weight: 500;
}

.card-body {
  padding: 16px;
  display: flex;
  flex-direction: column;
  flex: 1;
}

.product-title {
  font-size: 1rem;
  font-weight: 700;
  color: var(--text-main);
  line-height: 1.35;
  margin-bottom: 6px;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  height: 2.7em;
}

.product-meta {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 0.8rem;
  color: var(--text-muted);
  margin-bottom: 12px;
}

.location-text {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.owner-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 12px;
  border-bottom: 1px dashed var(--border);
  margin-bottom: 12px;
}

.owner-info {
  display: flex;
  align-items: center;
  gap: 6px;
}

.owner-avatar {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  object-fit: cover;
}

.owner-name {
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--text-main);
}

.verified-icon {
  background: var(--primary);
  color: #fff;
  font-size: 0.6rem;
  width: 14px;
  height: 14px;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.rating-info {
  display: flex;
  align-items: center;
  gap: 3px;
  font-size: 0.82rem;
  font-weight: 600;
}

.star-icon {
  color: #f59e0b;
}

.rating-count {
  font-weight: 400;
  color: var(--text-muted);
  font-size: 0.75rem;
}

.card-footer {
  margin-top: auto;
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
}

.price-container {
  display: flex;
  flex-direction: column;
}

.price-label {
  font-size: 0.72rem;
  color: var(--text-muted);
}

.price-value {
  display: flex;
  align-items: baseline;
  gap: 3px;
}

.amount {
  font-size: 1.1rem;
  font-weight: 800;
  color: var(--primary);
  font-family: var(--font-heading);
}

.unit {
  font-size: 0.78rem;
  color: var(--text-muted);
}

.deposit-tag {
  font-size: 0.72rem;
  color: var(--text-muted);
  background: #f1f5f3;
  padding: 2px 6px;
  border-radius: 4px;
}
</style>
