<template>
  <div class="product-detail-page container">
    <div class="breadcrumb">
      <router-link to="/">Beranda</router-link>
      <span>/</span>
      <router-link to="/explore">Jelajahi</router-link>
      <span>/</span>
      <router-link :to="`/explore?category=${product?.category_slug}`">{{ product?.category_name }}</router-link>
      <span>/</span>
      <span class="breadcrumb-active">{{ product?.name }}</span>
    </div>

    <div v-if="loading" class="loading-layout">
      <div class="skeleton" style="height: 460px; margin-bottom: 24px;"></div>
      <div class="skeleton" style="height: 280px;"></div>
    </div>

    <div v-else-if="!product" class="empty-editorial">
      <h2>Barang Tidak Ditemukan</h2>
      <p>Barang yang Anda cari mungkin telah dihapus atau dinonaktifkan.</p>
      <router-link to="/explore" class="btn btn-primary">Kembali ke Katalog</router-link>
    </div>

    <div v-else class="detail-grid">
      <!-- LEFT COLUMN: Studio Gallery & Editorial Details -->
      <div class="product-main-content">
        <!-- Studio Photo Gallery with 3D Hover Depth -->
        <div
          ref="galleryStageRef"
          class="gallery-stage"
          @mousemove="onGalleryMove"
          @mouseleave="onGalleryLeave"
        >
          <div class="main-photo-box" :style="galleryStyle">
            <img
              :src="getProductImageUrl(selectedImage || product.primary_image || product.images?.[0]?.image_url)"
              :alt="product.name"
              class="main-photo"
              @error="e => handleImgError(e)"
            />
            <span v-if="product.social_price" class="social-badge">Tarif Sosial Terverifikasi</span>
          </div>

          <div v-if="product.images?.length > 1" class="thumbnail-strip">
            <button
              v-for="img in product.images"
              :key="img.id"
              type="button"
              :class="['thumbnail-btn', { active: (selectedImage || product.primary_image) === img.image_url }]"
              @click="selectedImage = img.image_url"
            >
              <img :src="getProductImageUrl(img.image_url)" :alt="product.name" class="thumbnail-img" @error="e => handleImgError(e)" />
            </button>
          </div>
        </div>

        <!-- Product Header (Open Typography, No Box) -->
        <div class="product-header-block">
          <div class="meta-badges">
            <span class="badge">{{ product.category_name }}</span>
            <span class="badge">Kondisi: {{ product.condition }}</span>
            <span class="location-text">{{ product.location }}</span>
          </div>

          <h1 class="product-title">{{ product.name }}</h1>

          <div class="stats-row">
            <div class="rating-summary">
              <span>★</span>
              <strong>{{ parseFloat(product.avg_rating) > 0 ? product.avg_rating : 'Baru' }}</strong>
              <span class="muted">({{ product.review_count || 0 }} ulasan)</span>
            </div>
            <span class="sep">·</span>
            <div class="muted">
              Est. Harga Beli Baru: Rp {{ formatRupiah(product.est_retail_price) }}
            </div>
          </div>
        </div>

        <!-- Description -->
        <section class="editorial-section">
          <span class="eyebrow">Spesifikasi & Kelengkapan</span>
          <h2 class="section-heading">Deskripsi Barang</h2>
          <p class="description-text">{{ product.description }}</p>
        </section>

        <!-- Rental Rules -->
        <section class="editorial-section">
          <span class="eyebrow">Ketentuan Pemakaian</span>
          <h2 class="section-heading">Aturan & Ketentuan Penyewaan</h2>
          <p class="rules-text">
            {{ product.rules || 'Harap menjaga kebersihan dan kelayakan unit. Denda keterlambatan berlaku jika melebihi batas waktu pengembalian yang disepakati.' }}
          </p>
          <ul class="standard-rules">
            <li>Wajib menyertakan bukti foto kondisi fisik saat serah terima dan pengembalian.</li>
            <li>Deposit jaminan dicatat dalam transaksi dan disimulasikan kembali setelah unit diperiksa.</li>
            <li>Kerusakan fisik yang tidak tercatat pada foto awal menjadi tanggung jawab penyewa.</li>
          </ul>
        </section>

        <!-- Owner Profile Section (Clickable to Public Owner Profile) -->
        <section class="editorial-section">
          <span class="eyebrow">Pemilik Barang</span>
          <h2 class="section-heading">Informasi Pemilik</h2>
          <div class="owner-profile">
            <img
              :src="getAvatarUrl(product.owner_photo, 'OWNER')"
              alt="Owner"
              class="owner-img-lg"
              @error="e => handleImgError(e, getDefaultAvatar('OWNER'))"
            />
            <div class="owner-details">
              <div class="owner-name-row">
                <router-link :to="`/owner/${product.owner_id}`" class="owner-link">
                  {{ product.owner_name }}
                </router-link>
                <span v-if="product.owner_verification === 'verified'" class="badge badge-verified">
                  ✓ Terverifikasi
                </span>
              </div>
              <p class="owner-bio">{{ product.owner_bio || 'Pemilik terpercaya di komunitas SHARENA.' }}</p>
              <router-link :to="`/owner/${product.owner_id}`" class="owner-profile-cta">
                Lihat Profil & Koleksi Pemilik &rarr;
              </router-link>
            </div>
          </div>
        </section>

        <!-- Customer Reviews -->
        <section class="editorial-section">
          <div class="reviews-header">
            <div>
              <span class="eyebrow">Ulasan Terverifikasi</span>
              <h2 class="section-heading">Ulasan Penyewa ({{ product.reviews?.length || 0 }})</h2>
            </div>
            <div class="avg-score">
              <span class="score-num">★ {{ product.avg_rating }}</span>
              <span class="score-total">/ 5.0</span>
            </div>
          </div>

          <div v-if="!product.reviews || product.reviews.length === 0" class="no-reviews">
            <p>Belum ada ulasan untuk barang ini. Jadilah penyewa pertama.</p>
          </div>

          <div v-else class="reviews-list">
            <div v-for="rev in product.reviews" :key="rev.id" class="review-item">
              <div class="reviewer-header">
                <img
                  :src="getAvatarUrl(rev.reviewer_photo, 'RENTER')"
                  class="reviewer-avatar"
                  alt="Reviewer"
                  @error="e => handleImgError(e, getDefaultAvatar('RENTER'))"
                />
                <div class="reviewer-meta">
                  <div class="reviewer-name">{{ rev.reviewer_name }}</div>
                  <div class="review-date">{{ formatDate(rev.created_at) }}</div>
                </div>
                <div class="review-stars">
                  {{ '★'.repeat(rev.rating) }}{{ '☆'.repeat(5 - rev.rating) }}
                </div>
              </div>
              <p class="review-comment">{{ rev.comment }}</p>
            </div>
          </div>
        </section>
      </div>

      <!-- RIGHT COLUMN: Sticky Architectural Booking Panel -->
      <aside class="booking-sidebar">
        <div class="booking-panel">
          <div class="booking-price-header">
            <div class="daily-price">
              <span class="price-val">Rp {{ formatRupiah(product.price_per_day) }}</span>
              <span class="price-per">/ hari</span>
            </div>
            <div class="deposit-note">
              Deposit jaminan: Rp {{ formatRupiah(product.deposit_amount) }}
            </div>
          </div>

          <div v-if="dateCollisionWarning" class="alert-box alert-danger">
            <strong>Jadwal Tidak Tersedia</strong>
            <p>Barang ini sudah dibooking pada rentang tanggal tersebut. Pilih tanggal lain.</p>
          </div>

          <form @submit.prevent="submitBooking" class="booking-form">
            <div class="date-pickers-row">
              <div class="form-group flex-1">
                <label class="form-label">Tanggal Mulai</label>
                <input
                  v-model="bookingForm.startDate"
                  type="date"
                  :min="minDate"
                  class="form-input"
                  required
                  @change="calculateCalculation"
                />
              </div>

              <div class="form-group flex-1">
                <label class="form-label">Tanggal Selesai</label>
                <input
                  v-model="bookingForm.endDate"
                  :min="bookingForm.startDate || minDate"
                  type="date"
                  class="form-input"
                  required
                  @change="calculateCalculation"
                />
              </div>
            </div>

            <div class="form-group">
              <label class="form-label">Catatan untuk Pemilik (Opsional)</label>
              <textarea
                v-model="bookingForm.notes"
                placeholder="Keperluan penggunaan atau waktu serah terima..."
                rows="2"
                class="form-textarea"
              ></textarea>
            </div>

            <div class="calculation-breakdown">
              <div class="calc-row">
                <span>Durasi Sewa</span>
                <strong>{{ calculatedDuration }} Hari</strong>
              </div>

              <div class="calc-row">
                <span>Sewa ({{ calculatedDuration }} × Rp {{ formatRupiah(product.price_per_day) }})</span>
                <span>Rp {{ formatRupiah(calculatedRentalPrice) }}</span>
              </div>

              <div class="calc-row">
                <span>Deposit Jaminan (Simulasi)</span>
                <span>Rp {{ formatRupiah(product.deposit_amount) }}</span>
              </div>

              <div class="calc-divider"></div>

              <div class="calc-row total-row">
                <span>Total Estimasi Bayar</span>
                <span class="total-amount">Rp {{ formatRupiah(calculatedTotal) }}</span>
              </div>
            </div>

            <div class="agreement-box">
              <label class="checkbox-container">
                <input type="checkbox" v-model="agreementChecked" required />
                <span class="agreement-text">
                  Saya menyetujui <strong>Perjanjian Sewa Digital SHARENA</strong> dan berkomitmen menjaga kondisi barang.
                </span>
              </label>
            </div>

            <button
              type="submit"
              class="btn btn-primary w-full btn-lg"
              :disabled="submitting || dateCollisionWarning || !agreementChecked"
            >
              <span v-if="submitting">Memproses...</span>
              <span v-else>Ajukan Penyewaan</span>
            </button>
          </form>

          <div class="assurance-notes">
            <div>✓ Simulasi deposit dicatat dan dikembalikan setelah pengembalian barang.</div>
            <div>✓ Dokumentasi foto kondisi sebelum & sesudah mencegah sengketa.</div>
          </div>
        </div>
      </aside>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { api } from '../services/api';
