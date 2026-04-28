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
            Souscriptions initiées mais non finalisées — toutes lignes de produits
          </p>
        </div>
      </div>
    </section>

    <!-- ── Stat cards ─────────────────────────────────────────────────────────── -->
    <div v-if="stats" class="stats-grid">
      <div class="stat-card">
        <div class="stat-icon stat-icon--blue">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="20" height="20">
            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
            <circle cx="9" cy="7" r="4"/>
            <path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>
          </svg>
        </div>
        <div class="stat-body">
          <p class="stat-value">{{ stats.total }}</p>
          <p class="stat-label">Total prospects</p>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-icon stat-icon--orange">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="20" height="20">
            <circle cx="12" cy="12" r="10"/>
            <polyline points="12 6 12 12 16 14"/>
          </svg>
        </div>
        <div class="stat-body">
          <p class="stat-value">{{ stats.pendingPayment }}</p>
          <p class="stat-label">En attente paiement</p>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-icon stat-icon--indigo">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="20" height="20">
            <path d="M22 12h-4l-3 9L9 3l-3 9H2"/>
          </svg>
        </div>
        <div class="stat-body">
          <p class="stat-value">{{ stats.pendingMedical }}</p>
          <p class="stat-label">Avis médical requis</p>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-icon stat-icon--red">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="20" height="20">
            <circle cx="12" cy="12" r="10"/>
            <line x1="15" y1="9" x2="9" y2="15"/>
            <line x1="9" y1="9" x2="15" y2="15"/>
          </svg>
        </div>
        <div class="stat-body">
          <p class="stat-value">{{ stats.notEligible }}</p>
          <p class="stat-label">Non éligibles</p>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-icon stat-icon--gray">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="20" height="20">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
            <polyline points="14 2 14 8 20 8"/>
          </svg>
        </div>
        <div class="stat-body">
          <p class="stat-value">{{ stats.draft }}</p>
          <p class="stat-label">Brouillons</p>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-icon stat-icon--teal">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="20" height="20">
            <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
          </svg>
        </div>
        <div class="stat-body">
          <p class="stat-value">{{ stats.conversionRate }}%</p>
          <p class="stat-label">Taux de conversion</p>
        </div>
      </div>
    </div>
    <div v-else class="stats-grid stats-grid--loading">
      <div v-for="i in 6" :key="i" class="stat-card stat-card--skeleton"></div>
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
          placeholder="Nom, téléphone du souscripteur…"
          @input="onSearchInput"
        />
      </div>

      <select v-model="categoryFilter" @change="load(1)" class="filter-select">
        <option value="">Tous les produits</option>
        <option value="health">Assurance Maladie</option>
        <option value="accident">Accidents</option>
        <option value="life">Décès / Vie</option>
        <option value="property">Habitation</option>
        <option value="professional">Professionnel</option>
      </select>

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

      <button v-if="search || statusFilter || categoryFilter" class="btn-reset" @click="resetFilters">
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
                <th>Produit</th>
                <th>Formule</th>
                <th>Couverture</th>
                <th>Statut</th>
                <th>Tentatives</th>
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
                  <span class="badge-product" :style="{ background: p.product.accentColor + '22', color: p.product.accentColor }">
                    {{ p.product.name }}
                  </span>
                </td>
                <td class="cell-muted">{{ p.formula.name }}</td>
                <td>
                  <span v-if="p.coverageType" class="badge-coverage">{{ coverageLabel(p.coverageType) }}</span>
                  <span v-else class="cell-muted">—</span>
                </td>
                <td>
                  <span class="badge-status" :class="`badge-status--${statusClass(p.status)}`">
                    <span class="badge-dot"></span>{{ statusLabel(p.status) }}
                  </span>
                </td>
                <td class="cell-muted cell-center">
                  <span v-if="p.paymentAttempts > 0" class="attempts-badge">{{ p.paymentAttempts }}</span>
                  <span v-else class="cell-muted">—</span>
                </td>
                <td class="cell-muted">{{ formatDate(p.updatedAt) }}</td>
                <td class="cell-action">
                  <RouterLink :to="`/admin/subscriptions/${p.id}`" class="btn-view">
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
          {{ search || statusFilter || categoryFilter ? 'Aucun prospect pour ces critères' : 'Aucun prospect' }}
        </p>
        <p class="empty-sub">
          Les personnes qui démarrent une souscription sans la finaliser apparaissent ici automatiquement.
        </p>
        <button v-if="search || statusFilter || categoryFilter" class="btn-reset-empty" @click="resetFilters">
          Effacer les filtres
        </button>
      </div>
    </div>

  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import api from '@/services/api';

