<template>
  <div class="claims-view">
    <!-- En-tête -->
    <div class="page-header">
      <div>
        <h1>Sinistres</h1>
        <p class="subtitle">Gestion et traitement des déclarations de sinistres.</p>
      </div>
      <button class="btn-export" :disabled="claims.length === 0" @click="exportClaims">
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
      <input
        v-model="filters.search"
        type="search"
        placeholder="Rechercher par numéro, nature, client…"
        class="search-input"
        @input="onSearchInput"
      />
      <select v-model="filters.status" class="filter-select" @change="loadClaims(1)">
        <option value="">Tous les statuts</option>
        <option v-for="s in STATUSES" :key="s.value" :value="s.value">{{ s.label }}</option>
      </select>
      <select v-model="filters.assignedTo" class="filter-select" @change="loadClaims(1)">
        <option value="">Toutes les affectations</option>
        <option value="unassigned">Non affectés</option>
      </select>
    </div>

    <!-- Tableau -->
    <div class="table-card">
      <div v-if="loading" class="table-loading">
        <div class="loader" />
        <span>Chargement…</span>
      </div>

      <table v-else-if="claims.length > 0" class="data-table">
        <thead>
          <tr>
            <th>Numéro</th>
            <th>Client</th>
            <th>Nature</th>
            <th>Contrat</th>
            <th>Statut</th>
            <th>Affecté à</th>
            <th>Date</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="claim in claims" :key="claim.id" @click="openDetail(claim)" class="clickable-row">
            <td>
              <span class="claim-num">{{ claim.claimNumber }}</span>
            </td>
            <td>
              <p class="cell-name">{{ claim.client.fullName }}</p>
              <p class="cell-sub">{{ claim.client.phone }}</p>
            </td>
            <td>
              <p class="cell-name">{{ claim.nature }}</p>
              <p class="cell-sub">{{ formatDate(claim.incidentDate) }}</p>
            </td>
            <td class="cell-mono">{{ claim.contractNumber }}</td>
            <td>
              <span class="status-badge" :class="`claim-status--${claim.status.toLowerCase()}`">
                {{ statusLabel(claim.status) }}
              </span>
            </td>
            <td>
              <span v-if="claim.assignedTo" class="assigned-id">{{ claim.assignedTo.slice(0, 8) }}…</span>
              <span v-else class="cell-empty">Non affecté</span>
            </td>
            <td class="cell-date">{{ formatDate(claim.createdAt) }}</td>
            <td>
              <button class="btn-detail" @click.stop="openDetail(claim)">Détail →</button>
            </td>
          </tr>
        </tbody>
      </table>

      <div v-else class="empty-state">
        <p>Aucun sinistre trouvé.</p>
      </div>
    </div>

    <!-- Pagination -->
    <div v-if="meta && meta.totalPages > 1" class="pagination">
      <button class="page-btn" :disabled="meta.page <= 1" @click="loadClaims(meta.page - 1)">
        ‹ Précédent
      </button>
      <span class="page-info">Page {{ meta.page }} / {{ meta.totalPages }} ({{ meta.total }} sinistres)</span>
      <button class="page-btn" :disabled="meta.page >= meta.totalPages" @click="loadClaims(meta.page + 1)">
        Suivant ›
      </button>
    </div>

    <!-- Drawer Détail -->
    <div v-if="selectedClaim" class="drawer-overlay" @click.self="closeDetail">
      <div class="drawer">
        <div class="drawer-header">
          <div>
            <h2>{{ selectedClaim.claimNumber }}</h2>
            <p class="drawer-sub">{{ selectedClaim.client.fullName }} · {{ selectedClaim.client.phone }}</p>
          </div>
          <button class="btn-close" @click="closeDetail">✕</button>
        </div>

        <div class="drawer-body">
          <!-- Infos principales -->
          <div class="detail-section">
            <h4>Déclaration</h4>
            <dl>
              <div class="dl-row"><dt>Nature</dt><dd>{{ selectedClaim.nature }}</dd></div>
              <div class="dl-row"><dt>Date incident</dt><dd>{{ formatDate(selectedClaim.incidentDate) }}</dd></div>
              <div class="dl-row"><dt>Contrat</dt><dd>{{ selectedClaim.contractNumber }}</dd></div>
              <div class="dl-row"><dt>Description</dt><dd>{{ selectedClaim.description }}</dd></div>
            </dl>
          </div>

          <!-- Statut + Affectation -->
          <div class="detail-section">
            <h4>Traitement</h4>
            <div class="action-row">
              <div class="action-group">
                <label>Changer le statut</label>
                <div class="action-inline">
                  <select v-model="newClaimStatus" class="action-select">
                    <option value="">Sélectionner…</option>
                    <option v-for="s in STATUSES" :key="s.value" :value="s.value">{{ s.label }}</option>
                  </select>
                  <button class="btn-sm-primary" :disabled="!newClaimStatus || saving" @click="changeClaimStatus">
                    Appliquer
                  </button>
                </div>
              </div>
              <div class="action-group">
                <label>Affectation</label>
                <div class="action-inline">
                  <select v-model="assignTarget" class="action-select">
                    <option value="">Retirer l'affectation</option>
                    <option v-for="u in gestionnaires" :key="u.id" :value="u.id">
                      {{ u.fullName }} ({{ u.role }})
                    </option>
                  </select>
                  <button class="btn-sm-primary" :disabled="saving" @click="doAssign">
                    Affecter
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- Notes -->
          <div class="detail-section">
            <h4>Notes internes</h4>
            <div v-if="detailLoading" class="notes-loading">Chargement…</div>
            <div v-else-if="claimDetail?.notes?.length === 0" class="no-notes">
              Aucune note.
            </div>
            <div v-else class="notes-list">
              <div
                v-for="note in claimDetail?.notes"
                :key="note.id"
                class="note-item"
                :class="{ 'note--public': !note.isInternal }"
              >
                <div class="note-meta">
                  <span class="note-author">{{ note.authorRole }}</span>
                  <span class="note-date">{{ formatDateTime(note.createdAt) }}</span>
                  <span v-if="!note.isInternal" class="note-public-tag">Visible client</span>
                </div>
                <p class="note-content">{{ note.content }}</p>
              </div>
            </div>
            <div class="add-note">
              <textarea
                v-model="noteContent"
                rows="3"
                placeholder="Ajouter une note interne…"
                class="note-textarea"
              />
              <div class="note-actions">
                <label class="checkbox-label">
                  <input type="checkbox" v-model="noteIsPublic" />
                  Visible par le client
                </label>
                <button class="btn-sm-primary" :disabled="!noteContent.trim() || saving" @click="addNote">
                  Ajouter la note
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue';
import { adminService, type Claim, type ClaimStatus, type AdminUser } from '@/services/admin.service';
import { useExportExcel } from '@/composables/useExportExcel';

