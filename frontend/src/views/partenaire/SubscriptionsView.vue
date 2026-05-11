<template>
  <div class="subs-view">

    <!-- ── Onglets ──────────────────────────────────────────────────────── -->
    <div class="tabs-bar">
      <button class="tab-btn" :class="{ 'tab-btn--active': mode === 'pending' }" @click="switchMode('pending')">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16">
          <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
        </svg>
        Cotations en attente
        <span class="tab-count">{{ mode === 'pending' ? meta?.total ?? 0 : pendingCount }}</span>
      </button>

      <button class="tab-btn" :class="{ 'tab-btn--active': mode === 'distributeur' }" @click="switchMode('distributeur')">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16">
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
        </svg>
        À valider (distributeur)
        <span class="tab-count tab-count--orange">{{ mode === 'distributeur' ? meta?.total ?? 0 : distPendingCount }}</span>
      </button>

      <button class="tab-btn" :class="{ 'tab-btn--active': mode === 'issued' }" @click="switchMode('issued')">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16">
          <polyline points="20 6 9 17 4 12"/>
        </svg>
        Contrats émis
        <span class="tab-count tab-count--success">{{ mode === 'issued' ? meta?.total ?? 0 : '' }}</span>
      </button>
    </div>

    <!-- ── Barre de recherche ────────────────────────────────────────────── -->
    <div class="search-bar">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16">
        <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
      </svg>
      <input v-model="search" class="search-input" placeholder="Rechercher un souscripteur…"
        @input="onSearch" />
    </div>

    <!-- ══════════════════════════════════════════════════════════════════ -->
    <!-- ONGLETS pending / issued (souscriptions santé classiques)         -->
    <!-- ══════════════════════════════════════════════════════════════════ -->
    <div v-if="mode !== 'distributeur'" class="table-card">
      <div v-if="loading" class="table-loading"><div class="loader-spin"></div><span>Chargement…</span></div>

      <template v-else-if="list.length > 0">
        <div class="results-count">{{ meta?.total }} souscription{{ (meta?.total ?? 0) > 1 ? 's' : '' }}</div>

        <table class="data-table">
          <thead>
            <tr>
              <th>Souscripteur</th>
              <th>Assurés</th>
              <th>Couverture</th>
              <th>Formule</th>
              <th>Prime</th>
              <th v-if="mode === 'issued'">N° Police</th>
              <th>{{ mode === 'pending' ? 'Reçu le' : 'Émis le' }}</th>
              <th class="col-action">Action</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="sub in list" :key="sub.id">
              <td>
                <p class="cell-name">{{ sub.subscriberName }}</p>
                <p class="cell-sub">{{ sub.subscriberPhone }}</p>
              </td>
              <td class="cell-muted">
                {{ insuredCount(sub) }} personne{{ insuredCount(sub) > 1 ? 's' : '' }}
              </td>
              <td><span class="badge-coverage">{{ coverageLabel(sub.coverageType) }}</span></td>
              <td class="cell-muted">{{ sub.formula.name }}</td>
              <td class="cell-muted">{{ formatAmount(sub.premiumPaid) }}</td>
              <td v-if="mode === 'issued'">
                <span class="badge-police">{{ sub.contractNumber }}</span>
              </td>
              <td class="cell-muted">{{ formatDate(mode === 'pending' ? sub.createdAt : sub.updatedAt) }}</td>
              <td>
                <RouterLink :to="`/partenaire/souscriptions/${sub.id}`" class="btn-action">
                  {{ mode === 'pending' ? 'Émettre' : 'Voir' }}
                </RouterLink>
              </td>
            </tr>
          </tbody>
        </table>

        <div v-if="meta && meta.totalPages > 1" class="pagination">
          <button class="page-btn" :disabled="page === 1" @click="load(page - 1)">‹</button>
          <button v-for="pg in pagesToShow" :key="pg" class="page-btn"
            :class="{ 'page-btn--active': pg === page }" @click="load(pg)">{{ pg }}</button>
          <button class="page-btn" :disabled="page === meta.totalPages" @click="load(page + 1)">›</button>
        </div>
      </template>

      <div v-else class="table-empty">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" width="48" height="48">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
          <polyline points="14 2 14 8 20 8"/>
        </svg>
        <p v-if="mode === 'pending'">Aucune cotation en attente</p>
        <p v-else>Aucun contrat émis pour le moment</p>
      </div>
    </div>

    <!-- ══════════════════════════════════════════════════════════════════ -->
    <!-- ONGLET distributeur : À valider                                   -->
    <!-- ══════════════════════════════════════════════════════════════════ -->
    <div v-else class="table-card">
      <div v-if="loading" class="table-loading"><div class="loader-spin"></div><span>Chargement…</span></div>

      <template v-else-if="distList.length > 0">
        <div class="results-count">
          {{ meta?.total }} contrat{{ (meta?.total ?? 0) > 1 ? 's' : '' }} en attente de validation
        </div>

        <table class="data-table">
          <thead>
            <tr>
              <th>Souscripteur</th>
              <th>Produit / Formule</th>
              <th>Distributeur</th>
              <th>Prime</th>
              <th>Payé le</th>
              <th class="col-actions-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="sub in distList" :key="sub.id">
              <td>
                <p class="cell-name">{{ sub.subscriberName }}</p>
                <p class="cell-sub">{{ sub.subscriberPhone }}</p>
              </td>
              <td>
                <p class="cell-name">{{ sub.product.name }}</p>
                <p class="cell-sub">{{ sub.formula.name }}</p>
              </td>
              <td>
                <p class="cell-name">{{ sub.distributeur?.name ?? '—' }}</p>
                <p class="cell-sub">{{ sub.distributeur?.code ?? '' }}</p>
              </td>
              <td class="cell-muted">{{ formatAmount(sub.premiumPaid) }}</td>
              <td class="cell-muted">{{ sub.paidAt ? formatDate(sub.paidAt) : '—' }}</td>
              <td class="col-actions-2">
                <div class="action-btns">
                  <button class="btn-validate" @click="openValidateModal(sub)" title="Valider">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" width="14" height="14">
                      <polyline points="20 6 9 17 4 12"/>
                    </svg>
                    Valider
                  </button>
                  <button class="btn-reject" @click="openRejectModal(sub)" title="Rejeter">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" width="14" height="14">
                      <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                    </svg>
                    Rejeter
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>

        <div v-if="meta && meta.totalPages > 1" class="pagination">
          <button class="page-btn" :disabled="page === 1" @click="loadDist(page - 1)">‹</button>
          <button v-for="pg in pagesToShow" :key="pg" class="page-btn"
            :class="{ 'page-btn--active': pg === page }" @click="loadDist(pg)">{{ pg }}</button>
          <button class="page-btn" :disabled="page === meta.totalPages" @click="loadDist(page + 1)">›</button>
        </div>
      </template>

      <div v-else class="table-empty">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" width="48" height="48">
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
        </svg>
        <p>Aucun contrat distributeur en attente de validation</p>
      </div>
    </div>

    <!-- ════════════════════════════════════════════════════════════════════ -->
    <!-- MODAL — Valider le contrat                                           -->
    <!-- ════════════════════════════════════════════════════════════════════ -->
    <Teleport to="body">
      <div v-if="validateModal.open" class="modal-backdrop" @click.self="validateModal.open = false">
        <div class="modal-box">
          <div class="modal-header">
            <h3 class="modal-title">Valider le contrat</h3>
            <button class="modal-close" @click="validateModal.open = false">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="18" height="18">
                <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
              </svg>
            </button>
          </div>

          <div class="modal-body" v-if="validateModal.sub">
            <div class="modal-info-row">
              <span class="modal-info-label">Souscripteur</span>
              <span class="modal-info-value">{{ validateModal.sub.subscriberName }}</span>
            </div>
            <div class="modal-info-row">
              <span class="modal-info-label">Produit / Formule</span>
              <span class="modal-info-value">{{ validateModal.sub.product.name }} — {{ validateModal.sub.formula.name }}</span>
            </div>
            <div class="modal-info-row">
              <span class="modal-info-label">Prime payée</span>
              <span class="modal-info-value">{{ formatAmount(validateModal.sub.premiumPaid) }}</span>
            </div>

            <div class="form-group">
              <label class="form-label">N° de police <span class="hint">(généré automatiquement si vide)</span></label>
              <input v-model="validateModal.contractNumber" class="form-input" placeholder="Ex : RELAX-2026-00001" />
            </div>
            <div class="form-row-2">
              <div class="form-group">
                <label class="form-label">Date de début <span class="req">*</span></label>
                <input v-model="validateModal.startDate" type="date" class="form-input" required />
              </div>
              <div class="form-group">
                <label class="form-label">Date de fin <span class="req">*</span></label>
                <input v-model="validateModal.endDate" type="date" class="form-input" required />
              </div>
            </div>

            <div v-if="validateModal.error" class="form-error">{{ validateModal.error }}</div>
          </div>

          <div class="modal-footer">
            <button class="btn-cancel" @click="validateModal.open = false">Annuler</button>
            <button class="btn-confirm-validate" :disabled="validateModal.loading" @click="confirmValidate">
              <span v-if="validateModal.loading" class="btn-spinner"/>
              {{ validateModal.loading ? 'Validation…' : 'Valider le contrat' }}
            </button>
          </div>
        </div>
      </div>
    </Teleport>

    <!-- ════════════════════════════════════════════════════════════════════ -->
    <!-- MODAL — Rejeter le contrat                                           -->
    <!-- ════════════════════════════════════════════════════════════════════ -->
    <Teleport to="body">
      <div v-if="rejectModal.open" class="modal-backdrop" @click.self="rejectModal.open = false">
        <div class="modal-box modal-box--sm">
          <div class="modal-header">
            <h3 class="modal-title">Rejeter le contrat</h3>
            <button class="modal-close" @click="rejectModal.open = false">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="18" height="18">
                <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
              </svg>
            </button>
          </div>

          <div class="modal-body" v-if="rejectModal.sub">
            <p class="modal-warn">
              Le contrat de <strong>{{ rejectModal.sub.subscriberName }}</strong> sera annulé et le distributeur
              <strong>{{ rejectModal.sub.distributeur?.name }}</strong> sera notifié.
            </p>
            <div class="form-group">
              <label class="form-label">Motif de rejet <span class="hint">(optionnel)</span></label>
              <textarea v-model="rejectModal.reason" class="form-input form-textarea"
                placeholder="Expliquez brièvement la raison du rejet…" rows="3" />
            </div>
            <div v-if="rejectModal.error" class="form-error">{{ rejectModal.error }}</div>
          </div>

          <div class="modal-footer">
            <button class="btn-cancel" @click="rejectModal.open = false">Annuler</button>
            <button class="btn-confirm-reject" :disabled="rejectModal.loading" @click="confirmReject">
              <span v-if="rejectModal.loading" class="btn-spinner"/>
              {{ rejectModal.loading ? 'Rejet…' : 'Confirmer le rejet' }}
            </button>
          </div>
        </div>
      </div>
    </Teleport>

  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import {
  partenaireService,
  type HealthSubscription,
  type DistributeurPendingContract,
} from '@/services/partenaire.service';

