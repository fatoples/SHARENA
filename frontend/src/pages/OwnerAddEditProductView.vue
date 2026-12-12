<template>
  <div class="add-product-page">
    <div class="breadcrumb">
      <router-link to="/dashboard/owner/products">Produk Saya</router-link> /
      <span>{{ isEdit ? 'Edit Barang Sewaan' : 'Tambah Barang Sewaan Baru' }}</span>
    </div>

    <div class="form-card card">
      <div class="form-header">
        <h1 class="form-title">{{ isEdit ? 'Edit Informasi Barang' : 'Daftarkan Barang Baru' }}</h1>
        <p class="form-subtitle">Lengkapi detail barang sewaan Anda untuk mulai menghasilkan penghasilan tambahan di SHARENA.</p>
      </div>

      <form @submit.prevent="handleSubmit" class="product-form">
        <!-- 1. General Info -->
        <div class="form-section">
          <h3 class="section-title">1. Informasi Pokok</h3>

          <div class="form-group">
            <label class="form-label">Nama Barang <span class="required">*</span></label>
            <input
              v-model="form.name"
              type="text"
              class="form-input"
              placeholder="Contoh: Sony Alpha A7 III + Lensa 28-70mm Kit"
              required
            />
          </div>

          <div class="form-row-2">
            <div class="form-group flex-1">
              <label class="form-label">Kategori <span class="required">*</span></label>
              <select v-model="form.category_id" class="form-select" required>
                <option value="" disabled>Pilih Kategori</option>
                <option v-for="cat in categories" :key="cat.id" :value="cat.id">
                  {{ cat.name }}
                </option>
              </select>
            </div>

            <div class="form-group flex-1">
              <label class="form-label">Kondisi Barang <span class="required">*</span></label>
              <select v-model="form.condition" class="form-select" required>
                <option value="Seperti Baru">Seperti Baru (Mint / Like New)</option>
                <option value="Sangat Baik">Sangat Baik (Mulus, fungsi 100%)</option>
                <option value="Baik">Baik (Normal pemakaian wajar)</option>
                <option value="Cukup">Cukup (Berfungsi normal)</option>
              </select>
            </div>
          </div>

          <div class="form-group">
            <label class="form-label">Deskripsi Lengkap <span class="required">*</span></label>
            <textarea
              v-model="form.description"
              rows="4"
              class="form-textarea"
              placeholder="Jelaskan spesifikasi, kelengkapan aksesoris, charger, tas, kabel, dan petunjuk pemakaian..."
              required
            ></textarea>
          </div>
        </div>

        <!-- 2. Pricing & Deposit -->
        <div class="form-section">
          <h3 class="section-title">2. Biaya Sewa & Jaminan Keamanan</h3>

          <div class="form-row-3">
            <div class="form-group flex-1">
              <label class="form-label">Harga Sewa / Hari (Rp) <span class="required">*</span></label>
              <input
                v-model="form.price_per_day"
                type="number"
                min="0"
                class="form-input"
                placeholder="Contoh: 150000"
                required
              />
            </div>

            <div class="form-group flex-1">
              <label class="form-label">Deposit Jaminan (Rp) <span class="required">*</span></label>
              <input
                v-model="form.deposit_amount"
                type="number"
                min="0"
                class="form-input"
                placeholder="Contoh: 200000"
                required
              />
              <small class="field-help">Deposit disimulasikan dan dikembalikan setelah unit kembali baik.</small>
            </div>

            <div class="form-group flex-1">
              <label class="form-label">Est. Harga Beli Baru (Rp)</label>
              <input
                v-model="form.est_retail_price"
                type="number"
                min="0"
                class="form-input"
                placeholder="Contoh: 8000000"
              />
              <small class="field-help">Digunakan untuk statistik penghematan dampak sosial.</small>
            </div>
          </div>

          <!-- Social Price Checkbox -->
          <div class="social-checkbox-card">
            <label class="checkbox-container">
              <input type="checkbox" v-model="form.social_price" />
              <div>
                <strong class="social-title">🌱 Tawarkan dengan Tarif Sosial Mahasiswa / Pelajar</strong>
                <p class="social-desc">
                  Berikan tarif subsidi khusus untuk mendukung kegiatan edukasi, tugas akhir, atau proyek sosial. Barang Anda akan mendapatkan lencana khusus di katalog.
                </p>
              </div>
            </label>
          </div>
        </div>

        <!-- 3. Location & Images -->
        <div class="form-section">
          <h3 class="section-title">3. Lokasi & Foto Barang</h3>

          <div class="form-group">
            <label class="form-label">Lokasi Penyerahan / Domisili <span class="required">*</span></label>
            <input
              v-model="form.location"
              type="text"
              class="form-input"
              placeholder="Contoh: Jakarta Selatan, DKI Jakarta (atau area kampus UI Depok)"
              required
            />
          </div>

          <div class="form-group">
            <label class="form-label">Foto Barang (Upload File atau URL) <span class="required">*</span></label>
            <div class="upload-row">
              <label class="btn btn-outline btn-sm upload-btn">
                <span>{{ uploadingImage ? 'Mengunggah...' : '📤 Unggah File Foto' }}</span>
                <input type="file" accept="image/*" class="hidden-file-input" @change="handleFileUpload" :disabled="uploadingImage" />
              </label>
              <span class="upload-or">atau masukkan URL:</span>
            </div>
            <input
              v-model="form.primary_image"
              type="text"
              class="form-input"
              placeholder="/uploads/... atau /images/products/..."
              required
            />
            <small class="field-help">Unggah foto dari perangkat Anda (maks 5MB) atau masukkan tautan gambar langsung.</small>
          </div>

          <div v-if="form.primary_image" class="image-preview-box">
            <span class="preview-label">Pratinjau Foto:</span>
            <img :src="form.primary_image" alt="Preview" class="preview-img" @error="imageError = true" />
            <span v-if="imageError" class="text-danger">URL gambar tidak valid.</span>
          </div>

          <div class="form-group">
            <label class="form-label">Aturan Penyewaan & Syarat Khusus</label>
            <textarea
              v-model="form.rules"
              rows="3"
              class="form-textarea"
              placeholder="Contoh: Dilarang menggunakan di air tanpa pelindung. Keterlambatan dikenakan denda Rp 30.000/jam."
            ></textarea>
          </div>
        </div>

        <!-- Submit Buttons -->
        <div class="form-actions">
          <router-link to="/dashboard/owner/products" class="btn btn-outline">Batal</router-link>
          <button type="submit" class="btn btn-primary btn-lg" :disabled="submitting">
            <span v-if="submitting">Menyimpan...</span>
            <span v-else>{{ isEdit ? 'Simpan Perubahan' : 'Terbitkan Barang Sewaan' }}</span>
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { api } from '../services/api';
import { useToastStore } from '../stores/toast';

