<template>
  <div class="page">

    <!-- ── KPI Tiles ─────────────────────────────────────────────────────── -->
    <div class="kpi-row">
      <!-- Total versé -->
      <div class="kpi-tile kpi-tile--blue">
        <div class="kpi-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="20" height="20">
            <line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>
          </svg>
        </div>
        <div class="kpi-body">
          <span class="kpi-val">
            <template v-if="summaryLoading"><span class="kpi-skel" style="width:90px"></span></template>
            <template v-else>{{ fmtCFA(summary.totalPaid) }}</template>
          </span>
          <span class="kpi-lbl">Total versé</span>
        </div>
      </div>

      <!-- Primes initiales -->
      <div class="kpi-tile kpi-tile--purple">
        <div class="kpi-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="20" height="20">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
            <polyline points="14 2 14 8 20 8"/>
          </svg>
        </div>
        <div class="kpi-body">
          <span class="kpi-val">
            <template v-if="summaryLoading"><span class="kpi-skel" style="width:80px"></span></template>
            <template v-else>{{ fmtCFA(summary.totalPremiums) }}</template>
          </span>
          <span class="kpi-lbl">Primes · {{ summary.subscriptionCount }} contrats</span>
        </div>
      </div>

      <!-- Mensualités -->
      <div class="kpi-tile kpi-tile--teal">
        <div class="kpi-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="20" height="20">
            <rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/>
            <line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
          </svg>
        </div>
        <div class="kpi-body">
          <span class="kpi-val">
            <template v-if="summaryLoading"><span class="kpi-skel" style="width:70px"></span></template>
            <template v-else>{{ fmtCFA(summary.totalInstallments) }}</template>
          </span>
          <span class="kpi-lbl">Mensualités · {{ summary.installmentCount }} versements</span>
        </div>
      </div>

      <!-- Nb transactions -->
      <div class="kpi-tile kpi-tile--green">
        <div class="kpi-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="20" height="20">
            <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
          </svg>
        </div>
        <div class="kpi-body">
          <span class="kpi-val">
            <template v-if="summaryLoading"><span class="kpi-skel" style="width:40px"></span></template>
            <template v-else>{{ summary.transactionCount }}</template>
          </span>
          <span class="kpi-lbl">Transactions effectuées</span>
        </div>
      </div>
    </div>

    <!-- ── Onglets + recherche ────────────────────────────────────────────── -->
    <div class="toolbar">
      <div class="tabs">
        <button
          v-for="tab in TABS" :key="tab.value"
          :class="['tab', { 'tab--active': activeTab === tab.value }]"
          @click="switchTab(tab.value)"
          type="button"
        >
          {{ tab.label }}
          <span v-if="!summaryLoading && tab.count !== undefined" class="tab-count">{{ tab.count }}</span>
        </button>
      </div>
    </div>

    <!-- ── Erreur ──────────────────────────────────────────────────────────── -->
    <div v-if="error" class="error-banner">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16">
        <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/>
        <line x1="12" y1="16" x2="12.01" y2="16"/>
      </svg>
      {{ error }}
    </div>

    <!-- ── Skeleton ────────────────────────────────────────────────────────── -->
    <div v-if="loading" class="payments-list">
      <div v-for="i in 5" :key="i" class="pcard pcard--skel">
        <div class="pcard-accent"></div>
        <div class="pcard-body">
          <div class="skel-row">
            <div class="skel-block" style="width:110px;height:20px;border-radius:20px"></div>
            <div class="skel-block" style="width:80px;height:18px;border-radius:6px"></div>
          </div>
          <div class="skel-row" style="margin-top:8px">
            <div class="skel-block" style="width:160px;height:14px"></div>
            <div class="skel-block" style="width:100px;height:14px"></div>
          </div>
        </div>
      </div>
    </div>

    <!-- ── Liste paiements ────────────────────────────────────────────────── -->
    <div v-else-if="payments.length > 0" class="payments-list">
      <div
        v-for="payment in payments"
        :key="`${payment.type}-${payment.id}`"
        class="pcard"
        :style="{ '--acc': payment.product?.accentColor || '#004B9C' }"
      >
        <!-- Bande colorée gauche -->
        <div class="pcard-accent"></div>

        <div class="pcard-body">
          <div class="pcard-top">
            <!-- Infos gauche -->
            <div class="pcard-left">
              <!-- Type badge -->
              <div class="pcard-badges">
                <span
                  class="type-badge"
                  :class="payment.type === 'installment' ? 'type-badge--inst' : 'type-badge--sub'"
                >
                  <svg v-if="payment.type === 'installment'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" width="10" height="10">
                    <rect x="3" y="4" width="18" height="18" rx="2"/><line x1="3" y1="10" x2="21" y2="10"/>
                  </svg>
                  <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" width="10" height="10">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                    <polyline points="14 2 14 8 20 8"/>
                  </svg>
                  {{ payment.type === 'installment' ? 'Mensualité' : 'Prime' }}
                </span>
                <span
                  class="product-badge"
                  :style="{ background: (payment.product?.accentColor || '#004B9C') + '20', color: payment.product?.accentColor || '#004B9C' }"
                >
                  {{ payment.product?.name }}
                </span>
              </div>

              <!-- Label + formule -->
              <p class="pcard-label">{{ payment.label }} · <span class="pcard-formula">{{ payment.formula?.name }}</span></p>

              <!-- Contrat -->
              <p class="pcard-contract" v-if="payment.contractNumber">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="12" height="12">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                  <polyline points="14 2 14 8 20 8"/>
                </svg>
                {{ payment.contractNumber }}
              </p>
            </div>

            <!-- Montant + date droite -->
            <div class="pcard-right">
              <span class="pcard-amount">{{ fmtCFA(payment.amount) }}</span>
              <span class="pcard-date">{{ fmtDate(payment.paidAt) }}</span>
            </div>
          </div>

          <!-- Ligne meta (Wave ref + statut) -->
          <div class="pcard-meta">
            <span class="meta-chip">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="11" height="11">
                <rect x="3" y="4" width="18" height="18" rx="2"/><line x1="3" y1="10" x2="21" y2="10"/>
              </svg>
              {{ fmtDate(payment.paidAt) }}
            </span>
            <span v-if="payment.waveTransactionId" class="meta-chip meta-chip--wave">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="11" height="11">
                <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
              </svg>
              Wave · {{ payment.waveTransactionId }}
            </span>
            <span v-else class="meta-chip">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="11" height="11">
                <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
              </svg>
              Paiement test
            </span>
            <span :class="['wave-status', waveStatusCls(payment.waveStatus)]">
              {{ waveStatusLbl(payment.waveStatus) }}
            </span>
          </div>
        </div>

        <!-- Icône checkmark -->
        <div class="pcard-check">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" width="14" height="14">
            <polyline points="20 6 9 17 4 12"/>
          </svg>
        </div>
      </div>
    </div>

    <!-- ── Vide ────────────────────────────────────────────────────────────── -->
    <div v-else class="empty-state">
      <div class="empty-icon">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" width="40" height="40">
          <rect x="1" y="4" width="22" height="16" rx="2"/><line x1="1" y1="10" x2="23" y2="10"/>
        </svg>
      </div>
      <p class="empty-title">
        {{ activeTab === 'installment' ? 'Aucune mensualité payée' :
           activeTab === 'subscription' ? 'Aucune prime enregistrée' :
           'Aucun paiement enregistré' }}
      </p>
      <p class="empty-sub">Vos transactions apparaîtront ici après souscription.</p>
    </div>

    <!-- ── Pagination ─────────────────────────────────────────────────────── -->
    <div v-if="meta.totalPages > 1" class="pagination">
      <button class="pag-btn" :disabled="meta.page <= 1" @click="goToPage(meta.page - 1)" type="button">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" width="16" height="16">
          <polyline points="15 18 9 12 15 6"/>
        </svg>
      </button>
      <button
        v-for="p in pageNumbers" :key="p"
        :class="['pag-btn', { 'pag-btn--active': p === meta.page }]"
        @click="goToPage(p)" type="button"
      >{{ p }}</button>
      <button class="pag-btn" :disabled="meta.page >= meta.totalPages" @click="goToPage(meta.page + 1)" type="button">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" width="16" height="16">
          <polyline points="9 18 15 12 9 6"/>
        </svg>
      </button>
    </div>

  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { clientService, type ClientPayment, type PaymentSummary } from '@/services/client.service';

