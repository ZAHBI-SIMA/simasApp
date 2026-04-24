<template>
  <div class="finances-view">

    <!-- ════════════════════════════════════════════ HEADER -->
    <section class="page-header">
      <div class="header-content">
        <h1>Finances</h1>
        <p class="header-subtitle">Vue d'ensemble des primes, taxes et revenus générés</p>
      </div>
      <div class="header-actions">
        <div class="date-range">
          <span class="date-label">De</span>
          <input type="date" v-model="dateFrom" class="date-input" @change="loadAll" />
          <span class="date-sep">→</span>
          <span class="date-label">À</span>
          <input type="date" v-model="dateTo" class="date-input" @change="loadAll" />
        </div>
        <button class="btn-export" @click="exportExcel" :disabled="contracts.length === 0">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
            <polyline points="14 2 14 8 20 8"/>
            <line x1="12" y1="18" x2="12" y2="12"/>
            <polyline points="9 15 12 18 15 15"/>
          </svg>
          Exporter Excel
        </button>
      </div>
    </section>

    <!-- ════════════════════════════════════════════ KPI CARDS -->
    <section class="kpi-grid" aria-label="Indicateurs financiers">

      <div class="kpi-card kpi-card--primary">
        <div class="kpi-icon kpi-icon--blue" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>
          </svg>
        </div>
        <div class="kpi-body">
          <p class="kpi-label">Chiffre d'affaires</p>
          <p class="kpi-value" :class="{ 'kpi-value--loading': loadingStats }">
            {{ loadingStats ? '—' : formatCurrency(totalRevenue) }}
          </p>
          <p class="kpi-sub">{{ stats?.totalContracts ?? 0 }} contrat(s) payé(s)</p>
        </div>
        <div class="kpi-trend kpi-trend--up" v-if="!loadingStats">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" width="14" height="14">
            <polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/>
            <polyline points="16 7 22 7 22 13"/>
          </svg>
        </div>
      </div>

      <div class="kpi-card">
        <div class="kpi-icon kpi-icon--green" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M22 12h-4l-3 9L9 3l-3 9H2"/>
          </svg>
        </div>
        <div class="kpi-body">
          <p class="kpi-label">Primes nettes</p>
          <p class="kpi-value" :class="{ 'kpi-value--loading': loadingStats }">
            {{ loadingStats ? '—' : formatCurrency(stats?.netPremiums ?? 0) }}
          </p>
          <p class="kpi-sub">{{ NET_PREMIUM_PCT }}% du CA</p>
        </div>
        <div class="kpi-bar-indicator" :style="{ '--pct': NET_PREMIUM_PCT + '%' }"></div>
      </div>

      <div class="kpi-card">
        <div class="kpi-icon kpi-icon--orange" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/>
            <line x1="12" y1="16" x2="12.01" y2="16"/>
          </svg>
        </div>
        <div class="kpi-body">
          <p class="kpi-label">Accessoires</p>
          <p class="kpi-value" :class="{ 'kpi-value--loading': loadingStats }">
            {{ loadingStats ? '—' : formatCurrency(stats?.accessories ?? 0) }}
          </p>
          <p class="kpi-sub">{{ ACCESSORIES_PCT }}% du CA</p>
        </div>
        <div class="kpi-bar-indicator kpi-bar-indicator--orange" :style="{ '--pct': ACCESSORIES_PCT + '%' }"></div>
      </div>

      <div class="kpi-card">
        <div class="kpi-icon kpi-icon--red" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <rect x="2" y="3" width="20" height="14" rx="2" ry="2"/>
            <line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/>
          </svg>
        </div>
        <div class="kpi-body">
          <p class="kpi-label">Taxes & droits</p>
          <p class="kpi-value" :class="{ 'kpi-value--loading': loadingStats }">
            {{ loadingStats ? '—' : formatCurrency(stats?.taxes ?? 0) }}
          </p>
          <p class="kpi-sub">{{ TAXES_PCT }}% du CA</p>
        </div>
        <div class="kpi-bar-indicator kpi-bar-indicator--red" :style="{ '--pct': TAXES_PCT + '%' }"></div>
      </div>

    </section>

    <!-- ════════════════════════════════════════════ GRAPHIQUES -->
    <div class="charts-row">

      <!-- Évolution mensuelle -->
      <section class="chart-card" aria-labelledby="chart-monthly-title">
        <div class="chart-header">
          <div>
            <h2 id="chart-monthly-title" class="chart-title">Évolution mensuelle</h2>
            <p class="chart-subtitle">Primes nettes et taxes par période</p>
          </div>
          <div class="chart-legend">
            <span class="legend-dot legend-dot--blue"></span><span>Primes nettes</span>
            <span class="legend-dot legend-dot--red"></span><span>Taxes</span>
          </div>
        </div>

        <div v-if="loadingDashboard" class="chart-loading">
          <div class="loader-spin"></div>
        </div>
        <div v-else-if="monthlyData.length === 0" class="chart-empty">Aucune donnée disponible</div>
        <div v-else class="bar-chart" role="img" :aria-label="`Graphique évolution mensuelle sur ${monthlyData.length} périodes`">
          <div
            v-for="(m, i) in monthlyData"
            :key="i"
            class="bar-group"
            :title="`${m.label} — Primes: ${formatCurrency(m.premiums)}, Taxes: ${formatCurrency(m.taxes)}`"
          >
            <div class="bars">
              <div
                class="bar bar--blue"
                :style="{ height: barHeight(m.premiums, maxMonthly) }"
              ></div>
              <div
                class="bar bar--red"
                :style="{ height: barHeight(m.taxes, maxMonthly) }"
              ></div>
            </div>
            <span class="bar-label">{{ m.label }}</span>
          </div>
        </div>
      </section>

      <!-- Répartition du CA -->
      <section class="chart-card chart-card--breakdown" aria-labelledby="chart-breakdown-title">
        <div class="chart-header">
          <div>
            <h2 id="chart-breakdown-title" class="chart-title">Répartition du CA</h2>
            <p class="chart-subtitle">Structure de la prime</p>
          </div>
        </div>

        <div v-if="loadingStats" class="chart-loading">
          <div class="loader-spin"></div>
        </div>
        <div v-else class="breakdown-list">
          <div class="breakdown-item" v-for="item in breakdownItems" :key="item.label">
            <div class="breakdown-top">
              <div class="breakdown-dot" :style="{ background: item.color }"></div>
              <span class="breakdown-label">{{ item.label }}</span>
              <span class="breakdown-pct">{{ item.pct }}%</span>
            </div>
            <div class="breakdown-bar-bg">
              <div class="breakdown-bar-fill" :style="{ width: item.pct + '%', background: item.color }"></div>
            </div>
            <span class="breakdown-amount">{{ formatCurrency(item.amount) }}</span>
          </div>
        </div>

        <!-- Total -->
        <div class="breakdown-total" v-if="!loadingStats">
          <span class="breakdown-total-label">Total</span>
          <span class="breakdown-total-value">{{ formatCurrency(totalRevenue) }}</span>
        </div>
      </section>

    </div>

    <!-- ════════════════════════════════════════════ TABLE CONTRATS -->
    <section class="table-section" aria-labelledby="contracts-table-title">
      <div class="table-header">
        <div class="table-header-left">
          <h2 id="contracts-table-title" class="table-title">Détail des primes</h2>
          <span v-if="meta" class="table-count">{{ meta.total }} contrat(s)</span>
        </div>
        <div class="table-filters">
          <div class="search-wrapper">
            <svg class="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
            </svg>
            <input
              v-model="search"
              type="search"
              placeholder="N° contrat, nom…"
              class="search-input"
              @input="onSearch"
            />
          </div>
          <select v-model="filterProduct" class="filter-select" @change="loadContracts(1)">
            <option value="">Tous les produits</option>
            <option v-for="p in productList" :key="p.id" :value="p.id">{{ p.name }}</option>
          </select>
        </div>
      </div>

      <div class="table-container">
        <div v-if="loadingContracts" class="table-loading">
          <div class="loader-spin"></div>
          <span>Chargement…</span>
        </div>

        <table v-else-if="contracts.length > 0" class="data-table">
          <thead>
            <tr>
              <th>N° Contrat</th>
              <th>Souscripteur</th>
              <th>Produit</th>
              <th>Fréquence</th>
              <th>Prime totale</th>
              <th>Primes nettes</th>
              <th>Taxes</th>
              <th>Statut</th>
              <th>Début</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="c in contracts" :key="c.id">
              <td class="cell-mono">{{ c.contractNumber ?? '—' }}</td>
              <td>
                <p class="cell-name">{{ c.subscriberName }}</p>
                <p class="cell-sub">{{ c.subscriberPhone }}</p>
              </td>
              <td>
                <span class="product-dot" :style="{ background: c.product.accentColor }"></span>
                {{ c.product.name }}
              </td>
              <td>
                <span class="badge-freq">{{ frequencyLabel(c.premiumFrequency) }}</span>
              </td>
              <td class="cell-amount cell-amount--total">
                {{ c.premiumPaid ? formatCurrency(Number(c.premiumPaid)) : '—' }}
              </td>
              <td class="cell-amount">
                {{ c.premiumPaid ? formatCurrency(Math.round(Number(c.premiumPaid) * 0.84)) : '—' }}
              </td>
              <td class="cell-amount cell-amount--tax">
                {{ c.premiumPaid ? formatCurrency(Math.round(Number(c.premiumPaid) * 0.12)) : '—' }}
              </td>
              <td>
                <span class="status-badge" :class="`status-badge--${c.status.toLowerCase()}`">
                  {{ statusLabel(c.status) }}
                </span>
              </td>
              <td class="cell-date">{{ c.startDate ? formatDate(c.startDate) : '—' }}</td>
            </tr>
          </tbody>
        </table>

        <div v-else class="table-empty">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" width="48" height="48" aria-hidden="true">
            <line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>
          </svg>
          <p>Aucune transaction pour cette période</p>
        </div>
      </div>

      <!-- Pagination -->
      <div v-if="meta && meta.totalPages > 1" class="pagination">
        <button class="page-btn" :disabled="page === 1" @click="loadContracts(page - 1)">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16">
            <polyline points="15 18 9 12 15 6"/>
          </svg>
        </button>
        <button
          v-for="p in pagesToShow"
          :key="p"
          class="page-btn"
          :class="{ 'page-btn--active': p === page }"
          @click="loadContracts(p)"
        >{{ p }}</button>
        <button class="page-btn" :disabled="page === meta.totalPages" @click="loadContracts(page + 1)">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16">
            <polyline points="9 18 15 12 9 6"/>
          </svg>
        </button>
      </div>
    </section>

  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { adminService, type AdminStats, type DashboardData, type Subscription, type ProductSummary } from '@/services/admin.service';
