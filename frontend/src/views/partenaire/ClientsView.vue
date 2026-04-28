<template>
  <div class="clients-view">

    <div class="page-header">
      <div>
        <h1 class="page-title">Clients</h1>
        <p class="page-subtitle">Adhérents à l'assurance maladie avec contrat actif</p>
      </div>
    </div>

    <!-- ── Stat cards ─────────────────────────────────────────────────────── -->
    <div class="stats-row">
      <div class="stat-card stat-card--blue">
        <div class="stat-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
            <circle cx="9" cy="7" r="4"/>
            <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
            <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
          </svg>
        </div>
        <div class="stat-body">
          <p class="stat-label">Total adhérents</p>
          <p class="stat-value">{{ stats?.clientsTotal ?? '—' }}</p>
        </div>
      </div>
      <div class="stat-card stat-card--green">
        <div class="stat-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
            <polyline points="22 4 12 14.01 9 11.01"/>
          </svg>
        </div>
        <div class="stat-body">
          <p class="stat-label">Docs à jour</p>
          <p class="stat-value">{{ docsOkCount }}</p>
        </div>
      </div>
      <div class="stat-card stat-card--amber">
        <div class="stat-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="10"/>
            <line x1="12" y1="8" x2="12" y2="12"/>
            <line x1="12" y1="16" x2="12.01" y2="16"/>
          </svg>
        </div>
        <div class="stat-body">
          <p class="stat-label">À compléter</p>
          <p class="stat-value">{{ docsPendingCount }}</p>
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
          placeholder="Rechercher par nom, téléphone ou CNI…"
          class="search-input" @input="onSearchInput" />
      </div>
      <div class="docs-filter">
        <button
          v-for="f in DOC_FILTERS" :key="f.value"
          :class="['tab-btn', { 'tab-btn--active': docsFilter === f.value }]"
          @click="setDocsFilter(f.value)"
          type="button"
        >{{ f.label }}</button>
      </div>
    </div>

    <!-- ── Table ───────────────────────────────────────────────────────────── -->
    <div class="table-card">
      <div v-if="loading" class="table-loading">
        <div class="spinner"></div><span>Chargement des clients…</span>
      </div>

      <div v-else-if="!filteredClients.length" class="table-empty">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
          <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
          <circle cx="9" cy="7" r="4"/>
        </svg>
        <p>Aucun client trouvé</p>
        <span>Les adhérents à l'assurance maladie avec contrat actif apparaîtront ici</span>
      </div>

      <table v-else class="data-table">
        <thead>
          <tr>
            <th>Adhérent</th>
            <th>CNI</th>
            <th>Contrats actifs</th>
            <th>Sinistres</th>
            <th>Documents</th>
            <th>Adhésion</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="client in filteredClients" :key="client.id">
            <td>
              <div class="client-avatar-row">
                <div class="client-avatar">{{ initials(client.fullName) }}</div>
                <div>
                  <div class="cell-main">{{ client.fullName }}</div>
                  <div class="cell-sub">{{ client.phone }}</div>
                </div>
              </div>
            </td>
            <td>
              <span class="cni-badge">{{ client.cniNumber }}</span>
            </td>
            <td>
              <div class="contracts-pills">
                <span v-for="sub in client.subscriptions.slice(0, 2)" :key="sub.id" class="badge badge--green">
                  {{ sub.contractNumber }}
                </span>
                <span v-if="client.subscriptions.length > 2" class="badge badge--neutral">
                  +{{ client.subscriptions.length - 2 }}
                </span>
              </div>
            </td>
            <td class="cell-center">
              <span v-if="client.claims.length" class="badge" :class="hasActiveClaims(client.claims) ? 'badge--amber' : 'badge--neutral'">
                {{ client.claims.length }}
              </span>
              <span v-else class="cell-muted">—</span>
            </td>
            <td>
              <div class="docs-status">
                <span v-if="isDocsOk(client)" class="docs-badge docs-badge--ok">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                    <polyline points="20 6 9 17 4 12"/>
                  </svg>
                  Docs OK
                </span>
                <span v-else class="docs-badge docs-badge--pending">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                    <line x1="12" y1="8" x2="12" y2="12"/>
                    <line x1="12" y1="16" x2="12.01" y2="16"/>
                  </svg>
                  À compléter
                </span>
              </div>
            </td>
            <td class="cell-muted">{{ formatDate(client.createdAt) }}</td>
            <td>
              <button class="btn btn--ghost btn--sm" @click="openClientDetail(client)" type="button">
                Voir profil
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

    <!-- ── Modal profil client ─────────────────────────────────────────────── -->
    <Transition name="modal">
      <div v-if="detailOpen && selectedClient" class="modal-backdrop" @click.self="detailOpen = false">
        <div class="modal modal--lg">
          <div class="modal-header">
            <div class="modal-client-header">
              <div class="modal-avatar">{{ initials(selectedClient.fullName) }}</div>
              <div>
                <h2 class="modal-title">{{ selectedClient.fullName }}</h2>
                <p class="modal-subtitle">{{ selectedClient.phone }}{{ selectedClient.email ? ` · ${selectedClient.email}` : '' }}</p>
              </div>
            </div>
            <button class="modal-close" @click="detailOpen = false" type="button">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
              </svg>
            </button>
          </div>
          <div class="modal-body">

            <!-- KYC -->
            <div class="detail-section">
              <h3 class="detail-section-title">Identité & Documents</h3>
              <div class="kyc-grid">
                <div class="kyc-item">
                  <span class="kyc-label">N° CNI</span>
                  <span class="kyc-value">{{ selectedClient.cniNumber }}</span>
                </div>
                <div class="kyc-item">
                  <span class="kyc-label">Activité</span>
                  <span class="kyc-value">{{ (selectedClient as any).activityType ?? '—' }}</span>
                </div>
                <div class="kyc-item">
                  <span class="kyc-label">Justificatif CNI</span>
                  <a v-if="selectedClient.cniFileUrl" :href="selectedClient.cniFileUrl"
                     target="_blank" class="kyc-link">Voir document ↗</a>
                  <span v-else class="kyc-value cell-muted">Non fourni</span>
                </div>
                <div class="kyc-item">
                  <span class="kyc-label">Compte configuré</span>
                  <span :class="['kyc-status', selectedClient.mustChangePassword ? 'kyc-status--pending' : 'kyc-status--ok']">
                    {{ selectedClient.mustChangePassword ? 'En attente' : 'Configuré' }}
                  </span>
                </div>
              </div>
            </div>

            <!-- Contrats -->
            <div class="detail-section">
              <h3 class="detail-section-title">Contrats actifs</h3>
              <div v-if="selectedClient.subscriptions.length" class="contracts-list">
                <div v-for="sub in selectedClient.subscriptions" :key="sub.id" class="contract-row">
                  <div class="contract-info">
                    <span class="contract-num">{{ sub.contractNumber }}</span>
                    <span class="contract-meta">{{ sub.formula?.name }} · {{ sub.product?.name }}</span>
                  </div>
                  <div class="contract-period" v-if="sub.startDate && sub.endDate">
                    {{ formatDate(sub.startDate) }} → {{ formatDate(sub.endDate) }}
                  </div>
                  <div class="contract-premium" v-if="sub.premiumPaid">
                    {{ formatAmount(sub.premiumPaid) }}
                  </div>
                </div>
              </div>
              <p v-else class="cell-muted">Aucun contrat actif</p>
            </div>

            <!-- Sinistres -->
            <div v-if="(selectedClient as any).claims?.length" class="detail-section">
              <h3 class="detail-section-title">Historique sinistres</h3>
              <div class="sinistres-mini-list">
                <div v-for="claim in (selectedClient as any).claims" :key="claim.id" class="sinistre-mini-row">
                  <span class="claim-number-mini">{{ claim.claimNumber }}</span>
                  <span class="claim-nature-mini">{{ claim.nature }}</span>
                  <span :class="['status-badge-mini', statusClass(claim.status)]">{{ statusLabel(claim.status) }}</span>
                  <span class="claim-date-mini">{{ formatDate(claim.incidentDate ?? claim.createdAt) }}</span>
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
import { partenaireService, type PartenaireClient, type PartenaireStats, type ClaimStatusType } from '@/services/partenaire.service';

