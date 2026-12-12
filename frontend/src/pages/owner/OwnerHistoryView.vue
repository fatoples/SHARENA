<template>
  <div class="owner-history">
    <p class="page-desc">Seluruh riwayat transaksi penyewaan barang Anda di SHARENA.</p>

    <div v-if="loading" class="skeleton" style="height: 200px;"></div>
    <div v-else-if="bookings.length === 0" class="empty-block">Belum ada riwayat penyewaan.</div>
    <div v-else class="card table-wrap">
      <table class="data-table">
        <thead>
          <tr>
            <th>Kode</th>
            <th>Barang</th>
            <th>Penyewa</th>
            <th>Periode</th>
            <th>Total Biaya</th>
            <th>Status</th>
            <th style="text-align: right;">Detail</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="b in bookings" :key="b.id">
            <td><strong>#{{ b.booking_code }}</strong></td>
            <td>{{ b.product_name }}</td>
            <td>{{ b.renter_name }}</td>
            <td>{{ formatDate(b.start_date) }} – {{ formatDate(b.end_date) }}</td>
            <td><strong>Rp {{ formatRupiah(b.total_amount) }}</strong></td>
            <td><span :class="['badge', `badge-${b.status.replace('_', '-')}`]">{{ formatStatus(b.status) }}</span></td>
            <td style="text-align: right;">
              <router-link :to="`/dashboard/owner/booking/${b.id}`" class="btn btn-outline btn-sm">Detail</router-link>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { api } from '../../services/api';

const loading = ref(true);
const bookings = ref([]);

function formatRupiah(val) { return Number(val || 0).toLocaleString('id-ID'); }
function formatDate(d) { return d ? new Date(d).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) : ''; }
function formatStatus(st) {
  const map = {
    pending: 'Menunggu Persetujuan', approved: 'Disetujui', rejected: 'Ditolak',
    awaiting_payment: 'Menunggu Bayar', paid: 'Sudah Dibayar', ongoing: 'Sedang Berjalan',
    return_requested: 'Pengembalian Diajukan', completed: 'Selesai', cancelled: 'Dibatalkan', disputed: 'Sengketa'
  };
  return map[st] || st;
}

onMounted(async () => {
  try {
    const res = await api.owner.getBookings();
    bookings.value = res.bookings || [];
  } finally {
    loading.value = false;
  }
});
</script>

<style scoped>
.page-desc { color: var(--muted); font-size: 0.9rem; margin-bottom: 20px; }
.table-wrap { overflow-x: auto; }
.data-table { width: 100%; border-collapse: collapse; font-size: 0.86rem; }
.data-table th, .data-table td { padding: 14px; border-bottom: 1px solid var(--line); text-align: left; }
.data-table th { background: var(--alabaster); font-size: 0.72rem; text-transform: uppercase; color: var(--muted); }
.empty-block { padding: 48px 0; text-align: center; color: var(--muted); }
</style>