import { useAuthStore } from '../stores/auth';
import { useToastStore } from '../stores/toast';
import { useTilt3D } from '../composables/useTilt3D';
import { getAvatarUrl, getDefaultAvatar, getProductImageUrl, handleImgError } from '../utils/media';

const route = useRoute();
const router = useRouter();
const auth = useAuthStore();
const toast = useToastStore();

const product = ref(null);
const loading = ref(true);
const submitting = ref(false);
const selectedImage = ref(null);
const agreementChecked = ref(true);

const {
  targetRef: galleryStageRef,
  tiltStyle: galleryStyle,
  onMouseMove: onGalleryMove,
  onMouseLeave: onGalleryLeave
} = useTilt3D({ maxTilt: 3.5, perspective: 1000, liftZ: 10, scale: 1.01 });

const today = new Date().toISOString().split('T')[0];
const minDate = today;

const bookingForm = reactive({
  startDate: '',
  endDate: '',
  notes: ''
});

function formatRupiah(val) {
  return Number(val || 0).toLocaleString('id-ID');
}

function formatDate(dateStr) {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
}

const dateCollisionWarning = computed(() => {
  if (!bookingForm.startDate || !bookingForm.endDate || !product.value?.booked_dates) {
    return false;
  }
  const s1 = new Date(bookingForm.startDate);
  const e1 = new Date(bookingForm.endDate);

  for (const b of product.value.booked_dates) {
    const s2 = new Date(b.start_date);
    const e2 = new Date(b.end_date);
    if (s1 <= e2 && e1 >= s2) {
      return true;
    }
  }
  return false;
});

