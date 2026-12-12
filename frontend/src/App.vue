<template>
  <div class="app-layout">
    <TheNavbar v-if="!route.meta?.hidePublicChrome" />
    <main class="main-content">
      <router-view />
    </main>
    <TheFooter v-if="!route.meta?.hidePublicChrome" />
    <ToastContainer />
  </div>
</template>

<script setup>
import { onMounted } from 'vue';
import { useRoute } from 'vue-router';
import TheNavbar from './components/TheNavbar.vue';
import TheFooter from './components/TheFooter.vue';
import ToastContainer from './components/ToastContainer.vue';
import { useAuthStore } from './stores/auth';
import { useFavoritesStore } from './stores/favorites';
import { useNotificationStore } from './stores/notifications';

const route = useRoute();
const auth = useAuthStore();
const favStore = useFavoritesStore();
const notifStore = useNotificationStore();

onMounted(async () => {
  if (auth.token) {
    const user = await auth.fetchMe();
    if (user) {
      await Promise.all([
        favStore.loadFavorites(),
        notifStore.fetchAll()
      ]);
    }
  }
});
</script>

<style>
@import './assets/main.css';

.app-layout {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}

.main-content {
  flex: 1;
}
</style>
