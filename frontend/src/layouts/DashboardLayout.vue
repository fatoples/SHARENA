<template>
  <div :class="['dash-shell', { 'sidebar-collapsed': isCollapsed }]">
    <!-- Mobile Drawer Backdrop -->
    <div
      v-if="mobileOpen"
      class="drawer-backdrop"
      @click="mobileOpen = false"
    ></div>

    <!-- PERSISTENT ROLE SIDEBAR -->
    <aside
      :class="['dash-sidebar', { collapsed: isCollapsed, 'mobile-open': mobileOpen }]"
      aria-label="Navigasi Dashboard"
    >
      <div class="sidebar-top">
        <router-link to="/" class="sidebar-brand" title="Kembali ke Halaman Publik SHARENA">
          <div class="logo-mark" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
            </svg>
          </div>
          <span v-if="!isCollapsed" class="logo-wordmark">SHARENA</span>
        </router-link>

        <button
          type="button"
          class="collapse-btn hide-mobile"
          :title="isCollapsed ? 'Perluas Sidebar' : 'Ciutkan Sidebar'"
          @click="toggleCollapse"
        >
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2">
            <polyline v-if="isCollapsed" points="9 18 15 12 9 6"></polyline>
            <polyline v-else points="15 18 9 12 15 6"></polyline>
          </svg>
        </button>

        <button
          type="button"
          class="collapse-btn show-mobile-only"
          aria-label="Tutup Menu"
          @click="mobileOpen = false"
        >
          ✕
        </button>
      </div>

      <nav class="sidebar-groups">
        <div v-for="group in sidebarGroups" :key="group.title" class="nav-group">
          <div v-if="!isCollapsed" class="group-title">{{ group.title }}</div>
          <div v-else class="group-divider"></div>

          <router-link
            v-for="item in group.items"
            :key="item.to"
            :to="item.to"
            class="sidebar-link"
            :class="{ active: isRouteActive(item) }"
            :title="isCollapsed ? item.label : undefined"
            @click="mobileOpen = false"
          >
            <span class="link-icon" aria-hidden="true" v-html="item.icon"></span>
            <span v-if="!isCollapsed" class="link-label">{{ item.label }}</span>
            <span
              v-if="!isCollapsed && item.badge && notifStore.unreadCount > 0"
              class="link-badge"
            >
              {{ notifStore.unreadCount }}
            </span>
          </router-link>
        </div>
      </nav>
    </aside>

    <!-- MAIN WORKSPACE COLUMN -->
    <div class="dash-workspace">
      <!-- PERSISTENT DASHBOARD HEADER -->
      <header class="dash-header">
        <div class="header-left">
          <button
            type="button"
            class="mobile-menu-btn show-mobile-only"
            aria-label="Buka Menu Navigasi"
            @click="mobileOpen = !mobileOpen"
          >
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="3" y1="6" x2="21" y2="6"></line>
              <line x1="3" y1="12" x2="21" y2="12"></line>
              <line x1="3" y1="18" x2="21" y2="18"></line>
            </svg>
          </button>

          <div class="header-title-block">
            <h1 class="header-page-title">{{ currentPageTitle }}</h1>
          </div>
        </div>

        <div class="header-right">
          <!-- Notification Bell -->
          <router-link
            :to="`${roleBase}/notifications`"
            class="header-bell"
            title="Notifikasi"
            aria-label="Notifikasi"
          >
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
              <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
              <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
            </svg>
            <span v-if="notifStore.unreadCount > 0" class="bell-badge">
              {{ notifStore.unreadCount }}
            </span>
          </router-link>

          <!-- User Avatar & Minimal Profile Dropdown (ONLY brief info, Profil Saya, Pengaturan Akun, Logout) -->
          <div class="profile-menu-wrap" @click.stop="profileOpen = !profileOpen">
            <button type="button" class="profile-trigger" aria-haspopup="true" :aria-expanded="profileOpen">
              <img
                :src="getAvatarUrl(auth.user?.profile_photo, auth.role)"
                alt="Avatar"
                class="header-avatar"
                @error="e => handleImgError(e, getDefaultAvatar(auth.role))"
              />
              <span class="header-short-name hide-mobile">{{ shortName }}</span>
              <svg class="hide-mobile" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="6 9 12 15 18 9"></polyline>
              </svg>
            </button>

            <div v-if="profileOpen" class="profile-dropdown">
              <div class="dropdown-user-info">
                <div class="dropdown-name">{{ auth.user?.full_name }}</div>
                <div class="dropdown-email">{{ auth.user?.email }}</div>
              </div>
              <div class="dropdown-sep"></div>

              <router-link
                :to="`${roleBase}/profile`"
                class="dropdown-link"
                @click="profileOpen = false"
              >
                Profil Saya
              </router-link>

              <router-link
                :to="`${roleBase}/settings`"
                class="dropdown-link"
                @click="profileOpen = false"
              >
                Pengaturan Akun
              </router-link>

              <div class="dropdown-sep"></div>

              <button
                type="button"
                class="dropdown-link dropdown-logout"
                @click="handleLogout"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      <!-- PAGE CONTENT AREA -->
      <main class="dash-content">
        <router-view />
      </main>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth';
