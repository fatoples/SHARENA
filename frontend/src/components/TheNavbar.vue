<template>
  <header class="navbar-wrapper">
    <div class="container navbar-content">
      <!-- Brand Logo -->
      <router-link to="/" class="brand-logo">
        <div class="logo-icon">
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
          </svg>
        </div>
        <div class="brand-text">
          <span class="logo-name">SHARENA</span>
          <span class="logo-tagline hide-mobile">Share More, Own Less</span>
        </div>
      </router-link>

      <!-- Center Nav Links -->
      <nav class="nav-links hide-mobile">
        <router-link to="/" class="nav-item" exact-active-class="active">Beranda</router-link>
        <router-link to="/explore" class="nav-item" active-class="active">Jelajahi</router-link>
        <router-link to="/impact" class="nav-item" active-class="active">
          Dampak
          <span class="nav-pill">Social</span>
        </router-link>
        <router-link to="/about" class="nav-item" active-class="active">Cara Kerja</router-link>
      </nav>

      <!-- Right Actions -->
      <div class="nav-actions">
        <!-- Notification Bell (if logged in) -->
        <router-link v-if="auth.isAuthenticated" to="/notifications" class="icon-btn" title="Notifikasi">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
            <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
          </svg>
          <span v-if="unreadCount > 0" class="badge-dot">{{ unreadCount }}</span>
        </router-link>

        <!-- Guest state -->
        <template v-if="!auth.isAuthenticated">
          <router-link to="/login" class="btn btn-outline btn-sm">Masuk</router-link>
          <router-link to="/register" class="btn btn-primary btn-sm">Mulai Berbagi</router-link>
        </template>

        <!-- User Logged In state -->
        <div v-else class="user-menu-wrapper" @click.stop="isMenuOpen = !isMenuOpen">
          <button class="user-profile-btn" aria-haspopup="true">
            <img :src="auth.user?.profile_photo || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100'" alt="Avatar" class="avatar-img" />
            <span class="user-name hide-mobile">{{ auth.user?.full_name?.split(' ')[0] }}</span>
            <span class="role-chip">{{ auth.role }}</span>
            <svg class="chevron" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="6 9 12 15 18 9"></polyline>
            </svg>
          </button>

          <!-- Dropdown menu -->
          <div v-if="isMenuOpen" class="user-dropdown">
            <div class="dropdown-header">
              <div class="header-name">{{ auth.user?.full_name }}</div>
              <div class="header-email">{{ auth.user?.email }}</div>
            </div>
            <div class="dropdown-divider"></div>

            <router-link to="/dashboard/renter" class="dropdown-item">
              <span class="dropdown-icon">📦</span> Dashboard Penyewa
            </router-link>

            <router-link v-if="auth.isOwner || auth.isAdmin" to="/dashboard/owner" class="dropdown-item">
              <span class="dropdown-icon">🏪</span> Dashboard Pemilik
            </router-link>

            <router-link v-if="auth.isOwner || auth.isAdmin" to="/dashboard/owner/add-product" class="dropdown-item">
              <span class="dropdown-icon">➕</span> Tambah Barang Sewaan
            </router-link>

            <router-link v-if="auth.isAdmin" to="/admin" class="dropdown-item">
              <span class="dropdown-icon">🛡️</span> Dashboard Admin
            </router-link>

            <router-link to="/notifications" class="dropdown-item">
              <span class="dropdown-icon">🔔</span> Notifikasi
              <span v-if="unreadCount > 0" class="dropdown-count">{{ unreadCount }}</span>
            </router-link>

            <div class="dropdown-divider"></div>
            <button class="dropdown-item text-danger" @click="handleLogout">
              <span class="dropdown-icon">🚪</span> Keluar (Logout)
            </button>
          </div>
        </div>

        <!-- Mobile hamburger toggle -->
        <button class="mobile-toggle show-mobile-only" @click="mobileMenuOpen = !mobileMenuOpen">
          <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="3" y1="12" x2="21" y2="12"></line>
            <line x1="3" y1="6" x2="21" y2="6"></line>
            <line x1="3" y1="18" x2="21" y2="18"></line>
          </svg>
        </button>
      </div>
    </div>

    <!-- Mobile Navigation Drawer -->
    <div v-if="mobileMenuOpen" class="mobile-drawer show-mobile-only">
      <router-link to="/" class="mobile-link" @click="mobileMenuOpen = false">Beranda</router-link>
      <router-link to="/explore" class="mobile-link" @click="mobileMenuOpen = false">Jelajahi Barang</router-link>
      <router-link to="/impact" class="mobile-link" @click="mobileMenuOpen = false">Dampak Sosial & Ekonomi</router-link>
      <router-link to="/about" class="mobile-link" @click="mobileMenuOpen = false">Cara Kerja & Tentang Kami</router-link>
      <div v-if="auth.isAuthenticated" class="mobile-auth-section">
        <router-link to="/dashboard/renter" class="mobile-link" @click="mobileMenuOpen = false">Dashboard Penyewa</router-link>
        <router-link v-if="auth.isOwner || auth.isAdmin" to="/dashboard/owner" class="mobile-link" @click="mobileMenuOpen = false">Dashboard Pemilik</router-link>
        <router-link v-if="auth.isAdmin" to="/admin" class="mobile-link" @click="mobileMenuOpen = false">Dashboard Admin</router-link>
        <button class="btn btn-outline btn-sm w-full mt-2" @click="handleLogout">Keluar</button>
      </div>
      <div v-else class="mobile-auth-section">
        <router-link to="/login" class="btn btn-outline w-full mb-2" @click="mobileMenuOpen = false">Masuk</router-link>
        <router-link to="/register" class="btn btn-primary w-full" @click="mobileMenuOpen = false">Mulai Berbagi</router-link>
      </div>
    </div>
  </header>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth';