// ── Types ─────────────────────────────────────────────────────────────────────
type TabType = 'all' | 'subscription' | 'installment';

// ── State ─────────────────────────────────────────────────────────────────────
const payments      = ref<ClientPayment[]>([]);
const summary       = ref<PaymentSummary>({
  totalPaid: 0, totalPremiums: 0, totalInstallments: 0,
  transactionCount: 0, subscriptionCount: 0, installmentCount: 0,
});
const meta          = ref({ total: 0, page: 1, limit: 10, totalPages: 1 });
const loading       = ref(true);
const summaryLoading = ref(true);
const error         = ref('');
const activeTab     = ref<TabType>('all');

// ── Onglets ───────────────────────────────────────────────────────────────────
const TABS = computed(() => [
  { value: 'all',          label: 'Tous',        count: summary.value.transactionCount },
  { value: 'subscription', label: 'Primes',      count: summary.value.subscriptionCount },
  { value: 'installment',  label: 'Mensualités', count: summary.value.installmentCount },
]);

// ── Pagination ────────────────────────────────────────────────────────────────
const pageNumbers = computed(() => {
  const pages: number[] = [];
  const start = Math.max(1, meta.value.page - 2);
  const end   = Math.min(meta.value.totalPages, start + 4);
  for (let i = start; i <= end; i++) pages.push(i);
  return pages;
});

