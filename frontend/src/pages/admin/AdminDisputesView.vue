<template>
  <div class="admin-disputes">
    <p class="page-desc">Kelola laporan kendala dan berikan keputusan penengah atas sengketa transaksi.</p>

    <div v-if="loading" class="skeleton" style="height: 200px;"></div>
    <div v-else-if="disputes.length === 0" class="empty-block card">
      <h3>Tidak Ada Sengketa Aktif</h3>
      <p>Seluruh transaksi berjalan tanpa laporan pengaduan.</p>
    </div>
    <div v-else class="disputes-list">
      <div v-for="d in disputes" :key="d.id" class="dispute-card card">
        <div class="dispute-header">
          <div>
            <span class="booking-code">Sengketa #{{ d.id }} · Booking #{{ d.booking_code }}</span>
            <h3 class="dispute-product">{{ d.product_name }}</h3>
          </div>
          <span :class="['badge', d.status === 'resolved' ? 'badge-completed' : 'badge-disputed']">
            {{ d.status }}
          </span>
        </div>

        <div class="dispute-parties">
          <span>Pelapor: <strong>{{ d.reporter_name }}</strong></span>
          <span>·</span>
          <span>Penyewa: {{ d.renter_name }}</span>
          <span>·</span>
          <span>Pemilik: {{ d.owner_name }}</span>
        </div>

        <div class="dispute-desc-box">
          <strong>Deskripsi Kendala:</strong>
          <p>{{ d.description }}</p>
        </div>

        <div v-if="d.evidence_url" class="dispute-evidence">
          <a :href="d.evidence_url" target="_blank" rel="noopener">
            <img :src="d.evidence_url" class="evidence-thumb" alt="Evidence" />
          </a>
        </div>

        <div v-if="d.admin_notes" class="admin-decision-box">
          <strong>Keputusan Admin:</strong> {{ d.admin_notes }}
        </div>

        <div v-if="d.status !== 'resolved'" class="dispute-actions">
          <input
            v-model="resolutionNotes[d.id]"
            type="text"
            placeholder="Tuliskan catatan putusan penengah..."
            class="form-input flex-1"
          />
          <button class="btn btn-primary btn-sm" @click="resolve(d, 'resolved')">✓ Selesaikan</button>
          <button class="btn btn-danger btn-sm" @click="resolve(d, 'rejected')">✕ Tolak</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import { useToastStore } from '../../stores/toast';
import { api } from '../../services/api';

const toast = useToastStore();
const loading = ref(true);
const disputes = ref([]);
const resolutionNotes = reactive({});

async function loadDisputes() {
  loading.value = true;
  try {
    const res = await api.admin.getDisputes();
    disputes.value = res.disputes || [];
  } finally {
    loading.value = false;
  }
}

async function resolve(d, status) {
  const notes = resolutionNotes[d.id] || `Sengketa diselesaikan oleh admin dengan status ${status}.`;
  try {
    await api.admin.resolveDispute(d.id, { status, admin_notes: notes, resolution: notes });
    toast.success(`Sengketa #${d.id} berhasil diproses.`);
    await loadDisputes();
  } catch (e) {
    toast.error(e.message || 'Gagal memproses sengketa.');
  }
}

onMounted(loadDisputes);
</script>

<style scoped>
.page-desc { color: var(--muted); font-size: 0.9rem; margin-bottom: 20px; }
.disputes-list { display: flex; flex-direction: column; gap: 18px; }
.dispute-card { padding: 24px; }
.dispute-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 8px; }
.booking-code { font-size: 0.76rem; color: var(--muted); font-weight: 700; }
.dispute-product { font-size: 1.1rem; font-weight: 700; }
.dispute-parties { font-size: 0.84rem; color: var(--muted); display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 12px; }
.dispute-desc-box { background: var(--alabaster); border-left: 3px solid var(--danger); padding: 10px 14px; font-size: 0.86rem; margin-bottom: 14px; }
.evidence-thumb { width: 100px; height: 76px; border-radius: 4px; object-fit: cover; border: 1px solid var(--line); }
.admin-decision-box { background: var(--alabaster); border: 1px solid var(--line); padding: 10px 14px; font-size: 0.84rem; margin-top: 10px; }
.dispute-actions { display: flex; gap: 10px; margin-top: 14px; padding-top: 14px; border-top: 1px solid var(--line); flex-wrap: wrap; }
.flex-1 { flex: 1; min-width: 200px; }
.empty-block { padding: 48px 20px; text-align: center; }
.empty-block p { color: var(--muted); margin-top: 8px; }
</style>
