<template>
  <div class="subs-view">
    <!-- En-tête -->
    <div class="page-header">
      <div>
        <h1>Souscriptions</h1>
        <p class="subtitle">Gestion de l'ensemble des dossiers de souscription.</p>
      </div>
    </div>

    <!-- Filtres -->
    <div class="filters-bar">
      <input
        v-model="filters.search"
        type="search"
        placeholder="Rechercher par nom, téléphone, contrat…"
        class="search-input"
        @input="onSearchInput"
      />
      <select v-model="filters.status" class="filter-select" @change="loadSubscriptions(1)">
        <option value="">Tous les statuts</option>
        <option v-for="s in STATUSES" :key="s.value" :value="s.value">{{ s.label }}</option>
      </select>
      <select v-model="filters.productId" class="filter-select" @change="loadSubscriptions(1)">
        <option value="">Tous les produits</option>
        <option v-for="p in products" :key="p.id" :value="p.id">{{ p.name }}</option>
      </select>
    </div>

    <!-- Tableau -->
    <div class="table-card">
      <div v-if="loading" class="table-loading">
        <div class="loader" />
        <span>Chargement…</span>
      </div>

      <table v-else-if="subscriptions.length > 0" class="data-table">
        <thead>
          <tr>
            <th>Souscripteur</th>
            <th>Assuré</th>
            <th>Produit / Formule</th>
            <th>Statut</th>
            <th>Contrat</th>
            <th>Date</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="sub in subscriptions" :key="sub.id">
            <td>
              <p class="cell-name">{{ sub.subscriberName }}</p>
              <p class="cell-sub">{{ sub.subscriberPhone }}</p>
            </td>
            <td>
              <p class="cell-name">{{ sub.insuredName }}</p>
              <p class="cell-sub">{{ sub.insuredPhone }}</p>
            </td>
            <td>
              <span class="product-badge" :style="{ '--color': sub.product.accentColor }">
                {{ sub.product.name }}
              </span>
              <p class="cell-sub">{{ sub.formula.name }}</p>
            </td>
            <td>
              <span class="status-badge" :class="`status--${sub.status.toLowerCase()}`">
                {{ statusLabel(sub.status) }}
              </span>
            </td>
            <td>
              <span v-if="sub.contractNumber" class="contract-num">{{ sub.contractNumber }}</span>
              <span v-else class="cell-empty">—</span>
            </td>
            <td class="cell-date">{{ formatDate(sub.createdAt) }}</td>
            <td>
              <RouterLink :to="`/admin/subscriptions/${sub.id}`" class="btn-detail">
                Détail →
              </RouterLink>
            </td>
          </tr>
        </tbody>
      </table>

      <div v-else class="empty-state">
        <p>Aucune souscription trouvée.</p>
      </div>
    </div>

    <!-- Pagination -->
    <div v-if="meta && meta.totalPages > 1" class="pagination">
      <button
        class="page-btn"
        :disabled="meta.page <= 1"
        @click="loadSubscriptions(meta.page - 1)"
      >
        ‹ Précédent
      </button>
      <span class="page-info">Page {{ meta.page }} / {{ meta.totalPages }} ({{ meta.total }} dossiers)</span>
      <button
        class="page-btn"
        :disabled="meta.page >= meta.totalPages"
        @click="loadSubscriptions(meta.page + 1)"
      >
        Suivant ›
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue';
import { adminService, type Subscription, type SubscriptionStatus } from '@/services/admin.service';

const STATUSES: { value: SubscriptionStatus; label: string }[] = [
  { value: 'DRAFT', label: 'Brouillon' },
  { value: 'PENDING_PAYMENT', label: 'En attente de paiement' },
  { value: 'NOT_ELIGIBLE', label: 'Non éligible' },
  { value: 'ACTIVE', label: 'Actif' },
  { value: 'SUSPENDED', label: 'Suspendu' },
  { value: 'EXPIRED', label: 'Expiré' },
  { value: 'CANCELLED', label: 'Résilié' },
];

const STATUS_LABELS: Record<string, string> = Object.fromEntries(STATUSES.map((s) => [s.value, s.label]));

const loading = ref(false);
const subscriptions = ref<Subscription[]>([]);
const products = ref<{ id: string; name: string }[]>([]);
const meta = ref<{ total: number; page: number; limit: number; totalPages: number } | null>(null);

