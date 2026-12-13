<template>
  <div class="owner-profile-page container">
    <div class="breadcrumb">
      <router-link to="/">Beranda</router-link>
      <span>/</span>
      <router-link to="/explore">Jelajahi</router-link>
      <span>/</span>
      <span>Profil Pemilik</span>
    </div>

    <div v-if="loading" class="skeleton" style="height: 260px;"></div>

    <div v-else-if="!owner" class="empty-editorial">
      <h2>Profil Pemilik Tidak Ditemukan</h2>
      <router-link to="/explore" class="btn btn-primary">Kembali ke Katalog</router-link>
    </div>

    <template v-else>
      <header class="owner-hero">
        <img
          :src="getAvatarUrl(owner.profile_photo, 'OWNER')"
          :alt="owner.full_name"
          class="owner-avatar"
          @error="e => handleImgError(e, getDefaultAvatar('OWNER'))"
        />
        <div class="owner-info">
          <div class="owner-eyebrow-row">
            <span class="eyebrow">Profil Publik Pemilik</span>
            <span v-if="owner.verification_status === 'verified'" class="badge badge-verified">
              ✓ Akun Terverifikasi
            </span>
          </div>
          <h1 class="owner-name">{{ owner.full_name }}</h1>
          <p class="owner-bio">{{ owner.bio || 'Anggota aktif ekosistem berbagi SHARENA.' }}</p>
          <div class="owner-metrics">
            <span>★ <strong>{{ owner.avg_rating || 'Baru' }}</strong> ({{ owner.review_count }} ulasan)</span>
            <span>·</span>
            <span><strong>{{ products.length }}</strong> barang aktif</span>
            <span>·</span>
            <span>Bergabung {{ formatDate(owner.created_at) }}</span>
          </div>
        </div>
      </header>

      <section class="owner-catalog">
        <div class="section-head">
          <div>
            <span class="eyebrow">Koleksi Disewakan</span>
            <h2>Barang dari {{ owner.full_name }}</h2>
          </div>
        </div>

        <div v-if="products.length === 0" class="empty-editorial">
          <p>Pemilik ini belum memiliki barang aktif.</p>
        </div>
        <div v-else class="products-grid">
          <ProductCard v-for="p in products" :key="p.id" :product="p" />
        </div>
      </section>

      <section v-if="reviews.length > 0" class="owner-reviews">
        <span class="eyebrow">Reputasi Komunitas</span>
        <h2>Ulasan Terbaru Penyewa</h2>
        <div class="reviews-list">
          <div v-for="rev in reviews" :key="rev.id" class="review-row">
            <div class="review-top">
              <strong>{{ rev.reviewer_name }}</strong>
              <span class="muted">{{ rev.product_name }}</span>
              <span>★ {{ rev.rating }}/5</span>
            </div>
            <p class="review-text">"{{ rev.comment }}"</p>
          </div>
        </div>
      </section>
    </template>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { api } from '../services/api';
import ProductCard from '../components/ProductCard.vue';
import { getAvatarUrl, getDefaultAvatar, handleImgError } from '../utils/media';

const route = useRoute();
const owner = ref(null);
const products = ref([]);
const reviews = ref([]);
const loading = ref(true);

function formatDate(dateStr) {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
}

onMounted(async () => {
  try {
    const res = await api.users.getPublicProfile(route.params.id);
    owner.value = res.owner;
    products.value = res.products || [];
    reviews.value = res.reviews || [];
  } catch (e) {
    console.error('Failed to load public owner profile', e);
  } finally {
    loading.value = false;
  }
});
</script>

<style scoped>
.owner-profile-page {
  padding-top: 32px;
  padding-bottom: 88px;
}

.breadcrumb {
  display: flex;
  gap: 8px;
  font-size: 0.78rem;
  color: var(--muted);
  margin-bottom: 28px;
}

.breadcrumb a {
  color: var(--ink);
  font-weight: 600;
}

.owner-hero {
  display: flex;
  gap: 28px;
  align-items: center;
  padding: 36px 0;
  border-top: 1px solid var(--line);
  border-bottom: 1px solid var(--line);
  margin-bottom: 48px;
  flex-wrap: wrap;
}

.owner-avatar {
  width: 96px;
  height: 96px;
  border-radius: 50%;
  object-fit: cover;
  filter: grayscale(15%);
}

.owner-eyebrow-row {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 8px;
}

.owner-name {
  font-size: clamp(1.6rem, 2.8vw, 2.2rem);
  font-weight: 800;
  margin-bottom: 8px;
}

.owner-bio {
  font-size: 0.96rem;
  color: var(--muted);
  max-width: 640px;
  margin-bottom: 14px;
}

.owner-metrics {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
  font-size: 0.86rem;
  color: var(--charcoal);
}

.section-head {
  margin-bottom: 28px;
}

.section-head h2,
.owner-reviews h2 {
  font-size: 1.5rem;
  margin-top: 6px;
}

.products-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 36px 24px;
}

.owner-reviews {
  margin-top: 64px;
  padding-top: 40px;
  border-top: 1px solid var(--line);
}

.reviews-list {
  margin-top: 20px;
}

.review-row {
  padding: 18px 0;
  border-bottom: 1px solid var(--line);
}

.review-top {
  display: flex;
  gap: 14px;
  flex-wrap: wrap;
  align-items: center;
  margin-bottom: 6px;
  font-size: 0.88rem;
}

.muted {
  color: var(--muted);
}

.review-text {
  font-size: 0.94rem;
  color: var(--charcoal);
}

.empty-editorial {
  padding: 48px 0;
  text-align: center;
}

@media (max-width: 1024px) {
  .products-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 600px) {
  .products-grid {
    grid-template-columns: 1fr;
  }
}
</style>