import { useExportExcel } from '@/composables/useExportExcel';

// ── Constantes ──────────────────────────────────────────────────────────────
const NET_PREMIUM_PCT  = 84;
const ACCESSORIES_PCT  = 4;
const TAXES_PCT        = 12;

const FREQUENCY_LABELS: Record<string, string> = {
  MONTHLY: 'Mensuel',
  QUARTERLY: 'Trimestriel',
  SEMI_ANNUAL: 'Semestriel',
  ANNUAL: 'Annuel',
};

const STATUS_LABELS: Record<string, string> = {
  ACTIVE:          'Actif',
  EXPIRED:         'Expiré',
  CANCELLED:       'Annulé',
  SUSPENDED:       'Suspendu',
  PENDING_PAYMENT: 'En attente',
  DRAFT:           'Brouillon',
  NOT_ELIGIBLE:    'Non éligible',
};

// ── État ─────────────────────────────────────────────────────────────────────
const today   = new Date();
const dateFrom = ref(`${today.getFullYear()}-01-01`);
const dateTo   = ref(`${today.getFullYear()}-12-31`);

const loadingStats     = ref(false);
const loadingDashboard = ref(false);
const loadingContracts = ref(false);

const stats     = ref<AdminStats | null>(null);
const dashboard = ref<DashboardData | null>(null);
const contracts = ref<Subscription[]>([]);
const productList = ref<ProductSummary[]>([]);

