<template>
  <div class="forbidden-page container">
    <div class="forbidden-inner">
      <span class="eyebrow">403 · Akses Terbatas</span>
      <h1 class="forbidden-title">Anda Tidak Memiliki Akses ke Halaman Ini</h1>
      <p class="forbidden-desc">
        Halaman yang Anda tuju hanya dapat diakses oleh peran akun tertentu. Sistem SHARENA menerapkan pembatasan hak akses berbasis peran demi keamanan data pengguna.
      </p>
      <div class="forbidden-actions">
        <router-link :to="ownDashboard" class="btn btn-primary">
          Kembali ke Dashboard Saya
        </router-link>
        <router-link to="/" class="btn btn-outline">
          Ke Halaman Utama
        </router-link>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue';
import { useAuthStore } from '../stores/auth';

const auth = useAuthStore();

const ownDashboard = computed(() => {
  if (auth.isAdmin) return '/admin';
  if (auth.isOwner) return '/dashboard/owner';
  if (auth.isRenter) return '/dashboard/renter';
  return '/login';
});
</script>

<style scoped>
.forbidden-page {
  padding: 96px 20px;
  display: flex;
  justify-content: center;
}

.forbidden-inner {
  max-width: 560px;
  text-align: center;
}

.forbidden-title {
  font-size: clamp(1.75rem, 3vw, 2.3rem);
  font-weight: 800;
  margin: 12px 0 14px;
}

.forbidden-desc {
  color: var(--muted);
  font-size: 0.96rem;
  line-height: 1.65;
  margin-bottom: 28px;
}

.forbidden-actions {
  display: flex;
  justify-content: center;
  gap: 12px;
  flex-wrap: wrap;
}
</style>
