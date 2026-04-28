<template>
  <div class="contrats-view">

    <!-- ── En-tête ─────────────────────────────────────────────────────────── -->
    <div class="page-header">
      <div>
        <h1 class="page-title">Contrats</h1>
        <p class="page-subtitle">Contrats émis — reçus dans l'espace client</p>
      </div>
    </div>

    <!-- ── Stat cards ─────────────────────────────────────────────────────── -->
    <div class="stats-row">
      <div class="stat-card stat-card--green">
        <div class="stat-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
            <polyline points="14 2 14 8 20 8"/><polyline points="9 12 11 14 15 10"/>
          </svg>
        </div>
        <div class="stat-body">
          <p class="stat-label">Total contrats actifs</p>
          <p class="stat-value">{{ stats?.issuedTotal ?? '—' }}</p>
        </div>
      </div>
      <div class="stat-card stat-card--blue">
        <div class="stat-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>
          </svg>
        </div>
        <div class="stat-body">
          <p class="stat-label">Émis ce mois</p>
          <p class="stat-value">{{ stats?.issuedThisMonth ?? '—' }}</p>
        </div>
      </div>
      <div class="stat-card stat-card--amber">
        <div class="stat-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
          </svg>
        </div>
        <div class="stat-body">
          <p class="stat-label">En attente d'émission</p>
          <p class="stat-value">{{ stats?.pending ?? '—' }}</p>
        </div>
      </div>
    </div>

    <!-- ── Filtres ─────────────────────────────────────────────────────────── -->
    <div class="filter-bar">
      <div class="search-wrap">
        <svg class="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
        </svg>
        <input v-model="search" type="text"
          placeholder="Rechercher par nom, téléphone ou n° de police…"
          class="search-input" @input="onSearchInput" />
      </div>
    </div>

    <!-- ── Table ───────────────────────────────────────────────────────────── -->
    <div class="table-card">
      <div v-if="loading" class="table-loading">
        <div class="spinner"></div><span>Chargement des contrats…</span>
      </div>

      <div v-else-if="!contrats.length" class="table-empty">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
          <polyline points="14 2 14 8 20 8"/>
        </svg>
        <p>Aucun contrat émis</p>
        <span>Les contrats émis depuis les cotations apparaîtront ici</span>
      </div>

      <table v-else class="data-table">
        <thead>
          <tr>
            <th>N° Police</th>
            <th>Souscripteur</th>
            <th>Formule</th>
            <th>Période</th>
            <th>Prime TTC</th>
            <th>Assurés</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in contrats" :key="row.id">
            <td>
              <span class="contract-number">{{ row.contractNumber }}</span>
            </td>
            <td>
              <div class="cell-main">{{ row.subscriberName }}</div>
              <div class="cell-sub">{{ row.subscriberPhone }}</div>
            </td>
            <td>
              <div class="cell-main">{{ row.formula?.name }}</div>
              <div class="cell-sub taux">{{ row.formula?.coverageRate ? `${row.formula.coverageRate}% remboursement` : '' }}</div>
            </td>
            <td>
              <div class="cell-period" v-if="row.startDate && row.endDate">
                <span>{{ formatDate(row.startDate) }}</span>
                <span class="period-sep">→</span>
                <span>{{ formatDate(row.endDate) }}</span>
                <span :class="['expiry-badge', expiryClass(row.endDate)]">{{ expiryLabel(row.endDate) }}</span>
              </div>
              <span v-else class="cell-muted">—</span>
            </td>
            <td class="cell-mono">{{ row.premiumPaid ? formatAmount(row.premiumPaid) : '—' }}</td>
            <td class="cell-center">
              <span class="badge badge--blue">{{ countInsured(row.healthInsuredPersons) }} pers.</span>
            </td>
            <td>
              <RouterLink :to="`/partenaire/souscriptions/${row.id}`" class="btn btn--primary btn--sm">
                Voir détail
              </RouterLink>
            </td>
          </tr>
        </tbody>
      </table>

      <div v-if="totalPages > 1" class="pagination">
        <button class="page-btn" :disabled="page === 1" @click="changePage(page - 1)">‹</button>
        <span class="page-info">Page {{ page }} / {{ totalPages }}</span>
        <button class="page-btn" :disabled="page === totalPages" @click="changePage(page + 1)">›</button>
      </div>
    </div>

  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { partenaireService, type HealthSubscription, type PartenaireStats } from '@/services/partenaire.service';

