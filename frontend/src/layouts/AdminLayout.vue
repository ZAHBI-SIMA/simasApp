<template>
  <div class="admin-layout">
    <!-- Sidebar Admin -->
    <aside class="sidebar">
      <div class="sidebar-header">
        <img src="@/assets/logo.svg" alt="SIM Assurances" class="sidebar-logo" />
        <div>
          <p class="sidebar-brand">SIM Assurances</p>
          <p class="sidebar-subtitle">Back-office</p>
        </div>
      </div>

      <nav class="sidebar-nav">
        <RouterLink to="/admin/dashboard" class="nav-item" active-class="nav-item--active">
          <span class="nav-icon">📊</span>
          <span class="nav-label">Tableau de bord</span>
        </RouterLink>
        <RouterLink to="/admin/subscriptions" class="nav-item" active-class="nav-item--active">
          <span class="nav-icon">📋</span>
          <span class="nav-label">Souscriptions</span>
        </RouterLink>
        <RouterLink to="/admin/products" class="nav-item" active-class="nav-item--active">
          <span class="nav-icon">🛡️</span>
          <span class="nav-label">Produits & Formules</span>
        </RouterLink>
        <RouterLink to="/admin/claims" class="nav-item" active-class="nav-item--active">
          <span class="nav-icon">⚠️</span>
          <span class="nav-label">Sinistres</span>
        </RouterLink>
        <RouterLink to="/admin/reports" class="nav-item" active-class="nav-item--active">
          <span class="nav-icon">📈</span>
          <span class="nav-label">Rapports</span>
        </RouterLink>
        <RouterLink to="/admin/users" class="nav-item" active-class="nav-item--active">
          <span class="nav-icon">🔑</span>
          <span class="nav-label">Utilisateurs Admin</span>
        </RouterLink>
      </nav>

      <div class="sidebar-footer">
        <div class="admin-info">
          <p class="admin-name">{{ authStore.adminUser?.fullName }}</p>
          <p class="admin-role">{{ authStore.adminUser?.role }}</p>
        </div>
        <button class="nav-item nav-item--danger" @click="handleLogout">
          <span class="nav-icon">🚪</span>
          <span class="nav-label">Déconnexion</span>
        </button>
      </div>
    </aside>

    <!-- Main -->
    <div class="main-wrapper">
      <header class="navbar">
        <h2 class="navbar-title">{{ currentPageTitle }}</h2>
        <div class="navbar-badges">
          <span class="env-badge">Admin</span>
        </div>
      </header>

      <main class="main-content">
        <Transition name="fade" mode="out-in">
          <RouterView />
        </Transition>
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useAuthStore } from '@/stores/auth.store';

const router = useRouter();
const route = useRoute();
const authStore = useAuthStore();

const currentPageTitle = computed(() => String(route.name || 'Admin'));

const handleLogout = () => {
  authStore.logout();
  router.push('/auth/admin/login');
};
</script>

<style scoped>
.admin-layout {
  display: flex;
  min-height: 100vh;
  background: var(--color-bg);
}

.sidebar {
  width: var(--sidebar-width);
  min-height: 100vh;
  background: var(--gray-900);
  display: flex;
  flex-direction: column;
  position: fixed;
  left: 0; top: 0; bottom: 0;
  z-index: 100;
}

.sidebar-header {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-5) var(--space-4);
  border-bottom: 1px solid rgba(255,255,255,0.08);
  min-height: var(--navbar-height);
}

.sidebar-logo {
  width: 32px;
  height: 32px;
  filter: brightness(0) invert(1);
  flex-shrink: 0;
}

.sidebar-brand {
  font-weight: var(--font-bold);
  font-size: var(--text-sm);
  color: white;
}

.sidebar-subtitle {
  font-size: var(--text-xs);
  color: var(--gray-400);
}

.sidebar-nav {
  flex: 1;
  padding: var(--space-4) var(--space-2);
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}

.sidebar-footer {
  padding: var(--space-4);
  border-top: 1px solid rgba(255,255,255,0.08);
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.admin-info {
  padding: var(--space-2) var(--space-3);
}

.admin-name {
  font-size: var(--text-sm);
  font-weight: var(--font-semibold);
  color: white;
}

.admin-role {
  font-size: var(--text-xs);
  color: var(--gray-400);
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-3);
  border-radius: var(--radius-md);
  color: var(--gray-400);
  font-size: var(--text-sm);
  font-weight: var(--font-medium);
  text-decoration: none;
  transition: all var(--transition-fast);
}

.nav-item:hover { background: rgba(255,255,255,0.06); color: white; }
.nav-item--active { background: rgba(255,255,255,0.1); color: white; }
.nav-item--danger:hover { background: rgba(239,68,68,0.15); color: #fca5a5; }

.nav-icon { font-size: var(--text-lg); flex-shrink: 0; }

.main-wrapper {
  flex: 1;
  margin-left: var(--sidebar-width);
  display: flex;
  flex-direction: column;
}

.navbar {
  height: var(--navbar-height);
  background: var(--color-surface);
  border-bottom: 1px solid var(--color-border);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 var(--space-8);
  position: sticky;
  top: 0;
  z-index: 50;
}

.navbar-title {
  font-size: var(--text-lg);
  font-weight: var(--font-semibold);
  color: var(--color-text);
}

.env-badge {
  font-size: var(--text-xs);
  font-weight: var(--font-semibold);
  background: var(--color-primary-light);
  color: var(--color-primary);
  padding: var(--space-1) var(--space-3);
  border-radius: var(--radius-full);
}

.main-content {
  flex: 1;
  padding: var(--space-8);
  max-width: var(--content-max-width);
  width: 100%;
  margin: 0 auto;
}
</style>
