<template>
  <div class="prospects-view">

    <!-- ── Header ─────────────────────────────────────────────────────────────── -->
    <section class="page-header">
      <div class="header-left">
        <div class="header-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
            <circle cx="9" cy="7" r="4"/>
            <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
            <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
          </svg>
        </div>
        <div>
          <h1>Prospects</h1>
          <p class="header-subtitle">
            Personnes entrées dans le tunnel de souscription RelaxSanté sans finaliser leur paiement
          </p>
        </div>
      </div>
    </section>

    <!-- ── Stat cards ─────────────────────────────────────────────────────────── -->
    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-icon stat-icon--total">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="20" height="20">
            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
            <circle cx="9" cy="7" r="4"/>
            <path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>
          </svg>
        </div>
        <div class="stat-body">
          <p class="stat-value">{{ stats?.prospectsTotal ?? '—' }}</p>
          <p class="stat-label">Total prospects</p>
        </div>
      </div>

      <div class="stat-card stat-card--warning">
        <div class="stat-icon stat-icon--warning">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="20" height="20">
            <circle cx="12" cy="12" r="10"/>
            <line x1="12" y1="8" x2="12" y2="12"/>
            <line x1="12" y1="16" x2="12.01" y2="16"/>
          </svg>
        </div>
        <div class="stat-body">
          <p class="stat-value">{{ stats?.prospectsPendingPayment ?? '—' }}</p>
          <p class="stat-label">En attente de paiement</p>
        </div>
      </div>

      <div class="stat-card stat-card--teal">
        <div class="stat-icon stat-icon--teal">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="20" height="20">
            <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
            <line x1="16" y1="2" x2="16" y2="6"/>
            <line x1="8" y1="2" x2="8" y2="6"/>
            <line x1="3" y1="10" x2="21" y2="10"/>
          </svg>
        </div>
        <div class="stat-body">
          <p class="stat-value">{{ stats?.prospectsThisMonth ?? '—' }}</p>
          <p class="stat-label">Ce mois-ci</p>
        </div>
      </div>

      <div class="stat-card stat-card--purple">
        <div class="stat-icon stat-icon--purple">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="20" height="20">
            <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
          </svg>
        </div>
        <div class="stat-body">
          <p class="stat-value">{{ conversionRate }}%</p>
          <p class="stat-label">Taux de conversion</p>
        </div>
      </div>
    </div>

    <!-- ── Filtres ────────────────────────────────────────────────────────────── -->
    <div class="filters-bar">
      <div class="search-wrapper">
        <svg class="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16">
          <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
        </svg>
        <input
          v-model="search"
          type="search"
          class="search-input"
          placeholder="Rechercher par nom ou téléphone…"
          @input="onSearchInput"
        />
      </div>

      <div class="filter-tabs">
        <button
          v-for="s in STATUS_OPTIONS"
          :key="s.value"
          class="filter-tab"
          :class="{ 'filter-tab--active': statusFilter === s.value }"
          @click="setStatus(s.value)"
        >
          <span class="filter-dot" :class="`filter-dot--${s.color}`"></span>
          {{ s.label }}
        </button>
      </div>

      <button v-if="search || statusFilter" class="btn-reset" @click="resetFilters">
        Réinitialiser
      </button>
    </div>

    <!-- ── Table ──────────────────────────────────────────────────────────────── -->
    <div class="table-card">
      <div v-if="loading" class="table-loading">
        <div class="loader-spin"></div>
        <span>Chargement des prospects…</span>
      </div>

      <template v-else-if="list.length > 0">
        <div class="results-bar">
          <span class="results-count">
            {{ meta?.total }} prospect{{ (meta?.total ?? 0) > 1 ? 's' : '' }}
          </span>
        </div>

        <div class="table-scroll">
          <table class="data-table">
            <thead>
              <tr>
                <th>Souscripteur</th>
                <th>Couverture</th>
                <th>Assurés</th>
                <th>Formule</th>
                <th>Statut</th>
                <th>Dernière activité</th>
                <th class="col-action">Action</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="p in list" :key="p.id" class="table-row">
                <td>
                  <p class="cell-name">{{ p.subscriberName }}</p>
                  <p class="cell-sub">{{ p.subscriberPhone }}</p>
                </td>
                <td>
                  <span v-if="p.coverageType" class="badge-coverage">
                    {{ coverageLabel(p.coverageType) }}
                  </span>
                  <span v-else class="cell-muted">—</span>
                </td>
                <td class="cell-muted">
                  {{ insuredCount(p) > 0 ? `${insuredCount(p)} personne${insuredCount(p) > 1 ? 's' : ''}` : '—' }}
                </td>
                <td class="cell-muted">{{ p.formula.name }}</td>
                <td>
                  <span class="badge-status" :class="`badge-status--${statusClass(p.status)}`">
                    <span class="badge-dot"></span>
                    {{ statusLabel(p.status) }}
                  </span>
                </td>
                <td class="cell-muted">{{ formatDate(p.updatedAt) }}</td>
                <td class="cell-action">
                  <RouterLink :to="`/partenaire/souscriptions/${p.id}`" class="btn-view">
                    Voir
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="12" height="12">
                      <polyline points="9 18 15 12 9 6"/>
                    </svg>
                  </RouterLink>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Pagination -->
        <div v-if="meta && meta.totalPages > 1" class="pagination">
          <button class="page-btn" :disabled="page === 1" @click="load(page - 1)">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="14" height="14">
              <polyline points="15 18 9 12 15 6"/>
            </svg>
          </button>
          <button
            v-for="pg in pagesToShow" :key="pg"
            class="page-btn" :class="{ 'page-btn--active': pg === page }"
            @click="load(pg)"
          >{{ pg }}</button>
          <button class="page-btn" :disabled="page === meta.totalPages" @click="load(page + 1)">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="14" height="14">
              <polyline points="9 18 15 12 9 6"/>
            </svg>
          </button>
        </div>
      </template>

      <!-- Empty state -->
      <div v-else class="table-empty">
        <div class="empty-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" width="48" height="48">
            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
            <circle cx="9" cy="7" r="4"/>
            <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
            <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
          </svg>
        </div>
        <p class="empty-title">
          {{ search || statusFilter ? 'Aucun prospect trouvé pour ces critères' : 'Aucun prospect pour le moment' }}
        </p>
        <p class="empty-sub">
          Les personnes qui commencent une souscription RelaxSanté sans la finaliser apparaîtront automatiquement ici.
        </p>
        <button v-if="search || statusFilter" class="btn-reset-empty" @click="resetFilters">
          Effacer les filtres
        </button>
      </div>
    </div>

  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { partenaireService, type HealthSubscription, type PartenaireStats } from '@/services/partenaire.service';