import { useToastStore } from '../stores/toast';
import { api } from '../services/api';

const auth = useAuthStore();
const toast = useToastStore();
const router = useRouter();

const isMenuOpen = ref(false);
const mobileMenuOpen = ref(false);
const unreadCount = ref(0);

async function fetchUnreadNotifications() {
  if (auth.isAuthenticated) {
    try {
      const res = await api.notifications.getAll();
      unreadCount.value = res.unread_count || 0;
    } catch (e) {}
  }
}

async function handleLogout() {
  isMenuOpen.value = false;
  mobileMenuOpen.value = false;
  await auth.logout();
  toast.info('Anda telah berhasil keluar.');
  router.push('/');
}

function closeDropdown() {
  isMenuOpen.value = false;
}

onMounted(() => {
  window.addEventListener('click', closeDropdown);
  fetchUnreadNotifications();
  // Poll notifications every 30s
  const interval = setInterval(fetchUnreadNotifications, 30000);
  onBeforeUnmount(() => {
    window.removeEventListener('click', closeDropdown);
    clearInterval(interval);
  });
});
</script>

<style scoped>
.navbar-wrapper {
  position: sticky;
  top: 0;
  z-index: 50;
  background-color: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(8px);
  border-bottom: 1px solid var(--border);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.02);
}

.navbar-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 72px;
}

.brand-logo {
  display: flex;
  align-items: center;
  gap: 12px;
}

.logo-icon {
  background: linear-gradient(135deg, var(--primary) 0%, var(--secondary) 100%);
  color: #ffffff;
  width: 40px;
  height: 40px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 10px rgba(21, 150, 107, 0.25);
}

.brand-text {
  display: flex;
  flex-direction: column;
}

.logo-name {
  font-family: var(--font-heading);
  font-size: 1.35rem;
  font-weight: 800;
  letter-spacing: -0.5px;
  color: var(--secondary);
}

.logo-tagline {
  font-size: 0.72rem;
  color: var(--text-muted);
  font-weight: 500;
  margin-top: -2px;
}

