<template>
  <div class="cd-page">

    <!-- ── Retour ──────────────────────────────────────────────────────────── -->
    <RouterLink :to="{ name: 'Contracts' }" class="cd-back">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" width="16" height="16">
        <polyline points="15 18 9 12 15 6"/>
      </svg>
      Retour à mes contrats
    </RouterLink>

    <!-- ── Loader ─────────────────────────────────────────────────────────── -->
    <div v-if="loading" class="cd-loader">
      <div class="cd-spinner" />
      <p>Chargement du contrat…</p>
    </div>

    <!-- ── Erreur ─────────────────────────────────────────────────────────── -->
    <div v-else-if="error" class="cd-error">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="24" height="24">
        <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
      </svg>
      <p>{{ error }}</p>
    </div>

    <template v-else-if="contract">

      <!-- ── Hero contrat ───────────────────────────────────────────────── -->
      <div class="cd-hero" :style="{ '--accent': contract.accentColor }">
        <div class="cd-hero-left">
          <span class="cd-product-badge" :style="{ background: contract.accentColor + '22', color: contract.accentColor }">
            {{ contract.productName }}
          </span>
          <h1 class="cd-hero-title">{{ contract.formulaName }}</h1>
          <p class="cd-hero-ref">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="14" height="14">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
              <polyline points="14 2 14 8 20 8"/>
            </svg>
            {{ contract.contractNumber ?? 'En attente d\'émission' }}
          </p>
        </div>
        <div class="cd-hero-right">
          <span class="cd-status" :class="`cd-status--${contract.status.toLowerCase()}`">
            {{ STATUS_LABELS[contract.status] ?? contract.status }}
          </span>
        </div>
      </div>

      <!-- ── Infos générales ────────────────────────────────────────────── -->
      <div class="cd-info-grid">
        <div class="cd-info-card" v-if="contract.paidAt">
          <span class="cd-info-label">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="14" height="14">
              <rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
            </svg>
            Date de paiement
          </span>
          <span class="cd-info-value">{{ fmtDate(contract.paidAt) }}</span>
        </div>
        <div class="cd-info-card" v-if="contract.startDate">
          <span class="cd-info-label">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="14" height="14">
              <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
            </svg>
            Début de couverture
          </span>
          <span class="cd-info-value">{{ fmtDate(contract.startDate) }}</span>
        </div>
        <div class="cd-info-card" v-if="contract.endDate">
          <span class="cd-info-label">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="14" height="14">
              <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
            </svg>
            Fin de couverture
          </span>
          <span class="cd-info-value">{{ fmtDate(contract.endDate) }}</span>
        </div>
        <div class="cd-info-card">
          <span class="cd-info-label">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="14" height="14">
              <line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>
            </svg>
            Prime payée
          </span>
          <span class="cd-info-value cd-info-value--primary">{{ fmtCFA(contract.premiumPaid) }}</span>
        </div>
      </div>

      <!-- ══ ÉCHÉANCIER DE PAIEMENT ══════════════════════════════════════ -->
      <div v-if="contract.paymentMode === 'installment' && contract.installments.length" class="cd-schedule">

        <!-- Titre -->
        <div class="cd-section-title">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="18" height="18">
            <rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
          </svg>
          Échéancier de paiement
        </div>

        <!-- Résumé 4 tuiles -->
        <div class="cd-sched-summary">
          <div class="cd-sched-tile">
            <span class="cd-sched-tile-label">MODE</span>
            <span class="cd-sched-tile-value">{{ contract.installmentCount }}× mensualités</span>
          </div>
          <div class="cd-sched-tile">
            <span class="cd-sched-tile-label">PRIME TOTALE</span>
            <span class="cd-sched-tile-value">{{ fmtCFA(contract.effectivePremium || contract.premiumPaid) }}</span>
          </div>
          <div class="cd-sched-tile">
            <span class="cd-sched-tile-label">VERSEMENT INITIAL</span>
            <span class="cd-sched-tile-value">
              {{ fmtCFA(contract.upfrontAmount) }}
              <em v-if="contract.upfrontPercent">({{ contract.upfrontPercent }}%)</em>
            </span>
          </div>
          <div class="cd-sched-tile">
            <span class="cd-sched-tile-label">MENSUALITÉ</span>
            <span class="cd-sched-tile-value">{{ fmtCFA(contract.monthlyInstallment) }}</span>
          </div>
        </div>

        <!-- Barre de progression -->
        <div class="cd-progress-wrap">
          <div class="cd-progress-bar">
            <div class="cd-progress-fill" :style="{ width: progressPct + '%' }" />
          </div>
          <span class="cd-progress-label">
            {{ paidCount }} / {{ contract.installments.length }} versement{{ paidCount > 1 ? 's' : '' }} effectué{{ paidCount > 1 ? 's' : '' }}
          </span>
        </div>

        <!-- Tableau -->
        <div class="cd-table-wrap">
          <table class="cd-table">
            <thead>
              <tr>
                <th>VERSEMENT</th>
                <th>ÉCHÉANCE</th>
                <th class="text-right">MONTANT</th>
                <th class="text-center">STATUT</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="inst in contract.installments"
                :key="inst.id"
                :class="{ 'row--paid': inst.status === 'PAID', 'row--overdue': inst.status === 'OVERDUE' }"
              >
                <td class="td-label">
                  {{ inst.monthNumber === 0 ? 'Versement initial' : `Mensualité ${inst.monthNumber}` }}
                </td>
                <td class="td-date">{{ fmtDate(inst.dueDate) }}</td>
                <td class="td-amount text-right">{{ fmtCFA(inst.amount) }}</td>
                <td class="text-center">
                  <span class="inst-badge" :class="`inst-badge--${inst.status.toLowerCase()}`">
                    <svg v-if="inst.status === 'PAID'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" width="11" height="11"><polyline points="20 6 9 17 4 12"/></svg>
                    <svg v-else-if="inst.status === 'OVERDUE'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" width="11" height="11"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                    <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="11" height="11"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                    {{ INST_STATUS[inst.status] ?? inst.status }}
                  </span>
                </td>
              </tr>
            </tbody>
            <!-- Pied de tableau : total -->
            <tfoot>
              <tr>
                <td colspan="2" class="tf-label">Total</td>
                <td class="tf-amount text-right">{{ fmtCFA(totalScheduled) }}</td>
                <td></td>
              </tr>
            </tfoot>
          </table>
        </div>

        <!-- Note -->
        <p class="cd-sched-note">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="13" height="13">
            <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
          </svg>
          Les prélèvements sont effectués automatiquement le 5 de chaque mois via Wave.
        </p>
      </div>

      <!-- ── Paiement unique (si non échelonné) ─────────────────────────── -->
      <div v-else-if="contract.paymentMode === 'once'" class="cd-once-pay">
        <div class="cd-section-title">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="18" height="18">
            <line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>
          </svg>
          Paiement unique
        </div>
        <div class="cd-once-card">
          <div class="cd-once-row">
            <span>Prime annuelle payée</span>
            <strong>{{ fmtCFA(contract.premiumPaid) }}</strong>
          </div>
          <div class="cd-once-row" v-if="contract.paidAt">
            <span>Payé le</span>
            <strong>{{ fmtDate(contract.paidAt) }}</strong>
          </div>
          <div class="cd-once-badge">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" width="14" height="14"><polyline points="20 6 9 17 4 12"/></svg>
            Paiement complété
          </div>
        </div>
      </div>

    </template>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { clientService, type ContractInstallments } from '@/services/client.service';

