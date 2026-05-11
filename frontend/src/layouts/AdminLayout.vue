<template>
  <div class="admin-layout" :class="{ 'admin-layout--collapsed': collapsed }">
    <!-- Sidebar Admin -->
    <aside class="sidebar" role="navigation" aria-label="Navigation principale">
      <div class="sidebar-header">
        <img
          :src="collapsed ? logoCompact : logoFull"
          alt="Logo SIM ASSURANCES"
          class="sidebar-logo"
        />
        <!-- <div class="sidebar-brand-section">
          <p class="sidebar-subtitle">Back-office</p>
        </div> -->
      </div>

      <nav class="sidebar-nav" aria-label="Menu de navigation back-office">
        <RouterLink
          to="/admin/dashboard"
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
          to="/admin/products"
          class="nav-item"
          active-class="nav-item--active"
          data-label="Produits & Formules"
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
          data-label="Clients"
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
          to="/admin/prospects"
          class="nav-item"
          active-class="nav-item--active"
          data-label="Prospects"
          aria-label="Accéder aux prospects"
        >
          <svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
            <circle cx="9" cy="7" r="4"/>
            <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
            <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
          </svg>
          <span class="nav-label">Prospects</span>
        </RouterLink>
        <RouterLink
          to="/admin/claims"
          class="nav-item"
          active-class="nav-item--active"
          data-label="Sinistres"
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
          data-label="Contrats"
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
        <!-- Partenaires — menu avec sous-items -->
        <div class="nav-group" :class="{ 'nav-group--open': partnersOpen }">
          <button
            class="nav-item nav-item--parent"
            :class="{ 'nav-item--active': isPartnersActive }"
            @click="togglePartners"
            data-label="Partenaires"
            aria-label="Menu Partenaires"
            :aria-expanded="partnersOpen"
            type="button"
          >
            <svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
              <circle cx="9" cy="7" r="4"></circle>
              <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
              <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
            </svg>
            <span class="nav-label">Partenaires</span>
            <svg class="nav-chevron nav-label" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
              <polyline points="6 9 12 15 18 9"></polyline>
            </svg>
          </button>

          <!-- Sous-menu : accordion en mode expanded, flottant en mode collapsed -->
          <div class="nav-submenu" role="menu">
            <RouterLink
              to="/admin/partners/distributors"
              class="nav-subitem"
              active-class="nav-subitem--active"
              data-label="Distributeurs"
              role="menuitem"
            >
              <svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="8" r="4"/>
                <path d="M6 20v-2a6 6 0 0 1 12 0v2"/>
                <path d="M18 11.5a2.5 2.5 0 1 0 0-5"/>
              </svg>
              <span class="nav-label">Distributeurs</span>
            </RouterLink>
            <RouterLink
              to="/admin/partners/providers"
              class="nav-subitem"
              active-class="nav-subitem--active"
              data-label="Gestionnaires santé"
              role="menuitem"
            >
              <svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M22 12h-4l-3 9L9 3l-3 9H2"/>
              </svg>
              <span class="nav-label">Gestionnaires santé</span>
            </RouterLink>
          </div>
        </div>
        <RouterLink
          to="/admin/finances"
          class="nav-item"
          active-class="nav-item--active"
          data-label="Finances"
          aria-label="Accéder aux finances"
        >
          <svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="12" y1="1" x2="12" y2="23"></line>
            <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>
          </svg>
          <span class="nav-label">Finances</span>
        </RouterLink>
        <RouterLink
          to="/admin/installments"
          class="nav-item"
          active-class="nav-item--active"
          data-label="Versements échelonnés"
          aria-label="Accéder au pipeline des versements échelonnés"
        >
          <svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <rect x="1" y="4" width="22" height="16" rx="2" ry="2"></rect>
            <line x1="1" y1="10" x2="23" y2="10"></line>
            <line x1="6" y1="15" x2="10" y2="15"></line>
            <line x1="14" y1="15" x2="18" y2="15"></line>
          </svg>
          <span class="nav-label">Versements échelonnés</span>
        </RouterLink>
        <RouterLink
          to="/admin/users"
          class="nav-item"
          active-class="nav-item--active"
          data-label="Utilisateurs Admin"
          aria-label="Accéder à la gestion des utilisateurs administrateur"
        >
          <svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="8" r="4"></circle>
            <path d="M6 20v-2a6 6 0 0 1 12 0v2"></path>
            <path d="M16 11.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5"></path>
          </svg>
          <span class="nav-label">Utilisateurs Admin</span>
        </RouterLink>
        <RouterLink
          to="/admin/audit-logs"
          class="nav-item"
          active-class="nav-item--active"
          data-label="Journal d'activité"
          aria-label="Accéder au journal d'activité (connexions et actions)"
        >
          <svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M12 8v4l3 2"></path>
            <circle cx="12" cy="12" r="10"></circle>
          </svg>
          <span class="nav-label">Journal d'activité</span>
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

    <!-- Bouton toggle : positionné en fixed à l'arête droite de la sidebar,
         toujours visible quel que soit l'état collapsed -->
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
          <NotificationBell />
          <div class="navbar-separator" aria-hidden="true"></div>
          <UserProfileMenu />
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
import { ref, computed, watch } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useAuthStore } from '@/stores/auth.store';
import NotificationBell from '@/components/admin/NotificationBell.vue';
import UserProfileMenu from '@/components/admin/UserProfileMenu.vue';
import logoFull from '@/assets/logosim.webp';
import logoCompact from '@/assets/logobr.webp';

