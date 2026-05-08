<template>
  <div class="dashboard">

    <!-- ── Bannière d'activation post-paiement ──────────────────────────── -->
    <Transition name="banner-slide">
      <div v-if="activationSub && !bannerDismissed" class="activation-banner">
        <button class="activation-dismiss" @click="bannerDismissed = true" aria-label="Fermer">✕</button>

        <div class="activation-header">
          <h3 class="activation-title">🎉 Bienvenue dans votre espace assuré !</h3>
          <p class="activation-sub">{{ activationSub.productName }} — {{ activationSub.formulaName }}</p>
        </div>

        <!-- Stepper d'activation -->
        <div class="activation-steps">
          <div class="act-step act-step--done">
            <span class="act-step-icon">✅</span>
            <div class="act-step-body">
              <b class="act-step-label">Paiement confirmé</b>
              <small class="act-step-detail" v-if="activationSub.contractNumber">
                Réf. {{ activationSub.contractNumber }}
              </small>
              <small class="act-step-detail" v-else>Dossier enregistré</small>
            </div>
          </div>
          <div class="act-step act-step--pending">
            <span class="act-step-icon">⏳</span>
            <div class="act-step-body">
              <b class="act-step-label">Vérification du dossier</b>
              <small class="act-step-detail">En cours par notre équipe</small>
            </div>
          </div>
          <div class="act-step act-step--pending">
            <span class="act-step-icon">⏳</span>
            <div class="act-step-body">
              <b class="act-step-label">Émission du contrat officiel</b>
              <small class="act-step-detail">Sous 24–48h ouvrées</small>
            </div>
          </div>
          <div class="act-step act-step--pending">
            <span class="act-step-icon">⏳</span>
            <div class="act-step-body">
              <b class="act-step-label">Attestation disponible</b>
              <small class="act-step-detail">Téléchargeable dans "Mes contrats"</small>
            </div>
          </div>
        </div>

        <!-- Échéancier (mode échelonné uniquement) -->
        <div
          v-if="activationSub.paymentMode === 'installment' && activationSub.installments?.length"
          class="activation-schedule"
        >
          <h4 class="schedule-title">Votre échéancier de paiement</h4>
          <div class="schedule-grid">
            <div class="schedule-row schedule-row--head">
              <span>Versement</span><span>Date</span><span>Montant</span><span>Statut</span>
            </div>
            <div
              v-for="inst in activationSub.installments"
              :key="inst.monthNumber"
              :class="['schedule-row', inst.status === 'PAID' ? 'schedule-row--paid' : 'schedule-row--pending']"
            >
              <span>{{ inst.monthNumber === 0 ? 'Initial' : `Mensualité ${inst.monthNumber}` }}</span>
              <span>{{ new Date(inst.dueDate).toLocaleDateString('fr-FR') }}</span>
              <span>{{ inst.amount.toLocaleString('fr-FR') }} FCFA</span>
              <span>{{ inst.status === 'PAID' ? '✅ Payé' : '⏳ À venir' }}</span>
            </div>
          </div>
        </div>
      </div>
    </Transition>

    <!-- ── Bannière de bienvenue ───────────────────────────────────────── -->
    <div class="welcome-banner">
      <div class="welcome-content">
        <div class="welcome-avatar" :style="{ background: avatarColor }">{{ initials }}</div>
        <div>
          <h2 class="welcome-title">Bonjour, {{ firstName }} 👋</h2>
          <p class="welcome-sub">Voici un aperçu de votre espace assuré</p>
        </div>
      </div>
      <div class="welcome-date">
        <span class="date-label">Aujourd'hui</span>
        <span class="date-value">{{ todayFormatted }}</span>
      </div>
    </div>

    <!-- ── KPIs ───────────────────────────────────────────────────────── -->
    <div class="kpi-grid" v-if="!loading">
      <div class="kpi-card kpi-card--blue">
        <div class="kpi-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
            <polyline points="14 2 14 8 20 8"/>
            <line x1="16" y1="13" x2="8" y2="13"/>
            <line x1="16" y1="17" x2="8" y2="17"/>
          </svg>
        </div>
        <div class="kpi-body">
          <span class="kpi-value">{{ kpis.activeContracts }}</span>
          <span class="kpi-label">Contrats actifs</span>
          <span class="kpi-sub">sur {{ kpis.totalContracts }} au total</span>
        </div>
      </div>

      <div class="kpi-card kpi-card--orange">
        <div class="kpi-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3.05h16.94a2 2 0 0 0 1.71-3.05L13.71 3.86a2 2 0 0 0-3.42 0z"/>
            <line x1="12" y1="9" x2="12" y2="13"/>
            <line x1="12" y1="17" x2="12.01" y2="17"/>
          </svg>
        </div>
        <div class="kpi-body">
          <span class="kpi-value">{{ kpis.openClaims }}</span>
          <span class="kpi-label">Sinistres ouverts</span>
          <span class="kpi-sub">sur {{ kpis.totalClaims }} déclarés</span>
        </div>
      </div>

      <div class="kpi-card kpi-card--purple">
        <div class="kpi-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
            <line x1="16" y1="2" x2="16" y2="6"/>
            <line x1="8" y1="2" x2="8" y2="6"/>
            <line x1="3" y1="10" x2="21" y2="10"/>
          </svg>
        </div>
        <div class="kpi-body">
          <span class="kpi-value kpi-value--sm">{{ nextExpiryDate }}</span>
          <span class="kpi-label">Prochaine échéance</span>
          <span class="kpi-sub">{{ nextExpiryProduct }}</span>
        </div>
      </div>

      <div class="kpi-card kpi-card--green">
        <div class="kpi-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="12" y1="1" x2="12" y2="23"/>
            <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>
          </svg>
        </div>
        <div class="kpi-body">
          <span class="kpi-value kpi-value--sm">{{ formatAmount(kpis.totalPremiums) }}</span>
          <span class="kpi-label">Total cotisations</span>
          <span class="kpi-sub">versées à ce jour</span>
        </div>
      </div>
    </div>

    <!-- Skeleton KPIs -->
    <div class="kpi-grid" v-else>
      <div class="kpi-card kpi-skeleton" v-for="i in 4" :key="i"></div>
    </div>

    <!-- ── Carte prochain versement ─────────────────────────────────── -->
    <Transition name="next-inst-fade">
      <div
        v-if="!nextInstLoading && nextInstallment"
        :class="['next-inst-card', {
          'next-inst-card--overdue': nextInstallment.isOverdue,
          'next-inst-card--urgent':  !nextInstallment.isOverdue && nextInstallment.isUrgent,
        }]"
      >
        <!-- Bande colorée produit -->
        <div class="ni-accent" :style="{ background: nextInstallment.accentColor }"></div>

        <!-- Contenu -->
        <div class="ni-body">
          <!-- Badge statut -->
          <div class="ni-top">
            <span class="ni-tag">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" width="12" height="12">
                <rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/>
                <line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
              </svg>
              Prochain versement
            </span>
            <span
              :class="['ni-status', {
                'ni-status--overdue': nextInstallment.isOverdue,
                'ni-status--urgent':  !nextInstallment.isOverdue && nextInstallment.isUrgent,
                'ni-status--ok':      !nextInstallment.isOverdue && !nextInstallment.isUrgent,
              }]"
            >
              <span class="ni-status-dot"></span>
              <template v-if="nextInstallment.isOverdue">En retard de {{ Math.abs(nextInstallment.daysUntilDue) }} j</template>
              <template v-else-if="nextInstallment.daysUntilDue === 0">Aujourd'hui !</template>
              <template v-else-if="nextInstallment.isUrgent">Dans {{ nextInstallment.daysUntilDue }} jour{{ nextInstallment.daysUntilDue > 1 ? 's' : '' }}</template>
              <template v-else>Dans {{ nextInstallment.daysUntilDue }} jours</template>
            </span>
          </div>

          <!-- Infos principales -->
          <div class="ni-main">
            <div class="ni-info">
              <p class="ni-product">{{ nextInstallment.productName }}</p>
              <p class="ni-label">
                {{ nextInstallment.monthNumber === 0 ? 'Versement initial' : `Mensualité n°${nextInstallment.monthNumber}` }}
                <span class="ni-contract">· {{ nextInstallment.contractNumber }}</span>
              </p>
            </div>
            <div class="ni-right">
              <span class="ni-amount">{{ formatAmount(nextInstallment.amount) }}</span>
              <span class="ni-due-date">avant le {{ formatDate(nextInstallment.dueDate) }}</span>
            </div>
          </div>

          <!-- Barre de délai visuelle -->
          <div class="ni-urgency-bar" v-if="!nextInstallment.isOverdue">
            <div
              class="ni-urgency-fill"
              :style="{
                width: Math.min(100, Math.max(4, 100 - (nextInstallment.daysUntilDue / 30) * 100)) + '%',
              }"
            ></div>
          </div>
        </div>

        <!-- Bouton action -->
        <button
          class="ni-cta"
          :disabled="payingNext"
          @click="payNextInstallment"
          type="button"
        >
          <template v-if="payingNext">
            <span class="ni-spinner"></span>
            Chargement…
          </template>
          <template v-else>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" width="14" height="14">
              <rect x="1" y="4" width="22" height="16" rx="2"/><line x1="1" y1="10" x2="23" y2="10"/>
            </svg>
            Payer
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" width="13" height="13">
              <polyline points="9 18 15 12 9 6"/>
            </svg>
          </template>
        </button>
      </div>
    </Transition>

    <!-- Succès paiement test -->
    <Transition name="next-inst-fade">
      <div v-if="payNextSuccess" class="ni-success-banner">
        {{ payNextSuccess }}
      </div>
    </Transition>

    <!-- Erreur paiement prochain versement -->
    <Transition name="next-inst-fade">
      <div v-if="payNextError" class="ni-error-banner">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="15" height="15">
          <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/>
          <line x1="12" y1="16" x2="12.01" y2="16"/>
        </svg>
        {{ payNextError }}
        <button @click="payNextError = ''" type="button" class="ni-error-close">✕</button>
      </div>
    </Transition>

    <!-- ── Corps : contrats + sinistres ───────────────────────────────── -->
    <div class="dashboard-body">

      <!-- Contrats récents -->
      <section class="section-card">
        <div class="section-header">
          <div class="section-title-group">
            <h3 class="section-title">Mes contrats récents</h3>
            <span class="section-badge">{{ kpis.totalContracts }}</span>
          </div>
          <RouterLink to="/client/contracts" class="section-link">
            Voir tout
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" width="14" height="14">
              <polyline points="9 18 15 12 9 6"/>
            </svg>
          </RouterLink>
        </div>

        <div v-if="loading" class="skeleton-list">
          <div class="skeleton-row" v-for="i in 3" :key="i"></div>
        </div>

        <div v-else-if="recentContracts.length === 0" class="empty-state">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" class="empty-icon">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
            <polyline points="14 2 14 8 20 8"/>
          </svg>
          <p>Aucun contrat pour l'instant</p>
          <RouterLink to="/" class="btn-action">Souscrire un produit</RouterLink>
        </div>

        <div v-else class="contract-list">
          <div v-for="contract in recentContracts" :key="contract.id" class="contract-row">
            <div class="contract-color-dot" :style="{ background: contract.product.accentColor }"></div>
            <div class="contract-info">
              <span class="contract-name">{{ contract.product.name }}</span>
              <span class="contract-formula">{{ contract.formula.name }}</span>
            </div>
            <div class="contract-meta">
              <span class="contract-number">{{ contract.contractNumber }}</span>
              <span class="contract-dates" v-if="contract.startDate">
                {{ formatDate(contract.startDate) }} – {{ formatDate(contract.endDate) }}
              </span>
            </div>
            <div class="contract-right">
              <span class="contract-premium" v-if="contract.premiumPaid">
                {{ formatAmount(Number(contract.premiumPaid)) }}
              </span>
              <span :class="['status-badge', statusClass(contract.status, contract.contractNumber)]">
                {{ statusLabel(contract.status, contract.contractNumber) }}
              </span>
            </div>
          </div>
        </div>
      </section>

      <!-- Sinistres récents -->
      <section class="section-card">
        <div class="section-header">
          <div class="section-title-group">
            <h3 class="section-title">Mes sinistres récents</h3>
            <span class="section-badge">{{ kpis.totalClaims }}</span>
          </div>
          <RouterLink to="/client/claims" class="section-link">
            Voir tout
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" width="14" height="14">
              <polyline points="9 18 15 12 9 6"/>
            </svg>
          </RouterLink>
        </div>

        <div v-if="loading" class="skeleton-list">
          <div class="skeleton-row" v-for="i in 3" :key="i"></div>
        </div>

        <div v-else-if="recentClaims.length === 0" class="empty-state">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" class="empty-icon">
            <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3.05h16.94a2 2 0 0 0 1.71-3.05L13.71 3.86a2 2 0 0 0-3.42 0z"/>
          </svg>
          <p>Aucun sinistre déclaré</p>
          <RouterLink to="/client/claims/new" class="btn-action">Déclarer un sinistre</RouterLink>
        </div>

        <div v-else class="claims-list">
          <div v-for="claim in recentClaims" :key="claim.id" class="claim-row">
            <div class="claim-icon-wrap" :class="claimIconClass(claim.status)">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16">
                <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3.05h16.94a2 2 0 0 0 1.71-3.05L13.71 3.86a2 2 0 0 0-3.42 0z"/>
                <line x1="12" y1="9" x2="12" y2="13"/>
                <line x1="12" y1="17" x2="12.01" y2="17"/>
              </svg>
            </div>
            <div class="claim-info">
              <span class="claim-nature">{{ claim.nature }}</span>
              <span class="claim-number">{{ claim.claimNumber }}</span>
            </div>
            <div class="claim-meta">
              <span class="claim-contract">Contrat {{ claim.contractNumber }}</span>
              <span class="claim-date">{{ formatDate(claim.incidentDate) }}</span>
            </div>
            <span :class="['status-badge', claimStatusClass(claim.status)]">
              {{ claimStatusLabel(claim.status) }}
            </span>
          </div>
        </div>
      </section>
    </div>

    <!-- ── Actions rapides ────────────────────────────────────────────── -->
    <section class="quick-actions">
      <h3 class="quick-actions-title">Actions rapides</h3>
      <div class="quick-actions-grid">
        <RouterLink to="/" class="quick-card quick-card--blue">
          <div class="quick-card-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M12 2L2 7v10c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V7l-10-5z"/>
            </svg>
          </div>
          <span class="quick-card-label">Nouveau contrat</span>
          <span class="quick-card-sub">Souscrire un produit</span>
        </RouterLink>

        <RouterLink to="/client/claims/new" class="quick-card quick-card--orange">
          <div class="quick-card-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3.05h16.94a2 2 0 0 0 1.71-3.05L13.71 3.86a2 2 0 0 0-3.42 0z"/>
              <line x1="12" y1="9" x2="12" y2="13"/>
              <line x1="12" y1="17" x2="12.01" y2="17"/>
            </svg>
          </div>
          <span class="quick-card-label">Déclarer un sinistre</span>
          <span class="quick-card-sub">Ouvrir un dossier</span>
        </RouterLink>

        <RouterLink to="/client/contracts" class="quick-card quick-card--green">
          <div class="quick-card-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
              <polyline points="14 2 14 8 20 8"/>
            </svg>
          </div>
          <span class="quick-card-label">Mes contrats</span>
          <span class="quick-card-sub">Consulter les détails</span>
        </RouterLink>

        <RouterLink to="/client/profile" class="quick-card quick-card--purple">
          <div class="quick-card-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
              <circle cx="12" cy="7" r="4"/>
            </svg>
          </div>
          <span class="quick-card-label">Mon profil</span>
          <span class="quick-card-sub">Gérer mes informations</span>
        </RouterLink>
      </div>
    </section>

    <!-- ── Erreur ──────────────────────────────────────────────────────── -->
    <div v-if="error" class="error-banner">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="18" height="18">
        <circle cx="12" cy="12" r="10"/>
        <line x1="12" y1="8" x2="12" y2="12"/>
        <line x1="12" y1="16" x2="12.01" y2="16"/>
      </svg>
      {{ error }}
    </div>

  </div>

  <!-- ── Popup d'alerte mensualité (monté hors du flux) ────────────────── -->
  <InstallmentAlertPopup />
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { useAuthStore } from '@/stores/auth.store';
import { clientService, type ClientKPIs, type ClientContract, type ClientClaim, type NextInstallment } from '@/services/client.service';
import api from '@/services/api';
import InstallmentAlertPopup from '@/components/client/InstallmentAlertPopup.vue';

