<template>
  <div class="admin-layout">
    <!-- Sidebar Admin -->
    <aside class="sidebar" role="navigation" aria-label="Navigation principale">
      <div class="sidebar-header">
        <img src="@/assets/logo.svg" alt="Logo SIM Assurances" class="sidebar-logo" />
        <div class="sidebar-brand-section">
          <p class="sidebar-brand">SIM Assurances</p>
          <p class="sidebar-subtitle">Back-office</p>
        </div>
      </div>

      <nav class="sidebar-nav" aria-label="Menu de navigation back-office">
        <RouterLink 
          to="/admin/dashboard" 
          class="nav-item" 
          active-class="nav-item--active"
          aria-label="Accéder au tableau de bord"
        >
          <svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <rect x="3" y="3" width="7" height="7"></rect>
            <rect x="14" y="3" width="7" height="7"></rect>
            <rect x="14" y="14" width="7" height="7"></rect>
            <rect x="3" y="14" width="7" height="7"></rect>
          </svg>
          <span class="nav-label">Tableau de bord</span>
        </RouterLink>
        <RouterLink 
          to="/admin/products" 
          class="nav-item" 
          active-class="nav-item--active"
          aria-label="Accéder à la gestion des produits et formules"
        >
          <svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M12 2L2 7v10c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V7l-10-5z"></path>
          </svg>
          <span class="nav-label">Produits & Formules</span>
        </RouterLink>
        <RouterLink
          to="/admin/clients"
          class="nav-item"
          active-class="nav-item--active"
          aria-label="Accéder à la gestion des clients"
        >
          <svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
            <circle cx="9" cy="7" r="4"></circle>
            <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
            <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
          </svg>
          <span class="nav-label">Clients</span>
        </RouterLink>
        <RouterLink
          to="/admin/claims"
          class="nav-item"
          active-class="nav-item--active"
          aria-label="Accéder à la gestion des sinistres"
        >
          <svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3.05h16.94a2 2 0 0 0 1.71-3.05L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
            <line x1="12" y1="9" x2="12" y2="13"></line>
            <line x1="12" y1="17" x2="12.01" y2="17"></line>
          </svg>
          <span class="nav-label">Sinistres</span>
        </RouterLink>
        <RouterLink
          to="/admin/contracts"
          class="nav-item"
          active-class="nav-item--active"
          aria-label="Accéder à la gestion des contrats"
        >
          <svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
            <polyline points="14 2 14 8 20 8"></polyline>
            <line x1="16" y1="13" x2="8" y2="13"></line>
            <line x1="16" y1="17" x2="8" y2="17"></line>
            <polyline points="10 9 9 9 8 9"></polyline>
          </svg>
          <span class="nav-label">Contrats</span>
        </RouterLink>
        <RouterLink
          to="/admin/partners"
          class="nav-item"
          active-class="nav-item--active"
          aria-label="Accéder à la gestion des partenaires"
        >
          <svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
            <circle cx="9" cy="7" r="4"></circle>
            <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
            <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
          </svg>
          <span class="nav-label">Partenaires</span>
        </RouterLink>
        <RouterLink
          to="/admin/finances"
          class="nav-item"
          active-class="nav-item--active"
          aria-label="Accéder aux finances"
        >
          <svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="12" y1="1" x2="12" y2="23"></line>
            <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>
          </svg>
          <span class="nav-label">Finances</span>
        </RouterLink>
        <RouterLink
          to="/admin/users"
          class="nav-item"
          active-class="nav-item--active"
          aria-label="Accéder à la gestion des utilisateurs administrateur"
        >
          <svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="8" r="4"></circle>
            <path d="M6 20v-2a6 6 0 0 1 12 0v2"></path>
            <path d="M16 11.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5"></path>
          </svg>
          <span class="nav-label">Utilisateurs Admin</span>
        </RouterLink>
      </nav>

      <div class="sidebar-footer">
        <div class="admin-info">
          <p class="admin-name">{{ authStore.adminUser?.fullName }}</p>
          <p class="admin-role" :aria-label="`Rôle : ${authStore.adminUser?.role}`">
            {{ authStore.adminUser?.role }}
          </p>
        </div>
        <button 
          class="nav-item nav-item--danger" 
          @click="handleLogout"
          aria-label="Se déconnecter"
          type="button"
        >
          <svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
            <polyline points="16 17 21 12 16 7"></polyline>
            <line x1="21" y1="12" x2="9" y2="12"></line>
          </svg>
          <span class="nav-label">Déconnexion</span>
        </button>
      </div>
    </aside>

    <!-- Main -->
    <div class="main-wrapper">
      <header class="navbar" role="banner">
        <h1 class="navbar-title">{{ currentPageTitle }}</h1>
        <div class="navbar-badges">
          <NotificationBell />
          <span class="env-badge">Admin</span>
        </div>
      </header>

      <main class="main-content" role="main">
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
import NotificationBell from '@/components/admin/NotificationBell.vue';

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
  font-family: var(--font-sans);
}