.nav-links {
  display: flex;
  align-items: center;
  gap: 28px;
}

.nav-item {
  font-size: 0.95rem;
  font-weight: 500;
  color: var(--text-main);
  transition: color 0.2s ease;
  display: flex;
  align-items: center;
  gap: 6px;
}

.nav-item:hover, .nav-item.active {
  color: var(--primary);
  font-weight: 600;
}

.nav-pill {
  font-size: 0.65rem;
  font-weight: 700;
  padding: 2px 6px;
  border-radius: 9999px;
  background-color: var(--accent);
  color: var(--secondary);
  text-transform: uppercase;
}

.nav-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}

.icon-btn {
  position: relative;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  border: 1px solid var(--border);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text-main);
  background: #ffffff;
  transition: all 0.2s;
}

.icon-btn:hover {
  background-color: var(--accent);
  color: var(--secondary);
}

.badge-dot {
  position: absolute;
  top: -4px;
  right: -4px;
  background-color: var(--danger);
  color: #ffffff;
  font-size: 0.65rem;
  font-weight: 700;
  min-width: 18px;
  height: 18px;
  border-radius: 9999px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 4px;
  border: 2px solid #ffffff;
}

.user-menu-wrapper {
  position: relative;
}

.user-profile-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 4px 10px 4px 4px;
  border: 1.5px solid var(--border);
  border-radius: 9999px;
  background: #ffffff;
  cursor: pointer;
  transition: all 0.2s ease;
}

.user-profile-btn:hover {
  border-color: var(--primary);
}

.avatar-img {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  object-fit: cover;
}

.user-name {
  font-size: 0.88rem;
  font-weight: 600;
  color: var(--text-main);
}

.role-chip {
  font-size: 0.65rem;
  font-weight: 700;
  padding: 2px 6px;
  border-radius: 4px;
  background-color: var(--accent);
  color: var(--secondary);
}

.chevron {
  color: var(--text-muted);
}

.user-dropdown {
  position: absolute;
  right: 0;
  top: calc(100% + 8px);
  width: 240px;
  background: #ffffff;
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-xl);
  border: 1px solid var(--border);
  padding: 8px 0;
  animation: slideInDown 0.15s ease forwards;
}

@keyframes slideInDown {
  from { opacity: 0; transform: translateY(-8px); }
  to { opacity: 1; transform: translateY(0); }
}

.dropdown-header {
  padding: 10px 16px;
}

.header-name {
  font-weight: 700;
  font-size: 0.92rem;
  color: var(--text-main);
}

.header-email {
  font-size: 0.78rem;
  color: var(--text-muted);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.dropdown-divider {
  height: 1px;
  background-color: var(--border);
  margin: 6px 0;
}

.dropdown-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 16px;
  font-size: 0.88rem;
  color: var(--text-main);
  background: none;
  border: none;
  width: 100%;
  text-align: left;
  cursor: pointer;
  transition: background 0.15s;
}

.dropdown-item:hover {
  background-color: var(--accent);
  color: var(--secondary);
}

.dropdown-icon {
  font-size: 1rem;
}

.dropdown-count {
  margin-left: auto;
  background: var(--danger);
  color: #fff;
  font-size: 0.7rem;
  font-weight: 700;
  padding: 1px 6px;
  border-radius: 9999px;
}

.text-danger {
  color: var(--danger);
}
.text-danger:hover {
  background-color: var(--danger-bg);
  color: var(--danger);
}

.mobile-toggle {
  background: none;
  border: none;
  cursor: pointer;
  color: var(--text-main);
  display: flex;
  align-items: center;
}

.mobile-drawer {
  background: #ffffff;
  border-bottom: 1px solid var(--border);
  padding: 16px 20px 24px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.mobile-link {
  font-size: 1rem;
  font-weight: 600;
  padding: 8px 0;
  color: var(--text-main);
}

.mobile-auth-section {
  border-top: 1px solid var(--border);
  padding-top: 14px;
  margin-top: 6px;
}
</style>
