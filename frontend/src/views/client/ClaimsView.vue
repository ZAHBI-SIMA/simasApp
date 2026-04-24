<template>
  <div class="page">

    <!-- ── En-tête ──────────────────────────────────────────────────── -->
    <div class="page-header">
      <div>
        <h2 class="page-title">Mes Sinistres</h2>
        <p class="page-sub">Suivez vos déclarations de sinistres en temps réel</p>
      </div>
      <RouterLink to="/client/claims/new" class="btn-primary">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" width="16" height="16">
          <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
        </svg>
        Déclarer un sinistre
      </RouterLink>
    </div>

    <!-- ── Résumé statuts ────────────────────────────────────────────── -->
    <div v-if="!loading && total > 0" class="status-summary">
      <div
        v-for="s in statusSummary"
        :key="s.status"
        :class="['summary-chip', s.cls]"
      >
        <span class="chip-count">{{ s.count }}</span>
        <span class="chip-label">{{ s.label }}</span>
      </div>
    </div>

    <!-- ── Filtres ───────────────────────────────────────────────────── -->
    <div class="filters-bar">
      <div class="filter-tabs">
        <button
          v-for="f in STATUS_FILTERS"
          :key="f.value"
          :class="['filter-tab', { 'filter-tab--active': activeFilter === f.value }]"
          @click="applyFilter(f.value)"
          type="button"
        >
          {{ f.label }}
          <span v-if="f.value === activeFilter && !loading" class="filter-count">{{ total }}</span>
        </button>
      </div>
    </div>

    <!-- ── Skeleton ──────────────────────────────────────────────────── -->
    <div v-if="loading" class="claims-list">
      <div v-for="i in 4" :key="i" class="skeleton-row"></div>
    </div>

    <!-- ── Vide ──────────────────────────────────────────────────────── -->
    <div v-else-if="claims.length === 0" class="empty-state">
      <div class="empty-icon-wrap">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" width="48" height="48">
          <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3.05h16.94a2 2 0 0 0 1.71-3.05L13.71 3.86a2 2 0 0 0-3.42 0z"/>
        </svg>
      </div>
      <p class="empty-title">Aucun sinistre trouvé</p>
      <p class="empty-sub">{{ activeFilter ? 'Aucun sinistre avec ce statut.' : 'Déclarez un sinistre si vous avez subi un dommage.' }}</p>
      <RouterLink to="/client/claims/new" class="btn-primary">Déclarer un sinistre</RouterLink>
    </div>

    <!-- ── Liste sinistres ───────────────────────────────────────────── -->
    <div v-else class="claims-list">
      <div
        v-for="claim in claims"
        :key="claim.id"
        class="claim-card"
        @click="openDetail(claim)"
      >
        <!-- Icône statut -->
        <div :class="['claim-icon', claimIconCls(claim.status)]">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="20" height="20">
            <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3.05h16.94a2 2 0 0 0 1.71-3.05L13.71 3.86a2 2 0 0 0-3.42 0z"/>
            <line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>
          </svg>
        </div>

        <!-- Corps -->
        <div class="claim-body">
          <div class="claim-top">
            <span class="claim-nature">{{ claim.nature }}</span>
            <span :class="['status-badge', claimStatusCls(claim.status)]">{{ claimStatusLabel(claim.status) }}</span>
          </div>
          <p class="claim-desc" v-if="claim.description">{{ claim.description }}</p>
          <div class="claim-meta-row">
            <span class="claim-meta-item">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="12" height="12">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                <polyline points="14 2 14 8 20 8"/>
              </svg>
              {{ claim.contractNumber }}
            </span>
            <span class="claim-meta-item">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="12" height="12">
                <rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/>
                <line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
              </svg>
              Incident : {{ formatDate(claim.incidentDate) }}
            </span>
            <span class="claim-meta-item claim-number">{{ claim.claimNumber }}</span>
          </div>

          <!-- Notes visibles client -->
          <div v-if="claim.notes && claim.notes.length > 0" class="claim-notes">
            <div v-for="note in claim.notes" :key="note.id" class="note-item">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="12" height="12" class="note-icon">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
              </svg>
              <span>{{ note.content }}</span>
            </div>
          </div>
        </div>

        <!-- Date déclaration -->
        <div class="claim-right">
          <span class="claim-date">{{ formatDate(claim.createdAt) }}</span>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" width="14" height="14" class="claim-arrow">
            <polyline points="9 18 15 12 9 6"/>
          </svg>
        </div>
      </div>
    </div>

    <!-- ── Pagination ────────────────────────────────────────────────── -->
    <div v-if="totalPages > 1" class="pagination">
      <button class="page-btn" :disabled="page === 1" @click="goToPage(page - 1)" type="button">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" width="16" height="16">
          <polyline points="15 18 9 12 15 6"/>
        </svg>
      </button>
      <button
        v-for="p in pageNumbers"
        :key="p"
        :class="['page-btn', { 'page-btn--active': p === page }]"
        @click="goToPage(p)"
        type="button"
      >{{ p }}</button>
      <button class="page-btn" :disabled="page === totalPages" @click="goToPage(page + 1)" type="button">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" width="16" height="16">
          <polyline points="9 18 15 12 9 6"/>
        </svg>
      </button>
    </div>

    <!-- ── Erreur ──────────────────────────────────────────────────── -->
    <div v-if="error" class="error-banner">{{ error }}</div>

    <!-- ── Drawer détail sinistre ─────────────────────────────────────── -->
    <Transition name="drawer">
      <div v-if="selectedClaim" class="drawer-overlay" @click.self="selectedClaim = null">
        <aside class="drawer" role="dialog" aria-modal="true">
          <div class="drawer-header">
            <div>
              <h3 class="drawer-title">{{ selectedClaim.nature }}</h3>
              <p class="drawer-sub">{{ selectedClaim.claimNumber }}</p>
            </div>
            <button class="modal-close" @click="selectedClaim = null" type="button">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" width="18" height="18">
                <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
              </svg>
            </button>
          </div>

          <div class="drawer-body">
            <!-- Statut -->
            <div class="stepper">
              <div
                v-for="(step, idx) in CLAIM_STEPS"
                :key="step.status"
                :class="['step', stepState(step.status, selectedClaim.status, idx)]"
              >
                <div class="step-dot">
                  <svg v-if="stepState(step.status, selectedClaim.status, idx) === 'step--done'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" width="12" height="12">
                    <polyline points="20 6 9 17 4 12"/>
                  </svg>
                </div>
                <div class="step-content">
                  <span class="step-label">{{ step.label }}</span>
                  <span v-if="stepState(step.status, selectedClaim.status, idx) === 'step--active'" class="step-active-badge">En cours</span>
                </div>
                <div v-if="idx < CLAIM_STEPS.length - 1" class="step-line"></div>
              </div>
            </div>

            <!-- Infos -->
            <div class="drawer-section">
              <h4 class="drawer-section-title">Détails de la déclaration</h4>
              <div class="info-grid">
                <div class="info-item">
                  <span class="info-label">Contrat</span>
                  <span class="info-value">{{ selectedClaim.contractNumber }}</span>
                </div>
                <div class="info-item">
                  <span class="info-label">Date d'incident</span>
                  <span class="info-value">{{ formatDate(selectedClaim.incidentDate) }}</span>
                </div>
                <div class="info-item">
                  <span class="info-label">Date de déclaration</span>
                  <span class="info-value">{{ formatDate(selectedClaim.createdAt) }}</span>
                </div>
                <div class="info-item">
                  <span class="info-label">Dernière mise à jour</span>
                  <span class="info-value">{{ formatDate(selectedClaim.updatedAt) }}</span>
                </div>
              </div>
            </div>

            <div class="drawer-section" v-if="selectedClaim.description">
              <h4 class="drawer-section-title">Description</h4>
              <p class="drawer-desc">{{ selectedClaim.description }}</p>
            </div>

            <!-- Notes -->
            <div class="drawer-section" v-if="selectedClaim.notes && selectedClaim.notes.length > 0">
              <h4 class="drawer-section-title">Messages du gestionnaire</h4>
              <div class="notes-list">
                <div v-for="note in selectedClaim.notes" :key="note.id" class="note-card">
                  <div class="note-card-header">
                    <span class="note-role">{{ note.authorRole }}</span>
                    <span class="note-date">{{ formatDate(note.createdAt) }}</span>
                  </div>
                  <p class="note-text">{{ note.content }}</p>
                </div>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </Transition>

  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { clientService, type ClientClaim } from '@/services/client.service';

