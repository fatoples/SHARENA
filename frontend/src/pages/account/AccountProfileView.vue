<template>
  <div class="account-page">
    <div class="page-intro">
      <p class="page-desc">Perbarui informasi profil publik dan detail kontak akun Anda.</p>
      <router-link
        v-if="auth.isOwner"
        :to="`/owner/${auth.user?.id}`"
        class="btn btn-outline btn-sm"
      >
        Lihat Profil Publik Saya &rarr;
      </router-link>
    </div>

    <form @submit.prevent="saveProfile" class="form-panel card">
      <div class="avatar-row">
        <img
          :src="getAvatarUrl(form.profile_photo, auth.role)"
          alt="Avatar"
          class="profile-avatar"
          @error="e => handleImgError(e, getDefaultAvatar(auth.role))"
        />
        <div class="avatar-meta">
          <div class="meta-name">{{ auth.user?.full_name }}</div>
          <div class="meta-sub">{{ auth.user?.email }} · Status: {{ auth.user?.verification_status === 'verified' ? 'Terverifikasi' : 'Belum Diverifikasi' }}</div>
        </div>
      </div>

      <div class="form-group">
        <label class="form-label">Nama Lengkap</label>
        <input v-model="form.full_name" type="text" class="form-input" required />
      </div>

      <div class="form-group">
        <label class="form-label">Nomor HP / WhatsApp</label>
        <input v-model="form.phone" type="tel" class="form-input" />
      </div>

      <div class="form-group">
        <label class="form-label">Foto Profil (Upload atau Path Lokal)</label>
        <div class="upload-row">
          <label class="btn btn-outline btn-sm upload-btn">
            <span>{{ uploadingPhoto ? 'Mengunggah...' : 'Unggah Foto Baru' }}</span>
            <input type="file" accept="image/*" class="hidden-file" :disabled="uploadingPhoto" @change="handleAvatarUpload" />
          </label>
          <span class="upload-hint">atau isi path lokal:</span>
        </div>
        <input v-model="form.profile_photo" type="text" class="form-input" placeholder="/uploads/... atau /images/avatars/..." />
      </div>

      <div class="form-group">
        <label class="form-label">Bio Singkat</label>
        <textarea v-model="form.bio" rows="3" class="form-textarea" placeholder="Ceritakan sedikit tentang Anda..."></textarea>
      </div>

      <button type="submit" class="btn btn-primary" :disabled="saving">
        {{ saving ? 'Menyimpan...' : 'Simpan Perubahan Profil' }}
      </button>
    </form>
  </div>
</template>

<script setup>
import { reactive, ref } from 'vue';
import { useAuthStore } from '../../stores/auth';
import { useToastStore } from '../../stores/toast';
import { api } from '../../services/api';
import { getAvatarUrl, getDefaultAvatar, handleImgError } from '../../utils/media';

const auth = useAuthStore();
const toast = useToastStore();
const saving = ref(false);
const uploadingPhoto = ref(false);

const form = reactive({
  full_name: auth.user?.full_name || '',
  phone: auth.user?.phone || '',
  profile_photo: auth.user?.profile_photo || '',
  bio: auth.user?.bio || ''
});

async function handleAvatarUpload(event) {
  const file = event.target.files?.[0];
  if (!file) return;
  uploadingPhoto.value = true;
  try {
    const res = await api.uploads.uploadImage(file);
    form.profile_photo = res.url;
    toast.success('Foto profil berhasil diunggah. Klik Simpan untuk menerapkan.');
  } catch (e) {
    toast.error(e.message || 'Gagal mengunggah foto profil.');
  } finally {
    uploadingPhoto.value = false;
    event.target.value = '';
  }
}

async function saveProfile() {
  saving.value = true;
  try {
    const res = await api.users.updateProfile(form);
    auth.user = res.user;
    localStorage.setItem('sharena_user', JSON.stringify(res.user));
    toast.success('Profil Anda berhasil diperbarui.');
  } catch (e) {
    toast.error(e.message || 'Gagal memperbarui profil.');
  } finally {
    saving.value = false;
  }
}
</script>

<style scoped>
.page-intro {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
  margin-bottom: 24px;
}

.page-desc {
  color: var(--muted);
  font-size: 0.92rem;
}

.form-panel {
  padding: 28px;
  max-width: 600px;
}

.avatar-row {
  display: flex;
  align-items: center;
  gap: 16px;
  padding-bottom: 20px;
  margin-bottom: 20px;
  border-bottom: 1px solid var(--line);
}

.profile-avatar {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  object-fit: cover;
  filter: grayscale(15%);
}

.upload-row {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 8px;
  flex-wrap: wrap;
}

.upload-btn {
  cursor: pointer;
}

.hidden-file {
  display: none;
}

.upload-hint {
  font-size: 0.78rem;
  color: var(--muted);
}

.meta-name {
  font-family: var(--font-heading);
  font-weight: 700;
  font-size: 1.04rem;
}

.meta-sub {
  font-size: 0.8rem;
  color: var(--muted);
  margin-top: 2px;
}
</style>