const STATUSES: { value: ClaimStatus; label: string }[] = [
  { value: 'DECLARED', label: 'Déclaré' },
  { value: 'UNDER_REVIEW', label: 'En vérification' },
  { value: 'MISSING_DOCUMENTS', label: 'Pièces manquantes' },
  { value: 'VALIDATED', label: 'Validé' },
  { value: 'REJECTED', label: 'Refusé' },
  { value: 'COMPENSATED', label: 'Indemnisé' },
];
const STATUS_LABELS: Record<string, string> = Object.fromEntries(STATUSES.map((s) => [s.value, s.label]));

const loading = ref(false);
const saving = ref(false);
const detailLoading = ref(false);
const claims = ref<Claim[]>([]);
const meta = ref<{ total: number; page: number; limit: number; totalPages: number } | null>(null);
const adminUsers = ref<AdminUser[]>([]);

const selectedClaim = ref<Claim | null>(null);
const claimDetail = ref<Claim | null>(null);
const newClaimStatus = ref<ClaimStatus | ''>('');
const assignTarget = ref('');
const noteContent = ref('');
const noteIsPublic = ref(false);

const filters = reactive({ search: '', status: '' as ClaimStatus | '', assignedTo: '' });

const gestionnaires = computed(() =>
  adminUsers.value.filter((u) => u.role === 'GESTIONNAIRE_SINISTRES' || u.role === 'SUPER_ADMIN')
);

let searchTimer: ReturnType<typeof setTimeout>;
const onSearchInput = () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => loadClaims(1), 400);
};

