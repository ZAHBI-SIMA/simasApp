<template>
  <div class="sinistres-view">

    <div class="page-header">
      <div>
        <h1 class="page-title">Sinistres</h1>
        <p class="page-subtitle">Déclarations de sinistres liées aux contrats santé</p>
      </div>
    </div>

    <!-- ── Stat cards ─────────────────────────────────────────────────────── -->
    <div class="stats-row">
      <div class="stat-card stat-card--blue">
        <div class="stat-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3.05h16.94a2 2 0 0 0 1.71-3.05L13.71 3.86a2 2 0 0 0-3.42 0z"/>
            <line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>
          </svg>
        </div>
        <div class="stat-body">
          <p class="stat-label">Total sinistres</p>
          <p class="stat-value">{{ stats?.sinistresTotal ?? '—' }}</p>
        </div>
      </div>
      <div class="stat-card stat-card--amber">
        <div class="stat-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
          </svg>
        </div>
        <div class="stat-body">
          <p class="stat-label">En cours de traitement</p>
          <p class="stat-value">{{ inProgressCount }}</p>
        </div>
      </div>
      <div class="stat-card stat-card--green">
        <div class="stat-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polyline points="20 6 9 17 4 12"/>
          </svg>
        </div>
        <div class="stat-body">
          <p class="stat-label">Validés / Indemnisés</p>
          <p class="stat-value">{{ resolvedCount }}</p>
        </div>
      </div>
      <div class="stat-card stat-card--red">
        <div class="stat-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        </div>
        <div class="stat-body">
          <p class="stat-label">Ce mois</p>
          <p class="stat-value">{{ stats?.sinistresThisMonth ?? '—' }}</p>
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
          placeholder="N° sinistre, contrat, nature, client…"
          class="search-input" @input="onSearchInput" />
      </div>
      <div class="status-tabs">
        <button
          v-for="tab in STATUS_TABS" :key="tab.value"
          :class="['tab-btn', { 'tab-btn--active': activeStatus === tab.value }]"
          @click="setStatus(tab.value)"
          type="button"
        >{{ tab.label }}</button>
      </div>
    </div>

    <!-- ── Table ───────────────────────────────────────────────────────────── -->
    <div class="table-card">
      <div v-if="loading" class="table-loading">
        <div class="spinner"></div><span>Chargement des sinistres…</span>
      </div>

      <div v-else-if="!claims.length" class="table-empty">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
          <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3.05h16.94a2 2 0 0 0 1.71-3.05L13.71 3.86a2 2 0 0 0-3.42 0z"/>
          <line x1="12" y1="9" x2="12" y2="13"/>
        </svg>
        <p>Aucun sinistre trouvé</p>
        <span>Les déclarations de sinistres liées à vos contrats santé apparaîtront ici</span>
      </div>

      <table v-else class="data-table">
        <thead>
          <tr>
            <th>N° Sinistre</th>
            <th>Client</th>
            <th>Contrat</th>
            <th>Nature</th>
            <th>Date incident</th>
            <th>Statut</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="claim in claims" :key="claim.id">
            <td>
              <span class="claim-number">{{ claim.claimNumber }}</span>
            </td>
            <td>
              <div class="cell-main">{{ claim.client?.fullName }}</div>
              <div class="cell-sub">{{ claim.client?.phone }}</div>
            </td>
            <td>
              <span class="contract-ref">{{ claim.contractNumber }}</span>
            </td>
            <td>
              <div class="cell-main">{{ claim.nature }}</div>
            </td>
            <td class="cell-muted">{{ formatDate(claim.incidentDate) }}</td>
            <td>
              <span :class="['status-badge', statusClass(claim.status)]">
                {{ statusLabel(claim.status) }}
              </span>
            </td>
            <td>
              <button class="btn btn--ghost btn--sm" @click="openDetail(claim)" type="button">
                Voir détail
              </button>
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

    <!-- ── Modal détail sinistre ──────────────────────────────────────────── -->
    <Transition name="modal">
      <div v-if="detailOpen && detailClaim" class="modal-backdrop" @click.self="detailOpen = false">
        <div class="modal modal--lg">
          <div class="modal-header">
            <div>
              <h2 class="modal-title">{{ detailClaim.claimNumber }}</h2>
              <span :class="['status-badge', statusClass(detailClaim.status)]" style="margin-top:4px;display:inline-block">
                {{ statusLabel(detailClaim.status) }}
              </span>
            </div>
            <button class="modal-close" @click="detailOpen = false" type="button">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
              </svg>
            </button>
          </div>
          <div class="modal-body">
            <div class="detail-grid">
              <div class="detail-section">
                <h3 class="detail-section-title">Informations client</h3>
                <div class="detail-rows">
                  <div class="detail-row">
                    <span class="detail-label">Nom</span>
                    <span class="detail-value">{{ detailClaim.client?.fullName }}</span>
                  </div>
                  <div class="detail-row">
                    <span class="detail-label">Téléphone</span>
                    <span class="detail-value">{{ detailClaim.client?.phone }}</span>
                  </div>
                  <div class="detail-row">
                    <span class="detail-label">N° CNI</span>
                    <span class="detail-value">{{ detailClaim.client?.cniNumber ?? '—' }}</span>
                  </div>
                </div>
              </div>
              <div class="detail-section">
                <h3 class="detail-section-title">Déclaration</h3>
                <div class="detail-rows">
                  <div class="detail-row">
                    <span class="detail-label">N° Contrat</span>
                    <span class="detail-value contract-ref">{{ detailClaim.contractNumber }}</span>
                  </div>
                  <div class="detail-row">
                    <span class="detail-label">Nature</span>
                    <span class="detail-value">{{ detailClaim.nature }}</span>
                  </div>
                  <div class="detail-row">
                    <span class="detail-label">Date incident</span>
                    <span class="detail-value">{{ formatDate(detailClaim.incidentDate) }}</span>
                  </div>
                  <div class="detail-row">
                    <span class="detail-label">Déclaré le</span>
                    <span class="detail-value">{{ formatDate(detailClaim.createdAt) }}</span>
                  </div>
                </div>
              </div>
            </div>
            <div class="detail-section" style="margin-top: var(--space-4)">
              <h3 class="detail-section-title">Description</h3>
              <p class="detail-description">{{ detailClaim.description }}</p>
            </div>
            <div v-if="detailClaim.notes?.length" class="detail-section" style="margin-top: var(--space-4)">
              <h3 class="detail-section-title">Notes de suivi</h3>
              <div class="notes-list">
                <div v-for="note in detailClaim.notes" :key="note.id" class="note-item">
                  <div class="note-meta">
                    <span class="note-role">{{ note.authorRole }}</span>
                    <span class="note-date">{{ formatDate(note.createdAt) }}</span>
                  </div>
                  <p class="note-content">{{ note.content }}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Transition>

  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { partenaireService, type Claim, type PartenaireStats, type ClaimStatusType } from '@/services/partenaire.service';