type Mode = 'pending' | 'issued' | 'distributeur';

const mode  = ref<Mode>('pending');
const list  = ref<HealthSubscription[]>([]);
const distList = ref<DistributeurPendingContract[]>([]);
const meta  = ref<{ total: number; page: number; limit: number; totalPages: number } | null>(null);
const page  = ref(1);
const loading = ref(false);
const search  = ref('');
const pendingCount     = ref(0);
const distPendingCount = ref(0);

let searchTimer: ReturnType<typeof setTimeout>;

// ── Pagination ──────────────────────────────────────────────────────────────
const pagesToShow = computed(() => {
  if (!meta.value) return [];
  const cur = page.value; const total = meta.value.totalPages;
  const pages: number[] = [];
  for (let i = Math.max(1, cur - 2); i <= Math.min(total, cur + 2); i++) pages.push(i);
  return pages;
});

// ── Chargement santé classique ──────────────────────────────────────────────
const load = async (p = 1) => {
  page.value = p;
  loading.value = true;
  try {
    const res: any = await partenaireService.listSubscriptions({
      page: p, limit: 15, mode: mode.value as 'pending' | 'issued',
    });
    list.value = res.data ?? [];
    meta.value = res.meta ?? null;
  } finally {
    loading.value = false;
  }
};