// ── Chargement ────────────────────────────────────────────────────────────────
async function load(page = 1, type: TabType = activeTab.value) {
  loading.value = true;
  error.value   = '';
  try {
    const res      = await clientService.getPayments({ page, limit: 10, type });
    payments.value = res.data;
    meta.value     = res.meta;
    if (page === 1 || summaryLoading.value) {
      // Toujours charger le summary depuis "all"
      if (type !== 'all') {
        const summaryRes = await clientService.getPayments({ page: 1, limit: 1, type: 'all' });
        summary.value = summaryRes.summary;
      } else {
        summary.value = res.summary;
      }
      summaryLoading.value = false;
    }
  } catch {
    error.value = 'Impossible de charger vos paiements. Veuillez réessayer.';
  } finally {
    loading.value = false;
  }
}

function switchTab(tab: TabType) {
  activeTab.value = tab;
  load(1, tab);
}

function goToPage(page: number) {
  load(page, activeTab.value);
}

onMounted(() => load());

// ── Helpers ───────────────────────────────────────────────────────────────────
function fmtCFA(n: number | null | undefined): string {
  if (n == null) return '—';
  return new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 }).format(n) + ' FCFA';
}

function fmtDate(d: string | null): string {
  if (!d) return '—';
  return new Intl.DateTimeFormat('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date(d));
}

function waveStatusLbl(s: string | null): string {
  const map: Record<string, string> = {
    SUCCESS: 'Confirmé', FAILED: 'Échoué', PENDING: 'En attente', CANCELLED: 'Annulé',
  };
  return s ? (map[s] ?? s) : 'Test';
}

function waveStatusCls(s: string | null): string {
  const map: Record<string, string> = {
    SUCCESS: 'ws--success', FAILED: 'ws--failed', PENDING: 'ws--pending', CANCELLED: 'ws--cancelled',
  };
  return s ? (map[s] ?? 'ws--default') : 'ws--test';
}
</script>

<style scoped>
.page { display: flex; flex-direction: column; gap: var(--space-5); }

/* ── KPI tiles ────────────────────────────────────────────────────────── */
.kpi-row {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: var(--space-4);
}

.kpi-tile {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-2xl);
  padding: var(--space-5);
  display: flex;
  align-items: center;
  gap: var(--space-4);
  box-shadow: var(--shadow-sm);
  transition: transform .15s, box-shadow .15s;
}
.kpi-tile:hover { transform: translateY(-2px); box-shadow: var(--shadow-md); }