// ── État ─────────────────────────────────────────────────────────────────────
const claims       = ref<ClientClaim[]>([]);
const loading      = ref(true);
const error        = ref('');
const activeFilter = ref('');
const page         = ref(1);
const total        = ref(0);
const totalPages   = ref(1);
const selectedClaim = ref<ClientClaim | null>(null);
const allClaims    = ref<ClientClaim[]>([]); // pour le résumé statuts

const LIMIT = 10;

const STATUS_FILTERS = [
  { label: 'Tous',              value: '' },
  { label: 'Déclarés',          value: 'DECLARED' },
  { label: 'En cours',          value: 'UNDER_REVIEW' },
  { label: 'Docs manquants',    value: 'MISSING_DOCUMENTS' },
  { label: 'Validés',           value: 'VALIDATED' },
  { label: 'Indemnisés',        value: 'COMPENSATED' },
  { label: 'Rejetés',           value: 'REJECTED' },
];

const CLAIM_STEPS = [
  { status: 'DECLARED',          label: 'Déclaré' },
  { status: 'UNDER_REVIEW',      label: 'En cours d\'examen' },
  { status: 'MISSING_DOCUMENTS', label: 'Documents requis' },
  { status: 'VALIDATED',         label: 'Validé' },
  { status: 'COMPENSATED',       label: 'Indemnisé' },
];

