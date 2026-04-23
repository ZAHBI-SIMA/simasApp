<template>
  <div class="clients-view">
    <div class="page-header">
      <div>
        <h1>Clients</h1>
        <p class="subtitle">Liste de l'ensemble des clients enregistrés.</p>
      </div>
      <button class="btn-export" :disabled="clients.length === 0" @click="exportClients">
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
      <div class="search-wrapper">
        <svg class="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
        <input
          v-model="filters.search"
          type="search"
          placeholder="Nom, téléphone, username…"
          class="search-input"
          @input="onSearchInput"
        />
      </div>

      <select v-model="filters.productId" class="filter-select" @change="load(1)">
        <option value="">Tous les produits</option>
        <option v-for="p in products" :key="p.id" :value="p.id">{{ p.name }}</option>
      </select>

      <div class="date-range">
        <input
          v-model="filters.dateFrom"
          type="date"
          class="filter-select"
          title="Date d'inscription — depuis"
          @change="load(1)"
        />
        <span class="date-sep">→</span>
        <input
          v-model="filters.dateTo"
          type="date"
          class="filter-select"
          title="Date d'inscription — jusqu'au"
          @change="load(1)"
        />
      </div>

      <button v-if="hasFilters" class="btn-reset" @click="resetFilters">
        Réinitialiser
      </button>
    </div>

    <!-- Tableau -->
    <div class="table-card">
      <div v-if="loading" class="table-loading">
        <div class="loader" /><span>Chargement…</span>
      </div>

      <table v-else-if="clients.length > 0" class="data-table">
        <thead>
          <tr>
            <th>Client</th>
            <th>Téléphone</th>
            <th>Email</th>
            <th>Activité</th>
            <th>Souscriptions</th>
            <th>Sinistres</th>
            <th>Inscrit le</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="c in clients" :key="c.id">
            <td>
              <p class="cell-name">{{ c.fullName }}</p>
              <p class="cell-sub">@{{ c.username }}</p>
            </td>
            <td>{{ c.phone }}</td>
            <td>
              <span v-if="c.email">{{ c.email }}</span>
              <span v-else class="cell-empty">—</span>
            </td>
            <td>
              <span class="activity-badge">{{ c.activityType }}</span>
            </td>
            <td class="cell-center">
              <span class="count-badge count-blue">{{ c._count.subscriptions }}</span>
            </td>
            <td class="cell-center">
              <span class="count-badge" :class="c._count.claims > 0 ? 'count-red' : 'count-gray'">
                {{ c._count.claims }}
              </span>
            </td>
            <td class="cell-date">{{ fmtDate(c.createdAt) }}</td>
          </tr>
        </tbody>
      </table>

      <div v-else class="empty-state">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
          <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
        </svg>
        <p>Aucun client trouvé.</p>
      </div>
    </div>

    <!-- Pagination -->
    <div v-if="meta && meta.totalPages > 1" class="pagination">
      <button class="page-btn" :disabled="meta.page <= 1" @click="load(meta.page - 1)">
        ‹ Précédent
      </button>
      <span class="page-info">
        Page {{ meta.page }} / {{ meta.totalPages }}
        <span class="page-total">({{ meta.total }} clients)</span>
      </span>
      <button class="page-btn" :disabled="meta.page >= meta.totalPages" @click="load(meta.page + 1)">
        Suivant ›
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue';
import { adminService, type ClientAdmin, type Product } from '@/services/admin.service';
import { useExportExcel } from '@/composables/useExportExcel';

const clients = ref<ClientAdmin[]>([]);
const products = ref<Product[]>([]);
const loading = ref(true);
const meta = ref<{ total: number; page: number; limit: number; totalPages: number } | null>(null);

const filters = reactive({
  search: '',
  productId: '',
  dateFrom: '',
  dateTo: '',
});

const hasFilters = computed(
  () => filters.search || filters.productId || filters.dateFrom || filters.dateTo,
);

let searchTimer: ReturnType<typeof setTimeout>;
const onSearchInput = () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => load(1), 350);
};

const load = async (page = 1) => {
  loading.value = true;
  try {
    const res = await adminService.listClients({
      page,
      limit: 20,
      search: filters.search || undefined,
      productId: filters.productId || undefined,
      dateFrom: filters.dateFrom || undefined,
      dateTo: filters.dateTo || undefined,
    });
    clients.value = res.data;
    meta.value = res.meta;
  } finally {
    loading.value = false;
  }
};

const resetFilters = () => {
  filters.search = '';
  filters.productId = '';
  filters.dateFrom = '';
  filters.dateTo = '';
  load(1);
};

const fmtDate = (d: string) =>
  new Date(d).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' });

const { exportData } = useExportExcel();

const exportClients = () => {
  const rows = clients.value.map((c) => ({
    'Nom': c.fullName,
    'Username': c.username,
    'Téléphone': c.phone,
    'Email': c.email || '—',
    'Type d\'activité': c.activityType,
    'Souscriptions': c._count.subscriptions,
    'Sinistres': c._count.claims,
    'Inscrit le': fmtDate(c.createdAt),
  }));
  exportData(rows, `clients_${new Date().toISOString().split('T')[0]}`, 'Clients');
};

onMounted(async () => {
  const [, prods] = await Promise.all([
    load(1),
    adminService.listProducts(),
  ]);
  products.value = prods.data;
});
</script>

<style scoped>
.clients-view { display: grid; gap: var(--space-6); }

.page-header { display: flex; justify-content: space-between; align-items: flex-start; }
.page-header h1 {
  font-size: var(--text-2xl); font-weight: var(--font-bold);
  color: var(--color-primary); margin: 0;
}
.subtitle { margin: var(--space-1) 0 0; color: var(--color-text-secondary); font-size: var(--text-sm); }

