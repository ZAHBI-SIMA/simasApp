import { createRouter, createWebHistory } from 'vue-router';
import { useAuthStore } from '@/stores/auth.store';

const router = createRouter({
  history: createWebHistory(),
  scrollBehavior: () => ({ top: 0 }),
  routes: [
    // ── Public (vitrine + souscription) ────────────────────────────────────
    {
      path: '/',
      component: () => import('@/layouts/PublicLayout.vue'),
      children: [
        { path: '', name: 'Home', component: () => import('@/views/public/HomeView.vue') },
        { path: 'produits/:slug', name: 'Product', component: () => import('@/views/public/ProductLandingView.vue') },
        { path: 'produits/:slug/formules', name: 'ProductFormulas', component: () => import('@/views/public/ProductView.vue') },
        { path: 'souscrire/:formulaId', name: 'Subscription', component: () => import('@/views/public/SubscriptionView.vue') },
        { path: 'eligibilite/:id', name: 'EligibilityResult', component: () => import('@/views/public/EligibilityResultView.vue') },
        { path: 'paiement/:id', name: 'Payment', component: () => import('@/views/public/PaymentView.vue') },
        { path: 'f/:token', name: 'PrivateFormula', component: () => import('@/views/public/PrivateFormulaView.vue') },
        { path: 'souscription/test-paiement', name: 'PaymentTest', component: () => import('@/views/public/PaymentTestView.vue') },
        { path: 'souscription/confirmation', name: 'PaymentConfirmation', component: () => import('@/views/public/ConfirmationView.vue') },
      ],
    },

    // ── Auth ─────────────────────────────────────────────────────────────────
    {
      path: '/auth',
      component: () => import('@/layouts/AuthLayout.vue'),
      children: [
        { path: 'login', name: 'Login', component: () => import('@/views/auth/ClientLoginView.vue'), meta: { guest: true } },
        { path: 'admin/login', name: 'AdminLogin', component: () => import('@/views/auth/AdminLoginView.vue'), meta: { guest: true } },
        { path: 'partenaire/login', name: 'PartenaireLogin', component: () => import('@/views/auth/PartenaireLoginView.vue'), meta: { guest: true } },
        { path: 'change-password', name: 'ChangePassword', component: () => import('@/views/auth/ChangePasswordView.vue'), meta: { requiresAuth: true } },
      ],
    },

    // ── Espace Client ────────────────────────────────────────────────────────
    {
      path: '/client',
      component: () => import('@/layouts/ClientLayout.vue'),
      meta: { requiresAuth: true, requiresClient: true },
      children: [
        { path: 'dashboard', name: 'ClientDashboard', component: () => import('@/views/client/DashboardView.vue') },
        { path: 'contracts', name: 'Contracts', component: () => import('@/views/client/ContractsView.vue') },
        { path: 'contracts/:id', name: 'ContractDetail', component: () => import('@/views/client/ContractDetailView.vue') },
        { path: 'claims', name: 'Claims', component: () => import('@/views/client/ClaimsView.vue') },
        { path: 'claims/new', name: 'NewClaim', component: () => import('@/views/client/NewClaimView.vue') },
        { path: 'payments', name: 'Payments', component: () => import('@/views/client/PaymentsView.vue') },
        { path: 'profile', name: 'Profile', component: () => import('@/views/client/ProfileView.vue') },
      ],
    },

    // ── Back-office Admin ────────────────────────────────────────────────────
    {
      path: '/admin',
      component: () => import('@/layouts/AdminLayout.vue'),
      meta: { requiresAuth: true, requiresAdmin: true },
      children: [
        { path: 'dashboard', name: 'AdminDashboard', component: () => import('@/views/admin/AdminDashboardView.vue') },
        { path: 'subscriptions', name: 'AdminSubscriptions', component: () => import('@/views/admin/SubscriptionsView.vue') },
        { path: 'subscriptions/:id', name: 'AdminSubscriptionDetail', component: () => import('@/views/admin/SubscriptionDetailView.vue') },
        { path: 'products', name: 'AdminProducts', component: () => import('@/views/admin/ProductsView.vue') },
        { path: 'formulas', name: 'AdminFormulas', component: () => import('@/views/admin/FormulasView.vue') },
        { path: 'clients', name: 'AdminClients', component: () => import('@/views/admin/ClientsAdminView.vue') },
        { path: 'prospects', name: 'AdminProspects', component: () => import('@/views/admin/ProspectsAdminView.vue') },
        { path: 'claims', name: 'AdminClaims', component: () => import('@/views/admin/ClaimsAdminView.vue') },
        { path: 'contracts', name: 'AdminContracts', component: () => import('@/views/admin/ContractsAdminView.vue') },
        { path: 'partners', name: 'AdminPartners', redirect: { name: 'AdminDistributors' } },
        { path: 'partners/distributors', name: 'AdminDistributors', component: () => import('@/views/admin/DistributorsView.vue') },
        { path: 'partners/providers', name: 'AdminProviders', component: () => import('@/views/admin/ProvidersView.vue') },
        { path: 'finances', name: 'AdminFinances', component: () => import('@/views/admin/FinancesAdminView.vue') },
        { path: 'users', name: 'AdminUsers', component: () => import('@/views/admin/AdminUsersView.vue') },
        { path: 'audit-logs', name: 'AdminAuditLogs', component: () => import('@/views/admin/AuditLogsView.vue') },
        { path: 'installments', name: 'AdminInstallments', component: () => import('@/views/admin/InstallmentPipelineView.vue') },
        { path: 'profil',       name: 'AdminProfil',       component: () => import('@/views/admin/ProfilView.vue') },
      ],
    },

    // ── Portail Gestionnaire (RelaxSanté) ─────────────────────────────────────
    {
      path: '/gestionnaire',
      component: () => import('@/layouts/GestionnaireLayout.vue'),
      meta: { requiresAuth: true, requiresGestionnaire: true },
      children: [
        { path: '', redirect: { name: 'GestionnaireDashboard' } },
        { path: 'dashboard', name: 'GestionnaireDashboard', component: () => import('@/views/gestionnaire/DashboardView.vue') },
        { path: 'souscriptions', name: 'GestionnaireSubscriptions', component: () => import('@/views/gestionnaire/SubscriptionsView.vue') },
        { path: 'souscriptions/:id', name: 'GestionnaireSubscriptionDetail', component: () => import('@/views/gestionnaire/SubscriptionDetailView.vue') },
        { path: 'sinistres', name: 'GestionnaireSinistres', component: () => import('@/views/gestionnaire/SinistresView.vue') },
        { path: 'sinistres/:id', name: 'GestionnaireSinistreDetail', component: () => import('@/views/gestionnaire/SinistreDetailView.vue') },
        { path: 'profil', name: 'GestionnaireProfil', component: () => import('@/views/gestionnaire/ProfilView.vue') },
      ],
    },

    // ── Portail Partenaire (RelaxSanté externe) ───────────────────────────────
    {
      path: '/partenaire',
      component: () => import('@/layouts/PartenaireLayout.vue'),
      meta: { requiresAuth: true, requiresPartenaire: true },
      children: [
        { path: '', redirect: { name: 'PartenaireDashboard' } },
        { path: 'dashboard',    name: 'PartenaireDashboard',    component: () => import('@/views/partenaire/DashboardView.vue') },
        { path: 'prospects',    name: 'PartenaireProspects',    component: () => import('@/views/partenaire/ProspectsView.vue') },
        { path: 'cotations',    name: 'PartenaireCotations',    component: () => import('@/views/partenaire/CotationsView.vue') },
        { path: 'contrats',     name: 'PartenaireContrats',     component: () => import('@/views/partenaire/ContratsView.vue') },
        { path: 'sinistres',    name: 'PartenaireSinistres',    component: () => import('@/views/partenaire/SinistresView.vue') },
        { path: 'clients',      name: 'PartenaireClients',      component: () => import('@/views/partenaire/ClientsView.vue') },
        { path: 'souscriptions',     name: 'PartenaireSubscriptions',      component: () => import('@/views/partenaire/SubscriptionsView.vue') },
        { path: 'souscriptions/:id', name: 'PartenaireSubscriptionDetail', component: () => import('@/views/partenaire/SubscriptionDetailView.vue') },
        { path: 'notifications', name: 'PartenaireNotifications', component: () => import('@/views/partenaire/NotificationsView.vue') },
        { path: 'profil', name: 'PartenaireProfil', component: () => import('@/views/partenaire/ProfilView.vue') },
      ],
    },

    // ── Portail Distributeur ─────────────────────────────────────────────────
    {
      path: '/distributeur',
      component: () => import('@/layouts/DistributeurLayout.vue'),
      meta: { requiresAuth: true, requiresDistributeur: true },
      children: [
        { path: '', redirect: { name: 'DistributeurDashboard' } },
        { path: 'dashboard',      name: 'DistributeurDashboard',      component: () => import('@/views/distributeur/DashboardView.vue') },
        { path: 'souscrire',      name: 'DistributeurSouscrire',      component: () => import('@/views/distributeur/SouscrireView.vue') },
        { path: 'souscriptions',  name: 'DistributeurSouscriptions',  component: () => import('@/views/distributeur/SouscriptionsView.vue') },
        { path: 'contrats',       name: 'DistributeurContrats',       component: () => import('@/views/distributeur/ContratsView.vue') },
        { path: 'clients',        name: 'DistributeurClients',        component: () => import('@/views/distributeur/ClientsView.vue') },
        { path: 'profil',         name: 'DistributeurProfil',         component: () => import('@/views/distributeur/ProfilView.vue') },
      ],
    },

    // ── Erreurs ──────────────────────────────────────────────────────────────
    { path: '/403', name: 'Forbidden', component: () => import('@/views/errors/ForbiddenView.vue') },
    { path: '/:pathMatch(.*)*', name: 'NotFound', component: () => import('@/views/errors/NotFoundView.vue') },
  ],
});