// ── Types ─────────────────────────────────────────────────────────────────────

interface ProspectStats {
  total: number;
  pendingPayment: number;
  pendingMedical: number;
  draft: number;
  notEligible: number;
  thisMonth: number;
  conversionRate: number;
}

interface Prospect {
  id: string;
  subscriberName: string;
  subscriberPhone: string;
  coverageType: string | null;
  status: string;
  paymentAttempts: number;
  createdAt: string;
  updatedAt: string;
  product: { id: string; name: string; slug: string; category: string; accentColor: string };
  formula: { id: string; name: string };
}

// ── Constantes ────────────────────────────────────────────────────────────────

const STATUS_OPTIONS = [
  { value: '',                       label: 'Tous',              color: 'gray'   },
  { value: 'PENDING_PAYMENT',        label: 'En att. paiement',  color: 'orange' },
  { value: 'PENDING_MEDICAL_REVIEW', label: 'Avis médical',      color: 'indigo' },
  { value: 'DRAFT',                  label: 'Brouillon',         color: 'gray'   },
  { value: 'NOT_ELIGIBLE',           label: 'Non éligible',      color: 'red'    },
] as const;

const STATUS_META: Record<string, { label: string; cls: string }> = {
  DRAFT:                  { label: 'Brouillon',              cls: 'draft'    },
  PENDING_PAYMENT:        { label: 'En attente de paiement', cls: 'payment'  },
  PENDING_MEDICAL_REVIEW: { label: 'Avis médical requis',    cls: 'medical'  },
  NOT_ELIGIBLE:           { label: 'Non éligible',           cls: 'rejected' },
};

// ── State ─────────────────────────────────────────────────────────────────────

const list           = ref<Prospect[]>([]);
const meta           = ref<{ total: number; page: number; limit: number; totalPages: number } | null>(null);
const stats          = ref<ProspectStats | null>(null);
const page           = ref(1);
const loading        = ref(false);
const search         = ref('');
const statusFilter   = ref('');
const categoryFilter = ref('');
let   debounceTimer: ReturnType<typeof setTimeout> | null = null;

// ── Computed ──────────────────────────────────────────────────────────────────

const pagesToShow = computed(() => {
  if (!meta.value) return [];
  const cur = page.value, total = meta.value.totalPages;
  const pages: number[] = [];
  for (let i = Math.max(1, cur - 2); i <= Math.min(total, cur + 2); i++) pages.push(i);
  return pages;
});

// ── Actions ───────────────────────────────────────────────────────────────────

const load = async (p = 1) => {
  page.value    = p;
  loading.value = true;
  try {
    const res: any = await api.get('/admin/prospects', {
      params: {
        page:     p,
        limit:    20,
        search:   search.value      || undefined,
        status:   statusFilter.value   || undefined,
        category: categoryFilter.value || undefined,
      },
    });
    list.value = res.data ?? [];
    meta.value = res.meta ?? null;
  } finally {
    loading.value = false;
  }
};

const loadStats = async () => {
  try {
    const res: any = await api.get('/admin/prospects/stats');
    stats.value = res.data ?? null;
  } catch { /* silencieux */ }
};

const onSearchInput = () => {
  if (debounceTimer) clearTimeout(debounceTimer);
  debounceTimer = setTimeout(() => load(1), 350);
};

const setStatus = (s: string) => { statusFilter.value = s; load(1); };

const resetFilters = () => {
  search.value         = '';
  statusFilter.value   = '';
  categoryFilter.value = '';
  load(1);
};

// ── Helpers ───────────────────────────────────────────────────────────────────

const statusLabel = (s: string) => STATUS_META[s]?.label ?? s;
const statusClass = (s: string) => STATUS_META[s]?.cls   ?? 'default';

