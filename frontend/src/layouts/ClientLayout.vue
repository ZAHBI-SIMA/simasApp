<template>
  <div class="client-layout" :class="{ 'client-layout--collapsed': collapsed }">
    <!-- Sidebar Client -->
    <aside class="sidebar" role="navigation" aria-label="Navigation principale">
      <div class="sidebar-header">
        <img
          :src="collapsed ? logoCompact : logoFull"
          alt="Logo SIM ASSURANCES"
          class="sidebar-logo"
        />
        <div class="sidebar-brand-section">
          <p class="sidebar-subtitle">Espace Client</p>
        </div>
      </div>

      <nav class="sidebar-nav" aria-label="Menu de navigation client">
        <RouterLink
          to="/client/dashboard"
          class="nav-item"
          active-class="nav-item--active"
          data-label="Tableau de bord"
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
          to="/client/contracts"
          class="nav-item"
          active-class="nav-item--active"
          data-label="Mes Contrats"
          aria-label="Accéder à mes contrats"
        >
          <svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
            <polyline points="14 2 14 8 20 8"></polyline>
            <line x1="16" y1="13" x2="8" y2="13"></line>
            <line x1="16" y1="17" x2="8" y2="17"></line>
            <polyline points="10 9 9 9 8 9"></polyline>
          </svg>
          <span class="nav-label">Mes Contrats</span>
        </RouterLink>

        <RouterLink
          to="/client/claims"
          class="nav-item"
          active-class="nav-item--active"
          data-label="Mes Sinistres"
          aria-label="Accéder à mes sinistres"
        >
          <svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3.05h16.94a2 2 0 0 0 1.71-3.05L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
            <line x1="12" y1="9" x2="12" y2="13"></line>
            <line x1="12" y1="17" x2="12.01" y2="17"></line>
          </svg>
          <span class="nav-label">Mes Sinistres</span>
        </RouterLink>

        <RouterLink
          to="/client/payments"
          class="nav-item"
          active-class="nav-item--active"
          data-label="Paiements"
          aria-label="Accéder aux paiements"
        >
          <svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <rect x="1" y="4" width="22" height="16" rx="2" ry="2"></rect>
            <line x1="1" y1="10" x2="23" y2="10"></line>
          </svg>
          <span class="nav-label">Paiements</span>
        </RouterLink>
      </nav>

      <div class="sidebar-footer">
        <div class="client-info">
          <p class="client-name">{{ authStore.clientUser?.fullName }}</p>
          <p class="client-role">Client</p>
        </div>
        <button
          class="nav-item nav-item--danger"
          @click="handleLogout"
          data-label="Déconnexion"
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

    <!-- Bouton toggle sidebar -->
    <button
      class="sidebar-toggle"
      @click="collapsed = !collapsed"
      :aria-label="collapsed ? 'Agrandir la barre latérale' : 'Réduire la barre latérale'"
      type="button"
    >
      <svg class="toggle-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
        <polyline v-if="!collapsed" points="15 18 9 12 15 6"></polyline>
        <polyline v-else            points="9 18 15 12 9 6"></polyline>
      </svg>
    </button>

    <!-- Main -->
    <div class="main-wrapper">
      <header class="navbar" role="banner">
        <h1 class="navbar-title">{{ currentPageTitle }}</h1>
        <div class="navbar-badges">
          <div class="navbar-separator" aria-hidden="true"></div>
          <ClientProfileMenu />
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
import { ref, computed } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useAuthStore } from '@/stores/auth.store';
import ClientProfileMenu from '@/components/client/ClientProfileMenu.vue';
import logoFull from '@/assets/logosim.webp';
import logoCompact from '@/assets/logobr.webp';

const router = useRouter();
const route  = useRoute();
const authStore = useAuthStore();

const collapsed = ref(false);

const PAGE_TITLES: Record<string, string> = {
  ClientDashboard: 'Tableau de bord',
  Contracts: 'Mes Contrats',
  ContractDetail: 'Détail du Contrat',
  Claims: 'Mes Sinistres',
  NewClaim: 'Nouveau Sinistre',
  Payments: 'Paiements',
  Profile: 'Mon Profil',
};

