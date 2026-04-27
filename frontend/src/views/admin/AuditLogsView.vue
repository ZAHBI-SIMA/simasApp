<template>
  <div class="audit-view">
    <!-- En-tête -->
    <header class="page-header">
      <div>
        <h1 class="page-title">Journal d'activité</h1>
        <p class="page-subtitle">
          Historique des connexions et actions effectuées sur la plateforme.
        </p>
      </div>
      <button
        type="button"
        class="btn-export"
        @click="refresh"
        :disabled="loading"
        :aria-label="loading ? 'Chargement en cours' : 'Rafraîchir le journal'"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16">
          <polyline points="23 4 23 10 17 10"></polyline>
          <polyline points="1 20 1 14 7 14"></polyline>
          <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"></path>
        </svg>
        Rafraîchir
      </button>
    </header>

    <!-- KPIs rapides -->
    <section class="kpi-row" aria-label="Statistiques journal">
      <article class="kpi-card">
        <span class="kpi-label">Total évènements</span>
        <strong class="kpi-value">{{ fmtNumber(meta.total) }}</strong>
      </article>
      <article class="kpi-card kpi-card--ok">
        <span class="kpi-label">Connexions réussies</span>
        <strong class="kpi-value">{{ fmtNumber(stats.loginSuccess) }}</strong>
      </article>
      <article class="kpi-card kpi-card--warn">
        <span class="kpi-label">Connexions échouées</span>
        <strong class="kpi-value">{{ fmtNumber(stats.loginFailed) }}</strong>
      </article>
      <article class="kpi-card kpi-card--info">
        <span class="kpi-label">Actions (24h)</span>
        <strong class="kpi-value">{{ fmtNumber(stats.last24h) }}</strong>
      </article>
    </section>

    <!-- Filtres -->
    <section class="filters-bar" aria-label="Filtres du journal">
      <div class="search-wrapper">
        <svg class="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="11" cy="11" r="8"></circle>
          <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
        </svg>
        <input
          v-model="filters.search"
          type="search"
          class="search-input"
          placeholder="Rechercher (acteur, IP, agent…)"
          @input="onSearchInput"
        />
      </div>

      <select v-model="filters.actorType" class="filter-select" @change="load(1)">
        <option value="">Tous les acteurs</option>
        <option v-for="t in facets.actorTypes" :key="t" :value="t">{{ humanActorType(t) }}</option>
      </select>

      <select v-model="filters.action" class="filter-select" @change="load(1)">
        <option value="">Toutes les actions</option>
        <option v-for="a in facets.actions" :key="a" :value="a">{{ humanAction(a) }}</option>
      </select>

      <select v-model="filters.resource" class="filter-select" @change="load(1)">
        <option value="">Toutes les ressources</option>
        <option v-for="r in facets.resources" :key="r" :value="r">{{ r }}</option>
      </select>

      <div class="date-range">
        <input type="date" v-model="filters.dateFrom" class="date-input" @change="load(1)" />
        <span class="date-arrow">→</span>
        <input type="date" v-model="filters.dateTo" class="date-input" @change="load(1)" />
      </div>

      <button v-if="hasFilters" type="button" class="btn-reset" @click="resetFilters">
        Réinitialiser
      </button>
    </section>

    <!-- Tableau -->
    <section class="table-card">
      <div v-if="loading && items.length === 0" class="state state--loading">
        <div class="loader"></div>
        <p>Chargement du journal…</p>
      </div>

      <div v-else-if="error" class="state state--error" role="alert">
        <span class="state-icon">⚠</span>
        <p>{{ error }}</p>
      </div>

      <div v-else-if="items.length === 0" class="state state--empty">
        <span class="state-icon">📭</span>
        <p>Aucun évènement à afficher avec ces filtres.</p>
      </div>

      <div v-else class="table-wrapper">
        <table class="data-table">
          <thead>
            <tr>
              <th>Date &amp; heure</th>
              <th>Acteur</th>
              <th>Type</th>
              <th>Action</th>
              <th>Ressource</th>
              <th>Adresse IP</th>
              <th>Détails</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="log in items" :key="log.id">
              <td class="cell-date">{{ fmtDateTime(log.createdAt) }}</td>
              <td class="cell-actor">
                <div class="actor-name">{{ log.actorName || formatActorId(log.actorId) }}</div>
                <div class="actor-id" v-if="log.actorIdentifier">{{ log.actorIdentifier }}</div>
              </td>
              <td>
                <span class="badge" :class="`badge-actor-${log.actorType}`">
                  {{ humanActorType(log.actorType) }}
                </span>
              </td>
              <td>
                <span class="badge" :class="actionBadgeClass(log.action)">
                  {{ humanAction(log.action) }}
                </span>
              </td>
              <td>
                <span class="resource-tag">{{ log.resource }}</span>
                <span v-if="log.resourceId" class="resource-id" :title="log.resourceId">
                  #{{ log.resourceId.slice(-6) }}
                </span>
              </td>
              <td class="cell-ip">{{ log.ipAddress || '—' }}</td>
              <td class="cell-meta">
                <button
                  v-if="log.metadata"
                  type="button"
                  class="meta-toggle"
                  @click="toggleDetails(log.id)"
                  :aria-expanded="openId === log.id"
                >
                  {{ openId === log.id ? 'Masquer' : 'Voir' }}
                </button>
                <span v-else>—</span>
              </td>
            </tr>
            <template v-for="log in items" :key="`d-${log.id}`">
              <tr v-if="openId === log.id && log.metadata" class="meta-row">
                <td colspan="7">
                  <div class="meta-block">
                    <div v-if="log.userAgent" class="meta-line">
                      <span class="meta-key">User-Agent :</span>
                      <span class="meta-val">{{ log.userAgent }}</span>
                    </div>
                    <pre class="meta-json">{{ JSON.stringify(log.metadata, null, 2) }}</pre>
                  </div>
                </td>
              </tr>
            </template>
          </tbody>
        </table>
      </div>
    </section>

    <!-- Pagination -->
    <nav v-if="meta.totalPages > 1" class="pagination" aria-label="Pagination">
      <button
        type="button"
        class="page-btn"
        :disabled="meta.page <= 1"
        @click="load(meta.page - 1)"
      >
        ← Précédent
      </button>
      <span class="page-info">
        Page {{ meta.page }} / {{ meta.totalPages }} — {{ fmtNumber(meta.total) }} évènement{{ meta.total > 1 ? 's' : '' }}
      </span>
      <button
        type="button"
        class="page-btn"
        :disabled="meta.page >= meta.totalPages"
        @click="load(meta.page + 1)"
      >
        Suivant →
      </button>
    </nav>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue';
