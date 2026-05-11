<template>
  <div class="sinistres-view">

    <!-- Filtres -->
    <div class="filters-bar">
      <div class="search-wrap">
        <svg class="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
        </svg>
        <input v-model="search" type="search" placeholder="N° sinistre, contrat, client…"
          class="search-input" @input="debounceLoad" />
      </div>
      <div class="status-tabs">
        <button
          v-for="tab in TABS" :key="tab.value"
          class="tab-btn" :class="{ 'tab-btn--active': activeStatus === tab.value }"
          @click="setStatus(tab.value)"
        >
          {{ tab.label }}
          <span class="tab-badge" :class="tab.cls">{{ tab.count }}</span>
        </button>
      </div>
    </div>

    <!-- Table -->
    <div class="table-card">
      <div v-if="loading" class="table-loading">
        <div class="loader-spin"></div><span>Chargement…</span>
      </div>

      <template v-else-if="list.length > 0">
        <div class="results-info">{{ meta?.total }} sinistre{{ (meta?.total ?? 0) > 1 ? 's' : '' }}</div>
        <table class="data-table">
          <thead>
            <tr>
              <th>N° Sinistre</th>
              <th>Client</th>
              <th>N° Contrat</th>
              <th>Nature</th>
              <th>Date incident</th>
              <th>Statut</th>
              <th class="col-action">Action</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="c in list" :key="c.id">
              <td><span class="mono">{{ c.claimNumber }}</span></td>
              <td>
                <p class="cell-name">{{ c.client?.fullName ?? '—' }}</p>
                <p class="cell-sub">{{ c.client?.phone ?? '' }}</p>
              </td>
              <td><span class="mono">{{ c.contractNumber }}</span></td>
              <td class="cell-muted">{{ c.nature }}</td>
              <td class="cell-muted">{{ formatDate(c.incidentDate) }}</td>
              <td><span class="status-badge" :class="statusCls(c.status)">{{ statusLabel(c.status) }}</span></td>
              <td>
                <RouterLink :to="`/gestionnaire/sinistres/${c.id}`" class="btn-view">Traiter</RouterLink>
              </td>
            </tr>
          </tbody>
        </table>

        <div v-if="meta && meta.totalPages > 1" class="pagination">
          <button class="page-btn" :disabled="page === 1" @click="load(page - 1)">‹</button>
          <button v-for="p in pages" :key="p" class="page-btn" :class="{ 'page-btn--active': p === page }" @click="load(p)">{{ p }}</button>
          <button class="page-btn" :disabled="page === meta.totalPages" @click="load(page + 1)">›</button>
        </div>
      </template>

      <div v-else class="table-empty">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" width="48" height="48">
          <path d="M9 12h6m-3-3v6M12 22C6.48 22 2 17.52 2 12S6.48 2 12 2s10 4.48 10 10-4.48 10-10 10z"/>
        </svg>
        <p>Aucun sinistre pour ce filtre</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { gestionnaireService, type Claim, type ClaimStatus } from '@/services/gestionnaire.service';

const list   = ref<Claim[]>([]);
const meta   = ref<{ total: number; page: number; limit: number; totalPages: number } | null>(null);
const page   = ref(1);
const loading = ref(false);
const search  = ref('');
const activeStatus = ref<string>('');

const counts = ref({ declared: 0, under_review: 0, validated: 0, rejected: 0, compensated: 0 });

const TABS = computed(() => [
  { value: '',                label: 'Tous',            cls: 'badge--neutral', count: meta.value?.total ?? 0 },
  { value: 'DECLARED',       label: 'Déclarés',        cls: 'badge--warning', count: counts.value.declared },
  { value: 'UNDER_REVIEW',   label: 'En révision',     cls: 'badge--blue',    count: counts.value.under_review },
  { value: 'VALIDATED',      label: 'Validés',         cls: 'badge--success', count: counts.value.validated },
  { value: 'REJECTED',       label: 'Rejetés',         cls: 'badge--danger',  count: counts.value.rejected },
  { value: 'COMPENSATED',    label: 'Compensés',       cls: 'badge--purple',  count: counts.value.compensated },
]);

