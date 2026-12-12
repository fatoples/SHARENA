<template>
  <header class="navbar-wrapper">
    <div class="container navbar-content">
      <!-- Brand Logo -->
      <router-link to="/" class="brand-logo" @click="mobileMenuOpen = false">
        <div class="logo-mark" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
          </svg>
        </div>
        <div class="brand-text">
          <span class="logo-name">SHARENA</span>
          <span class="logo-tagline hide-mobile">Share More, Own Less</span>
        </div>
      </router-link>

      <!-- Public Center Nav Links with Interactive 3D Hover -->
      <nav class="nav-links hide-mobile" aria-label="Navigasi Utama">
        <router-link
          v-for="item in publicNavItems"
          :key="item.to"
          :to="item.to"
          class="nav-item"
          :class="{ active: isNavActive(item) }"
          :style="getNavStyle(item.to)"
          @mousemove="e => onNavMove(e, item.to)"
          @mouseleave="() => onNavLeave(item.to)"
        >
          <span class="nav-label">{{ item.label }}</span>
        </router-link>
      </nav>

      <!-- Right Actions -->
      <div class="nav-actions">
        <!-- Notification Bell (authenticated users) -->
        <router-link
          v-if="auth.isAuthenticated"
          :to="`${dashboardHome}/notifications`"
          class="icon-btn"
          title="Notifikasi"
          aria-label="Notifikasi"
        >
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
            <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
            <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
          </svg>
          <span v-if="unreadCount > 0" class="badge-dot">{{ unreadCount }}</span>
        </router-link>

        <!-- Guest state -->
        <template v-if="!auth.isAuthenticated">
          <router-link to="/login" class="nav-text-action hide-mobile">Masuk</router-link>
          <router-link to="/register" class="btn btn-primary btn-sm nav-cta">Daftar</router-link>
        </template>

        <!-- Authenticated User Menu (Strictly Role-Scoped) -->
        <div v-else class="user-menu-wrapper" @click.stop="isMenuOpen = !isMenuOpen">
          <button class="user-profile-btn" type="button" aria-haspopup="true" :aria-expanded="isMenuOpen">
            <img
              :src="getAvatarUrl(auth.user?.profile_photo, auth.role)"
              alt="Avatar"
              class="avatar-img"
              @error="e => handleImgError(e, getDefaultAvatar(auth.role))"
            />
            <span class="user-name hide-mobile">{{ auth.user?.full_name?.split(' ')[0] }}</span>
            <span class="role-chip hide-mobile">{{ roleLabel }}</span>
            <svg class="chevron hide-mobile" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="6 9 12 15 18 9"></polyline>
            </svg>
          </button>

          <!-- Dropdown menu: minimal profile links without duplicating dashboard sidebar -->
          <div v-if="isMenuOpen" class="user-dropdown">
            <div class="dropdown-header">
              <div class="header-name">{{ auth.user?.full_name }}</div>
              <div class="header-email">{{ auth.user?.email }}</div>
            </div>
            <div class="dropdown-divider"></div>

            <router-link :to="dashboardHome" class="dropdown-item" @click="isMenuOpen = false">
              <span>Buka Dashboard</span>
            </router-link>

            <router-link :to="`${dashboardHome}/profile`" class="dropdown-item" @click="isMenuOpen = false">
              <span>Profil Saya</span>
            </router-link>

            <router-link :to="`${dashboardHome}/settings`" class="dropdown-item" @click="isMenuOpen = false">
              <span>Pengaturan Akun</span>
            </router-link>

            <div class="dropdown-divider"></div>
            <button class="dropdown-item text-danger" type="button" @click="handleLogout">
              <span>Logout</span>
            </button>
          </div>
        </div>

        <!-- Mobile hamburger toggle -->
        <button
          class="mobile-toggle show-mobile-only"
          type="button"
          aria-label="Menu Navigasi"
          @click="mobileMenuOpen = !mobileMenuOpen"
        >
          <svg v-if="!mobileMenuOpen" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8">
            <line x1="3" y1="7" x2="21" y2="7"></line>
            <line x1="3" y1="12" x2="21" y2="12"></line>
            <line x1="3" y1="17" x2="21" y2="17"></line>
          </svg>
          <svg v-else viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>
      </div>
    </div>

    <!-- Mobile Navigation Drawer -->
    <div v-if="mobileMenuOpen" class="mobile-drawer show-mobile-only">
      <div class="container mobile-drawer-inner">
        <router-link
          v-for="item in publicNavItems"
          :key="item.to"
          :to="item.to"
          class="mobile-link"
          @click="mobileMenuOpen = false"
        >
          {{ item.label }}
        </router-link>

        <div v-if="auth.isAuthenticated" class="mobile-auth-section">
          <router-link :to="dashboardHome" class="mobile-link" @click="mobileMenuOpen = false">Buka Dashboard</router-link>
          <router-link :to="`${dashboardHome}/profile`" class="mobile-link" @click="mobileMenuOpen = false">Profil Saya</router-link>
          <router-link :to="`${dashboardHome}/settings`" class="mobile-link" @click="mobileMenuOpen = false">Pengaturan Akun</router-link>
          <button class="btn btn-outline btn-sm mobile-full-btn" type="button" @click="handleLogout">Logout</button>
        </div>
        <div v-else class="mobile-auth-section mobile-auth-btns">
          <router-link to="/login" class="btn btn-outline btn-sm mobile-full-btn" @click="mobileMenuOpen = false">Masuk</router-link>
          <router-link to="/register" class="btn btn-primary btn-sm mobile-full-btn" @click="mobileMenuOpen = false">Daftar</router-link>
        </div>
      </div>
    </div>
  </header>
