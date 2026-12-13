<template>
  <div class="owner-products">
    <div class="page-head">
      <p class="page-desc">Kelola daftar barang yang Anda sewakan, atur harga, dan aktif/nonaktifkan ketersediaan.</p>
      <router-link to="/dashboard/owner/add-product" class="btn btn-primary btn-sm">+ Tambah Barang Sewaan</router-link>
    </div>

    <div v-if="loading" class="skeleton" style="height: 220px;"></div>
    <div v-else-if="products.length === 0" class="empty-block">
      <h3>Belum Ada Barang</h3>
      <p>Tambahkan barang pertama Anda untuk mulai mendapatkan penghasilan tambahan.</p>
      <router-link to="/dashboard/owner/add-product" class="btn btn-primary btn-sm">+ Tambah Barang</router-link>
    </div>
    <div v-else class="card table-wrap">
      <table class="data-table">
        <thead>
          <tr>
            <th>Barang</th>
            <th>Kategori</th>
            <th>Harga / Hari</th>
            <th>Deposit</th>
            <th>Status</th>
            <th>Disewa</th>
            <th>Rating</th>
            <th style="text-align: right;">Aksi</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="p in products" :key="p.id">
            <td>
              <div class="prod-cell">
                <img :src="getProductImageUrl(p.primary_image)" class="prod-img" alt="Product" @error="e => handleImgError(e)" />
                <div>
                  <div class="prod-name">{{ p.name }}</div>
                  <span v-if="p.social_price" class="social-tag">Tarif Sosial</span>
                </div>
              </div>
            </td>
            <td>{{ p.category_name }}</td>
            <td><strong>Rp {{ formatRupiah(p.price_per_day) }}</strong></td>
            <td>Rp {{ formatRupiah(p.deposit_amount) }}</td>
            <td>
              <span :class="['badge', p.status === 'active' ? 'badge-ongoing' : 'badge-rejected']">
                {{ p.status === 'active' ? 'Aktif' : 'Nonaktif' }}
              </span>
            </td>
            <td>{{ p.total_rentals || 0 }}x</td>
            <td>★ {{ p.avg_rating }} ({{ p.review_count }})</td>
            <td style="text-align: right;">
              <div class="action-group">
                <router-link :to="`/dashboard/owner/edit-product/${p.id}`" class="action-btn">Edit</router-link>
                <button type="button" class="action-btn" @click="toggleStatus(p)">
                  {{ p.status === 'active' ? 'Nonaktifkan' : 'Aktifkan' }}
                </button>
                <button type="button" class="action-btn text-danger" @click="askDelete(p)">Hapus</button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <ConfirmModal
      :show="deleteModal.show"
      title="Hapus Barang Sewaan?"
      :message="`Apakah Anda yakin ingin menghapus '${deleteModal.product?.name}'? Barang dengan riwayat sewa aktif akan dinonaktifkan.`"
      confirmText="Ya, Hapus"
      :danger="true"
      :loading="deleteModal.loading"
      @confirm="confirmDelete"
      @cancel="deleteModal.show = false"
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
const deleteModal = reactive({ show: false, product: null, loading: false });

function formatRupiah(val) { return Number(val || 0).toLocaleString('id-ID'); }

async function loadProducts() {
  loading.value = true;
  try {
    const res = await api.owner.getProducts();
    products.value = res.products || [];
  } finally {
    loading.value = false;
  }
}

async function toggleStatus(p) {
  const newStatus = p.status === 'active' ? 'inactive' : 'active';
  try {
    await api.products.update(p.id, { status: newStatus });
    p.status = newStatus;
    toast.success(`Barang '${p.name}' sekarang ${newStatus === 'active' ? 'Aktif' : 'Nonaktif'}.`);
  } catch (e) {
    toast.error(e.message || 'Gagal memperbarui status.');
  }
}

function askDelete(p) { deleteModal.product = p; deleteModal.show = true; }

async function confirmDelete() {
  if (!deleteModal.product) return;
  deleteModal.loading = true;
  try {
    const res = await api.products.delete(deleteModal.product.id);
    toast.success(res.message || 'Barang dihapus.');
    deleteModal.show = false;
    await loadProducts();
  } catch (e) {
    toast.error(e.message || 'Gagal menghapus barang.');
  } finally {
    deleteModal.loading = false;
  }
}

onMounted(loadProducts);
</script>

<style scoped>
.page-head { display: flex; justify-content: space-between; align-items: center; gap: 16px; flex-wrap: wrap; margin-bottom: 20px; }
.page-desc { color: var(--muted); font-size: 0.9rem; }
.table-wrap { overflow-x: auto; }
.data-table { width: 100%; border-collapse: collapse; font-size: 0.86rem; }
.data-table th, .data-table td { padding: 14px; border-bottom: 1px solid var(--line); text-align: left; }
.data-table th { background: var(--alabaster); font-size: 0.72rem; text-transform: uppercase; color: var(--muted); }
.prod-cell { display: flex; align-items: center; gap: 12px; }
.prod-img { width: 44px; height: 44px; border-radius: 4px; object-fit: cover; }
.prod-name { font-weight: 600; }
.social-tag { font-size: 0.66rem; background: var(--ink); color: var(--white); padding: 1px 6px; border-radius: 2px; font-weight: 700; }
.action-group { display: flex; justify-content: flex-end; gap: 6px; }
.action-btn {
  background: var(--alabaster); border: 1px solid var(--line); border-radius: 2px;
  padding: 5px 10px; font-size: 0.78rem; font-weight: 600; cursor: pointer;
}
.text-danger { color: var(--danger); }
.empty-block { padding: 48px 0; text-align: center; }
.empty-block p { color: var(--muted); margin: 8px 0 16px; }
</style>
