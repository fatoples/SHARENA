import { createRouter, createWebHistory } from 'vue-router';
import { useAuthStore } from '../stores/auth';

const router = createRouter({
  history: createWebHistory(),
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) return savedPosition;
    return { top: 0 };
  },
  routes: [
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
      path: '/product/:id',
      name: 'ProductDetail',
      component: () => import('../pages/ProductDetailView.vue')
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
    {
      path: '/booking/:id',
      name: 'BookingDetail',
      component: () => import('../pages/BookingDetailView.vue'),
      meta: { requiresAuth: true }
    },
    {
      path: '/notifications',
      name: 'Notifications',
      component: () => import('../pages/NotificationsView.vue'),
      meta: { requiresAuth: true }
    },
    {
      path: '/dashboard/renter',
      name: 'RenterDashboard',
      component: () => import('../pages/RenterDashboardView.vue'),
      meta: { requiresAuth: true }
    },
    {
      path: '/dashboard/owner',
      name: 'OwnerDashboard',
      component: () => import('../pages/OwnerDashboardView.vue'),
      meta: { requiresAuth: true, requiresRole: ['OWNER', 'ADMIN'] }
    },
    {
      path: '/dashboard/owner/add-product',
      name: 'OwnerAddProduct',
      component: () => import('../pages/OwnerAddEditProductView.vue'),
      meta: { requiresAuth: true, requiresRole: ['OWNER', 'ADMIN'] }
    },
    {
      path: '/dashboard/owner/edit-product/:id',
      name: 'OwnerEditProduct',
      component: () => import('../pages/OwnerAddEditProductView.vue'),
      meta: { requiresAuth: true, requiresRole: ['OWNER', 'ADMIN'] }
    },
    {
      path: '/admin',
      name: 'AdminDashboard',
      component: () => import('../pages/AdminDashboardView.vue'),
      meta: { requiresAuth: true, requiresRole: ['ADMIN'] }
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
      if (auth.isRenter) return next({ name: 'RenterDashboard' });
      return next({ name: 'Landing' });
    }
  }

  next();
});

export default router;
