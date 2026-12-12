<template>
  <div class="account-page">
    <p class="page-desc">Kelola keamanan kata sandi dan informasi sesi akun Anda.</p>

    <form @submit.prevent="savePassword" class="form-panel card">
      <h2 class="panel-heading">Ubah Password</h2>

      <div class="form-group">
        <label class="form-label">Email Akun</label>
        <input :value="auth.user?.email" type="email" class="form-input" disabled />
      </div>

      <div class="form-group">
        <label class="form-label">Password Saat Ini</label>
        <input v-model="form.current_password" type="password" class="form-input" required />
      </div>

      <div class="form-group">
        <label class="form-label">Password Baru (Min. 8 Karakter)</label>
        <input v-model="form.new_password" type="password" minlength="8" class="form-input" required />
      </div>

      <div class="form-group">
        <label class="form-label">Konfirmasi Password Baru</label>
        <input v-model="form.confirm_password" type="password" minlength="8" class="form-input" required />
      </div>

      <button type="submit" class="btn btn-primary" :disabled="saving">
        {{ saving ? 'Memperbarui...' : 'Perbarui Password' }}
      </button>
    </form>
  </div>
</template>

<script setup>
import { reactive, ref } from 'vue';
import { useAuthStore } from '../../stores/auth';
import { useToastStore } from '../../stores/toast';
import { api } from '../../services/api';

const auth = useAuthStore();
const toast = useToastStore();
const saving = ref(false);

const form = reactive({
  current_password: '',
  new_password: '',
  confirm_password: ''
});

async function savePassword() {
  if (form.new_password !== form.confirm_password) {
    toast.error('Konfirmasi password baru tidak sesuai.');
    return;
  }
  saving.value = true;
  try {
    await api.users.changePassword({
      current_password: form.current_password,
      new_password: form.new_password
    });
    form.current_password = '';
    form.new_password = '';
    form.confirm_password = '';
    toast.success('Password berhasil diperbarui.');
  } catch (e) {
    toast.error(e.message || 'Gagal memperbarui password.');
  } finally {
    saving.value = false;
  }
}
</script>

<style scoped>
.page-desc {
  color: var(--muted);
  font-size: 0.92rem;
  margin-bottom: 24px;
}

.form-panel {
  padding: 28px;
  max-width: 560px;
}

.panel-heading {
  font-size: 1.15rem;
  margin-bottom: 18px;
}
</style>