// ── Guards ────────────────────────────────────────────────────────────────────
router.beforeEach((to) => {
  const auth = useAuthStore();

  if (to.meta.requiresAuth && !auth.isAuthenticated) {
    return { path: '/auth/login', query: { redirect: to.fullPath } };
  }

  if (to.meta.requiresClient && auth.isAuthenticated && !auth.isClient) return '/403';
  if (to.meta.requiresAdmin && auth.isAuthenticated && !auth.isAdmin) return '/403';
  if (to.meta.requiresGestionnaire && auth.isAuthenticated && !auth.isGestionnaire) return '/403';
  if (to.meta.requiresPartenaire && auth.isAuthenticated && !auth.isPartenaire) return '/403';
  if (to.meta.requiresDistributeur && auth.isAuthenticated && !auth.isDistributeur) return '/403';

  if (to.meta.guest && auth.isAuthenticated) {
    if (auth.isAdmin) return '/admin/dashboard';
    if (auth.isGestionnaire) return '/gestionnaire/dashboard';
    if (auth.isPartenaire) return '/partenaire/dashboard';
    if (auth.isDistributeur) return '/distributeur/dashboard';
    return '/client/dashboard';
  }

  if (auth.isClient && auth.clientUser?.mustChangePassword && to.name !== 'ChangePassword') {
    // Après un auto-login post-paiement, laisser passer une seule fois vers le dashboard
    if (sessionStorage.getItem('skipPasswordChange') === '1') {
      sessionStorage.removeItem('skipPasswordChange');
      return; // accès autorisé
    }
    return { name: 'ChangePassword' };
  }
});

export default router;