</template>

<script setup>
import { ref, reactive, computed, watch, onMounted, onBeforeUnmount } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useAuthStore } from '../stores/auth';
import { useToastStore } from '../stores/toast';
import { api } from '../services/api';
import { getAvatarUrl, getDefaultAvatar, handleImgError } from '../utils/media';

const auth = useAuthStore();
const toast = useToastStore();
const router = useRouter();
const route = useRoute();

const isMenuOpen = ref(false);
const mobileMenuOpen = ref(false);
const unreadCount = ref(0);

const publicNavItems = [
  { to: '/', label: 'Home', exact: true },
  { to: '/explore', label: 'Explore' },
  { to: '/#categories', label: 'Categories', hash: '#categories' },
  { to: '/#how-it-works', label: 'How It Works', hash: '#how-it-works' },
  { to: '/impact', label: 'Our Impact' },
  { to: '/#meet-our-team', label: 'Meet Our Team', hash: '#meet-our-team' }
];

const roleLabel = computed(() => {
  if (auth.role === 'ADMIN') return 'ADMIN';
  if (auth.role === 'OWNER') return 'OWNER';
  if (auth.role === 'RENTER') return 'RENTER';
  return '';
});

const dashboardHome = computed(() => {
  if (auth.role === 'ADMIN') return '/admin';
  if (auth.role === 'OWNER') return '/dashboard/owner';
  return '/dashboard/renter';
});

const navTransforms = reactive({});
let finePointerEnabled = false;

function isNavActive(item) {
  if (item.exact) return route.path === '/' && !route.hash;
  if (item.hash) return route.path === '/' && route.hash === item.hash;
  return route.path.startsWith(item.to);
}

function getNavStyle(key) {
  return navTransforms[key] || {};
}

function onNavMove(e, key) {
  if (!finePointerEnabled) return;
  const el = e.currentTarget;
  const rect = el.getBoundingClientRect();
  const x = (e.clientX - rect.left) / rect.width;
  const y = (e.clientY - rect.top) / rect.height;
  const rotateY = (x - 0.5) * 9;
  const rotateX = (0.5 - y) * 7;
  navTransforms[key] = {
    transform: `perspective(600px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translate3d(0, -1.5px, 10px)`,
    transition: 'transform 0.08s ease-out'
  };
}

