<template>
  <div class="admin-users">
    <div class="page-head">
      <p class="page-desc">Kelola akun penyewa dan pemilik, status verifikasi identitas, serta aktivasi akun.</p>
      <input
        v-model="userSearch"
        type="text"
        placeholder="Cari nama atau email..."
        class="form-input search-mini"
        @input="loadUsers"
      />
    </div>

    <div v-if="loading" class="skeleton" style="height: 220px;"></div>
    <div v-else class="card table-wrap">
      <table class="data-table">
        <thead>
          <tr>
            <th>Pengguna</th>
            <th>Kontak</th>
            <th>Peran</th>
            <th>Verifikasi</th>
            <th>Status Akun</th>
            <th>Statistik</th>
            <th style="text-align: right;">Aksi</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="u in usersList" :key="u.id">
            <td>
              <div class="user-cell">
                <img :src="getAvatarUrl(u.profile_photo, u.role)" class="table-avatar" alt="Avatar" @error="e => handleImgError(e, getDefaultAvatar(u.role))" />
                <div>
                  <strong>{{ u.full_name }}</strong>
                  <div class="text-muted-xs">ID #{{ u.id }}</div>
                </div>
              </div>
            </td>
            <td>
              <div>{{ u.email }}</div>
              <div class="text-muted-xs">{{ u.phone || '-' }}</div>
            </td>
            <td><span class="badge">{{ u.role }}</span></td>
            <td>
              <span :class="['badge', u.verification_status === 'verified' ? 'badge-verified' : 'badge-pending']">
                {{ u.verification_status === 'verified' ? '✓ Terverifikasi' : 'Belum Diverifikasi' }}
              </span>
            </td>
            <td>
              <span :class="['badge', u.is_active !== false ? 'badge-ongoing' : 'badge-rejected']">
                {{ u.is_active !== false ? 'Aktif' : 'Nonaktif' }}
              </span>
            </td>
            <td><div class="text-muted-xs">{{ u.product_count || 0 }} Barang · {{ u.rental_count || 0 }} Rental</div></td>
            <td style="text-align: right;">
              <div class="action-wrap">
                <button class="btn btn-sm btn-outline" @click="toggleVerification(u)">
                  {{ u.verification_status === 'verified' ? 'Batalkan Verif' : 'Verifikasi' }}
                </button>
                <button
                  v-if="u.id !== auth.user?.id"
                  :class="['btn btn-sm', u.is_active !== false ? 'btn-danger' : 'btn-primary']"
                  @click="askToggleActive(u)"
                >
                  {{ u.is_active !== false ? 'Nonaktifkan' : 'Aktifkan' }}
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <ConfirmModal
      :show="confirmModal.show"
      :title="confirmModal.title"
      :message="confirmModal.message"
      :confirmText="confirmModal.confirmText"
      :danger="confirmModal.danger"
      :loading="confirmModal.loading"
      @confirm="executeConfirm"
      @cancel="confirmModal.show = false"
    />
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import { useAuthStore } from '../../stores/auth';
import { useToastStore } from '../../stores/toast';
import { api } from '../../services/api';
import ConfirmModal from '../../components/ConfirmModal.vue';
import { getAvatarUrl, getDefaultAvatar, handleImgError } from '../../utils/media';

const auth = useAuthStore();
const toast = useToastStore();

const loading = ref(true);
const userSearch = ref('');
const usersList = ref([]);

const confirmModal = reactive({
  show: false, title: '', message: '', confirmText: 'Ya', danger: true, loading: false, action: null
});

async function loadUsers() {
  try {
    const res = await api.admin.getUsers({ search: userSearch.value });
    usersList.value = res.data || [];
  } finally {
    loading.value = false;
  }
}

async function toggleVerification(u) {
  const next = u.verification_status === 'verified' ? 'unverified' : 'verified';
  try {
    await api.admin.updateUserStatus(u.id, { verification_status: next });
    u.verification_status = next;
    toast.success(`Verifikasi '${u.full_name}' diubah menjadi '${next}'.`);
  } catch (e) {
    toast.error(e.message || 'Gagal mengubah verifikasi.');
  }
}

function askToggleActive(u) {
  const nextActive = u.is_active === false;
  confirmModal.title = nextActive ? 'Aktifkan Kembali Akun?' : 'Nonaktifkan Akun Pengguna?';
  confirmModal.message = nextActive
    ? `Pengguna '${u.full_name}' akan diizinkan login kembali.`
    : `Pengguna '${u.full_name}' tidak akan bisa login selama dinonaktifkan.`;
  confirmModal.confirmText = nextActive ? 'Ya, Aktifkan' : 'Ya, Nonaktifkan';
  confirmModal.danger = !nextActive;
  confirmModal.action = async () => {
    await api.admin.updateUserStatus(u.id, { is_active: nextActive });
    u.is_active = nextActive;
    toast.success(`Akun '${u.full_name}' sekarang ${nextActive ? 'Aktif' : 'Nonaktif'}.`);
  };
  confirmModal.show = true;
}

async function executeConfirm() {
  if (!confirmModal.action) return;
  confirmModal.loading = true;
  try {
    await confirmModal.action();
    confirmModal.show = false;
  } catch (e) {
    toast.error(e.message || 'Tindakan gagal.');
  } finally {
    confirmModal.loading = false;
  }
}

onMounted(loadUsers);
</script>

<style scoped>
.page-head { display: flex; justify-content: space-between; align-items: center; gap: 16px; flex-wrap: wrap; margin-bottom: 20px; }
.page-desc { color: var(--muted); font-size: 0.9rem; }
.search-mini { max-width: 280px; }
.table-wrap { overflow-x: auto; }
.data-table { width: 100%; border-collapse: collapse; font-size: 0.86rem; }
.data-table th, .data-table td { padding: 13px 14px; border-bottom: 1px solid var(--line); text-align: left; }
.data-table th { background: var(--alabaster); font-size: 0.72rem; text-transform: uppercase; color: var(--muted); }
.user-cell { display: flex; align-items: center; gap: 10px; }
.table-avatar { width: 34px; height: 34px; border-radius: 50%; object-fit: cover; }
.text-muted-xs { font-size: 0.74rem; color: var(--muted); }
.action-wrap { display: flex; gap: 6px; justify-content: flex-end; flex-wrap: wrap; }
</style>