const authStore = useAuthStore();
const route     = useRoute();

// ── État ─────────────────────────────────────────────────────────────────────
const loading = ref(true);
const error   = ref('');

// ── Bannière d'activation post-paiement ──────────────────────────────────────
interface ActivationSub {
  id: string; contractNumber: string | null; status: string;
  paymentMode: string | null; productName: string; formulaName: string;
  accentColor: string; effectivePremium: number | null;
  upfrontAmount: number | null; installmentCount: number | null;
  monthlyInstallment: number | null;
  installments: Array<{ monthNumber: number; dueDate: string; amount: number; status: string }>;
}
const activationSub   = ref<ActivationSub | null>(null);
const bannerDismissed = ref(false);

// ── Prochain versement ───────────────────────────────────────────────────────
const nextInstallment = ref<NextInstallment | null>(null);
const nextInstLoading = ref(true);
const payingNext      = ref(false);
const payNextError    = ref('');

const payNextSuccess = ref('');

async function payNextInstallment() {
  if (!nextInstallment.value) return;
  payingNext.value   = true;
  payNextError.value = '';
  payNextSuccess.value = '';
  try {
    const res = await clientService.testConfirmInstallment(nextInstallment.value.id);
    payNextSuccess.value = `✅ ${res.data.label} payé avec succès !`;
    // Rafraîchir le prochain versement
    const next = await clientService.getNextInstallment();
    nextInstallment.value = next.data ?? null;
    // Effacer le message après 5s
    setTimeout(() => { payNextSuccess.value = ''; }, 5000);
  } catch (e: any) {
    payNextError.value = e?.response?.data?.message ?? e?.message ?? 'Impossible de confirmer le paiement.';
  } finally {
    payingNext.value = false;
  }
}