const calculatedDuration = computed(() => {
  if (!bookingForm.startDate || !bookingForm.endDate) return 1;
  const s = new Date(bookingForm.startDate);
  const e = new Date(bookingForm.endDate);
  if (e < s) return 1;
  const diffTime = Math.abs(e.getTime() - s.getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
  return Math.max(1, diffDays);
});

const calculatedRentalPrice = computed(() => {
  if (!product.value) return 0;
  return calculatedDuration.value * parseFloat(product.value.price_per_day);
});

const calculatedTotal = computed(() => {
  if (!product.value) return 0;
  return calculatedRentalPrice.value + parseFloat(product.value.deposit_amount || 0);
});

function calculateCalculation() {
  if (bookingForm.startDate && !bookingForm.endDate) {
    bookingForm.endDate = bookingForm.startDate;
  }
}

async function loadProduct() {
  loading.value = true;
  try {
    const res = await api.products.getById(route.params.id);
    product.value = res.product;
    selectedImage.value = product.value.primary_image || product.value.images?.[0]?.image_url || '';

    const tmrw = new Date();
    tmrw.setDate(tmrw.getDate() + 1);
    const end = new Date(tmrw);
    end.setDate(end.getDate() + 2);

    bookingForm.startDate = tmrw.toISOString().split('T')[0];
    bookingForm.endDate = end.toISOString().split('T')[0];
  } catch (e) {
    console.error('Failed to load product', e);
  } finally {
    loading.value = false;
  }
}

async function submitBooking() {
  if (!auth.isAuthenticated) {
    toast.info('Silakan login terlebih dahulu untuk melakukan booking.');
    router.push({ name: 'Login', query: { redirect: route.fullPath } });
    return;
  }

  if (auth.user?.id === product.value?.owner_id) {
    toast.error('Anda tidak dapat menyewa barang milik sendiri!');
    return;
  }

  if (dateCollisionWarning.value) {
    toast.error('Jadwal sewa bertabrakan dengan booking lain yang sudah terkonfirmasi.');
    return;
  }

  submitting.value = true;
  try {
    const payload = {
      product_id: product.value.id,
      start_date: bookingForm.startDate,
      end_date: bookingForm.endDate,
      notes: bookingForm.notes
    };

    const res = await api.bookings.create(payload);
    toast.success('Permintaan sewa berhasil dikirimkan ke pemilik barang!');
    router.push(`/booking/${res.booking.id}`);
  } catch (error) {
    toast.error(error.message || 'Gagal mengajukan booking.');
  } finally {
    submitting.value = false;
  }
}

onMounted(() => {
  loadProduct();
});
</script>

<style scoped>
.product-detail-page {
  padding-top: 32px;
  padding-bottom: 88px;
}

.breadcrumb {
  display: flex;
  gap: 8px;
  font-size: 0.78rem;
  color: var(--muted);
  margin-bottom: 28px;
  flex-wrap: wrap;
}

.breadcrumb a {
  color: var(--ink);
  font-weight: 600;
}

.breadcrumb-active {
  color: var(--muted);
}

.empty-editorial {
  padding: 64px 0;
  text-align: center;
}

.detail-grid {
  display: grid;
  grid-template-columns: 1.25fr 0.75fr;
  gap: clamp(32px, 4vw, 64px);
  align-items: start;
}

/* STUDIO GALLERY */
.gallery-stage {
  margin-bottom: 36px;
}

.main-photo-box {
  position: relative;
  width: 100%;
  aspect-ratio: 16 / 11;
  background: var(--alabaster);
  border-radius: var(--radius-md);
  overflow: hidden;
  box-shadow: var(--shadow-md);
  transform-style: preserve-3d;
}

.main-photo {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.social-badge {
  position: absolute;
  top: 16px;
  left: 16px;
  background: var(--ink);
  color: var(--white);
  padding: 6px 12px;
  border-radius: 2px;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.thumbnail-strip {
  display: flex;
  gap: 10px;
  margin-top: 12px;
  overflow-x: auto;
}

.thumbnail-btn {
  width: 84px;
  height: 64px;
  border: 1px solid var(--line);
  border-radius: var(--radius-sm);
  overflow: hidden;
  padding: 0;
  cursor: pointer;
  background: var(--alabaster);
  opacity: 0.65;
  transition: opacity 0.2s, border-color 0.2s;
}

.thumbnail-btn.active,
.thumbnail-btn:hover {
  opacity: 1;
  border-color: var(--ink);
}

.thumbnail-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

/* EDITORIAL HEADER & SECTIONS */
.product-header-block {
  padding-bottom: 28px;
  border-bottom: 1px solid var(--line);
}

.meta-badges {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  margin-bottom: 14px;
}

.location-text {
  font-size: 0.82rem;
  color: var(--muted);
}

.product-title {
  font-size: clamp(1.6rem, 2.8vw, 2.25rem);
  font-weight: 800;
  margin-bottom: 14px;
}

.stats-row {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
  font-size: 0.88rem;
}

.rating-summary {
  display: flex;
  align-items: center;
  gap: 5px;
}

.muted {
  color: var(--muted);
}

.editorial-section {
  padding: 32px 0;
  border-bottom: 1px solid var(--line);
}

.section-heading {
  font-size: 1.25rem;
  font-weight: 700;
  margin: 6px 0 14px;
}

.description-text,
.rules-text {
  font-size: 0.96rem;
  color: var(--charcoal);
  line-height: 1.72;
}

.standard-rules {
  list-style: none;
  margin-top: 14px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.standard-rules li {
  padding-left: 16px;
  position: relative;
  font-size: 0.88rem;
  color: var(--muted);
}

.standard-rules li::before {
  content: '—';
  position: absolute;
  left: 0;
}

.owner-profile {
  display: flex;
  gap: 20px;
  align-items: flex-start;
}

.owner-img-lg {
  width: 64px;
  height: 64px;
  border-radius: 50%;
  object-fit: cover;
  filter: grayscale(15%);
  flex-shrink: 0;
}

.owner-name-row {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  margin-bottom: 6px;
}

.owner-link {
  font-family: var(--font-heading);
  font-size: 1.08rem;
  font-weight: 700;
  color: var(--ink);
  border-bottom: 1px solid transparent;
  transition: border-color 0.2s;
}

.owner-link:hover {
  border-bottom-color: var(--ink);
}

.owner-bio {
  font-size: 0.9rem;
  color: var(--muted);
  margin-bottom: 10px;
}

.owner-profile-cta {
  font-family: var(--font-heading);
  font-size: 0.82rem;
  font-weight: 700;
  color: var(--ink);
  text-decoration: underline;
}

.reviews-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  margin-bottom: 20px;
}

.score-num {
  font-family: var(--font-heading);
  font-size: 1.5rem;
  font-weight: 800;
}

.score-total {
  color: var(--muted);
  font-size: 0.9rem;
}

.reviews-list {
  display: flex;
  flex-direction: column;
}

.review-item {
  padding: 18px 0;
  border-top: 1px solid var(--line);
}

.reviewer-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 8px;
}

.reviewer-avatar {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  object-fit: cover;
}

.reviewer-meta {
  flex: 1;
}

.reviewer-name {
  font-size: 0.9rem;
  font-weight: 700;
}

.review-date {
  font-size: 0.76rem;
  color: var(--muted);
}

.review-stars {
  font-size: 0.88rem;
  color: var(--ink);
}

.review-comment {
  font-size: 0.92rem;
  color: var(--charcoal);
  line-height: 1.6;
}

/* STICKY BOOKING PANEL */
.booking-sidebar {
  position: sticky;
  top: 96px;
}

.booking-panel {
  background: var(--alabaster);
  border: 1px solid var(--line);
  border-radius: var(--radius-md);
  padding: 28px;
}

.booking-price-header {
  padding-bottom: 18px;
  margin-bottom: 20px;
  border-bottom: 1px solid var(--line);
}

.price-val {
  font-family: var(--font-heading);
  font-size: 1.75rem;
  font-weight: 800;
  color: var(--ink);
}

.price-per {
  font-size: 0.88rem;
  color: var(--muted);
  margin-left: 4px;
}

.deposit-note {
  font-size: 0.8rem;
  color: var(--muted);
  margin-top: 4px;
}

.alert-box {
  padding: 12px 14px;
  border-radius: var(--radius-sm);
  margin-bottom: 16px;
  font-size: 0.84rem;
}

.alert-danger {
  background: var(--danger-bg);
  color: var(--danger);
  border: 1px solid #FECACA;
}

.date-pickers-row {
  display: flex;
  gap: 12px;
}

.flex-1 {
  flex: 1;
}

.calculation-breakdown {
  background: var(--white);
  border: 1px solid var(--line);
  padding: 16px;
  border-radius: var(--radius-sm);
  margin-bottom: 18px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  font-size: 0.86rem;
}

.calc-row {
  display: flex;
  justify-content: space-between;
  gap: 12px;
}

.calc-divider {
  border-top: 1px solid var(--line);
}

.total-row {
  font-weight: 800;
  font-size: 0.96rem;
}

.agreement-box {
  margin-bottom: 18px;
}

.checkbox-container {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  cursor: pointer;
}

.agreement-text {
  font-size: 0.8rem;
  color: var(--charcoal);
  line-height: 1.45;
}

.w-full {
  width: 100%;
}

.assurance-notes {
  margin-top: 16px;
  padding-top: 14px;
  border-top: 1px solid var(--line);
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-size: 0.76rem;
  color: var(--muted);
}

@media (max-width: 960px) {
  .detail-grid {
    grid-template-columns: 1fr;
  }
  .booking-sidebar {
    position: static;
  }
}

@media (max-width: 560px) {
  .date-pickers-row {
    flex-direction: column;
    gap: 0;
  }
}
</style>
