<template>
  <div class="owner-calendar">
    <p class="page-desc">Jadwal tanggal penyewaan aktif dan terkonfirmasi untuk seluruh barang Anda.</p>

    <div v-if="loading" class="skeleton" style="height: 200px;"></div>
    <div v-else-if="scheduled.length === 0" class="empty-block">
      <h3>Belum Ada Jadwal Terpesan</h3>
      <p>Booking yang disetujui atau sedang berjalan akan muncul terurut di kalender ini.</p>
    </div>
    <div v-else class="card table-wrap">
      <table class="data-table">
        <thead>
          <tr>
            <th>Tanggal Mulai</th>
            <th>Tanggal Selesai</th>
            <th>Durasi</th>
            <th>Barang</th>
            <th>Penyewa</th>
            <th>Status</th>
            <th style="text-align: right;">Detail</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="b in scheduled" :key="b.id">
            <td><strong>{{ formatDate(b.start_date) }}</strong></td>
            <td><strong>{{ formatDate(b.end_date) }}</strong></td>
            <td>{{ b.duration }} Hari</td>
            <td>{{ b.product_name }}</td>
            <td>{{ b.renter_name }}</td>
            <td><span :class="['badge', `badge-${b.status.replace('_', '-')}`]">{{ formatStatus(b.status) }}</span></td>
            <td style="text-align: right;">
              <router-link :to="`/dashboard/owner/booking/${b.id}`" class="btn btn-outline btn-sm">Buka</router-link>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { api } from '../../services/api';

const loading = ref(true);
const bookings = ref([]);

const scheduled = computed(() =>
  bookings.value
    .filter(b => ['approved', 'awaiting_payment', 'paid', 'ongoing', 'return_requested'].includes(b.status))
    .slice()
    .sort((a, b) => new Date(a.start_date) - new Date(b.start_date))
);

function formatDate(d) { return d ? new Date(d).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) : ''; }
function formatStatus(st) {
  const map = {
    approved: 'Disetujui', awaiting_payment: 'Menunggu Bayar', paid: 'Sudah Dibayar',
    ongoing: 'Sedang Berjalan', return_requested: 'Pengembalian Diajukan'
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
.empty-block { padding: 48px 0; text-align: center; }
.empty-block p { color: var(--muted); margin-top: 8px; }
</style>