const kpis = ref<ClientKPIs>({
  activeContracts: 0,
  totalContracts: 0,
  openClaims: 0,
  totalClaims: 0,
  totalPremiums: 0,
  nextExpiry: null,
});
const recentContracts = ref<ClientContract[]>([]);
const recentClaims    = ref<ClientClaim[]>([]);

// ── Utilisateur ──────────────────────────────────────────────────────────────
const fullName = computed(() => authStore.clientUser?.fullName || 'Client');

const firstName = computed(() => fullName.value.trim().split(/\s+/)[0]);

const initials = computed(() => {
  const parts = fullName.value.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
});

const avatarColor = computed(() => {
  const palettes = [
    'linear-gradient(135deg, #004B9C 0%, #51AEE2 100%)',
    'linear-gradient(135deg, #8B5CF6 0%, #6D28D9 100%)',
    'linear-gradient(135deg, #10B981 0%, #047857 100%)',
    'linear-gradient(135deg, #F59E0B 0%, #D97706 100%)',
    'linear-gradient(135deg, #EF4444 0%, #B91C1C 100%)',
  ];
  const name = fullName.value;
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return palettes[Math.abs(hash) % palettes.length];
});

const todayFormatted = computed(() =>
  new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
);

// ── KPI dérivés ──────────────────────────────────────────────────────────────
const nextExpiryDate = computed(() =>
  kpis.value.nextExpiry?.date ? formatDate(kpis.value.nextExpiry.date) : '—'
);
const nextExpiryProduct = computed(() =>
  kpis.value.nextExpiry?.productName || 'Aucun contrat actif'
);

