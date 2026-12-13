import { createRouter, createWebHistory } from 'vue-router';
import { useAuthStore } from '../stores/auth';
import DashboardLayout from '../layouts/DashboardLayout.vue';

function getRoleBase(role) {
  if (role === 'ADMIN') return '/admin';
  if (role === 'OWNER') return '/dashboard/owner';
  return '/dashboard/renter';
}

const router = createRouter({
  history: createWebHistory(),
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) return savedPosition;
    if (to.hash) {
      return { el: to.hash, behavior: 'smooth' };
    }
    return { top: 0 };
  },
  routes: [
    // PUBLIC ROUTES (Landing Page & Marketplace)
    {
      path: '/',
      name: 'Landing',
      component: () => import('../pages/LandingView.vue')
    },
    {
      path: '/explore',
      name: 'Explore',
      component: () => import('../pages/ExploreView.vue')
    },
    {
      path: '/categories',
      name: 'Categories',
      component: () => import('../pages/CategoriesView.vue')
    },
    {
      path: '/product/:id',
      name: 'ProductDetail',
      component: () => import('../pages/ProductDetailView.vue')
    },
    {
      path: '/owner/:id',
      name: 'PublicOwner',
      component: () => import('../pages/PublicOwnerView.vue')
    },
    {
      path: '/impact',
      name: 'Impact',
      component: () => import('../pages/ImpactView.vue')
    },
    {
      path: '/about',
      name: 'About',
      component: () => import('../pages/AboutView.vue')
    },
    {
      path: '/login',
      name: 'Login',
      component: () => import('../pages/LoginView.vue'),
      meta: { guestOnly: true }
    },
    {
      path: '/register',
      name: 'Register',
      component: () => import('../pages/RegisterView.vue'),
      meta: { guestOnly: true }
    },

    // ROLE-AWARE REDIRECTS SO /notifications & /booking/:id STAY INSIDE PERSISTENT DASHBOARD LAYOUT
    {
      path: '/notifications',
      meta: { requiresAuth: true },
      redirect: () => {
        const auth = useAuthStore();
        return `${getRoleBase(auth.role)}/notifications`;
      }
    },
    {
      path: '/booking/:id',
      meta: { requiresAuth: true },
      redirect: (to) => {
        const auth = useAuthStore();
        return `${getRoleBase(auth.role)}/booking/${to.params.id}`;
      }
    },

    // RENTER DASHBOARD NESTED ROUTES
    {
      path: '/dashboard/renter',
      component: DashboardLayout,
      meta: { requiresAuth: true, requiresRole: ['RENTER'], hidePublicChrome: true },
      children: [
        {
          path: '',
          name: 'RenterDashboard',
          component: () => import('../pages/renter/RenterOverviewView.vue'),
          meta: { pageTitle: 'Dashboard Penyewa' }
        },
        {
          path: 'bookings',
          name: 'RenterBookings',
          component: () => import('../pages/renter/RenterBookingsView.vue'),
          meta: { pageTitle: 'Penyewaan Saya' }
        },
        {
          path: 'history',
          name: 'RenterHistory',
          component: () => import('../pages/renter/RenterHistoryView.vue'),
          meta: { pageTitle: 'Riwayat Booking' }
        },
        {
          path: 'wishlist',
          name: 'RenterWishlist',
          component: () => import('../pages/renter/RenterWishlistView.vue'),
          meta: { pageTitle: 'Wishlist' }
        },
        {
          path: 'notifications',
          name: 'RenterNotifications',
          component: () => import('../pages/NotificationsView.vue'),
          meta: { pageTitle: 'Notifikasi' }
        },
        {
          path: 'booking/:id',
          name: 'RenterBookingDetail',
          component: () => import('../pages/BookingDetailView.vue'),
          meta: { pageTitle: 'Detail Booking' }
        },
        {
          path: 'profile',
          name: 'RenterProfile',
          component: () => import('../pages/account/AccountProfileView.vue'),
          meta: { pageTitle: 'Profil Saya' }
        },
        {
          path: 'settings',
          name: 'RenterSettings',
          component: () => import('../pages/account/AccountSettingsView.vue'),
          meta: { pageTitle: 'Pengaturan Akun' }
        }
      ]
    },

    // OWNER DASHBOARD NESTED ROUTES
    {
      path: '/dashboard/owner',
      component: DashboardLayout,
      meta: { requiresAuth: true, requiresRole: ['OWNER'], hidePublicChrome: true },
      children: [
        {
          path: '',
          name: 'OwnerDashboard',
          component: () => import('../pages/owner/OwnerOverviewView.vue'),
          meta: { pageTitle: 'Dashboard Pemilik' }
        },
        {
          path: 'products',
          name: 'OwnerProducts',
          component: () => import('../pages/owner/OwnerProductsView.vue'),
          meta: { pageTitle: 'Produk Saya' }
        },
        {
          path: 'add-product',
          name: 'OwnerAddProduct',
          component: () => import('../pages/OwnerAddEditProductView.vue'),
          meta: { pageTitle: 'Tambah Barang Sewaan' }
        },
        {
          path: 'edit-product/:id',
          name: 'OwnerEditProduct',
          component: () => import('../pages/OwnerAddEditProductView.vue'),
          meta: { pageTitle: 'Edit Barang Sewaan' }
        },
        {
          path: 'requests',
          name: 'OwnerRequests',
          component: () => import('../pages/owner/OwnerRequestsView.vue'),
          meta: { pageTitle: 'Permintaan Booking' }
        },
        {
          path: 'calendar',
          name: 'OwnerCalendar',
          component: () => import('../pages/owner/OwnerCalendarView.vue'),
          meta: { pageTitle: 'Kalender Penyewaan' }
        },
        {
          path: 'history',
          name: 'OwnerHistory',
          component: () => import('../pages/owner/OwnerHistoryView.vue'),
          meta: { pageTitle: 'Riwayat Penyewaan' }
        },
        {
          path: 'revenue',
          name: 'OwnerRevenue',
          component: () => import('../pages/owner/OwnerRevenueView.vue'),
          meta: { pageTitle: 'Pendapatan' }
        },
        {
          path: 'reviews',
          name: 'OwnerReviews',
          component: () => import('../pages/owner/OwnerReviewsView.vue'),
          meta: { pageTitle: 'Ulasan' }
        },
        {
          path: 'notifications',
          name: 'OwnerNotifications',
          component: () => import('../pages/NotificationsView.vue'),
          meta: { pageTitle: 'Notifikasi' }
        },
        {
          path: 'booking/:id',
          name: 'OwnerBookingDetail',
          component: () => import('../pages/BookingDetailView.vue'),
          meta: { pageTitle: 'Detail Booking' }
        },
        {
          path: 'profile',
          name: 'OwnerProfile',
          component: () => import('../pages/account/AccountProfileView.vue'),
          meta: { pageTitle: 'Profil Saya' }
        },
        {
          path: 'settings',
          name: 'OwnerSettings',
          component: () => import('../pages/account/AccountSettingsView.vue'),
          meta: { pageTitle: 'Pengaturan Akun' }
        }
      ]
    },

    // ADMIN DASHBOARD NESTED ROUTES
    {
      path: '/admin',
      component: DashboardLayout,
      meta: { requiresAuth: true, requiresRole: ['ADMIN'], hidePublicChrome: true },
      children: [
        {
          path: '',
          name: 'AdminDashboard',
          component: () => import('../pages/admin/AdminOverviewView.vue'),
          meta: { pageTitle: 'Dashboard Admin' }
        },
        {
          path: 'users',
          name: 'AdminUsers',
          component: () => import('../pages/admin/AdminUsersView.vue'),
          meta: { pageTitle: 'Manajemen Pengguna' }
        },
        {
          path: 'products',
          name: 'AdminProducts',
          component: () => import('../pages/admin/AdminProductsView.vue'),
          meta: { pageTitle: 'Moderasi Produk' }
        },
        {
          path: 'bookings',
          name: 'AdminBookings',
          component: () => import('../pages/admin/AdminBookingsView.vue'),
          meta: { pageTitle: 'Manajemen Booking' }
        },
        {
          path: 'disputes',
          name: 'AdminDisputes',
          component: () => import('../pages/admin/AdminDisputesView.vue'),
          meta: { pageTitle: 'Manajemen Sengketa' }
        },
        {
          path: 'categories',
          name: 'AdminCategories',
          component: () => import('../pages/admin/AdminCategoriesView.vue'),
          meta: { pageTitle: 'Kategori Produk' }
        },
        {
          path: 'analytics',
          name: 'AdminAnalytics',
          component: () => import('../pages/admin/AdminAnalyticsView.vue'),
          meta: { pageTitle: 'Laporan & Analitik' }
        },
        {
          path: 'logs',
          name: 'AdminLogs',
          component: () => import('../pages/admin/AdminLogsView.vue'),
          meta: { pageTitle: 'Admin Logs' }
        },
        {
          path: 'platform-settings',
          name: 'AdminPlatformSettings',
          component: () => import('../pages/admin/AdminPlatformSettingsView.vue'),
          meta: { pageTitle: 'Pengaturan Platform' }
        },
        {
          path: 'notifications',
          name: 'AdminNotifications',
          component: () => import('../pages/NotificationsView.vue'),
          meta: { pageTitle: 'Notifikasi' }
        },
        {
          path: 'booking/:id',
          name: 'AdminBookingDetail',
          component: () => import('../pages/BookingDetailView.vue'),
          meta: { pageTitle: 'Detail Booking' }
        },
        {
          path: 'profile',
          name: 'AdminProfile',
          component: () => import('../pages/account/AccountProfileView.vue'),
          meta: { pageTitle: 'Profil Saya' }
        },
        {
          path: 'settings',
          name: 'AdminSettings',
          component: () => import('../pages/account/AccountSettingsView.vue'),
          meta: { pageTitle: 'Pengaturan Akun' }
        }
      ]
    },

    {
      path: '/403',
      name: 'Forbidden',
      component: () => import('../pages/ForbiddenView.vue')
    },
    {
      path: '/:pathMatch(.*)*',
      redirect: '/'
    }
  ]
});

router.beforeEach((to, from, next) => {
  const auth = useAuthStore();

  if (to.meta.requiresAuth && !auth.isAuthenticated) {
    return next({ name: 'Login', query: { redirect: to.fullPath } });
  }

  if (to.meta.guestOnly && auth.isAuthenticated) {
    if (auth.isAdmin) return next({ name: 'AdminDashboard' });
    if (auth.isOwner) return next({ name: 'OwnerDashboard' });
    return next({ name: 'RenterDashboard' });
  }

  if (to.meta.requiresRole) {
    if (!to.meta.requiresRole.includes(auth.role)) {
      return next({ name: 'Forbidden' });
    }
  }

  next();
});

export default router;