const statusLabel = (s: string) => STATUS_LABELS[s] ?? s;

const formatDate = (d: string) =>
  new Date(d).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });

const formatDateTime = (d: string) =>
  new Date(d).toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });

const { exportData } = useExportExcel();

const exportClaims = () => {
  const rows = claims.value.map((c) => ({
    'Numéro': c.claimNumber,
    'Client': c.client.fullName,
    'Téléphone': c.client.phone,
    'Nature': c.nature,
    'Date incident': formatDate(c.incidentDate),
    'Contrat': c.contractNumber,
    'Statut': statusLabel(c.status),
    'Affecté à': c.assignedTo ? c.assignedTo.slice(0, 8) + '…' : 'Non affecté',
    'Date déclaration': formatDate(c.createdAt),
  }));
  exportData(rows, `sinistres_${new Date().toISOString().split('T')[0]}`, 'Sinistres');
};

const loadClaims = async (page = 1) => {
  loading.value = true;
  try {
    const res = await adminService.listClaims({
      page,
      limit: 20,
      status: filters.status || undefined,
      assignedTo: filters.assignedTo || undefined,
      search: filters.search || undefined,
    });
    claims.value = res.data;
    meta.value = res.meta;
  } finally {
    loading.value = false;
  }
};

const openDetail = async (claim: Claim) => {
  selectedClaim.value = claim;
  newClaimStatus.value = '';
  assignTarget.value = claim.assignedTo ?? '';
  noteContent.value = '';
  noteIsPublic.value = false;
  detailLoading.value = true;
  try {
    const res = await adminService.getClaim(claim.id);
    claimDetail.value = res.data;
    selectedClaim.value = res.data;
  } finally {
    detailLoading.value = false;
  }
};

const closeDetail = () => { selectedClaim.value = null; claimDetail.value = null; };

const changeClaimStatus = async () => {
  if (!newClaimStatus.value || !selectedClaim.value) return;
  saving.value = true;
  try {
    await adminService.updateClaimStatus(selectedClaim.value.id, newClaimStatus.value);
    await openDetail(selectedClaim.value);
    await loadClaims(meta.value?.page ?? 1);
    newClaimStatus.value = '';
  } finally {
    saving.value = false;
  }
};

const doAssign = async () => {
  if (!selectedClaim.value) return;
  saving.value = true;
  try {
    await adminService.assignClaim(selectedClaim.value.id, assignTarget.value || null);
    await openDetail(selectedClaim.value);
    await loadClaims(meta.value?.page ?? 1);
  } finally {
    saving.value = false;
  }
};

const addNote = async () => {
  if (!selectedClaim.value || !noteContent.value.trim()) return;
  saving.value = true;
  try {
    await adminService.addClaimNote(selectedClaim.value.id, {
      content: noteContent.value.trim(),
      isInternal: !noteIsPublic.value,
    });
    noteContent.value = '';
    await openDetail(selectedClaim.value);
  } finally {
    saving.value = false;
  }
};

onMounted(async () => {
  await loadClaims();
  try {
    const res = await adminService.listAdminUsers();
    adminUsers.value = res.data;
  } catch { /* silencieux */ }
});
</script>

<style scoped>
.claims-view { display: grid; gap: var(--space-6); }

.page-header { display: flex; align-items: flex-start; justify-content: space-between; gap: var(--space-4); }
h1 { margin: 0; font-size: 1.5rem; color: #004B9C; }
.subtitle { margin-top: var(--space-1); color: var(--color-text-secondary); font-size: var(--text-sm); }

.btn-export {
  display: flex; align-items: center; gap: var(--space-2);
  padding: var(--space-2) var(--space-4);
  background: var(--color-primary); color: white;
  border: none; border-radius: var(--radius-md);
  font-size: var(--text-sm); font-weight: var(--font-medium);
  cursor: pointer; transition: all var(--transition-fast);
  white-space: nowrap;
}
.btn-export:hover:not(:disabled) { background: var(--color-primary-dark); transform: translateY(-1px); box-shadow: 0 4px 12px rgba(37, 99, 235, 0.3); }
.btn-export:disabled { opacity: 0.5; cursor: not-allowed; }
.btn-export svg { width: 16px; height: 16px; }

.filters-bar { display: flex; gap: var(--space-3); flex-wrap: wrap; }

.search-input {
  flex: 1; min-width: 220px;
  padding: var(--space-2) var(--space-4);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-surface);
  color: var(--color-text);
  font-size: var(--text-sm);
}