const currentPageTitle = computed(() => PAGE_TITLES[String(route.name)] || String(route.name || 'Client'));

const handleLogout = () => {
  authStore.logout();
  router.push('/');
};
</script>

<style scoped>
.client-layout {
  display: flex;
  min-height: 100vh;
  background: var(--color-bg);
  font-family: var(--font-sans);
}

/* ═══════════════════════════════════════════════════════════════════════════ */
/* SIDEBAR                                                                    */
/* ═══════════════════════════════════════════════════════════════════════════ */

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
  overflow-x: hidden;
  transition: width 250ms ease;
}

.sidebar-header {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--space-1);
  padding: var(--space-4) var(--space-4);
  border-bottom: 1px solid rgba(255, 255, 255, 0.15);
  min-height: var(--navbar-height);
  background: rgba(0, 75, 156, 0.5);
  overflow: hidden;
}

.sidebar-brand-section {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  min-width: 0;
  transition: opacity 200ms ease, width 250ms ease;
}

.sidebar-logo {
  height: 30px;
  width: auto;
  filter: brightness(0) invert(1);
  flex-shrink: 0;
  transition: height var(--transition-normal), transform var(--transition-normal);
}

.sidebar-logo:hover { transform: scale(1.05); }

.sidebar-subtitle {
  font-size: var(--text-xs);
  color: rgba(255, 255, 255, 0.8);
  line-height: var(--leading-snug);
  margin: 0;
  text-align: center;
}

/* Bouton toggle */
.sidebar-toggle {
  position: fixed;
  left: calc(var(--sidebar-width) - 14px);
  top: 18px;
  z-index: 200;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  border: 1.5px solid var(--color-border);
  background: var(--color-surface);
  color: var(--color-primary);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
  transition: left 250ms ease, background var(--transition-fast), box-shadow var(--transition-fast);
  padding: 0;
}

.sidebar-toggle:hover {
  background: var(--color-primary-light);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
}

.sidebar-toggle:focus {
  outline: none;
  box-shadow: 0 0 0 3px rgba(0, 75, 156, 0.25);
}

.toggle-icon { width: 14px; height: 14px; display: block; }

.client-layout--collapsed .sidebar-toggle {
  left: calc(68px - 14px);
}

.sidebar-nav {
  flex: 1;
  padding: var(--space-4) var(--space-2);
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  overflow-y: auto;
}

.sidebar-nav::-webkit-scrollbar { width: 6px; }
.sidebar-nav::-webkit-scrollbar-track { background: rgba(255, 255, 255, 0.05); }
.sidebar-nav::-webkit-scrollbar-thumb { background: rgba(255, 255, 255, 0.2); border-radius: var(--radius-full); }
.sidebar-nav::-webkit-scrollbar-thumb:hover { background: rgba(255, 255, 255, 0.3); }

.sidebar-footer {
  padding: var(--space-4);
  border-top: 1px solid rgba(255, 255, 255, 0.15);
  background: rgba(0, 75, 156, 0.4);
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.client-info {
  display: none;
  padding: var(--space-3) var(--space-4);
  background: rgba(255, 255, 255, 0.1);
  border-radius: var(--radius-lg);
  border: 1px solid rgba(255, 255, 255, 0.15);
}

.client-name {
  font-size: var(--text-sm);
  font-weight: var(--font-semibold);
  color: white;
  line-height: var(--leading-snug);
  margin: 0 0 var(--space-1) 0;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.3);
}

.client-role {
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

.nav-item--active:hover { background: rgba(255, 255, 255, 0.25); }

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
  stroke-linecap: round;
  stroke-linejoin: round;
}

.nav-label {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  flex: 1;
  transition: opacity 200ms ease;
}

/* ═══════════════════════════════════════════════════════════════════════════ */
/* MAIN CONTENT                                                               */
/* ═══════════════════════════════════════════════════════════════════════════ */