// ── Chargement ───────────────────────────────────────────────────────────────
onMounted(async () => {
  // Bannière d'activation : charger les infos de la souscription si ?nouveau=ID
  const newSubId = route.query.nouveau as string | undefined;
  if (newSubId) {
    try {
      const r = await api.get(`/subscriptions/${newSubId}/summary`);
      // Après l'intercepteur axios (response => response.data),
      // r est le body HTTP : { success, message, data: { ...summary } }
      // donc r.data est déjà l'objet summary
      activationSub.value = r.data ?? null;
    } catch {
      // Non-bloquant — la bannière est cosmétique
    }
  }

  // Prochain versement (non-bloquant)
  clientService.getNextInstallment()
    .then(r => { nextInstallment.value = r.data ?? null; })
    .catch(() => {})
    .finally(() => { nextInstLoading.value = false; });

  // Données principales du dashboard
  try {
    const res = await clientService.getDashboard();
    kpis.value            = res.data.kpis;
    recentContracts.value = res.data.recentContracts;
    recentClaims.value    = res.data.recentClaims;
  } catch (e: unknown) {
    error.value = e instanceof Error ? e.message : 'Impossible de charger le tableau de bord.';
  } finally {
    loading.value = false;
  }
});

// ── Helpers ──────────────────────────────────────────────────────────────────
const formatDate = (iso: string | null | undefined): string => {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' });
};