const route = useRoute();
const router = useRouter();
const toast = useToastStore();

const isEdit = computed(() => !!route.params.id);
const submitting = ref(false);
const uploadingImage = ref(false);
const imageError = ref(false);
const categories = ref([]);

const form = reactive({
  name: '',
  category_id: '',
  condition: 'Sangat Baik',
  description: '',
  price_per_day: '',
  deposit_amount: '',
  est_retail_price: '',
  social_price: false,
  location: '',
  primary_image: '/images/products/product-placeholder.png',
  rules: ''
});

async function loadCategories() {
  try {
    const res = await api.categories.getAll();
    categories.value = res.categories || [];
  } catch (e) {
    console.error('Failed to load categories', e);
  }
}

async function loadProductData() {
  if (!isEdit.value) return;
  try {
    const res = await api.products.getById(route.params.id);
    const p = res.product;
    form.name = p.name;
    form.category_id = p.category_id;
    form.condition = p.condition;
    form.description = p.description;
    form.price_per_day = p.price_per_day;
    form.deposit_amount = p.deposit_amount;
    form.est_retail_price = p.est_retail_price;
    form.social_price = p.social_price;
    form.location = p.location;
    form.primary_image = p.primary_image || (p.images?.[0]?.image_url);
    form.rules = p.rules;
  } catch (e) {
    toast.error('Gagal memuat data produk.');
    router.push('/dashboard/owner');
  }
}

