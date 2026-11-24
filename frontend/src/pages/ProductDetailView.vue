<template>
  <div class="product-detail-page container">
    <!-- Breadcrumb -->
    <div class="breadcrumb">
      <router-link to="/">Beranda</router-link> &gt;
      <router-link to="/explore">Jelajahi</router-link> &gt;
      <router-link :to="`/explore?category=${product?.category_slug}`">{{ product?.category_name }}</router-link> &gt;
      <span class="breadcrumb-active">{{ product?.name }}</span>
    </div>

    <!-- Loading state -->
    <div v-if="loading" class="loading-layout">
      <div class="card skeleton" style="height: 450px; margin-bottom: 24px;"></div>
      <div class="card skeleton" style="height: 300px;"></div>
    </div>

    <!-- Error state -->
    <div v-else-if="!product" class="empty-state card">
      <h2>Barang Tidak Ditemukan</h2>
      <p>Barang yang Anda cari mungkin telah dihapus atau tidak aktif.</p>
      <router-link to="/explore" class="btn btn-primary">Kembali ke Katalog</router-link>
    </div>

    <!-- Product Content Layout -->
    <div v-else class="detail-grid">
      <!-- LEFT COLUMN: Gallery, Description, Owner, Reviews -->
      <div class="product-main-content">
        <!-- Photo Gallery -->
        <div class="gallery-wrapper card">
          <div class="main-photo-box">
            <img :src="selectedImage || product.primary_image" :alt="product.name" class="main-photo" />
            <span v-if="product.social_price" class="social-badge">🌱 Tarif Sosial Terverifikasi</span>
          </div>

          <!-- Thumbnails -->
          <div v-if="product.images?.length > 1" class="thumbnail-strip">
            <button
              v-for="img in product.images"
              :key="img.id"
              :class="['thumbnail-btn', { active: (selectedImage || product.primary_image) === img.image_url }]"
              @click="selectedImage = img.image_url"
            >
              <img :src="img.image_url" :alt="product.name" class="thumbnail-img" />
            </button>
          </div>
        </div>

        <!-- Product Header & Badges -->
        <div class="product-header-section card">
          <div class="category-row">
            <span class="badge badge-category">{{ product.category_name }}</span>
            <span class="badge badge-condition">Kondisi: {{ product.condition }}</span>
            <span class="location-badge">📍 {{ product.location }}</span>
          </div>

          <h1 class="product-title">{{ product.name }}</h1>

          <div class="stats-row">
            <div class="rating-badge">
              <span class="star">★</span>
              <strong>{{ parseFloat(product.avg_rating) > 0 ? product.avg_rating : 'Baru' }}</strong>
              <span class="reviews-count">({{ product.review_count || 0 }} ulasan)</span>
            </div>
            <span class="dot-sep">•</span>
            <div class="retail-est" title="Estimasi harga ritel unit baru">
              Est. Harga Beli: Rp {{ formatRupiah(product.est_retail_price) }}
            </div>
          </div>
        </div>

        <!-- Description -->
        <div class="info-section card">
          <h2 class="section-heading">Deskripsi Barang</h2>
          <div class="description-text">{{ product.description }}</div>
        </div>

        <!-- Rental Rules -->
        <div class="info-section card">
          <h2 class="section-heading">Aturan & Ketentuan Penyewaan</h2>
          <div class="rules-box">
            <div class="rules-text">
              {{ product.rules || 'Harap menjaga kebersihan dan kelayakan unit. Denda keterlambatan berlaku jika melebihi batas waktu pengembalian yang disepakati.' }}
            </div>
            <ul class="standard-rules">
              <li>Wajib menyertakan foto identitas resmi saat serah terima.</li>
              <li>Deposit jaminan dicatat dalam transaksi dan disimulasikan kembali setelah unit diperiksa.</li>
              <li>Segala kerusakan fisik yang tidak tercatat di awal menjadi tanggung jawab penyewa.</li>
            </ul>
          </div>
        </div>

        <!-- Owner Profile Card -->
        <div class="info-section card owner-card">
          <h2 class="section-heading">Informasi Pemilik Barang</h2>
          <div class="owner-profile">
            <img :src="product.owner_photo || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150'" alt="Owner" class="owner-img-lg" />
            <div class="owner-details">
              <div class="owner-name-row">
                <h3 class="owner-name-title">{{ product.owner_name }}</h3>
                <span v-if="product.owner_verification === 'verified'" class="badge badge-verified">
                  ✓ Terverifikasi
                </span>
              </div>
              <p class="owner-bio">{{ product.owner_bio || 'Pemilik terpercaya di komunitas SHARENA.' }}</p>
              <div class="owner-meta">
                <span>📍 {{ product.location }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Customer Reviews -->
        <div class="info-section card reviews-card">
          <div class="reviews-header">
            <h2 class="section-heading">Ulasan Penyewa ({{ product.reviews?.length || 0 }})</h2>
            <div class="avg-score">
              <span class="star-lg">★</span>
              <span class="score-num">{{ product.avg_rating }}</span>
              <span class="score-total">/ 5.0</span>
            </div>
          </div>

          <div v-if="!product.reviews || product.reviews.length === 0" class="no-reviews">
            <p>Belum ada ulasan untuk barang ini. Jadilah penyewa pertama!</p>
          </div>

          <div v-else class="reviews-list">
            <div v-for="rev in product.reviews" :key="rev.id" class="review-item">
              <div class="reviewer-header">
                <img :src="rev.reviewer_photo || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100'" class="reviewer-avatar" alt="Reviewer" />
                <div>
                  <div class="reviewer-name">{{ rev.reviewer_name }}</div>
                  <div class="review-date">{{ formatDate(rev.created_at) }}</div>
                </div>
                <div class="review-stars">
                  <span v-for="s in 5" :key="s" :class="['star-unit', { active: s <= rev.rating }]">★</span>
                </div>
              </div>
              <p class="review-comment">{{ rev.comment }}</p>
            </div>
          </div>
        </div>
      </div>

      <!-- RIGHT COLUMN: Sticky Booking Widget -->
      <div class="booking-sidebar">
        <div class="booking-card card">
          <!-- Pricing Header -->
          <div class="booking-price-header">
            <div class="daily-price">
              <span class="price-rp">Rp</span>
              <span class="price-val">{{ formatRupiah(product.price_per_day) }}</span>
              <span class="price-per">/ hari</span>
            </div>
            <div class="deposit-pill" title="Jaminan keamanan yang dikembalikan setelah rental">
              Deposit: Rp {{ formatRupiah(product.deposit_amount) }}
            </div>
          </div>

          <!-- Collision Warning if dates overlap -->
          <div v-if="dateCollisionWarning" class="alert-box alert-danger">
            ⚠️ <strong>Jadwal Tidak Tersedia!</strong>
            <p>Barang ini sudah dibooking pada tanggal tersebut. Silakan pilih rentang tanggal lain.</p>
          </div>

          <!-- Booking Form -->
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
                placeholder="Contoh: Keperluan syuting skripsi, penyerahan di stasiun jam 10 pagi..."
                rows="2"
                class="form-textarea"
              ></textarea>
            </div>

            <!-- Price Breakdown Calculation -->
            <div class="calculation-breakdown">
              <div class="calc-row">
                <span>Durasi Sewa</span>
                <strong>{{ calculatedDuration }} Hari</strong>
              </div>

              <div class="calc-row">
                <span>Biaya Sewa ({{ calculatedDuration }} × Rp {{ formatRupiah(product.price_per_day) }})</span>
                <span>Rp {{ formatRupiah(calculatedRentalPrice) }}</span>
              </div>

              <div class="calc-row">
                <span>Deposit Jaminan (Dikembalikan simulasi)</span>
                <span>Rp {{ formatRupiah(product.deposit_amount) }}</span>
              </div>

              <div class="calc-divider"></div>

              <div class="calc-row total-row">
                <span>Total Estimasi Bayar</span>
                <span class="total-amount">Rp {{ formatRupiah(calculatedTotal) }}</span>
              </div>
            </div>

            <!-- Agreement Checkbox -->
            <div class="agreement-box">
              <label class="checkbox-container">
                <input type="checkbox" v-model="agreementChecked" required />
                <span class="agreement-text">
                  Saya menyetujui <strong>Perjanjian Sewa Digital SHARENA</strong> dan berkomitmen menjaga kondisi barang.
                </span>
              </label>
            </div>

            <!-- Submit Button -->
            <button
              type="submit"
              class="btn btn-primary w-full btn-lg"
              :disabled="submitting || dateCollisionWarning || !agreementChecked"
            >
              <span v-if="submitting">Memproses...</span>
              <span v-else>Ajukan Penyewaan Sekarang</span>
            </button>
          </form>

          <!-- Safety assurance -->
          <div class="security-guarantee">
            <div class="guarantee-item">
              <span>🛡️</span>
              <div>
                <strong>Simulasi Deposit Terjamin</strong>
                <p>Deposit aman dicatat dalam sistem dan dikembalikan setelah konfirmasi barang.</p>
              </div>
            </div>
            <div class="guarantee-item">
              <span>📸</span>
              <div>
                <strong>Verifikasi Foto Kondisi</strong>
                <p>Foto bukti kondisi fisik sebelum & setelah penyewaan mencegah kesalahpahaman.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { api } from '../services/api';
import { useAuthStore } from '../stores/auth';
import { useToastStore } from '../stores/toast';

const route = useRoute();
const router = useRouter();
const auth = useAuthStore();
const toast = useToastStore();

const product = ref(null);
const loading = ref(true);
const submitting = ref(false);
const selectedImage = ref(null);
const agreementChecked = ref(true);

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

// Check date collision against product's active booked dates
const dateCollisionWarning = computed(() => {
  if (!bookingForm.startDate || !bookingForm.endDate || !product.value?.booked_dates) {
    return false;
  }
  const s1 = new Date(bookingForm.startDate);
  const e1 = new Date(bookingForm.endDate);

  for (const b of product.value.booked_dates) {
    const s2 = new Date(b.start_date);
    const e2 = new Date(b.end_date);
    // Overlap condition: s1 <= e2 AND e1 >= s2
    if (s1 <= e2 && e1 >= s2) {
      return true;
    }
  }
  return false;
});

// Duration calculation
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
    selectedImage.value = product.value.primary_image;

    // Default dates: tomorrow to +2 days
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
  padding-top: 24px;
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

.breadcrumb-active {
  color: var(--text-main);
  font-weight: 600;
}

.detail-grid {
  display: grid;
  grid-template-columns: 1fr 380px;
  gap: 32px;
  align-items: start;
}

/* GALLERY */
.gallery-wrapper {
  overflow: hidden;
  padding: 12px;
  margin-bottom: 24px;
}

.main-photo-box {
  position: relative;
  width: 100%;
  padding-top: 60%;
  border-radius: var(--radius-md);
  overflow: hidden;
  background: #f1f5f3;
}

.main-photo {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.social-badge {
  position: absolute;
  top: 14px;
  left: 14px;
  background: rgba(254, 243, 199, 0.95);
  backdrop-filter: blur(4px);
  color: #92400e;
  padding: 6px 14px;
  border-radius: 9999px;
  font-size: 0.82rem;
  font-weight: 700;
  box-shadow: var(--shadow-sm);
}

.thumbnail-strip {
  display: flex;
  gap: 12px;
  margin-top: 12px;
  overflow-x: auto;
  padding-bottom: 4px;
}

.thumbnail-btn {
  width: 80px;
  height: 60px;
  border-radius: 8px;
  overflow: hidden;
  border: 2px solid transparent;
  cursor: pointer;
  background: none;
  padding: 0;
}

.thumbnail-btn.active {
  border-color: var(--primary);
}

.thumbnail-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

/* PRODUCT HEADER */
.product-header-section {
  padding: 24px;
  margin-bottom: 24px;
}

.category-row {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 12px;
  flex-wrap: wrap;
}

.badge-category {
  background: var(--accent);
  color: var(--secondary);
}

.badge-condition {
  background: #e2e8f0;
  color: #334155;
}

.location-badge {
  font-size: 0.82rem;
  color: var(--text-muted);
}

.product-title {
  font-size: 1.85rem;
  font-weight: 800;
  margin-bottom: 14px;
  line-height: 1.25;
}

.stats-row {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 0.9rem;
}

.rating-badge {
  display: flex;
  align-items: center;
  gap: 4px;
}

.star {
  color: #f59e0b;
}

.reviews-count {
  color: var(--text-muted);
  font-size: 0.82rem;
}

.dot-sep {
  color: #cbd5e1;
}

.retail-est {
  color: var(--text-muted);
  font-size: 0.85rem;
}

/* INFO SECTIONS */
.info-section {
  padding: 24px;
  margin-bottom: 24px;
}

.section-heading {
  font-size: 1.25rem;
  font-weight: 700;
  margin-bottom: 16px;
  color: var(--text-main);
}

.description-text {
  font-size: 0.98rem;
  line-height: 1.7;
  color: #334155;
  white-space: pre-line;
}

.rules-box {
  background: #fafbfa;
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  padding: 16px;
}

.rules-text {
  font-size: 0.92rem;
  margin-bottom: 12px;
  color: #334155;
}

.standard-rules {
  padding-left: 20px;
  font-size: 0.85rem;
  color: var(--text-muted);
  display: flex;
  flex-direction: column;
  gap: 6px;
}

/* OWNER CARD */
.owner-profile {
  display: flex;
  align-items: center;
  gap: 20px;
}

.owner-img-lg {
  width: 72px;
  height: 72px;
  border-radius: 50%;
  object-fit: cover;
  border: 2px solid var(--accent);
}

.owner-details {
  flex: 1;
}

.owner-name-row {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 4px;
}

.owner-name-title {
  font-size: 1.15rem;
  font-weight: 700;
}

.owner-bio {
  font-size: 0.88rem;
  color: var(--text-muted);
  line-height: 1.4;
  margin-bottom: 8px;
}

.owner-meta {
  font-size: 0.82rem;
  color: var(--text-muted);
}

/* REVIEWS */
.reviews-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.avg-score {
  display: flex;
  align-items: baseline;
  gap: 4px;
}

.star-lg {
  color: #f59e0b;
  font-size: 1.3rem;
}

.score-num {
  font-size: 1.3rem;
  font-weight: 800;
  font-family: var(--font-heading);
}

.score-total {
  font-size: 0.82rem;
  color: var(--text-muted);
}

.reviews-list {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.review-item {
  padding-bottom: 16px;
  border-bottom: 1px solid var(--border);
}

.review-item:last-child {
  border-bottom: none;
  padding-bottom: 0;
}

.reviewer-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 8px;
}

.reviewer-avatar {
  width: 38px;
  height: 38px;
  border-radius: 50%;
  object-fit: cover;
}

.reviewer-name {
  font-weight: 600;
  font-size: 0.9rem;
}

.review-date {
  font-size: 0.75rem;
  color: var(--text-muted);
}

.review-stars {
  margin-left: auto;
  display: flex;
  gap: 2px;
}

.star-unit {
  color: #e2e8f0;
  font-size: 0.95rem;
}

.star-unit.active {
  color: #f59e0b;
}

.review-comment {
  font-size: 0.92rem;
  color: #334155;
  line-height: 1.5;
}

/* BOOKING SIDEBAR */
.booking-sidebar {
  position: sticky;
  top: 92px;
}

.booking-card {
  padding: 24px;
  box-shadow: var(--shadow-lg);
  border: 1.5px solid rgba(21, 150, 107, 0.25);
}

.booking-price-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 16px;
  border-bottom: 1px solid var(--border);
}

.daily-price {
  display: flex;
  align-items: baseline;
  gap: 4px;
}

.price-rp {
  font-size: 1rem;
  font-weight: 700;
  color: var(--primary);
}

.price-val {
  font-size: 1.7rem;
  font-weight: 800;
  font-family: var(--font-heading);
  color: var(--primary);
}

.price-per {
  font-size: 0.85rem;
  color: var(--text-muted);
}

.deposit-pill {
  font-size: 0.75rem;
  background: var(--accent);
  color: var(--secondary);
  font-weight: 600;
  padding: 4px 10px;
  border-radius: 9999px;
}

.alert-box {
  padding: 12px 14px;
  border-radius: var(--radius-md);
  margin-bottom: 16px;
  font-size: 0.85rem;
}

.alert-danger {
  background-color: var(--danger-bg);
  border: 1px solid #fecaca;
  color: #b91c1c;
}

.date-pickers-row {
  display: flex;
  gap: 12px;
}

.calculation-breakdown {
  background: #f8faf9;
  border-radius: var(--radius-md);
  padding: 14px 16px;
  margin-bottom: 20px;
  font-size: 0.88rem;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.calc-row {
  display: flex;
  justify-content: space-between;
  color: var(--text-main);
}

.calc-divider {
  height: 1px;
  background: var(--border);
  margin: 4px 0;
}

.total-row {
  font-weight: 700;
  font-size: 1rem;
}

.total-amount {
  color: var(--primary);
  font-size: 1.2rem;
  font-family: var(--font-heading);
}

.agreement-box {
  margin-bottom: 20px;
}

.agreement-text {
  font-size: 0.8rem;
  color: var(--text-muted);
  line-height: 1.35;
}

.security-guarantee {
  margin-top: 24px;
  padding-top: 18px;
  border-top: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.guarantee-item {
  display: flex;
  gap: 12px;
  font-size: 0.78rem;
  color: var(--text-muted);
}

.guarantee-item strong {
  display: block;
  color: var(--text-main);
  margin-bottom: 2px;
}

@media (max-width: 992px) {
  .detail-grid {
    grid-template-columns: 1fr;
  }
  .booking-sidebar {
    position: static;
  }
}
</style>
