<template>
  <div class="contrats-view">
    <div class="filters-bar">
      <div class="search-wrapper">
        <svg class="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
        </svg>
        <input v-model="search" type="search" placeholder="Nom, téléphone, N° contrat…"
          class="search-input" @input="onSearch" />
      </div>
    </div>

    <div class="table-card">
      <div v-if="loading" class="table-loading">
        <div class="loader" /><span>Chargement…</span>
      </div>

      <table v-else-if="contrats.length > 0" class="data-table">
        <thead>
          <tr>
            <th>Souscripteur</th>
            <th>Produit / Formule</th>
            <th>N° Contrat</th>
            <th>Prime nette</th>
            <th>Commission</th>
            <th>Période</th>
            <th>Statut</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="c in contrats" :key="c.id">
            <td>
              <p class="cell-name">{{ c.subscriberName }}</p>
              <p class="cell-sub">{{ c.subscriberPhone }}</p>
            </td>
            <td>
              <p class="cell-name">{{ c.product.name }}</p>
              <p class="cell-sub">{{ c.formula.name }}</p>
            </td>
            <td>
              <span v-if="c.contractNumber" class="mono">{{ c.contractNumber }}</span>
              <span v-else class="cell-empty">—</span>
            </td>
            <td>
              <!-- Prime nette = effectivePremium (échelonné) ou premiumPaid (comptant) -->
              <span v-if="c.effectivePremium || c.premiumPaid" class="net-premium">
                {{ fmtAmount(c.effectivePremium ?? c.premiumPaid) }}
              </span>
              <span v-else class="cell-empty">—</span>
              <p v-if="c.paymentMode === 'installment'" class="cell-sub">échelonné</p>
            </td>
            <td>
              <span v-if="c.commissionAmount" class="comm-value">
                {{ fmtAmount(c.commissionAmount) }}
              </span>
              <span v-if="c.commissionRate" class="comm-chip">{{ c.commissionRate }}%</span>
              <span v-if="!c.commissionAmount && !c.commissionRate" class="cell-empty">—</span>
            </td>
            <td class="cell-date">
              <span v-if="c.startDate">{{ fmtDate(c.startDate) }} → {{ c.endDate ? fmtDate(c.endDate) : '…' }}</span>
              <span v-else class="cell-empty">—</span>
            </td>
            <td>
              <span class="status-badge" :class="`status-${c.status.toLowerCase()}`">
                {{ STATUS_LABELS[c.status] ?? c.status }}
              </span>
            </td>
          </tr>
        </tbody>
      </table>

      <div v-else class="empty-state">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
          <polyline points="14 2 14 8 20 8"/>
        </svg>
        <p>Aucun contrat trouvé.</p>
      </div>
    </div>

    <div v-if="meta && meta.totalPages > 1" class="pagination">
      <button class="page-btn" :disabled="meta.page <= 1" @click="load(meta.page - 1)">‹ Précédent</button>
      <span class="page-info">Page {{ meta.page }} / {{ meta.totalPages }} <span class="page-total">({{ meta.total }})</span></span>
      <button class="page-btn" :disabled="meta.page >= meta.totalPages" @click="load(meta.page + 1)">Suivant ›</button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { distributeurService, type ContratDistributeur } from '@/services/distributeur.service';

const contrats = ref<ContratDistributeur[]>([]);
const loading = ref(true);
const meta = ref<{ total: number; page: number; limit: number; totalPages: number } | null>(null);
const search = ref('');

const STATUS_LABELS: Record<string, string> = {
  ACTIVE: 'Actif', SUSPENDED: 'Suspendu', EXPIRED: 'Expiré',
  CANCELLED: 'Annulé', PENDING_PAYMENT: 'En attente', DRAFT: 'Brouillon',
};

let timer: ReturnType<typeof setTimeout>;
const onSearch = () => { clearTimeout(timer); timer = setTimeout(() => load(1), 350); };

const load = async (page = 1) => {
  loading.value = true;
  try {
    const res = await distributeurService.listContrats({ page, limit: 20, search: search.value || undefined });
    contrats.value = res.data;
    meta.value = res.meta;
  } finally {
    loading.value = false;
  }
};

const fmtDate = (d: string) =>
  new Date(d).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' });

const fmtAmount = (v: string) =>
  Number(v).toLocaleString('fr-FR', { style: 'currency', currency: 'XOF', maximumFractionDigits: 0 });

