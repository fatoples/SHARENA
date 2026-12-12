<template>
  <div class="notifications-page">
    <div class="notif-header">
      <div>
        <p class="page-desc">Pembaruan status transaksi, pembayaran simulasi, dan aktivitas akun Anda.</p>
      </div>
      <button
        type="button"
        class="btn btn-outline btn-sm"
        :disabled="notifStore.unreadCount === 0"
        @click="markAllAsRead"
      >
        ✓ Tandai Semua Sudah Dibaca
      </button>
    </div>

    <div v-if="notifStore.loading" class="skeleton" style="height: 220px;"></div>

    <div v-else-if="notifStore.items.length === 0" class="empty-block">
      <h3>Tidak Ada Notifikasi</h3>
      <p>Anda belum memiliki pemberitahuan baru saat ini.</p>
    </div>

    <div v-else class="notif-layout">
      <div class="notif-list">
        <button
          v-for="n in notifStore.items"
          :key="n.id"
          type="button"
          :class="['notif-item', { unread: !n.is_read, selected: selectedNotif?.id === n.id }]"
          @click="openNotification(n)"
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
        </button>
      </div>

      <!-- Inline Notification Detail Panel (keeps user inside Dashboard Layout) -->
      <aside v-if="selectedNotif" class="notif-detail card">
        <div class="detail-head">
          <span class="eyebrow">Detail Notifikasi</span>
          <span :class="['badge', selectedNotif.is_read ? 'badge-verified' : 'badge-pending']">
            {{ selectedNotif.is_read ? 'Sudah Dibaca' : 'Belum Dibaca' }}
          </span>
        </div>
        <h2 class="detail-title">{{ selectedNotif.title }}</h2>
        <div class="detail-time">{{ formatDate(selectedNotif.created_at) }}</div>
        <p class="detail-body">{{ selectedNotif.message }}</p>

        <div class="detail-actions">
          <router-link
            v-if="resolvedActionUrl(selectedNotif.action_url)"
            :to="resolvedActionUrl(selectedNotif.action_url)"
            class="btn btn-primary btn-sm"
          >
            Buka Halaman Terkait &rarr;
          </router-link>
          <router-link :to="roleBase" class="btn btn-outline btn-sm">
            Kembali ke Ringkasan Dashboard
          </router-link>
        </div>
      </aside>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useAuthStore } from '../stores/auth';
import { useNotificationStore } from '../stores/notifications';
import { useToastStore } from '../stores/toast';

const auth = useAuthStore();
const notifStore = useNotificationStore();
const toast = useToastStore();

const selectedNotif = ref(null);

const roleBase = computed(() => {
  if (auth.role === 'ADMIN') return '/admin';
  if (auth.role === 'OWNER') return '/dashboard/owner';
  return '/dashboard/renter';
});

function formatDate(dateStr) {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

function resolvedActionUrl(url) {
  if (!url) return null;
  if (url.startsWith('/booking/')) {
    return `${roleBase.value}${url}`;
  }
  if (url === '/dashboard/owner' && auth.role === 'OWNER') return '/dashboard/owner/requests';
  if (url === '/admin' && auth.role === 'ADMIN') return '/admin/disputes';
  return url;
}

async function openNotification(n) {
  selectedNotif.value = n;
  if (!n.is_read) {
    await notifStore.markAsRead(n.id);
  }
}

async function markAllAsRead() {
  try {
    await notifStore.markAllAsRead();
    toast.success('Semua notifikasi ditandai sudah dibaca.');
  } catch (e) {
    toast.error('Gagal menandai notifikasi.');
  }
}

onMounted(async () => {
  await notifStore.fetchAll();
  if (notifStore.items.length > 0) {
    selectedNotif.value = notifStore.items[0];
  }
});
</script>

<style scoped>
.notif-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 14px;
  padding-bottom: 18px;
  border-bottom: 1px solid var(--line);
  margin-bottom: 20px;
}

.page-desc {
  color: var(--muted);
  font-size: 0.9rem;
}

.notif-layout {
  display: grid;
  grid-template-columns: 1.25fr 0.95fr;
  gap: 24px;
  align-items: start;
}

.notif-list {
  display: flex;
  flex-direction: column;
  border-top: 1px solid var(--line);
}

.notif-item {
  width: 100%;
  text-align: left;
  background: none;
  border: none;
  border-bottom: 1px solid var(--line);
  padding: 16px 14px;
  display: flex;
  align-items: flex-start;
  gap: 12px;
  cursor: pointer;
  transition: background-color 0.18s;
}

.notif-item:hover {
  background: var(--alabaster);
}

.notif-item.unread {
  background: var(--alabaster);
  border-left: 3px solid var(--ink);
}

.notif-item.selected {
  background: #EFEFED;
}

.notif-bullet {
  width: 10px;
  padding-top: 6px;
}

.dot-unread {
  display: block;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--ink);
}

.notif-content {
  flex: 1;
  min-width: 0;
}

.notif-top {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 10px;
  margin-bottom: 4px;
}

.notif-item-title {
  font-size: 0.94rem;
  font-weight: 700;
}

.notif-time {
  font-size: 0.72rem;
  color: var(--muted);
  white-space: nowrap;
}

.notif-message {
  font-size: 0.84rem;
  color: var(--charcoal);
  line-height: 1.5;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.notif-detail {
  padding: 24px;
  position: sticky;
  top: 92px;
}

.detail-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.detail-title {
  font-size: 1.2rem;
  font-weight: 800;
  margin-bottom: 6px;
}

.detail-time {
  font-size: 0.76rem;
  color: var(--muted);
  margin-bottom: 14px;
}

.detail-body {
  font-size: 0.92rem;
  color: var(--charcoal);
  line-height: 1.65;
  margin-bottom: 22px;
}

.detail-actions {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.empty-block {
  padding: 56px 0;
  text-align: center;
  color: var(--muted);
}

@media (max-width: 900px) {
  .notif-layout {
    grid-template-columns: 1fr;
  }
  .notif-detail {
    position: static;
  }
}
</style>