function onNavLeave(key) {
  navTransforms[key] = {
    transform: 'perspective(600px) rotateX(0deg) rotateY(0deg) translate3d(0, 0, 0)',
    transition: 'transform 0.35s cubic-bezier(0.22, 1, 0.36, 1)'
  };
}

async function fetchUnreadNotifications() {
  if (!auth.isAuthenticated || auth.role === 'ADMIN') {
    unreadCount.value = 0;
    return;
  }
  try {
    const res = await api.notifications.getAll();
    unreadCount.value = res.unread_count || 0;
  } catch (e) {
    // Ignore polling failure silently
  }
}

async function handleLogout() {
  isMenuOpen.value = false;
  mobileMenuOpen.value = false;
  await auth.logout();
  unreadCount.value = 0;
  toast.info('Anda telah berhasil keluar.');
  router.push('/');
}

function closeDropdown() {
  isMenuOpen.value = false;
}

watch(() => auth.isAuthenticated, (val) => {
  if (val) fetchUnreadNotifications();
  else unreadCount.value = 0;
});

onMounted(() => {
  const fine = window.matchMedia('(pointer: fine)').matches;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  finePointerEnabled = fine && !reduced;

  window.addEventListener('click', closeDropdown);
  if (auth.isAuthenticated) {
    fetchUnreadNotifications();
  }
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
  z-index: 60;
  background-color: rgba(255, 255, 255, 0.96);
  backdrop-filter: blur(8px);
  border-bottom: 1px solid var(--line);
}

.navbar-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  height: 74px;
  min-width: 0;
}

.brand-logo {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-shrink: 0;
  min-width: 0;
}

.logo-mark {
  background: var(--ink);
  color: var(--white);
  width: 34px;
  height: 34px;
  border-radius: var(--radius-sm);
  display: flex;
  align-items: center;
  justify-content: center;
  transition: transform 0.3s cubic-bezier(0.22, 1, 0.36, 1);
}

.brand-logo:hover .logo-mark {
  transform: perspective(500px) translate3d(0, -1px, 6px);
}

.brand-text {
  display: flex;
  flex-direction: column;
}

.logo-name {
  font-family: var(--font-heading);
  font-size: 1.05rem;
  font-weight: 800;
  letter-spacing: 0.16em;
  color: var(--ink);
  line-height: 1.1;
}

.logo-tagline {
  font-size: 0.62rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--muted);
  font-weight: 500;
  margin-top: 2px;
}

/* 3D Interactive Navigation Links */
.nav-links {
  display: flex;
  align-items: center;
  gap: 22px;
}

.nav-item {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 2px;
  font-family: var(--font-heading);
  font-size: 0.84rem;
  font-weight: 500;
  color: var(--charcoal);
  white-space: nowrap;
  transform-style: preserve-3d;
  will-change: transform;
  transition: color 0.2s ease, text-shadow 0.25s ease;
}

.nav-item::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  bottom: 2px;
  height: 1.5px;
  background-color: var(--ink);
  transform: scaleX(0);
  transform-origin: left center;
  transition: transform 0.28s cubic-bezier(0.22, 1, 0.36, 1);
}

.nav-item:hover {
  color: var(--ink);
  text-shadow: 0 4px 12px rgba(17, 17, 17, 0.12);
}

.nav-item:hover::after,
.nav-item.active::after {
  transform: scaleX(1);
}

.nav-item.active {
  color: var(--ink);
  font-weight: 700;
}

.nav-actions {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-shrink: 0;
}

.nav-text-action {
  font-family: var(--font-heading);
  font-size: 0.86rem;
  font-weight: 600;
  color: var(--ink);
  padding: 8px 10px;
  transition: opacity 0.2s;
}

.nav-text-action:hover {
  opacity: 0.65;
}

.icon-btn {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  color: var(--ink);
  transition: background-color 0.2s, transform 0.25s ease;
}