onMounted(() => load(1));
</script>

<style scoped>
.contrats-view { display: grid; gap: var(--space-5); }

.filters-bar {
  background: var(--color-surface); border: 1px solid var(--color-border);
  border-radius: var(--radius-lg); padding: var(--space-4);
}
.search-wrapper { position: relative; max-width: 360px; }
.search-icon {
  position: absolute; left: 10px; top: 50%; transform: translateY(-50%);
  width: 16px; height: 16px; color: var(--color-text-secondary); pointer-events: none;
}
.search-input {
  width: 100%; padding: var(--space-2) var(--space-3) var(--space-2) 34px;
  border: 1px solid var(--color-border); border-radius: var(--radius-md);
  font-size: var(--text-sm); background: var(--color-bg); color: var(--color-text);
}
.search-input:focus { outline: none; border-color: var(--color-primary); }

.table-card { background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); overflow: hidden; }
.table-loading { display: flex; align-items: center; justify-content: center; gap: var(--space-3); padding: 3rem; color: var(--color-text-secondary); font-size: var(--text-sm); }
.data-table { width: 100%; border-collapse: collapse; }
.data-table thead tr { background: var(--color-bg); }
.data-table th { padding: var(--space-3) var(--space-4); text-align: left; font-size: var(--text-xs); font-weight: var(--font-semibold); color: var(--color-text-secondary); text-transform: uppercase; letter-spacing: 0.05em; border-bottom: 1px solid var(--color-border); white-space: nowrap; }
.data-table td { padding: var(--space-3) var(--space-4); font-size: var(--text-sm); color: var(--color-text); border-bottom: 1px solid var(--color-border); vertical-align: middle; }
.data-table tbody tr:last-child td { border-bottom: none; }
.data-table tbody tr:hover { background: var(--color-bg); }

.cell-name { margin: 0; font-weight: var(--font-semibold); }
.cell-sub { margin: 2px 0 0; font-size: var(--text-xs); color: var(--color-text-secondary); }
.cell-date { color: var(--color-text-secondary); white-space: nowrap; font-size: var(--text-xs); }
.cell-empty { color: var(--color-text-secondary); }
.mono { font-family: monospace; font-size: var(--text-xs); }
.net-premium { font-weight: var(--font-semibold); color: var(--color-text); }
.comm-value {
  display: block;
  font-weight: var(--font-semibold);
  color: #059669;
  font-size: var(--text-sm);
}
.comm-chip {
  display: inline-block;
  font-size: 0.68rem;
  font-weight: 600;
  background: rgba(5,150,105,0.1);
  color: #059669;
  padding: 1px 5px;
  border-radius: 4px;
  margin-top: 2px;
}

.status-badge { display: inline-block; padding: 2px 8px; border-radius: 999px; font-size: var(--text-xs); font-weight: var(--font-medium); white-space: nowrap; }
.status-active     { background: #DCFCE7; color: #166534; }
.status-suspended  { background: #FEE2E2; color: #991B1B; }
.status-expired    { background: #F3F4F6; color: #6B7280; }
.status-cancelled  { background: #F3F4F6; color: #6B7280; }
.status-pending_payment { background: #FEF9C3; color: #854D0E; }
.status-draft      { background: var(--color-bg); color: var(--color-text-secondary); }

.empty-state { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: var(--space-4); padding: 3rem; color: var(--color-text-secondary); }
.empty-state svg { width: 48px; height: 48px; opacity: 0.4; }
.empty-state p { margin: 0; font-size: var(--text-sm); }

.pagination { display: flex; align-items: center; justify-content: center; gap: var(--space-4); }
.page-btn { padding: var(--space-2) var(--space-4); border: 1px solid var(--color-border); border-radius: var(--radius-md); font-size: var(--text-sm); background: var(--color-surface); cursor: pointer; color: var(--color-text); transition: all var(--transition-fast); }
.page-btn:hover:not(:disabled) { border-color: var(--color-primary); color: var(--color-primary); }
.page-btn:disabled { opacity: 0.4; cursor: not-allowed; }
.page-info { font-size: var(--text-sm); color: var(--color-text); }
.page-total { color: var(--color-text-secondary); margin-left: 4px; }
.loader { width: 20px; height: 20px; border: 2px solid var(--gray-200); border-top-color: var(--color-primary); border-radius: 50%; animation: spin 0.8s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }
</style>