// ── Chargement contrats distributeur ────────────────────────────────────────
const loadDist = async (p = 1) => {
  page.value = p;
  loading.value = true;
  try {
    const res: any = await partenaireService.listDistributeurPending({
      page: p, limit: 15, search: search.value || undefined,
    });
    distList.value = res.data ?? [];
    meta.value     = res.meta ?? null;
    distPendingCount.value = res.meta?.total ?? 0;
  } finally {
    loading.value = false;
  }
};

const switchMode = (m: Mode) => {
  mode.value  = m;
  search.value = '';
  if (m === 'distributeur') loadDist(1);
  else load(1);
};

const onSearch = () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => {
    if (mode.value === 'distributeur') loadDist(1);
    else load(1);
  }, 350);
};

// ── Formatage ────────────────────────────────────────────────────────────────
const insuredCount = (sub: HealthSubscription) =>
  Array.isArray(sub.healthInsuredPersons) ? sub.healthInsuredPersons.length : 0;

const coverageLabel = (type: string | null) => {
  const map: Record<string, string> = { individuelle: 'Individuelle', duo: 'Duo', famille: 'Famille' };
  return type ? (map[type] ?? type) : '—';
};

const formatAmount = (amount: string | null | undefined) =>
  amount ? `${Number(amount).toLocaleString('fr-FR')} FCFA` : '—';