import { useNotificationStore } from '../stores/notifications';
import { useToastStore } from '../stores/toast';
import { getAvatarUrl, getDefaultAvatar, handleImgError } from '../utils/media';

const route = useRoute();
const router = useRouter();
const auth = useAuthStore();
const notifStore = useNotificationStore();
const toast = useToastStore();

const isCollapsed = ref(localStorage.getItem('sharena_sidebar_collapsed') === 'true');
const mobileOpen = ref(false);
const profileOpen = ref(false);

const ICONS = {
  home: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>',
  search: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>',
  bag: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/></svg>',
  clock: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>',
  heart: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>',
  bell: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>',
  box: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/></svg>',
  plus: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>',
  inbox: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8"><polyline points="22 12 16 12 14 15 10 15 8 12 2 12"/><path d="M5.45 5.11L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/></svg>',
  calendar: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>',
  wallet: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>',
  star: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',
  users: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
  shield: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
  tag: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/></svg>',
  chart: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>'
};

const roleBase = computed(() => {
  if (auth.role === 'ADMIN') return '/admin';
  if (auth.role === 'OWNER') return '/dashboard/owner';
  return '/dashboard/renter';
});

const shortName = computed(() => auth.user?.full_name?.split(' ')[0] || 'Akun');
const currentPageTitle = computed(() => route.meta?.pageTitle || 'Dashboard');

const sidebarGroups = computed(() => {
  if (auth.role === 'RENTER') {
    return [
      {
        title: 'OVERVIEW',
        items: [
          { label: 'Dashboard Penyewa', to: '/dashboard/renter', exact: true, icon: ICONS.home }
        ]
      },
      {
        title: 'PENYEWAAN',
        items: [
          { label: 'Jelajahi Produk', to: '/explore', icon: ICONS.search },
          { label: 'Penyewaan Saya', to: '/dashboard/renter/bookings', icon: ICONS.bag },
          { label: 'Riwayat Booking', to: '/dashboard/renter/history', icon: ICONS.clock },
          { label: 'Wishlist', to: '/dashboard/renter/wishlist', icon: ICONS.heart }
        ]
      },
      {
        title: 'AKUN',
        items: [
          { label: 'Notifikasi', to: '/dashboard/renter/notifications', icon: ICONS.bell, badge: true }
        ]
      }
    ];
  }

  if (auth.role === 'OWNER') {
    return [
      {
        title: 'OVERVIEW',
        items: [
          { label: 'Dashboard Pemilik', to: '/dashboard/owner', exact: true, icon: ICONS.home }
        ]
      },
      {
        title: 'MANAJEMEN PRODUK',
        items: [
          { label: 'Produk Saya', to: '/dashboard/owner/products', icon: ICONS.box },
          { label: 'Tambah Barang Sewaan', to: '/dashboard/owner/add-product', icon: ICONS.plus }
        ]
      },
      {
        title: 'PENYEWAAN',
        items: [
          { label: 'Permintaan Booking', to: '/dashboard/owner/requests', icon: ICONS.inbox },
          { label: 'Kalender Penyewaan', to: '/dashboard/owner/calendar', icon: ICONS.calendar },
          { label: 'Riwayat Penyewaan', to: '/dashboard/owner/history', icon: ICONS.clock }
        ]
      },
      {
        title: 'BISNIS',
        items: [
          { label: 'Pendapatan', to: '/dashboard/owner/revenue', icon: ICONS.wallet },
          { label: 'Ulasan', to: '/dashboard/owner/reviews', icon: ICONS.star }
        ]
      },
      {
        title: 'AKUN',
        items: [
          { label: 'Notifikasi', to: '/dashboard/owner/notifications', icon: ICONS.bell, badge: true }
        ]
      }
    ];
  }

  if (auth.role === 'ADMIN') {
    return [
      {
        title: 'OVERVIEW',
        items: [
          { label: 'Dashboard Admin', to: '/admin', exact: true, icon: ICONS.home }
        ]
      },
      {
        title: 'MANAJEMEN PLATFORM',
        items: [
          { label: 'Manajemen Pengguna', to: '/admin/users', icon: ICONS.users },
          { label: 'Moderasi Produk', to: '/admin/products', icon: ICONS.box },
          { label: 'Manajemen Booking', to: '/admin/bookings', icon: ICONS.bag },
          { label: 'Manajemen Sengketa', to: '/admin/disputes', icon: ICONS.shield },
          { label: 'Kategori Produk', to: '/admin/categories', icon: ICONS.tag }
        ]
      },
      {
        title: 'ANALISIS',
        items: [
          { label: 'Laporan & Analitik', to: '/admin/analytics', icon: ICONS.chart }
        ]
      }
    ];
  }

  return [];
});