/* ═════════════════════════════════════════════════════════════════════════════ */
/* SIDEBAR */
/* ═════════════════════════════════════════════════════════════════════════════ */

.sidebar {
  width: var(--sidebar-width);
  min-height: 100vh;
  background: linear-gradient(to bottom, #004B9C 0%, #51AEE2 100%);
  display: flex;
  flex-direction: column;
  position: fixed;
  left: 0;
  top: 0;
  bottom: 0;
  z-index: 100;
  border-right: 1px solid rgba(255, 255, 255, 0.08);
  box-shadow: var(--shadow-lg);
  overflow-y: auto;
}

.sidebar-header {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-5) var(--space-4);
  border-bottom: 1px solid rgba(255, 255, 255, 0.15);
  min-height: var(--navbar-height);
  background: rgba(0, 75, 156, 0.5);
}

.sidebar-brand-section {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}

.sidebar-logo {
  width: 32px;
  height: 32px;
  filter: brightness(0) invert(1);
  flex-shrink: 0;
  transition: transform var(--transition-normal);
}

.sidebar-logo:hover {
  transform: scale(1.05);
}

.sidebar-brand {
  font-weight: var(--font-bold);
  font-size: var(--text-base);
  color: white;
  line-height: var(--leading-tight);
  margin: 0;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.3);
}

.sidebar-subtitle {
  font-size: var(--text-xs);
  color: rgba(255, 255, 255, 0.8);
  line-height: var(--leading-snug);
  margin: 0;
}

.sidebar-nav {
  flex: 1;
  padding: var(--space-4) var(--space-2);
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  overflow-y: auto;
}

.sidebar-nav::-webkit-scrollbar {
  width: 6px;
}

.sidebar-nav::-webkit-scrollbar-track {
  background: rgba(255, 255, 255, 0.05);
}

.sidebar-nav::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.2);
  border-radius: var(--radius-full);
}

.sidebar-nav::-webkit-scrollbar-thumb:hover {
  background: rgba(255, 255, 255, 0.3);
}

.sidebar-footer {
  padding: var(--space-4);
  border-top: 1px solid rgba(255, 255, 255, 0.15);
  background: rgba(0, 75, 156, 0.4);
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.admin-info {
  padding: var(--space-3) var(--space-4);
  background: rgba(255, 255, 255, 0.1);
  border-radius: var(--radius-lg);
  border: 1px solid rgba(255, 255, 255, 0.15);
}

.admin-name {
  font-size: var(--text-sm);
  font-weight: var(--font-semibold);
  color: white;
  line-height: var(--leading-snug);
  margin: 0 0 var(--space-1) 0;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.3);
}

.admin-role {
  font-size: var(--text-xs);
  color: rgba(255, 255, 255, 0.9);
  text-transform: uppercase;
  letter-spacing: 0.05em;
  line-height: var(--leading-tight);
  margin: 0;
}

/* Navigation Items */
.nav-item {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-3) var(--space-4);
  border-radius: var(--radius-lg);
  color: rgba(255, 255, 255, 0.75);
  font-size: var(--text-sm);
  font-weight: var(--font-medium);
  text-decoration: none;
  border: 2px solid transparent;
  transition: all var(--transition-fast);
  cursor: pointer;
  background: transparent;
  font-family: var(--font-sans);
  min-height: 44px;
  line-height: var(--leading-normal);
}

.nav-item:hover {
  background: rgba(255, 255, 255, 0.12);
  color: white;
  border-color: rgba(255, 255, 255, 0.2);
}