.filter-select {
  padding: var(--space-2) var(--space-4);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-surface);
  color: var(--color-text);
  font-size: var(--text-sm);
  min-width: 160px;
}

.table-card {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-2xl);
  overflow: hidden;
}

.table-loading {
  display: flex; align-items: center; justify-content: center;
  gap: var(--space-3); padding: var(--space-12);
  color: var(--color-text-secondary);
}

.loader {
  width: 24px; height: 24px;
  border: 3px solid rgba(0,0,0,0.1);
  border-top-color: var(--color-primary);
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}
@keyframes spin { to { transform: rotate(360deg); } }

.data-table { width: 100%; border-collapse: collapse; font-size: var(--text-sm); }
.data-table thead { background: var(--color-bg); }
.data-table th {
  padding: var(--space-3) var(--space-4);
  text-align: left;
  font-weight: var(--font-semibold);
  color: var(--color-text-secondary);
  font-size: var(--text-xs);
  text-transform: uppercase;
  letter-spacing: 0.06em;
  border-bottom: 1px solid var(--color-border);
}
.data-table td { padding: var(--space-3) var(--space-4); border-bottom: 1px solid var(--color-border); vertical-align: middle; }
.data-table tr:last-child td { border-bottom: none; }
.clickable-row:hover td { background: var(--color-bg); cursor: pointer; }

.claim-num { font-family: monospace; font-size: var(--text-xs); font-weight: var(--font-semibold); color: var(--color-text); }
.cell-name { margin: 0; font-weight: var(--font-medium); color: var(--color-text); }
.cell-sub { margin: 0; color: var(--color-text-secondary); font-size: var(--text-xs); }
.cell-empty { color: var(--color-text-secondary); font-size: var(--text-xs); }
.cell-date { color: var(--color-text-secondary); white-space: nowrap; }
.cell-mono { font-family: monospace; font-size: var(--text-xs); }
.assigned-id { font-family: monospace; font-size: var(--text-xs); color: var(--color-text-secondary); }