const DOC_FILTERS = [
  { value: 'all',     label: 'Tous' },
  { value: 'ok',      label: 'Docs OK' },
  { value: 'pending', label: 'À compléter' },
];

const CLAIM_STATUS_MAP: Record<ClaimStatusType, { label: string; cls: string }> = {
  DECLARED:          { label: 'Déclaré',          cls: 'status-mini--blue' },
  UNDER_REVIEW:      { label: 'En révision',       cls: 'status-mini--amber' },
  MISSING_DOCUMENTS: { label: 'Pièces manquantes', cls: 'status-mini--orange' },
  VALIDATED:         { label: 'Validé',            cls: 'status-mini--green' },
  REJECTED:          { label: 'Rejeté',            cls: 'status-mini--red' },
  COMPENSATED:       { label: 'Indemnisé',         cls: 'status-mini--emerald' },
};

const clients    = ref<PartenaireClient[]>([]);
const stats      = ref<PartenaireStats | null>(null);
const loading    = ref(false);
const search     = ref('');
const docsFilter = ref('all');
const page       = ref(1);
const totalPages = ref(1);
let   debounceTimer: ReturnType<typeof setTimeout>;

const detailOpen     = ref(false);
const selectedClient = ref<PartenaireClient | null>(null);

const docsOkCount = computed(() => clients.value.filter(isDocsOk).length);
const docsPendingCount = computed(() => clients.value.filter(c => !isDocsOk(c)).length);

