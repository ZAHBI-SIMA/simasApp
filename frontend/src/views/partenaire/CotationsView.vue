<template>
  <div class="cotations-view">

    <!-- ── En-tête ─────────────────────────────────────────────────────────── -->
    <div class="page-header">
      <div>
        <h1 class="page-title">Cotations</h1>
        <p class="page-subtitle">Souscriptions finalisées en attente d'émission de contrat</p>
      </div>
    </div>

    <!-- ── Stat cards ─────────────────────────────────────────────────────── -->
    <div class="stats-row">
      <div class="stat-card stat-card--amber">
        <div class="stat-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M9 12h6m-3-3v6M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z"/>
          </svg>
        </div>
        <div class="stat-body">
          <p class="stat-label">En attente</p>
          <p class="stat-value">{{ stats?.pending ?? '—' }}</p>
        </div>
      </div>
      <div class="stat-card stat-card--blue">
        <div class="stat-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>
          </svg>
        </div>
        <div class="stat-body">
          <p class="stat-label">Ce mois</p>
          <p class="stat-value">{{ stats?.issuedThisMonth ?? '—' }}</p>
        </div>
      </div>
      <div class="stat-card stat-card--green">
        <div class="stat-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polyline points="20 6 9 17 4 12"/>
          </svg>
        </div>
        <div class="stat-body">
          <p class="stat-label">Contrats émis total</p>
          <p class="stat-value">{{ stats?.issuedTotal ?? '—' }}</p>
        </div>
      </div>
    </div>

    <!-- ── Filtres ─────────────────────────────────────────────────────────── -->
    <div class="filter-bar">
      <div class="search-wrap">
        <svg class="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
        </svg>
        <input
          v-model="search"
          type="text"
          placeholder="Rechercher par nom ou téléphone…"
          class="search-input"
          @input="onSearchInput"
        />
      </div>
    </div>

    <!-- ── Table ───────────────────────────────────────────────────────────── -->
    <div class="table-card">
      <div v-if="loading" class="table-loading">
        <div class="spinner"></div>
        <span>Chargement des cotations…</span>
      </div>

      <div v-else-if="!cotations.length" class="table-empty">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
          <path d="M9 12h6m-3-3v6M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z"/>
        </svg>
        <p>Aucune cotation en attente</p>
        <span>Les souscriptions finalisées avec paiement confirmé apparaîtront ici</span>
      </div>

      <table v-else class="data-table">
        <thead>
          <tr>
            <th>Souscripteur</th>
            <th>Formule</th>
            <th>Configuration</th>
            <th>Assurés</th>
            <th>Prime TTC</th>
            <th>Date</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in cotations" :key="row.id">
            <td>
              <div class="cell-main">{{ row.subscriberName }}</div>
              <div class="cell-sub">{{ row.subscriberPhone }}</div>
            </td>
            <td>
              <div class="cell-main">{{ row.formula?.name }}</div>
              <div class="cell-sub">{{ row.product?.name }}</div>
            </td>
            <td>
              <span class="badge badge--neutral">{{ formatCoverage(row.coverageType) }}</span>
            </td>
            <td class="cell-center">
              <span class="badge badge--blue">
                {{ countInsured(row.healthInsuredPersons) }} pers.
              </span>
            </td>
            <td class="cell-mono">
              {{ row.premiumPaid ? formatAmount(row.premiumPaid) : '—' }}
            </td>
            <td class="cell-muted">{{ formatDate(row.updatedAt) }}</td>
            <td>
              <div class="action-group">
                <button class="btn btn--primary btn--sm" @click="openIssueModal(row)">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                    <polyline points="14 2 14 8 20 8"/><polyline points="9 12 11 14 15 10"/>
                  </svg>
                  Émettre
                </button>
                <RouterLink :to="`/partenaire/souscriptions/${row.id}`" class="btn btn--ghost btn--sm">
                  Voir
                </RouterLink>
              </div>
            </td>
          </tr>
        </tbody>
      </table>

      <!-- Pagination -->
      <div v-if="totalPages > 1" class="pagination">
        <button class="page-btn" :disabled="page === 1" @click="changePage(page - 1)">‹</button>
        <span class="page-info">Page {{ page }} / {{ totalPages }}</span>
        <button class="page-btn" :disabled="page === totalPages" @click="changePage(page + 1)">›</button>
      </div>
    </div>

    <!-- ── Modal Émettre contrat ──────────────────────────────────────────── -->
    <Transition name="modal">
      <div v-if="modalOpen" class="modal-backdrop" @click.self="closeModal">
        <div class="modal">
          <div class="modal-header">
            <h2 class="modal-title">Émettre le contrat</h2>
            <button class="modal-close" @click="closeModal" type="button">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
              </svg>
            </button>
          </div>

          <div class="modal-body">
            <div class="modal-info-row" v-if="selectedRow">
              <div class="modal-info-item">
                <span class="modal-info-label">Souscripteur</span>
                <span class="modal-info-value">{{ selectedRow.subscriberName }}</span>
              </div>
              <div class="modal-info-item">
                <span class="modal-info-label">Formule</span>
                <span class="modal-info-value">{{ selectedRow.formula?.name }}</span>
              </div>
              <div class="modal-info-item">
                <span class="modal-info-label">Prime</span>
                <span class="modal-info-value">
                  {{ selectedRow.premiumPaid ? formatAmount(selectedRow.premiumPaid) : '—' }}
                </span>
              </div>
            </div>

            <div class="form-grid">
              <div class="form-field">
                <label class="form-label">N° de police <span class="optional">(auto si vide)</span></label>
                <input v-model="issueForm.policeNumber" type="text"
                  placeholder="RELAX-2025-00001" class="form-input" />
              </div>
              <div class="form-field">
                <label class="form-label">Date de début <span class="required">*</span></label>
                <input v-model="issueForm.startDate" type="date" class="form-input"
                  :class="{ 'form-input--error': issueErrors.startDate }" />
                <p v-if="issueErrors.startDate" class="form-error">{{ issueErrors.startDate }}</p>
              </div>
              <div class="form-field">
                <label class="form-label">Date de fin <span class="required">*</span></label>
                <input v-model="issueForm.endDate" type="date" class="form-input"
                  :class="{ 'form-input--error': issueErrors.endDate }" />
                <p v-if="issueErrors.endDate" class="form-error">{{ issueErrors.endDate }}</p>
              </div>
            </div>

            <Transition name="fade">
              <div v-if="issueApiError" class="alert alert--error">{{ issueApiError }}</div>
            </Transition>
          </div>

          <div class="modal-footer">
            <button class="btn btn--ghost" @click="closeModal" type="button">Annuler</button>
            <button class="btn btn--primary" @click="submitIssue" :disabled="issuing" type="button">
              <span v-if="issuing" class="spinner spinner--sm"></span>
              <span>{{ issuing ? 'Émission…' : 'Émettre le contrat' }}</span>
            </button>
          </div>
        </div>
      </div>
    </Transition>

  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { partenaireService, type HealthSubscription, type PartenaireStats } from '@/services/partenaire.service';

