<template>
  <div class="sous-view">

    <!-- HEADER -->
    <div class="view-header">
      <h1 class="view-title">Mes souscriptions</h1>
      <RouterLink to="/distributeur/souscrire" class="btn-new">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" width="14" height="14">
          <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
        </svg>
        Nouvelle souscription
      </RouterLink>
    </div>

    <!-- FILTRES -->
    <div class="filters-bar">
      <div class="search-wrap">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="15" height="15" class="search-ic">
          <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
        </svg>
        <input v-model="search" type="search" placeholder="Nom, téléphone, contrat…"
          class="search-input" @input="onSearch" />
      </div>
      <select v-model="filterStatus" class="filter-select" @change="load(1)">
        <option value="">Tous les statuts</option>
        <option value="DRAFT">Brouillon</option>
        <option value="ACTIVE">Actif</option>
        <option value="CANCELLED">Annulé</option>
        <option value="EXPIRED">Expiré</option>
      </select>
    </div>

    <!-- TABLEAU -->
    <div class="table-card">
      <div v-if="loading" class="table-loading">
        <div class="loader-spin"/><span>Chargement…</span>
      </div>

      <table v-else-if="rows.length > 0" class="data-table">
        <thead>
          <tr>
            <th>Souscripteur</th>
            <th>Produit / Formule</th>
            <th>Couverture</th>
            <th>Prime nette</th>
            <th>Commission</th>
            <th>Statut</th>
            <th>Date</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in rows" :key="row.id">
            <td>
              <div class="sub-name">{{ row.subscriberName }}</div>
              <div class="sub-phone">{{ row.subscriberPhone }}</div>
            </td>
            <td>
              <div class="sub-name">{{ row.product.name }}</div>
              <div class="sub-phone">{{ row.formula.name }}</div>
            </td>
            <td>{{ row.coverageType ?? '—' }}</td>
            <td>
              <!-- Prime nette = effectivePremium (échelonné) ou premiumPaid (comptant) -->
              <span v-if="row.effectivePremium || row.premiumPaid" class="net-premium">
                {{ fmtFCFA(row.effectivePremium ?? row.premiumPaid) }}
              </span>
              <span v-else class="text-muted">—</span>
              <div v-if="row.paymentMode === 'installment'" class="sub-phone">échelonné</div>
            </td>
            <td>
              <span v-if="row.commissionAmount" class="comm-amount">
                {{ fmtFCFA(row.commissionAmount) }}
                <span v-if="row.commissionRate" class="comm-rate-chip">{{ row.commissionRate }}%</span>
              </span>
              <span v-else-if="row.commissionRate" class="comm-rate">{{ row.commissionRate }}% (en attente)</span>
              <span v-else class="text-muted">—</span>
            </td>
            <td><span class="badge" :class="`badge--${row.status.toLowerCase()}`">{{ statusLabel(row.status) }}</span></td>
            <td>{{ fmtDate(row.createdAt) }}</td>
          </tr>
        </tbody>
      </table>

      <div v-else class="table-empty">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" width="36" height="36"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
        <p>Aucune souscription</p>
        <RouterLink to="/distributeur/souscrire" class="btn-new">Créer ma première souscription</RouterLink>
      </div>

      <!-- PAGINATION -->
      <div v-if="meta && meta.totalPages > 1" class="pagination">
        <button :disabled="meta.page <= 1" @click="load(meta.page - 1)" class="page-btn">‹</button>
        <span class="page-info">Page {{ meta.page }} / {{ meta.totalPages }}</span>
        <button :disabled="meta.page >= meta.totalPages" @click="load(meta.page + 1)" class="page-btn">›</button>
      </div>
    </div>

  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { distributeurService, type SouscriptionDistributeur } from '@/services/distributeur.service';

const rows         = ref<SouscriptionDistributeur[]>([]);
const loading      = ref(true);
const search       = ref('');
const filterStatus = ref('');
const meta         = ref<{ total: number; page: number; limit: number; totalPages: number } | null>(null);

let searchTimer: ReturnType<typeof setTimeout> | null = null;

function onSearch() {
  if (searchTimer) clearTimeout(searchTimer);
  searchTimer = setTimeout(() => load(1), 350);
}

async function load(page = 1) {
  loading.value = true;
  try {
    const res = await distributeurService.listSouscriptions({
      page, limit: 20,
      search: search.value || undefined,
      status: filterStatus.value || undefined,
    });
    rows.value = res.data;
    meta.value = res.meta;
  } finally {
    loading.value = false;
  }
}

onMounted(() => load(1));

const STATUS_LABELS: Record<string, string> = {
  DRAFT:                      'Brouillon',
  PENDING_PAYMENT:            'Attente paiement',
  NOT_ELIGIBLE:               'Non éligible',
  PENDING_PARTNER_VALIDATION: 'En validation',
  ACTIVE:                     'Actif',
  SUSPENDED:                  'Suspendu',
  EXPIRED:                    'Expiré',
  CANCELLED:                  'Annulé',
  PENDING_MEDICAL_REVIEW:     'Révision médicale',
};
const statusLabel = (s: string) => STATUS_LABELS[s] ?? s;

