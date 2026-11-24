<template>
  <div class="app-layout">
    <TheNavbar />
    <main class="main-content">
      <router-view />
    </main>
    <TheFooter />
    <ToastContainer />
  </div>
</template>

<script setup>
import { onMounted } from 'vue';
import TheNavbar from './components/TheNavbar.vue';
import TheFooter from './components/TheFooter.vue';
import ToastContainer from './components/ToastContainer.vue';
import { useAuthStore } from './stores/auth';
import { useFavoritesStore } from './stores/favorites';

const auth = useAuthStore();
const favStore = useFavoritesStore();

onMounted(async () => {
  if (auth.isAuthenticated) {
    await auth.fetchMe();
    await favStore.loadFavorites();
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