function isRouteActive(item) {
  if (item.exact) {
    return route.path === item.to;
  }
  return route.path === item.to || route.path.startsWith(`${item.to}/`);
}

function toggleCollapse() {
  isCollapsed.value = !isCollapsed.value;
  localStorage.setItem('sharena_sidebar_collapsed', String(isCollapsed.value));
}

function closeProfile() {
  profileOpen.value = false;
}

async function handleLogout() {
  profileOpen.value = false;
  mobileOpen.value = false;
  await auth.logout();
  toast.info('Anda telah berhasil keluar.');
  router.push('/');
}

let pollTimer = null;

onMounted(() => {
  window.addEventListener('click', closeProfile);
  notifStore.fetchAll();
  pollTimer = setInterval(() => notifStore.fetchAll(), 30000);
});

onBeforeUnmount(() => {
  window.removeEventListener('click', closeProfile);
  if (pollTimer) clearInterval(pollTimer);
});
</script>

<style scoped>
.dash-shell {
  display: flex;
  min-height: 100vh;
  background: var(--white);
}

/* SIDEBAR */
.dash-sidebar {
  width: 248px;
  flex-shrink: 0;
  background: var(--alabaster);
  border-right: 1px solid var(--line);
  display: flex;
  flex-direction: column;
  position: sticky;
  top: 0;
  height: 100vh;
  overflow-y: auto;
  transition: width 0.25s cubic-bezier(0.22, 1, 0.36, 1);
  z-index: 40;
}

.dash-sidebar.collapsed {
  width: 72px;
}

.sidebar-top {
  height: 68px;
  padding: 0 18px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1px solid var(--line);
  flex-shrink: 0;
}

.dash-sidebar.collapsed .sidebar-top {
  padding: 0 12px;
  justify-content: center;
  gap: 6px;
}

.sidebar-brand {
  display: flex;
  align-items: center;
  gap: 10px;
}

