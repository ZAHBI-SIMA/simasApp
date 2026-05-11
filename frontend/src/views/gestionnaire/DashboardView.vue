<template>
  <div class="gest-dashboard">
    <!-- Stats souscriptions -->
    <div class="stats-grid">
      <div class="stat-card stat-card--warning">
        <div class="stat-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="24" height="24">
            <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
          </svg>
        </div>
        <div class="stat-body">
          <p class="stat-label">En attente de contrat</p>
          <p class="stat-value">{{ stats?.pending ?? '—' }}</p>
        </div>
      </div>

      <div class="stat-card stat-card--purple">
        <div class="stat-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="24" height="24">
            <path d="M9 12h6m-3-3v6M12 22C6.48 22 2 17.52 2 12S6.48 2 12 2s10 4.48 10 10-4.48 10-10 10z"/>
          </svg>
        </div>
        <div class="stat-body">
          <p class="stat-label">Révision médicale</p>
          <p class="stat-value">{{ stats?.pendingMedical ?? '—' }}</p>
        </div>
      </div>

      <div class="stat-card stat-card--success">
        <div class="stat-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="24" height="24">
            <polyline points="20 6 9 17 4 12"/>
          </svg>
        </div>
        <div class="stat-body">
          <p class="stat-label">Émis aujourd'hui</p>
          <p class="stat-value">{{ stats?.issuedToday ?? '—' }}</p>
        </div>
      </div>

      <div class="stat-card stat-card--primary">
        <div class="stat-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="24" height="24">
            <rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
          </svg>
        </div>
        <div class="stat-body">
          <p class="stat-label">Émis ce mois</p>
          <p class="stat-value">{{ stats?.issuedThisMonth ?? '—' }}</p>
        </div>
      </div>

      <div class="stat-card stat-card--neutral">
        <div class="stat-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="24" height="24">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
            <polyline points="14 2 14 8 20 8"/>
          </svg>
        </div>
        <div class="stat-body">
          <p class="stat-label">Total contrats émis</p>
          <p class="stat-value">{{ stats?.issuedTotal ?? '—' }}</p>
        </div>
      </div>
    </div>

    <!-- Stats sinistres -->
    <div class="stats-grid stats-grid--claims">
      <div class="stat-card stat-card--orange">
        <div class="stat-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="24" height="24">
            <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
            <line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>
          </svg>
        </div>
        <div class="stat-body">
          <p class="stat-label">Sinistres déclarés</p>
          <p class="stat-value">{{ stats?.claimsDeclared ?? '—' }}</p>
          <p class="stat-sub">à traiter</p>
        </div>
      </div>

      <div class="stat-card stat-card--success-light">
        <div class="stat-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="24" height="24">
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
            <polyline points="22 4 12 14.01 9 11.01"/>
          </svg>
        </div>
        <div class="stat-body">
          <p class="stat-label">Sinistres validés</p>
          <p class="stat-value">{{ stats?.claimsValidated ?? '—' }}</p>
          <p class="stat-sub">ce cycle</p>
        </div>
      </div>

      <div class="stat-card stat-card--neutral">
        <div class="stat-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="24" height="24">
            <circle cx="12" cy="12" r="10"/>
            <line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/>
          </svg>
        </div>
        <div class="stat-body">
          <p class="stat-label">Total sinistres</p>
          <p class="stat-value">{{ stats?.claimsTotal ?? '—' }}</p>
          <p class="stat-sub">tous statuts</p>
        </div>
      </div>
    </div>

    <!-- Souscriptions en attente -->
    <div class="section-card">
      <div class="section-header">
        <h2 class="section-title">Souscriptions en attente de contrat</h2>
        <RouterLink to="/gestionnaire/souscriptions" class="btn-see-all">Voir tout →</RouterLink>
      </div>

      <div v-if="loadingList" class="table-loading"><div class="loader-spin"></div><span>Chargement…</span></div>

      <table v-else-if="pending.length > 0" class="data-table">
        <thead>
          <tr>
            <th>Souscripteur</th>
            <th>Couverture</th>
            <th>Formule</th>
            <th>Prime payée</th>
            <th>Date réception</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="sub in pending" :key="sub.id">
            <td>
              <p class="cell-name">{{ sub.subscriberName }}</p>
              <p class="cell-sub">{{ sub.subscriberPhone }}</p>
            </td>
            <td><span class="badge-coverage">{{ coverageLabel(sub.coverageType) }}</span></td>
            <td class="cell-muted">{{ sub.formula.name }}</td>
            <td class="cell-muted">{{ formatAmount(sub.premiumPaid) }}</td>
            <td class="cell-muted">{{ formatDate(sub.createdAt) }}</td>
            <td>
              <RouterLink :to="`/gestionnaire/souscriptions/${sub.id}`" class="btn-action">
                Traiter
              </RouterLink>
            </td>
          </tr>
        </tbody>
      </table>

      <div v-else class="table-empty">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" width="48" height="48">
          <polyline points="20 6 9 17 4 12"/>
        </svg>
        <p>Aucune souscription en attente — tout est traité !</p>
      </div>
    </div>

    <!-- Sinistres récents déclarés -->
    <div class="section-card">
      <div class="section-header">
        <h2 class="section-title">Sinistres récents à traiter</h2>
        <RouterLink to="/gestionnaire/sinistres" class="btn-see-all">Voir tout →</RouterLink>
      </div>

      <div v-if="loadingClaims" class="table-loading"><div class="loader-spin"></div><span>Chargement…</span></div>

      <table v-else-if="recentClaims.length > 0" class="data-table">
        <thead>
          <tr>
            <th>N° sinistre</th>
            <th>Assuré</th>
            <th>Nature</th>
            <th>Date incident</th>
            <th>Statut</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="claim in recentClaims" :key="claim.id">
            <td class="cell-muted">{{ claim.claimNumber }}</td>
            <td>
              <p class="cell-name">{{ claim.client?.fullName ?? '—' }}</p>
              <p class="cell-sub">{{ claim.client?.phone ?? '' }}</p>
            </td>
            <td class="cell-muted">{{ claim.nature ?? '—' }}</td>
            <td class="cell-muted">{{ formatDate(claim.incidentDate) }}</td>
            <td>
              <span class="badge-status" :class="claimStatusClass(claim.status)">
                {{ claimStatusLabel(claim.status) }}
              </span>
            </td>
            <td>
              <RouterLink :to="`/gestionnaire/sinistres/${claim.id}`" class="btn-action btn-action--secondary">
                Voir
              </RouterLink>
            </td>
          </tr>
        </tbody>
      </table>

      <div v-else class="table-empty">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" width="48" height="48">
          <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
          <line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>
        </svg>
        <p>Aucun sinistre déclaré récemment.</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { gestionnaireService, type GestionnaireStats, type HealthSubscription } from '@/services/gestionnaire.service';