const CLAIM_STATUS_MAP: Record<string, { label: string; cls: string; iconCls: string; chipCls: string }> = {
  DECLARED:          { label: 'Déclaré',        cls: 'status--pending', iconCls: 'icon--blue',   chipCls: 'chip--blue'   },
  UNDER_REVIEW:      { label: 'En cours',       cls: 'status--pending', iconCls: 'icon--blue',   chipCls: 'chip--blue'   },
  MISSING_DOCUMENTS: { label: 'Docs manquants', cls: 'status--warning', iconCls: 'icon--orange', chipCls: 'chip--orange' },
  VALIDATED:         { label: 'Validé',         cls: 'status--active',  iconCls: 'icon--green',  chipCls: 'chip--green'  },
  COMPENSATED:       { label: 'Indemnisé',      cls: 'status--active',  iconCls: 'icon--green',  chipCls: 'chip--green'  },
  REJECTED:          { label: 'Rejeté',         cls: 'status--error',   iconCls: 'icon--red',    chipCls: 'chip--red'    },
};

const pageNumbers = computed(() => {
  const pages: number[] = [];
  const start = Math.max(1, page.value - 2);
  const end   = Math.min(totalPages.value, start + 4);
  for (let i = start; i <= end; i++) pages.push(i);
  return pages;
});

const statusSummary = computed(() => {
  const counts: Record<string, number> = {};
  allClaims.value.forEach(c => { counts[c.status] = (counts[c.status] || 0) + 1; });
  return Object.entries(counts)
    .filter(([, n]) => n > 0)
    .map(([status, count]) => ({
      status,
      count,
      label: CLAIM_STATUS_MAP[status]?.label ?? status,
      cls: CLAIM_STATUS_MAP[status]?.chipCls ?? 'chip--blue',
    }));
});

// ── Chargement ───────────────────────────────────────────────────────────────
const load = async (resetSummary = false) => {
  loading.value = true;
  error.value   = '';
  try {
    const res = await clientService.getClaims({
      page: page.value,
      limit: LIMIT,
      status: activeFilter.value || undefined,
    });
    claims.value     = res.data;
    total.value      = res.meta.total;
    totalPages.value = res.meta.totalPages;

    if (resetSummary) {
      // Charger tous pour le résumé (max 100)
      const all = await clientService.getClaims({ limit: 100 });
      allClaims.value = all.data;
    }
  } catch (e: unknown) {
    error.value = e instanceof Error ? e.message : 'Erreur de chargement.';
  } finally {
    loading.value = false;
  }
};

const applyFilter = (val: string) => {
  activeFilter.value = val;
  page.value = 1;
  load();
};

const goToPage = (p: number) => {
  page.value = p;
  load();
};

const openDetail = (claim: ClientClaim) => {
  selectedClaim.value = claim;
};

onMounted(() => load(true));

// ── Stepper ──────────────────────────────────────────────────────────────────
const STEP_ORDER = ['DECLARED', 'UNDER_REVIEW', 'MISSING_DOCUMENTS', 'VALIDATED', 'COMPENSATED'];

const stepState = (stepStatus: string, currentStatus: string, idx: number) => {
  const currentIdx = STEP_ORDER.indexOf(currentStatus);
  if (currentStatus === 'REJECTED') return idx <= 1 ? 'step--done' : 'step--idle';
  if (idx < currentIdx) return 'step--done';
  if (stepStatus === currentStatus) return 'step--active';
  return 'step--idle';
};