// ── Constantes ────────────────────────────────────────────────────────────────

const STATUS_OPTIONS = [
  { value: '',                    label: 'Tous',              color: 'gray'   },
  { value: 'PENDING_PAYMENT',     label: 'En attente paiement', color: 'orange' },
  { value: 'DRAFT',               label: 'Brouillon',         color: 'gray'   },
  { value: 'PENDING_MEDICAL_REVIEW', label: 'Avis médical',  color: 'blue'   },
  { value: 'NOT_ELIGIBLE',        label: 'Non éligible',      color: 'red'    },
] as const;

// ── State ─────────────────────────────────────────────────────────────────────

const list         = ref<HealthSubscription[]>([]);
const meta         = ref<{ total: number; page: number; limit: number; totalPages: number } | null>(null);
const stats        = ref<PartenaireStats | null>(null);
const page         = ref(1);
const loading      = ref(false);
const search       = ref('');
const statusFilter = ref('');
let   debounceTimer: ReturnType<typeof setTimeout> | null = null;

// ── Computed ──────────────────────────────────────────────────────────────────

const pagesToShow = computed(() => {
  if (!meta.value) return [];
  const cur = page.value, total = meta.value.totalPages;
  const pages: number[] = [];
  for (let i = Math.max(1, cur - 2); i <= Math.min(total, cur + 2); i++) pages.push(i);
  return pages;
});

const conversionRate = computed(() => {
  if (!stats.value) return '—';
  const total = stats.value.prospectsTotal + stats.value.issuedTotal;
  if (total === 0) return 0;
  return Math.round((stats.value.issuedTotal / total) * 100);
});

