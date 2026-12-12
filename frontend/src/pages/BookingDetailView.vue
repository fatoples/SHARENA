<template>
  <div class="booking-detail-page">
    <!-- Breadcrumb -->
    <div class="breadcrumb">
      <router-link :to="backRoute">{{ backLabel }}</router-link> /
      <span>Detail Booking #{{ booking?.booking_code || '...' }}</span>
    </div>

    <div v-if="loading" class="card skeleton" style="height: 400px;"></div>

    <div v-else-if="!booking" class="empty-state card">
      <h2>Booking Tidak Ditemukan</h2>
      <p>Data transaksi mungkin telah dihapus atau Anda tidak memiliki akses.</p>
      <router-link to="/" class="btn btn-primary">Kembali ke Beranda</router-link>
    </div>

    <div v-else class="booking-grid">
      <!-- LEFT: Timeline & Booking Information -->
      <div class="booking-main-col">
        <!-- Status Stepper Card -->
        <div class="stepper-card card">
          <div class="stepper-top">
            <div>
              <span class="booking-tag">Kode Transaksi: #{{ booking.booking_code }}</span>
              <h2 class="status-heading">Status: {{ formatStatus(booking.status) }}</h2>
            </div>
            <span :class="['badge', `badge-${booking.status.replace('_', '-')}`]">
              {{ formatStatus(booking.status) }}
            </span>
          </div>

          <!-- Stepper Visual -->
          <div class="stepper-track">
            <div
              v-for="(step, idx) in stepperSteps"
              :key="step.key"
              :class="['step-node', {
                done: isStepDone(step.key),
                active: booking.status === step.key
              }]"
            >
              <div class="node-circle">
                <span v-if="isStepDone(step.key)">✓</span>
                <span v-else>{{ idx + 1 }}</span>
              </div>
              <span class="node-label">{{ step.label }}</span>
            </div>
          </div>
        </div>

        <!-- Product Summary Card -->
        <div class="product-summary-card card">
          <img :src="getProductImageUrl(booking.product_image)" :alt="booking.product_name" class="summary-img" @error="e => handleImgError(e)" />
          <div class="summary-info">
            <h3 class="summary-title">
              <router-link :to="`/product/${booking.product_slug || booking.product_id}`">
                {{ booking.product_name }}
              </router-link>
            </h3>
            <div class="summary-meta">
              <span>📍 {{ booking.product_location }}</span>
              <span class="dot">•</span>
              <span>Kondisi Awal: {{ booking.product_condition }}</span>
            </div>
            <div class="summary-dates">
              <div class="date-block">
                <span class="date-lbl">Mulai Sewa</span>
                <strong>{{ formatDate(booking.start_date) }}</strong>
              </div>
              <div class="date-arrow">&rarr;</div>
              <div class="date-block">
                <span class="date-lbl">Selesai Sewa</span>
                <strong>{{ formatDate(booking.end_date) }}</strong>
              </div>
              <div class="duration-block">
                <span class="date-lbl">Durasi</span>
                <strong>{{ booking.duration }} Hari</strong>
              </div>
            </div>
          </div>
        </div>

        <!-- Participants Card: Owner & Renter -->
        <div class="participants-card card">
          <h3 class="section-title">Pihak yang Terlibat</h3>
          <div class="participants-grid">
            <div class="participant-item">
              <span class="part-role">Pemilik Barang (Owner)</span>
              <div class="part-user">
                <img :src="getAvatarUrl(booking.owner_photo, 'OWNER')" class="part-avatar" alt="Owner" @error="e => handleImgError(e, getDefaultAvatar('OWNER'))" />
                <div>
                  <strong>{{ booking.owner_name }}</strong>
                  <div class="part-contact">📧 {{ booking.owner_email }}</div>
                  <div class="part-contact" v-if="booking.owner_phone">📱 {{ booking.owner_phone }}</div>
                </div>
              </div>
            </div>

            <div class="participant-item">
              <span class="part-role">Penyewa (Renter)</span>
              <div class="part-user">
                <img :src="getAvatarUrl(booking.renter_photo, 'RENTER')" class="part-avatar" alt="Renter" @error="e => handleImgError(e, getDefaultAvatar('RENTER'))" />
                <div>
                  <strong>{{ booking.renter_name }}</strong>
                  <div class="part-contact">📧 {{ booking.renter_email }}</div>
                  <div class="part-contact" v-if="booking.renter_phone">📱 {{ booking.renter_phone }}</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Product Condition Reports (Before & After photos) -->
        <div class="condition-reports-card card">
          <div class="reports-header">
            <h3 class="section-title">Bukti Foto Kondisi Barang</h3>
            <span class="sub-help">Mencegah sengketa kondisi fisik barang</span>
          </div>

          <div v-if="!booking.condition_reports || booking.condition_reports.length === 0" class="empty-reports">
            <p>Belum ada dokumentasi foto kondisi fisik yang diunggah.</p>
          </div>

          <div v-else class="reports-grid">
            <div v-for="rep in booking.condition_reports" :key="rep.id" class="report-item card">
              <img :src="rep.photo_url" class="report-img" alt="Condition Report" />
              <div class="report-body">
                <span class="badge" :class="rep.report_type === 'before_handover' ? 'badge-approved' : 'badge-completed'">
                  {{ rep.report_type === 'before_handover' ? '📸 Sebelum Serah Terima' : '📦 Saat Pengembalian' }}
                </span>
                <p class="report-desc">{{ rep.description }}</p>
                <div class="report-author">Oleh: {{ rep.submitted_by_name }} • {{ formatDate(rep.created_at) }}</div>
              </div>
            </div>
          </div>
        </div>

        <!-- Digital Rental Agreement -->
        <div class="agreement-card card">
          <h3 class="section-title">Perjanjian Sewa Digital SHARENA</h3>
          <div class="agreement-content">
            {{ booking.agreement?.agreement_text || 'Perjanjian sewa standar SHARENA disepakati oleh kedua belah pihak.' }}
          </div>
          <div class="signatures-row">
            <span class="sig-badge">✓ Disetujui Penyewa ({{ booking.renter_name }})</span>
            <span class="sig-badge">✓ Disetujui Pemilik ({{ booking.owner_name }})</span>
          </div>
        </div>

        <!-- Status Change History -->
        <div class="history-card card">
          <h3 class="section-title">Riwayat Perubahan Status</h3>
          <div v-if="!booking.status_history || booking.status_history.length === 0" class="empty-reports">
            <p>Belum ada riwayat perubahan status tercatat.</p>
          </div>
          <div v-else class="history-timeline">
            <div v-for="item in booking.status_history" :key="item.id" class="history-item">
              <div class="history-dot"></div>
              <div class="history-body">
                <div class="history-top">
                  <span :class="['badge', `badge-${item.status.replace('_', '-')}`]">{{ formatStatus(item.status) }}</span>
                  <span class="history-date">{{ formatDateTime(item.created_at) }}</span>
                </div>
                <p class="history-note">{{ item.notes }}</p>
                <div v-if="item.changed_by_name" class="history-actor">Oleh: {{ item.changed_by_name }}</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- RIGHT: Payment Summary & Action Panel -->
      <div class="booking-sidebar-col">
        <!-- Action Buttons Card -->
        <div class="action-panel-card card">
          <h3 class="panel-title">Tindakan Transaksi</h3>

          <!-- 1. Owner approves / rejects pending -->
          <div v-if="booking.status === 'pending' && (isOwner || isAdmin)" class="action-group">
            <p class="action-instruction">Penyewa telah mengajukan permohonan sewa. Silakan setujui atau tolak.</p>
            <button class="btn btn-primary w-full mb-2" @click="updateStatus('approved')">
              ✓ Setujui Permintaan Booking
            </button>
            <button class="btn btn-danger w-full btn-sm" @click="updateStatus('rejected')">
              ✕ Tolak Permintaan
            </button>
          </div>

          <!-- 2. Renter pays simulation when approved / awaiting_payment -->
          <div v-if="['approved', 'awaiting_payment'].includes(booking.status) && (isRenter || isAdmin)" class="action-group">
            <p class="action-instruction">Booking telah disetujui! Lakukan pembayaran simulasi untuk mengamankan barang.</p>
            <button class="btn btn-primary w-full btn-lg" @click="showPaymentModal = true">
              💳 Lakukan Pembayaran Simulasi
            </button>
          </div>

          <!-- 3. Owner confirms handover when paid -->
          <div v-if="booking.status === 'paid' && (isOwner || isAdmin)" class="action-group">
            <p class="action-instruction">Pembayaran simulasi telah diterima. Serahkan unit ke penyewa untuk memulai masa rental.</p>
            <button class="btn btn-primary w-full" @click="showHandoverModal = true">
              🤝 Konfirmasi Serah Terima Barang
            </button>
          </div>

          <!-- 4. Renter requests return when ongoing -->
          <div v-if="booking.status === 'ongoing' && (isRenter || isAdmin)" class="action-group">
            <p class="action-instruction">Masa sewa sedang berjalan. Jika sudah selesai, ajukan pengembalian barang.</p>
            <button class="btn btn-primary w-full" @click="showReturnModal = true">
              📦 Ajukan Pengembalian Barang
            </button>
          </div>

          <!-- 5. Owner confirms return when return_requested -->
          <div v-if="booking.status === 'return_requested' && (isOwner || isAdmin)" class="action-group">
            <p class="action-instruction">Penyewa telah mengembalikan barang. Periksa kondisi unit dan selesaikan transaksi.</p>
            <button class="btn btn-primary w-full btn-lg" @click="updateStatus('completed')">
              ✅ Konfirmasi Barang Kembali & Selesaikan
            </button>
          </div>

          <!-- 6. Review button if completed and renter hasn't reviewed -->
          <div v-if="booking.status === 'completed' && isRenter && !booking.review" class="action-group">
            <p class="action-instruction">Transaksi selesai! Berikan ulasan untuk membantu komunitas SHARENA.</p>
            <button class="btn btn-primary w-full" @click="showReviewModal = true">
              ⭐ Tulis Ulasan & Rating
            </button>
          </div>

          <!-- Already reviewed notice -->
          <div v-if="booking.review" class="alert-box alert-success">
            ⭐ <strong>Ulasan Anda:</strong> {{ booking.review.rating }}/5
            <p>"{{ booking.review.comment }}"</p>
          </div>

          <!-- Cancel button for pending / approved / awaiting_payment -->
          <div v-if="['pending', 'approved', 'awaiting_payment'].includes(booking.status) && (isRenter || isOwner || isAdmin)" class="dispute-action-box">
            <button class="btn-text-danger" @click="showCancelConfirm = true">
              ✕ Batalkan Booking Ini
            </button>
          </div>

          <!-- Dispute button -->
          <div v-if="['ongoing', 'return_requested', 'disputed'].includes(booking.status)" class="dispute-action-box">
            <button class="btn-text-danger" @click="showDisputeModal = true">
              ⚠️ Laporkan Kendala / Ajukan Sengketa
            </button>
          </div>
        </div>

        <!-- Financial Summary Card -->
        <div class="billing-card card">
          <h3 class="panel-title">Rincian Pembayaran</h3>

          <div class="billing-list">
            <div class="bill-row">
              <span>Sewa ({{ booking.duration }} Hari)</span>
              <strong>Rp {{ formatRupiah(booking.rental_price) }}</strong>
            </div>

            <div class="bill-row">
              <span>Deposit Jaminan</span>
              <strong>Rp {{ formatRupiah(booking.deposit_amount) }}</strong>
            </div>

            <div class="calc-divider"></div>

            <div class="bill-row total-bill-row">
              <span>Total Pembayaran</span>
              <strong class="total-price-text">Rp {{ formatRupiah(booking.total_amount) }}</strong>
            </div>
          </div>

          <!-- Deposit status tag -->
          <div class="deposit-status-box">
            <div class="dep-status-lbl">Status Deposit:</div>
            <span v-if="booking.payments?.[0]?.refund_deposit_status === 'refunded'" class="badge badge-completed">
              ✓ Telah Dikembalikan (Simulasi)
            </span>
            <span v-else class="badge badge-pending">
              🔒 Ditahan Sementara
            </span>
          </div>

          <!-- Payment history log -->
          <div v-if="booking.payments?.length > 0" class="payment-logs">
            <div class="logs-title">Riwayat Pembayaran:</div>
            <div v-for="pay in booking.payments" :key="pay.id" class="pay-log-item">
              <div>
                <strong>{{ pay.payment_method }}</strong>
                <div class="pay-ref">Ref: {{ pay.transaction_reference }}</div>
              </div>
              <span class="pay-status-done">Lunas</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- MODAL 1: PAYMENT SIMULATION -->
    <div v-if="showPaymentModal" class="modal-overlay" @click.self="showPaymentModal = false">
      <div class="modal-content">
        <h2>Simulasi Pembayaran SHARENA</h2>
        <p class="modal-sub">Ini adalah simulasi pembayaran untuk keperluan demonstrasi akademik.</p>

        <div class="modal-billing-preview">
          <div>Total Tagihan:</div>
          <div class="modal-big-price">Rp {{ formatRupiah(booking.total_amount) }}</div>
        </div>

        <div class="form-group">
          <label class="form-label">Pilih Metode Pembayaran Simulasi</label>
          <select v-model="selectedPaymentMethod" class="form-select">
            <option value="Transfer BCA Virtual Account (Simulasi)">BCA Virtual Account (Simulasi)</option>
            <option value="Mandiri Livin Virtual Account (Simulasi)">Mandiri Virtual Account (Simulasi)</option>
            <option value="QRIS Nasional (Simulasi)">QRIS Instant (Simulasi)</option>
            <option value="GoPay / ShopeePay (Simulasi)">GoPay / ShopeePay (Simulasi)</option>
          </select>
        </div>

        <div class="alert-box alert-info">
          ℹ️ Simulasi: Dana tidak akan ditarik dari rekening asli Anda. Sistem akan mencatat transaksi sebagai 'PAID' dan mengirimkan notifikasi ke pemilik barang.
        </div>

        <div class="modal-actions">
          <button class="btn btn-outline" @click="showPaymentModal = false">Batal</button>
          <button class="btn btn-primary" :disabled="submittingAction" @click="handleSimulatePayment">
            Konfirmasi Pembayaran Simulasi
          </button>
        </div>
      </div>
    </div>

    <!-- MODAL 2: HANDOVER (BEFORE PHOTO) -->
    <div v-if="showHandoverModal" class="modal-overlay" @click.self="showHandoverModal = false">
      <div class="modal-content">
        <h2>Konfirmasi Penyerahan Barang</h2>
        <p class="modal-sub">Dokumentasikan kondisi fisik barang saat diserahkan ke penyewa.</p>

        <div class="form-group">
          <label class="form-label">Foto Bukti Kondisi Fisik (Upload atau URL)</label>
          <label class="btn btn-outline btn-sm mb-2 upload-label-btn">
            <span>{{ uploadingPhoto ? 'Mengunggah...' : '📤 Unggah Foto Kondisi' }}</span>
            <input type="file" accept="image/*" class="hidden-file" @change="e => handlePhotoUpload(e, 'handover')" :disabled="uploadingPhoto" />
          </label>
          <input
            v-model="handoverPhoto"
            type="text"
            class="form-input"
            placeholder="/uploads/... atau /images/products/..."
            required
          />
        </div>

        <div class="form-group">
          <label class="form-label">Catatan Kondisi</label>
          <input
            v-model="handoverNote"
            type="text"
            class="form-input"
            placeholder="Contoh: Unit mulus tanpa lecet, lensa jernih, baterai 100%."
          />
        </div>

        <div class="modal-actions">
          <button class="btn btn-outline" @click="showHandoverModal = false">Batal</button>
          <button class="btn btn-primary" :disabled="submittingAction" @click="handleConfirmHandover">
            Konfirmasi Serah Terima & Mulai Sewa
          </button>
        </div>
      </div>
    </div>

    <!-- MODAL 3: RETURN REQUEST (AFTER PHOTO) -->
    <div v-if="showReturnModal" class="modal-overlay" @click.self="showReturnModal = false">
      <div class="modal-content">
        <h2>Ajukan Pengembalian Barang</h2>
        <p class="modal-sub">Dokumentasikan foto kondisi barang setelah selesai Anda gunakan.</p>

        <div class="form-group">
          <label class="form-label">Foto Bukti Kondisi Saat Dikembalikan (Upload atau URL)</label>
          <label class="btn btn-outline btn-sm mb-2 upload-label-btn">
            <span>{{ uploadingPhoto ? 'Mengunggah...' : '📤 Unggah Foto Pengembalian' }}</span>
            <input type="file" accept="image/*" class="hidden-file" @change="e => handlePhotoUpload(e, 'return')" :disabled="uploadingPhoto" />
          </label>
          <input
            v-model="returnPhoto"
            type="text"
            class="form-input"
            placeholder="/uploads/... atau /images/products/..."
            required
          />
        </div>

        <div class="form-group">
          <label class="form-label">Catatan Pengembalian</label>
          <input
            v-model="returnNote"
            type="text"
            class="form-input"
            placeholder="Contoh: Barang sudah dibersihkan, aksesoris lengkap seperti saat diterima."
          />
        </div>

        <div class="modal-actions">
          <button class="btn btn-outline" @click="showReturnModal = false">Batal</button>
          <button class="btn btn-primary" :disabled="submittingAction" @click="handleRequestReturn">
            Ajukan Pengembalian ke Pemilik
          </button>
        </div>
      </div>
    </div>

    <!-- MODAL 4: REVIEW & RATING -->
    <div v-if="showReviewModal" class="modal-overlay" @click.self="showReviewModal = false">
      <div class="modal-content">
        <h2>Berikan Ulasan & Rating</h2>
        <p class="modal-sub">Bagikan pengalaman rental Anda untuk membantu penyewa lain.</p>

        <div class="form-group">
          <label class="form-label">Rating Kepuasan</label>
          <div class="star-rating-select">
            <span
              v-for="s in 5"
              :key="s"
              :class="['star-pick', { selected: s <= reviewRating }]"
              @click="reviewRating = s"
            >
              ★
            </span>
          </div>
        </div>

        <div class="form-group">
          <label class="form-label">Ulasan Anda</label>
          <textarea
            v-model="reviewComment"
            rows="3"
            class="form-textarea"
            placeholder="Ceritakan kondisi barang, keramahan pemilik, dan kepuasan Anda..."
            required
          ></textarea>
        </div>

        <div class="modal-actions">
          <button class="btn btn-outline" @click="showReviewModal = false">Batal</button>
          <button class="btn btn-primary" :disabled="submittingAction" @click="handleSubmitReview">
            Kirimkan Ulasan
          </button>
        </div>
      </div>
    </div>

    <!-- MODAL 5: DISPUTE -->
    <div v-if="showDisputeModal" class="modal-overlay" @click.self="showDisputeModal = false">
      <div class="modal-content">
        <h2>Laporkan Kendala / Sengketa</h2>
        <p class="modal-sub">Tim Administrator SHARENA akan menengahi dan memverifikasi laporan Anda.</p>

        <div class="form-group">
          <label class="form-label">Deskripsi Kendala</label>
          <textarea
            v-model="disputeDesc"
            rows="3"
            class="form-textarea"
            placeholder="Jelaskan kendala fisik, ketidaksesuaian barang, atau keterlambatan yang terjadi..."
            required
          ></textarea>
        </div>

        <div class="form-group">
          <label class="form-label">Foto Bukti Pendukung (Upload atau URL)</label>
          <label class="btn btn-outline btn-sm mb-2 upload-label-btn">
            <span>{{ uploadingPhoto ? 'Mengunggah...' : '📤 Unggah Bukti Foto' }}</span>
            <input type="file" accept="image/*" class="hidden-file" @change="e => handlePhotoUpload(e, 'dispute')" :disabled="uploadingPhoto" />
          </label>
          <input
            v-model="disputeEvidence"
            type="text"
            class="form-input"
            placeholder="/uploads/... atau /images/products/..."
          />
        </div>

        <div class="modal-actions">
          <button class="btn btn-outline" @click="showDisputeModal = false">Batal</button>
          <button class="btn btn-danger" :disabled="submittingAction" @click="handleFileDispute">
            Kirimkan Pengaduan ke Admin
          </button>
        </div>
      </div>
    </div>

    <ConfirmModal
      :show="showCancelConfirm"
      title="Batalkan Booking?"
      :message="`Apakah Anda yakin ingin membatalkan transaksi #${booking?.booking_code}?`"
      confirmText="Ya, Batalkan"
      :danger="true"
      :loading="submittingAction"
      @confirm="handleCancelBooking"
      @cancel="showCancelConfirm = false"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { api } from '../services/api';
