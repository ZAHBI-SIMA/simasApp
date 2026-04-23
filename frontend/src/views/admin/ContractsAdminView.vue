<template>
  <div class="contracts-view">
    <div class="page-header">
      <div>
        <h1>Contrats</h1>
        <p class="subtitle">Liste des contrats émis avec numéro de contrat attribué.</p>
      </div>
      <button class="btn-export" :disabled="contracts.length === 0" @click="exportExcel">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
          <line x1="12" y1="18" x2="12" y2="12" />
          <polyline points="9 15 12 18 15 15" />
        </svg>
        Exporter Excel
      </button>
    </div>

    <!-- Filtres -->
    <div class="filters-bar">
      <div class="search-wrapper">
        <svg class="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
        <input
          v-model="filters.search"
          type="search"
          placeholder="N° contrat, nom, téléphone…"
          class="search-input"
          @input="onSearchInput"
        />
      </div>

      <select v-model="filters.productId" class="filter-select" @change="load(1)">
        <option value="">Tous les produits</option>
        <option v-for="p in products" :key="p.id" :value="p.id">{{ p.name }}</option>
      </select>

      <select v-model="filters.status" class="filter-select" @change="load(1)">
        <option value="">Tous les statuts</option>
        <option v-for="s in STATUSES" :key="s.value" :value="s.value">{{ s.label }}</option>
      </select>

      <div class="date-range">
        <input
          v-model="filters.dateFrom"
          type="date"
          class="filter-select"
          title="Date de début — depuis"
          @change="load(1)"
        />
        <span class="date-sep">→</span>
        <input
          v-model="filters.dateTo"
          type="date"
          class="filter-select"
          title="Date de début — jusqu'au"
          @change="load(1)"
        />
      </div>

      <button v-if="hasFilters" class="btn-reset" @click="resetFilters">Réinitialiser</button>
    </div>

    <!-- Compteur -->
    <div v-if="meta && !loading" class="results-count">
      <span>{{ meta.total }} contrat{{ meta.total > 1 ? 's' : '' }} trouvé{{ meta.total > 1 ? 's' : '' }}</span>
    </div>

    <!-- Table -->
    <div class="table-card">
      <div v-if="loading" class="table-loading">
        <div class="loader" /><span>Chargement…</span>
      </div>

      <table v-else-if="contracts.length > 0" class="data-table">
        <thead>
          <tr>
            <th>N° Contrat</th>
            <th>Souscripteur</th>
            <th>Assuré</th>
            <th>Produit / Formule</th>
            <th>Prime</th>
            <th>Statut</th>
            <th>Début</th>
            <th>Fin</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="c in contracts" :key="c.id">
            <td>
              <span class="contract-num">{{ c.contractNumber }}</span>
            </td>
            <td>
              <p class="cell-name">{{ c.subscriberName }}</p>
              <p class="cell-sub">{{ c.subscriberPhone }}</p>
            </td>
            <td>
              <p class="cell-name">{{ c.insuredName }}</p>
              <p class="cell-sub">{{ c.insuredPhone }}</p>
            </td>
            <td>
              <span class="product-badge" :style="{ background: c.product.accentColor + '22', color: c.product.accentColor }">
                {{ c.product.name }}
              </span>
              <p class="cell-sub">{{ c.formula.name }}</p>
            </td>
            <td>
              <span v-if="c.premiumPaid" class="premium">{{ fmtCurrency(c.premiumPaid) }}</span>
              <span v-else class="cell-empty">—</span>
              <p v-if="c.premiumFrequency" class="cell-sub">{{ fmtFrequency(c.premiumFrequency) }}</p>
            </td>
            <td>
              <span class="status-badge" :class="`status--${c.status.toLowerCase()}`">
                {{ statusLabel(c.status) }}
              </span>
            </td>
            <td class="cell-date">
              <span v-if="c.startDate">{{ fmtDate(c.startDate) }}</span>
              <span v-else class="cell-empty">—</span>
            </td>
            <td class="cell-date">
              <span v-if="c.endDate">{{ fmtDate(c.endDate) }}</span>
              <span v-else class="cell-empty">—</span>
            </td>
          </tr>
        </tbody>
      </table>

      <div v-else class="empty-state">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
        </svg>
        <p>Aucun contrat trouvé.</p>
      </div>
    </div>

    <!-- Pagination -->
    <div v-if="meta && meta.totalPages > 1" class="pagination">
      <button class="page-btn" :disabled="meta.page <= 1" @click="load(meta.page - 1)">‹ Précédent</button>
      <span class="page-info">
        Page {{ meta.page }} / {{ meta.totalPages }}
        <span class="page-total">({{ meta.total }} contrats)</span>
      </span>
      <button class="page-btn" :disabled="meta.page >= meta.totalPages" @click="load(meta.page + 1)">Suivant ›</button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue';
import * as XLSX from 'xlsx';
import { adminService, type Subscription, type Product } from '@/services/admin.service';

