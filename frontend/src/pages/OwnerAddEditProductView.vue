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
            <label class="form-label">Foto Barang (Maks. 6 Foto: JPG, JPEG, PNG, WEBP) <span class="required">*</span></label>
            <div class="upload-row">
              <label class="btn btn-outline btn-sm upload-btn">
                <span>{{ uploadingImage ? 'Mengunggah...' : '📤 Unggah Foto (Bisa Pilih Lebih dari 1)' }}</span>
                <input
                  type="file"
                  accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                  multiple
                  class="hidden-file-input"
                  @change="handleFileUpload"
                  :disabled="uploadingImage"
                />
              </label>
              <span class="upload-or">atau tambah tautan gambar:</span>
            </div>
            <div class="url-add-row">
              <input
                v-model="manualImageInput"
                type="text"
                class="form-input"
                placeholder="/images/products/... atau https://..."
                @keyup.enter.prevent="addManualImage"
              />
              <button type="button" class="btn btn-outline btn-sm" @click="addManualImage">Tambah</button>
            </div>
            <small class="field-help">Format yang didukung: JPG, JPEG, PNG, WEBP (maks 5 MB/file). Foto pertama menjadi sampul utama produk.</small>
            <p v-if="uploadErrorMsg" class="text-danger upload-error-msg">{{ uploadErrorMsg }}</p>
          </div>

          <div v-if="galleryImages.length > 0" class="image-preview-box">
            <span class="preview-label">Galeri Foto ({{ galleryImages.length }}/6):</span>
            <div class="gallery-preview-grid">
              <div v-for="(imgUrl, idx) in galleryImages" :key="`${imgUrl}-${idx}`" class="preview-tile">
                <div class="preview-media">
                  <img
                    :src="getProductImageUrl(imgUrl)"
                    :alt="`Foto ${idx + 1}`"
                    class="preview-img"
                    @error="e => handleImgError(e)"
                  />
                  <span v-if="idx === 0" class="primary-badge">Foto Utama</span>
                </div>
                <div class="preview-actions">
                  <button
                    v-if="idx !== 0"
                    type="button"
                    class="mini-action-btn"
                    @click="setPrimaryImage(idx)"
                  >
                    Jadikan Utama
                  </button>
                  <button
                    type="button"
                    class="mini-action-btn danger"
                    @click="removeImage(idx)"
                  >
                    Hapus
                  </button>
                </div>
              </div>
            </div>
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
import { getProductImageUrl, handleImgError } from '../utils/media';

const route = useRoute();
const router = useRouter();
const toast = useToastStore();

const isEdit = computed(() => !!route.params.id);
const submitting = ref(false);
const uploadingImage = ref(false);
const uploadErrorMsg = ref('');
const manualImageInput = ref('');
const categories = ref([]);
const galleryImages = ref([]);

const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
const ALLOWED_EXT_RE = /\.(jpe?g|png|webp)$/i;
const MAX_FILE_BYTES = 5 * 1024 * 1024;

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
  primary_image: '',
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
    const loadedImgs = Array.isArray(p.images) && p.images.length > 0
      ? p.images.map((img) => img.image_url).filter(Boolean)
      : (p.primary_image ? [p.primary_image] : []);
    galleryImages.value = [...new Set(loadedImgs)];
    form.primary_image = galleryImages.value[0] || '';
    form.rules = p.rules;
  } catch (e) {
    toast.error('Gagal memuat data produk.');
    router.push('/dashboard/owner/products');
  }
}

function validateFile(file) {
  const mimeOk = ALLOWED_TYPES.includes((file.type || '').toLowerCase());
  const extOk = ALLOWED_EXT_RE.test(file.name || '');
  if (!mimeOk && !extOk) {
    return `File '${file.name}' tidak valid. Gunakan format JPG, JPEG, PNG, atau WEBP.`;
  }
  if (file.size > MAX_FILE_BYTES) {
    return `File '${file.name}' melebihi batas ukuran maksimal 5 MB.`;
  }
  return '';
}