.logo-mark {
  width: 32px;
  height: 32px;
  background: var(--ink);
  color: var(--white);
  border-radius: var(--radius-sm);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.logo-wordmark {
  font-family: var(--font-heading);
  font-size: 0.96rem;
  font-weight: 800;
  letter-spacing: 0.16em;
  color: var(--ink);
}

.collapse-btn {
  background: none;
  border: 1px solid transparent;
  width: 28px;
  height: 28px;
  border-radius: var(--radius-sm);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: var(--muted);
  cursor: pointer;
  transition: color 0.18s, background-color 0.18s, border-color 0.18s;
}

.collapse-btn:hover {
  color: var(--ink);
  background: var(--white);
  border-color: var(--line);
}

.sidebar-groups {
  padding: 18px 12px 32px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.group-title {
  font-family: var(--font-heading);
  font-size: 0.64rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--muted);
  padding: 0 10px 8px;
}

.group-divider {
  height: 1px;
  background: var(--line);
  margin: 4px 8px 8px;
}

.nav-group {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.sidebar-link {
  display: flex;
  align-items: center;
  gap: 11px;
  padding: 9px 10px;
  border-radius: var(--radius-sm);
  font-family: var(--font-heading);
  font-size: 0.84rem;
  font-weight: 500;
  color: var(--charcoal);
  transition: background-color 0.18s, color 0.18s, transform 0.2s;
  position: relative;
}

.dash-sidebar.collapsed .sidebar-link {
  justify-content: center;
  padding: 10px;
}

.sidebar-link:hover {
  background: rgba(17, 17, 17, 0.05);
  color: var(--ink);
}

.sidebar-link.active {
  background: var(--ink);
  color: var(--white);
  font-weight: 600;
}

.link-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.link-label {
  flex: 1;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.link-badge {
  background: var(--ink);
  color: var(--white);
  font-size: 0.66rem;
  font-weight: 700;
  padding: 1px 6px;
  border-radius: 9999px;
}

.sidebar-link.active .link-badge {
  background: var(--white);
  color: var(--ink);
}

/* WORKSPACE */
.dash-workspace {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
}

.dash-header {
  height: 68px;
  padding: 0 clamp(20px, 3vw, 40px);
  border-bottom: 1px solid var(--line);
  background: rgba(255, 255, 255, 0.96);
  backdrop-filter: blur(8px);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  position: sticky;
  top: 0;
  z-index: 30;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}

.mobile-menu-btn {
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

.header-page-title {
  font-size: clamp(1rem, 1.8vw, 1.2rem);
  font-weight: 800;
  color: var(--ink);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-shrink: 0;
}

.header-bell {
  position: relative;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: var(--ink);
  border: 1px solid transparent;
  transition: background-color 0.2s, border-color 0.2s;
}

.header-bell:hover {
  background: var(--alabaster);
  border-color: var(--line);
}

.bell-badge {
  position: absolute;
  top: 1px;
  right: 1px;
  min-width: 16px;
  height: 16px;
  padding: 0 4px;
  border-radius: 9999px;
  background: var(--ink);
  color: var(--white);
  font-size: 0.62rem;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
}

.profile-menu-wrap {
  position: relative;
}

.profile-trigger {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 4px 10px 4px 4px;
  background: var(--white);
  border: 1px solid var(--line);
  border-radius: 9999px;
  cursor: pointer;
  transition: border-color 0.2s;
}

.profile-trigger:hover {
  border-color: var(--ink);
}

.header-avatar {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  object-fit: cover;
  filter: grayscale(20%);
}

.header-short-name {
  font-family: var(--font-heading);
  font-size: 0.84rem;
  font-weight: 600;
  color: var(--ink);
}

.profile-dropdown {
  position: absolute;
  top: calc(100% + 10px);
  right: 0;
  width: 228px;
  background: var(--white);
  border: 1px solid var(--line);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-lg);
  padding: 8px 0;
  z-index: 100;
}

.dropdown-user-info {
  padding: 10px 16px;
}

.dropdown-name {
  font-family: var(--font-heading);
  font-size: 0.88rem;
  font-weight: 700;
  color: var(--ink);
}

.dropdown-email {
  font-size: 0.74rem;
  color: var(--muted);
  margin-top: 2px;
  word-break: break-all;
}

.dropdown-sep {
  height: 1px;
  background: var(--line);
  margin: 6px 0;
}

.dropdown-link {
  display: block;
  width: 100%;
  padding: 9px 16px;
  font-size: 0.84rem;
  font-weight: 500;
  color: var(--ink);
  text-align: left;
  background: none;
  border: none;
  cursor: pointer;
  transition: background-color 0.15s;
}

.dropdown-link:hover {
  background: var(--alabaster);
}

.dropdown-logout {
  color: var(--danger);
  font-weight: 600;
}

.dash-content {
  flex: 1;
  padding: clamp(24px, 3vw, 40px);
  max-width: 1180px;
  width: 100%;
}

.drawer-backdrop {
  display: none;
}

@media (max-width: 960px) {
  .drawer-backdrop {
    display: block;
    position: fixed;
    inset: 0;
    background: rgba(17, 17, 17, 0.5);
    z-index: 45;
  }

  .dash-sidebar {
    position: fixed;
    top: 0;
    left: 0;
    bottom: 0;
    transform: translateX(-100%);
    transition: transform 0.28s cubic-bezier(0.22, 1, 0.36, 1);
    z-index: 50;
  }

  .dash-sidebar.mobile-open {
    transform: translateX(0);
    width: 260px;
  }

  .profile-trigger {
    padding: 3px;
  }
}
</style>