// ── State ─────────────────────────────────────────────────────────────────────
const cotations  = ref<HealthSubscription[]>([]);
const stats      = ref<PartenaireStats | null>(null);
const loading    = ref(false);
const search     = ref('');
const page       = ref(1);
const totalPages = ref(1);
let   debounceTimer: ReturnType<typeof setTimeout>;

// Modal
const modalOpen   = ref(false);
const selectedRow = ref<HealthSubscription | null>(null);
const issuing     = ref(false);
const issueApiError = ref('');
const issueForm   = ref({ policeNumber: '', startDate: '', endDate: '' });
const issueErrors = ref({ startDate: '', endDate: '' });

// ── Fetch ─────────────────────────────────────────────────────────────────────
async function fetchStats() {
  try {
    const res = await partenaireService.getStats();
    stats.value = (res as any).data;
  } catch { /* ignore */ }
}

async function fetchCotations() {
  loading.value = true;
  try {
    const res = await partenaireService.listCotations({ page: page.value, limit: 20, search: search.value });
    const body = (res as any);
    cotations.value  = body.data ?? [];
    totalPages.value = body.meta?.totalPages ?? 1;
  } catch {
    cotations.value = [];
  } finally {
    loading.value = false;
  }
}

function onSearchInput() {
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(() => { page.value = 1; fetchCotations(); }, 350);
}

