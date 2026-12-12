<template>
  <div class="owner-revenue">
    <p class="page-desc">Rincian nilai sewa dan pengelolaan deposit jaminan (mode simulasi akademik).</p>

    <div v-if="loading" class="skeleton" style="height: 180px;"></div>
    <template v-else>
      <div class="revenue-summary-row">
        <div class="rev-card card">
          <div class="rev-val">Rp {{ formatRupiah(revenueData.summary?.total_revenue) }}</div>
          <div class="rev-lbl">Total Nilai Sewa Masuk (Simulasi)</div>
        </div>
        <div class="rev-card card">
          <div class="rev-val">{{ revenueData.summary?.total_paid_transactions || 0 }}</div>
          <div class="rev-lbl">Transaksi Berhasil</div>
        </div>
        <div class="rev-card card">
          <div class="rev-val">Rp {{ formatRupiah(revenueData.summary?.total_deposit_handled) }}</div>
          <div class="rev-lbl">Deposit Jaminan Dikelola (Simulasi)</div>
        </div>
      </div>

      <div class="card table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>Kode Booking</th>
              <th>Barang</th>
              <th>Penyewa</th>
              <th>Tanggal Sewa</th>
              <th>Metode Pembayaran</th>
              <th>Nominal Sewa</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="t in revenueData.transactions" :key="t.id">
              <td><strong>#{{ t.booking_code }}</strong></td>
              <td>{{ t.product_name }}</td>
              <td>{{ t.renter_name }}</td>
              <td>{{ formatDate(t.start_date) }} – {{ formatDate(t.end_date) }}</td>
              <td>{{ t.payment_method || 'Simulasi Bank' }}</td>
              <td><strong>Rp {{ formatRupiah(t.rental_price) }}</strong></td>
              <td><span :class="['badge', `badge-${t.status.replace('_', '-')}`]">{{ t.status }}</span></td>
            </tr>
          </tbody>
        </table>
      </div>
    </template>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { api } from '../../services/api';

const loading = ref(true);
const revenueData = ref({ summary: {}, transactions: [] });

function formatRupiah(val) { return Number(val || 0).toLocaleString('id-ID'); }
function formatDate(d) { return d ? new Date(d).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' }) : ''; }

onMounted(async () => {
  try {
    revenueData.value = await api.owner.getRevenue();
  } finally {
    loading.value = false;
  }
});
</script>

<style scoped>
.page-desc { color: var(--muted); font-size: 0.9rem; margin-bottom: 20px; }
.revenue-summary-row { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 16px; margin-bottom: 22px; }
.rev-card { padding: 20px; }
.rev-val { font-size: 1.55rem; font-weight: 800; font-family: var(--font-heading); margin-bottom: 4px; }
.rev-lbl { font-size: 0.82rem; color: var(--muted); }
.table-wrap { overflow-x: auto; }
.data-table { width: 100%; border-collapse: collapse; font-size: 0.86rem; }
.data-table th, .data-table td { padding: 14px; border-bottom: 1px solid var(--line); text-align: left; }
.data-table th { background: var(--alabaster); font-size: 0.72rem; text-transform: uppercase; color: var(--muted); }
</style>