const formatDate = (date: string) =>
  new Date(date).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' });

// ── Modal Valider ─────────────────────────────────────────────────────────────
const validateModal = ref<{
  open: boolean;
  sub:  DistributeurPendingContract | null;
  contractNumber: string;
  startDate: string;
  endDate:   string;
  loading:   boolean;
  error:     string;
}>({
  open: false, sub: null, contractNumber: '',
  startDate: '', endDate: '', loading: false, error: '',
});

function openValidateModal(sub: DistributeurPendingContract) {
  const today   = new Date().toISOString().slice(0, 10);
  const nextYear = new Date(Date.now() + 365 * 24 * 3600 * 1000).toISOString().slice(0, 10);
  validateModal.value = {
    open: true, sub,
    contractNumber: '',
    startDate: today,
    endDate:   nextYear,
    loading:   false,
    error:     '',
  };
}

async function confirmValidate() {
  if (!validateModal.value.sub) return;
  validateModal.value.error = '';
  if (!validateModal.value.startDate || !validateModal.value.endDate) {
    validateModal.value.error = 'Veuillez renseigner les dates de couverture.';
    return;
  }
  validateModal.value.loading = true;
  try {
    await partenaireService.validateDistributeurContract(validateModal.value.sub.id, {
      contractNumber: validateModal.value.contractNumber || undefined,
      startDate:      validateModal.value.startDate,
      endDate:        validateModal.value.endDate,
    });
    validateModal.value.open = false;
    await loadDist(page.value);   // Rafraîchir la liste
    // Décrémenter le badge globalement
    distPendingCount.value = Math.max(0, distPendingCount.value - 1);
  } catch (e: any) {
    validateModal.value.error = e?.response?.data?.message ?? 'Une erreur est survenue.';
  } finally {
    validateModal.value.loading = false;
  }
}

// ── Modal Rejeter ─────────────────────────────────────────────────────────────
const rejectModal = ref<{
  open:    boolean;
  sub:     DistributeurPendingContract | null;
  reason:  string;
  loading: boolean;
  error:   string;
}>({ open: false, sub: null, reason: '', loading: false, error: '' });

function openRejectModal(sub: DistributeurPendingContract) {
  rejectModal.value = { open: true, sub, reason: '', loading: false, error: '' };
}

