<template>
  <article
    ref="targetRef"
    class="product-tile"
    @click="goToDetail"
    @mousemove="onMouseMove"
    @mouseleave="onMouseLeave"
  >
    <!-- Studio Photography Container with 3D Depth -->
    <div class="media-stage" :style="tiltStyle">
      <img
        :src="getProductImageUrl(product.primary_image)"
        :alt="product.name"
        class="product-img"
        loading="lazy"
        @error="e => handleImgError(e)"
      />

      <!-- Top Floating Minimal Metadata -->
      <div class="media-top">
        <span v-if="product.social_price" class="tag-pill tag-social" title="Barang dengan tarif sosial">
          Tarif Sosial
        </span>
        <span v-else class="tag-pill">
          {{ product.category_name }}
        </span>

        <button
          class="favorite-btn"
          :class="{ active: isFav }"
          type="button"
          @click.stop="toggleFav"
          title="Simpan ke Favorit"
          aria-label="Simpan ke Favorit"
        >
          <svg viewBox="0 0 24 24" width="16" height="16" :fill="isFav ? '#111111' : 'none'" stroke="currentColor" stroke-width="1.8">
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
          </svg>
        </button>
      </div>

      <!-- Hover Reveal Bar -->
      <div class="hover-reveal">
        <span class="reveal-cond">{{ product.condition || 'Baik' }} · {{ product.status === 'active' ? 'Tersedia' : 'Nonaktif' }}</span>
        <span class="reveal-cta">Lihat Detail &rarr;</span>
      </div>
    </div>

    <!-- Borderless Editorial Product Typography -->
    <div class="tile-info">
      <div class="tile-meta-top">
        <span class="tile-location">{{ product.location }}</span>
        <span class="tile-rating">
          ★ {{ parseFloat(product.avg_rating) > 0 ? product.avg_rating : 'Baru' }}
          <span v-if="product.review_count > 0">({{ product.review_count }})</span>
        </span>
      </div>

      <h3 class="product-title" :title="product.name">{{ product.name }}</h3>

      <div class="tile-bottom">
        <div class="price-block">
          <span class="price-amount">Rp {{ formatRupiah(product.price_per_day) }}</span>
          <span class="price-unit">/ hari</span>
        </div>
        <div class="owner-meta">
          <span class="owner-by">{{ product.owner_name?.split(' ')[0] }}</span>
          <span v-if="product.owner_verification === 'verified'" class="verified-dot" title="Pemilik Terverifikasi">✓</span>
        </div>
      </div>

      <div class="deposit-line">
        Deposit jaminan Rp {{ formatRupiah(product.deposit_amount) }} ·
        <span :class="product.status === 'active' ? 'avail-text' : 'unavail-text'">
          {{ product.status === 'active' ? 'Tersedia' : 'Nonaktif' }}
        </span>
      </div>
    </div>
  </article>
</template>

<script setup>
import { computed } from 'vue';
import { useRouter } from 'vue-router';
import { useFavoritesStore } from '../stores/favorites';
import { useAuthStore } from '../stores/auth';
import { useToastStore } from '../stores/toast';
import { useTilt3D } from '../composables/useTilt3D';
import { getProductImageUrl, handleImgError } from '../utils/media';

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

const { targetRef, tiltStyle, onMouseMove, onMouseLeave } = useTilt3D({
  maxTilt: 5,
  perspective: 950,
  liftZ: 16,
  scale: 1.015
});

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
.product-tile {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-width: 0;
  cursor: pointer;
  background: transparent;
}

.media-stage {
  position: relative;
  width: 100%;
  aspect-ratio: 4 / 3;
  max-height: 260px;
  background-color: var(--alabaster);
  overflow: hidden;
  border-radius: var(--radius-md);
  transform-style: preserve-3d;
  will-change: transform;
  box-shadow: 0 2px 10px rgba(17, 17, 17, 0.04);
  transition: box-shadow 0.3s cubic-bezier(0.22, 1, 0.36, 1);
}

.product-tile:hover .media-stage {
  box-shadow: 0 18px 36px rgba(17, 17, 17, 0.12);
}

.product-img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  transition: transform 0.55s cubic-bezier(0.22, 1, 0.36, 1);
}

.product-tile:hover .product-img {
  transform: scale(1.03);
}

.media-top {
  position: absolute;
  top: 14px;
  left: 14px;
  right: 14px;
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  z-index: 2;
  transform: translateZ(20px);
}

.tag-pill {
  background: rgba(255, 255, 255, 0.94);
  color: var(--ink);
  font-family: var(--font-heading);
  font-size: 0.68rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  padding: 5px 10px;
  border-radius: 2px;
}

.tag-social {
  background: var(--ink);
  color: var(--white);
}

.favorite-btn {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.94);
  border: 1px solid rgba(17, 17, 17, 0.08);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: var(--ink);
  transition: transform 0.25s ease, background-color 0.2s;
}

.favorite-btn:hover {
  transform: scale(1.08);
  background: var(--white);
}

.hover-reveal {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  padding: 12px 16px;
  background: rgba(17, 17, 17, 0.86);
  color: var(--white);
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.76rem;
  letter-spacing: 0.04em;
  transform: translateY(100%);
  transition: transform 0.32s cubic-bezier(0.22, 1, 0.36, 1);
}

.product-tile:hover .hover-reveal {
  transform: translateY(0);
}

.reveal-cond {
  color: #D4D4D4;
}

.reveal-cta {
  font-weight: 700;
  color: var(--white);
}

/* Editorial Typography Underneath — Zero Box */
.tile-info {
  flex: 1;
  padding: 14px 2px 4px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.tile-meta-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.74rem;
  color: var(--muted);
  letter-spacing: 0.02em;
}

.tile-location {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 72%;
}

.tile-rating {
  font-weight: 600;
  color: var(--ink);
}

.product-title {
  font-family: var(--font-heading);
  font-size: 1.02rem;
  font-weight: 700;
  color: var(--ink);
  line-height: 1.35;
  min-height: calc(1.35em * 2);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.tile-bottom {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  margin-top: auto;
  padding-top: 8px;
}

.price-amount {
  font-family: var(--font-heading);
  font-size: 1.05rem;
  font-weight: 800;
  color: var(--ink);
}

.price-unit {
  font-size: 0.78rem;
  color: var(--muted);
  margin-left: 2px;
}

.owner-meta {
  font-size: 0.78rem;
  color: var(--muted);
  display: flex;
  align-items: center;
  gap: 4px;
}

.verified-dot {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: var(--ink);
  color: var(--white);
  font-size: 0.56rem;
  font-weight: 700;
}

.deposit-line {
  font-size: 0.74rem;
  color: var(--muted);
  padding-top: 6px;
  border-top: 1px solid var(--line);
}

.avail-text {
  color: var(--ink);
  font-weight: 600;
}

.unavail-text {
  color: var(--danger);
  font-weight: 600;
}
</style>