// ── Helpers ──────────────────────────────────────────────────────────────────
const formatDate = (iso: string | null | undefined) =>
  iso ? new Date(iso).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';

const claimStatusLabel = (s: string) => CLAIM_STATUS_MAP[s]?.label   ?? s;
const claimStatusCls   = (s: string) => CLAIM_STATUS_MAP[s]?.cls     ?? 'status--neutral';
const claimIconCls     = (s: string) => CLAIM_STATUS_MAP[s]?.iconCls ?? 'icon--blue';
</script>

<style scoped>
.page { display: flex; flex-direction: column; gap: var(--space-6); }

/* ── En-tête ──────────────────────────────────────────────────────── */
.page-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-4);
  flex-wrap: wrap;
}

.page-title { font-size: var(--text-2xl); font-weight: var(--font-bold); color: var(--color-text); margin: 0 0 4px 0; }
.page-sub   { font-size: var(--text-sm); color: var(--color-text-secondary); margin: 0; }

.btn-primary {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-2) var(--space-4);
  background: var(--color-primary);
  color: white;
  border-radius: var(--radius-lg);
  font-size: var(--text-sm);
  font-weight: var(--font-semibold);
  text-decoration: none;
  border: none;
  cursor: pointer;
  transition: opacity var(--transition-fast);
}

.btn-primary:hover { opacity: 0.85; }

/* ── Résumé statuts ───────────────────────────────────────────────── */
.status-summary {
  display: flex;
  gap: var(--space-2);
  flex-wrap: wrap;
}

.summary-chip {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-1) var(--space-3);
  border-radius: var(--radius-full);
  font-size: var(--text-xs);
  font-weight: var(--font-semibold);
}

.chip-count {
  font-size: var(--text-sm);
  font-weight: var(--font-bold);
}