const STATUS_TABS = [
  { value: '',                  label: 'Tous' },
  { value: 'DECLARED',          label: 'Déclarés' },
  { value: 'UNDER_REVIEW',      label: 'En révision' },
  { value: 'MISSING_DOCUMENTS', label: 'Pièces manquantes' },
  { value: 'VALIDATED',         label: 'Validés' },
  { value: 'COMPENSATED',       label: 'Indemnisés' },
  { value: 'REJECTED',          label: 'Rejetés' },
];

const CLAIM_STATUS_MAP: Record<ClaimStatusType, { label: string; cls: string }> = {
  DECLARED:          { label: 'Déclaré',            cls: 'status--declared' },
  UNDER_REVIEW:      { label: 'En révision',         cls: 'status--review' },
  MISSING_DOCUMENTS: { label: 'Pièces manquantes',   cls: 'status--missing' },
  VALIDATED:         { label: 'Validé',              cls: 'status--validated' },
  REJECTED:          { label: 'Rejeté',              cls: 'status--rejected' },
  COMPENSATED:       { label: 'Indemnisé',           cls: 'status--compensated' },
};

const claims     = ref<Claim[]>([]);
const stats      = ref<PartenaireStats | null>(null);
const loading    = ref(false);
const search     = ref('');
const activeStatus = ref('');
const page       = ref(1);
const totalPages = ref(1);
let   debounceTimer: ReturnType<typeof setTimeout>;

