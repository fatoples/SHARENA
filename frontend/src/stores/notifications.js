import { defineStore } from 'pinia';
import { api } from '../services/api';
import { useAuthStore } from './auth';

export const useNotificationStore = defineStore('notifications', {
  state: () => ({
    items: [],
    unreadCount: 0,
    loading: false
  }),

  actions: {
    async fetchAll() {
      const auth = useAuthStore();
      const token = localStorage.getItem('sharena_token');
      if (!auth.isAuthenticated || !token) {
        this.items = [];
        this.unreadCount = 0;
        return;
      }
      this.loading = true;
      try {
        const res = await api.notifications.getAll();
        this.items = res.notifications || [];
        this.unreadCount = res.unread_count || 0;
      } catch (e) {
        // Ignore transient network errors during polling
      } finally {
        this.loading = false;
      }
    },

    async markAsRead(id) {
      const target = this.items.find(n => n.id === id);
      if (target && !target.is_read) {
        target.is_read = true;
        if (this.unreadCount > 0) this.unreadCount -= 1;
      }
      await api.notifications.markAsRead(id).catch(() => {});
    },

    async markAllAsRead() {
      await api.notifications.markAllAsRead();
      this.items.forEach(n => { n.is_read = true; });
      this.unreadCount = 0;
    },

    clear() {
      this.items = [];
      this.unreadCount = 0;
    }
  }
});