const formatAmount = (n: number): string => {
  if (!n) return '—';
  return new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 }).format(n) + ' FCFA';
};

const CONTRACT_STATUS: Record<string, { label: string; cls: string }> = {
  ACTIVE:                 { label: 'Actif',        cls: 'status--active'  },
  PENDING_PAYMENT:        { label: 'En attente',   cls: 'status--pending' },
  PENDING_MEDICAL_REVIEW: { label: 'En révision',  cls: 'status--pending' },
  SUSPENDED:              { label: 'Suspendu',     cls: 'status--warning' },
  EXPIRED:                { label: 'Expiré',       cls: 'status--error'   },
  CANCELLED:              { label: 'Résilié',      cls: 'status--error'   },
  NOT_ELIGIBLE:           { label: 'Non éligible', cls: 'status--error'   },
  DRAFT:                  { label: 'Brouillon',    cls: 'status--neutral' },
};

// Statut affiché : ACTIVE sans n° police = "En attente de validation"
const statusLabel = (status: string, contractNumber?: string | null) => {
  if (status === 'ACTIVE' && !contractNumber) return 'En attente de validation';
  return CONTRACT_STATUS[status]?.label ?? status;
};
const statusClass = (status: string, contractNumber?: string | null) => {
  if (status === 'ACTIVE' && !contractNumber) return 'status--pending';
  return CONTRACT_STATUS[status]?.cls ?? 'status--neutral';
};

const CLAIM_STATUS: Record<string, { label: string; cls: string; iconCls: string }> = {
  DECLARED:          { label: 'Déclaré',        cls: 'status--pending', iconCls: 'claim-icon--blue'   },
  UNDER_REVIEW:      { label: 'En cours',       cls: 'status--pending', iconCls: 'claim-icon--blue'   },
  MISSING_DOCUMENTS: { label: 'Docs manquants', cls: 'status--warning', iconCls: 'claim-icon--orange' },
  VALIDATED:         { label: 'Validé',         cls: 'status--active',  iconCls: 'claim-icon--green'  },
  COMPENSATED:       { label: 'Indemnisé',      cls: 'status--active',  iconCls: 'claim-icon--green'  },
  REJECTED:          { label: 'Rejeté',         cls: 'status--error',   iconCls: 'claim-icon--red'    },
};

const claimStatusLabel = (s: string) => CLAIM_STATUS[s]?.label   ?? s;
const claimStatusClass = (s: string) => CLAIM_STATUS[s]?.cls     ?? 'status--neutral';
const claimIconClass   = (s: string) => CLAIM_STATUS[s]?.iconCls ?? 'claim-icon--blue';
</script>

<style scoped>
/* ═══════════════════════════════════════════════════════ */
.dashboard {
  display: flex;
  flex-direction: column;
  gap: var(--space-6);
}

/* ── Bannière ─────────────────────────────────────────── */
.welcome-banner {
  background: linear-gradient(135deg, #004B9C 0%, #51AEE2 100%);
  border-radius: var(--radius-2xl);
  padding: var(--space-6) var(--space-8);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
  box-shadow: 0 4px 24px rgba(0, 75, 156, 0.25);
  flex-wrap: wrap;
}

.welcome-content {
  display: flex;
  align-items: center;
  gap: var(--space-4);
}

.welcome-avatar {
  width: 52px;
  height: 52px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: var(--font-bold);
  font-size: var(--text-lg);
  flex-shrink: 0;
  border: 2px solid rgba(255,255,255,0.3);
}

.welcome-title {
  font-size: var(--text-2xl);
  font-weight: var(--font-bold);
  color: white;
  margin: 0 0 4px 0;
}

.welcome-sub {
  font-size: var(--text-sm);
  color: rgba(255,255,255,0.8);
  margin: 0;
}

.welcome-date {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 2px;
}

.date-label {
  font-size: var(--text-xs);
  color: rgba(255,255,255,0.65);
  text-transform: uppercase;
  letter-spacing: 0.08em;
}

.date-value {
  font-size: var(--text-sm);
  font-weight: var(--font-semibold);
  color: white;
  text-transform: capitalize;
}

/* ── KPIs ─────────────────────────────────────────────── */
.kpi-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: var(--space-4);
}

.kpi-card {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-2xl);
  padding: var(--space-5);
  display: flex;
  align-items: flex-start;
  gap: var(--space-4);
  box-shadow: var(--shadow-sm);
  transition: transform var(--transition-fast), box-shadow var(--transition-fast);
}

.kpi-card:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-md);
}

.kpi-skeleton {
  min-height: 100px;
  background: linear-gradient(90deg, var(--color-bg) 25%, var(--color-border) 50%, var(--color-bg) 75%);
  background-size: 200% 100%;
  animation: shimmer 1.5s infinite;
  border: none;
}

