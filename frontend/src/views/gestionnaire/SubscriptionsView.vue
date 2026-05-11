<template>
  <div class="subs-view">
    <!-- Tabs -->
    <div class="tabs-header">
      <div class="tabs-bar">
        <button class="tab-btn" :class="{ 'tab-btn--active': mode === 'pending' }" @click="switchMode('pending')">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16">
            <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
          </svg>
          En attente
          <span class="tab-count tab-count--warning">{{ stats.pending }}</span>
        </button>
        <button class="tab-btn" :class="{ 'tab-btn--active': mode === 'medical_review' }" @click="switchMode('medical_review')">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16">
            <path d="M22 12h-4l-3 9L9 3l-3 9H2"/>
          </svg>
          Révision médicale
          <span class="tab-count tab-count--purple">{{ stats.pendingMedical ?? 0 }}</span>
        </button>
        <button class="tab-btn" :class="{ 'tab-btn--active': mode === 'issued' }" @click="switchMode('issued')">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16">
            <polyline points="20 6 9 17 4 12"/>
          </svg>
          Contrats actifs
          <span class="tab-count tab-count--success">{{ stats.issuedTotal }}</span>
        </button>
        <button class="tab-btn" :class="{ 'tab-btn--active': mode === 'suspended' }" @click="switchMode('suspended')">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16">
            <rect x="6" y="4" width="4" height="16" /><rect x="14" y="4" width="4" height="16" />
          </svg>
          Suspendus
          <span class="tab-count tab-count--orange">{{ stats.suspended }}</span>
        </button>
        <button class="tab-btn" :class="{ 'tab-btn--active': mode === 'cancelled' }" @click="switchMode('cancelled')">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16">
            <circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/>
          </svg>
          Résiliés
          <span class="tab-count tab-count--danger">{{ stats.cancelled }}</span>
        </button>
      </div>
      <button class="btn-export" @click="exportCSV" :disabled="exporting">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="15" height="15">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>
        </svg>
        {{ exporting ? 'Export…' : 'Exporter CSV' }}
      </button>
    </div>

    <!-- Résultats -->
    <div class="table-card">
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
              <th v-if="mode === 'issued' || mode === 'suspended' || mode === 'cancelled'">N° Police</th>
              <th>{{ dateColLabel }}</th>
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
              <td class="cell-muted">
                {{ sub.formula.name }}
                <span v-if="sub.paymentMode === 'installment'" class="badge-mode">📅 {{ sub.installmentCount }}× échelonné</span>
              </td>
              <td class="cell-muted">{{ formatAmount(sub.premiumPaid ?? sub.effectivePremium) }}</td>
              <td v-if="mode === 'issued' || mode === 'suspended' || mode === 'cancelled'">
                <span class="badge-police">{{ sub.contractNumber || '—' }}</span>
              </td>
              <td class="cell-muted">{{ formatDate(mode === 'pending' ? sub.createdAt : sub.updatedAt) }}</td>
              <td>
                <RouterLink :to="`/gestionnaire/souscriptions/${sub.id}`" :class="['btn-action', actionClass]">
                  {{ actionLabel }}
                </RouterLink>
              </td>
            </tr>
          </tbody>
        </table>

        <!-- Pagination -->
        <div v-if="meta && meta.totalPages > 1" class="pagination">
          <button class="page-btn" :disabled="page === 1" @click="load(page - 1)">‹</button>
          <button
            v-for="pg in pagesToShow"
            :key="pg"
            class="page-btn"
            :class="{ 'page-btn--active': pg === page }"
            @click="load(pg)"
          >{{ pg }}</button>
          <button class="page-btn" :disabled="page === meta.totalPages" @click="load(page + 1)">›</button>
        </div>
      </template>

      <div v-else class="table-empty">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" width="48" height="48">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
          <polyline points="14 2 14 8 20 8"/>
        </svg>
        <p>{{ emptyLabel }}</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { gestionnaireService, type HealthSubscription, type ListMode } from '@/services/gestionnaire.service';

const mode = ref<ListMode>('pending');
const list = ref<HealthSubscription[]>([]);
const meta = ref<{ total: number; page: number; limit: number; totalPages: number } | null>(null);
const page = ref(1);
const loading = ref(false);

