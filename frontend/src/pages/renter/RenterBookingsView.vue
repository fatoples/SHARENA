<template>
  <div class="renter-bookings">
    <div class="page-head">
      <p class="page-desc">Kelola seluruh penyewaan yang sedang berjalan, menunggu persetujuan, maupun pembayaran simulasi.</p>
      <div class="filter-chips">
        <button
          v-for="st in statusFilters"
          :key="st.key"
          :class="['chip-btn', { active: selectedStatus === st.key }]"
          @click="selectedStatus = st.key"
        >
          {{ st.label }}
        </button>
      </div>
    </div>

    <div v-if="loading" class="skeleton" style="height: 180px;"></div>
    <div v-else-if="filteredBookings.length === 0" class="empty-block">
      <h3>Belum Ada Penyewaan</h3>
      <p>Tidak ada transaksi pada status ini.</p>
      <router-link to="/explore" class="btn btn-primary btn-sm">Jelajahi Produk</router-link>
    </div>

    <div v-else class="bookings-list">
      <div v-for="b in filteredBookings" :key="b.id" class="booking-row">
        <img :src="getProductImageUrl(b.product_image)" :alt="b.product_name" class="booking-img" @error="e => handleImgError(e)" />
        <div class="booking-body">
          <div class="booking-top">
            <span class="booking-code">#{{ b.booking_code }}</span>
            <span :class="['badge', `badge-${b.status.replace('_', '-')}`]">{{ formatStatus(b.status) }}</span>
          </div>
          <router-link :to="`/dashboard/renter/booking/${b.id}`" class="booking-name">
            {{ b.product_name }}
          </router-link>
          <div class="booking-meta">
            <span>Pemilik: <strong>{{ b.owner_name }}</strong></span>
            <span>·</span>
            <span>{{ formatDate(b.start_date) }} – {{ formatDate(b.end_date) }} ({{ b.duration }} Hari)</span>
          </div>
        </div>
        <div class="booking-right">
          <div class="booking-price">Rp {{ formatRupiah(b.total_amount) }}</div>
          <div class="booking-actions">
            <button
              v-if="['pending', 'approved', 'awaiting_payment'].includes(b.status)"
              type="button"
              class="btn btn-outline btn-sm text-danger"
              @click="askCancel(b)"
            >
              Batalkan
            </button>
            <router-link :to="`/dashboard/renter/booking/${b.id}`" class="btn btn-outline btn-sm">
              Detail &rarr;
            </router-link>
          </div>
        </div>
      </div>
    </div>

    <ConfirmModal
      :show="confirmModal.show"
      title="Batalkan Pengajuan Booking?"
      :message="`Apakah Anda yakin ingin membatalkan booking #${confirmModal.booking?.booking_code}?`"
      confirmText="Ya, Batalkan"
      :danger="true"
      :loading="confirmModal.loading"
      @confirm="confirmCancel"
      @cancel="confirmModal.show = false"
    />
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue';
import { useToastStore } from '../../stores/toast';
import { api } from '../../services/api';
import ConfirmModal from '../../components/ConfirmModal.vue';
import { getProductImageUrl, handleImgError } from '../../utils/media';

const toast = useToastStore();
const bookings = ref([]);
const loading = ref(true);
const selectedStatus = ref('active_all');
const confirmModal = reactive({ show: false, booking: null, loading: false });

const statusFilters = [
  { key: 'active_all', label: 'Aktif & Proses' },
  { key: 'pending', label: 'Menunggu Persetujuan' },
  { key: 'awaiting_payment', label: 'Menunggu Pembayaran' },
  { key: 'paid', label: 'Sudah Dibayar' },
  { key: 'ongoing', label: 'Sedang Berjalan' },
  { key: 'return_requested', label: 'Pengembalian Diajukan' }
];

const filteredBookings = computed(() => {
  if (selectedStatus.value === 'active_all') {
    return bookings.value.filter(b => ['pending', 'approved', 'awaiting_payment', 'paid', 'ongoing', 'return_requested', 'disputed'].includes(b.status));
  }
  return bookings.value.filter(b => b.status === selectedStatus.value);
});

function formatRupiah(val) { return Number(val || 0).toLocaleString('id-ID'); }
function formatDate(d) { return d ? new Date(d).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) : ''; }
function formatStatus(st) {
  const map = {
    pending: 'Menunggu Persetujuan', approved: 'Disetujui', rejected: 'Ditolak',
    awaiting_payment: 'Menunggu Pembayaran', paid: 'Sudah Dibayar', ongoing: 'Sedang Berjalan',
    return_requested: 'Pengembalian Diajukan', completed: 'Selesai', cancelled: 'Dibatalkan', disputed: 'Sengketa'
  };
  return map[st] || st;
}

function askCancel(b) { confirmModal.booking = b; confirmModal.show = true; }

async function confirmCancel() {
  if (!confirmModal.booking) return;
  confirmModal.loading = true;
  try {
    await api.bookings.updateStatus(confirmModal.booking.id, { status: 'cancelled' });
    toast.success(`Booking #${confirmModal.booking.booking_code} dibatalkan.`);
    confirmModal.show = false;
    await loadBookings();
  } catch (e) {
    toast.error(e.message || 'Gagal membatalkan booking.');
  } finally {
    confirmModal.loading = false;
  }
}

async function loadBookings() {
  loading.value = true;
  try {
    const res = await api.bookings.getAll({ role: 'renter' });
    bookings.value = res.data || [];
  } finally {
    loading.value = false;
  }
}

onMounted(loadBookings);
</script>

<style scoped>
.page-head {
  padding-bottom: 20px;
  border-bottom: 1px solid var(--line);
  margin-bottom: 8px;
}
.page-desc { color: var(--muted); font-size: 0.9rem; margin-bottom: 14px; }
.filter-chips { display: flex; gap: 8px; flex-wrap: wrap; }
.chip-btn {
  padding: 6px 12px;
  border: 1px solid var(--line);
  background: var(--alabaster);
  border-radius: 2px;
  font-size: 0.78rem;
  font-weight: 600;
  cursor: pointer;
}
.chip-btn.active { background: var(--ink); color: var(--white); border-color: var(--ink); }

.bookings-list { display: flex; flex-direction: column; }
.booking-row {
  display: flex;
  align-items: center;
  gap: 18px;
  padding: 18px 8px;
  border-bottom: 1px solid var(--line);
}
.booking-row:hover { background: var(--alabaster); }
.booking-img { width: 74px; height: 74px; border-radius: var(--radius-sm); object-fit: cover; }
.booking-body { flex: 1; min-width: 0; }
.booking-top { display: flex; gap: 10px; align-items: center; margin-bottom: 4px; }
.booking-code { font-size: 0.74rem; font-weight: 700; color: var(--muted); }
.booking-name { display: block; font-family: var(--font-heading); font-weight: 700; font-size: 1.02rem; margin-bottom: 4px; }
.booking-meta { display: flex; gap: 8px; flex-wrap: wrap; font-size: 0.8rem; color: var(--muted); }
.booking-right { display: flex; flex-direction: column; align-items: flex-end; gap: 8px; }
.booking-price { font-family: var(--font-heading); font-weight: 800; font-size: 1.06rem; }
.booking-actions { display: flex; gap: 8px; }
.text-danger { color: var(--danger); }
.empty-block { padding: 48px 0; text-align: center; }
.empty-block p { color: var(--muted); margin: 8px 0 16px; }

@media (max-width: 640px) {
  .booking-row { flex-direction: column; align-items: flex-start; }
  .booking-right { align-items: flex-start; }
}
</style>