const meta   = ref<{ total: number; page: number; limit: number; totalPages: number } | null>(null);
const page   = ref(1);
const search = ref('');
const filterProduct = ref('');

let searchTimeout: ReturnType<typeof setTimeout> | null = null;

const { exportData } = useExportExcel();

// ── Computed ─────────────────────────────────────────────────────────────────
const totalRevenue = computed(() => {
  if (!stats.value) return 0;
  return (stats.value.netPremiums + stats.value.accessories + stats.value.taxes);
});

const monthlyData = computed(() =>
  dashboard.value?.monthly ?? []
);

const maxMonthly = computed(() =>
  Math.max(...monthlyData.value.map(m => m.premiums), 1)
);

const breakdownItems = computed(() => [
  { label: 'Primes nettes',  amount: stats.value?.netPremiums  ?? 0, pct: NET_PREMIUM_PCT,  color: '#3B82F6' },
  { label: 'Accessoires',    amount: stats.value?.accessories  ?? 0, pct: ACCESSORIES_PCT,   color: '#F97316' },
  { label: 'Taxes & droits', amount: stats.value?.taxes        ?? 0, pct: TAXES_PCT,         color: '#EF4444' },
]);

const pagesToShow = computed(() => {
  if (!meta.value) return [];
  const total = meta.value.totalPages;
  const cur   = page.value;
  const pages: number[] = [];
  for (let i = Math.max(1, cur - 2); i <= Math.min(total, cur + 2); i++) {
    pages.push(i);
  }
  return pages;
});