const filters = reactive({ search: '', status: '' as SubscriptionStatus | '', productId: '' });

let searchTimer: ReturnType<typeof setTimeout>;

const onSearchInput = () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => loadSubscriptions(1), 400);
};

const statusLabel = (s: string) => STATUS_LABELS[s] ?? s;

const formatDate = (d: string) =>
  new Date(d).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });

const loadSubscriptions = async (page = 1) => {
  loading.value = true;
  try {
    const res = await adminService.listSubscriptions({
      page,
      limit: 20,
      status: filters.status || undefined,
      productId: filters.productId || undefined,
      search: filters.search || undefined,
    });
    subscriptions.value = res.data;
    meta.value = res.meta;
  } finally {
    loading.value = false;
  }
};

const loadProducts = async () => {
  try {
    const res = await adminService.listProducts();
    products.value = res.data.map((p) => ({ id: p.id, name: p.name }));
  } catch {
    // silencieux — le filtre produit reste vide
  }
};

onMounted(() => {
  loadProducts();
  loadSubscriptions();
});
</script>

<style scoped>
.subs-view { display: grid; gap: var(--space-6); }

.page-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-4);
}

h1 { margin: 0; font-size: clamp(1.5rem, 2vw, 2rem); color: var(--color-text); }
.subtitle { margin-top: var(--space-1); color: var(--color-text-secondary); font-size: var(--text-sm); }

.filters-bar {
  display: flex;
  gap: var(--space-3);
  flex-wrap: wrap;
}

.search-input {
  flex: 1;
  min-width: 220px;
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
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-3);
  padding: var(--space-12);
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

.data-table {
  width: 100%;
  border-collapse: collapse;
  font-size: var(--text-sm);
}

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

.data-table td {
  padding: var(--space-3) var(--space-4);
  border-bottom: 1px solid var(--color-border);
  vertical-align: middle;
}

.data-table tr:last-child td { border-bottom: none; }
.data-table tr:hover td { background: var(--color-bg); }

.cell-name { margin: 0; font-weight: var(--font-medium); color: var(--color-text); }
.cell-sub { margin: 0; color: var(--color-text-secondary); font-size: var(--text-xs); }
.cell-empty { color: var(--color-text-secondary); }
.cell-date { color: var(--color-text-secondary); white-space: nowrap; }

.product-badge {
  display: inline-block;
  padding: 2px 8px;
  border-radius: var(--radius-full);
  font-size: var(--text-xs);
  font-weight: var(--font-semibold);
  background: color-mix(in srgb, var(--color) 12%, transparent);
  color: var(--color);
}

.status-badge {
  display: inline-flex;
  padding: 3px 10px;
  border-radius: var(--radius-full);
  font-size: var(--text-xs);
  font-weight: var(--font-semibold);
  white-space: nowrap;
}

.status--active          { background: #d1fae5; color: #065f46; }
.status--draft           { background: #f3f4f6; color: #6b7280; }
.status--pending_payment { background: #fef3c7; color: #92400e; }
.status--not_eligible    { background: #fee2e2; color: #991b1b; }
.status--suspended       { background: #fef3c7; color: #92400e; }
.status--expired         { background: #e5e7eb; color: #374151; }
.status--cancelled       { background: #fee2e2; color: #991b1b; }

.contract-num {
  font-family: monospace;
  font-size: var(--text-xs);
  color: var(--color-text-secondary);
}

.btn-detail {
  font-size: var(--text-xs);
  font-weight: var(--font-semibold);
  color: var(--color-primary);
  text-decoration: none;
  white-space: nowrap;
}
.btn-detail:hover { text-decoration: underline; }

.empty-state {
  padding: var(--space-12);
  text-align: center;
  color: var(--color-text-secondary);
}

.pagination {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-4);
}

.page-btn {
  padding: var(--space-2) var(--space-4);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-surface);
  color: var(--color-text);
  font-size: var(--text-sm);
  cursor: pointer;
}
.page-btn:hover:not(:disabled) { background: var(--color-bg); }
.page-btn:disabled { opacity: 0.4; cursor: not-allowed; }

.page-info { font-size: var(--text-sm); color: var(--color-text-secondary); }
</style>