const coverageLabel = (type: string | null) => {
  const map: Record<string, string> = { individuelle: 'Individuelle', duo: 'Duo', famille: 'Famille' };
  return type ? (map[type] ?? type) : '—';
};

const formatDate = (date: string) =>
  new Date(date).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' });

// ── Init ──────────────────────────────────────────────────────────────────────

onMounted(() => { load(1); loadStats(); });
</script>

<style scoped>
.prospects-view { display: flex; flex-direction: column; gap: var(--space-6); }

/* ── Header ─────────────────────────────────────────────────────────────────── */
.page-header { display: flex; align-items: flex-start; gap: var(--space-4); flex-wrap: wrap; }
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
.stats-grid { display: grid; grid-template-columns: repeat(6, 1fr); gap: var(--space-4); }

.stat-card {
  background: var(--color-surface); border: 1px solid var(--color-border);
  border-radius: var(--radius-xl); padding: var(--space-4) var(--space-5);
  display: flex; align-items: center; gap: var(--space-3); box-shadow: var(--shadow-sm);
}

.stat-card--skeleton {
  min-height: 76px; animation: pulse 1.5s ease-in-out infinite;
  background: linear-gradient(90deg, var(--color-border) 25%, var(--color-bg) 50%, var(--color-border) 75%);
  background-size: 200% 100%;
}
@keyframes pulse { 0%,100% { background-position: 0% 50%; } 50% { background-position: 100% 50%; } }