import {
  adminService,
  type AuditLog,
  type AuditLogFacets,
  type AuditActorType,
} from '@/services/admin.service';

// ── State ────────────────────────────────────────────────────────────────────
const loading = ref(false);
const error = ref('');
const items = ref<AuditLog[]>([]);
const openId = ref<string | null>(null);

const meta = reactive({ total: 0, page: 1, limit: 25, totalPages: 1 });

const facets = reactive<AuditLogFacets>({
  actions: [],
  resources: [],
  actorTypes: [],
});

const filters = reactive({
  search: '',
  actorType: '' as AuditActorType | '',
  action: '',
  resource: '',
  dateFrom: '',
  dateTo: '',
});

const stats = reactive({
  loginSuccess: 0,
  loginFailed: 0,
  last24h: 0,
});

const hasFilters = computed(
  () =>
    !!filters.search ||
    !!filters.actorType ||
    !!filters.action ||
    !!filters.resource ||
    !!filters.dateFrom ||
    !!filters.dateTo,
);

// ── Loaders ──────────────────────────────────────────────────────────────────
const load = async (page = 1) => {
  loading.value = true;
  error.value = '';
  try {
    const res = await adminService.listAuditLogs({
      page,
      limit: meta.limit,
      actorType: filters.actorType || undefined,
      action: filters.action || undefined,
      resource: filters.resource || undefined,
      search: filters.search || undefined,
      dateFrom: filters.dateFrom || undefined,
      dateTo: filters.dateTo || undefined,
    });
    items.value = res.data;
    meta.total = res.meta.total;
    meta.page = res.meta.page;
    meta.limit = res.meta.limit;
    meta.totalPages = res.meta.totalPages;
    refreshKpis();
  } catch (e: any) {
    error.value = e?.message || 'Impossible de charger le journal';
  } finally {
    loading.value = false;
  }
};

