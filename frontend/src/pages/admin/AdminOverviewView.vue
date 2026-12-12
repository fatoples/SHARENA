<template>
  <div class="admin-overview">
    <div class="overview-head">
      <div>
        <h2 class="overview-title">Pusat Kendali Sistem</h2>
        <p class="overview-sub">Ringkasan operasional pengguna, inventaris, transaksi booking, dan sengketa platform SHARENA.</p>
      </div>
    </div>

    <div v-if="loading" class="skeleton" style="height: 180px;"></div>
    <template v-else>
      <div class="metrics-strip">
        <div class="metric-cell">
          <span class="metric-lbl">Total Pengguna</span>
          <div class="metric-val">{{ stats.users?.total_users || 0 }}</div>
        </div>
        <div class="metric-cell">
          <span class="metric-lbl">Total Penyewa</span>
          <div class="metric-val">{{ stats.users?.total_renters || 0 }}</div>
        </div>
        <div class="metric-cell">
          <span class="metric-lbl">Total Pemilik</span>
          <div class="metric-val">{{ stats.users?.total_owners || 0 }}</div>
        </div>
        <div class="metric-cell">
          <span class="metric-lbl">Total Produk</span>
          <div class="metric-val">{{ stats.products?.total_products || 0 }}</div>
        </div>
        <div class="metric-cell">
          <span class="metric-lbl">Total Booking</span>
          <div class="metric-val">{{ stats.bookings?.total_bookings || 0 }}</div>
        </div>
        <div class="metric-cell">
          <span class="metric-lbl">Booking Butuh Perhatian</span>
          <div class="metric-val">{{ attentionBookings.length }}</div>
        </div>
        <div class="metric-cell">
          <span class="metric-lbl">Sengketa Aktif</span>
          <div class="metric-val">{{ stats.disputes?.active_disputes || 0 }}</div>
        </div>
      </div>

      <div class="overview-grid">
        <section class="card panel-box">
          <div class="panel-head">
            <h3>Booking Membutuhkan Perhatian</h3>
            <router-link to="/admin/bookings" class="text-link">Semua Booking &rarr;</router-link>
          </div>
          <div v-if="attentionBookings.length === 0" class="empty-inline">Tidak ada booking tertunda/sengketa.</div>
          <div v-else class="table-wrap">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Kode</th>
                  <th>Barang</th>
                  <th>Status</th>
                  <th style="text-align: right;">Aksi</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="b in attentionBookings.slice(0, 5)" :key="b.id">
                  <td><strong>#{{ b.booking_code }}</strong></td>
                  <td>{{ b.product_name }}</td>
                  <td><span :class="['badge', `badge-${b.status.replace('_', '-')}`]">{{ b.status }}</span></td>
                  <td style="text-align: right;">
                    <router-link :to="`/admin/booking/${b.id}`" class="btn btn-outline btn-sm">Tinjau</router-link>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <section class="card panel-box">
          <div class="panel-head">
            <h3>Aktivitas Platform Terbaru</h3>
            <router-link to="/admin/logs" class="text-link">Admin Logs &rarr;</router-link>
          </div>
          <div class="logs-list">
            <div v-for="log in recentLogs.slice(0, 6)" :key="log.id" class="log-item">
              <div class="log-top">
                <span class="badge">{{ log.action }}</span>
                <span class="log-date">{{ formatDate(log.created_at) }}</span>
              </div>
              <p class="log-desc">{{ log.description }}</p>
            </div>
          </div>
        </section>
      </div>
    </template>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { api } from '../../services/api';

const loading = ref(true);
const stats = ref({});
const recentLogs = ref([]);
const bookings = ref([]);

const attentionBookings = computed(() =>
  bookings.value.filter(b => ['pending', 'return_requested', 'disputed'].includes(b.status))
);

function formatDate(d) { return d ? new Date(d).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' }) : ''; }

onMounted(async () => {
  try {
    const [dRes, bRes] = await Promise.all([
      api.admin.getDashboard(),
      api.admin.getBookings()
    ]);
    stats.value = dRes.stats || {};
    recentLogs.value = dRes.recent_logs || [];
    bookings.value = bRes.data || [];
  } finally {
    loading.value = false;
  }
});
</script>

<style scoped>
.overview-head { padding-bottom: 20px; border-bottom: 1px solid var(--line); }
.overview-title { font-size: clamp(1.5rem, 2.4vw, 1.9rem); font-weight: 800; margin-bottom: 4px; }
.overview-sub { font-size: 0.9rem; color: var(--muted); }

.metrics-strip {
  display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
  border-bottom: 1px solid var(--line); margin-bottom: 28px;
}
.metric-cell { padding: 18px 14px; border-right: 1px solid var(--line); }
.metric-cell:first-child { padding-left: 0; }
.metric-cell:last-child { border-right: none; }
.metric-lbl { font-size: 0.68rem; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase; color: var(--muted); }
.metric-val { font-family: var(--font-heading); font-size: 1.55rem; font-weight: 800; margin-top: 4px; }

.overview-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
.panel-box { padding: 22px; }
.panel-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px; }
.text-link { font-size: 0.82rem; font-weight: 700; text-decoration: underline; }

.table-wrap { overflow-x: auto; }
.data-table { width: 100%; border-collapse: collapse; font-size: 0.84rem; }
.data-table th, .data-table td { padding: 10px 10px; border-bottom: 1px solid var(--line); text-align: left; }
.data-table th { background: var(--alabaster); font-size: 0.7rem; text-transform: uppercase; color: var(--muted); }

.logs-list { display: flex; flex-direction: column; gap: 12px; }
.log-item { padding-bottom: 10px; border-bottom: 1px solid var(--line); }
.log-top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px; }
.log-date { font-size: 0.74rem; color: var(--muted); }
.log-desc { font-size: 0.82rem; color: var(--charcoal); }
.empty-inline { color: var(--muted); font-size: 0.86rem; padding: 20px 0; }

@media (max-width: 900px) {
  .overview-grid { grid-template-columns: 1fr; }
}
</style>