.status-badge {
  display: inline-flex; padding: 3px 10px;
  border-radius: var(--radius-full);
  font-size: var(--text-xs); font-weight: var(--font-semibold);
  white-space: nowrap;
}
.claim-status--declared          { background: #f3f4f6; color: #374151; }
.claim-status--under_review      { background: #dbeafe; color: #1e40af; }
.claim-status--missing_documents { background: #fef3c7; color: #92400e; }
.claim-status--validated         { background: #d1fae5; color: #065f46; }
.claim-status--rejected          { background: #fee2e2; color: #991b1b; }
.claim-status--compensated       { background: #ede9fe; color: #5b21b6; }

.btn-detail {
  font-size: var(--text-xs); font-weight: var(--font-semibold);
  color: var(--color-primary); background: none; border: none; cursor: pointer; white-space: nowrap;
}
.btn-detail:hover { text-decoration: underline; }

.empty-state { padding: var(--space-12); text-align: center; color: var(--color-text-secondary); }

.pagination { display: flex; align-items: center; justify-content: center; gap: var(--space-4); }
.page-btn {
  padding: var(--space-2) var(--space-4);
  border: 1px solid var(--color-border); border-radius: var(--radius-md);
  background: var(--color-surface); color: var(--color-text); font-size: var(--text-sm); cursor: pointer;
}
.page-btn:hover:not(:disabled) { background: var(--color-bg); }
.page-btn:disabled { opacity: 0.4; cursor: not-allowed; }
.page-info { font-size: var(--text-sm); color: var(--color-text-secondary); }

/* Drawer */
.drawer-overlay {
  position: fixed; inset: 0;
  background: rgba(0,0,0,0.4);
  display: flex; justify-content: flex-end;
  z-index: 200;
}

.drawer {
  width: 100%; max-width: 520px;
  height: 100%;
  background: var(--color-surface);
  display: flex; flex-direction: column;
  overflow-y: auto;
  box-shadow: -4px 0 24px rgba(0,0,0,0.15);
}

.drawer-header {
  display: flex; align-items: flex-start; justify-content: space-between;
  padding: var(--space-6);
  border-bottom: 1px solid var(--color-border);
  position: sticky; top: 0;
  background: var(--color-surface);
  z-index: 1;
}
.drawer-header h2 { margin: 0; font-size: var(--text-xl); color: var(--color-text); }
.drawer-sub { margin: var(--space-1) 0 0; font-size: var(--text-sm); color: var(--color-text-secondary); }
.btn-close {
  background: none; border: none;
  font-size: var(--text-lg); color: var(--color-text-secondary);
  cursor: pointer; padding: var(--space-1);
  flex-shrink: 0;
}
.btn-close:hover { color: var(--color-text); }

.drawer-body { padding: var(--space-6); display: flex; flex-direction: column; gap: var(--space-6); }

.detail-section { display: flex; flex-direction: column; gap: var(--space-3); }
.detail-section h4 {
  margin: 0;
  font-size: var(--text-sm); font-weight: var(--font-semibold);
  color: var(--color-text-secondary);
  text-transform: uppercase; letter-spacing: 0.06em;
  padding-bottom: var(--space-2);
  border-bottom: 1px solid var(--color-border);
}

dl { margin: 0; display: flex; flex-direction: column; gap: var(--space-2); }
.dl-row { display: flex; justify-content: space-between; gap: var(--space-3); font-size: var(--text-sm); }
dt { color: var(--color-text-secondary); flex-shrink: 0; }
dd { margin: 0; color: var(--color-text); font-weight: var(--font-medium); text-align: right; }

.action-row { display: flex; flex-direction: column; gap: var(--space-3); }
.action-group { display: flex; flex-direction: column; gap: var(--space-1); }
.action-group label { font-size: var(--text-xs); font-weight: var(--font-semibold); color: var(--color-text-secondary); text-transform: uppercase; }
.action-inline { display: flex; gap: var(--space-2); }
.action-select {
  flex: 1;
  padding: var(--space-2) var(--space-3);
  border: 1px solid var(--color-border); border-radius: var(--radius-md);
  background: var(--color-bg); color: var(--color-text); font-size: var(--text-sm);
}
.btn-sm-primary {
  padding: var(--space-2) var(--space-3);
  background: var(--color-primary); color: white; border: none;
  border-radius: var(--radius-md); font-size: var(--text-sm); font-weight: var(--font-semibold); cursor: pointer;
  white-space: nowrap;
}
.btn-sm-primary:hover:not(:disabled) { opacity: 0.9; }
.btn-sm-primary:disabled { opacity: 0.5; cursor: not-allowed; }

.notes-loading { font-size: var(--text-sm); color: var(--color-text-secondary); }
.no-notes { font-size: var(--text-sm); color: var(--color-text-secondary); font-style: italic; }

.notes-list { display: flex; flex-direction: column; gap: var(--space-3); }
.note-item {
  background: var(--color-bg); border: 1px solid var(--color-border);
  border-radius: var(--radius-md); padding: var(--space-3);
  display: flex; flex-direction: column; gap: var(--space-1);
}
.note--public { border-color: #93c5fd; background: #eff6ff; }
.note-meta { display: flex; align-items: center; gap: var(--space-2); }
.note-author { font-size: var(--text-xs); font-weight: var(--font-semibold); color: var(--color-text-secondary); }
.note-date { font-size: var(--text-xs); color: var(--color-text-secondary); }
.note-public-tag { font-size: var(--text-xs); background: #dbeafe; color: #1e40af; padding: 1px 6px; border-radius: var(--radius-full); }
.note-content { margin: 0; font-size: var(--text-sm); color: var(--color-text); }

.add-note { display: flex; flex-direction: column; gap: var(--space-2); }
.note-textarea {
  padding: var(--space-3); border: 1px solid var(--color-border); border-radius: var(--radius-md);
  background: var(--color-bg); color: var(--color-text); font-size: var(--text-sm);
  font-family: inherit; resize: vertical;
}
.note-actions { display: flex; align-items: center; justify-content: space-between; }
.checkbox-label { display: flex; align-items: center; gap: var(--space-2); font-size: var(--text-sm); cursor: pointer; }
</style>
