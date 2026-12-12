<template>
  <div class="admin-bookings">
    <p class="page-desc">Pantau seluruh transaksi penyewaan antar pengguna di platform SHARENA.</p>

    <div v-if="loading" class="skeleton" style="height: 200px;"></div>
    <div v-else class="card table-wrap">
      <table class="data-table">
        <thead>
          <tr>
            <th>Kode</th>
            <th>Barang</th>
            <th>Penyewa</th>
            <th>Pemilik</th>
            <th>Durasi</th>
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
            <td>{{ b.owner_name }}</td>
            <td>{{ b.duration }} Hari ({{ formatDate(b.start_date) }})</td>
            <td><strong>Rp {{ formatRupiah(b.total_amount) }}</strong></td>
            <td><span :class="['badge', `badge-${b.status.replace('_', '-')}`]">{{ b.status }}</span></td>
            <td style="text-align: right;">
              <router-link :to="`/admin/booking/${b.id}`" class="btn btn-sm btn-outline">Buka</router-link>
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
function formatDate(d) { return d ? new Date(d).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' }) : ''; }

onMounted(async () => {
  try {
    const res = await api.admin.getBookings();
    bookings.value = res.data || [];
  } finally {
    loading.value = false;
  }
});
</script>

<style scoped>
.page-desc { color: var(--muted); font-size: 0.9rem; margin-bottom: 20px; }
.table-wrap { overflow-x: auto; }
.data-table { width: 100%; border-collapse: collapse; font-size: 0.86rem; }
.data-table th, .data-table td { padding: 13px 14px; border-bottom: 1px solid var(--line); text-align: left; }
.data-table th { background: var(--alabaster); font-size: 0.72rem; text-transform: uppercase; color: var(--muted); }
</style>
