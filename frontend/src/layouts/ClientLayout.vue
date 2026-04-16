<template>
  <div class="client-layout">
    <!-- Sidebar -->
    <aside class="sidebar" :class="{ 'sidebar--collapsed': uiStore.sidebarCollapsed }">
      <div class="sidebar-header">
        <img src="@/assets/logo.svg" alt="SIM Assurances" class="sidebar-logo" />
        <span v-if="!uiStore.sidebarCollapsed" class="sidebar-brand">SIM Assurances</span>
      </div>

      <nav class="sidebar-nav">
        <RouterLink to="/client/dashboard" class="nav-item" active-class="nav-item--active">
          <span class="nav-icon">📊</span>
          <span v-if="!uiStore.sidebarCollapsed" class="nav-label">{{ t('nav.dashboard') }}</span>
        </RouterLink>
        <RouterLink to="/client/contracts" class="nav-item" active-class="nav-item--active">
          <span class="nav-icon">📄</span>
          <span v-if="!uiStore.sidebarCollapsed" class="nav-label">{{ t('nav.contracts') }}</span>
        </RouterLink>
        <RouterLink to="/client/claims" class="nav-item" active-class="nav-item--active">
          <span class="nav-icon">🛡️</span>
          <span v-if="!uiStore.sidebarCollapsed" class="nav-label">{{ t('nav.claims') }}</span>
        </RouterLink>
        <RouterLink to="/client/payments" class="nav-item" active-class="nav-item--active">
          <span class="nav-icon">💳</span>
          <span v-if="!uiStore.sidebarCollapsed" class="nav-label">{{ t('nav.payments') }}</span>
        </RouterLink>
      </nav>

      <div class="sidebar-footer">
        <RouterLink to="/client/profile" class="nav-item" active-class="nav-item--active">
          <span class="nav-icon">👤</span>
          <span v-if="!uiStore.sidebarCollapsed" class="nav-label">{{ t('nav.profile') }}</span>
        </RouterLink>
        <button class="nav-item nav-item--danger" @click="handleLogout">
          <span class="nav-icon">🚪</span>
          <span v-if="!uiStore.sidebarCollapsed" class="nav-label">{{ t('nav.logout') }}</span>
        </button>
      </div>
    </aside>

    <!-- Main -->
    <div class="main-wrapper">
      <!-- Navbar -->
      <header class="navbar">
        <button class="navbar-toggle" @click="uiStore.toggleSidebar" aria-label="Basculer le menu">
          ☰
        </button>
        <div class="navbar-right">
          <span class="navbar-user">{{ authStore.user?.fullName }}</span>
        </div>
      </header>

      <!-- Content -->
      <main class="main-content">
        <Transition name="fade" mode="out-in">
          <RouterView />
        </Transition>
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth.store';
import { useUiStore } from '@/stores/ui.store';

const { t } = useI18n();
const router = useRouter();
const authStore = useAuthStore();
const uiStore = useUiStore();

const handleLogout = () => {
  authStore.logout();
  router.push('/auth/login');
};
</script>

<style scoped>
.client-layout {
  display: flex;
  min-height: 100vh;
  background: var(--color-bg);
}

/* Sidebar */
.sidebar {
  width: var(--sidebar-width);
  min-height: 100vh;
  background: var(--color-primary);
  display: flex;
  flex-direction: column;
  position: fixed;
  left: 0;
  top: 0;
  bottom: 0;
  z-index: 100;
  transition: width var(--transition-normal);
  overflow-x: hidden;
}

.sidebar--collapsed {
  width: 64px;
}

.sidebar-header {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-5) var(--space-4);
  border-bottom: 1px solid rgba(255,255,255,0.1);
  min-height: var(--navbar-height);
}

.sidebar-logo {
  width: 36px;
  height: 36px;
  flex-shrink: 0;
  filter: brightness(0) invert(1);
}

.sidebar-brand {
  font-weight: var(--font-bold);
  font-size: var(--text-sm);
  color: white;
  white-space: nowrap;
}

.sidebar-nav {
  flex: 1;
  padding: var(--space-4) var(--space-2);
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}

.sidebar-footer {
  padding: var(--space-4) var(--space-2);
  border-top: 1px solid rgba(255,255,255,0.1);
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}

.nav-item {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-3) var(--space-3);
  border-radius: var(--radius-md);
  color: rgba(255, 255, 255, 0.7);
  font-size: var(--text-sm);
  font-weight: var(--font-medium);
  text-decoration: none;
  transition: all var(--transition-fast);
  white-space: nowrap;
}

.nav-item:hover {
  background: rgba(255, 255, 255, 0.1);
  color: white;
}

.nav-item--active {
  background: rgba(255, 255, 255, 0.15);
  color: white;
}

.nav-item--danger:hover {
  background: rgba(239, 68, 68, 0.2);
  color: #fca5a5;
}

.nav-icon { font-size: var(--text-lg); flex-shrink: 0; }
.nav-label { white-space: nowrap; }

/* Main */
.main-wrapper {
  flex: 1;
  margin-left: var(--sidebar-width);
  display: flex;
  flex-direction: column;
  transition: margin-left var(--transition-normal);
  min-height: 100vh;
}

.sidebar--collapsed ~ .main-wrapper {
  margin-left: 64px;
}

.navbar {
  height: var(--navbar-height);
  background: var(--color-surface);
  border-bottom: 1px solid var(--color-border);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 var(--space-6);
  position: sticky;
  top: 0;
  z-index: 50;
  box-shadow: var(--shadow-xs);
}

.navbar-toggle {
  font-size: var(--text-xl);
  color: var(--color-text-secondary);
  padding: var(--space-2);
  border-radius: var(--radius-md);
  transition: background var(--transition-fast);
}

.navbar-toggle:hover {
  background: var(--gray-100);
}

.navbar-right {
  display: flex;
  align-items: center;
  gap: var(--space-4);
}

.navbar-user {
  font-size: var(--text-sm);
  font-weight: var(--font-medium);
  color: var(--color-text);
}

.main-content {
  flex: 1;
  padding: var(--space-8);
  max-width: var(--content-max-width);
  width: 100%;
  margin: 0 auto;
}
</style>