async function confirmReject() {
  if (!rejectModal.value.sub) return;
  rejectModal.value.error   = '';
  rejectModal.value.loading = true;
  try {
    await partenaireService.rejectDistributeurContract(
      rejectModal.value.sub.id,
      rejectModal.value.reason || undefined,
    );
    rejectModal.value.open = false;
    await loadDist(page.value);
    distPendingCount.value = Math.max(0, distPendingCount.value - 1);
  } catch (e: any) {
    rejectModal.value.error = e?.response?.data?.message ?? 'Une erreur est survenue.';
  } finally {
    rejectModal.value.loading = false;
  }
}

// ── Init ─────────────────────────────────────────────────────────────────────
onMounted(async () => {
  await load(1);
  // Charger le badge distributeur en tâche de fond
  partenaireService.listDistributeurPending({ page: 1, limit: 1 }).then((res: any) => {
    distPendingCount.value = res.meta?.total ?? 0;
  }).catch(() => {});
});
</script>

<style scoped>
.subs-view { display: flex; flex-direction: column; gap: var(--space-5); }

/* ── Onglets ─────────────────────────────────────────────────────────────── */
.tabs-bar {
  display: flex; gap: var(--space-2); background: var(--color-surface);
  border: 1px solid var(--color-border); border-radius: var(--radius-xl);
  padding: var(--space-2); width: fit-content; flex-wrap: wrap;
}

.tab-btn {
  display: flex; align-items: center; gap: var(--space-2);
  padding: var(--space-2) var(--space-4); border: none; background: none; cursor: pointer;
  border-radius: var(--radius-lg); font-size: var(--text-sm); font-weight: var(--font-medium);
  color: var(--color-text-muted); font-family: var(--font-sans); transition: all var(--transition-fast);
}
.tab-btn--active { background: var(--color-primary); color: white; box-shadow: 0 2px 8px rgba(0,75,156,0.3); }