const pages = computed(() => {
  if (!meta.value) return [];
  const cur = page.value; const t = meta.value.totalPages;
  const arr: number[] = [];
  for (let i = Math.max(1, cur - 2); i <= Math.min(t, cur + 2); i++) arr.push(i);
  return arr;
});

let debounceTimer: ReturnType<typeof setTimeout> | null = null;
const debounceLoad = () => {
  if (debounceTimer) clearTimeout(debounceTimer);
  debounceTimer = setTimeout(() => load(1), 400);
};

const load = async (p = 1) => {
  page.value  = p;
  loading.value = true;
  try {
    const res: any = await gestionnaireService.listClaims({
      page: p, limit: 15,
      status: activeStatus.value || undefined,
      search: search.value || undefined,
    });
    list.value = res.data ?? [];
    meta.value = res.meta ?? null;
  } finally {
    loading.value = false;
  }
};

const loadCounts = async () => {
  try {
    const statuses: ClaimStatus[] = ['DECLARED', 'UNDER_REVIEW', 'VALIDATED', 'REJECTED', 'COMPENSATED'];
    const results = await Promise.all(
      statuses.map((s) => gestionnaireService.listClaims({ page: 1, limit: 1, status: s }))
    );
    counts.value.declared    = (results[0] as any).meta?.total ?? 0;
    counts.value.under_review= (results[1] as any).meta?.total ?? 0;
    counts.value.validated   = (results[2] as any).meta?.total ?? 0;
    counts.value.rejected    = (results[3] as any).meta?.total ?? 0;
    counts.value.compensated = (results[4] as any).meta?.total ?? 0;
  } catch { /* non-bloquant */ }
};

const setStatus = (s: string) => { activeStatus.value = s; load(1); };

const statusLabel = (s: ClaimStatus) => ({
  DECLARED: 'Déclaré', UNDER_REVIEW: 'En révision', MISSING_DOCUMENTS: 'Docs manquants',
  VALIDATED: 'Validé', REJECTED: 'Rejeté', COMPENSATED: 'Compensé',
}[s] ?? s);

const statusCls = (s: ClaimStatus) => ({
  DECLARED: 'sb--warning', UNDER_REVIEW: 'sb--blue', MISSING_DOCUMENTS: 'sb--orange',
  VALIDATED: 'sb--success', REJECTED: 'sb--danger', COMPENSATED: 'sb--purple',
}[s] ?? '');

const formatDate = (d: string) =>
  new Date(d).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' });

onMounted(() => Promise.all([load(), loadCounts()]));
</script>

<style scoped>
.sinistres-view { display: flex; flex-direction: column; gap: var(--space-6); }

.filters-bar {
  display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-4);
}

.search-wrap {
  position: relative; flex: 1; min-width: 220px; max-width: 340px;
}
.search-icon {
  position: absolute; left: 12px; top: 50%; transform: translateY(-50%);
  color: var(--color-text-muted); width: 16px; height: 16px; pointer-events: none;
}
.search-input {
  width: 100%; padding: var(--space-2) var(--space-3) var(--space-2) 38px;
  border: 1.5px solid var(--color-border); border-radius: var(--radius-lg);
  font-size: var(--text-sm); font-family: var(--font-sans);
  background: var(--color-surface); color: var(--color-text);
  transition: border-color var(--transition-fast);
}
.search-input:focus { outline: none; border-color: var(--color-primary); }