.kpi-icon {
  width: 44px;
  height: 44px;
  border-radius: var(--radius-xl);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.kpi-icon svg { width: 20px; height: 20px; }

.kpi-card--blue   .kpi-icon { background: rgba(0,75,156,0.1);    color: #004B9C; }
.kpi-card--orange .kpi-icon { background: rgba(249,115,22,0.1);  color: #EA580C; }
.kpi-card--purple .kpi-icon { background: rgba(139,92,246,0.1);  color: #7C3AED; }
.kpi-card--green  .kpi-icon { background: rgba(16,185,129,0.1);  color: #059669; }

.kpi-body {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.kpi-value {
  font-size: var(--text-3xl);
  font-weight: var(--font-bold);
  color: var(--color-text);
  line-height: 1;
}

.kpi-value--sm { font-size: var(--text-xl); }

.kpi-label {
  font-size: var(--text-sm);
  font-weight: var(--font-semibold);
  color: var(--color-text);
  margin-top: var(--space-1);
}

.kpi-sub {
  font-size: var(--text-xs);
  color: var(--color-text-secondary);
}

/* ── Corps ─────────────────────────────────────────────── */
.dashboard-body {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--space-4);
}

.section-card {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-2xl);
  padding: var(--space-5);
  box-shadow: var(--shadow-sm);
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.section-title-group {
  display: flex;
  align-items: center;
  gap: var(--space-2);
}

.section-title {
  font-size: var(--text-base);
  font-weight: var(--font-bold);
  color: var(--color-text);
  margin: 0;
}

.section-badge {
  background: var(--color-primary-light);
  color: var(--color-primary);
  font-size: var(--text-xs);
  font-weight: var(--font-bold);
  padding: 2px 8px;
  border-radius: var(--radius-full);
}

.section-link {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: var(--text-sm);
  font-weight: var(--font-medium);
  color: var(--color-primary);
  text-decoration: none;
  transition: opacity var(--transition-fast);
}

.section-link:hover { opacity: 0.75; }

/* ── Contrats ─────────────────────────────────────────── */
.contract-list, .claims-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.contract-row, .claim-row {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-3);
  border-radius: var(--radius-lg);
  background: var(--color-bg);
  transition: background var(--transition-fast);
}

.contract-row:hover, .claim-row:hover { background: var(--color-border); }

.contract-color-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  flex-shrink: 0;
}

.contract-info, .claim-info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 1px;
}

.contract-name, .claim-nature {
  font-size: var(--text-sm);
  font-weight: var(--font-semibold);
  color: var(--color-text);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.contract-formula, .claim-number {
  font-size: var(--text-xs);
  color: var(--color-text-secondary);
  font-family: ui-monospace, monospace;
}

.contract-meta, .claim-meta {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 1px;
}

.contract-number {
  font-size: var(--text-xs);
  font-weight: var(--font-medium);
  color: var(--color-text);
  font-family: ui-monospace, monospace;
}

.contract-dates, .claim-contract, .claim-date {
  font-size: 10px;
  color: var(--color-text-secondary);
}

.contract-right {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: var(--space-1);
  flex-shrink: 0;
}

.contract-premium {
  font-size: var(--text-xs);
  font-weight: var(--font-semibold);
  color: var(--color-text);
}

.claim-icon-wrap {
  width: 34px;
  height: 34px;
  border-radius: var(--radius-lg);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.claim-icon--blue   { background: rgba(0,75,156,0.1);   color: #004B9C; }
.claim-icon--orange { background: rgba(249,115,22,0.12); color: #EA580C; }
.claim-icon--green  { background: rgba(16,185,129,0.1);  color: #059669; }
.claim-icon--red    { background: rgba(239,68,68,0.1);   color: #DC2626; }

/* ── Status badges ─────────────────────────────────────── */
.status-badge {
  font-size: 11px;
  font-weight: var(--font-semibold);
  padding: 2px 10px;
  border-radius: var(--radius-full);
  white-space: nowrap;
  flex-shrink: 0;
}

.status--active  { background: rgba(16,185,129,0.12); color: #059669; }
.status--pending { background: rgba(245,158,11,0.12); color: #D97706; }
.status--warning { background: rgba(249,115,22,0.12); color: #EA580C; }
.status--error   { background: rgba(239,68,68,0.12);  color: #DC2626; }
.status--neutral { background: var(--color-bg); color: var(--color-text-secondary); border: 1px solid var(--color-border); }

/* ── Vide ──────────────────────────────────────────────── */
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-8) var(--space-4);
  color: var(--color-text-secondary);
  font-size: var(--text-sm);
}

.empty-icon { width: 40px; height: 40px; opacity: 0.35; }

.btn-action {
  padding: var(--space-2) var(--space-4);
  background: var(--color-primary);
  color: white;
  border-radius: var(--radius-lg);
  font-size: var(--text-sm);
  font-weight: var(--font-semibold);
  text-decoration: none;
  transition: opacity var(--transition-fast);
}

.btn-action:hover { opacity: 0.85; }

/* ── Skeleton rows ─────────────────────────────────────── */
.skeleton-list { display: flex; flex-direction: column; gap: var(--space-2); }

.skeleton-row {
  height: 52px;
  border-radius: var(--radius-lg);
  background: linear-gradient(90deg, var(--color-bg) 25%, var(--color-border) 50%, var(--color-bg) 75%);
  background-size: 200% 100%;
  animation: shimmer 1.5s infinite;
}

/* ── Actions rapides ───────────────────────────────────── */
.quick-actions {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.quick-actions-title {
  font-size: var(--text-base);
  font-weight: var(--font-bold);
  color: var(--color-text);
  margin: 0;
}

.quick-actions-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: var(--space-3);
}

.quick-card {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--space-2);
  padding: var(--space-5);
  border-radius: var(--radius-2xl);
  text-decoration: none;
  border: 1px solid transparent;
  transition: transform var(--transition-fast), box-shadow var(--transition-fast);
}

.quick-card:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-md);
}

.quick-card--blue   { background: rgba(0,75,156,0.06);   border-color: rgba(0,75,156,0.15);   }
.quick-card--orange { background: rgba(249,115,22,0.06); border-color: rgba(249,115,22,0.15); }
.quick-card--green  { background: rgba(16,185,129,0.06); border-color: rgba(16,185,129,0.15); }
.quick-card--purple { background: rgba(139,92,246,0.06); border-color: rgba(139,92,246,0.15); }

.quick-card-icon {
  width: 40px;
  height: 40px;
  border-radius: var(--radius-xl);
  display: flex;
  align-items: center;
  justify-content: center;
}

.quick-card-icon svg { width: 20px; height: 20px; }

.quick-card--blue   .quick-card-icon { background: rgba(0,75,156,0.12);   color: #004B9C; }
.quick-card--orange .quick-card-icon { background: rgba(249,115,22,0.12); color: #EA580C; }
.quick-card--green  .quick-card-icon { background: rgba(16,185,129,0.12); color: #059669; }
.quick-card--purple .quick-card-icon { background: rgba(139,92,246,0.12); color: #7C3AED; }

.quick-card-label {
  font-size: var(--text-sm);
  font-weight: var(--font-bold);
  color: var(--color-text);
  line-height: 1.2;
}

.quick-card-sub {
  font-size: var(--text-xs);
  color: var(--color-text-secondary);
}

/* ── Erreur ────────────────────────────────────────────── */
.error-banner {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-4);
  background: rgba(239,68,68,0.08);
  border: 1px solid rgba(239,68,68,0.25);
  border-radius: var(--radius-xl);
  color: #DC2626;
  font-size: var(--text-sm);
  font-weight: var(--font-medium);
}

/* ── Bannière activation post-paiement ─────────────────── */
.activation-banner {
  position: relative;
  background: linear-gradient(135deg, #F0FDF4 0%, #DCFCE7 100%);
  border: 1.5px solid #86EFAC;
  border-radius: var(--radius-2xl);
  padding: var(--space-6) var(--space-8);
  display: flex;
  flex-direction: column;
  gap: var(--space-5);
  box-shadow: 0 4px 20px rgba(22, 163, 74, .12);
}

.activation-dismiss {
  position: absolute; top: var(--space-3); right: var(--space-3);
  background: none; border: none; cursor: pointer;
  color: #6B7280; font-size: 1rem; line-height: 1;
  padding: 4px 8px; border-radius: var(--radius-lg);
  transition: background var(--transition-fast);
}
.activation-dismiss:hover { background: rgba(0,0,0,.06); }

.activation-title {
  font-size: var(--text-xl); font-weight: var(--font-bold);
  color: #14532D; margin: 0 0 4px;
}
.activation-sub { font-size: var(--text-sm); color: #166534; margin: 0; }

.activation-steps { display: flex; flex-direction: column; gap: var(--space-3); }

.act-step { display: flex; align-items: flex-start; gap: var(--space-3); }
.act-step-icon { font-size: 1.2rem; line-height: 1.4; flex-shrink: 0; }
.act-step-body { display: flex; flex-direction: column; gap: 2px; }
.act-step-label { font-size: var(--text-sm); font-weight: var(--font-semibold); }
.act-step--done    .act-step-label { color: #166534; }
.act-step--pending .act-step-label { color: #6B7280; }
.act-step-detail { font-size: var(--text-xs); color: var(--color-text-secondary); }

/* Échéancier */
.activation-schedule {
  border-top: 1px solid #BBF7D0;
  padding-top: var(--space-4);
}
.schedule-title {
  font-size: var(--text-sm); font-weight: var(--font-bold); color: #166534;
  margin: 0 0 var(--space-3);
}
.schedule-grid { display: flex; flex-direction: column; gap: var(--space-1); }
.schedule-row {
  display: grid;
  grid-template-columns: 1.5fr 1fr 1fr 1fr;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-2) var(--space-3);
  border-radius: var(--radius-lg);
  font-size: var(--text-xs);
}
.schedule-row--head    { font-weight: var(--font-bold); color: #166534; background: transparent; }
.schedule-row--paid    { background: rgba(16,185,129,.08); }
.schedule-row--pending { background: rgba(0,0,0,.03); }

/* Transition bannière */
.banner-slide-enter-active { transition: all .4s cubic-bezier(.16,1,.3,1); }
.banner-slide-leave-active { transition: all .25s ease; }
.banner-slide-enter-from   { opacity: 0; transform: translateY(-16px); }
.banner-slide-leave-to     { opacity: 0; transform: translateY(-8px); }

/* ── Carte prochain versement ──────────────────────────── */
.next-inst-card {
  display: flex;
  align-items: stretch;
  background: var(--color-surface);
  border: 1.5px solid var(--color-border);
  border-radius: var(--radius-2xl);
  overflow: hidden;
  box-shadow: var(--shadow-sm);
  transition: box-shadow var(--transition-fast), transform var(--transition-fast);
}
.next-inst-card:hover {
  box-shadow: var(--shadow-md);
  transform: translateY(-1px);
}

/* variante urgente (≤ 7 j) */
.next-inst-card--urgent {
  border-color: #FED7AA;
  background: linear-gradient(135deg, #FFFBF5 0%, #FFF7ED 100%);
}

/* variante en retard */
.next-inst-card--overdue {
  border-color: #FECACA;
  background: linear-gradient(135deg, #FFF5F5 0%, #FEF2F2 100%);
}

/* Bande colorée gauche */
.ni-accent {
  width: 6px;
  flex-shrink: 0;
}

/* Corps de la carte */
.ni-body {
  flex: 1;
  padding: 18px 20px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-width: 0;
}

/* Ligne supérieure : tag + statut */
.ni-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.ni-tag {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: .06em;
  color: var(--color-text-secondary);
}

.ni-status {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 12px;
  font-weight: 700;
  padding: 3px 10px;
  border-radius: 20px;
  white-space: nowrap;
}
.ni-status-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: currentColor;
  flex-shrink: 0;
}
.ni-status--ok      { background: #D1FAE5; color: #065F46; }
.ni-status--urgent  { background: #FEF3C7; color: #92400E; }
.ni-status--overdue { background: #FEE2E2; color: #991B1B; }

/* Ligne principale : infos + montant */
.ni-main {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.ni-info {
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
}

.ni-product {
  font-size: 15px;
  font-weight: 800;
  color: var(--color-text);
  margin: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.ni-label {
  font-size: 13px;
  color: var(--color-text-secondary);
  margin: 0;
}
.ni-contract {
  font-family: ui-monospace, monospace;
  font-size: 11px;
  color: var(--color-text-secondary);
}

.ni-right {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 2px;
  flex-shrink: 0;
}
.ni-amount {
  font-size: 22px;
  font-weight: 800;
  color: var(--color-primary, #004B9C);
  white-space: nowrap;
}
.next-inst-card--overdue .ni-amount { color: #DC2626; }
.next-inst-card--urgent  .ni-amount { color: #D97706; }

.ni-due-date {
  font-size: 11px;
  color: var(--color-text-secondary);
  white-space: nowrap;
}

/* Barre de délai */
.ni-urgency-bar {
  height: 4px;
  background: #E5E7EB;
  border-radius: 2px;
  overflow: hidden;
}
.ni-urgency-fill {
  height: 100%;
  border-radius: 2px;
  background: linear-gradient(90deg, #004B9C, #51AEE2);
  transition: width .5s ease;
}
.next-inst-card--urgent  .ni-urgency-fill { background: linear-gradient(90deg, #F59E0B, #FBBF24); }
.next-inst-card--overdue .ni-urgency-fill { background: linear-gradient(90deg, #EF4444, #F87171); }

/* Bouton CTA */
.ni-cta {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 0 22px;
  background: var(--color-primary, #004B9C);
  color: white;
  font-size: 13px;
  font-weight: 700;
  border: none;
  border-left: 1px solid rgba(255,255,255,0.15);
  cursor: pointer;
  transition: opacity .15s;
  flex-shrink: 0;
}
.ni-cta:hover:not(:disabled) { opacity: .85; }
.ni-cta:disabled { opacity: .65; cursor: not-allowed; }
.next-inst-card--urgent  .ni-cta { background: #D97706; }
.next-inst-card--overdue .ni-cta { background: #DC2626; }

/* Spinner inline dans le bouton CTA */
.ni-spinner {
  display: inline-block;
  width: 14px;
  height: 14px;
  border: 2px solid rgba(255,255,255,0.35);
  border-top-color: white;
  border-radius: 50%;
  animation: ni-spin 0.7s linear infinite;
}
@keyframes ni-spin { to { transform: rotate(360deg); } }

/* Bannière succès paiement test */
.ni-success-banner {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 16px;
  background: #F0FDF4;
  border: 1px solid #86EFAC;
  border-radius: var(--radius-xl);
  color: #166534;
  font-size: 13px;
  font-weight: 600;
}

/* Bannière d'erreur paiement */
.ni-error-banner {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 16px;
  background: #FEF2F2;
  border: 1px solid #FECACA;
  border-radius: var(--radius-xl);
  color: #DC2626;
  font-size: 13px;
  font-weight: 500;
}
.ni-error-close {
  margin-left: auto;
  background: none;
  border: none;
  color: #DC2626;
  cursor: pointer;
  font-size: 13px;
  padding: 0 4px;
  opacity: .7;
}
.ni-error-close:hover { opacity: 1; }

/* Transition d'apparition */
.next-inst-fade-enter-active { transition: all .35s cubic-bezier(.16,1,.3,1); }
.next-inst-fade-leave-active { transition: all .2s ease; }
.next-inst-fade-enter-from,
.next-inst-fade-leave-to { opacity: 0; transform: translateY(-10px); }

/* ── Animation shimmer ─────────────────────────────────── */
@keyframes shimmer {
  0%   { background-position:  200% 0; }
  100% { background-position: -200% 0; }
}

/* ── Responsive ────────────────────────────────────────── */
@media (max-width: 1280px) {
  .kpi-grid           { grid-template-columns: repeat(2, 1fr); }
  .quick-actions-grid { grid-template-columns: repeat(2, 1fr); }
}

@media (max-width: 900px) {
  .dashboard-body { grid-template-columns: 1fr; }
}

@media (max-width: 640px) {
  .kpi-grid           { grid-template-columns: 1fr; }
  .quick-actions-grid { grid-template-columns: repeat(2, 1fr); }
  .welcome-banner     { padding: var(--space-4); }
  .welcome-title      { font-size: var(--text-xl); }
  .welcome-date       { display: none; }

  /* Carte prochain versement en mobile */
  .ni-amount  { font-size: 17px; }
  .ni-product { font-size: 13px; }
  .ni-cta     { padding: 0 14px; font-size: 12px; }
}
</style>
