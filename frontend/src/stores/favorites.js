import { defineStore } from 'pinia';
import { api } from '../services/api';
import { useAuthStore } from './auth';

export const useFavoritesStore = defineStore('favorites', {
  state: () => ({
    favoriteIds: new Set(),
    items: [],
    loading: false
  }),

  getters: {
    isFavorite: (state) => (productId) => state.favoriteIds.has(Number(productId))
  },

  actions: {
    async loadFavorites() {
      const auth = useAuthStore();
      if (!auth.isAuthenticated) return;

      this.loading = true;
      try {
        const res = await api.favorites.getAll();
        this.items = res.favorites || [];
        this.favoriteIds = new Set(this.items.map(f => Number(f.id)));
      } catch (e) {
        console.error('Failed to load favorites', e);
      } finally {
        this.loading = false;
      }
    },

    clearFavorites() {
      this.favoriteIds = new Set();
      this.items = [];
    },

    async toggleFavorite(product) {
      const auth = useAuthStore();
      if (!auth.isAuthenticated) return false;

      const pId = Number(product.id);
      if (this.favoriteIds.has(pId)) {
        this.favoriteIds.delete(pId);
        this.items = this.items.filter(item => Number(item.id) !== pId);
        await api.favorites.remove(pId).catch(() => {});
        return false;
      } else {
        this.favoriteIds.add(pId);
        this.items.unshift(product);
        await api.favorites.add(pId).catch(() => {});
        return true;
      }
    }
  }
});