const stats       = ref<GestionnaireStats | null>(null);
const pending     = ref<HealthSubscription[]>([]);
const recentClaims = ref<any[]>([]);
const loadingList   = ref(false);
const loadingClaims = ref(false);

const coverageLabel = (type: string | null) => {
  const map: Record<string, string> = { individuelle: 'Individuelle', duo: 'Duo', famille: 'Famille' };
  return type ? (map[type] ?? type) : '—';
};

const formatAmount = (amount: string | null) =>
  amount ? `${Number(amount).toLocaleString('fr-FR')} FCFA` : '—';

const formatDate = (date: string) =>
  new Date(date).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' });

const CLAIM_STATUS_LABELS: Record<string, string> = {
  DECLARED:          'Déclaré',
  UNDER_REVIEW:      'En révision',
  MISSING_DOCUMENTS: 'Docs manquants',
  VALIDATED:         'Validé',
  REJECTED:          'Rejeté',
  COMPENSATED:       'Compensé',
};
const CLAIM_STATUS_CLASSES: Record<string, string> = {
  DECLARED:          'badge--warning',
  UNDER_REVIEW:      'badge--primary',
  MISSING_DOCUMENTS: 'badge--orange',
  VALIDATED:         'badge--success',
  REJECTED:          'badge--danger',
  COMPENSATED:       'badge--neutral',
};
const claimStatusLabel = (s: string) => CLAIM_STATUS_LABELS[s] ?? s;
const claimStatusClass = (s: string) => CLAIM_STATUS_CLASSES[s] ?? '';

onMounted(async () => {
  const [statsRes] = await Promise.all([gestionnaireService.getStats()]);
  stats.value = (statsRes as any).data;

  loadingList.value = true;
  loadingClaims.value = true;
  try {
    const [listRes, claimsRes] = await Promise.all([
      gestionnaireService.listSubscriptions({ page: 1, limit: 8, mode: 'pending' }),
      gestionnaireService.listClaims({ page: 1, limit: 6, status: 'DECLARED' }),
    ]);
    pending.value     = (listRes as any).data ?? [];
    recentClaims.value = (claimsRes as any).data?.items ?? (claimsRes as any).data ?? [];
  } finally {
    loadingList.value   = false;
    loadingClaims.value = false;
  }
});
</script>

<style scoped>
.gest-dashboard { display: flex; flex-direction: column; gap: var(--space-8); }

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: var(--space-4);
}

.stat-card {
  background: var(--color-surface);
  border-radius: var(--radius-xl);
  border: 1px solid var(--color-border);
  padding: var(--space-5);
  display: flex; align-items: center; gap: var(--space-4);
  box-shadow: var(--shadow-sm);
}

.stat-icon {
  width: 48px; height: 48px; border-radius: var(--radius-lg);
  display: flex; align-items: center; justify-content: center; flex-shrink: 0;
}