const router = useRouter();
const route  = useRoute();
const authStore = useAuthStore();

// État réduit / développé de la sidebar
const collapsed = ref(false);

// ── Sous-menu Partenaires ─────────────────────────────────────────────────────
const PARTNERS_ROUTES = ['/admin/partners/distributors', '/admin/partners/providers'];
const isPartnersActive = computed(() => PARTNERS_ROUTES.some(r => route.path.startsWith(r)));
const partnersOpen = ref(isPartnersActive.value);

// Auto-ouvrir le sous-menu quand on navigue vers une route partenaire
watch(isPartnersActive, (val) => { if (val) partnersOpen.value = true; });

const togglePartners = () => {
  // En mode collapsed, expander la sidebar d'abord
  if (collapsed.value) { collapsed.value = false; partnersOpen.value = true; return; }
  partnersOpen.value = !partnersOpen.value;
};

const PAGE_TITLES: Record<string, string> = {
  AdminDashboard:          'Tableau de bord',
  AdminSubscriptions:      'Souscriptions',
  AdminSubscriptionDetail: 'Détail souscription',
  AdminProducts:           'Produits & Formules',
  AdminFormulas:           'Formules',
  AdminClients:            'Clients',
  AdminProspects:          'Prospects',
  AdminClaims:             'Sinistres',
  AdminContracts:          'Contrats',
  AdminDistributors:       'Distributeurs',
  AdminProviders:          'Gestionnaires santé',
  AdminFinances:           'Finances',
  AdminInstallments:       'Versements échelonnés',
  AdminUsers:              'Utilisateurs Admin',
  AdminAuditLogs:          "Journal d'activité",
  AdminProfil:             'Mon profil',
};
const currentPageTitle = computed(() =>
  PAGE_TITLES[String(route.name)] ?? String(route.name ?? 'Admin'),
);

const handleLogout = () => {
  authStore.logout();
  router.push('/');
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
  overflow-x: hidden;
  /* Transition fluide collapse / expand */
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
  text-align: center;
}

/* ── Bouton toggle sidebar (fixed, à l'arête droite de la sidebar) */
.sidebar-brand-section {
  min-width: 0;
  transition: opacity 200ms ease, width 250ms ease;
}

.sidebar-toggle {
  /* Toujours positionné sur l'arête droite de la sidebar */
  position: fixed;
  /* 260px (sidebar) - 14px (moitié du bouton) = centré sur la bordure */
  left: calc(var(--sidebar-width) - 14px);
  /* Centré verticalement dans la navbar header (64px / 2 - 14px) */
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
  /* Suit la transition de la sidebar */
  transition: left 250ms ease, background var(--transition-fast), box-shadow var(--transition-fast);
  padding: 0;
}

.sidebar-toggle:hover {
  background: var(--color-primary-light);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
}

.sidebar-toggle:focus {
  outline: none;
  box-shadow: 0 0 0 3px rgba(var(--color-primary-rgb, 37, 99, 235), 0.25);
}

.toggle-icon {
  width: 14px;
  height: 14px;
  display: block;
}

/* En mode collapsed : déplacer le bouton avec la sidebar */
.admin-layout--collapsed .sidebar-toggle {
  left: calc(68px - 14px); /* = 54px */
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
  display: none;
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
  transition: opacity 200ms ease;
}

/* ═════════════════════════════════════════════════════════════════════════════ */
/* SOUS-MENU PARTENAIRES */
/* ═════════════════════════════════════════════════════════════════════════════ */

.nav-group {
  display: flex;
  flex-direction: column;
}

/* Bouton parent : même style que nav-item mais sans RouterLink */
.nav-item--parent {
  width: 100%;
  text-align: left;
  position: relative;
}

/* Chevron rotatif */
.nav-chevron {
  width: 14px !important;
  height: 14px !important;
  flex-shrink: 0;
  flex: 0 !important;
  margin-left: auto;
  transition: transform 250ms ease;
}

.nav-group--open .nav-chevron {
  transform: rotate(180deg);
}