import { useAuthStore } from '../stores/auth';
import { useToastStore } from '../stores/toast';
import ConfirmModal from '../components/ConfirmModal.vue';
import { getAvatarUrl, getDefaultAvatar, getProductImageUrl, handleImgError } from '../utils/media';

const route = useRoute();
const auth = useAuthStore();
const toast = useToastStore();

const booking = ref(null);
const loading = ref(true);
const submittingAction = ref(false);

// Modals
const showPaymentModal = ref(false);
const showHandoverModal = ref(false);
const showReturnModal = ref(false);
const showReviewModal = ref(false);
const showDisputeModal = ref(false);
const showCancelConfirm = ref(false);
const uploadingPhoto = ref(false);

const selectedPaymentMethod = ref('Transfer BCA Virtual Account (Simulasi)');
const handoverPhoto = ref('/images/products/product-placeholder.png');
const handoverNote = ref('');
const returnPhoto = ref('/images/products/product-placeholder.png');
const returnNote = ref('');
const reviewRating = ref(5);
const reviewComment = ref('');
const disputeDesc = ref('');
const disputeEvidence = ref('');

const isOwner = computed(() => auth.user?.id === booking.value?.owner_id);
const isRenter = computed(() => auth.user?.id === booking.value?.renter_id);
const isAdmin = computed(() => auth.user?.role === 'ADMIN');

