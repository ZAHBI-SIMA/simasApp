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
        { path: 'produits/:slug', name: 'Product', component: () => import('@/views/public/ProductView.vue') },
        // Parcours de souscription (le questionnaire santé est intégré dans SubscriptionView pour les produits category='health')
        { path: 'souscrire/:formulaId', name: 'Subscription', component: () => import('@/views/public/SubscriptionView.vue') },
        { path: 'eligibilite/:id', name: 'EligibilityResult', component: () => import('@/views/public/EligibilityResultView.vue') },
        { path: 'paiement/:id', name: 'Payment', component: () => import('@/views/public/PaymentView.vue') },
        { path: 'f/:token', name: 'PrivateFormula', component: () => import('@/views/public/PrivateFormulaView.vue') },
      ],
    },

    // ── Auth ─────────────────────────────────────────────────────────────────
    {
      path: '/auth',
      component: () => import('@/layouts/AuthLayout.vue'),
      children: [
        // Clients
        { path: 'login', name: 'Login', component: () => import('@/views/auth/ClientLoginView.vue'), meta: { guest: true } },
        // Admins
        { path: 'admin/login', name: 'AdminLogin', component: () => import('@/views/auth/AdminLoginView.vue'), meta: { guest: true } },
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
        { path: 'claims', name: 'AdminClaims', component: () => import('@/views/admin/ClaimsAdminView.vue') },
        { path: 'contracts', name: 'AdminContracts', component: () => import('@/views/admin/ContractsAdminView.vue') },
        { path: 'partners', name: 'AdminPartners', redirect: { name: 'AdminDistributors' } },
        { path: 'partners/distributors', name: 'AdminDistributors', component: () => import('@/views/admin/DistributorsView.vue') },
        { path: 'partners/providers',    name: 'AdminProviders',    component: () => import('@/views/admin/ProvidersView.vue') },
        { path: 'finances', name: 'AdminFinances', component: () => import('@/views/admin/FinancesAdminView.vue') },
        { path: 'users', name: 'AdminUsers', component: () => import('@/views/admin/AdminUsersView.vue') },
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

  // Auth requise — point d'entrée unique
  if (to.meta.requiresAuth && !auth.isAuthenticated) {
    return { path: '/auth/login', query: { redirect: to.fullPath } };
  }

  // Client seulement
  if (to.meta.requiresClient && auth.isAuthenticated && !auth.isClient) return '/403';

  // Admin seulement
  if (to.meta.requiresAdmin && auth.isAuthenticated && !auth.isAdmin) return '/403';

  // Déjà connecté → rediriger vers le bon espace
  if (to.meta.guest && auth.isAuthenticated) {
    return auth.isAdmin ? '/admin/dashboard' : '/client/dashboard';
  }

  // 1ère connexion client → forcer changement MDP
  if (auth.isClient && auth.clientUser?.mustChangePassword && to.name !== 'ChangePassword') {
    return { name: 'ChangePassword' };
  }
});

export default router;
