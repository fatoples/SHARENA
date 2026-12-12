<template>
  <div class="auth-page container">
    <div class="auth-split">
      <!-- LEFT ARTWORK -->
      <div class="auth-banner hide-mobile">
        <span class="eyebrow eyebrow-light">Gabung Komunitas</span>
        <h2 class="banner-title">Mulai Berbagi, Kurangi Membeli.</h2>
        <p class="banner-text">
          Daftarkan akun Anda dan pilih peran sebagai penyewa atau pemilik barang di ekosistem sharing economy SHARENA.
        </p>

        <div class="banner-points">
          <div class="point-item">
            <strong>Sebagai Penyewa</strong>
            <p>Akses peralatan fotografi, camping, dan elektronik tanpa biaya beli mahal.</p>
          </div>
          <div class="point-item">
            <strong>Sebagai Pemilik</strong>
            <p>Ubah barang jarang terpakai menjadi sumber penghasilan tambahan yang terkelola.</p>
          </div>
        </div>
      </div>

      <!-- RIGHT FORM -->
      <div class="auth-form-side">
        <div class="form-header">
          <span class="eyebrow">Pendaftaran</span>
          <h1 class="auth-title">Daftar Akun Baru</h1>
          <p class="auth-subtitle">Lengkapi formulir di bawah ini untuk memulai.</p>
        </div>

        <form @submit.prevent="handleRegister" class="auth-form">
          <div class="form-group">
            <label class="form-label">Nama Lengkap</label>
            <input
              v-model="form.full_name"
              type="text"
              class="form-input"
              placeholder="Contoh: Rian Hidayat"
              required
            />
          </div>

          <div class="form-row-2">
            <div class="form-group flex-1">
              <label class="form-label">Email</label>
              <input
                v-model="form.email"
                type="email"
                class="form-input"
                placeholder="nama@email.com"
                required
              />
            </div>

            <div class="form-group flex-1">
              <label class="form-label">Nomor HP / WhatsApp</label>
              <input
                v-model="form.phone"
                type="tel"
                class="form-input"
                placeholder="08123456789"
                required
              />
            </div>
          </div>

          <div class="form-group">
            <label class="form-label">Peran Utama Anda</label>
            <div class="role-selector">
              <label :class="['role-option', { selected: form.role === 'RENTER' }]">
                <input type="radio" v-model="form.role" value="RENTER" />
                <div>
                  <strong>Penyewa</strong>
                  <small>Ingin menyewa barang</small>
                </div>
              </label>

              <label :class="['role-option', { selected: form.role === 'OWNER' }]">
                <input type="radio" v-model="form.role" value="OWNER" />
                <div>
                  <strong>Pemilik</strong>
                  <small>Ingin menyewakan barang</small>
                </div>
              </label>
            </div>
          </div>

          <div class="form-row-2">
            <div class="form-group flex-1">
              <label class="form-label">Password</label>
              <input
                v-model="form.password"
                type="password"
                class="form-input"
                placeholder="Min. 8 karakter"
                required
                minlength="8"
              />
            </div>

            <div class="form-group flex-1">
              <label class="form-label">Konfirmasi Password</label>
              <input
                v-model="form.confirm_password"
                type="password"
                class="form-input"
                placeholder="Ulangi password"
                required
              />
            </div>
          </div>

          <div v-if="validationError" class="alert-error">
            {{ validationError }}
          </div>

          <button type="submit" class="btn btn-primary w-full btn-lg" :disabled="loading">
            <span v-if="loading">Membuat Akun...</span>
            <span v-else>Daftar Sekarang</span>
          </button>
        </form>

        <div class="auth-footer">
          Sudah memiliki akun?
          <router-link to="/login" class="login-link">Masuk ke sini</router-link>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { reactive, ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth';
import { useToastStore } from '../stores/toast';

const router = useRouter();
const auth = useAuthStore();
const toast = useToastStore();

const loading = ref(false);
const validationError = ref('');

const form = reactive({
  full_name: '',
  email: '',
  phone: '',
  role: 'RENTER',
  password: '',
  confirm_password: ''
});

async function handleRegister() {
  validationError.value = '';

  if (form.password.length < 8) {
    validationError.value = 'Password harus memiliki minimal 8 karakter.';
    return;
  }

  if (form.password !== form.confirm_password) {
    validationError.value = 'Konfirmasi password tidak sesuai.';
    return;
  }

  loading.value = true;
  try {
    const res = await auth.register(form);
    toast.success('Pendaftaran akun berhasil! Selamat datang di SHARENA.');

    if (res.user.role === 'OWNER') {
      router.push('/dashboard/owner');
    } else {
      router.push('/dashboard/renter');
    }
  } catch (error) {
    validationError.value = error.message || 'Pendaftaran gagal. Silakan coba kembali.';
    toast.error(error.message || 'Pendaftaran gagal.');
  } finally {
    loading.value = false;
  }
}
</script>

<style scoped>
.auth-page {
  padding: 56px 20px 88px;
  display: flex;
  justify-content: center;
}

.auth-split {
  display: grid;
  grid-template-columns: 0.9fr 1.15fr;
  max-width: 1040px;
  width: 100%;
  border: 1px solid var(--line);
  border-radius: var(--radius-md);
  overflow: hidden;
  background: var(--white);
}

.auth-banner {
  background: var(--ink);
  color: var(--white);
  padding: 52px 44px;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.eyebrow-light {
  color: #A3A3A3;
  margin-bottom: 14px;
}

.banner-title {
  color: var(--white);
  font-size: 2.05rem;
  font-weight: 800;
  margin-bottom: 16px;
}

.banner-text {
  font-size: 0.94rem;
  color: #D4D4D4;
  line-height: 1.65;
  margin-bottom: 36px;
}

.banner-points {
  display: flex;
  flex-direction: column;
  gap: 20px;
  border-top: 1px solid var(--charcoal);
  padding-top: 24px;
}

.point-item strong {
  display: block;
  font-size: 0.92rem;
  margin-bottom: 4px;
}

.point-item p {
  font-size: 0.82rem;
  color: #A3A3A3;
}

.auth-form-side {
  padding: 44px;
}

.form-header {
  margin-bottom: 24px;
}

.auth-title {
  font-size: 1.75rem;
  margin: 8px 0 6px;
}

.auth-subtitle {
  font-size: 0.88rem;
  color: var(--muted);
}

.form-row-2 {
  display: flex;
  gap: 14px;
}

.flex-1 {
  flex: 1;
}

.role-selector {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

.role-option {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 14px;
  border: 1px solid var(--line);
  border-radius: var(--radius-sm);
  cursor: pointer;
  transition: border-color 0.2s, background-color 0.2s;
}

.role-option.selected {
  border-color: var(--ink);
  background: var(--alabaster);
}

.role-option strong {
  display: block;
  font-size: 0.9rem;
}

.role-option small {
  font-size: 0.76rem;
  color: var(--muted);
}

.alert-error {
  background: var(--danger-bg);
  color: var(--danger);
  border: 1px solid #FECACA;
  padding: 10px 14px;
  border-radius: var(--radius-sm);
  font-size: 0.84rem;
  margin-bottom: 16px;
}

.w-full {
  width: 100%;
}

.auth-footer {
  margin-top: 22px;
  text-align: center;
  font-size: 0.86rem;
  color: var(--muted);
}

.login-link {
  color: var(--ink);
  font-weight: 700;
  text-decoration: underline;
}

@media (max-width: 768px) {
  .auth-split {
    grid-template-columns: 1fr;
  }
  .auth-form-side {
    padding: 32px 24px;
  }
  .form-row-2,
  .role-selector {
    flex-direction: column;
    grid-template-columns: 1fr;
    gap: 0;
  }
  .role-selector {
    gap: 10px;
  }
}
</style>
