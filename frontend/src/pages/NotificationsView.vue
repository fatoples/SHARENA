<template>
  <div class="notifications-page container">
    <div class="notif-header card">
      <div>
        <h1 class="page-title">Pusat Notifikasi 🔔</h1>
        <p class="page-subtitle">Informasi status transaksi, pembayaran simulasi, dan kabar terbaru sewa Anda.</p>
      </div>

      <div class="header-actions">
        <button
          class="btn btn-outline btn-sm"
          :disabled="unreadCount === 0"
          @click="markAllAsRead"
        >
          ✓ Tandai Semua Sudah Dibaca
        </button>
      </div>
    </div>

    <!-- NOTIFICATIONS LIST -->
    <div class="notif-list-container">
      <div v-if="loading" class="card skeleton" style="height: 250px;"></div>

      <div v-else-if="notifications.length === 0" class="empty-state card">
        <div class="empty-icon">📭</div>
        <h3>Tidak Ada Notifikasi</h3>
        <p>Anda belum memiliki pemberitahuan baru.</p>
      </div>

      <div v-else class="notif-items-list">
        <div
          v-for="n in notifications"
          :key="n.id"
          :class="['notif-item card', { unread: !n.is_read }]"
          @click="handleClickNotification(n)"
        >
          <div class="notif-bullet">
            <span v-if="!n.is_read" class="dot-unread"></span>
          </div>

          <div class="notif-content">
            <div class="notif-top">
              <h3 class="notif-item-title">{{ n.title }}</h3>
              <span class="notif-time">{{ formatDate(n.created_at) }}</span>
            </div>
            <p class="notif-message">{{ n.message }}</p>
          </div>

          <div class="notif-arrow">&rarr;</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { api } from '../services/api';
import { useToastStore } from '../stores/toast';

const router = useRouter();
const toast = useToastStore();

const notifications = ref([]);
const unreadCount = ref(0);
const loading = ref(true);

function formatDate(dateStr) {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit'
  });
}

async function loadNotifications() {
  loading.value = true;
  try {
    const res = await api.notifications.getAll();
    notifications.value = res.notifications || [];
    unreadCount.value = res.unread_count || 0;
  } catch (e) {
    console.error('Failed to load notifications', e);
  } finally {
    loading.value = false;
  }
}

async function markAllAsRead() {
  try {
    await api.notifications.markAllAsRead();
    notifications.value.forEach(n => { n.is_read = true; });
    unreadCount.value = 0;
    toast.success('Semua notifikasi ditandai sudah dibaca.');
  } catch (e) {
    toast.error('Gagal menandai notifikasi.');
  }
}

async function handleClickNotification(n) {
  if (!n.is_read) {
    await api.notifications.markAsRead(n.id).catch(() => {});
    n.is_read = true;
    if (unreadCount.value > 0) unreadCount.value--;
  }
  if (n.action_url) {
    router.push(n.action_url);
  }
}

onMounted(() => {
  loadNotifications();
});
</script>

<style scoped>
.notifications-page {
  padding-top: 30px;
  padding-bottom: 70px;
  max-width: 820px;
}

.notif-header {
  padding: 24px 30px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  flex-wrap: wrap;
  gap: 16px;
}

.page-title {
  font-size: 1.6rem;
  font-weight: 800;
  margin-bottom: 4px;
}

.page-subtitle {
  color: var(--text-muted);
  font-size: 0.88rem;
}

.notif-items-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.notif-item {
  padding: 18px 20px;
  display: flex;
  align-items: center;
  gap: 16px;
  cursor: pointer;
  transition: all 0.2s;
}

.notif-item:hover {
  transform: translateX(4px);
  border-color: var(--primary);
}

.notif-item.unread {
  background: #f4fbf7;
  border-left: 4px solid var(--primary);
}

.notif-bullet {
  width: 14px;
  display: flex;
  justify-content: center;
}

.dot-unread {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: var(--primary);
}

.notif-content {
  flex: 1;
}

.notif-top {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  margin-bottom: 4px;
}

.notif-item-title {
  font-size: 0.98rem;
  font-weight: 700;
}

.notif-time {
  font-size: 0.75rem;
  color: var(--text-muted);
}

.notif-message {
  font-size: 0.88rem;
  color: #475569;
  line-height: 1.45;
}

.notif-arrow {
  color: var(--text-muted);
  font-size: 1.2rem;
}
</style>