// Detail modal
const detailOpen  = ref(false);
const detailClaim = ref<Claim | null>(null);
const detailLoading = ref(false);

const inProgressCount = computed(() =>
  claims.value.filter(c => ['DECLARED','UNDER_REVIEW','MISSING_DOCUMENTS'].includes(c.status)).length
);
const resolvedCount = computed(() =>
  claims.value.filter(c => ['VALIDATED','COMPENSATED'].includes(c.status)).length
);

async function fetchStats() {
  try { const res = await partenaireService.getStats(); stats.value = (res as any).data; } catch {}
}

async function fetchClaims() {
  loading.value = true;
  try {
    const res = await partenaireService.listClaims({
      page: page.value, limit: 20, search: search.value,
      status: activeStatus.value || undefined,
    });
    const body = (res as any);
    claims.value     = body.data ?? [];
    totalPages.value = body.meta?.totalPages ?? 1;
  } catch { claims.value = []; } finally { loading.value = false; }
}

function onSearchInput() {
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(() => { page.value = 1; fetchClaims(); }, 350);
}
function setStatus(s: string) { activeStatus.value = s; page.value = 1; fetchClaims(); }
function changePage(p: number) { page.value = p; fetchClaims(); }

async function openDetail(claim: Claim) {
  detailClaim.value = claim;
  detailOpen.value  = true;
  // Charger le détail complet (avec notes)
  detailLoading.value = true;
  try {
    const res = await partenaireService.getClaim(claim.id);
    detailClaim.value = (res as any).data;
  } catch {} finally { detailLoading.value = false; }
}

function statusLabel(s: ClaimStatusType) { return CLAIM_STATUS_MAP[s]?.label ?? s; }
function statusClass(s: ClaimStatusType) { return CLAIM_STATUS_MAP[s]?.cls  ?? ''; }
function formatDate(d: string) {
  return new Date(d).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' });
}

onMounted(() => { fetchStats(); fetchClaims(); });
</script>

<style scoped>
.sinistres-view { display: flex; flex-direction: column; gap: var(--space-6); }
.page-header { display: flex; justify-content: space-between; align-items: flex-start; }
.page-title  { font-size: var(--text-2xl); font-weight: var(--font-bold); color: var(--color-text); margin: 0; }
.page-subtitle { font-size: var(--text-sm); color: var(--color-text-muted); margin: var(--space-1) 0 0; }