.btn-export {
  display: flex; align-items: center; gap: var(--space-2);
  padding: var(--space-2) var(--space-4);
  background: var(--color-primary); color: white;
  border: none; border-radius: var(--radius-md);
  font-size: var(--text-sm); font-weight: var(--font-medium);
  cursor: pointer; transition: all var(--transition-fast);
}
.btn-export:hover:not(:disabled) { background: var(--color-primary-dark); transform: translateY(-1px); box-shadow: 0 4px 12px rgba(37, 99, 235, 0.3); }
.btn-export:disabled { opacity: 0.5; cursor: not-allowed; }
.btn-export svg { width: 16px; height: 16px; }

/* Filtres */
.filters-bar {
  display: flex; gap: var(--space-3); flex-wrap: wrap; align-items: center;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  padding: var(--space-4);
}

.search-wrapper {
  position: relative; flex: 1; min-width: 220px;
}
.search-icon {
  position: absolute; left: 10px; top: 50%; transform: translateY(-50%);
  width: 16px; height: 16px; color: var(--color-text-secondary); pointer-events: none;
}
.search-input {
  width: 100%; padding: var(--space-2) var(--space-3) var(--space-2) 34px;
  border: 1px solid var(--color-border); border-radius: var(--radius-md);
  font-size: var(--text-sm); background: var(--color-bg);
  color: var(--color-text);
}
.search-input:focus { outline: none; border-color: var(--color-primary); box-shadow: 0 0 0 3px var(--color-primary-light); }

.filter-select {
  padding: var(--space-2) var(--space-3);
  border: 1px solid var(--color-border); border-radius: var(--radius-md);
  font-size: var(--text-sm); background: var(--color-bg); color: var(--color-text);
  cursor: pointer;
}
.filter-select:focus { outline: none; border-color: var(--color-primary); }

.date-range { display: flex; align-items: center; gap: var(--space-2); }
.date-sep { color: var(--color-text-secondary); font-size: var(--text-xs); }

.btn-reset {
  padding: var(--space-2) var(--space-4);
  border: 1px solid var(--color-border); border-radius: var(--radius-md);
  font-size: var(--text-sm); background: transparent; cursor: pointer;
  color: var(--color-text-secondary);
  transition: all var(--transition-fast);
}
.btn-reset:hover { border-color: var(--color-error); color: var(--color-error); }

/* Table */
.table-card {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  overflow: hidden;
}

.table-loading {
  display: flex; align-items: center; justify-content: center;
  gap: var(--space-3); padding: var(--space-12, 3rem);
  color: var(--color-text-secondary); font-size: var(--text-sm);
}

.data-table { width: 100%; border-collapse: collapse; }
.data-table thead tr { background: var(--color-bg); }
.data-table th {
  padding: var(--space-3) var(--space-4);
  text-align: left; font-size: var(--text-xs); font-weight: var(--font-semibold);
  color: var(--color-text-secondary); text-transform: uppercase; letter-spacing: 0.05em;
  border-bottom: 1px solid var(--color-border); white-space: nowrap;
}
.data-table td {
  padding: var(--space-3) var(--space-4);
  font-size: var(--text-sm); color: var(--color-text);
  border-bottom: 1px solid var(--color-border); vertical-align: middle;
}
.data-table tbody tr:last-child td { border-bottom: none; }
.data-table tbody tr:hover { background: var(--color-bg); }

.cell-name { margin: 0; font-weight: var(--font-semibold); }
.cell-sub { margin: 2px 0 0; font-size: var(--text-xs); color: var(--color-text-secondary); }
.cell-date { color: var(--color-text-secondary); white-space: nowrap; }
.cell-center { text-align: center; }
.cell-empty { color: var(--color-text-secondary); }

.activity-badge {
  display: inline-block; padding: 2px 8px;
  background: var(--color-primary-light); color: var(--color-primary);
  border-radius: var(--radius-full); font-size: var(--text-xs); font-weight: var(--font-medium);
}

.count-badge {
  display: inline-flex; align-items: center; justify-content: center;
  min-width: 24px; height: 24px; border-radius: var(--radius-full);
  font-size: var(--text-xs); font-weight: var(--font-bold); padding: 0 6px;
}
.count-blue { background: rgba(37, 99, 235, 0.1); color: #2563EB; }
.count-red { background: rgba(239, 68, 68, 0.1); color: #EF4444; }
.count-gray { background: var(--color-bg); color: var(--color-text-secondary); }

.empty-state {
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  gap: var(--space-4); padding: var(--space-12, 3rem);
  color: var(--color-text-secondary);
}
.empty-state svg { width: 48px; height: 48px; opacity: 0.4; }
.empty-state p { margin: 0; font-size: var(--text-sm); }

/* Pagination */
.pagination {
  display: flex; align-items: center; justify-content: center; gap: var(--space-4);
}
.page-btn {
  padding: var(--space-2) var(--space-4);
  border: 1px solid var(--color-border); border-radius: var(--radius-md);
  font-size: var(--text-sm); background: var(--color-surface); cursor: pointer;
  color: var(--color-text); transition: all var(--transition-fast);
}
.page-btn:hover:not(:disabled) { border-color: var(--color-primary); color: var(--color-primary); }
.page-btn:disabled { opacity: 0.4; cursor: not-allowed; }
.page-info { font-size: var(--text-sm); color: var(--color-text); }
.page-total { color: var(--color-text-secondary); margin-left: 4px; }

.loader {
  width: 20px; height: 20px;
  border: 2px solid var(--gray-200); border-top-color: var(--color-primary);
  border-radius: 50%; animation: spin 0.8s linear infinite;
}
@keyframes spin { to { transform: rotate(360deg); } }
</style>
