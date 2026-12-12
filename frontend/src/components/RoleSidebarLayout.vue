<template>
  <div class="role-dashboard-shell container">
    <!-- Mobile Sidebar Drawer Toggle -->
    <div class="mobile-sidebar-bar">
      <div class="mobile-role-title">{{ panelTitle }}</div>
      <button type="button" class="btn btn-outline btn-sm" @click="mobileNavOpen = !mobileNavOpen">
        {{ mobileNavOpen ? 'Tutup Menu ✕' : 'Menu Dashboard ☰' }}
      </button>
    </div>

    <div class="shell-grid">
      <!-- ROLE-SPECIFIC SIDEBAR -->
      <aside :class="['role-sidebar', { open: mobileNavOpen }]" :aria-label="panelTitle">
        <div class="sidebar-identity">
          <span class="role-badge">{{ roleBadge }}</span>
          <div class="identity-name">{{ userName }}</div>
          <div class="identity-email">{{ userEmail }}</div>
        </div>

        <nav class="sidebar-nav">
          <template v-for="item in items" :key="item.label">
            <router-link
              v-if="item.to"
              :to="item.to"
              class="sidebar-link"
              @click="mobileNavOpen = false"
            >
              <span>{{ item.label }}</span>
              <span class="link-arrow">&rarr;</span>
            </router-link>

            <button
              v-else
              type="button"
              :class="['sidebar-link', { active: activeKey === item.key }]"
              @click="selectTab(item.key)"
            >
              <span>{{ item.label }}</span>
              <span v-if="item.count !== undefined && item.count > 0" class="sidebar-count">{{ item.count }}</span>
            </button>
          </template>
        </nav>

        <div class="sidebar-footer">
          <button type="button" class="sidebar-logout" @click="$emit('logout')">
            Logout
          </button>
        </div>
      </aside>

      <!-- MAIN ROLE WORKSPACE -->
      <div class="role-main-content">
        <slot />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';

defineProps({
  panelTitle: { type: String, required: true },
  roleBadge: { type: String, required: true },
  userName: { type: String, default: '' },
  userEmail: { type: String, default: '' },
  items: { type: Array, required: true },
  activeKey: { type: String, required: true }
});

const emit = defineEmits(['select', 'logout']);
const mobileNavOpen = ref(false);

function selectTab(key) {
  mobileNavOpen.value = false;
  emit('select', key);
}
</script>

<style scoped>
.role-dashboard-shell {
  padding-top: 32px;
  padding-bottom: 88px;
}

.mobile-sidebar-bar {
  display: none;
  justify-content: space-between;
  align-items: center;
  padding-bottom: 16px;
  margin-bottom: 16px;
  border-bottom: 1px solid var(--line);
}

.mobile-role-title {
  font-family: var(--font-heading);
  font-weight: 800;
  font-size: 1rem;
}

.shell-grid {
  display: grid;
  grid-template-columns: 248px 1fr;
  gap: clamp(28px, 3.5vw, 48px);
  align-items: start;
}

.role-sidebar {
  position: sticky;
  top: 92px;
  border-right: 1px solid var(--line);
  padding-right: 24px;
}

.sidebar-identity {
  padding-bottom: 20px;
  margin-bottom: 18px;
  border-bottom: 1px solid var(--line);
}

.role-badge {
  display: inline-block;
  font-size: 0.66rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  background: var(--ink);
  color: var(--white);
  padding: 3px 8px;
  border-radius: 2px;
  margin-bottom: 10px;
}

.identity-name {
  font-family: var(--font-heading);
  font-size: 1.02rem;
  font-weight: 800;
  color: var(--ink);
  line-height: 1.3;
}

.identity-email {
  font-size: 0.76rem;
  color: var(--muted);
  margin-top: 3px;
  word-break: break-all;
}

.sidebar-nav {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.sidebar-link {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 12px;
  background: none;
  border: none;
  border-left: 2px solid transparent;
  font-family: var(--font-heading);
  font-size: 0.86rem;
  font-weight: 500;
  color: var(--charcoal);
  text-align: left;
  cursor: pointer;
  transition: background-color 0.18s, border-color 0.18s, color 0.18s, transform 0.2s;
}

.sidebar-link:hover {
  background: var(--alabaster);
  color: var(--ink);
  transform: translateX(2px);
}

.sidebar-link.active {
  background: var(--alabaster);
  border-left-color: var(--ink);
  color: var(--ink);
  font-weight: 700;
}

.sidebar-count {
  font-size: 0.72rem;
  font-weight: 700;
  background: var(--ink);
  color: var(--white);
  padding: 1px 7px;
  border-radius: 9999px;
}

.link-arrow {
  color: var(--muted);
  font-size: 0.82rem;
}

.sidebar-footer {
  margin-top: 20px;
  padding-top: 16px;
  border-top: 1px solid var(--line);
}

.sidebar-logout {
  width: 100%;
  padding: 10px 12px;
  background: none;
  border: 1px solid var(--line);
  border-radius: var(--radius-sm);
  font-family: var(--font-heading);
  font-size: 0.84rem;
  font-weight: 700;
  color: var(--danger);
  cursor: pointer;
  text-align: left;
  transition: background-color 0.2s, border-color 0.2s;
}

.sidebar-logout:hover {
  background: var(--danger-bg);
  border-color: var(--danger);
}

.role-main-content {
  min-width: 0;
}

@media (max-width: 960px) {
  .mobile-sidebar-bar {
    display: flex;
  }
  .shell-grid {
    grid-template-columns: 1fr;
    gap: 20px;
  }
  .role-sidebar {
    display: none;
    position: static;
    border-right: none;
    border-bottom: 1px solid var(--line);
    padding: 16px;
    background: var(--alabaster);
    border-radius: var(--radius-md);
  }
  .role-sidebar.open {
    display: block;
  }
}
</style>