async function handleFileUpload(event) {
  const files = Array.from(event.target.files || []);
  event.target.value = '';
  if (files.length === 0) return;

  uploadErrorMsg.value = '';
  const remainingSlots = Math.max(0, 6 - galleryImages.value.length);
  if (remainingSlots === 0) {
    uploadErrorMsg.value = 'Maksimal 6 foto per produk. Hapus salah satu foto terlebih dahulu.';
    toast.error(uploadErrorMsg.value);
    return;
  }

  const filesToUpload = files.slice(0, remainingSlots);
  for (const f of filesToUpload) {
    const err = validateFile(f);
    if (err) {
      uploadErrorMsg.value = err;
      toast.error(err);
      return;
    }
  }

  uploadingImage.value = true;
  try {
    const res = filesToUpload.length > 1
      ? await api.uploads.uploadImages(filesToUpload, 'products')
      : await api.uploads.uploadImage(filesToUpload[0], 'products');

    const newUrls = res.urls || (res.url ? [res.url] : []);
    for (const u of newUrls) {
      if (u && !galleryImages.value.includes(u)) {
        galleryImages.value.push(u);
      }
    }
    form.primary_image = galleryImages.value[0] || '';
    toast.success(`${newUrls.length} foto barang berhasil diunggah!`);
  } catch (e) {
    uploadErrorMsg.value = e.message || 'Gagal mengunggah foto barang.';
    toast.error(uploadErrorMsg.value);
  } finally {
    uploadingImage.value = false;
  }
}

function addManualImage() {
  const url = manualImageInput.value.trim();
  uploadErrorMsg.value = '';
  if (!url) return;
  if (galleryImages.value.length >= 6) {
    uploadErrorMsg.value = 'Maksimal 6 foto per produk.';
    return;
  }
  if (!galleryImages.value.includes(url)) {
    galleryImages.value.push(url);
    form.primary_image = galleryImages.value[0];
  }
  manualImageInput.value = '';
}

function setPrimaryImage(idx) {
  if (idx <= 0 || idx >= galleryImages.value.length) return;
  const chosen = galleryImages.value.splice(idx, 1)[0];
  galleryImages.value.unshift(chosen);
  form.primary_image = galleryImages.value[0];
}

function removeImage(idx) {
  galleryImages.value.splice(idx, 1);
  form.primary_image = galleryImages.value[0] || '';
}

async function handleSubmit() {
  if (galleryImages.value.length === 0 && !form.primary_image.trim()) {
    uploadErrorMsg.value = 'Unggah atau masukkan minimal 1 foto barang sebelum menyimpan.';
    toast.error(uploadErrorMsg.value);
    return;
  }

  submitting.value = true;
  try {
    const finalImages = galleryImages.value.length > 0
      ? galleryImages.value
      : [form.primary_image.trim()];

    const payload = {
      ...form,
      primary_image: finalImages[0],
      price_per_day: parseFloat(form.price_per_day),
      deposit_amount: parseFloat(form.deposit_amount || 0),
      est_retail_price: parseFloat(form.est_retail_price || 0),
      images: finalImages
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
  width: 100%;
  aspect-ratio: 4 / 3;
  border-radius: 4px;
  object-fit: cover;
  border: 1px solid var(--border);
  display: block;
}

.url-add-row {
  display: flex;
  gap: 8px;
  align-items: center;
}

.url-add-row .form-input {
  flex: 1;
}

.upload-error-msg {
  margin-top: 6px;
  font-size: 0.82rem;
}

.gallery-preview-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  gap: 12px;
}

.preview-tile {
  border: 1px solid var(--line);
  border-radius: 6px;
  padding: 6px;
  background: var(--alabaster);
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.preview-media {
  position: relative;
}

.primary-badge {
  position: absolute;
  top: 6px;
  left: 6px;
  background: var(--ink);
  color: var(--white);
  font-size: 0.65rem;
  font-weight: 700;
  padding: 2px 6px;
  border-radius: 2px;
}

.preview-actions {
  display: flex;
  gap: 6px;
  justify-content: space-between;
}

.mini-action-btn {
  border: 1px solid var(--line);
  background: var(--white);
  color: var(--ink);
  font-size: 0.72rem;
  font-weight: 600;
  padding: 4px 8px;
  border-radius: 3px;
  cursor: pointer;
}

.mini-action-btn.danger {
  color: var(--danger);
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