const backRoute = computed(() => {
  if (auth.role === 'ADMIN') return '/admin/bookings';
  if (auth.role === 'OWNER') return '/dashboard/owner/requests';
  return '/dashboard/renter/bookings';
});

const backLabel = computed(() => {
  if (auth.role === 'ADMIN') return 'Manajemen Booking';
  if (auth.role === 'OWNER') return 'Permintaan Booking';
  return 'Penyewaan Saya';
});

const stepperSteps = [
  { key: 'pending', label: 'Pengajuan' },
  { key: 'approved', label: 'Disetujui' },
  { key: 'paid', label: 'Dibayar' },
  { key: 'ongoing', label: 'Sewa Berjalan' },
  { key: 'return_requested', label: 'Pengembalian' },
  { key: 'completed', label: 'Selesai' }
];

const stepOrder = ['pending', 'approved', 'awaiting_payment', 'paid', 'ongoing', 'return_requested', 'completed'];

function isStepDone(stepKey) {
  if (!booking.value) return false;
  const currentIdx = stepOrder.indexOf(booking.value.status);
  const targetIdx = stepOrder.indexOf(stepKey);
  return currentIdx >= targetIdx && currentIdx !== -1;
}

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

function formatDateTime(dateStr) {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

async function handlePhotoUpload(event, target) {
  const file = event.target.files?.[0];
  if (!file) return;
  uploadingPhoto.value = true;
  try {
    const res = await api.uploads.uploadImage(file);
    if (target === 'handover') handoverPhoto.value = res.url;
    if (target === 'return') returnPhoto.value = res.url;
    if (target === 'dispute') disputeEvidence.value = res.url;
    toast.success('Foto bukti berhasil diunggah!');
  } catch (e) {
    toast.error(e.message || 'Gagal mengunggah foto.');
  } finally {
    uploadingPhoto.value = false;
  }
}

async function handleCancelBooking() {
  submittingAction.value = true;
  try {
    await api.bookings.updateStatus(booking.value.id, { status: 'cancelled' });
    toast.success('Booking berhasil dibatalkan.');
    showCancelConfirm.value = false;
    await loadBooking();
  } catch (e) {
    toast.error(e.message || 'Gagal membatalkan booking.');
  } finally {
    submittingAction.value = false;
  }
}

function formatStatus(st) {
  const map = {
    pending: 'Menunggu Persetujuan',
    approved: 'Disetujui',
    rejected: 'Ditolak',
    awaiting_payment: 'Menunggu Pembayaran',
    paid: 'Sudah Dibayar',
    ongoing: 'Masa Sewa Berjalan',
    return_requested: 'Pengembalian Diajukan',
    completed: 'Sewa Selesai',
    cancelled: 'Dibatalkan',
    disputed: 'Dalam Sengketa'
  };
  return map[st] || st;
}

async function loadBooking() {
  loading.value = true;
  try {
    const res = await api.bookings.getById(route.params.id);
    booking.value = res.booking;
  } catch (e) {
    console.error('Failed to load booking', e);
  } finally {
    loading.value = false;
  }
}

async function updateStatus(newStatus) {
  try {
    await api.bookings.updateStatus(booking.value.id, { status: newStatus });
    toast.success(`Status berhasil diubah menjadi '${formatStatus(newStatus)}'.`);
    await loadBooking();
  } catch (e) {
    toast.error(e.message || 'Gagal mengubah status.');
  }
}

async function handleSimulatePayment() {
  submittingAction.value = true;
  try {
    await api.payments.simulate({
      booking_id: booking.value.id,
      payment_method: selectedPaymentMethod.value
    });
    toast.success('Pembayaran simulasi berhasil diselesaikan!');
    showPaymentModal.value = false;
    await loadBooking();
  } catch (e) {
    toast.error(e.message || 'Pembayaran simulasi gagal.');
  } finally {
    submittingAction.value = false;
  }
}

async function handleConfirmHandover() {
  submittingAction.value = true;
  try {
    await api.bookings.updateStatus(booking.value.id, {
      status: 'ongoing',
      condition_photo: handoverPhoto.value,
      condition_description: handoverNote.value
    });
    toast.success('Serah terima barang berhasil dikonfirmasi!');
    showHandoverModal.value = false;
    await loadBooking();
  } catch (e) {
    toast.error(e.message || 'Gagal konfirmasi serah terima.');
  } finally {
    submittingAction.value = false;
  }
}

async function handleRequestReturn() {
  submittingAction.value = true;
  try {
    await api.bookings.updateStatus(booking.value.id, {
      status: 'return_requested',
      condition_photo: returnPhoto.value,
      condition_description: returnNote.value
    });
    toast.success('Permintaan pengembalian berhasil dikirim ke pemilik!');
    showReturnModal.value = false;
    await loadBooking();
  } catch (e) {
    toast.error(e.message || 'Gagal mengajukan pengembalian.');
  } finally {
    submittingAction.value = false;
  }
}

async function handleSubmitReview() {
  submittingAction.value = true;
  try {
    await api.reviews.create({
      booking_id: booking.value.id,
      rating: reviewRating.value,
      comment: reviewComment.value
    });
    toast.success('Ulasan Anda berhasil dikirimkan. Terima kasih!');
    showReviewModal.value = false;
    await loadBooking();
  } catch (e) {
    toast.error(e.message || 'Gagal mengirimkan ulasan.');
  } finally {
    submittingAction.value = false;
  }
}

async function handleFileDispute() {
  submittingAction.value = true;
  try {
    await api.bookings.fileDispute(booking.value.id, {
      description: disputeDesc.value,
      evidence_url: disputeEvidence.value
    });
    toast.warning('Pengaduan sengketa telah diteruskan ke Admin SHARENA.');
    showDisputeModal.value = false;
    await loadBooking();
  } catch (e) {
    toast.error(e.message || 'Gagal mendaftarkan sengketa.');
  } finally {
    submittingAction.value = false;
  }
}

onMounted(() => {
  loadBooking();
});
</script>

<style scoped>
.booking-detail-page {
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

.booking-grid {
  display: grid;
  grid-template-columns: 1fr 360px;
  gap: 28px;
  align-items: start;
}

/* STEPPER */
.stepper-card {
  padding: 24px;
  margin-bottom: 24px;
}

.stepper-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.booking-tag {
  font-size: 0.78rem;
  color: var(--text-muted);
  font-weight: 700;
}

.status-heading {
  font-size: 1.4rem;
  font-weight: 800;
  margin-top: 2px;
}

.stepper-track {
  display: flex;
  justify-content: space-between;
  position: relative;
  overflow-x: auto;
  padding-bottom: 8px;
}

.step-node {
  display: flex;
  flex-direction: column;
  align-items: center;
  position: relative;
  z-index: 1;
  min-width: 70px;
}

.node-circle {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: var(--alabaster);
  color: var(--muted);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.82rem;
  font-weight: 700;
  margin-bottom: 6px;
  border: 1px solid var(--line);
  transition: all 0.3s;
}

.step-node.done .node-circle {
  background: var(--ink);
  border-color: var(--ink);
  color: var(--white);
}

.step-node.active .node-circle {
  border-color: var(--ink);
  color: var(--ink);
  background: var(--white);
  border-width: 2px;
}

.node-label {
  font-size: 0.72rem;
  font-weight: 600;
  color: var(--muted);
  text-align: center;
}

.step-node.active .node-label {
  color: var(--ink);
  font-weight: 700;
}

/* PRODUCT SUMMARY */
.product-summary-card {
  padding: 20px;
  display: flex;
  gap: 20px;
  margin-bottom: 24px;
}

.summary-img {
  width: 120px;
  height: 100px;
  border-radius: 10px;
  object-fit: cover;
}

.summary-info {
  flex: 1;
}

.summary-title a {
  font-size: 1.2rem;
  font-weight: 700;
  color: var(--text-main);
}

.summary-meta {
  font-size: 0.82rem;
  color: var(--text-muted);
  margin: 4px 0 12px;
}

.summary-dates {
  display: flex;
  align-items: center;
  gap: 16px;
  background: #f8faf9;
  padding: 10px 14px;
  border-radius: var(--radius-md);
  font-size: 0.82rem;
}

.date-block {
  display: flex;
  flex-direction: column;
}

.date-lbl {
  font-size: 0.7rem;
  color: var(--text-muted);
}

.date-arrow {
  color: var(--text-muted);
  font-weight: bold;
}

.duration-block {
  margin-left: auto;
  text-align: right;
}

/* PARTICIPANTS */
.participants-card {
  padding: 24px;
  margin-bottom: 24px;
}

.section-title {
  font-size: 1.15rem;
  font-weight: 700;
  margin-bottom: 16px;
}

.participants-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
}

.participant-item {
  background: #fafbfa;
  border: 1px solid var(--border);
  padding: 16px;
  border-radius: var(--radius-md);
}

.part-role {
  display: block;
  font-size: 0.75rem;
  font-weight: 700;
  color: var(--text-muted);
  text-transform: uppercase;
  margin-bottom: 10px;
}

.part-user {
  display: flex;
  align-items: center;
  gap: 12px;
}

.part-avatar {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  object-fit: cover;
}

.part-contact {
  font-size: 0.78rem;
  color: var(--text-muted);
}

/* CONDITION REPORTS */
.condition-reports-card {
  padding: 24px;
  margin-bottom: 24px;
}

.reports-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.sub-help {
  font-size: 0.78rem;
  color: var(--text-muted);
}

.reports-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.report-item {
  overflow: hidden;
}

.report-img {
  width: 100%;
  height: 140px;
  object-fit: cover;
}

.report-body {
  padding: 12px;
}

.report-desc {
  font-size: 0.85rem;
  color: #334155;
  margin: 6px 0;
}

.report-author {
  font-size: 0.72rem;
  color: var(--text-muted);
}

/* AGREEMENT */
.agreement-card {
  padding: 20px 24px;
  margin-bottom: 24px;
}

.agreement-content {
  font-size: 0.85rem;
  color: var(--text-muted);
  line-height: 1.5;
  background: #f8faf9;
  padding: 12px 16px;
  border-radius: var(--radius-md);
  margin-bottom: 12px;
}

.signatures-row {
  display: flex;
  gap: 16px;
  flex-wrap: wrap;
}

.sig-badge {
  font-size: 0.78rem;
  color: #065f46;
  font-weight: 600;
}

/* SIDEBAR ACTIONS */
.action-panel-card {
  padding: 24px;
  margin-bottom: 20px;
  box-shadow: var(--shadow-md);
}

.panel-title {
  font-size: 1.1rem;
  font-weight: 700;
  margin-bottom: 14px;
}

.action-instruction {
  font-size: 0.88rem;
  color: var(--text-muted);
  margin-bottom: 14px;
  line-height: 1.4;
}

.dispute-action-box {
  margin-top: 16px;
  padding-top: 12px;
  border-top: 1px solid var(--border);
  text-align: center;
}

.btn-text-danger {
  background: none;
  border: none;
  color: var(--danger);
  font-size: 0.82rem;
  cursor: pointer;
  font-weight: 600;
}

.btn-text-danger:hover {
  text-decoration: underline;
}

/* BILLING */
.billing-card {
  padding: 24px;
}

.billing-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-bottom: 16px;
  font-size: 0.88rem;
}