const loadFacets = async () => {
  try {
    const res = await adminService.getAuditLogFacets();
    facets.actions = res.data.actions;
    facets.resources = res.data.resources;
    facets.actorTypes = res.data.actorTypes;
  } catch {
    /* facets non bloquants */
  }
};

const refreshKpis = async () => {
  try {
    const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
    const [okRes, koRes, dayRes] = await Promise.all([
      adminService.listAuditLogs({ action: 'LOGIN_SUCCESS', limit: 1 }),
      adminService.listAuditLogs({ action: 'LOGIN_FAILED', limit: 1 }),
      adminService.listAuditLogs({ dateFrom: yesterday.slice(0, 10), limit: 1 }),
    ]);
    stats.loginSuccess = okRes.meta.total;
    stats.loginFailed = koRes.meta.total;
    stats.last24h = dayRes.meta.total;
  } catch {
    /* KPIs non bloquants */
  }
};

const refresh = () => load(meta.page);

const resetFilters = () => {
  filters.search = '';
  filters.actorType = '';
  filters.action = '';
  filters.resource = '';
  filters.dateFrom = '';
  filters.dateTo = '';
  load(1);
};

const toggleDetails = (id: string) => {
  openId.value = openId.value === id ? null : id;
};

// Search debounce
let searchTimer: ReturnType<typeof setTimeout> | null = null;
const onSearchInput = () => {
  if (searchTimer) clearTimeout(searchTimer);
  searchTimer = setTimeout(() => load(1), 350);
};

// ── Formatters ───────────────────────────────────────────────────────────────
const dtFmt = new Intl.DateTimeFormat('fr-FR', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});
const fmtDateTime = (iso: string) => dtFmt.format(new Date(iso));
const fmtNumber = (n: number) => new Intl.NumberFormat('fr-FR').format(n);

const formatActorId = (id: string) => {
  if (id === 'anonymous') return 'Anonyme';
  return id.length > 12 ? `${id.slice(0, 6)}…${id.slice(-4)}` : id;
};

const ACTOR_LABELS: Record<string, string> = {
  client: 'Client',
  admin: 'Administrateur',
  gestionnaire: 'Gestionnaire',
  partenaire: 'Partenaire',
  anonymous: 'Anonyme',
};
const humanActorType = (t: string) => ACTOR_LABELS[t] || t;

const ACTION_LABELS: Record<string, string> = {
  LOGIN_SUCCESS: 'Connexion réussie',
  LOGIN_FAILED: 'Connexion échouée',
  LOGOUT: 'Déconnexion',
};
const humanAction = (a: string) => {
  if (ACTION_LABELS[a]) return ACTION_LABELS[a];
  // CREATE_PRODUCTS -> Création produits
  return a
    .split('_')
    .map((w) => w[0] + w.slice(1).toLowerCase())
    .join(' ')
    .replace(/^Create /, 'Création ')
    .replace(/^Update /, 'Mise à jour ')
    .replace(/^Delete /, 'Suppression ')
    .replace(/^Toggle /, 'Bascule ');
};

const actionBadgeClass = (action: string) => {
  if (action.includes('LOGIN_SUCCESS')) return 'badge-success';
  if (action.includes('LOGIN_FAILED')) return 'badge-error';
  if (action.startsWith('CREATE')) return 'badge-create';
  if (action.startsWith('UPDATE')) return 'badge-update';
  if (action.startsWith('DELETE')) return 'badge-error';
  if (action.startsWith('TOGGLE')) return 'badge-info';
  return 'badge-neutral';
};

// ── Init ────────────────────────────────────────────────────────────────────
onMounted(async () => {
  await Promise.all([loadFacets(), load(1)]);
});
</script>

