<template>
  <div class="auth-page container">
    <div class="auth-card card">
      <!-- LEFT ARTWORK -->
      <div class="auth-banner hide-mobile">
        <div class="banner-content">
          <div class="banner-badge">Gabung Komunitas</div>
          <h2 class="banner-title">Mulai Berbagi, Kurangi Membeli.</h2>
          <p class="banner-text">
            Daftarkan akun Anda dalam hitungan detik. Pilih menjadi penyewa cerdas atau pemilik barang yang produktif menghasilkan uang.
          </p>

          <div class="role-highlights">
            <div class="role-box">
              <span class="role-icon">📦</span>
              <div>
                <strong>Sebagai Penyewa</strong>
                <p>Akses ratusan alat fotografi, camping, dan elektronik tanpa biaya beli mahal.</p>
              </div>
            </div>
            <div class="role-box">
              <span class="role-icon">🏪</span>
              <div>
                <strong>Sebagai Pemilik</strong>
                <p>Ubah peralatan menganggur di lemari menjadi sumber penghasilan pasif yang aman.</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- RIGHT FORM -->
      <div class="auth-form-side">
        <div class="form-header">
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
              <label class="form-label">Nomor WhatsApp / HP</label>
              <input
                v-model="form.phone"
                type="tel"
                class="form-input"
                placeholder="08123456789"
                required
              />
            </div>
          </div>

          <!-- Role Selection -->
          <div class="form-group">
            <label class="form-label">Peran Utama Anda</label>
            <div class="role-selector">
              <label :class="['role-option', { selected: form.role === 'RENTER' }]">
                <input type="radio" v-model="form.role" value="RENTER" />
                <span class="role-emoji">🎒</span>
                <div>
                  <strong>Penyewa</strong>
                  <small>Ingin menyewa barang</small>
                </div>
              </label>

              <label :class="['role-option', { selected: form.role === 'OWNER' }]">
                <input type="radio" v-model="form.role" value="OWNER" />
                <span class="role-emoji">🏪</span>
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
  padding: 50px 20px 80px;
  display: flex;
  justify-content: center;
}

.auth-card {
  display: grid;
  grid-template-columns: 1fr 1.2fr;
  max-width: 1040px;
  width: 100%;
  overflow: hidden;
  box-shadow: var(--shadow-xl);
  border-radius: var(--radius-xl);
}

.auth-banner {
  background: linear-gradient(135deg, #105C46 0%, #15966B 100%);
  color: #ffffff;
  padding: 50px 40px;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.banner-badge {
  display: inline-block;
  align-self: flex-start;
  padding: 4px 12px;
  background: rgba(255, 255, 255, 0.2);
  color: #ffffff;
  border-radius: 9999px;
  font-size: 0.78rem;
  font-weight: 700;
  margin-bottom: 20px;
}

.banner-title {
  color: #ffffff;
  font-size: 2.1rem;
  font-weight: 800;
  margin-bottom: 16px;
  line-height: 1.25;
}

.banner-text {
  font-size: 0.95rem;
  color: #E6F5EE;
  line-height: 1.6;
  margin-bottom: 36px;
}

.role-highlights {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.role-box {
  display: flex;
  gap: 12px;
  background: rgba(255, 255, 255, 0.1);
  padding: 14px 16px;
  border-radius: var(--radius-md);
  font-size: 0.85rem;
}

.role-icon {
  font-size: 1.5rem;
}

.role-box strong {
  display: block;
  color: #ffffff;
}

.role-box p {
  color: #D1FAE5;
  font-size: 0.8rem;
}

.auth-form-side {
  padding: 44px 40px;
  background: #ffffff;
}

.form-header {
  margin-bottom: 22px;
}

.auth-title {
  font-size: 1.8rem;
  font-weight: 800;
  margin-bottom: 4px;
}

.auth-subtitle {
  color: var(--text-muted);
  font-size: 0.9rem;
}

.form-row-2 {
  display: flex;
  gap: 14px;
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
  padding: 12px;
  border: 1.5px solid var(--border);
  border-radius: var(--radius-md);
  cursor: pointer;
  transition: all 0.2s;
}

.role-option input {
  display: none;
}

.role-option.selected {
  border-color: var(--primary);
  background-color: var(--accent);
}

.role-emoji {
  font-size: 1.4rem;
}

.role-option strong {
  display: block;
  font-size: 0.9rem;
  color: var(--text-main);
}

.role-option small {
  font-size: 0.72rem;
  color: var(--text-muted);
}

.alert-error {
  background: var(--danger-bg);
  border: 1px solid #fecaca;
  color: var(--danger);
  padding: 10px 14px;
  border-radius: var(--radius-md);
  font-size: 0.85rem;
  margin-bottom: 18px;
}

.auth-footer {
  text-align: center;
  margin-top: 20px;
  font-size: 0.88rem;
  color: var(--text-muted);
}

.login-link {
  color: var(--primary);
  font-weight: 700;
}

@media (max-width: 768px) {
  .auth-card {
    grid-template-columns: 1fr;
  }
  .form-row-2 {
    flex-direction: column;
    gap: 0;
  }
}
</style>
