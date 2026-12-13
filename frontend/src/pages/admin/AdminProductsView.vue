<template>
  <div class="admin-products">
    <p class="page-desc">Tinjau dan kelola status produk yang dipublikasikan serta moderasi ulasan pengguna.</p>

    <div class="card mb-24">
      <div class="card-head"><h3>Daftar Produk ({{ products.length }})</h3></div>
      <div v-if="loading" class="skeleton" style="height: 180px;"></div>
      <div v-else class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>Barang</th>
              <th>Pemilik</th>
              <th>Kategori</th>
              <th>Harga Sewa</th>
              <th>Status</th>
              <th style="text-align: right;">Moderasi</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="p in products" :key="p.id">
              <td>
                <div class="prod-cell">
                  <img :src="getProductImageUrl(p.primary_image)" class="prod-img" alt="Product" @error="e => handleImgError(e)" />
                  <div>
                    <strong>{{ p.name }}</strong>
                    <div class="text-muted-xs">{{ p.location }}</div>
                  </div>
                </div>
              </td>
              <td>
                <div>{{ p.owner_name }}</div>
                <div class="text-muted-xs">{{ p.owner_email }}</div>
              </td>
              <td>{{ p.category_name }}</td>
              <td><strong>Rp {{ formatRupiah(p.price_per_day) }}</strong></td>
              <td>
                <span :class="['badge', p.status === 'active' ? 'badge-ongoing' : 'badge-rejected']">
                  {{ p.status }}
                </span>
              </td>
              <td style="text-align: right;">
                <button class="btn btn-sm btn-outline" @click="toggleProduct(p)">
                  {{ p.status === 'active' ? 'Nonaktifkan' : 'Aktifkan' }}
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <div class="card">
      <div class="card-head"><h3>Moderasi Ulasan Pengguna ({{ reviews.length }})</h3></div>
      <div v-if="reviews.length === 0" class="empty-inline">Belum ada ulasan untuk dimoderasi.</div>
      <div v-else class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>Kode</th>
              <th>Barang</th>
              <th>Pengulas</th>
              <th>Rating</th>
              <th>Komentar</th>
              <th style="text-align: right;">Aksi</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="r in reviews" :key="r.id">
              <td><strong>#{{ r.booking_code }}</strong></td>
              <td>{{ r.product_name }}</td>
              <td>{{ r.reviewer_name }}</td>
              <td>★ {{ r.rating }}/5</td>
              <td>{{ r.comment || '-' }}</td>
              <td style="text-align: right;">
                <button class="btn btn-sm btn-danger" @click="askDeleteReview(r)">Hapus</button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <ConfirmModal
      :show="confirmModal.show"
      title="Hapus Ulasan?"
      :message="`Hapus ulasan dari ${confirmModal.review?.reviewer_name} untuk '${confirmModal.review?.product_name}'?`"
      confirmText="Hapus Ulasan"
      :danger="true"
      :loading="confirmModal.loading"
      @confirm="confirmDeleteReview"
      @cancel="confirmModal.show = false"
    />
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import { useToastStore } from '../../stores/toast';
import { api } from '../../services/api';
import ConfirmModal from '../../components/ConfirmModal.vue';
import { getProductImageUrl, handleImgError } from '../../utils/media';

const toast = useToastStore();
const loading = ref(true);
const products = ref([]);
const reviews = ref([]);
const confirmModal = reactive({ show: false, review: null, loading: false });

function formatRupiah(val) { return Number(val || 0).toLocaleString('id-ID'); }

async function toggleProduct(p) {
  const next = p.status === 'active' ? 'inactive' : 'active';
  try {
    await api.admin.updateProductStatus(p.id, { status: next });
    p.status = next;
    toast.success(`Produk '${p.name}' sekarang '${next}'.`);
  } catch (e) {
    toast.error(e.message || 'Gagal moderasi produk.');
  }
}

function askDeleteReview(r) { confirmModal.review = r; confirmModal.show = true; }

async function confirmDeleteReview() {
  if (!confirmModal.review) return;
  confirmModal.loading = true;
  try {
    await api.admin.deleteReview(confirmModal.review.id);
    reviews.value = reviews.value.filter(r => r.id !== confirmModal.review.id);
    confirmModal.show = false;
    toast.success('Ulasan berhasil dihapus.');
  } catch (e) {
    toast.error(e.message || 'Gagal menghapus ulasan.');
  } finally {
    confirmModal.loading = false;
  }
}

onMounted(async () => {
  try {
    const [pRes, rRes] = await Promise.all([api.admin.getProducts(), api.admin.getReviews()]);
    products.value = pRes.data || [];
    reviews.value = rRes.reviews || [];
  } finally {
    loading.value = false;
  }
});
</script>

<style scoped>
.page-desc { color: var(--muted); font-size: 0.9rem; margin-bottom: 20px; }
.mb-24 { margin-bottom: 24px; }
.card-head { padding: 16px 20px; border-bottom: 1px solid var(--line); }
.card-head h3 { font-size: 1rem; }
.table-wrap { overflow-x: auto; }
.data-table { width: 100%; border-collapse: collapse; font-size: 0.86rem; }
.data-table th, .data-table td { padding: 13px 14px; border-bottom: 1px solid var(--line); text-align: left; }
.data-table th { background: var(--alabaster); font-size: 0.72rem; text-transform: uppercase; color: var(--muted); }
.prod-cell { display: flex; align-items: center; gap: 10px; }
.prod-img { width: 42px; height: 42px; border-radius: 4px; object-fit: cover; }
.text-muted-xs { font-size: 0.74rem; color: var(--muted); }
.empty-inline { padding: 28px 20px; color: var(--muted); }
</style>