<style scoped>
.audit-view {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  animation: fadeIn var(--transition-normal) ease;
}

/* ── Header */
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: var(--space-4);
  flex-wrap: wrap;
}
.page-title {
  margin: 0;
  font-size: 1.5rem;
  font-weight: var(--font-bold);
  color: #004B9C;
}
.page-subtitle {
  margin: var(--space-1) 0 0;
  color: var(--color-text-secondary);
  font-size: var(--text-sm);
}

.btn-export {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-2) var(--space-4);
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  color: var(--color-text);
  font-size: var(--text-sm);
  font-weight: var(--font-semibold);
  cursor: pointer;
  transition: all var(--transition-fast);
}
.btn-export:hover:not(:disabled) {
  background: var(--color-primary-light);
  border-color: var(--color-primary);
  color: var(--color-primary);
}
.btn-export:disabled { opacity: 0.5; cursor: not-allowed; }

/* ── KPIs */
.kpi-row {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: var(--space-4);
}
.kpi-card {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  padding: var(--space-4);
  display: flex;
  flex-direction: column;
  gap: 4px;
  border-left: 4px solid var(--color-primary);
}
.kpi-card--ok   { border-left-color: #059669; }
.kpi-card--warn { border-left-color: #DC2626; }
.kpi-card--info { border-left-color: #7C3AED; }
.kpi-label { font-size: var(--text-xs); color: var(--color-text-secondary); }
.kpi-value { font-size: 1.4rem; font-weight: var(--font-bold); color: var(--color-text); }

/* ── Filters */
.filters-bar {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  padding: var(--space-3) var(--space-4);
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-3);
  align-items: center;
}
.search-wrapper { position: relative; flex: 1; min-width: 220px; }
.search-icon {
  position: absolute; left: 10px; top: 50%; transform: translateY(-50%);
  width: 16px; height: 16px; color: var(--color-text-secondary);
}
.search-input {
  width: 100%; padding: 8px 12px 8px 34px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  font-size: var(--text-sm);
  background: var(--color-bg);
}
.search-input:focus { outline: none; border-color: var(--color-primary); box-shadow: 0 0 0 3px rgba(0, 75, 156, 0.12); }

.filter-select, .date-input {
  padding: 8px 10px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-bg);
  font-size: var(--text-sm);
  color: var(--color-text);
  min-width: 150px;
}
.date-range { display: inline-flex; align-items: center; gap: var(--space-2); }
.date-arrow { color: var(--color-text-secondary); font-size: var(--text-sm); }

.btn-reset {
  padding: 8px 14px;
  background: transparent;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  color: var(--color-text-secondary);
  font-size: var(--text-sm);
  cursor: pointer;
}
.btn-reset:hover { background: var(--color-primary-light); color: var(--color-primary); }

/* ── Table */
.table-card {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  overflow: hidden;
}
.table-wrapper { overflow-x: auto; }
.data-table {
  width: 100%;
  border-collapse: collapse;
  font-size: var(--text-sm);
}
.data-table th {
  background: var(--color-bg);
  text-align: left;
  padding: var(--space-3) var(--space-4);
  font-weight: var(--font-semibold);
  color: var(--color-text-secondary);
  font-size: var(--text-xs);
  text-transform: uppercase;
  letter-spacing: 0.04em;
  border-bottom: 1px solid var(--color-border);
  white-space: nowrap;
}
.data-table td {
  padding: var(--space-3) var(--space-4);
  border-bottom: 1px solid var(--color-border);
  vertical-align: top;
}
.data-table tr:last-child td { border-bottom: none; }
.data-table tr:hover { background: var(--color-bg); }

.cell-date { color: var(--color-text); white-space: nowrap; font-variant-numeric: tabular-nums; }
.cell-ip   { font-family: var(--font-mono, monospace); font-size: var(--text-xs); color: var(--color-text-secondary); }
.cell-actor .actor-name { font-weight: var(--font-medium); color: var(--color-text); }
.cell-actor .actor-id   { font-size: 11px; color: var(--color-text-secondary); margin-top: 2px; }

.resource-tag { font-weight: var(--font-medium); color: var(--color-text); }
.resource-id  { margin-left: 6px; font-size: 11px; color: var(--color-text-secondary); font-family: var(--font-mono, monospace); }

.meta-toggle {
  background: transparent;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  padding: 4px 10px;
  font-size: var(--text-xs);
  color: var(--color-primary);
  cursor: pointer;
  transition: all var(--transition-fast);
}
.meta-toggle:hover { background: var(--color-primary-light); border-color: var(--color-primary); }

.meta-row td { background: var(--color-bg); padding: var(--space-3) var(--space-4); }
.meta-block {
  display: flex; flex-direction: column; gap: var(--space-2);
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  padding: var(--space-3);
}
.meta-line { display: flex; gap: var(--space-2); flex-wrap: wrap; }
.meta-key  { font-weight: var(--font-semibold); color: var(--color-text); font-size: var(--text-xs); }
.meta-val  { color: var(--color-text-secondary); font-size: var(--text-xs); word-break: break-all; }
.meta-json {
  margin: 0;
  background: #1F2937;
  color: #D1FAE5;
  padding: var(--space-3);
  border-radius: var(--radius-md);
  font-size: 11px;
  overflow-x: auto;
  font-family: var(--font-mono, monospace);
  line-height: 1.4;
}

/* ── Badges */
.badge {
  display: inline-block;
  padding: 3px 10px;
  border-radius: var(--radius-full, 999px);
  font-size: 11px;
  font-weight: var(--font-semibold);
  white-space: nowrap;
}
.badge-success { background: #D1FAE5; color: #065F46; }
.badge-error   { background: #FEE2E2; color: #991B1B; }
.badge-create  { background: #DBEAFE; color: #1E40AF; }
.badge-update  { background: #FEF3C7; color: #92400E; }
.badge-info    { background: #EDE9FE; color: #5B21B6; }
.badge-neutral { background: #F1F5F9; color: #334155; }

.badge-actor-admin       { background: #DBEAFE; color: #1E40AF; }
.badge-actor-client      { background: #D1FAE5; color: #065F46; }
.badge-actor-gestionnaire{ background: #FEF3C7; color: #92400E; }
.badge-actor-partenaire  { background: #EDE9FE; color: #5B21B6; }
.badge-actor-anonymous   { background: #FEE2E2; color: #991B1B; }

/* ── Pagination */
.pagination {
  display: flex; justify-content: center; align-items: center; gap: var(--space-3);
  padding: var(--space-3);
}
.page-btn {
  padding: 8px 16px;
  border: 1px solid var(--color-border);
  background: var(--color-surface);
  border-radius: var(--radius-md);
  font-size: var(--text-sm);
  cursor: pointer;
  color: var(--color-text);
}
.page-btn:hover:not(:disabled) {
  background: var(--color-primary-light);
  border-color: var(--color-primary);
  color: var(--color-primary);
}
.page-btn:disabled { opacity: 0.5; cursor: not-allowed; }
.page-info { font-size: var(--text-sm); color: var(--color-text-secondary); }

/* ── States */
.state {
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  gap: var(--space-3); padding: var(--space-8) var(--space-4);
  color: var(--color-text-secondary);
}
.state-icon { font-size: 2rem; }
.state p { margin: 0; font-size: var(--text-sm); }
.loader {
  width: 32px; height: 32px;
  border: 3px solid var(--gray-200, #E5E7EB);
  border-top-color: var(--color-primary);
  border-radius: 50%;
  animation: spin 1s linear infinite;
}
.state--error { color: var(--color-error, #DC2626); }

@keyframes spin { to { transform: rotate(360deg); } }
@keyframes fadeIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }

/* ── Responsive */
@media (max-width: 1024px) {
  .kpi-row { grid-template-columns: repeat(2, 1fr); }
}
@media (max-width: 720px) {
  .kpi-row { grid-template-columns: 1fr; }
  .filters-bar { flex-direction: column; align-items: stretch; }
  .search-wrapper, .filter-select, .date-range { width: 100%; }
}
</style>