const filteredClients = computed(() => {
  if (docsFilter.value === 'ok')      return clients.value.filter(isDocsOk);
  if (docsFilter.value === 'pending') return clients.value.filter(c => !isDocsOk(c));
  return clients.value;
});

function isDocsOk(client: PartenaireClient) {
  return !!client.cniFileUrl && !client.mustChangePassword;
}
function hasActiveClaims(claims: { status: ClaimStatusType }[]) {
  return claims.some(c => ['DECLARED','UNDER_REVIEW','MISSING_DOCUMENTS'].includes(c.status));
}
function initials(name: string) {
  return name.split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase();
}

async function fetchStats() {
  try { const res = await partenaireService.getStats(); stats.value = (res as any).data; } catch {}
}

async function fetchClients() {
  loading.value = true;
  try {
    const res = await partenaireService.listClients({ page: page.value, limit: 20, search: search.value });
    const body = (res as any);
    clients.value    = body.data ?? [];
    totalPages.value = body.meta?.totalPages ?? 1;
  } catch { clients.value = []; } finally { loading.value = false; }
}

function onSearchInput() {
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(() => { page.value = 1; fetchClients(); }, 350);
}
function setDocsFilter(f: string) { docsFilter.value = f; }
function changePage(p: number) { page.value = p; fetchClients(); }

async function openClientDetail(client: PartenaireClient) {
  try {
    const res = await partenaireService.getClient(client.id);
    selectedClient.value = (res as any).data;
  } catch { selectedClient.value = client; }
  detailOpen.value = true;
}

function statusLabel(s: ClaimStatusType) { return CLAIM_STATUS_MAP[s]?.label ?? s; }
function statusClass(s: ClaimStatusType) { return CLAIM_STATUS_MAP[s]?.cls  ?? ''; }
function formatDate(d: string) {
  return new Date(d).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' });
}
function formatAmount(a: string | number) { return Number(a).toLocaleString('fr-FR') + ' FCFA'; }

onMounted(() => { fetchStats(); fetchClients(); });
</script>

<style scoped>
.clients-view { display: flex; flex-direction: column; gap: var(--space-6); }
.page-header  { display: flex; justify-content: space-between; align-items: flex-start; }
.page-title   { font-size: var(--text-2xl); font-weight: var(--font-bold); color: var(--color-text); margin: 0; }
.page-subtitle{ font-size: var(--text-sm); color: var(--color-text-muted); margin: var(--space-1) 0 0; }