.tab-count {
  background: rgba(0,0,0,0.1); color: inherit; font-size: var(--text-xs); font-weight: var(--font-bold);
  padding: 2px 8px; border-radius: 999px; min-width: 22px; text-align: center;
}
.tab-count--success { background: rgba(16,185,129,0.15); color: #059669; }
.tab-count--orange  { background: rgba(245,158,11,0.15); color: #d97706; }

/* ── Recherche ───────────────────────────────────────────────────────────── */
.search-bar {
  display: flex; align-items: center; gap: var(--space-2);
  background: var(--color-surface); border: 1px solid var(--color-border);
  border-radius: var(--radius-lg); padding: 10px 14px; max-width: 360px;
  color: var(--color-text-muted);
}
.search-input {
  border: none; background: transparent; outline: none; font-size: var(--text-sm);
  color: var(--color-text); flex: 1; font-family: inherit;
}

/* ── Table card ──────────────────────────────────────────────────────────── */
.table-card {
  background: var(--color-surface); border-radius: var(--radius-xl);
  border: 1px solid var(--color-border); box-shadow: var(--shadow-sm); overflow: hidden;
}

.results-count {
  padding: var(--space-4) var(--space-6); font-size: var(--text-sm); color: var(--color-text-muted);
  border-bottom: 1px solid var(--color-border);
}

.data-table { width: 100%; border-collapse: collapse; }
.data-table th {
  background: var(--color-bg); padding: var(--space-3) var(--space-4);
  font-size: var(--text-xs); font-weight: var(--font-semibold); color: var(--color-text-muted);
  text-transform: uppercase; letter-spacing: 0.05em; text-align: left; border-bottom: 1px solid var(--color-border);
}
.data-table td { padding: var(--space-4); border-bottom: 1px solid var(--color-border); vertical-align: middle; }
.data-table tbody tr:hover { background: var(--color-bg); }
.data-table tbody tr:last-child td { border-bottom: none; }
.col-action   { width: 80px; }
.col-actions-2 { width: 180px; }

.cell-name  { font-size: var(--text-sm); font-weight: var(--font-semibold); color: var(--color-text); margin: 0 0 2px 0; }
.cell-sub   { font-size: var(--text-xs); color: var(--color-text-muted); margin: 0; }
.cell-muted { font-size: var(--text-sm); color: var(--color-text-muted); }

.badge-coverage {
  display: inline-block; padding: 3px 10px; border-radius: 999px;
  font-size: var(--text-xs); font-weight: var(--font-semibold);
  background: rgba(0,75,156,0.1); color: #004B9C;
}

.badge-police {
  display: inline-block; padding: 3px 10px; border-radius: 999px;
  font-size: var(--text-xs); font-weight: var(--font-bold);
  background: rgba(16,185,129,0.1); color: #059669;
  border: 1px solid rgba(16,185,129,0.3); font-family: monospace;
}

.btn-action {
  display: inline-flex; align-items: center; padding: var(--space-2) var(--space-4);
  background: var(--color-primary); color: white; border-radius: var(--radius-lg);
  font-size: var(--text-xs); font-weight: var(--font-semibold); text-decoration: none;
  transition: opacity var(--transition-fast);
}
.btn-action:hover { opacity: 0.85; }

/* ── Boutons valider / rejeter ───────────────────────────────────────────── */
.action-btns { display: flex; gap: 6px; align-items: center; flex-wrap: wrap; }

.btn-validate {
  display: inline-flex; align-items: center; gap: 5px;
  padding: 6px 12px; border-radius: var(--radius-md);
  background: rgba(16,185,129,0.1); color: #059669;
  border: 1px solid rgba(16,185,129,0.3);
  font-size: var(--text-xs); font-weight: var(--font-semibold);
  cursor: pointer; font-family: inherit; transition: all 0.15s;
}
.btn-validate:hover { background: rgba(16,185,129,0.2); border-color: #059669; }

.btn-reject {
  display: inline-flex; align-items: center; gap: 5px;
  padding: 6px 12px; border-radius: var(--radius-md);
  background: rgba(239,68,68,0.08); color: #dc2626;
  border: 1px solid rgba(239,68,68,0.2);
  font-size: var(--text-xs); font-weight: var(--font-semibold);
  cursor: pointer; font-family: inherit; transition: all 0.15s;
}
.btn-reject:hover { background: rgba(239,68,68,0.15); border-color: #dc2626; }

/* ── Pagination ──────────────────────────────────────────────────────────── */
.pagination {
  display: flex; align-items: center; justify-content: center; gap: var(--space-1); padding: var(--space-4);
}
.page-btn {
  width: 36px; height: 36px; border-radius: var(--radius-lg);
  border: 1.5px solid var(--color-border); background: var(--color-surface);
  color: var(--color-text); font-size: var(--text-sm); cursor: pointer; transition: all var(--transition-fast);
}
.page-btn:hover:not(:disabled) { border-color: var(--color-primary); color: var(--color-primary); }
.page-btn--active { background: var(--color-primary); color: white; border-color: var(--color-primary); }
.page-btn:disabled { opacity: 0.4; cursor: not-allowed; }

/* ── États vides / chargement ────────────────────────────────────────────── */
.table-loading {
  display: flex; align-items: center; justify-content: center; gap: var(--space-3);
  padding: var(--space-10); color: var(--color-text-muted); font-size: var(--text-sm);
}
.table-empty {
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  gap: var(--space-3); padding: var(--space-12); color: var(--color-text-muted);
}
.table-empty p { font-size: var(--text-sm); margin: 0; }

@keyframes spin { to { transform: rotate(360deg); } }
.loader-spin {
  width: 20px; height: 20px; border-radius: 50%;
  border: 2px solid var(--color-border); border-top-color: var(--color-primary);
  animation: spin 0.8s linear infinite;
}

/* ── Modales ─────────────────────────────────────────────────────────────── */
.modal-backdrop {
  position: fixed; inset: 0; background: rgba(0,0,0,0.45);
  display: flex; align-items: center; justify-content: center;
  z-index: 1000; padding: var(--space-4);
}
.modal-box {
  background: var(--color-surface); border-radius: var(--radius-xl);
  border: 1px solid var(--color-border); box-shadow: var(--shadow-xl);
  width: 100%; max-width: 520px; overflow: hidden;
}
.modal-box--sm { max-width: 420px; }

.modal-header {
  display: flex; align-items: center; justify-content: space-between;
  padding: var(--space-5) var(--space-6);
  border-bottom: 1px solid var(--color-border);
}
.modal-title { font-size: var(--text-base); font-weight: var(--font-semibold); color: var(--color-text); margin: 0; }
.modal-close {
  width: 32px; height: 32px; border-radius: var(--radius-md); border: none;
  background: transparent; cursor: pointer; color: var(--color-text-muted);
  display: flex; align-items: center; justify-content: center; transition: background 0.15s;
}
.modal-close:hover { background: var(--color-bg); }

.modal-body { padding: var(--space-5) var(--space-6); display: flex; flex-direction: column; gap: var(--space-4); }

.modal-info-row { display: flex; flex-direction: column; gap: 2px; }
.modal-info-label { font-size: var(--text-xs); color: var(--color-text-muted); text-transform: uppercase; letter-spacing: 0.05em; }
.modal-info-value { font-size: var(--text-sm); font-weight: var(--font-semibold); color: var(--color-text); }

.modal-warn {
  padding: 12px 14px; background: rgba(245,158,11,0.08); border: 1px solid rgba(245,158,11,0.2);
  border-radius: var(--radius-md); font-size: var(--text-sm); color: var(--color-text);
  margin: 0;
}

.form-row-2 { display: grid; grid-template-columns: 1fr 1fr; gap: var(--space-3); }
.form-group  { display: flex; flex-direction: column; gap: 6px; }
.form-label  { font-size: var(--text-sm); font-weight: var(--font-medium); color: var(--color-text); }
.hint        { font-size: var(--text-xs); font-weight: var(--font-normal); color: var(--color-text-muted); margin-left: 4px; }
.req         { color: #ef4444; }
.form-input {
  padding: 10px 12px; border: 1px solid var(--color-border); border-radius: var(--radius-md);
  font-size: var(--text-sm); font-family: inherit; background: var(--color-bg);
  color: var(--color-text); transition: border-color 0.15s;
}
.form-input:focus { outline: none; border-color: var(--color-primary); box-shadow: 0 0 0 3px rgba(37,99,235,0.1); }
.form-textarea { resize: vertical; min-height: 80px; }

.form-error {
  padding: 10px 14px; border-radius: var(--radius-md); font-size: var(--text-sm);
  background: rgba(239,68,68,0.08); color: #dc2626; border: 1px solid rgba(239,68,68,0.2);
}

.modal-footer {
  display: flex; justify-content: flex-end; gap: var(--space-3);
  padding: var(--space-4) var(--space-6);
  border-top: 1px solid var(--color-border); background: var(--color-bg);
}

.btn-cancel {
  padding: 9px 18px; border-radius: var(--radius-md); border: 1px solid var(--color-border);
  background: transparent; color: var(--color-text-muted); font-size: var(--text-sm);
  cursor: pointer; font-family: inherit; transition: background 0.15s;
}
.btn-cancel:hover { background: var(--color-border); }

.btn-confirm-validate {
  display: flex; align-items: center; gap: 8px;
  padding: 9px 20px; border-radius: var(--radius-md); border: none;
  background: #059669; color: white; font-size: var(--text-sm);
  font-weight: var(--font-semibold); cursor: pointer; font-family: inherit;
  transition: background 0.15s;
}
.btn-confirm-validate:hover:not(:disabled) { background: #047857; }
.btn-confirm-validate:disabled { opacity: 0.6; cursor: not-allowed; }

.btn-confirm-reject {
  display: flex; align-items: center; gap: 8px;
  padding: 9px 20px; border-radius: var(--radius-md); border: none;
  background: #dc2626; color: white; font-size: var(--text-sm);
  font-weight: var(--font-semibold); cursor: pointer; font-family: inherit;
  transition: background 0.15s;
}
.btn-confirm-reject:hover:not(:disabled) { background: #b91c1c; }
.btn-confirm-reject:disabled { opacity: 0.6; cursor: not-allowed; }

.btn-spinner {
  width: 14px; height: 14px; border-radius: 50%;
  border: 2px solid rgba(255,255,255,0.3); border-top-color: white;
  animation: spin 0.7s linear infinite;
}
</style>
