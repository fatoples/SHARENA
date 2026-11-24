<template>
  <div class="auth-page container">
    <div class="auth-card card">
      <!-- LEFT ARTWORK / BRANDING -->
      <div class="auth-banner hide-mobile">
        <div class="banner-content">
          <div class="banner-badge">Ekosistem Berbagi</div>
          <h2 class="banner-title">"Share More, Own Less."</h2>
          <p class="banner-text">
            Bergabunglah bersama ribuan orang yang telah merasakan manfaat menyewa daripada membeli. Hemat pengeluaran, peroleh penghasilan pasif, dan dukung kelestarian lingkungan.
          </p>

          <div class="banner-features">
            <div class="feat-item">
              <span>🛡️</span>
              <div>
                <strong>Simulasi Deposit Transparan</strong>
                <p>Jaminan keamanan bagi pemilik dan penyewa.</p>
              </div>
            </div>
            <div class="feat-item">
              <span>🤝</span>
              <div>
                <strong>Komunitas Terverifikasi</strong>
                <p>Identitas akun tervalidasi untuk transaksi aman.</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- RIGHT FORM -->
      <div class="auth-form-side">
        <div class="form-header">
          <h1 class="auth-title">Masuk ke SHARENA</h1>
          <p class="auth-subtitle">Kelola rental barang, pantau booking, dan mulai berbagi.</p>
        </div>

        <!-- DEMO ACCOUNTS QUICK BUTTONS -->
        <div class="demo-box">
          <div class="demo-label">⚡ Akses Cepat Akun Demo (Uji Coba Penguji):</div>
          <div class="demo-buttons">
            <button
              type="button"
              class="btn-demo demo-renter"
              @click="fillDemo('renter@sharena.test', 'Renter123!')"
              title="Masuk sebagai Penyewa"
            >
              🎓 Penyewa
            </button>
            <button
              type="button"
              class="btn-demo demo-owner"
              @click="fillDemo('owner@sharena.test', 'Owner123!')"
              title="Masuk sebagai Pemilik Barang"
            >
              💼 Pemilik
            </button>
            <button
              type="button"
              class="btn-demo demo-admin"
              @click="fillDemo('admin@sharena.test', 'Admin123!')"
              title="Masuk sebagai Administrator"
            >
              🛡️ Admin
            </button>
          </div>
        </div>

        <!-- LOGIN FORM -->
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
              <a href="#" class="forgot-link" @click.prevent="toast.info('Gunakan password demo yang tersedia di atas.')">Lupa password?</a>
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
  toast.info(`Akun demo ${email} diisi. Silakan klik tombol Masuk.`);
}

async function handleLogin() {
  loading.value = true;
  try {
    const res = await auth.login(form.email, form.password);
    toast.success(`Selamat datang kembali, ${res.user.full_name}!`);

    // Redirect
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
  padding: 50px 20px 80px;
  display: flex;
  justify-content: center;
}

.auth-card {
  display: grid;
  grid-template-columns: 1fr 1fr;
  max-width: 940px;
  width: 100%;
  overflow: hidden;
  box-shadow: var(--shadow-xl);
  border-radius: var(--radius-xl);
}

/* LEFT BANNER */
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

.banner-features {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.feat-item {
  display: flex;
  gap: 12px;
  font-size: 0.85rem;
}

.feat-item strong {
  display: block;
  color: #ffffff;
}

.feat-item p {
  color: #D1FAE5;
  font-size: 0.8rem;
}

/* RIGHT FORM */
.auth-form-side {
  padding: 50px 44px;
  background: #ffffff;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.form-header {
  margin-bottom: 24px;
}

.auth-title {
  font-size: 1.8rem;
  font-weight: 800;
  margin-bottom: 6px;
}

.auth-subtitle {
  color: var(--text-muted);
  font-size: 0.92rem;
}

.demo-box {
  background: #f8faf9;
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  padding: 12px 14px;
  margin-bottom: 24px;
}

.demo-label {
  font-size: 0.75rem;
  font-weight: 700;
  color: var(--text-muted);
  margin-bottom: 8px;
}

.demo-buttons {
  display: flex;
  gap: 8px;
}

.btn-demo {
  flex: 1;
  padding: 6px 8px;
  border-radius: 6px;
  border: 1px solid var(--border);
  font-size: 0.78rem;
  font-weight: 700;
  background: #ffffff;
  cursor: pointer;
  transition: all 0.2s;
}

.demo-renter:hover {
  background: #EFF6FF;
  border-color: #3B82F6;
  color: #1D4ED8;
}

.demo-owner:hover {
  background: #ECFDF5;
  border-color: #10B981;
  color: #047857;
}

.demo-admin:hover {
  background: #FEF3C7;
  border-color: #F59E0B;
  color: #B45309;
}

.label-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.forgot-link {
  font-size: 0.8rem;
  color: var(--primary);
}

.auth-form {
  margin-bottom: 24px;
}

.auth-footer {
  text-align: center;
  font-size: 0.88rem;
  color: var(--text-muted);
}

.register-link {
  color: var(--primary);
  font-weight: 700;
}

@media (max-width: 768px) {
  .auth-card {
    grid-template-columns: 1fr;
  }
  .auth-form-side {
    padding: 36px 24px;
  }
}
</style>