// ── Actions ───────────────────────────────────────────────────────────────────

const load = async (p = 1) => {
  page.value  = p;
  loading.value = true;
  try {
    const res: any = await partenaireService.listProspects({
      page:   p,
      limit:  20,
      search: search.value  || undefined,
      status: statusFilter.value || undefined,
    });
    list.value = res.data  ?? [];
    meta.value = res.meta  ?? null;
  } finally {
    loading.value = false;
  }
};

const loadStats = async () => {
  try {
    const res: any = await partenaireService.getStats();
    stats.value = res.data ?? null;
  } catch { /* silencieux */ }
};

const onSearchInput = () => {
  if (debounceTimer) clearTimeout(debounceTimer);
  debounceTimer = setTimeout(() => load(1), 350);
};

const setStatus = (s: string) => {
  statusFilter.value = s;
  load(1);
};

const resetFilters = () => {
  search.value       = '';
  statusFilter.value = '';
  load(1);
};

// ── Helpers d'affichage ───────────────────────────────────────────────────────

const insuredCount = (p: HealthSubscription) =>
  Array.isArray(p.healthInsuredPersons) ? p.healthInsuredPersons.length : 0;

const coverageLabel = (type: string | null) => {
  const map: Record<string, string> = { individuelle: 'Individuelle', duo: 'Duo', famille: 'Famille' };
  return type ? (map[type] ?? type) : '—';
};

const STATUS_META: Record<string, { label: string; cls: string }> = {
  DRAFT:                  { label: 'Brouillon',             cls: 'draft'   },
  PENDING_PAYMENT:        { label: 'En attente de paiement', cls: 'payment' },
  PENDING_MEDICAL_REVIEW: { label: 'Avis médical requis',   cls: 'medical' },
  NOT_ELIGIBLE:           { label: 'Non éligible',          cls: 'rejected'},
};

const statusLabel = (s: string) => STATUS_META[s]?.label ?? s;
const statusClass = (s: string) => STATUS_META[s]?.cls   ?? 'default';

const formatDate = (date: string) =>
  new Date(date).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' });

// ── Init ──────────────────────────────────────────────────────────────────────

onMounted(() => {
  load(1);
  loadStats();
});
</script>

<style scoped>
.prospects-view { display: flex; flex-direction: column; gap: var(--space-6); }

/* ── Header ─────────────────────────────────────────────────────────────────── */
.page-header {
  display: flex; align-items: flex-start; justify-content: space-between;
  gap: var(--space-4); flex-wrap: wrap;
}

.header-left { display: flex; align-items: flex-start; gap: var(--space-4); }

.header-icon {
  width: 44px; height: 44px; border-radius: var(--radius-xl);
  background: rgba(0,75,156,0.1); color: var(--color-primary);
  display: flex; align-items: center; justify-content: center; flex-shrink: 0;
}

.page-header h1 {
  font-size: var(--text-2xl); font-weight: var(--font-bold);
  color: var(--color-text); margin: 0 0 var(--space-1) 0;
}

.header-subtitle { font-size: var(--text-sm); color: var(--color-text-muted); margin: 0; }

/* ── Stats ───────────────────────────────────────────────────────────────────── */
.stats-grid {
  display: grid; grid-template-columns: repeat(4, 1fr); gap: var(--space-4);
}

.stat-card {
  background: var(--color-surface); border: 1px solid var(--color-border);
  border-radius: var(--radius-xl); padding: var(--space-5);
  display: flex; align-items: center; gap: var(--space-4);
  box-shadow: var(--shadow-sm);
}