function changePage(p: number) { page.value = p; fetchCotations(); }

// ── Modal ─────────────────────────────────────────────────────────────────────
function openIssueModal(row: HealthSubscription) {
  selectedRow.value  = row;
  issueForm.value    = { policeNumber: '', startDate: '', endDate: '' };
  issueErrors.value  = { startDate: '', endDate: '' };
  issueApiError.value = '';
  modalOpen.value    = true;
}
function closeModal() { modalOpen.value = false; selectedRow.value = null; }

function validateIssueForm(): boolean {
  issueErrors.value = { startDate: '', endDate: '' };
  let ok = true;
  if (!issueForm.value.startDate) { issueErrors.value.startDate = 'Date requise'; ok = false; }
  if (!issueForm.value.endDate)   { issueErrors.value.endDate   = 'Date requise'; ok = false; }
  if (issueForm.value.startDate && issueForm.value.endDate &&
      issueForm.value.endDate <= issueForm.value.startDate) {
    issueErrors.value.endDate = 'La date de fin doit être après la date de début';
    ok = false;
  }
  return ok;
}

async function submitIssue() {
  if (!selectedRow.value || !validateIssueForm()) return;
  issuing.value = true;
  issueApiError.value = '';
  try {
    await partenaireService.issueContract(selectedRow.value.id, {
      startDate:    issueForm.value.startDate,
      endDate:      issueForm.value.endDate,
      policeNumber: issueForm.value.policeNumber || undefined,
    });
    closeModal();
    await Promise.all([fetchStats(), fetchCotations()]);
  } catch (e: any) {
    issueApiError.value = e?.response?.data?.message ?? 'Erreur lors de l\'émission du contrat';
  } finally {
    issuing.value = false;
  }
}

// ── Helpers ───────────────────────────────────────────────────────────────────
function formatDate(d: string) {
  return new Date(d).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' });
}
function formatAmount(a: string | number) {
  return Number(a).toLocaleString('fr-FR') + ' FCFA';
}
function formatCoverage(t: string | null) {
  const map: Record<string, string> = { individuelle: 'Individuelle', duo: 'Duo', famille: 'Famille' };
  return t ? (map[t] ?? t) : '—';
}
function countInsured(persons: unknown[] | null) {
  return Array.isArray(persons) ? persons.length : 1;
}

onMounted(() => { fetchStats(); fetchCotations(); });
</script>

<style scoped>
.cotations-view { display: flex; flex-direction: column; gap: var(--space-6); }

.page-header { display: flex; justify-content: space-between; align-items: flex-start; }
.page-title  { font-size: var(--text-2xl); font-weight: var(--font-bold); color: var(--color-text); margin: 0; }
.page-subtitle { font-size: var(--text-sm); color: var(--color-text-muted); margin: var(--space-1) 0 0; }