const route    = useRoute();
const loading  = ref(true);
const error    = ref('');
const contract = ref<ContractInstallments | null>(null);

const STATUS_LABELS: Record<string, string> = {
  ACTIVE:          'Actif',
  DRAFT:           'Brouillon',
  PENDING_PAYMENT: 'En attente de paiement',
  NOT_ELIGIBLE:    'Non éligible',
  SUSPENDED:       'Suspendu',
  EXPIRED:         'Expiré',
  CANCELLED:       'Résilié',
};

const INST_STATUS: Record<string, string> = {
  PAID:    'Payé',
  PENDING: 'À venir',
  OVERDUE: 'En retard',
};

// ── Computed ──────────────────────────────────────────────────────────────────

const paidCount = computed(() =>
  contract.value?.installments.filter(i => i.status === 'PAID').length ?? 0
);

const progressPct = computed(() => {
  const total = contract.value?.installments.length ?? 0;
  return total > 0 ? Math.round((paidCount.value / total) * 100) : 0;
});

const totalScheduled = computed(() =>
  contract.value?.installments.reduce((s, i) => s + i.amount, 0) ?? 0
);

// ── Chargement ────────────────────────────────────────────────────────────────

onMounted(async () => {
  const id = route.params.id as string;
  loading.value = true;
  try {
    const res = await clientService.getContractInstallments(id);
    contract.value = res.data;
  } catch {
    error.value = 'Impossible de charger le contrat. Veuillez réessayer.';
  } finally {
    loading.value = false;
  }
});

// ── Helpers ───────────────────────────────────────────────────────────────────

function fmtCFA(amount: number | null | undefined): string {
  if (amount == null) return '—';
  return new Intl.NumberFormat('fr-FR').format(amount) + ' FCFA';
}