.stats-row { display: grid; grid-template-columns: repeat(4, 1fr); gap: var(--space-4); }
.stat-card {
  background: var(--color-surface); border-radius: var(--radius-xl); border: 1px solid var(--color-border);
  padding: var(--space-5); display: flex; align-items: center; gap: var(--space-4); box-shadow: var(--shadow-sm);
}
.stat-icon { width: 48px; height: 48px; border-radius: var(--radius-lg); display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
.stat-icon svg { width: 22px; height: 22px; }
.stat-card--blue  .stat-icon { background: #dbeafe; color: #2563eb; }
.stat-card--amber .stat-icon { background: #fef3c7; color: #d97706; }
.stat-card--green .stat-icon { background: #d1fae5; color: #059669; }
.stat-card--red   .stat-icon { background: #fee2e2; color: #dc2626; }
.stat-label { font-size: var(--text-xs); color: var(--color-text-muted); font-weight: var(--font-medium); margin: 0; text-transform: uppercase; letter-spacing: .04em; }
.stat-value { font-size: var(--text-2xl); font-weight: var(--font-bold); color: var(--color-text); margin: var(--space-1) 0 0; }

.filter-bar { display: flex; gap: var(--space-3); flex-wrap: wrap; align-items: center; }
.search-wrap { position: relative; min-width: 280px; }
.search-icon { position: absolute; left: 12px; top: 50%; transform: translateY(-50%); width: 16px; height: 16px; color: var(--color-text-muted); pointer-events: none; }
.search-input { width: 100%; padding: 10px 12px 10px 38px; border: 1px solid var(--color-border); border-radius: var(--radius-lg); font-size: var(--text-sm); background: var(--color-surface); color: var(--color-text); }
.search-input:focus { outline: none; border-color: var(--color-primary); box-shadow: 0 0 0 3px rgba(37,99,235,.1); }

.status-tabs { display: flex; gap: var(--space-1); flex-wrap: wrap; }
.tab-btn {
  padding: 6px 14px; border-radius: var(--radius-lg); font-size: var(--text-xs); font-weight: var(--font-medium);
  border: 1px solid var(--color-border); background: var(--color-surface); color: var(--color-text-muted);
  cursor: pointer; transition: all var(--transition-fast);
}
.tab-btn:hover { background: var(--color-bg); color: var(--color-text); }
.tab-btn--active { background: var(--color-primary); color: white; border-color: var(--color-primary); }

.table-card { background: var(--color-surface); border-radius: var(--radius-xl); border: 1px solid var(--color-border); box-shadow: var(--shadow-sm); overflow: hidden; }
.table-loading, .table-empty { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: var(--space-3); padding: var(--space-16); color: var(--color-text-muted); }
.table-empty svg { width: 48px; height: 48px; opacity: .35; }
.table-empty p   { font-size: var(--text-base); font-weight: var(--font-medium); margin: 0; color: var(--color-text); }
.table-empty span { font-size: var(--text-sm); text-align: center; }

.data-table { width: 100%; border-collapse: collapse; }
.data-table th { background: var(--color-bg); padding: var(--space-3) var(--space-4); font-size: var(--text-xs); font-weight: var(--font-semibold); color: var(--color-text-muted); text-transform: uppercase; letter-spacing: .05em; text-align: left; border-bottom: 1px solid var(--color-border); }
.data-table td { padding: var(--space-3) var(--space-4); border-bottom: 1px solid var(--color-border); vertical-align: middle; }
.data-table tbody tr:last-child td { border-bottom: none; }
.data-table tbody tr:hover { background: var(--color-bg); }

.claim-number { font-family: monospace; font-size: var(--text-xs); font-weight: var(--font-bold); color: var(--color-primary); background: rgba(37,99,235,.08); padding: 2px 8px; border-radius: var(--radius-md); }
.contract-ref { font-family: monospace; font-size: var(--text-xs); color: var(--color-text-muted); background: var(--color-bg); padding: 2px 6px; border-radius: var(--radius-sm); }
.cell-main  { font-size: var(--text-sm); font-weight: var(--font-medium); color: var(--color-text); }
.cell-sub   { font-size: var(--text-xs); color: var(--color-text-muted); margin-top: 2px; }
.cell-muted { font-size: var(--text-sm); color: var(--color-text-muted); }

.status-badge { display: inline-flex; align-items: center; padding: 3px 10px; border-radius: 999px; font-size: var(--text-xs); font-weight: var(--font-semibold); }
.status--declared   { background: #dbeafe; color: #1d4ed8; }
.status--review     { background: #fef3c7; color: #92400e; }
.status--missing    { background: #ffedd5; color: #9a3412; }
.status--validated  { background: #d1fae5; color: #065f46; }
.status--compensated{ background: #ecfdf5; color: #047857; border: 1px solid #6ee7b7; }
.status--rejected   { background: #fee2e2; color: #991b1b; }

.btn { display: inline-flex; align-items: center; gap: var(--space-2); padding: 8px 16px; border-radius: var(--radius-lg); font-size: var(--text-sm); font-weight: var(--font-medium); cursor: pointer; text-decoration: none; transition: all var(--transition-fast); border: 1px solid transparent; font-family: var(--font-sans); }
.btn--ghost { background: transparent; color: var(--color-text-muted); border-color: var(--color-border); }
.btn--ghost:hover { background: var(--color-bg); color: var(--color-text); }
.btn--sm { padding: 6px 12px; font-size: var(--text-xs); }

.pagination { display: flex; align-items: center; justify-content: center; gap: var(--space-4); padding: var(--space-4); border-top: 1px solid var(--color-border); }
.page-btn { width: 32px; height: 32px; border-radius: var(--radius-md); border: 1px solid var(--color-border); background: var(--color-surface); cursor: pointer; font-size: var(--text-base); color: var(--color-text-muted); display: flex; align-items: center; justify-content: center; }
.page-btn:hover:not(:disabled) { background: var(--color-bg); color: var(--color-text); }
.page-btn:disabled { opacity: .4; cursor: not-allowed; }
.page-info { font-size: var(--text-sm); color: var(--color-text-muted); }

.spinner { width: 20px; height: 20px; border: 2px solid var(--color-border); border-top-color: var(--color-primary); border-radius: 50%; animation: spin .7s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }

/* ── Modal ── */
.modal-backdrop { position: fixed; inset: 0; background: rgba(0,0,0,.45); backdrop-filter: blur(4px); display: flex; align-items: center; justify-content: center; z-index: 1000; padding: var(--space-4); }
.modal { background: var(--color-surface); border-radius: var(--radius-2xl); box-shadow: var(--shadow-xl); width: 100%; max-width: 540px; border: 1px solid var(--color-border); max-height: 85vh; display: flex; flex-direction: column; }
.modal--lg { max-width: 700px; }
.modal-header { display: flex; align-items: flex-start; justify-content: space-between; padding: var(--space-5) var(--space-6); border-bottom: 1px solid var(--color-border); flex-shrink: 0; }
.modal-title { font-size: var(--text-lg); font-weight: var(--font-semibold); color: var(--color-text); margin: 0; }
.modal-close { width: 32px; height: 32px; border-radius: var(--radius-md); border: none; background: var(--color-bg); cursor: pointer; display: flex; align-items: center; justify-content: center; color: var(--color-text-muted); flex-shrink: 0; }
.modal-close svg { width: 16px; height: 16px; }
.modal-close:hover { background: var(--color-border); }
.modal-body { padding: var(--space-6); overflow-y: auto; }

.detail-grid { display: grid; grid-template-columns: 1fr 1fr; gap: var(--space-4); }
.detail-section { }
.detail-section-title { font-size: var(--text-sm); font-weight: var(--font-semibold); color: var(--color-text); margin: 0 0 var(--space-3); text-transform: uppercase; letter-spacing: .05em; }
.detail-rows { display: flex; flex-direction: column; gap: var(--space-2); }
.detail-row { display: flex; justify-content: space-between; align-items: center; padding: var(--space-2) var(--space-3); background: var(--color-bg); border-radius: var(--radius-md); }
.detail-label { font-size: var(--text-xs); color: var(--color-text-muted); font-weight: var(--font-medium); }
.detail-value { font-size: var(--text-sm); font-weight: var(--font-medium); color: var(--color-text); }
.detail-description { font-size: var(--text-sm); color: var(--color-text); line-height: 1.6; background: var(--color-bg); padding: var(--space-4); border-radius: var(--radius-lg); margin: 0; }

.notes-list { display: flex; flex-direction: column; gap: var(--space-3); }
.note-item { padding: var(--space-4); background: var(--color-bg); border-radius: var(--radius-lg); border-left: 3px solid var(--color-primary); }
.note-meta { display: flex; justify-content: space-between; margin-bottom: var(--space-2); }
.note-role { font-size: var(--text-xs); font-weight: var(--font-semibold); color: var(--color-primary); text-transform: uppercase; }
.note-date { font-size: var(--text-xs); color: var(--color-text-muted); }
.note-content { font-size: var(--text-sm); color: var(--color-text); margin: 0; line-height: 1.5; }

.modal-enter-active, .modal-leave-active { transition: opacity .2s ease; }
.modal-enter-active .modal, .modal-leave-active .modal { transition: transform .2s ease, opacity .2s ease; }
.modal-enter-from, .modal-leave-to { opacity: 0; }
.modal-enter-from .modal, .modal-leave-to .modal { transform: scale(.95) translateY(8px); opacity: 0; }
</style>