.stat-icon {
  width: 40px; height: 40px; border-radius: var(--radius-lg);
  display: flex; align-items: center; justify-content: center; flex-shrink: 0;
}
.stat-icon--blue   { background: rgba(0,75,156,0.1);    color: #004B9C; }
.stat-icon--orange { background: rgba(249,115,22,0.1);  color: #EA580C; }
.stat-icon--indigo { background: rgba(99,102,241,0.1);  color: #4F46E5; }
.stat-icon--red    { background: rgba(239,68,68,0.1);   color: #DC2626; }
.stat-icon--gray   { background: rgba(107,114,128,0.1); color: #6B7280; }
.stat-icon--teal   { background: rgba(20,184,166,0.1);  color: #0D9488; }

.stat-body { min-width: 0; }
.stat-value { font-size: var(--text-xl); font-weight: var(--font-bold); color: var(--color-text); margin: 0 0 2px 0; }
.stat-label { font-size: var(--text-xs); color: var(--color-text-muted); margin: 0; white-space: nowrap; }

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
  min-width: 240px;
}
.search-icon { flex-shrink: 0; color: var(--color-text-muted); }
.search-input {
  flex: 1; border: none; background: none; outline: none;
  font-size: var(--text-sm); color: var(--color-text); font-family: var(--font-sans);
}
.search-input::placeholder { color: var(--color-text-muted); }

.filter-select {
  padding: var(--space-2) var(--space-3); border-radius: var(--radius-lg);
  border: 1px solid var(--color-border); background: var(--color-bg);
  font-size: var(--text-sm); color: var(--color-text); font-family: var(--font-sans);
  cursor: pointer; outline: none;
}
.filter-select:focus { border-color: var(--color-primary); }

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
.filter-tab--active { background: var(--color-primary); color: white; border-color: var(--color-primary); }
.filter-tab--active .filter-dot { background: rgba(255,255,255,0.8); }

.filter-dot { width: 7px; height: 7px; border-radius: 50%; }
.filter-dot--gray   { background: #9CA3AF; }
.filter-dot--orange { background: #F97316; }
.filter-dot--indigo { background: #6366F1; }
.filter-dot--red    { background: #EF4444; }

.btn-reset {
  padding: var(--space-2) var(--space-3); border-radius: var(--radius-lg);
  border: 1px solid var(--color-border); background: var(--color-bg);
  font-size: var(--text-xs); color: var(--color-text-muted);
  cursor: pointer; font-family: var(--font-sans); transition: all var(--transition-fast); white-space: nowrap;
}
.btn-reset:hover { border-color: #ef4444; color: #ef4444; }

/* ── Table ───────────────────────────────────────────────────────────────────── */
.table-card {
  background: var(--color-surface); border-radius: var(--radius-xl);
  border: 1px solid var(--color-border); box-shadow: var(--shadow-sm); overflow: hidden;
}
.results-bar {
  display: flex; align-items: center; padding: var(--space-4) var(--space-6);
  border-bottom: 1px solid var(--color-border);
}
.results-count { font-size: var(--text-sm); color: var(--color-text-muted); }

.table-scroll { overflow-x: auto; }
.data-table { width: 100%; border-collapse: collapse; min-width: 800px; }
.data-table th {
  background: var(--color-bg); padding: var(--space-3) var(--space-4);
  font-size: var(--text-xs); font-weight: var(--font-semibold); color: var(--color-text-muted);
  text-transform: uppercase; letter-spacing: 0.05em; text-align: left;
  border-bottom: 1px solid var(--color-border);
}
.data-table td { padding: var(--space-4); border-bottom: 1px solid var(--color-border); vertical-align: middle; }
.table-row:hover td { background: var(--color-bg); }
.data-table tbody tr:last-child td { border-bottom: none; }
.col-action { width: 80px; text-align: center; }
.cell-action { text-align: center; }
.cell-center { text-align: center; }

.cell-name  { font-size: var(--text-sm); font-weight: var(--font-semibold); color: var(--color-text); margin: 0 0 2px 0; }
.cell-sub   { font-size: var(--text-xs); color: var(--color-text-muted); margin: 0; }
.cell-muted { font-size: var(--text-sm); color: var(--color-text-muted); }

/* ── Badges ──────────────────────────────────────────────────────────────────── */
.badge-product {
  display: inline-block; padding: 3px 9px; border-radius: 999px;
  font-size: var(--text-xs); font-weight: var(--font-semibold);
}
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
.badge-status--draft    { background: rgba(107,114,128,0.1); color: #6B7280; }
.badge-status--payment  { background: rgba(249,115,22,0.12); color: #EA580C; }
.badge-status--medical  { background: rgba(99,102,241,0.12); color: #4F46E5; }
.badge-status--rejected { background: rgba(239,68,68,0.1);   color: #DC2626; }
.badge-status--default  { background: rgba(148,163,184,0.1); color: #64748B; }

.attempts-badge {
  display: inline-flex; align-items: center; justify-content: center;
  min-width: 22px; height: 22px; border-radius: 999px; padding: 0 6px;
  background: rgba(249,115,22,0.12); color: #EA580C;
  font-size: var(--text-xs); font-weight: var(--font-bold);
}

.btn-view {
  display: inline-flex; align-items: center; gap: 4px;
  padding: 6px 14px; border-radius: var(--radius-lg);
  background: var(--color-primary); color: white;
  font-size: var(--text-xs); font-weight: var(--font-semibold);
  text-decoration: none; transition: opacity var(--transition-fast); white-space: nowrap;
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
  font-family: var(--font-sans); font-weight: var(--font-semibold); transition: all var(--transition-fast);
}
.page-btn:hover:not(:disabled) { border-color: var(--color-primary); color: var(--color-primary); }
.page-btn--active { background: var(--color-primary); color: white; border-color: var(--color-primary); }
.page-btn:disabled { opacity: 0.4; cursor: not-allowed; }

/* ── Loading / Empty ─────────────────────────────────────────────────────────── */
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
.empty-icon   { color: var(--color-text-muted); opacity: 0.4; }
.empty-title  { font-size: var(--text-base); font-weight: var(--font-semibold); color: var(--color-text-muted); margin: 0; }
.empty-sub    { font-size: var(--text-sm); color: var(--color-text-muted); margin: 0; max-width: 420px; line-height: 1.6; }
.btn-reset-empty {
  margin-top: var(--space-2); padding: var(--space-2) var(--space-4);
  border-radius: var(--radius-lg); border: 1px solid var(--color-border);
  background: var(--color-surface); font-size: var(--text-sm); color: var(--color-primary);
  cursor: pointer; font-family: var(--font-sans); font-weight: var(--font-medium); transition: all var(--transition-fast);
}
.btn-reset-empty:hover { background: var(--color-primary); color: white; }

/* ── Responsive ──────────────────────────────────────────────────────────────── */
@media (max-width: 1280px) { .stats-grid { grid-template-columns: repeat(3, 1fr); } }
@media (max-width: 768px)  { .stats-grid { grid-template-columns: repeat(2, 1fr); } }
</style>