.stat-icon {
  width: 44px; height: 44px; border-radius: var(--radius-lg);
  display: flex; align-items: center; justify-content: center; flex-shrink: 0;
}
.stat-icon--total   { background: rgba(0,75,156,0.1);   color: #004B9C; }
.stat-icon--warning { background: rgba(251,146,60,0.1);  color: #EA580C; }
.stat-icon--teal    { background: rgba(20,184,166,0.1);  color: #0D9488; }
.stat-icon--purple  { background: rgba(139,92,246,0.1);  color: #7C3AED; }

.stat-body { min-width: 0; }
.stat-value { font-size: var(--text-2xl); font-weight: var(--font-bold); color: var(--color-text); margin: 0 0 2px 0; }
.stat-label { font-size: var(--text-xs); color: var(--color-text-muted); margin: 0; }

/* ── Filtres ─────────────────────────────────────────────────────────────────── */
.filters-bar {
  display: flex; gap: var(--space-3); align-items: center; flex-wrap: wrap;
  background: var(--color-surface); border: 1px solid var(--color-border);
  border-radius: var(--radius-xl); padding: var(--space-3) var(--space-4);
}

.search-wrapper {
  display: flex; align-items: center; gap: var(--space-2);
  background: var(--color-bg); border: 1px solid var(--color-border);
  border-radius: var(--radius-lg); padding: var(--space-2) var(--space-3);
  min-width: 240px; flex: 1;
}

.search-icon { flex-shrink: 0; color: var(--color-text-muted); }

.search-input {
  flex: 1; border: none; background: none; outline: none;
  font-size: var(--text-sm); color: var(--color-text); font-family: var(--font-sans);
}
.search-input::placeholder { color: var(--color-text-muted); }

.filter-tabs { display: flex; gap: var(--space-1); flex-wrap: wrap; }

.filter-tab {
  display: flex; align-items: center; gap: var(--space-2);
  padding: var(--space-2) var(--space-3); border-radius: var(--radius-lg);
  border: 1px solid var(--color-border); background: var(--color-bg);
  font-size: var(--text-xs); font-weight: var(--font-medium);
  color: var(--color-text-muted); cursor: pointer; font-family: var(--font-sans);
  transition: all var(--transition-fast);
}
.filter-tab:hover { border-color: var(--color-primary); color: var(--color-primary); }
.filter-tab--active {
  background: var(--color-primary); color: white;
  border-color: var(--color-primary);
}

.filter-dot {
  width: 7px; height: 7px; border-radius: 50%;
}
.filter-dot--gray   { background: #9CA3AF; }
.filter-dot--orange { background: #F97316; }
.filter-dot--blue   { background: #3B82F6; }
.filter-dot--red    { background: #EF4444; }

.filter-tab--active .filter-dot { background: rgba(255,255,255,0.8); }

.btn-reset {
  padding: var(--space-2) var(--space-3); border-radius: var(--radius-lg);
  border: 1px solid var(--color-border); background: var(--color-bg);
  font-size: var(--text-xs); color: var(--color-text-muted);
  cursor: pointer; font-family: var(--font-sans); transition: all var(--transition-fast);
  white-space: nowrap;
}
.btn-reset:hover { border-color: #ef4444; color: #ef4444; }

/* ── Table ───────────────────────────────────────────────────────────────────── */
.table-card {
  background: var(--color-surface); border-radius: var(--radius-xl);
  border: 1px solid var(--color-border); box-shadow: var(--shadow-sm); overflow: hidden;
}

.results-bar {
  display: flex; align-items: center; justify-content: space-between;
  padding: var(--space-4) var(--space-6); border-bottom: 1px solid var(--color-border);
}

.results-count { font-size: var(--text-sm); color: var(--color-text-muted); }

.table-scroll { overflow-x: auto; }

.data-table { width: 100%; border-collapse: collapse; min-width: 700px; }

.data-table th {
  background: var(--color-bg); padding: var(--space-3) var(--space-4);
  font-size: var(--text-xs); font-weight: var(--font-semibold);
  color: var(--color-text-muted); text-transform: uppercase;
  letter-spacing: 0.05em; text-align: left; border-bottom: 1px solid var(--color-border);
}

.data-table td {
  padding: var(--space-4); border-bottom: 1px solid var(--color-border);
  vertical-align: middle;
}

.table-row:hover td { background: var(--color-bg); }
.data-table tbody tr:last-child td { border-bottom: none; }

.col-action { width: 80px; text-align: center; }
.cell-action { text-align: center; }

.cell-name { font-size: var(--text-sm); font-weight: var(--font-semibold); color: var(--color-text); margin: 0 0 2px 0; }
.cell-sub  { font-size: var(--text-xs); color: var(--color-text-muted); margin: 0; }
.cell-muted { font-size: var(--text-sm); color: var(--color-text-muted); }

/* ── Badges ──────────────────────────────────────────────────────────────────── */
.badge-coverage {
  display: inline-block; padding: 3px 10px; border-radius: 999px;
  font-size: var(--text-xs); font-weight: var(--font-semibold);
  background: rgba(0,75,156,0.1); color: #004B9C;
}

.badge-status {
  display: inline-flex; align-items: center; gap: 5px;
  padding: 4px 10px; border-radius: 999px;
  font-size: var(--text-xs); font-weight: var(--font-semibold);
}

.badge-dot { width: 6px; height: 6px; border-radius: 50%; background: currentColor; }

.badge-status--draft   { background: rgba(107,114,128,0.1); color: #6B7280; }
.badge-status--payment { background: rgba(249,115,22,0.12); color: #EA580C; }
.badge-status--medical { background: rgba(59,130,246,0.12); color: #2563EB; }
.badge-status--rejected{ background: rgba(239,68,68,0.1);   color: #DC2626; }
.badge-status--default { background: rgba(148,163,184,0.1); color: #64748B; }

/* ── Action button ───────────────────────────────────────────────────────────── */
.btn-view {
  display: inline-flex; align-items: center; gap: 4px;
  padding: 6px 14px; border-radius: var(--radius-lg);
  background: var(--color-primary); color: white;
  font-size: var(--text-xs); font-weight: var(--font-semibold);
  text-decoration: none; transition: opacity var(--transition-fast);
  white-space: nowrap;
}
.btn-view:hover { opacity: 0.85; }

/* ── Pagination ──────────────────────────────────────────────────────────────── */
.pagination {
  display: flex; align-items: center; justify-content: center;
  gap: var(--space-1); padding: var(--space-4); border-top: 1px solid var(--color-border);
}

.page-btn {
  display: flex; align-items: center; justify-content: center;
  width: 34px; height: 34px; border-radius: var(--radius-lg);
  border: 1px solid var(--color-border); background: var(--color-surface);
  color: var(--color-text-muted); cursor: pointer; font-size: var(--text-sm);
  font-family: var(--font-sans); font-weight: var(--font-semibold);
  transition: all var(--transition-fast);
}
.page-btn:hover:not(:disabled) { border-color: var(--color-primary); color: var(--color-primary); }
.page-btn--active { background: var(--color-primary); color: white; border-color: var(--color-primary); }
.page-btn:disabled { opacity: 0.4; cursor: not-allowed; }

/* ── Loading & Empty ─────────────────────────────────────────────────────────── */
.table-loading {
  display: flex; align-items: center; justify-content: center; gap: var(--space-3);
  padding: var(--space-12); color: var(--color-text-muted); font-size: var(--text-sm);
}

@keyframes spin { to { transform: rotate(360deg); } }
.loader-spin {
  width: 22px; height: 22px; border-radius: 50%;
  border: 2.5px solid var(--color-border); border-top-color: var(--color-primary);
  animation: spin 0.8s linear infinite;
}

.table-empty {
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  gap: var(--space-3); padding: var(--space-14); text-align: center;
}

.empty-icon { color: var(--color-text-muted); opacity: 0.4; }
.empty-title { font-size: var(--text-base); font-weight: var(--font-semibold); color: var(--color-text-muted); margin: 0; }
.empty-sub   { font-size: var(--text-sm); color: var(--color-text-muted); margin: 0; max-width: 380px; line-height: 1.6; }

.btn-reset-empty {
  margin-top: var(--space-2); padding: var(--space-2) var(--space-4);
  border-radius: var(--radius-lg); border: 1px solid var(--color-border);
  background: var(--color-surface); font-size: var(--text-sm);
  color: var(--color-primary); cursor: pointer; font-family: var(--font-sans);
  font-weight: var(--font-medium); transition: all var(--transition-fast);
}
.btn-reset-empty:hover { background: var(--color-primary); color: white; }

/* ── Responsive ──────────────────────────────────────────────────────────────── */
@media (max-width: 1024px) {
  .stats-grid { grid-template-columns: repeat(2, 1fr); }
}
@media (max-width: 640px) {
  .stats-grid { grid-template-columns: 1fr 1fr; }
  .filters-bar { flex-direction: column; align-items: stretch; }
  .filter-tabs { flex-wrap: wrap; }
}
</style>