async function handleFileUpload(event) {
  const file = event.target.files?.[0];
  if (!file) return;
  uploadingImage.value = true;
  imageError.value = false;
  try {
    const res = await api.uploads.uploadImage(file);
    form.primary_image = res.url;
    toast.success('Foto barang berhasil diunggah!');
  } catch (e) {
    toast.error(e.message || 'Gagal mengunggah foto.');
  } finally {
    uploadingImage.value = false;
  }
}

async function handleSubmit() {
  submitting.value = true;
  try {
    const payload = {
      ...form,
      price_per_day: parseFloat(form.price_per_day),
      deposit_amount: parseFloat(form.deposit_amount || 0),
      est_retail_price: parseFloat(form.est_retail_price || 0),
      images: [form.primary_image]
    };

    if (isEdit.value) {
      await api.products.update(route.params.id, payload);
      toast.success('Informasi barang berhasil diperbarui!');
    } else {
      await api.products.create(payload);
      toast.success('Barang sewaan baru berhasil ditambahkan!');
    }
    router.push('/dashboard/owner/products');
  } catch (error) {
    toast.error(error.message || 'Gagal menyimpan barang.');
  } finally {
    submitting.value = false;
  }
}

onMounted(async () => {
  await loadCategories();
  await loadProductData();
});
</script>

<style scoped>
.add-product-page {
  padding-top: 30px;
  padding-bottom: 70px;
}

.breadcrumb {
  font-size: 0.85rem;
  color: var(--text-muted);
  margin-bottom: 20px;
}

.breadcrumb a {
  color: var(--primary);
}

.form-card {
  max-width: 820px;
  margin: 0 auto;
  padding: 36px 40px;
}

.form-header {
  margin-bottom: 30px;
  border-bottom: 1px solid var(--border);
  padding-bottom: 18px;
}

.form-title {
  font-size: 1.8rem;
  font-weight: 800;
  margin-bottom: 6px;
}

.form-subtitle {
  color: var(--text-muted);
  font-size: 0.95rem;
}

.form-section {
  margin-bottom: 32px;
  padding-bottom: 24px;
  border-bottom: 1px solid var(--border);
}

.section-title {
  font-size: 1.15rem;
  font-weight: 700;
  color: var(--secondary);
  margin-bottom: 18px;
}

.required {
  color: var(--danger);
}

.form-row-2 {
  display: flex;
  gap: 16px;
}

.form-row-3 {
  display: flex;
  gap: 16px;
}

.field-help {
  display: block;
  font-size: 0.75rem;
  color: var(--text-muted);
  margin-top: 4px;
}

.social-checkbox-card {
  background: var(--alabaster);
  border: 1px solid var(--line);
  border-radius: var(--radius-sm);
  padding: 16px;
  margin-top: 14px;
}

.social-title {
  color: var(--ink);
  font-size: 0.92rem;
}

.social-desc {
  color: var(--muted);
  font-size: 0.82rem;
  margin-top: 4px;
  line-height: 1.4;
}

.image-preview-box {
  margin-bottom: 20px;
}

.upload-row {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 10px;
  flex-wrap: wrap;
}

.upload-btn {
  cursor: pointer;
}

.hidden-file-input {
  display: none;
}

.upload-or {
  font-size: 0.82rem;
  color: var(--text-muted);
}

.preview-label {
  display: block;
  font-size: 0.82rem;
  font-weight: 600;
  color: var(--text-muted);
  margin-bottom: 6px;
}

.preview-img {
  width: 140px;
  height: 100px;
  border-radius: 8px;
  object-fit: cover;
  border: 1px solid var(--border);
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 16px;
  margin-top: 24px;
}

@media (max-width: 768px) {
  .form-card {
    padding: 24px 20px;
  }
  .form-row-2, .form-row-3 {
    flex-direction: column;
    gap: 0;
  }
}
</style>