.icon-btn:hover {
  background-color: var(--alabaster);
  transform: perspective(500px) translate3d(0, -1px, 6px);
}

.badge-dot {
  position: absolute;
  top: 2px;
  right: 2px;
  background-color: var(--ink);
  color: var(--white);
  font-size: 0.62rem;
  font-weight: 700;
  min-width: 16px;
  height: 16px;
  border-radius: 9999px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 4px;
}

.user-menu-wrapper {
  position: relative;
}

.user-profile-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 4px 10px 4px 4px;
  background: var(--white);
  border: 1px solid var(--line);
  border-radius: 9999px;
  cursor: pointer;
  transition: border-color 0.2s, transform 0.25s ease;
}

.user-profile-btn:hover {
  border-color: var(--ink);
  transform: perspective(500px) translate3d(0, -1px, 6px);
}

.avatar-img {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  object-fit: cover;
  filter: grayscale(20%);
}

.user-name {
  font-size: 0.84rem;
  font-weight: 600;
  color: var(--ink);
}

.role-chip {
  font-size: 0.62rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  background-color: var(--alabaster);
  color: var(--charcoal);
  padding: 2px 6px;
  border-radius: 2px;
}

.user-dropdown {
  position: absolute;
  top: calc(100% + 10px);
  right: 0;
  width: 256px;
  background: var(--white);
  border: 1px solid var(--line);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-lg);
  padding: 8px 0;
  z-index: 100;
}

.dropdown-header {
  padding: 10px 16px;
}

.header-name {
  font-weight: 700;
  font-size: 0.9rem;
  color: var(--ink);
}

.header-email {
  font-size: 0.74rem;
  color: var(--muted);
  margin-top: 2px;
  word-break: break-all;
}

.dropdown-divider {
  height: 1px;
  background-color: var(--line);
  margin: 6px 0;
}

.dropdown-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 9px 16px;
  font-size: 0.84rem;
  font-weight: 500;
  color: var(--ink);
  width: 100%;
  text-align: left;
  background: none;
  border: none;
  cursor: pointer;
  transition: background-color 0.15s;
}

.dropdown-item:hover {
  background-color: var(--alabaster);
}

.dropdown-count {
  background-color: var(--ink);
  color: var(--white);
  font-size: 0.7rem;
  font-weight: 700;
  padding: 1px 7px;
  border-radius: 9999px;
}

.text-danger {
  color: var(--danger);
}

.mobile-toggle {
  background: none;
  border: 1px solid var(--line);
  border-radius: var(--radius-sm);
  width: 36px;
  height: 36px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: var(--ink);
  cursor: pointer;
  flex-shrink: 0;
}

.mobile-drawer {
  background: var(--white);
  border-bottom: 1px solid var(--line);
  padding: 16px 0 24px;
  max-height: calc(100vh - 70px);
  overflow-y: auto;
}

.mobile-drawer-inner {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.mobile-link {
  padding: 10px 0;
  font-size: 0.94rem;
  font-weight: 600;
  color: var(--ink);
  border-bottom: 1px solid var(--alabaster);
}

.mobile-role-caption {
  font-size: 0.72rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--muted);
  margin-top: 8px;
  margin-bottom: 4px;
}

.mobile-auth-section {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding-top: 10px;
}

.mobile-auth-btns {
  flex-direction: row;
  gap: 10px;
}

.mobile-full-btn {
  flex: 1;
  width: 100%;
}

@media (max-width: 1120px) {
  .nav-links {
    gap: 14px;
  }
  .nav-item {
    font-size: 0.8rem;
  }
}

@media (max-width: 768px) {
  .navbar-content {
    height: 64px;
    gap: 8px;
  }
  .nav-actions {
    gap: 8px;
  }
  .nav-cta {
    padding: 7px 12px;
    font-size: 0.78rem;
  }
  .user-profile-btn {
    padding: 3px;
  }
}
</style>