.nav-item:focus {
  outline: none;
  background: rgba(255, 255, 255, 0.15);
  box-shadow: inset 0 0 0 2px rgba(255, 255, 255, 0.6);
  color: white;
}

.nav-item--active {
  background: rgba(255, 255, 255, 0.2);
  color: white;
  border-left: 3px solid white;
  font-weight: var(--font-semibold);
  box-shadow: inset -3px 0 0 rgba(255, 255, 255, 0.3);
}

.nav-item--active:hover {
  background: rgba(255, 255, 255, 0.25);
}

.nav-item--danger {
  color: white;
  background: rgba(239, 68, 68, 0.2);
  border-color: rgba(239, 68, 68, 0.4);
}

.nav-item--danger:hover {
  background: rgba(239, 68, 68, 0.35);
  color: white;
  border-color: var(--red-500);
  box-shadow: inset 0 0 0 1px rgba(239, 68, 68, 0.5);
}

.nav-item--danger:focus {
  background: rgba(239, 68, 68, 0.4);
  box-shadow: inset 0 0 0 2px rgba(239, 68, 68, 0.8);
  color: white;
}

.nav-icon {
  width: 20px;
  height: 20px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.nav-label {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  flex: 1;
}

/* ═════════════════════════════════════════════════════════════════════════════ */
/* MAIN CONTENT */
/* ═════════════════════════════════════════════════════════════════════════════ */

.main-wrapper {
  flex: 1;
  margin-left: var(--sidebar-width);
  display: flex;
  flex-direction: column;
  transition: margin-left var(--transition-normal);
}

.navbar {
  height: var(--navbar-height);
  background: var(--color-surface);
  border-bottom: 1px solid var(--color-border);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 var(--space-6) 0 var(--space-8);
  position: sticky;
  top: 0;
  z-index: 50;
  box-shadow: var(--shadow-sm);
}

.navbar-title {
  font-size: var(--text-2xl);
  font-weight: var(--font-bold);
  color: var(--color-primary);
  letter-spacing: -0.01em;
  line-height: var(--leading-snug);
  margin: 0;
}

.navbar-badges {
  display: flex;
  gap: var(--space-2);
  align-items: center;
}

.env-badge {
  font-size: var(--text-xs);
  font-weight: var(--font-bold);
  background: var(--color-primary-light);
  color: var(--color-primary);
  padding: var(--space-2) var(--space-3);
  border-radius: var(--radius-full);
  text-transform: uppercase;
  letter-spacing: 0.05em;
  line-height: var(--leading-tight);
}

.main-content {
  flex: 1;
  padding: var(--space-8);
  width: 100%;
  max-width: var(--content-max-width);
  margin-left: auto;
  margin-right: auto;
  animation: fadeIn var(--transition-normal) ease;
}

/* ═════════════════════════════════════════════════════════════════════════════ */
/* RESPONSIVE DESIGN */
/* ═════════════════════════════════════════════════════════════════════════════ */

@media (max-width: 768px) {
  .sidebar {
    width: 100%;
    position: fixed;
    left: -100%;
    top: 0;
    bottom: 0;
    transition: left var(--transition-slow);
  }

  .main-wrapper {
    margin-left: 0;
  }

  .main-content {
    padding: var(--space-4);
  }

  .navbar-title {
    font-size: var(--text-xl);
  }

  .sidebar-header {
    padding: var(--space-4);
  }

  .sidebar-nav {
    padding: var(--space-3) var(--space-2);
  }
}

/* ═════════════════════════════════════════════════════════════════════════════ */
/* ANIMATIONS */
/* ═════════════════════════════════════════════════════════════════════════════ */

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(4px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity var(--transition-normal), transform var(--transition-normal);
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
  transform: translateY(4px);
}

/* ═════════════════════════════════════════════════════════════════════════════ */
/* ACCESSIBILITY */
/* ═════════════════════════════════════════════════════════════════════════════ */

@media (prefers-reduced-motion: reduce) {
  * {
    animation: none !important;
    transition: none !important;
  }
}

@media (prefers-color-scheme: dark) {
  .sidebar {
    background: linear-gradient(to bottom, #0a0e27 0%, #001a40 100%);
  }
}
</style>