// ── Helpers ──────────────────────────────────────────────────────────────────
const formatCurrency = (v: number) =>
  new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'XOF', maximumFractionDigits: 0 })
    .format(v);

const formatDate = (d: string) =>
  new Date(d).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });

const frequencyLabel = (f: string | null) => (f ? (FREQUENCY_LABELS[f] ?? f) : '—');
const statusLabel    = (s: string)         => STATUS_LABELS[s] ?? s;

const barHeight = (value: number, max: number) => {
  const pct = max > 0 ? Math.round((value / max) * 100) : 0;
  return `${Math.max(pct, 2)}%`;
};

// ── Chargements ──────────────────────────────────────────────────────────────
const loadStats = async () => {
  loadingStats.value = true;
  try {
    const res = await adminService.getStats({ dateFrom: dateFrom.value, dateTo: dateTo.value });
    stats.value = res.data;
    productList.value = res.data.productList;
  } finally {
    loadingStats.value = false;
  }
};

const loadDashboard = async () => {
  loadingDashboard.value = true;
  try {
    const res = await adminService.getDashboard({ dateFrom: dateFrom.value, dateTo: dateTo.value });
    dashboard.value = res.data;
  } finally {
    loadingDashboard.value = false;
  }
};

const loadContracts = async (p = 1) => {
  page.value = p;
  loadingContracts.value = true;
  try {
    const res = await adminService.listContracts({
      page: p,
      limit: 15,
      search: search.value || undefined,
      productId: filterProduct.value || undefined,
      dateFrom: dateFrom.value,
      dateTo: dateTo.value,
    });
    contracts.value = res.data;
    meta.value = res.meta;
  } finally {
    loadingContracts.value = false;
  }
};

const loadAll = () => {
  if (!dateFrom.value || !dateTo.value) return;
  Promise.all([loadStats(), loadDashboard(), loadContracts(1)]);
};

const onSearch = () => {
  if (searchTimeout) clearTimeout(searchTimeout);
  searchTimeout = setTimeout(() => loadContracts(1), 350);
};

// ── Export Excel ─────────────────────────────────────────────────────────────
const exportExcel = () => {
  const rows = contracts.value.map(c => ({
    'N° Contrat':      c.contractNumber ?? '—',
    'Souscripteur':    c.subscriberName,
    'Téléphone':       c.subscriberPhone,
    'Produit':         c.product.name,
    'Formule':         c.formula?.name ?? '—',
    'Fréquence':       frequencyLabel(c.premiumFrequency),
    'Prime totale':    c.premiumPaid ? Number(c.premiumPaid) : 0,
    'Primes nettes':   c.premiumPaid ? Math.round(Number(c.premiumPaid) * 0.84) : 0,
    'Accessoires':     c.premiumPaid ? Math.round(Number(c.premiumPaid) * 0.04) : 0,
    'Taxes':           c.premiumPaid ? Math.round(Number(c.premiumPaid) * 0.12) : 0,
    'Statut':          statusLabel(c.status),
    'Date de début':   c.startDate ? formatDate(c.startDate) : '—',
  }));
  exportData(rows, `Finances_${dateFrom.value}_${dateTo.value}`, 'Transactions');
};