const STATUSES = [
  { value: 'ACTIVE',          label: 'Actif' },
  { value: 'SUSPENDED',       label: 'Suspendu' },
  { value: 'EXPIRED',         label: 'Expiré' },
  { value: 'CANCELLED',       label: 'Résilié' },
  { value: 'PENDING_PAYMENT', label: 'En attente de paiement' },
];
const STATUS_LABELS: Record<string, string> = Object.fromEntries(STATUSES.map((s) => [s.value, s.label]));

const FREQ_LABELS: Record<string, string> = {
  MONTHLY: 'Mensuelle',
  QUARTERLY: 'Trimestrielle',
  SEMI_ANNUAL: 'Semestrielle',
  ANNUAL: 'Annuelle',
};

const contracts = ref<Subscription[]>([]);
const products  = ref<Product[]>([]);
const loading   = ref(true);
const meta      = ref<{ total: number; page: number; limit: number; totalPages: number } | null>(null);

const filters = reactive({ search: '', productId: '', status: '', dateFrom: '', dateTo: '' });

const hasFilters = computed(
  () => filters.search || filters.productId || filters.status || filters.dateFrom || filters.dateTo,
);

let searchTimer: ReturnType<typeof setTimeout>;
const onSearchInput = () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => load(1), 350);
};

const load = async (page = 1) => {
  loading.value = true;
  try {
    const res = await adminService.listContracts({
      page,
      limit: 20,
      search:    filters.search    || undefined,
      productId: filters.productId || undefined,
      status:    filters.status    || undefined,
      dateFrom:  filters.dateFrom  || undefined,
      dateTo:    filters.dateTo    || undefined,
    });
    contracts.value = res.data;
    meta.value      = res.meta;
  } finally {
    loading.value = false;
  }
};

const resetFilters = () => {
  filters.search = '';
  filters.productId = '';
  filters.status = '';
  filters.dateFrom = '';
  filters.dateTo = '';
  load(1);
};

const currency = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'XOF', maximumFractionDigits: 0 });
const fmtCurrency  = (v: string | null) => v ? currency.format(Number(v)) : '—';
const fmtDate      = (d: string) => new Date(d).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });
const statusLabel  = (s: string) => STATUS_LABELS[s] ?? s;
const fmtFrequency = (f: string) => FREQ_LABELS[f] ?? f;

const exportExcel = () => {
  const rows = contracts.value.map((c) => ({
    'N° Contrat':       c.contractNumber ?? '',
    'Souscripteur':     c.subscriberName,
    'Tél. souscripteur': c.subscriberPhone,
    'Assuré':           c.insuredName,
    'Tél. assuré':      c.insuredPhone,
    'Produit':          c.product.name,
    'Formule':          c.formula.name,
    'Prime (XOF)':      c.premiumPaid ? Number(c.premiumPaid) : '',
    'Fréquence':        c.premiumFrequency ? fmtFrequency(c.premiumFrequency) : '',
    'Statut':           statusLabel(c.status),
    'Début':            c.startDate ? fmtDate(c.startDate) : '',
    'Fin':              c.endDate   ? fmtDate(c.endDate)   : '',
  }));

  const ws = XLSX.utils.json_to_sheet(rows);

  // Largeurs de colonnes
  ws['!cols'] = [
    { wch: 18 }, { wch: 24 }, { wch: 16 }, { wch: 24 }, { wch: 16 },
    { wch: 16 }, { wch: 20 }, { wch: 14 }, { wch: 14 }, { wch: 14 },
    { wch: 12 }, { wch: 12 },
  ];

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Contrats');

  const date = new Date().toISOString().slice(0, 10);
  XLSX.writeFile(wb, `contrats_${date}.xlsx`);
};

onMounted(async () => {
  const [, prods] = await Promise.all([load(1), adminService.listProducts()]);
  products.value = prods.data;
});
</script>

<style scoped>
.contracts-view { display: grid; gap: var(--space-6); }

