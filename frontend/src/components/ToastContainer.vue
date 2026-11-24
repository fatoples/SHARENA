<template>
  <div class="toast-container" aria-live="polite">
    <div
      v-for="toast in toastStore.toasts"
      :key="toast.id"
      :class="['toast', `toast-${toast.type}`]"
    >
      <div class="toast-icon">
        <span v-if="toast.type === 'success'">✅</span>
        <span v-else-if="toast.type === 'error'">❌</span>
        <span v-else-if="toast.type === 'warning'">⚠️</span>
        <span v-else>ℹ️</span>
      </div>
      <div class="toast-message">{{ toast.message }}</div>
      <button class="toast-close" @click="toastStore.remove(toast.id)">✕</button>
    </div>
  </div>
</template>

<script setup>
import { useToastStore } from '../stores/toast';

const toastStore = useToastStore();
</script>

<style scoped>
.toast-icon {
  font-size: 1.1rem;
  line-height: 1;
}
.toast-message {
  flex: 1;
  font-weight: 500;
}
.toast-close {
  background: none;
  border: none;
  color: #94a3b8;
  cursor: pointer;
  font-size: 0.9rem;
  padding: 0 4px;
}
.toast-close:hover {
  color: #334155;
}
</style>