const fmtFCFA = (v: string | number) => `${Math.round(Number(v)).toLocaleString('fr-FR')} FCFA`;
const fmtDate  = (d: string) => new Date(d).toLocaleDateString('fr-FR');
</script>

<style scoped>
.sous-view { display: flex; flex-direction: column; gap: var(--space-5); }

.view-header { display: flex; align-items: center; justify-content: space-between; }
.view-title  { font-size: var(--text-2xl); font-weight: var(--font-bold); color: var(--color-primary); margin: 0; }

.btn-new {
  display: inline-flex; align-items: center; gap: 6px;
  padding: 9px 18px; background: var(--color-primary); color: white;
  border: none; border-radius: var(--radius-md); font-size: var(--text-sm);
  font-weight: var(--font-semibold); cursor: pointer; text-decoration: none; font-family: inherit;
}
.btn-new:hover { background: var(--color-primary-dark); }

.filters-bar { display: flex; gap: var(--space-3); align-items: center; }
.search-wrap { position: relative; flex: 1; max-width: 360px; }
.search-ic   { position: absolute; left: 10px; top: 50%; transform: translateY(-50%); color: var(--color-text-muted); }
.search-input {
  width: 100%; padding: 9px 12px 9px 34px; border: 1px solid var(--color-border);
  border-radius: var(--radius-md); font-size: var(--text-sm); font-family: inherit;
  background: var(--color-surface); color: var(--color-text);
}
.filter-select {
  padding: 9px 12px; border: 1px solid var(--color-border); border-radius: var(--radius-md);
  font-size: var(--text-sm); font-family: inherit; background: var(--color-surface);
}

.table-card {
  background: var(--color-surface); border: 1px solid var(--color-border);
  border-radius: var(--radius-lg); overflow: hidden; box-shadow: var(--shadow-sm);
}

.table-loading, .table-empty {
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  gap: var(--space-3); padding: var(--space-10);
  color: var(--color-text-secondary); font-size: var(--text-sm);
}
.loader-spin {
  width: 22px; height: 22px; border-radius: 50%;
  border: 2px solid var(--color-border); border-top-color: var(--color-primary);
  animation: spin 0.8s linear infinite;
}
@keyframes spin { to { transform: rotate(360deg); } }

.data-table { width: 100%; border-collapse: collapse; font-size: var(--text-sm); }
.data-table th {
  padding: 11px 14px; background: var(--color-bg); text-align: left;
  font-size: var(--text-xs); font-weight: var(--font-semibold);
  color: var(--color-text-muted); text-transform: uppercase; letter-spacing: 0.04em;
  border-bottom: 1px solid var(--color-border);
}
.data-table td { padding: 12px 14px; border-bottom: 1px solid var(--color-border); vertical-align: middle; }
.data-table tbody tr:last-child td { border-bottom: none; }
.data-table tbody tr:hover { background: var(--color-bg); }

.sub-name  { font-weight: var(--font-medium); color: var(--color-text); }
.sub-phone { font-size: var(--text-xs); color: var(--color-text-muted); }
.text-muted { color: var(--color-text-muted); }

.net-premium  { font-weight: var(--font-semibold); color: var(--color-text); }
.comm-amount  { font-weight: var(--font-semibold); color: #059669; display: flex; align-items: center; gap: 4px; flex-wrap: wrap; }
.comm-rate    { font-size: var(--text-xs); color: #059669; }
.comm-rate-chip {
  display: inline-block; font-size: 0.68rem; font-weight: 600;
  background: rgba(5,150,105,0.1); color: #059669;
  padding: 1px 5px; border-radius: 4px; white-space: nowrap;
}

.badge {
  display: inline-flex; align-items: center; padding: 2px 9px;
  border-radius: 999px; font-size: var(--text-xs); font-weight: var(--font-semibold);
}
.badge--draft              { background: rgba(107,114,128,0.1); color: #6B7280; }
.badge--active             { background: rgba(16,185,129,0.1);  color: #059669; }
.badge--suspended          { background: rgba(245,158,11,0.1);  color: #D97706; }
.badge--expired            { background: rgba(239,68,68,0.1);   color: #DC2626; }
.badge--cancelled          { background: rgba(239,68,68,0.1);   color: #DC2626; }
.badge--pending_payment    { background: rgba(59,130,246,0.1);  color: #2563EB; }
.badge--pending_partner_validation { background: rgba(245,158,11,0.12); color: #D97706; border: 1px solid rgba(245,158,11,0.3); }
.badge--pending_medical_review { background: rgba(139,92,246,0.1); color: #7C3AED; }

.pagination { display: flex; align-items: center; justify-content: center; gap: var(--space-3); padding: var(--space-4); border-top: 1px solid var(--color-border); }
.page-btn   { padding: 6px 14px; border: 1px solid var(--color-border); border-radius: var(--radius-md); background: var(--color-surface); cursor: pointer; font-family: inherit; }
.page-btn:disabled { opacity: 0.4; cursor: not-allowed; }
.page-info  { font-size: var(--text-sm); color: var(--color-text-secondary); }
</style>