/* Sous-menu accordion */
.nav-submenu {
  max-height: 0;
  overflow: hidden;
  transition: max-height 280ms ease;
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  padding: 0 var(--space-2) 0 var(--space-3);
}

.nav-group--open .nav-submenu {
  max-height: 200px;
  padding-top: var(--space-1);
  padding-bottom: var(--space-1);
}

/* Sous-item */
.nav-subitem {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-2) var(--space-3);
  border-radius: var(--radius-lg);
  color: rgba(255, 255, 255, 0.65);
  font-size: var(--text-sm);
  font-weight: var(--font-medium);
  text-decoration: none;
  border: 2px solid transparent;
  transition: all var(--transition-fast);
  min-height: 38px;
  border-left: 2px solid rgba(255, 255, 255, 0.15);
  margin-left: var(--space-2);
}

.nav-subitem:hover {
  background: rgba(255, 255, 255, 0.1);
  color: white;
  border-left-color: rgba(255, 255, 255, 0.4);
}

.nav-subitem--active {
  background: rgba(255, 255, 255, 0.15);
  color: white;
  border-left-color: white;
  font-weight: var(--font-semibold);
}

/* ─── Mode collapsed : sous-menu flottant au hover ──────── */
.admin-layout--collapsed .nav-group {
  position: relative;
}

/* Masquer l'accordéon en mode collapsed */
.admin-layout--collapsed .nav-submenu {
  position: absolute;
  left: calc(100% + 10px);
  top: 0;
  min-width: 180px;
  max-height: none !important;
  overflow: visible;
  padding: var(--space-2) !important;
  background: rgba(0, 20, 55, 0.97);
  border-radius: var(--radius-xl);
  border: 1px solid rgba(255, 255, 255, 0.12);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.3);
  opacity: 0;
  pointer-events: none;
  transform: translateX(8px);
  transition: opacity 150ms ease, transform 150ms ease;
  z-index: 300;
  gap: var(--space-1);
}

.admin-layout--collapsed .nav-group:hover .nav-submenu {
  opacity: 1;
  pointer-events: all;
  transform: translateX(0);
}

/* Sous-items en mode collapsed */
.admin-layout--collapsed .nav-subitem {
  border-left: none;
  margin-left: 0;
  padding: var(--space-2) var(--space-3);
  border-radius: var(--radius-lg);
  color: rgba(255, 255, 255, 0.8);
  font-size: var(--text-xs);
}

.admin-layout--collapsed .nav-subitem:hover {
  background: rgba(255, 255, 255, 0.12);
  border-left: none;
}

.admin-layout--collapsed .nav-subitem--active {
  background: rgba(255, 255, 255, 0.18);
  border-left: none;
}

/* Masquer le chevron en mode collapsed (déjà masqué via .nav-label) */
.admin-layout--collapsed .nav-chevron {
  display: none;
}

/* ═════════════════════════════════════════════════════════════════════════════ */
/* MAIN CONTENT */
/* ═════════════════════════════════════════════════════════════════════════════ */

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

/* ═════════════════════════════════════════════════════════════════════════════ */
/* SIDEBAR COLLAPSED                                                            */
/* ═════════════════════════════════════════════════════════════════════════════ */

.admin-layout--collapsed .sidebar {
  width: 68px;
}

.admin-layout--collapsed .main-wrapper {
  margin-left: 68px;
}

.admin-layout--collapsed .sidebar-brand-section {
  opacity: 0;
  width: 0;
  overflow: hidden;
}

.admin-layout--collapsed .sidebar-header {
  justify-content: center;
  padding-left: var(--space-3);
  padding-right: var(--space-3);
}

.admin-layout--collapsed .sidebar-logo {
  height: 36px;
}

/* Masquer le texte de chaque entrée de menu */
.admin-layout--collapsed .nav-label {
  opacity: 0;
  width: 0;
  overflow: hidden;
  flex: 0;
}

/* Centrer l'icône et compacter le padding */
.admin-layout--collapsed .nav-item {
  justify-content: center;
  padding: var(--space-3);
}

/* Corriger le border-left actif pour ne pas décaler l'icône */
.admin-layout--collapsed .nav-item--active {
  border-left-width: 2px;
}


/* Compacter le footer */
.admin-layout--collapsed .sidebar-footer {
  padding: var(--space-3) var(--space-2);
}

/* ── Tooltips CSS au survol en mode collapsed */
.admin-layout--collapsed .nav-item {
  position: relative;
}

.admin-layout--collapsed .nav-item::after {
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
  /* Petite flèche gauche */
  border: 1px solid rgba(255, 255, 255, 0.1);
}

/* Flèche du tooltip */
.admin-layout--collapsed .nav-item::before {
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

.admin-layout--collapsed .nav-item:hover::after,
.admin-layout--collapsed .nav-item:hover::before {
  opacity: 1;
  transform: translateY(-50%) scale(1);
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
