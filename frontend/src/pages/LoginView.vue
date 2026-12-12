<template>
  <div class="auth-page container">
    <div class="auth-split">
      <!-- LEFT EDITORIAL BRANDING -->
      <div class="auth-banner hide-mobile">
        <span class="eyebrow eyebrow-light">Ekosistem Berbagi</span>
        <h2 class="banner-title">"Share More, Own Less."</h2>
        <p class="banner-text">
          Masuk untuk mengelola penyewaan barang, memantau transaksi, dan berpartisipasi dalam ekonomi berbagi bersama SHARENA.
        </p>

        <div class="banner-points">
          <div class="point-item">
            <strong>Simulasi Deposit Transparan</strong>
            <p>Jaminan keamanan dicatat di sistem bagi pemilik dan penyewa.</p>
          </div>
          <div class="point-item">
            <strong>Komunitas Terverifikasi</strong>
            <p>Hak akses berbasis peran dan bukti foto kondisi transaksi.</p>
          </div>
        </div>
      </div>

      <!-- RIGHT FORM -->
      <div class="auth-form-side">
        <div class="form-header">
          <span class="eyebrow">Akses Akun</span>
          <h1 class="auth-title">Masuk ke SHARENA</h1>
          <p class="auth-subtitle">Gunakan email dan password akun Anda atau pilih akun demo.</p>
        </div>

        <!-- DEMO ACCOUNTS QUICK BUTTONS -->
        <div class="demo-box">
          <div class="demo-label">Akses Cepat Akun Demo:</div>
          <div class="demo-buttons">
            <button
              type="button"
              class="btn btn-outline btn-sm"
              @click="fillDemo('renter@sharena.test', 'Renter123!')"
            >
              Penyewa
            </button>
            <button
              type="button"
              class="btn btn-outline btn-sm"
              @click="fillDemo('owner@sharena.test', 'Owner123!')"
            >
              Pemilik
            </button>
            <button
              type="button"
              class="btn btn-outline btn-sm"
              @click="fillDemo('admin@sharena.test', 'Admin123!')"
            >
              Admin
            </button>
          </div>
        </div>

        <form @submit.prevent="handleLogin" class="auth-form">
          <div class="form-group">
            <label class="form-label">Email</label>
            <input
              v-model="form.email"
              type="email"
              class="form-input"
              placeholder="nama@email.com"
              required
              autocomplete="email"
            />
          </div>

          <div class="form-group">
            <div class="label-row">
              <label class="form-label">Password</label>
              <a href="#" class="forgot-link" @click.prevent="toast.info('Gunakan tombol akses cepat akun demo di atas.')">Lupa password?</a>
            </div>
            <input
              v-model="form.password"
              type="password"
              class="form-input"
              placeholder="Minimal 8 karakter"
              required
              autocomplete="current-password"
            />
          </div>

          <button type="submit" class="btn btn-primary w-full btn-lg" :disabled="loading">
            <span v-if="loading">Memeriksa kredensial...</span>
            <span v-else>Masuk ke Akun</span>
          </button>
        </form>

        <div class="auth-footer">
          Belum memiliki akun?
          <router-link to="/register" class="register-link">Daftar sekarang</router-link>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { reactive, ref } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useAuthStore } from '../stores/auth';
import { useToastStore } from '../stores/toast';

const router = useRouter();
const route = useRoute();
const auth = useAuthStore();
const toast = useToastStore();

const loading = ref(false);

const form = reactive({
  email: '',
  password: ''
});

function fillDemo(email, pass) {
  form.email = email;
  form.password = pass;
  toast.info(`Akun demo ${email} diisi. Silakan klik Masuk.`);
}

async function handleLogin() {
  loading.value = true;
  try {
    const res = await auth.login(form.email, form.password);
    toast.success(`Selamat datang kembali, ${res.user.full_name}!`);

    const redirectUrl = route.query.redirect;
    if (redirectUrl) {
      router.push(redirectUrl);
    } else if (res.user.role === 'ADMIN') {
      router.push('/admin');
    } else if (res.user.role === 'OWNER') {
      router.push('/dashboard/owner');
    } else {
      router.push('/dashboard/renter');
    }
  } catch (error) {
    toast.error(error.message || 'Login gagal. Periksa kembali email dan password Anda.');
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
  grid-template-columns: 1fr 1fr;
  max-width: 960px;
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
  font-size: 2.1rem;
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
  padding: 48px 44px;
  display: flex;
  flex-direction: column;
  justify-content: center;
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

.demo-box {
  background: var(--alabaster);
  border: 1px solid var(--line);
  border-radius: var(--radius-sm);
  padding: 12px 14px;
  margin-bottom: 24px;
}

.demo-label {
  font-size: 0.72rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--muted);
  margin-bottom: 8px;
}

.demo-buttons {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.label-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.forgot-link {
  font-size: 0.78rem;
  color: var(--muted);
  text-decoration: underline;
  margin-bottom: 8px;
}

.w-full {
  width: 100%;
}

.auth-footer {
  margin-top: 24px;
  text-align: center;
  font-size: 0.86rem;
  color: var(--muted);
}

.register-link {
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
}
</style>