const exporting = ref(false);
const stats = ref({ pending: 0, issuedTotal: 0, suspended: 0, cancelled: 0, pendingMedical: 0 });

const pagesToShow = computed(() => {
  if (!meta.value) return [];
  const cur = page.value; const total = meta.value.totalPages;
  const pages: number[] = [];
  for (let i = Math.max(1, cur - 2); i <= Math.min(total, cur + 2); i++) pages.push(i);
  return pages;
});

// Libellés contextuels par mode
const dateColLabel = computed(() => ({
  pending: 'Reçu le', issued: 'Émis le', medical_review: 'Reçu le',
  suspended: 'Suspendu le', cancelled: 'Résilié le',
}[mode.value as string]));

const actionLabel = computed(() => (mode.value === 'pending' || mode.value === 'medical_review') ? 'Traiter' : 'Voir');
const actionClass = computed(() => (mode.value === 'pending' || mode.value === 'medical_review') ? 'btn-action--primary' : 'btn-action--ghost');

const emptyLabel = computed(() => ({
  pending: 'Aucune souscription en attente',
  medical_review: 'Aucune souscription en révision médicale',
  issued: 'Aucun contrat actif',
  suspended: 'Aucune carte suspendue',
  cancelled: 'Aucun contrat résilié',
}[mode.value as string] ?? ''));

const loadStats = async () => {
  try {
    const res: any = await gestionnaireService.getStats();
    const s = res.data ?? res;
    stats.value = {
      pending:        s.pending        ?? 0,
      issuedTotal:    s.issuedTotal    ?? 0,
      suspended:      s.suspended      ?? 0,
      cancelled:      s.cancelled      ?? 0,
      pendingMedical: s.pendingMedical ?? 0,
    };
  } catch { /* non-bloquant */ }
};

const load = async (p = 1) => {
  page.value = p;
  loading.value = true;
  try {
    const res: any = await gestionnaireService.listSubscriptions({ page: p, limit: 15, mode: mode.value });
    list.value = res.data ?? [];
    meta.value = res.meta ?? null;
  } finally {
    loading.value = false;
  }
};

const switchMode = (m: ListMode) => {
  mode.value = m;
  load(1);
};

const insuredCount = (sub: HealthSubscription) =>
  Array.isArray(sub.healthInsuredPersons) ? sub.healthInsuredPersons.length : 0;

const coverageLabel = (type: string | null) => {
  const map: Record<string, string> = { individuelle: 'Individuelle', duo: 'Duo', famille: 'Famille' };
  return type ? (map[type] ?? type) : '—';
};

const formatAmount = (amount: string | null) =>
  amount ? `${Number(amount).toLocaleString('fr-FR')} FCFA` : '—';

const formatDate = (date: string) =>
  new Date(date).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' });

const exportCSV = async () => {
  exporting.value = true;
  try {
    const res: any = await gestionnaireService.exportSubscriptions(mode.value === 'medical_review' ? 'pending' : mode.value);
    const rows: any[] = res.data ?? [];
    const headers = ['ID','Souscripteur','Téléphone','Couverture','Formule','Prime','N° Contrat','Statut','Date'];
    const lines = rows.map((r) => [
      r.id, r.subscriberName, r.subscriberPhone,
      r.coverageType ?? '', r.formula?.name ?? '', r.premiumPaid ?? '',
      r.contractNumber ?? '', r.status,
      new Date(r.createdAt).toLocaleDateString('fr-FR'),
    ].map((v) => `"${String(v).replace(/"/g, '""')}"`).join(';'));
    const csv = [headers.join(';'), ...lines].join('\n');
    const blob = new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8;' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href = url; a.download = `contrats_${mode.value}_${new Date().toISOString().slice(0,10)}.csv`;
    a.click(); URL.revokeObjectURL(url);
  } catch { /* silencieux */ } finally {
    exporting.value = false;
  }
};

onMounted(async () => {
  await Promise.all([loadStats(), load(1)]);
});
</script>

<style scoped>
.subs-view { display: flex; flex-direction: column; gap: var(--space-6); }

.tabs-header {
  display: flex; align-items: center; justify-content: space-between;
  flex-wrap: wrap; gap: var(--space-3);
}

.tabs-bar {
  display: flex; flex-wrap: wrap; gap: var(--space-2);
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-xl);
  padding: var(--space-2);
}