// ── Montage ───────────────────────────────────────────────────────────────────
onMounted(loadAll);
</script>

<style scoped>

/* ═══════════════════════════════════════════════════════════════════════════ */
/* LAYOUT */
/* ═══════════════════════════════════════════════════════════════════════════ */

.finances-view {
  display: flex;
  flex-direction: column;
  gap: var(--space-6);
  animation: fadeIn var(--transition-normal) ease;
}

/* ═══════════════════════════════════════════════════════════════════════════ */
/* HEADER */
/* ═══════════════════════════════════════════════════════════════════════════ */

.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: var(--space-4);
  background: linear-gradient(135deg, var(--color-surface) 0%, rgba(59,130,246,0.05) 100%);
  border: 1px solid var(--color-border);
  border-bottom: 2px solid var(--color-primary);
  border-radius: var(--radius-2xl);
  padding: var(--space-6) var(--space-8);
  box-shadow: var(--shadow-sm);
}

.header-content h1 {
  margin: 0;
  font-size: 1.5rem;
  font-weight: var(--font-bold);
  color: var(--color-primary);
  line-height: var(--leading-snug);
}

.header-subtitle {
  margin: var(--space-1) 0 0;
  font-size: var(--text-sm);
  color: var(--color-text-secondary);
}

.header-actions {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  flex-wrap: wrap;
}

.date-range {
  display: flex;
  align-items: center;
  gap: var(--space-2);
}

.date-label {
  font-size: var(--text-xs);
  font-weight: var(--font-semibold);
  color: var(--color-text-secondary);
}

.date-sep {
  color: var(--color-text-secondary);
  font-size: var(--text-sm);
}

.date-input {
  padding: var(--space-2) var(--space-3);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  background: var(--color-bg);
  color: var(--color-text);
  font-size: var(--text-sm);
  font-family: var(--font-sans);
  cursor: pointer;
  transition: border-color var(--transition-fast);
  min-height: 36px;
}

.date-input:focus {
  outline: none;
  border-color: var(--color-primary);
}

.btn-export {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-2) var(--space-4);
  background: var(--color-primary);
  color: white;
  border: none;
  border-radius: var(--radius-lg);
  font-size: var(--text-sm);
  font-weight: var(--font-semibold);
  cursor: pointer;
  transition: all var(--transition-fast);
  white-space: nowrap;
  min-height: 36px;
}

.btn-export:hover:not(:disabled) {
  background: #003580;
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(0,75,156,0.25);
}

.btn-export:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

/* ═══════════════════════════════════════════════════════════════════════════ */
/* KPI CARDS */
/* ═══════════════════════════════════════════════════════════════════════════ */

.kpi-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: var(--space-4);
}

.kpi-card {
  position: relative;
  overflow: hidden;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-2xl);
  padding: var(--space-5) var(--space-6);
  display: flex;
  gap: var(--space-4);
  align-items: flex-start;
  box-shadow: var(--shadow-sm);
  transition: transform var(--transition-fast), box-shadow var(--transition-fast);
}

.kpi-card:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-md);
}

.kpi-card--primary {
  border-left: 3px solid var(--color-primary);
  background: linear-gradient(135deg, var(--color-surface) 0%, rgba(0,75,156,0.04) 100%);
}

.kpi-icon {
  flex-shrink: 0;
  width: 44px;
  height: 44px;
  border-radius: var(--radius-xl);
  display: flex;
  align-items: center;
  justify-content: center;
}

.kpi-icon svg { width: 20px; height: 20px; }