.page-header { display: flex; justify-content: space-between; align-items: flex-start; gap: var(--space-4); }
h1 { margin: 0; font-size: 1.5rem; color: #004B9C; font-weight: var(--font-bold); }
.subtitle { margin: var(--space-1) 0 0; color: var(--color-text-secondary); font-size: var(--text-sm); }

.btn-export {
  display: inline-flex; align-items: center; gap: var(--space-2);
  padding: var(--space-2) var(--space-4);
  background: #217346; color: white;
  border: none; border-radius: var(--radius-md);
  font-size: var(--text-sm); font-weight: var(--font-semibold);
  cursor: pointer; white-space: nowrap;
  transition: background var(--transition-fast);
  flex-shrink: 0;
}
.btn-export:hover:not(:disabled) { background: #185c38; }
.btn-export:disabled { opacity: 0.4; cursor: not-allowed; }
.btn-export svg { width: 16px; height: 16px; }

/* Filtres */
.filters-bar {
  display: flex; gap: var(--space-3); flex-wrap: wrap; align-items: center;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  padding: var(--space-4);
}
.search-wrapper { position: relative; flex: 1; min-width: 220px; }
.search-icon {
  position: absolute; left: 10px; top: 50%; transform: translateY(-50%);
  width: 16px; height: 16px; color: var(--color-text-secondary); pointer-events: none;
}
.search-input {
  width: 100%; padding: var(--space-2) var(--space-3) var(--space-2) 34px;
  border: 1px solid var(--color-border); border-radius: var(--radius-md);
  font-size: var(--text-sm); background: var(--color-bg); color: var(--color-text);
}
.search-input:focus { outline: none; border-color: var(--color-primary); box-shadow: 0 0 0 3px var(--color-primary-light); }
.filter-select {
  padding: var(--space-2) var(--space-3);
  border: 1px solid var(--color-border); border-radius: var(--radius-md);
  font-size: var(--text-sm); background: var(--color-bg); color: var(--color-text); cursor: pointer;
}
.filter-select:focus { outline: none; border-color: var(--color-primary); }
.date-range { display: flex; align-items: center; gap: var(--space-2); }
.date-sep { color: var(--color-text-secondary); font-size: var(--text-xs); }
.btn-reset {
  padding: var(--space-2) var(--space-4);
  border: 1px solid var(--color-border); border-radius: var(--radius-md);
  font-size: var(--text-sm); background: transparent; cursor: pointer;
  color: var(--color-text-secondary); transition: all var(--transition-fast);
}
.btn-reset:hover { border-color: var(--color-error); color: var(--color-error); }

.results-count { font-size: var(--text-sm); color: var(--color-text-secondary); }

/* Table */
.table-card {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  overflow: hidden;
}
.table-loading {
  display: flex; align-items: center; justify-content: center;
  gap: var(--space-3); padding: var(--space-12, 3rem);
  color: var(--color-text-secondary); font-size: var(--text-sm);
}
.data-table { width: 100%; border-collapse: collapse; }
.data-table thead tr { background: var(--color-bg); }
.data-table th {
  padding: var(--space-3) var(--space-4);
  text-align: left; font-size: var(--text-xs); font-weight: var(--font-semibold);
  color: var(--color-text-secondary); text-transform: uppercase; letter-spacing: 0.05em;
  border-bottom: 1px solid var(--color-border); white-space: nowrap;
}
.data-table td {
  padding: var(--space-3) var(--space-4);
  font-size: var(--text-sm); color: var(--color-text);
  border-bottom: 1px solid var(--color-border); vertical-align: middle;
}
.data-table tbody tr:last-child td { border-bottom: none; }
.data-table tbody tr:hover { background: var(--color-bg); }

.cell-name { margin: 0; font-weight: var(--font-semibold); }
.cell-sub { margin: 2px 0 0; font-size: var(--text-xs); color: var(--color-text-secondary); }
.cell-date { color: var(--color-text-secondary); white-space: nowrap; font-size: var(--text-xs); }
.cell-empty { color: var(--color-text-secondary); }

.contract-num {
  font-family: monospace; font-size: var(--text-sm); font-weight: var(--font-bold);
  color: var(--color-primary); background: var(--color-primary-light);
  padding: 2px 8px; border-radius: var(--radius-sm, 4px);
}

.product-badge {
  display: inline-block; padding: 2px 8px;
  border-radius: var(--radius-full); font-size: var(--text-xs); font-weight: var(--font-medium);
}

.premium { font-weight: var(--font-semibold); color: #059669; }

.status-badge {
  display: inline-block; padding: 2px 10px;
  border-radius: var(--radius-full); font-size: var(--text-xs); font-weight: var(--font-semibold);
}
.status--active          { background: #D1FAE5; color: #065F46; }
.status--suspended       { background: #FEF3C7; color: #92400E; }
.status--expired         { background: #F1F5F9; color: #64748B; }
.status--cancelled       { background: #FEE2E2; color: #991B1B; }
.status--pending_payment { background: #EDE9FE; color: #5B21B6; }

.empty-state {
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  gap: var(--space-4); padding: var(--space-12, 3rem);
  color: var(--color-text-secondary);
}
.empty-state svg { width: 48px; height: 48px; opacity: 0.35; color: var(--color-primary); }
.empty-state p { margin: 0; font-size: var(--text-sm); }

/* Pagination */
.pagination { display: flex; align-items: center; justify-content: center; gap: var(--space-4); }
.page-btn {
  padding: var(--space-2) var(--space-4);
  border: 1px solid var(--color-border); border-radius: var(--radius-md);
  font-size: var(--text-sm); background: var(--color-surface); cursor: pointer;
  color: var(--color-text); transition: all var(--transition-fast);
}
.page-btn:hover:not(:disabled) { border-color: var(--color-primary); color: var(--color-primary); }
.page-btn:disabled { opacity: 0.4; cursor: not-allowed; }
.page-info { font-size: var(--text-sm); color: var(--color-text); }
.page-total { color: var(--color-text-secondary); margin-left: 4px; }

.loader {
  width: 20px; height: 20px;
  border: 2px solid var(--gray-200); border-top-color: var(--color-primary);
  border-radius: 50%; animation: spin 0.8s linear infinite;
}
@keyframes spin { to { transform: rotate(360deg); } }
</style>