const contrats   = ref<HealthSubscription[]>([]);
const stats      = ref<PartenaireStats | null>(null);
const loading    = ref(false);
const search     = ref('');
const page       = ref(1);
const totalPages = ref(1);
let   debounceTimer: ReturnType<typeof setTimeout>;

async function fetchStats() {
  try { const res = await partenaireService.getStats(); stats.value = (res as any).data; } catch {}
}

async function fetchContrats() {
  loading.value = true;
  try {
    const res = await partenaireService.listContrats({ page: page.value, limit: 20, search: search.value });
    const body = (res as any);
    contrats.value   = body.data ?? [];
    totalPages.value = body.meta?.totalPages ?? 1;
  } catch { contrats.value = []; } finally { loading.value = false; }
}

function onSearchInput() {
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(() => { page.value = 1; fetchContrats(); }, 350);
}
function changePage(p: number) { page.value = p; fetchContrats(); }

function formatDate(d: string) {
  return new Date(d).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' });
}
function formatAmount(a: string | number) { return Number(a).toLocaleString('fr-FR') + ' FCFA'; }
function countInsured(persons: unknown[] | null) { return Array.isArray(persons) ? persons.length : 1; }

function expiryClass(endDate: string) {
  const diff = (new Date(endDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24);
  if (diff < 0)   return 'expiry-badge--expired';
  if (diff < 30)  return 'expiry-badge--soon';
  return 'expiry-badge--ok';
}
function expiryLabel(endDate: string) {
  const diff = Math.ceil((new Date(endDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
  if (diff < 0)   return 'Expiré';
  if (diff < 30)  return `Expire dans ${diff}j`;
  return 'Actif';
}

onMounted(() => { fetchStats(); fetchContrats(); });
</script>

<style scoped>
.contrats-view { display: flex; flex-direction: column; gap: var(--space-6); }
.page-header   { display: flex; justify-content: space-between; align-items: flex-start; }
.page-title    { font-size: var(--text-2xl); font-weight: var(--font-bold); color: var(--color-text); margin: 0; }
.page-subtitle { font-size: var(--text-sm); color: var(--color-text-muted); margin: var(--space-1) 0 0; }

.stats-row { display: grid; grid-template-columns: repeat(3, 1fr); gap: var(--space-4); }
.stat-card {
  background: var(--color-surface); border-radius: var(--radius-xl); border: 1px solid var(--color-border);
  padding: var(--space-5); display: flex; align-items: center; gap: var(--space-4); box-shadow: var(--shadow-sm);
}
.stat-icon {
  width: 48px; height: 48px; border-radius: var(--radius-lg);
  display: flex; align-items: center; justify-content: center; flex-shrink: 0;
}
.stat-icon svg { width: 22px; height: 22px; }
.stat-card--green .stat-icon { background: #d1fae5; color: #059669; }
.stat-card--blue  .stat-icon { background: #dbeafe; color: #2563eb; }
.stat-card--amber .stat-icon { background: #fef3c7; color: #d97706; }
.stat-label { font-size: var(--text-xs); color: var(--color-text-muted); font-weight: var(--font-medium); margin: 0; text-transform: uppercase; letter-spacing: .04em; }
.stat-value { font-size: var(--text-2xl); font-weight: var(--font-bold); color: var(--color-text); margin: var(--space-1) 0 0; }

.filter-bar { display: flex; gap: var(--space-3); }
.search-wrap { position: relative; flex: 1; max-width: 480px; }
.search-icon {
  position: absolute; left: 12px; top: 50%; transform: translateY(-50%);
  width: 16px; height: 16px; color: var(--color-text-muted); pointer-events: none;
}
.search-input {
  width: 100%; padding: 10px 12px 10px 38px; border: 1px solid var(--color-border);
  border-radius: var(--radius-lg); font-size: var(--text-sm); background: var(--color-surface); color: var(--color-text);
}
.search-input:focus { outline: none; border-color: var(--color-primary); box-shadow: 0 0 0 3px rgba(37,99,235,.1); }

.table-card { background: var(--color-surface); border-radius: var(--radius-xl); border: 1px solid var(--color-border); box-shadow: var(--shadow-sm); overflow: hidden; }
.table-loading, .table-empty { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: var(--space-3); padding: var(--space-16); color: var(--color-text-muted); }
.table-empty svg { width: 48px; height: 48px; opacity: .35; }
.table-empty p   { font-size: var(--text-base); font-weight: var(--font-medium); margin: 0; color: var(--color-text); }
.table-empty span { font-size: var(--text-sm); }

.data-table { width: 100%; border-collapse: collapse; }
.data-table th {
  background: var(--color-bg); padding: var(--space-3) var(--space-4);
  font-size: var(--text-xs); font-weight: var(--font-semibold); color: var(--color-text-muted);
  text-transform: uppercase; letter-spacing: .05em; text-align: left; border-bottom: 1px solid var(--color-border);
}
.data-table td { padding: var(--space-3) var(--space-4); border-bottom: 1px solid var(--color-border); vertical-align: middle; }
.data-table tbody tr:last-child td { border-bottom: none; }
.data-table tbody tr:hover { background: var(--color-bg); }

.contract-number { font-family: monospace; font-size: var(--text-sm); font-weight: var(--font-semibold); color: var(--color-primary); background: rgba(37,99,235,.08); padding: 2px 8px; border-radius: var(--radius-md); }
.cell-main  { font-size: var(--text-sm); font-weight: var(--font-medium); color: var(--color-text); }
.cell-sub   { font-size: var(--text-xs); color: var(--color-text-muted); margin-top: 2px; }
.cell-muted { font-size: var(--text-sm); color: var(--color-text-muted); }
.cell-center { text-align: center; }
.cell-mono  { font-size: var(--text-sm); font-weight: var(--font-semibold); color: var(--color-text); font-variant-numeric: tabular-nums; }
.taux { color: #059669 !important; }

.cell-period { display: flex; flex-direction: column; gap: 2px; font-size: var(--text-xs); color: var(--color-text-muted); }
.period-sep { color: var(--color-border); }
.expiry-badge { display: inline-block; padding: 1px 8px; border-radius: 999px; font-size: 10px; font-weight: var(--font-semibold); margin-top: 2px; }
.expiry-badge--ok      { background: #d1fae5; color: #065f46; }
.expiry-badge--soon    { background: #fef3c7; color: #92400e; }
.expiry-badge--expired { background: #fee2e2; color: #991b1b; }

.badge { display: inline-flex; align-items: center; padding: 2px 10px; border-radius: 999px; font-size: var(--text-xs); font-weight: var(--font-semibold); }
.badge--blue { background: #dbeafe; color: #1d4ed8; }

.btn {
  display: inline-flex; align-items: center; gap: var(--space-2);
  padding: 8px 16px; border-radius: var(--radius-lg); font-size: var(--text-sm);
  font-weight: var(--font-medium); cursor: pointer; text-decoration: none;
  transition: all var(--transition-fast); border: 1px solid transparent;
}
.btn--primary { background: var(--color-primary); color: white; border-color: var(--color-primary); }
.btn--primary:hover { background: var(--color-primary-dark); }
.btn--sm { padding: 6px 12px; font-size: var(--text-xs); }

.pagination { display: flex; align-items: center; justify-content: center; gap: var(--space-4); padding: var(--space-4); border-top: 1px solid var(--color-border); }
.page-btn { width: 32px; height: 32px; border-radius: var(--radius-md); border: 1px solid var(--color-border); background: var(--color-surface); cursor: pointer; font-size: var(--text-base); color: var(--color-text-muted); display: flex; align-items: center; justify-content: center; }
.page-btn:hover:not(:disabled) { background: var(--color-bg); color: var(--color-text); }
.page-btn:disabled { opacity: .4; cursor: not-allowed; }
.page-info { font-size: var(--text-sm); color: var(--color-text-muted); }

.spinner { width: 20px; height: 20px; border: 2px solid var(--color-border); border-top-color: var(--color-primary); border-radius: 50%; animation: spin .7s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }
</style>