.kpi-icon--blue   { background: rgba(59,130,246,0.12);  color: #3B82F6; }
.kpi-icon--green  { background: rgba(34,197,94,0.12);   color: #22C55E; }
.kpi-icon--orange { background: rgba(249,115,22,0.12);  color: #F97316; }
.kpi-icon--red    { background: rgba(239,68,68,0.12);   color: #EF4444; }

.kpi-body { flex: 1; min-width: 0; }

.kpi-label {
  margin: 0 0 var(--space-1);
  font-size: var(--text-xs);
  font-weight: var(--font-semibold);
  color: var(--color-text-secondary);
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.kpi-value {
  margin: 0 0 var(--space-1);
  font-size: var(--text-xl);
  font-weight: var(--font-bold);
  color: var(--color-text);
  line-height: var(--leading-tight);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.kpi-value--loading { opacity: 0.4; }

.kpi-sub {
  margin: 0;
  font-size: var(--text-xs);
  color: var(--color-text-secondary);
}

.kpi-trend {
  flex-shrink: 0;
  width: 28px;
  height: 28px;
  border-radius: var(--radius-lg);
  display: flex;
  align-items: center;
  justify-content: center;
}

.kpi-trend--up {
  background: rgba(34,197,94,0.12);
  color: #22C55E;
}

.kpi-bar-indicator {
  position: absolute;
  bottom: 0;
  left: 0;
  height: 3px;
  width: var(--pct, 0%);
  background: #22C55E;
  border-radius: 0 2px 0 0;
  transition: width 600ms ease;
}

.kpi-bar-indicator--orange { background: #F97316; }
.kpi-bar-indicator--red    { background: #EF4444; }

/* ═══════════════════════════════════════════════════════════════════════════ */
/* GRAPHIQUES */
/* ═══════════════════════════════════════════════════════════════════════════ */

.charts-row {
  display: grid;
  grid-template-columns: 1fr 340px;
  gap: var(--space-4);
}

.chart-card {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-2xl);
  padding: var(--space-6);
  box-shadow: var(--shadow-sm);
  display: flex;
  flex-direction: column;
  gap: var(--space-5);
}

.chart-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-4);
}

.chart-title {
  margin: 0 0 var(--space-1);
  font-size: var(--text-base);
  font-weight: var(--font-bold);
  color: var(--color-text);
}

.chart-subtitle {
  margin: 0;
  font-size: var(--text-xs);
  color: var(--color-text-secondary);
}

.chart-legend {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  font-size: var(--text-xs);
  color: var(--color-text-secondary);
  flex-wrap: wrap;
}

.legend-dot {
  display: inline-block;
  width: 8px;
  height: 8px;
  border-radius: 50%;
}

.legend-dot--blue { background: #3B82F6; }
.legend-dot--red  { background: #EF4444; }

.chart-loading,
.chart-empty {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 160px;
  gap: var(--space-3);
  color: var(--color-text-secondary);
  font-size: var(--text-sm);
}

/* Graphique à barres */
.bar-chart {
  display: flex;
  align-items: flex-end;
  gap: var(--space-2);
  height: 180px;
  padding-bottom: var(--space-5);
  position: relative;
  overflow: hidden;
}

/* Lignes de grille horizontales */
.bar-chart::before {
  content: '';
  position: absolute;
  inset: 0 0 var(--space-5) 0;
  background: repeating-linear-gradient(
    to bottom,
    transparent,
    transparent calc(25% - 1px),
    var(--color-border) calc(25% - 1px),
    var(--color-border) 25%
  );
  opacity: 0.5;
  pointer-events: none;
}

.bar-group {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-1);
  min-width: 0;
  height: 100%;
  justify-content: flex-end;
}

.bars {
  width: 100%;
  display: flex;
  align-items: flex-end;
  gap: 2px;
  height: calc(100% - 20px);
}

.bar {
  flex: 1;
  border-radius: 3px 3px 0 0;
  transition: height 500ms ease, opacity var(--transition-fast);
  min-height: 3px;
  cursor: default;
}

.bar:hover { opacity: 0.8; }
.bar--blue { background: #3B82F6; }
.bar--red  { background: #EF4444; }

.bar-label {
  font-size: 10px;
  color: var(--color-text-secondary);
  text-align: center;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 100%;
}

/* Répartition */
.breakdown-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  flex: 1;
}

.breakdown-item {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.breakdown-top {
  display: flex;
  align-items: center;
  gap: var(--space-2);
}

.breakdown-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  flex-shrink: 0;
}

.breakdown-label {
  flex: 1;
  font-size: var(--text-sm);
  color: var(--color-text);
  font-weight: var(--font-medium);
}

.breakdown-pct {
  font-size: var(--text-sm);
  font-weight: var(--font-bold);
  color: var(--color-text-secondary);
}

.breakdown-bar-bg {
  height: 8px;
  background: var(--color-bg);
  border-radius: 999px;
  overflow: hidden;
}

.breakdown-bar-fill {
  height: 100%;
  border-radius: 999px;
  transition: width 600ms ease;
}

.breakdown-amount {
  font-size: var(--text-sm);
  font-weight: var(--font-semibold);
  color: var(--color-text);
}

.breakdown-total {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-top: var(--space-4);
  border-top: 1px solid var(--color-border);
}

.breakdown-total-label {
  font-size: var(--text-sm);
  font-weight: var(--font-bold);
  color: var(--color-text-secondary);
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.breakdown-total-value {
  font-size: var(--text-lg);
  font-weight: var(--font-bold);
  color: var(--color-primary);
}

/* ═══════════════════════════════════════════════════════════════════════════ */
/* TABLE */
/* ═══════════════════════════════════════════════════════════════════════════ */

.table-section {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.table-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: var(--space-4);
}

.table-header-left {
  display: flex;
  align-items: baseline;
  gap: var(--space-3);
}

.table-title {
  margin: 0;
  font-size: var(--text-base);
  font-weight: var(--font-bold);
  color: var(--color-text);
}

.table-count {
  font-size: var(--text-sm);
  color: var(--color-text-secondary);
  background: var(--color-bg);
  border: 1px solid var(--color-border);
  border-radius: 999px;
  padding: 2px var(--space-3);
}

.table-filters {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  flex-wrap: wrap;
}

.search-wrapper {
  position: relative;
  display: flex;
  align-items: center;
}

.search-icon {
  position: absolute;
  left: var(--space-3);
  width: 16px;
  height: 16px;
  color: var(--color-text-secondary);
  pointer-events: none;
}

.search-input {
  padding: var(--space-2) var(--space-3) var(--space-2) calc(var(--space-3) + 22px);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  background: var(--color-surface);
  color: var(--color-text);
  font-size: var(--text-sm);
  font-family: var(--font-sans);
  width: 220px;
  transition: border-color var(--transition-fast);
  min-height: 36px;
}

.search-input:focus { outline: none; border-color: var(--color-primary); }

.filter-select {
  padding: var(--space-2) var(--space-3);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  background: var(--color-surface);
  color: var(--color-text);
  font-size: var(--text-sm);
  font-family: var(--font-sans);
  cursor: pointer;
  min-height: 36px;
  transition: border-color var(--transition-fast);
}

.filter-select:focus { outline: none; border-color: var(--color-primary); }

.table-container {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-2xl);
  overflow-x: auto;
  box-shadow: var(--shadow-sm);
}

.table-loading,
.table-empty {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  gap: var(--space-3);
  min-height: 200px;
  color: var(--color-text-secondary);
  font-size: var(--text-sm);
}

.data-table {
  width: 100%;
  border-collapse: collapse;
  font-size: var(--text-sm);
}

.data-table thead {
  background: var(--color-bg);
  border-bottom: 2px solid var(--color-border);
}

.data-table th {
  padding: var(--space-3) var(--space-4);
  text-align: left;
  font-weight: var(--font-bold);
  font-size: var(--text-xs);
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--color-text);
  white-space: nowrap;
}

.data-table td {
  padding: var(--space-3) var(--space-4);
  border-bottom: 1px solid var(--color-border);
  vertical-align: middle;
}

.data-table tr:last-child td { border-bottom: none; }

.data-table tbody tr {
  transition: background-color var(--transition-fast);
}

.data-table tbody tr:hover td { background: var(--color-bg); }

/* Cellules */
.cell-mono {
  font-family: var(--font-mono, monospace);
  font-size: var(--text-xs);
  color: var(--color-text-secondary);
}

.cell-name { margin: 0; font-weight: var(--font-semibold); color: var(--color-text); }
.cell-sub  { margin: 0; font-size: var(--text-xs); color: var(--color-text-secondary); }

.product-dot {
  display: inline-block;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  margin-right: var(--space-2);
  flex-shrink: 0;
}

.badge-freq {
  font-size: var(--text-xs);
  background: var(--color-bg);
  border: 1px solid var(--color-border);
  border-radius: 999px;
  padding: 2px var(--space-2);
  color: var(--color-text-secondary);
  white-space: nowrap;
}

.cell-amount {
  font-weight: var(--font-semibold);
  color: var(--color-text);
  text-align: right;
  white-space: nowrap;
}

.cell-amount--total { color: var(--color-primary); font-weight: var(--font-bold); }
.cell-amount--tax   { color: #EF4444; }

.cell-date {
  color: var(--color-text-secondary);
  white-space: nowrap;
  font-size: var(--text-xs);
}

.status-badge {
  display: inline-block;
  padding: 2px var(--space-2);
  border-radius: 999px;
  font-size: var(--text-xs);
  font-weight: var(--font-semibold);
  white-space: nowrap;
}

.status-badge--active          { background: rgba(34,197,94,0.12);  color: #16A34A; }
.status-badge--expired         { background: rgba(107,114,128,0.12); color: #6B7280; }
.status-badge--cancelled       { background: rgba(239,68,68,0.12);   color: #DC2626; }
.status-badge--suspended       { background: rgba(249,115,22,0.12);  color: #EA580C; }
.status-badge--pending_payment { background: rgba(234,179,8,0.12);   color: #CA8A04; }
.status-badge--draft           { background: rgba(107,114,128,0.08); color: #9CA3AF; }

/* ═══════════════════════════════════════════════════════════════════════════ */
/* PAGINATION */
/* ═══════════════════════════════════════════════════════════════════════════ */

.pagination {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
}

.page-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 36px;
  height: 36px;
  padding: 0 var(--space-3);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  background: var(--color-surface);
  color: var(--color-text);
  font-size: var(--text-sm);
  font-weight: var(--font-medium);
  cursor: pointer;
  transition: all var(--transition-fast);
}

.page-btn:hover:not(:disabled):not(.page-btn--active) {
  background: var(--color-bg);
  border-color: var(--color-primary);
  color: var(--color-primary);
}

.page-btn--active {
  background: var(--color-primary);
  border-color: var(--color-primary);
  color: white;
}

.page-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

/* ═══════════════════════════════════════════════════════════════════════════ */
/* LOADER */
/* ═══════════════════════════════════════════════════════════════════════════ */

.loader-spin {
  width: 28px;
  height: 28px;
  border: 3px solid var(--color-border);
  border-top-color: var(--color-primary);
  border-radius: 50%;
  animation: spin 700ms linear infinite;
}

/* ═══════════════════════════════════════════════════════════════════════════ */
/* ANIMATIONS */
/* ═══════════════════════════════════════════════════════════════════════════ */

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(8px); }
  to   { opacity: 1; transform: translateY(0); }
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

/* ═══════════════════════════════════════════════════════════════════════════ */
/* RESPONSIVE */
/* ═══════════════════════════════════════════════════════════════════════════ */

@media (max-width: 1200px) {
  .kpi-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  .charts-row {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 768px) {
  .kpi-grid {
    grid-template-columns: 1fr 1fr;
  }
  .page-header {
    flex-direction: column;
    align-items: stretch;
    padding: var(--space-5);
  }
  .header-actions {
    flex-direction: column;
    align-items: stretch;
  }
  .date-range {
    flex-wrap: wrap;
  }
  .table-filters {
    flex-direction: column;
    align-items: stretch;
  }
  .search-input {
    width: 100%;
  }
  .kpi-value {
    font-size: var(--text-lg);
  }
}

@media (max-width: 480px) {
  .kpi-grid {
    grid-template-columns: 1fr;
  }
}

@media (prefers-reduced-motion: reduce) {
  * { animation: none !important; transition: none !important; }
}
</style>