.stat-card--warning      .stat-icon { background: rgba(245,158,11,0.1);  color: #D97706; }
.stat-card--success      .stat-icon { background: rgba(16,185,129,0.1);  color: #059669; }
.stat-card--success-light .stat-icon { background: rgba(16,185,129,0.08); color: #059669; }
.stat-card--primary      .stat-icon { background: rgba(0,75,156,0.1);    color: #004B9C; }
.stat-card--neutral      .stat-icon { background: rgba(107,114,128,0.1); color: #6B7280; }
.stat-card--purple       .stat-icon { background: rgba(139,92,246,0.1);  color: #7C3AED; }
.stat-card--orange       .stat-icon { background: rgba(249,115,22,0.1);  color: #EA580C; }

.stats-grid--claims { grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); }

.stat-label { font-size: var(--text-sm); color: var(--color-text-muted); margin: 0 0 var(--space-1) 0; }
.stat-value { font-size: var(--text-3xl); font-weight: var(--font-bold); color: var(--color-text); margin: 0; }
.stat-sub   { font-size: var(--text-xs); color: var(--color-text-muted); margin: var(--space-1) 0 0 0; }

.section-card {
  background: var(--color-surface);
  border-radius: var(--radius-xl);
  border: 1px solid var(--color-border);
  box-shadow: var(--shadow-sm);
  overflow: hidden;
}

.section-header {
  display: flex; align-items: center; justify-content: space-between;
  padding: var(--space-5) var(--space-6);
  border-bottom: 1px solid var(--color-border);
}

.section-title { font-size: var(--text-lg); font-weight: var(--font-semibold); color: var(--color-text); margin: 0; }

.btn-see-all {
  font-size: var(--text-sm); font-weight: var(--font-semibold);
  color: var(--color-primary); text-decoration: none;
}

.data-table { width: 100%; border-collapse: collapse; }
.data-table th {
  background: var(--color-bg); padding: var(--space-3) var(--space-4);
  font-size: var(--text-xs); font-weight: var(--font-semibold);
  color: var(--color-text-muted); text-transform: uppercase;
  letter-spacing: 0.05em; text-align: left; border-bottom: 1px solid var(--color-border);
}
.data-table td { padding: var(--space-4); border-bottom: 1px solid var(--color-border); vertical-align: middle; }
.data-table tbody tr:hover { background: var(--color-bg); }
.data-table tbody tr:last-child td { border-bottom: none; }

.cell-name { font-size: var(--text-sm); font-weight: var(--font-semibold); color: var(--color-text); margin: 0 0 2px 0; }
.cell-sub { font-size: var(--text-xs); color: var(--color-text-muted); margin: 0; }
.cell-muted { font-size: var(--text-sm); color: var(--color-text-muted); }

.badge-coverage {
  display: inline-block; padding: 3px 10px; border-radius: 999px;
  font-size: var(--text-xs); font-weight: var(--font-semibold);
  background: rgba(0,75,156,0.1); color: #004B9C;
}

.btn-action {
  display: inline-flex; align-items: center;
  padding: var(--space-2) var(--space-4);
  background: var(--color-primary); color: white;
  border-radius: var(--radius-lg); font-size: var(--text-xs);
  font-weight: var(--font-semibold); text-decoration: none;
  transition: opacity var(--transition-fast);
}
.btn-action:hover { opacity: 0.85; }
.btn-action--secondary {
  background: var(--color-bg); color: var(--color-primary);
  border: 1.5px solid var(--color-primary);
}
.btn-action--secondary:hover { background: rgba(0,75,156,0.07); opacity: 1; }

.badge-status {
  display: inline-block; padding: 3px 10px; border-radius: 999px;
  font-size: var(--text-xs); font-weight: var(--font-semibold);
}
.badge--warning  { background: rgba(245,158,11,0.12);  color: #B45309; }
.badge--primary  { background: rgba(0,75,156,0.10);    color: #004B9C; }
.badge--orange   { background: rgba(249,115,22,0.12);  color: #C2410C; }
.badge--success  { background: rgba(16,185,129,0.12);  color: #059669; }
.badge--danger   { background: rgba(239,68,68,0.12);   color: #B91C1C; }
.badge--neutral  { background: rgba(107,114,128,0.12); color: #4B5563; }

.table-loading {
  display: flex; align-items: center; justify-content: center; gap: var(--space-3);
  padding: var(--space-10); color: var(--color-text-muted); font-size: var(--text-sm);
}

.table-empty {
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  gap: var(--space-3); padding: var(--space-12);
  color: var(--color-text-muted);
}

.table-empty p { font-size: var(--text-sm); margin: 0; }

@keyframes spin { to { transform: rotate(360deg); } }
.loader-spin {
  width: 20px; height: 20px; border-radius: 50%;
  border: 2px solid var(--color-border); border-top-color: var(--color-primary);
  animation: spin 0.8s linear infinite;
}
</style>