.btn-export {
  display: inline-flex; align-items: center; gap: var(--space-2);
  padding: var(--space-2) var(--space-4);
  background: var(--color-surface); border: 1.5px solid var(--color-border);
  border-radius: var(--radius-lg); font-size: var(--text-sm); font-weight: var(--font-medium);
  color: var(--color-text); cursor: pointer; font-family: var(--font-sans);
  transition: all var(--transition-fast);
}
.btn-export:hover:not(:disabled) { border-color: var(--color-primary); color: var(--color-primary); }
.btn-export:disabled { opacity: 0.5; cursor: not-allowed; }

.tab-btn {
  display: flex; align-items: center; gap: var(--space-2);
  padding: var(--space-2) var(--space-4);
  border: none; background: none; cursor: pointer;
  border-radius: var(--radius-lg);
  font-size: var(--text-sm); font-weight: var(--font-medium);
  color: var(--color-text-muted); font-family: var(--font-sans);
  transition: all var(--transition-fast);
}

.tab-btn--active {
  background: var(--color-primary); color: white;
  box-shadow: 0 2px 8px rgba(0,75,156,0.3);
}

.tab-count {
  background: rgba(0,0,0,0.1); color: inherit;
  font-size: var(--text-xs); font-weight: var(--font-bold);
  padding: 2px 8px; border-radius: 999px; min-width: 22px; text-align: center;
}

.tab-count--success { background: rgba(16,185,129,0.15); color: #059669; }
.tab-count--warning { background: rgba(245,158,11,0.15); color: #B45309; }
.tab-count--orange  { background: rgba(249,115,22,0.15); color: #C2410C; }
.tab-count--danger  { background: rgba(239,68,68,0.15); color: #B91C1C; }
.tab-count--purple  { background: rgba(139,92,246,0.15); color: #6D28D9; }

.badge-mode {
  display: inline-block; margin-left: 8px;
  padding: 2px 8px; border-radius: 999px;
  font-size: 10px; font-weight: var(--font-bold);
  background: rgba(99,102,241,.1); color: #4338CA;
  border: 1px solid rgba(99,102,241,.2);
}

.btn-action--primary { background: var(--color-primary); color: white; }
.btn-action--ghost   { background: var(--color-bg); color: var(--color-text); border: 1px solid var(--color-border); }
.btn-action--ghost:hover { background: var(--color-border); }

.table-card {
  background: var(--color-surface);
  border-radius: var(--radius-xl); border: 1px solid var(--color-border);
  box-shadow: var(--shadow-sm); overflow: hidden;
}

.results-count {
  padding: var(--space-4) var(--space-6);
  font-size: var(--text-sm); color: var(--color-text-muted);
  border-bottom: 1px solid var(--color-border);
}

.data-table { width: 100%; border-collapse: collapse; }
.data-table th {
  background: var(--color-bg); padding: var(--space-3) var(--space-4);
  font-size: var(--text-xs); font-weight: var(--font-semibold);
  color: var(--color-text-muted); text-transform: uppercase;
  letter-spacing: 0.05em; text-align: left; border-bottom: 1px solid var(--color-border);
}
.data-table td { padding: var(--space-4); border-bottom: 1px solid var(--color-border); vertical-align: middle; }
.data-table tbody tr:hover { background: var(--color-bg); }
.data-table tbody tr:last-child td { border-bottom: none; }
.col-action { width: 80px; }

.cell-name { font-size: var(--text-sm); font-weight: var(--font-semibold); color: var(--color-text); margin: 0 0 2px 0; }
.cell-sub { font-size: var(--text-xs); color: var(--color-text-muted); margin: 0; }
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

.pagination {
  display: flex; align-items: center; justify-content: center; gap: var(--space-1);
  padding: var(--space-4);
}
.page-btn {
  width: 36px; height: 36px; border-radius: var(--radius-lg);
  border: 1.5px solid var(--color-border); background: var(--color-surface);
  color: var(--color-text); font-size: var(--text-sm); cursor: pointer;
  transition: all var(--transition-fast);
}
.page-btn:hover:not(:disabled) { border-color: var(--color-primary); color: var(--color-primary); }
.page-btn--active { background: var(--color-primary); color: white; border-color: var(--color-primary); }
.page-btn:disabled { opacity: 0.4; cursor: not-allowed; }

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
</style>
