import { defineStore } from 'pinia';
import { api } from '../services/api';
import { useFavoritesStore } from './favorites';
import { useNotificationStore } from './notifications';

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: JSON.parse(localStorage.getItem('sharena_user') || 'null'),
    token: localStorage.getItem('sharena_token') || null,
    loading: false
  }),

  getters: {
    isAuthenticated: (state) => !!state.token && !!state.user,
    role: (state) => state.user?.role || 'GUEST',
    isOwner: (state) => state.user?.role === 'OWNER',
    isAdmin: (state) => state.user?.role === 'ADMIN',
    isRenter: (state) => state.user?.role === 'RENTER'
  },

  actions: {
    async login(email, password) {
      this.loading = true;
      try {
        const res = await api.auth.login({ email, password });
        this.token = res.token;
        this.user = res.user;
        localStorage.setItem('sharena_token', res.token);
        localStorage.setItem('sharena_user', JSON.stringify(res.user));
        const favStore = useFavoritesStore();
        favStore.clearFavorites();
        favStore.loadFavorites().catch(() => {});
        const notifStore = useNotificationStore();
        notifStore.clear();
        notifStore.fetchAll().catch(() => {});
        return res;
      } finally {
        this.loading = false;
      }
    },

    async register(payload) {
      this.loading = true;
      try {
        const res = await api.auth.register(payload);
        this.token = res.token;
        this.user = res.user;
        localStorage.setItem('sharena_token', res.token);
        localStorage.setItem('sharena_user', JSON.stringify(res.user));
        const favStore = useFavoritesStore();
        favStore.clearFavorites();
        favStore.loadFavorites().catch(() => {});
        const notifStore = useNotificationStore();
        notifStore.clear();
        notifStore.fetchAll().catch(() => {});
        return res;
      } finally {
        this.loading = false;
      }
    },

    async logout() {
      try {
        if (this.token) {
          await api.auth.logout().catch(() => {});
        }
      } finally {
        this.user = null;
        this.token = null;
        localStorage.removeItem('sharena_token');
        localStorage.removeItem('sharena_user');
        const favStore = useFavoritesStore();
        favStore.clearFavorites();
        const notifStore = useNotificationStore();
        notifStore.clear();
      }
    },

    async fetchMe() {
      if (!this.token) return null;
      try {
        const res = await api.auth.me();
        this.user = res.user;
        localStorage.setItem('sharena_user', JSON.stringify(res.user));
        return res.user;
      } catch (error) {
        if (error.status === 401 || error.status === 403) {
          this.logout();
        }
        return null;
      }
    }
  }
});
