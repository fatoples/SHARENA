<template>
  <div class="admin-categories">
    <p class="page-desc">Kelola kategori barang sewaan yang tampil di Landing Page dan filter Explore.</p>

    <div class="card">
      <form @submit.prevent="handleSave" class="category-form-bar">
        <input v-model="form.name" type="text" class="form-input" placeholder="Nama kategori baru..." required />
        <input v-model="form.description" type="text" class="form-input" placeholder="Deskripsi singkat kategori..." />
        <button type="submit" class="btn btn-primary btn-sm">
          {{ form.id ? 'Simpan Perubahan' : '+ Tambah Kategori' }}
        </button>
        <button v-if="form.id" type="button" class="btn btn-outline btn-sm" @click="resetForm">Batal</button>
      </form>

      <div v-if="loading" class="skeleton" style="height: 180px;"></div>
      <div v-else class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Nama Kategori</th>
              <th>Slug</th>
              <th>Deskripsi</th>
              <th>Total Barang</th>
              <th style="text-align: right;">Aksi</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="c in categories" :key="c.id">
              <td>#{{ c.id }}</td>
              <td><strong>{{ c.name }}</strong></td>
              <td><code>{{ c.slug }}</code></td>
              <td>{{ c.description || '-' }}</td>
              <td>{{ c.product_count || 0 }} barang</td>
              <td style="text-align: right;">
                <div class="action-wrap">
                  <button class="btn btn-sm btn-outline" @click="editCategory(c)">Edit</button>
                  <button class="btn btn-sm btn-danger" @click="askDelete(c)">Hapus</button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <ConfirmModal
      :show="confirmModal.show"
      title="Hapus Kategori?"
      :message="`Hapus kategori '${confirmModal.category?.name}'? Kategori yang masih memiliki produk tidak dapat dihapus.`"
      confirmText="Hapus Kategori"
      :danger="true"
      :loading="confirmModal.loading"
      @confirm="confirmDelete"
      @cancel="confirmModal.show = false"
    />
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import { useToastStore } from '../../stores/toast';
import { api } from '../../services/api';
import ConfirmModal from '../../components/ConfirmModal.vue';

const toast = useToastStore();
const loading = ref(true);
const categories = ref([]);
const form = reactive({ id: null, name: '', description: '' });
const confirmModal = reactive({ show: false, category: null, loading: false });

async function loadCategories() {
  try {
    const res = await api.admin.getCategories();
    categories.value = res.categories || [];
  } finally {
    loading.value = false;
  }
}

function editCategory(c) { form.id = c.id; form.name = c.name; form.description = c.description || ''; }
function resetForm() { form.id = null; form.name = ''; form.description = ''; }

async function handleSave() {
  try {
    if (form.id) {
      await api.admin.updateCategory(form.id, { name: form.name, description: form.description });
      toast.success('Kategori diperbarui.');
    } else {
      await api.admin.createCategory({ name: form.name, description: form.description });
      toast.success('Kategori baru ditambahkan.');
    }
    resetForm();
    await loadCategories();
  } catch (e) {
    toast.error(e.message || 'Gagal menyimpan kategori.');
  }
}

function askDelete(c) { confirmModal.category = c; confirmModal.show = true; }

async function confirmDelete() {
  if (!confirmModal.category) return;
  confirmModal.loading = true;
  try {
    await api.admin.deleteCategory(confirmModal.category.id);
    toast.success(`Kategori '${confirmModal.category.name}' dihapus.`);
    confirmModal.show = false;
    await loadCategories();
  } catch (e) {
    toast.error(e.message || 'Gagal menghapus kategori.');
  } finally {
    confirmModal.loading = false;
  }
}

onMounted(loadCategories);
</script>

<style scoped>
.page-desc { color: var(--muted); font-size: 0.9rem; margin-bottom: 20px; }
.category-form-bar {
  display: flex; gap: 10px; padding: 16px 20px; background: var(--alabaster);
  border-bottom: 1px solid var(--line); flex-wrap: wrap;
}
.category-form-bar .form-input { flex: 1; min-width: 180px; }
.table-wrap { overflow-x: auto; }
.data-table { width: 100%; border-collapse: collapse; font-size: 0.86rem; }
.data-table th, .data-table td { padding: 13px 14px; border-bottom: 1px solid var(--line); text-align: left; }
.data-table th { background: var(--alabaster); font-size: 0.72rem; text-transform: uppercase; color: var(--muted); }
.action-wrap { display: flex; gap: 6px; justify-content: flex-end; }
</style>