.kpi-icon {
  width: 44px; height: 44px;
  border-radius: var(--radius-xl);
  display: flex; align-items: center; justify-content: center;
  flex-shrink: 0;
}
.kpi-tile--blue   .kpi-icon { background: rgba(0,75,156,.1);   color: #004B9C; }
.kpi-tile--purple .kpi-icon { background: rgba(139,92,246,.1); color: #7C3AED; }
.kpi-tile--teal   .kpi-icon { background: rgba(20,184,166,.1); color: #0F766E; }
.kpi-tile--green  .kpi-icon { background: rgba(16,185,129,.1); color: #059669; }

.kpi-body { display: flex; flex-direction: column; gap: 2px; min-width: 0; }

.kpi-val {
  font-size: var(--text-xl);
  font-weight: var(--font-bold);
  color: var(--color-text);
  white-space: nowrap;
}
.kpi-lbl {
  font-size: var(--text-xs);
  color: var(--color-text-secondary);
  white-space: nowrap;
}

.kpi-skel {
  display: inline-block;
  height: 24px;
  border-radius: 6px;
  background: linear-gradient(90deg, var(--color-border) 25%, var(--color-bg) 50%, var(--color-border) 75%);
  background-size: 200% 100%;
  animation: shimmer 1.4s infinite;
}

/* ── Toolbar ──────────────────────────────────────────────────────────── */
.toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
  flex-wrap: wrap;
}

.tabs {
  display: flex;
  gap: 4px;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-2xl);
  padding: 4px;
}

.tab {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 18px;
  border: none;
  border-radius: var(--radius-xl);
  font-size: var(--text-sm);
  font-weight: var(--font-medium);
  color: var(--color-text-secondary);
  background: transparent;
  cursor: pointer;
  transition: all .15s;
}
.tab:hover { background: var(--color-bg); color: var(--color-text); }
.tab--active { background: var(--color-primary); color: white; font-weight: var(--font-semibold); }

.tab-count {
  font-size: 11px;
  font-weight: var(--font-bold);
  padding: 1px 6px;
  border-radius: var(--radius-full);
  background: rgba(255,255,255,.25);
}
.tab:not(.tab--active) .tab-count {
  background: var(--color-primary-light);
  color: var(--color-primary);
}

/* ── Liste paiements ──────────────────────────────────────────────────── */
.payments-list { display: flex; flex-direction: column; gap: 10px; }

.pcard {
  display: flex;
  align-items: stretch;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-2xl);
  overflow: hidden;
  transition: box-shadow .15s, transform .15s;
}
.pcard:hover { box-shadow: var(--shadow-md); transform: translateY(-1px); }

.pcard--skel { cursor: default; pointer-events: none; min-height: 90px; }
.pcard--skel:hover { box-shadow: none; transform: none; }

.pcard-accent { width: 5px; flex-shrink: 0; background: var(--acc, #004B9C); }

.pcard-body {
  flex: 1;
  padding: 16px 20px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
}

.pcard-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
}

.pcard-left { display: flex; flex-direction: column; gap: 5px; min-width: 0; }

.pcard-badges { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }

.type-badge {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 11px;
  font-weight: 700;
  padding: 3px 9px;
  border-radius: 20px;
}
.type-badge--sub  { background: rgba(0,75,156,.1);   color: #004B9C; }
.type-badge--inst { background: rgba(20,184,166,.12); color: #0F766E; }

.product-badge {
  font-size: 11px;
  font-weight: 600;
  padding: 3px 9px;
  border-radius: 20px;
}

.pcard-label {
  font-size: 14px;
  font-weight: 700;
  color: var(--color-text);
  margin: 0;
}
.pcard-formula {
  font-size: 12px;
  font-weight: 400;
  color: var(--color-text-secondary);
}

.pcard-contract {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: var(--color-text-secondary);
  font-family: ui-monospace, monospace;
  margin: 0;
}

.pcard-right {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 3px;
  flex-shrink: 0;
}

.pcard-amount {
  font-size: 20px;
  font-weight: 800;
  color: var(--color-primary, #004B9C);
  white-space: nowrap;
}

.pcard-date {
  font-size: 11px;
  color: var(--color-text-secondary);
}

.pcard-meta {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.meta-chip {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 11px;
  color: var(--color-text-secondary);
  background: var(--color-bg);
  padding: 3px 8px;
  border-radius: 20px;
  border: 1px solid var(--color-border);
}
.meta-chip--wave { background: #e0f2fe; color: #0284c7; border-color: #bae6fd; }

/* Statut Wave */
.wave-status {
  font-size: 11px;
  font-weight: 700;
  padding: 3px 9px;
  border-radius: 20px;
}
.ws--success  { background: #d1fae5; color: #065f46; }
.ws--failed   { background: #fee2e2; color: #991b1b; }
.ws--pending  { background: #fef3c7; color: #92400e; }
.ws--cancelled{ background: #f3f4f6; color: #6b7280; }
.ws--test     { background: #ede9fe; color: #5b21b6; }
.ws--default  { background: #f3f4f6; color: #6b7280; }

/* Check icon vert -->
.pcard-check {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 16px;
  flex-shrink: 0;
  color: #10B981;
  background: rgba(16,185,129,.06);
  border-left: 1px solid rgba(16,185,129,.15);
}

/* ── Skeleton ─────────────────────────────────────────────────────────── */
.skel-row { display: flex; align-items: center; justify-content: space-between; }

.skel-block {
  background: linear-gradient(90deg, var(--color-border) 25%, var(--color-bg) 50%, var(--color-border) 75%);
  background-size: 200% 100%;
  animation: shimmer 1.4s infinite;
  border-radius: 6px;
}

/* ── Vide ─────────────────────────────────────────────────────────────── */
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-16) var(--space-4);
  background: var(--color-surface);
  border: 1px dashed var(--color-border);
  border-radius: var(--radius-2xl);
}

.empty-icon {
  width: 64px; height: 64px;
  border-radius: 50%;
  background: var(--color-bg);
  display: flex; align-items: center; justify-content: center;
  color: var(--color-text-secondary);
}

.empty-title { font-size: var(--text-base); font-weight: var(--font-semibold); color: var(--color-text); margin: 0; }
.empty-sub   { font-size: var(--text-sm); color: var(--color-text-secondary); margin: 0; }

/* ── Erreur ───────────────────────────────────────────────────────────── */
.error-banner {
  display: flex; align-items: center; gap: var(--space-2);
  padding: var(--space-4); border-radius: var(--radius-xl);
  background: rgba(239,68,68,.08); border: 1px solid rgba(239,68,68,.25);
  color: #DC2626; font-size: var(--text-sm);
}

/* ── Pagination ───────────────────────────────────────────────────────── */
.pagination { display: flex; align-items: center; justify-content: center; gap: 4px; }

.pag-btn {
  min-width: 36px; height: 36px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  background: var(--color-surface);
  color: var(--color-text);
  font-size: var(--text-sm); font-weight: var(--font-medium);
  cursor: pointer;
  display: flex; align-items: center; justify-content: center;
  transition: all .15s;
}
.pag-btn:hover:not(:disabled) { background: var(--color-bg); border-color: var(--color-primary); color: var(--color-primary); }
.pag-btn--active { background: var(--color-primary); border-color: var(--color-primary); color: white; }
.pag-btn:disabled { opacity: .4; cursor: not-allowed; }

/* ── Responsive ───────────────────────────────────────────────────────── */
@media (max-width: 1100px) { .kpi-row { grid-template-columns: repeat(2, 1fr); } }
@media (max-width: 640px)  {
  .kpi-row  { grid-template-columns: 1fr; }
  .pcard-top { flex-direction: column; }
  .pcard-right { align-items: flex-start; }
  .tabs { flex-wrap: wrap; }
}

@keyframes shimmer {
  0%   { background-position:  200% 0; }
  100% { background-position: -200% 0; }
}
</style>
