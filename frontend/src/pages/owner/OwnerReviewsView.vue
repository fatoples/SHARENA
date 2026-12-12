<template>
  <div class="owner-reviews">
    <p class="page-desc">Ulasan bintang dan umpan balik dari penyewa atas barang yang Anda sewakan.</p>

    <div v-if="loading" class="skeleton" style="height: 180px;"></div>
    <div v-else-if="reviews.length === 0" class="empty-block">
      <h3>Belum Ada Ulasan</h3>
      <p>Ulasan akan tampil setelah penyewa menyelesaikan transaksi dan mengirim penilaian.</p>
    </div>
    <div v-else class="reviews-grid">
      <div v-for="rev in reviews" :key="rev.id" class="card review-card">
        <div class="rev-head">
          <div>
            <strong>{{ rev.reviewer_name }}</strong>
            <div class="rev-sub">{{ rev.product_name }} · #{{ rev.booking_code }}</div>
          </div>
          <span class="rev-stars">{{ '★'.repeat(rev.rating) }}{{ '☆'.repeat(5 - rev.rating) }}</span>
        </div>
        <p class="rev-body">"{{ rev.comment || 'Tidak ada komentar tambahan.' }}"</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { api } from '../../services/api';

const loading = ref(true);
const reviews = ref([]);

onMounted(async () => {
  try {
    const res = await api.owner.getReviews();
    reviews.value = res.reviews || [];
  } finally {
    loading.value = false;
  }
});
</script>

<style scoped>
.page-desc { color: var(--muted); font-size: 0.9rem; margin-bottom: 20px; }
.reviews-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 16px; }
.review-card { padding: 20px; }
.rev-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 10px; margin-bottom: 10px; }
.rev-sub { font-size: 0.76rem; color: var(--muted); }
.rev-stars { font-size: 0.9rem; white-space: nowrap; }
.rev-body { font-size: 0.88rem; color: var(--charcoal); line-height: 1.55; }
.empty-block { padding: 48px 0; text-align: center; }
.empty-block p { color: var(--muted); margin-top: 8px; }
</style>