.stats-row { display: grid; grid-template-columns: repeat(3, 1fr); gap: var(--space-4); }
.stat-card { background: var(--color-surface); border-radius: var(--radius-xl); border: 1px solid var(--color-border); padding: var(--space-5); display: flex; align-items: center; gap: var(--space-4); box-shadow: var(--shadow-sm); }
.stat-icon { width: 48px; height: 48px; border-radius: var(--radius-lg); display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
.stat-icon svg { width: 22px; height: 22px; }
.stat-card--blue  .stat-icon { background: #dbeafe; color: #2563eb; }
.stat-card--green .stat-icon { background: #d1fae5; color: #059669; }
.stat-card--amber .stat-icon { background: #fef3c7; color: #d97706; }
.stat-label { font-size: var(--text-xs); color: var(--color-text-muted); font-weight: var(--font-medium); margin: 0; text-transform: uppercase; letter-spacing: .04em; }
.stat-value { font-size: var(--text-2xl); font-weight: var(--font-bold); color: var(--color-text); margin: var(--space-1) 0 0; }

.filter-bar { display: flex; gap: var(--space-3); align-items: center; flex-wrap: wrap; }
.search-wrap { position: relative; min-width: 300px; }
.search-icon { position: absolute; left: 12px; top: 50%; transform: translateY(-50%); width: 16px; height: 16px; color: var(--color-text-muted); pointer-events: none; }
.search-input { width: 100%; padding: 10px 12px 10px 38px; border: 1px solid var(--color-border); border-radius: var(--radius-lg); font-size: var(--text-sm); background: var(--color-surface); color: var(--color-text); }
.search-input:focus { outline: none; border-color: var(--color-primary); box-shadow: 0 0 0 3px rgba(37,99,235,.1); }

.docs-filter { display: flex; gap: var(--space-1); }
.tab-btn { padding: 6px 14px; border-radius: var(--radius-lg); font-size: var(--text-xs); font-weight: var(--font-medium); border: 1px solid var(--color-border); background: var(--color-surface); color: var(--color-text-muted); cursor: pointer; transition: all var(--transition-fast); }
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

.client-avatar-row { display: flex; align-items: center; gap: var(--space-3); }
.client-avatar { width: 36px; height: 36px; border-radius: 50%; background: linear-gradient(135deg, #3b82f6, #06b6d4); color: white; font-size: var(--text-xs); font-weight: var(--font-bold); display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
.cell-main  { font-size: var(--text-sm); font-weight: var(--font-medium); color: var(--color-text); }
.cell-sub   { font-size: var(--text-xs); color: var(--color-text-muted); margin-top: 2px; }
.cell-muted { font-size: var(--text-sm); color: var(--color-text-muted); }
.cell-center { text-align: center; }

.cni-badge { font-family: monospace; font-size: var(--text-xs); color: var(--color-text-muted); background: var(--color-bg); padding: 2px 8px; border-radius: var(--radius-sm); border: 1px solid var(--color-border); }
.contracts-pills { display: flex; flex-wrap: wrap; gap: 4px; }

.badge { display: inline-flex; align-items: center; padding: 2px 8px; border-radius: 999px; font-size: 11px; font-weight: var(--font-semibold); }
.badge--green  { background: #d1fae5; color: #065f46; }
.badge--neutral{ background: var(--color-bg); color: var(--color-text-muted); border: 1px solid var(--color-border); }
.badge--amber  { background: #fef3c7; color: #92400e; }

.docs-status { }
.docs-badge { display: inline-flex; align-items: center; gap: 4px; padding: 3px 10px; border-radius: 999px; font-size: var(--text-xs); font-weight: var(--font-semibold); }
.docs-badge svg { width: 12px; height: 12px; }
.docs-badge--ok      { background: #d1fae5; color: #065f46; }
.docs-badge--pending { background: #fef3c7; color: #92400e; }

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
.modal { background: var(--color-surface); border-radius: var(--radius-2xl); box-shadow: var(--shadow-xl); width: 100%; max-width: 560px; border: 1px solid var(--color-border); max-height: 85vh; display: flex; flex-direction: column; }
.modal--lg { max-width: 720px; }
.modal-header { display: flex; align-items: center; justify-content: space-between; padding: var(--space-5) var(--space-6); border-bottom: 1px solid var(--color-border); flex-shrink: 0; }
.modal-client-header { display: flex; align-items: center; gap: var(--space-4); }
.modal-avatar { width: 44px; height: 44px; border-radius: 50%; background: linear-gradient(135deg, #3b82f6, #06b6d4); color: white; font-size: var(--text-sm); font-weight: var(--font-bold); display: flex; align-items: center; justify-content: center; }
.modal-title  { font-size: var(--text-lg); font-weight: var(--font-semibold); color: var(--color-text); margin: 0; }
.modal-subtitle { font-size: var(--text-sm); color: var(--color-text-muted); margin: 2px 0 0; }
.modal-close { width: 32px; height: 32px; border-radius: var(--radius-md); border: none; background: var(--color-bg); cursor: pointer; display: flex; align-items: center; justify-content: center; color: var(--color-text-muted); flex-shrink: 0; }
.modal-close svg { width: 16px; height: 16px; }
.modal-close:hover { background: var(--color-border); }
.modal-body { padding: var(--space-6); overflow-y: auto; display: flex; flex-direction: column; gap: var(--space-5); }

.detail-section { }
.detail-section-title { font-size: var(--text-xs); font-weight: var(--font-semibold); color: var(--color-text-muted); margin: 0 0 var(--space-3); text-transform: uppercase; letter-spacing: .06em; }

.kyc-grid { display: grid; grid-template-columns: 1fr 1fr; gap: var(--space-3); }
.kyc-item { padding: var(--space-3); background: var(--color-bg); border-radius: var(--radius-lg); }
.kyc-label { font-size: var(--text-xs); color: var(--color-text-muted); font-weight: var(--font-medium); display: block; }
.kyc-value { font-size: var(--text-sm); font-weight: var(--font-medium); color: var(--color-text); display: block; margin-top: 2px; }
.kyc-link { font-size: var(--text-sm); color: var(--color-primary); font-weight: var(--font-medium); display: block; margin-top: 2px; text-decoration: none; }
.kyc-link:hover { text-decoration: underline; }
.kyc-status { font-size: var(--text-xs); font-weight: var(--font-semibold); padding: 2px 8px; border-radius: 999px; display: inline-block; margin-top: 4px; }
.kyc-status--ok      { background: #d1fae5; color: #065f46; }
.kyc-status--pending { background: #fef3c7; color: #92400e; }

.contracts-list { display: flex; flex-direction: column; gap: var(--space-2); }
.contract-row { display: flex; align-items: center; justify-content: space-between; padding: var(--space-3) var(--space-4); background: var(--color-bg); border-radius: var(--radius-lg); border: 1px solid var(--color-border); gap: var(--space-3); }
.contract-info { flex: 1; min-width: 0; }
.contract-num  { font-family: monospace; font-size: var(--text-xs); font-weight: var(--font-bold); color: var(--color-primary); background: rgba(37,99,235,.08); padding: 2px 6px; border-radius: var(--radius-sm); display: inline-block; }
.contract-meta { font-size: var(--text-xs); color: var(--color-text-muted); display: block; margin-top: 2px; }
.contract-period { font-size: var(--text-xs); color: var(--color-text-muted); white-space: nowrap; }
.contract-premium { font-size: var(--text-sm); font-weight: var(--font-semibold); color: var(--color-text); white-space: nowrap; font-variant-numeric: tabular-nums; }

.sinistres-mini-list { display: flex; flex-direction: column; gap: var(--space-2); }
.sinistre-mini-row { display: flex; align-items: center; gap: var(--space-3); padding: var(--space-2) var(--space-3); background: var(--color-bg); border-radius: var(--radius-md); }
.claim-number-mini { font-family: monospace; font-size: 11px; font-weight: var(--font-bold); color: var(--color-primary); }
.claim-nature-mini { font-size: var(--text-xs); color: var(--color-text); flex: 1; }
.claim-date-mini   { font-size: 11px; color: var(--color-text-muted); white-space: nowrap; }
.status-badge-mini { padding: 2px 8px; border-radius: 999px; font-size: 11px; font-weight: var(--font-semibold); }
.status-mini--blue   { background: #dbeafe; color: #1d4ed8; }
.status-mini--amber  { background: #fef3c7; color: #92400e; }
.status-mini--orange { background: #ffedd5; color: #9a3412; }
.status-mini--green  { background: #d1fae5; color: #065f46; }
.status-mini--emerald{ background: #ecfdf5; color: #047857; }
.status-mini--red    { background: #fee2e2; color: #991b1b; }

.modal-enter-active, .modal-leave-active { transition: opacity .2s ease; }
.modal-enter-active .modal, .modal-leave-active .modal { transition: transform .2s ease, opacity .2s ease; }
.modal-enter-from, .modal-leave-to { opacity: 0; }
.modal-enter-from .modal, .modal-leave-to .modal { transform: scale(.95) translateY(8px); opacity: 0; }
</style>