function fmtDate(d: string | null | undefined): string {
  if (!d) return '—';
  return new Intl.DateTimeFormat('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' }).format(new Date(d));
}
</script>

<style scoped>
.cd-page {
  display: flex;
  flex-direction: column;
  gap: var(--space-5, 1.25rem);
}

/* ── Retour ───────────────────────────────────────────────────────────────── */
.cd-back {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2, 0.5rem);
  font-size: var(--text-sm, 0.875rem);
  color: var(--color-text-secondary, #6b7280);
  text-decoration: none;
  width: fit-content;
  transition: color 0.15s;
}
.cd-back:hover { color: var(--color-primary, #004B9C); }

/* ── Loader / erreur ──────────────────────────────────────────────────────── */
.cd-loader, .cd-error {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-3, 0.75rem);
  padding: var(--space-16, 4rem) var(--space-4, 1rem);
  background: var(--color-surface, #fff);
  border: 1px solid var(--color-border, #e5e7eb);
  border-radius: var(--radius-2xl, 16px);
  color: var(--color-text-secondary, #6b7280);
  text-align: center;
}
.cd-spinner {
  width: 28px; height: 28px;
  border: 3px solid rgba(0,0,0,0.08);
  border-top-color: var(--color-primary, #004B9C);
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}
@keyframes spin { to { transform: rotate(360deg); } }

/* ── Hero ─────────────────────────────────────────────────────────────────── */
.cd-hero {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-4, 1rem);
  background: var(--color-surface, #fff);
  border: 1px solid var(--color-border, #e5e7eb);
  border-left: 5px solid var(--accent, #004B9C);
  border-radius: var(--radius-2xl, 16px);
  padding: var(--space-6, 1.5rem);
  flex-wrap: wrap;
}
.cd-hero-left { display: flex; flex-direction: column; gap: var(--space-2, 0.5rem); }
.cd-product-badge {
  display: inline-block;
  padding: 3px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
  width: fit-content;
}
.cd-hero-title {
  margin: 0;
  font-size: clamp(1.2rem, 2vw, 1.5rem);
  font-weight: 700;
  color: var(--color-text, #111827);
}
.cd-hero-ref {
  display: flex;
  align-items: center;
  gap: 5px;
  margin: 0;
  font-size: 13px;
  color: var(--color-text-secondary, #6b7280);
}

/* ── Statut ───────────────────────────────────────────────────────────────── */
.cd-status {
  display: inline-flex;
  padding: 5px 14px;
  border-radius: 20px;
  font-size: 13px;
  font-weight: 600;
}
.cd-status--active          { background: #d1fae5; color: #065f46; }
.cd-status--draft           { background: #f3f4f6; color: #6b7280; }
.cd-status--pending_payment { background: #fef3c7; color: #92400e; }
.cd-status--not_eligible    { background: #fee2e2; color: #991b1b; }
.cd-status--suspended       { background: #fef3c7; color: #92400e; }
.cd-status--expired         { background: #e5e7eb; color: #374151; }
.cd-status--cancelled       { background: #fee2e2; color: #991b1b; }

/* ── Grille infos ─────────────────────────────────────────────────────────── */
.cd-info-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: var(--space-3, 0.75rem);
}
.cd-info-card {
  background: var(--color-surface, #fff);
  border: 1px solid var(--color-border, #e5e7eb);
  border-radius: var(--radius-xl, 12px);
  padding: var(--space-4, 1rem);
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.cd-info-label {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--color-text-secondary, #9ca3af);
}
.cd-info-value {
  font-size: 16px;
  font-weight: 700;
  color: var(--color-text, #111827);
}
.cd-info-value--primary { color: var(--color-primary, #004B9C); }

/* ── Section title ────────────────────────────────────────────────────────── */
.cd-section-title {
  display: flex;
  align-items: center;
  gap: var(--space-2, 0.5rem);
  font-size: 16px;
  font-weight: 700;
  color: var(--color-text, #111827);
  margin-bottom: var(--space-4, 1rem);
}
.cd-section-title svg { color: var(--color-primary, #004B9C); }

/* ══ ÉCHÉANCIER ══════════════════════════════════════════════════════════════ */
.cd-schedule {
  background: var(--color-surface, #fff);
  border: 1px solid var(--color-border, #e5e7eb);
  border-radius: var(--radius-2xl, 16px);
  padding: var(--space-6, 1.5rem);
}

/* 4 tuiles résumé */
.cd-sched-summary {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
  gap: var(--space-3, 0.75rem);
  margin-bottom: var(--space-5, 1.25rem);
}
.cd-sched-tile {
  background: var(--color-bg, #f9fafb);
  border: 1px solid var(--color-border, #e5e7eb);
  border-radius: var(--radius-lg, 10px);
  padding: var(--space-3, 0.75rem) var(--space-4, 1rem);
  display: flex;
  flex-direction: column;
  gap: 5px;
}
.cd-sched-tile-label {
  font-size: 10px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--color-text-secondary, #9ca3af);
}
.cd-sched-tile-value {
  font-size: 15px;
  font-weight: 700;
  color: var(--color-text, #111827);
}
.cd-sched-tile-value em {
  font-style: normal;
  font-size: 12px;
  font-weight: 500;
  color: var(--color-text-secondary, #6b7280);
  margin-left: 3px;
}

/* Barre de progression */
.cd-progress-wrap {
  display: flex;
  align-items: center;
  gap: var(--space-3, 0.75rem);
  margin-bottom: var(--space-4, 1rem);
}
.cd-progress-bar {
  flex: 1;
  height: 8px;
  background: var(--color-border, #e5e7eb);
  border-radius: 4px;
  overflow: hidden;
}
.cd-progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #004B9C, #51AEE2);
  border-radius: 4px;
  transition: width 0.5s ease;
}
.cd-progress-label {
  font-size: 12px;
  color: var(--color-text-secondary, #6b7280);
  white-space: nowrap;
  flex-shrink: 0;
}

/* Tableau */
.cd-table-wrap {
  overflow-x: auto;
  border-radius: var(--radius-lg, 10px);
  border: 1px solid var(--color-border, #e5e7eb);
}
.cd-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 14px;
}
.cd-table thead th {
  background: #f8fafc;
  color: var(--color-text-secondary, #6b7280);
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  padding: 12px 16px;
  text-align: left;
  border-bottom: 1px solid var(--color-border, #e5e7eb);
}
.cd-table tbody tr {
  border-bottom: 1px solid var(--color-border, #f3f4f6);
  transition: background 0.12s;
}
.cd-table tbody tr:hover { background: #f8fafc; }
.cd-table tbody tr:last-child { border-bottom: none; }
.cd-table td {
  padding: 14px 16px;
  color: var(--color-text, #374151);
  vertical-align: middle;
}

.td-label { font-weight: 500; color: var(--color-primary, #004B9C); }
.td-date  { color: var(--color-text-secondary, #6b7280); }
.td-amount { font-weight: 700; color: var(--color-text, #111827); }

.text-right  { text-align: right; }
.text-center { text-align: center; }

/* Ligne payée */
.row--paid { background: #f0fdf4; }
.row--paid:hover { background: #dcfce7 !important; }
.row--overdue { background: #fff7ed; }

/* Badge statut */
.inst-badge {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 10px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
  white-space: nowrap;
}
.inst-badge--paid    { background: #d1fae5; color: #065f46; }
.inst-badge--pending { background: #fef3c7; color: #92400e; }
.inst-badge--overdue { background: #fee2e2; color: #991b1b; }

/* Pied de tableau */
.cd-table tfoot td {
  padding: 12px 16px;
  border-top: 2px solid var(--color-border, #e5e7eb);
  background: #f8fafc;
}
.tf-label  { font-weight: 700; color: var(--color-text, #374151); }
.tf-amount { font-weight: 700; font-size: 15px; color: var(--color-primary, #004B9C); }

/* Note */
.cd-sched-note {
  display: flex;
  align-items: center;
  gap: 5px;
  margin: var(--space-4, 1rem) 0 0;
  font-size: 12px;
  color: var(--color-text-secondary, #9ca3af);
}

/* ── Paiement unique ──────────────────────────────────────────────────────── */
.cd-once-pay {
  background: var(--color-surface, #fff);
  border: 1px solid var(--color-border, #e5e7eb);
  border-radius: var(--radius-2xl, 16px);
  padding: var(--space-6, 1.5rem);
}
.cd-once-card {
  background: var(--color-bg, #f9fafb);
  border: 1px solid var(--color-border, #e5e7eb);
  border-radius: var(--radius-lg, 10px);
  padding: var(--space-4, 1rem) var(--space-5, 1.25rem);
  display: flex;
  flex-direction: column;
  gap: var(--space-3, 0.75rem);
}
.cd-once-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 14px;
  color: var(--color-text-secondary, #6b7280);
}
.cd-once-row strong { font-size: 15px; color: var(--color-text, #111827); }
.cd-once-badge {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 5px 12px;
  background: #d1fae5;
  color: #065f46;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
  width: fit-content;
}

/* ── Responsive ───────────────────────────────────────────────────────────── */
@media (max-width: 600px) {
  .cd-hero { flex-direction: column; }
  .cd-sched-summary { grid-template-columns: 1fr 1fr; }
  .cd-progress-wrap { flex-direction: column; align-items: flex-start; }
}
</style>