.bill-row {
  display: flex;
  justify-content: space-between;
}

.total-bill-row {
  font-size: 1rem;
  font-weight: 700;
}

.total-price-text {
  color: var(--primary);
  font-size: 1.25rem;
  font-family: var(--font-heading);
}

.deposit-status-box {
  background: #f8faf9;
  padding: 10px 14px;
  border-radius: var(--radius-md);
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.82rem;
  margin-bottom: 16px;
}

.dep-status-lbl {
  font-weight: 600;
  color: var(--text-muted);
}

.payment-logs {
  border-top: 1px solid var(--border);
  padding-top: 12px;
}

.logs-title {
  font-size: 0.78rem;
  font-weight: 700;
  color: var(--text-muted);
  margin-bottom: 8px;
}

.pay-log-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.82rem;
  margin-bottom: 6px;
}

.pay-ref {
  font-size: 0.7rem;
  color: var(--text-muted);
}

.pay-status-done {
  background: #d1fae5;
  color: #065f46;
  font-size: 0.72rem;
  font-weight: 700;
  padding: 2px 6px;
  border-radius: 4px;
}

/* MODALS */
.modal-sub {
  color: var(--text-muted);
  font-size: 0.9rem;
  margin-bottom: 18px;
}

.modal-billing-preview {
  background: #f1f5f3;
  padding: 16px;
  border-radius: var(--radius-md);
  text-align: center;
  margin-bottom: 20px;
}