.main-wrapper {
  flex: 1;
  margin-left: var(--sidebar-width);
  display: flex;
  flex-direction: column;
  transition: margin-left 250ms ease;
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

.navbar-separator {
  width: 1px;
  height: 28px;
  background: var(--color-border);
  margin: 0 var(--space-1);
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

/* ═══════════════════════════════════════════════════════════════════════════ */
/* SIDEBAR COLLAPSED                                                          */
/* ═══════════════════════════════════════════════════════════════════════════ */

.client-layout--collapsed .sidebar { width: 68px; }
.client-layout--collapsed .main-wrapper { margin-left: 68px; }

.client-layout--collapsed .sidebar-brand-section {
  opacity: 0;
  width: 0;
  overflow: hidden;
}

.client-layout--collapsed .sidebar-header {
  justify-content: center;
  padding-left: var(--space-3);
  padding-right: var(--space-3);
}

.client-layout--collapsed .sidebar-logo {
  height: 36px;
}

.client-layout--collapsed .nav-label {
  opacity: 0;
  width: 0;
  overflow: hidden;
  flex: 0;
}

.client-layout--collapsed .nav-item {
  justify-content: center;
  padding: var(--space-3);
}

.client-layout--collapsed .nav-item--active { border-left-width: 2px; }

.client-layout--collapsed .sidebar-footer { padding: var(--space-3) var(--space-2); }

/* Tooltips CSS au survol en mode collapsed */
.client-layout--collapsed .nav-item { position: relative; }

.client-layout--collapsed .nav-item::after {
  content: attr(data-label);
  position: absolute;
  left: calc(100% + 10px);
  top: 50%;
  transform: translateY(-50%) scale(0.9);
  background: rgba(0, 20, 55, 0.96);
  color: white;
  padding: 6px 12px;
  border-radius: var(--radius-md);
  font-size: var(--text-xs);
  font-weight: var(--font-semibold);
  white-space: nowrap;
  pointer-events: none;
  opacity: 0;
  transition: opacity 150ms ease, transform 150ms ease;
  z-index: 200;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.25);
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.client-layout--collapsed .nav-item::before {
  content: '';
  position: absolute;
  left: calc(100% + 4px);
  top: 50%;
  transform: translateY(-50%);
  border: 5px solid transparent;
  border-right-color: rgba(0, 20, 55, 0.96);
  pointer-events: none;
  opacity: 0;
  transition: opacity 150ms ease;
  z-index: 200;
}

.client-layout--collapsed .nav-item:hover::after,
.client-layout--collapsed .nav-item:hover::before {
  opacity: 1;
  transform: translateY(-50%) scale(1);
}

/* ═══════════════════════════════════════════════════════════════════════════ */
/* RESPONSIVE                                                                 */
/* ═══════════════════════════════════════════════════════════════════════════ */

@media (max-width: 768px) {
  .sidebar {
    width: 100%;
    position: fixed;
    left: -100%;
    top: 0;
    bottom: 0;
    transition: left var(--transition-slow);
  }

  .main-wrapper { margin-left: 0; }
  .main-content { padding: var(--space-4); }
  .navbar-title { font-size: var(--text-xl); }
  .sidebar-header { padding: var(--space-4); }
  .sidebar-nav { padding: var(--space-3) var(--space-2); }
}

/* ═══════════════════════════════════════════════════════════════════════════ */
/* ANIMATIONS                                                                 */
/* ═══════════════════════════════════════════════════════════════════════════ */

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(4px); }
  to   { opacity: 1; transform: translateY(0); }
}

.fade-enter-active,
.fade-leave-active { transition: opacity var(--transition-normal), transform var(--transition-normal); }

.fade-enter-from,
.fade-leave-to { opacity: 0; transform: translateY(4px); }

@media (prefers-reduced-motion: reduce) {
  * { animation: none !important; transition: none !important; }
}

@media (prefers-color-scheme: dark) {
  .sidebar { background: linear-gradient(to bottom, #0a0e27 0%, #001a40 100%); }
}
</style>