.chip--blue   { background: rgba(0,75,156,0.08);   color: #004B9C; }
.chip--orange { background: rgba(249,115,22,0.1);  color: #EA580C; }
.chip--green  { background: rgba(16,185,129,0.1);  color: #059669; }
.chip--red    { background: rgba(239,68,68,0.1);   color: #DC2626; }

/* ── Filtres ───────────────────────────────────────────────────────── */
.filters-bar {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-2xl);
  padding: var(--space-2);
  display: inline-flex;
  overflow-x: auto;
}

.filter-tabs { display: flex; gap: var(--space-1); }

.filter-tab {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-2) var(--space-3);
  border: none;
  border-radius: var(--radius-xl);
  font-size: var(--text-sm);
  font-weight: var(--font-medium);
  color: var(--color-text-secondary);
  background: transparent;
  cursor: pointer;
  white-space: nowrap;
  transition: all var(--transition-fast);
}

.filter-tab:hover { background: var(--color-bg); color: var(--color-text); }
.filter-tab--active { background: var(--color-primary); color: white; font-weight: var(--font-semibold); }

.filter-count {
  background: rgba(255,255,255,0.25);
  font-size: 11px;
  font-weight: var(--font-bold);
  padding: 1px 6px;
  border-radius: var(--radius-full);
}

.filter-tab:not(.filter-tab--active) .filter-count {
  background: var(--color-primary-light);
  color: var(--color-primary);
}

/* ── Liste ─────────────────────────────────────────────────────────── */
.claims-list { display: flex; flex-direction: column; gap: var(--space-3); }

.claim-card {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-2xl);
  padding: var(--space-4) var(--space-5);
  display: flex;
  align-items: flex-start;
  gap: var(--space-4);
  cursor: pointer;
  transition: transform var(--transition-fast), box-shadow var(--transition-fast);
}

.claim-card:hover { transform: translateY(-1px); box-shadow: var(--shadow-md); }

.claim-icon {
  width: 44px;
  height: 44px;
  border-radius: var(--radius-xl);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.icon--blue   { background: rgba(0,75,156,0.1);   color: #004B9C; }
.icon--orange { background: rgba(249,115,22,0.12); color: #EA580C; }
.icon--green  { background: rgba(16,185,129,0.1);  color: #059669; }
.icon--red    { background: rgba(239,68,68,0.1);   color: #DC2626; }

.claim-body { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: var(--space-2); }

.claim-top { display: flex; align-items: center; justify-content: space-between; gap: var(--space-2); }

.claim-nature { font-size: var(--text-base); font-weight: var(--font-bold); color: var(--color-text); }

.claim-desc {
  font-size: var(--text-sm);
  color: var(--color-text-secondary);
  margin: 0;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.claim-meta-row {
  display: flex;
  align-items: center;
  gap: var(--space-4);
  flex-wrap: wrap;
}

.claim-meta-item {
  display: flex;
  align-items: center;
  gap: var(--space-1);
  font-size: var(--text-xs);
  color: var(--color-text-secondary);
}

.claim-number { font-family: ui-monospace, monospace; }

.claim-notes { display: flex; flex-direction: column; gap: var(--space-1); }

.note-item {
  display: flex;
  align-items: flex-start;
  gap: var(--space-2);
  font-size: var(--text-xs);
  color: var(--color-text-secondary);
  background: var(--color-bg);
  padding: var(--space-2) var(--space-3);
  border-radius: var(--radius-lg);
  border-left: 2px solid var(--color-primary);
}

.note-icon { color: var(--color-primary); flex-shrink: 0; margin-top: 1px; }

.claim-right {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: var(--space-2);
  flex-shrink: 0;
}

.claim-date { font-size: var(--text-xs); color: var(--color-text-secondary); }
.claim-arrow { color: var(--color-text-secondary); }

/* ── Skeleton ──────────────────────────────────────────────────────── */
.skeleton-row {
  height: 96px;
  border-radius: var(--radius-2xl);
  background: linear-gradient(90deg, var(--color-bg) 25%, var(--color-border) 50%, var(--color-bg) 75%);
  background-size: 200% 100%;
  animation: shimmer 1.5s infinite;
}

/* ── Status badges ─────────────────────────────────────────────────── */
.status-badge {
  font-size: 11px;
  font-weight: var(--font-semibold);
  padding: 2px 10px;
  border-radius: var(--radius-full);
  white-space: nowrap;
  flex-shrink: 0;
}

.status--active  { background: rgba(16,185,129,0.12); color: #059669; }
.status--pending { background: rgba(245,158,11,0.12);  color: #D97706; }
.status--warning { background: rgba(249,115,22,0.12);  color: #EA580C; }
.status--error   { background: rgba(239,68,68,0.12);   color: #DC2626; }
.status--neutral { background: var(--color-bg); color: var(--color-text-secondary); border: 1px solid var(--color-border); }

/* ── Vide ──────────────────────────────────────────────────────────── */
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-16) var(--space-4);
}

.empty-icon-wrap {
  width: 72px;
  height: 72px;
  border-radius: 50%;
  background: rgba(249,115,22,0.08);
  color: #EA580C;
  display: flex;
  align-items: center;
  justify-content: center;
}

.empty-title { font-size: var(--text-lg); font-weight: var(--font-bold); color: var(--color-text); margin: 0; }
.empty-sub   { font-size: var(--text-sm); color: var(--color-text-secondary); margin: 0; }

/* ── Pagination ────────────────────────────────────────────────────── */
.pagination {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-1);
}

.page-btn {
  min-width: 36px;
  height: 36px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  background: var(--color-surface);
  color: var(--color-text);
  font-size: var(--text-sm);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all var(--transition-fast);
}

.page-btn:hover:not(:disabled) { background: var(--color-bg); border-color: var(--color-primary); color: var(--color-primary); }
.page-btn--active { background: var(--color-primary); border-color: var(--color-primary); color: white; }
.page-btn:disabled { opacity: 0.4; cursor: not-allowed; }

/* ── Erreur ────────────────────────────────────────────────────────── */
.error-banner {
  padding: var(--space-4);
  background: rgba(239,68,68,0.08);
  border: 1px solid rgba(239,68,68,0.25);
  border-radius: var(--radius-xl);
  color: #DC2626;
  font-size: var(--text-sm);
}

/* ── Drawer ────────────────────────────────────────────────────────── */
.drawer-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.4);
  z-index: 500;
  display: flex;
  justify-content: flex-end;
}

.drawer {
  width: 100%;
  max-width: 480px;
  background: var(--color-surface);
  height: 100%;
  overflow-y: auto;
  box-shadow: -8px 0 32px rgba(0,0,0,0.15);
  display: flex;
  flex-direction: column;
}

.drawer-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-3);
  padding: var(--space-5) var(--space-6);
  border-bottom: 1px solid var(--color-border);
  position: sticky;
  top: 0;
  background: var(--color-surface);
  z-index: 10;
}

.drawer-title { font-size: var(--text-xl); font-weight: var(--font-bold); color: var(--color-text); margin: 0 0 4px 0; }
.drawer-sub   { font-size: var(--text-sm); color: var(--color-text-secondary); margin: 0; font-family: ui-monospace, monospace; }

.modal-close {
  width: 32px;
  height: 32px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  background: var(--color-bg);
  color: var(--color-text-secondary);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  transition: all var(--transition-fast);
}

.modal-close:hover { background: var(--color-border); color: var(--color-text); }

.drawer-body {
  flex: 1;
  padding: var(--space-5) var(--space-6);
  display: flex;
  flex-direction: column;
  gap: var(--space-6);
}

/* Stepper */
.stepper { display: flex; flex-direction: column; gap: 0; }

.step {
  display: grid;
  grid-template-columns: 28px 1fr;
  grid-template-rows: auto auto;
  gap: 0 var(--space-3);
  position: relative;
}

.step-dot {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  border: 2px solid var(--color-border);
  background: var(--color-bg);
  display: flex;
  align-items: center;
  justify-content: center;
  grid-row: 1;
  grid-column: 1;
  z-index: 1;
  flex-shrink: 0;
  transition: all var(--transition-fast);
}

.step--done  .step-dot { background: #059669; border-color: #059669; color: white; }
.step--active .step-dot { background: var(--color-primary); border-color: var(--color-primary); }

.step-content {
  grid-row: 1;
  grid-column: 2;
  display: flex;
  align-items: center;
  gap: var(--space-2);
  min-height: 28px;
  padding: 4px 0;
}

.step-label {
  font-size: var(--text-sm);
  font-weight: var(--font-medium);
  color: var(--color-text-secondary);
}

.step--done .step-label, .step--active .step-label { color: var(--color-text); font-weight: var(--font-semibold); }

.step-active-badge {
  font-size: 10px;
  font-weight: var(--font-bold);
  background: var(--color-primary-light);
  color: var(--color-primary);
  padding: 1px 8px;
  border-radius: var(--radius-full);
}

.step-line {
  grid-row: 2;
  grid-column: 1;
  width: 2px;
  height: 20px;
  background: var(--color-border);
  margin: 2px auto;
}

.step--done + .step .step-line,
.step--done .step-line { background: #059669; }

/* Sections drawer */
.drawer-section { display: flex; flex-direction: column; gap: var(--space-3); }

.drawer-section-title {
  font-size: var(--text-sm);
  font-weight: var(--font-bold);
  color: var(--color-text);
  margin: 0;
  padding-bottom: var(--space-2);
  border-bottom: 1px solid var(--color-border);
}

.info-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--space-3);
}

.info-item { display: flex; flex-direction: column; gap: 3px; }
.info-label { font-size: var(--text-xs); font-weight: var(--font-bold); color: var(--color-text-secondary); text-transform: uppercase; letter-spacing: 0.06em; }
.info-value { font-size: var(--text-sm); font-weight: var(--font-medium); color: var(--color-text); }

.drawer-desc {
  font-size: var(--text-sm);
  color: var(--color-text-secondary);
  line-height: var(--leading-relaxed);
  margin: 0;
  background: var(--color-bg);
  padding: var(--space-4);
  border-radius: var(--radius-lg);
}

.notes-list { display: flex; flex-direction: column; gap: var(--space-3); }

.note-card {
  background: var(--color-bg);
  border: 1px solid var(--color-border);
  border-left: 3px solid var(--color-primary);
  border-radius: var(--radius-lg);
  padding: var(--space-3) var(--space-4);
}

.note-card-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: var(--space-2); }
.note-role  { font-size: var(--text-xs); font-weight: var(--font-bold); color: var(--color-primary); text-transform: uppercase; letter-spacing: 0.04em; }
.note-date  { font-size: var(--text-xs); color: var(--color-text-secondary); }
.note-text  { font-size: var(--text-sm); color: var(--color-text); margin: 0; line-height: var(--leading-relaxed); }

/* ── Drawer transition ─────────────────────────────────────────────── */
.drawer-enter-active, .drawer-leave-active { transition: opacity 250ms ease; }
.drawer-enter-from, .drawer-leave-to { opacity: 0; }
.drawer-enter-active .drawer, .drawer-leave-active .drawer { transition: transform 250ms ease; }
.drawer-enter-from .drawer, .drawer-leave-to .drawer { transform: translateX(100%); }

@keyframes shimmer {
  0%   { background-position:  200% 0; }
  100% { background-position: -200% 0; }
}

@media (max-width: 640px) {
  .info-grid    { grid-template-columns: 1fr; }
  .filter-tabs  { flex-wrap: wrap; }
  .drawer       { max-width: 100%; }
}
</style>