.modal-big-price {
  font-size: 1.8rem;
  font-weight: 800;
  color: var(--primary);
  font-family: var(--font-heading);
}

.alert-info {
  background-color: var(--info-bg);
  border: 1px solid #bfdbfe;
  color: #1e40af;
  padding: 12px;
  border-radius: var(--radius-md);
  font-size: 0.85rem;
  margin-bottom: 20px;
}

.alert-success {
  background-color: #ecfdf5;
  border: 1px solid #a7f3d0;
  color: #065f46;
  padding: 12px;
  border-radius: var(--radius-md);
  font-size: 0.85rem;
  margin-top: 16px;
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 24px;
}

.star-rating-select {
  display: flex;
  gap: 8px;
  font-size: 1.8rem;
  cursor: pointer;
}

.star-pick {
  color: #cbd5e1;
  transition: color 0.15s;
}

.star-pick.selected {
  color: #f59e0b;
}

@media (max-width: 992px) {
  .booking-grid {
    grid-template-columns: 1fr;
  }
}

.history-card {
  padding: 24px;
  margin-top: 24px;
}

.history-timeline {
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin-top: 12px;
  border-left: 1px solid var(--line);
  padding-left: 18px;
}

.history-item {
  position: relative;
}

.history-dot {
  position: absolute;
  left: -23px;
  top: 6px;
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: var(--ink);
  border: 2px solid var(--white);
}

.history-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  margin-bottom: 4px;
}

.history-date {
  font-size: 0.76rem;
  color: var(--text-muted);
}

.history-note {
  font-size: 0.86rem;
  color: var(--text-main);
  margin-bottom: 2px;
}

.history-actor {
  font-size: 0.75rem;
  color: var(--text-muted);
}

.upload-label-btn {
  cursor: pointer;
  display: inline-flex;
  margin-bottom: 8px;
}

.hidden-file {
  display: none;
}
</style>
