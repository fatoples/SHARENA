<template>
  <div class="admin-logs">
    <p class="page-desc">Rekam jejak audit seluruh tindakan administratif pada platform SHARENA.</p>

    <div v-if="loading" class="skeleton" style="height: 200px;"></div>
    <div v-else class="card table-wrap">
      <table class="data-table">
        <thead>
          <tr>
            <th>Waktu</th>
            <th>Administrator</th>
            <th>Aksi</th>
            <th>Deskripsi Aktivitas</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="log in logs" :key="log.id">
            <td>{{ formatDate(log.created_at) }}</td>
            <td><strong>{{ log.admin_name }}</strong></td>
            <td><span class="badge">{{ log.action }}</span></td>
            <td>{{ log.description }}</td>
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
const logs = ref([]);

function formatDate(d) {
  return d ? new Date(d).toLocaleString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '';
}

onMounted(async () => {
  try {
    const res = await api.admin.getLogs();
    logs.value = res.logs || [];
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