.status-tabs { display: flex; flex-wrap: wrap; gap: var(--space-2); }
.tab-btn {
  display: flex; align-items: center; gap: var(--space-2);
  padding: var(--space-2) var(--space-3);
  border: 1.5px solid var(--color-border); background: var(--color-surface);
  border-radius: var(--radius-lg); font-size: var(--text-sm);
  color: var(--color-text-muted); cursor: pointer; font-family: var(--font-sans);
  transition: all var(--transition-fast);
}
.tab-btn--active { background: var(--color-primary); color: white; border-color: var(--color-primary); }
.tab-badge { font-size: 11px; font-weight: var(--font-bold); padding: 1px 7px; border-radius: 999px; background: rgba(0,0,0,0.08); }
.badge--warning { background: rgba(245,158,11,0.15); color: #B45309; }
.badge--blue    { background: rgba(59,130,246,0.15); color: #1D4ED8; }
.badge--success { background: rgba(16,185,129,0.15); color: #059669; }
.badge--danger  { background: rgba(239,68,68,0.15);  color: #B91C1C; }
.badge--purple  { background: rgba(139,92,246,0.15); color: #6D28D9; }
.badge--neutral { background: rgba(107,114,128,0.1); color: #6B7280; }

.table-card {
  background: var(--color-surface); border-radius: var(--radius-xl);
  border: 1px solid var(--color-border); box-shadow: var(--shadow-sm); overflow: hidden;
}
.results-info { padding: var(--space-4) var(--space-6); font-size: var(--text-sm); color: var(--color-text-muted); border-bottom: 1px solid var(--color-border); }
.data-table { width: 100%; border-collapse: collapse; }
.data-table th {
  background: var(--color-bg); padding: var(--space-3) var(--space-4);
  font-size: var(--text-xs); font-weight: var(--font-semibold);
  color: var(--color-text-muted); text-transform: uppercase; letter-spacing: .05em;
  text-align: left; border-bottom: 1px solid var(--color-border);
}
.data-table td { padding: var(--space-4); border-bottom: 1px solid var(--color-border); vertical-align: middle; }
.data-table tbody tr:hover { background: var(--color-bg); }
.data-table tbody tr:last-child td { border-bottom: none; }
.col-action { width: 80px; }

.mono { font-family: monospace; font-size: var(--text-xs); font-weight: var(--font-bold); color: #004B9C; background: rgba(0,75,156,0.08); padding: 2px 8px; border-radius: 999px; }
.cell-name { font-size: var(--text-sm); font-weight: var(--font-semibold); color: var(--color-text); margin: 0 0 2px 0; }
.cell-sub  { font-size: var(--text-xs); color: var(--color-text-muted); margin: 0; }
.cell-muted { font-size: var(--text-sm); color: var(--color-text-muted); }

.status-badge { display: inline-block; padding: 3px 10px; border-radius: 999px; font-size: 11px; font-weight: var(--font-semibold); }
.sb--warning { background: rgba(245,158,11,0.12); color: #B45309; }
.sb--blue    { background: rgba(59,130,246,0.12); color: #1D4ED8; }
.sb--orange  { background: rgba(249,115,22,0.12); color: #C2410C; }
.sb--success { background: rgba(16,185,129,0.12); color: #059669; }
.sb--danger  { background: rgba(239,68,68,0.12);  color: #B91C1C; }
.sb--purple  { background: rgba(139,92,246,0.12); color: #6D28D9; }

.btn-view {
  display: inline-flex; align-items: center; padding: var(--space-2) var(--space-4);
  background: var(--color-primary); color: white; border-radius: var(--radius-lg);
  font-size: var(--text-xs); font-weight: var(--font-semibold); text-decoration: none;
  transition: opacity var(--transition-fast);
}
.btn-view:hover { opacity: 0.85; }

.pagination {
  display: flex; align-items: center; justify-content: center; gap: var(--space-1); padding: var(--space-4);
}
.page-btn { width: 36px; height: 36px; border-radius: var(--radius-lg); border: 1.5px solid var(--color-border); background: var(--color-surface); color: var(--color-text); font-size: var(--text-sm); cursor: pointer; transition: all var(--transition-fast); }
.page-btn:hover:not(:disabled) { border-color: var(--color-primary); color: var(--color-primary); }
.page-btn--active { background: var(--color-primary); color: white; border-color: var(--color-primary); }
.page-btn:disabled { opacity: 0.4; cursor: not-allowed; }

.table-loading { display: flex; align-items: center; justify-content: center; gap: var(--space-3); padding: var(--space-10); color: var(--color-text-muted); font-size: var(--text-sm); }
.table-empty { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: var(--space-3); padding: var(--space-12); color: var(--color-text-muted); }
.table-empty p { font-size: var(--text-sm); margin: 0; }
@keyframes spin { to { transform: rotate(360deg); } }
.loader-spin { width: 20px; height: 20px; border-radius: 50%; border: 2px solid var(--color-border); border-top-color: var(--color-primary); animation: spin 0.8s linear infinite; }
</style>