/* ── Stats ── */
.stats-row { display: grid; grid-template-columns: repeat(3, 1fr); gap: var(--space-4); }
.stat-card {
  background: var(--color-surface); border-radius: var(--radius-xl);
  border: 1px solid var(--color-border); padding: var(--space-5);
  display: flex; align-items: center; gap: var(--space-4);
  box-shadow: var(--shadow-sm);
}
.stat-icon {
  width: 48px; height: 48px; border-radius: var(--radius-lg);
  display: flex; align-items: center; justify-content: center; flex-shrink: 0;
}
.stat-icon svg { width: 22px; height: 22px; }
.stat-card--amber .stat-icon { background: #fef3c7; color: #d97706; }
.stat-card--blue  .stat-icon { background: #dbeafe; color: #2563eb; }
.stat-card--green .stat-icon { background: #d1fae5; color: #059669; }
.stat-label  { font-size: var(--text-xs); color: var(--color-text-muted); font-weight: var(--font-medium); margin: 0; text-transform: uppercase; letter-spacing: .04em; }
.stat-value  { font-size: var(--text-2xl); font-weight: var(--font-bold); color: var(--color-text); margin: var(--space-1) 0 0; }

/* ── Filter ── */
.filter-bar { display: flex; gap: var(--space-3); }
.search-wrap { position: relative; flex: 1; max-width: 400px; }
.search-icon {
  position: absolute; left: 12px; top: 50%; transform: translateY(-50%);
  width: 16px; height: 16px; color: var(--color-text-muted); pointer-events: none;
}
.search-input {
  width: 100%; padding: 10px 12px 10px 38px; border: 1px solid var(--color-border);
  border-radius: var(--radius-lg); font-size: var(--text-sm); background: var(--color-surface);
  color: var(--color-text); transition: border-color var(--transition-fast);
}
.search-input:focus { outline: none; border-color: var(--color-primary); box-shadow: 0 0 0 3px rgba(37,99,235,.1); }

/* ── Table card ── */
.table-card {
  background: var(--color-surface); border-radius: var(--radius-xl);
  border: 1px solid var(--color-border); box-shadow: var(--shadow-sm); overflow: hidden;
}
.table-loading, .table-empty {
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  gap: var(--space-3); padding: var(--space-16); color: var(--color-text-muted);
}
.table-empty svg { width: 48px; height: 48px; opacity: .35; }
.table-empty p   { font-size: var(--text-base); font-weight: var(--font-medium); margin: 0; color: var(--color-text); }
.table-empty span { font-size: var(--text-sm); text-align: center; }

.data-table { width: 100%; border-collapse: collapse; }
.data-table th {
  background: var(--color-bg); padding: var(--space-3) var(--space-4);
  font-size: var(--text-xs); font-weight: var(--font-semibold); color: var(--color-text-muted);
  text-transform: uppercase; letter-spacing: .05em; text-align: left;
  border-bottom: 1px solid var(--color-border);
}
.data-table td { padding: var(--space-3) var(--space-4); border-bottom: 1px solid var(--color-border); vertical-align: middle; }
.data-table tbody tr:last-child td { border-bottom: none; }
.data-table tbody tr:hover { background: var(--color-bg); }

.cell-main  { font-size: var(--text-sm); font-weight: var(--font-medium); color: var(--color-text); }
.cell-sub   { font-size: var(--text-xs); color: var(--color-text-muted); margin-top: 2px; }
.cell-muted { font-size: var(--text-sm); color: var(--color-text-muted); }
.cell-center { text-align: center; }
.cell-mono  { font-size: var(--text-sm); font-weight: var(--font-semibold); color: var(--color-text); font-variant-numeric: tabular-nums; }

.badge {
  display: inline-flex; align-items: center; padding: 2px 10px;
  border-radius: 999px; font-size: var(--text-xs); font-weight: var(--font-semibold);
}
.badge--neutral { background: var(--color-bg); color: var(--color-text-muted); border: 1px solid var(--color-border); }
.badge--blue    { background: #dbeafe; color: #1d4ed8; }

.action-group { display: flex; gap: var(--space-2); }

/* ── Buttons ── */
.btn {
  display: inline-flex; align-items: center; gap: var(--space-2);
  padding: 8px 16px; border-radius: var(--radius-lg); font-size: var(--text-sm);
  font-weight: var(--font-medium); cursor: pointer; text-decoration: none;
  transition: all var(--transition-fast); border: 1px solid transparent; font-family: var(--font-sans);
}
.btn svg { width: 14px; height: 14px; }
.btn--primary { background: var(--color-primary); color: white; border-color: var(--color-primary); }
.btn--primary:hover { background: var(--color-primary-dark); }
.btn--primary:disabled { opacity: .6; cursor: not-allowed; }
.btn--ghost { background: transparent; color: var(--color-text-muted); border-color: var(--color-border); }
.btn--ghost:hover { background: var(--color-bg); color: var(--color-text); }
.btn--sm { padding: 6px 12px; font-size: var(--text-xs); }

/* ── Pagination ── */
.pagination {
  display: flex; align-items: center; justify-content: center; gap: var(--space-4);
  padding: var(--space-4); border-top: 1px solid var(--color-border);
}
.page-btn {
  width: 32px; height: 32px; border-radius: var(--radius-md); border: 1px solid var(--color-border);
  background: var(--color-surface); cursor: pointer; font-size: var(--text-base); color: var(--color-text-muted);
  display: flex; align-items: center; justify-content: center;
}
.page-btn:hover:not(:disabled) { background: var(--color-bg); color: var(--color-text); }
.page-btn:disabled { opacity: .4; cursor: not-allowed; }
.page-info { font-size: var(--text-sm); color: var(--color-text-muted); }

/* ── Spinner ── */
.spinner {
  width: 20px; height: 20px; border: 2px solid var(--color-border);
  border-top-color: var(--color-primary); border-radius: 50%; animation: spin .7s linear infinite;
}
.spinner--sm { width: 14px; height: 14px; border-width: 2px; border-top-color: white; }
@keyframes spin { to { transform: rotate(360deg); } }

/* ── Modal ── */
.modal-backdrop {
  position: fixed; inset: 0; background: rgba(0,0,0,.45); backdrop-filter: blur(4px);
  display: flex; align-items: center; justify-content: center; z-index: 1000; padding: var(--space-4);
}
.modal {
  background: var(--color-surface); border-radius: var(--radius-2xl);
  box-shadow: var(--shadow-xl); width: 100%; max-width: 540px;
  border: 1px solid var(--color-border);
}
.modal-header {
  display: flex; align-items: center; justify-content: space-between;
  padding: var(--space-5) var(--space-6); border-bottom: 1px solid var(--color-border);
}
.modal-title { font-size: var(--text-lg); font-weight: var(--font-semibold); color: var(--color-text); margin: 0; }
.modal-close {
  width: 32px; height: 32px; border-radius: var(--radius-md); border: none;
  background: var(--color-bg); cursor: pointer; display: flex; align-items: center; justify-content: center;
  color: var(--color-text-muted);
}
.modal-close svg { width: 16px; height: 16px; }
.modal-close:hover { background: var(--color-border); }
.modal-body { padding: var(--space-6); display: flex; flex-direction: column; gap: var(--space-5); }
.modal-footer {
  display: flex; justify-content: flex-end; gap: var(--space-3);
  padding: var(--space-5) var(--space-6); border-top: 1px solid var(--color-border);
}
.modal-info-row {
  display: grid; grid-template-columns: repeat(3, 1fr); gap: var(--space-4);
  background: var(--color-bg); border-radius: var(--radius-lg); padding: var(--space-4);
  border: 1px solid var(--color-border);
}
.modal-info-label { font-size: var(--text-xs); color: var(--color-text-muted); font-weight: var(--font-medium); display: block; text-transform: uppercase; letter-spacing: .04em; }
.modal-info-value { font-size: var(--text-sm); font-weight: var(--font-semibold); color: var(--color-text); display: block; margin-top: 2px; }
.form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: var(--space-4); }
.form-grid .form-field:first-child { grid-column: 1 / -1; }
.form-field { display: flex; flex-direction: column; gap: var(--space-1); }
.form-label { font-size: var(--text-sm); font-weight: var(--font-medium); color: var(--color-text); }
.optional { font-weight: var(--font-normal); color: var(--color-text-muted); font-size: var(--text-xs); }
.required { color: var(--red-500); }
.form-input {
  padding: 10px 12px; border: 1px solid var(--color-border); border-radius: var(--radius-lg);
  font-size: var(--text-sm); background: var(--color-surface); color: var(--color-text);
  transition: border-color var(--transition-fast);
}
.form-input:focus { outline: none; border-color: var(--color-primary); box-shadow: 0 0 0 3px rgba(37,99,235,.1); }
.form-input--error { border-color: var(--red-500); }
.form-error { font-size: var(--text-xs); color: var(--red-500); margin: 0; }
.alert { padding: var(--space-3) var(--space-4); border-radius: var(--radius-lg); font-size: var(--text-sm); }
.alert--error { background: #fef2f2; color: #b91c1c; border: 1px solid #fecaca; }

.modal-enter-active, .modal-leave-active { transition: opacity .2s ease; }
.modal-enter-active .modal, .modal-leave-active .modal { transition: transform .2s ease, opacity .2s ease; }
.modal-enter-from, .modal-leave-to { opacity: 0; }
.modal-enter-from .modal, .modal-leave-to .modal { transform: scale(.95) translateY(8px); opacity: 0; }
.fade-enter-active, .fade-leave-active { transition: opacity .2s ease; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
</style>
