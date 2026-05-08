<template>
  <div class="clients-view">
    <div class="filters-bar">
      <div class="search-wrapper">
        <svg class="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
        </svg>
        <input v-model="search" type="search" placeholder="Nom, téléphone…"
          class="search-input" @input="onSearch" />
      </div>
    </div>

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
            <th>Contrats</th>
            <th>Inscrit le</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="c in clients" :key="c.id">
            <td>
              <p class="cell-name">{{ c.fullName }}</p>
            </td>
            <td>{{ c.phone }}</td>
            <td>
              <span v-if="c.email">{{ c.email }}</span>
              <span v-else class="cell-empty">—</span>
            </td>
            <td><span class="activity-badge">{{ c.activityType }}</span></td>
            <td class="cell-center">
              <span class="count-badge">{{ c._count.subscriptions }}</span>
            </td>
            <td class="cell-date">{{ fmtDate(c.createdAt) }}</td>
          </tr>
        </tbody>
      </table>

      <div v-else class="empty-state">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
          <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
          <circle cx="9" cy="7" r="4"/>
        </svg>
        <p>Aucun client trouvé.</p>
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
import { distributeurService, type ClientDistributeur } from '@/services/distributeur.service';

const clients = ref<ClientDistributeur[]>([]);
const loading = ref(true);
const meta = ref<{ total: number; page: number; limit: number; totalPages: number } | null>(null);
const search = ref('');

let timer: ReturnType<typeof setTimeout>;
const onSearch = () => { clearTimeout(timer); timer = setTimeout(() => load(1), 350); };

const load = async (page = 1) => {
  loading.value = true;
  try {
    const res = await distributeurService.listClients({ page, limit: 20, search: search.value || undefined });
    clients.value = res.data;
    meta.value = res.meta;
  } finally {
    loading.value = false;
  }
};

const fmtDate = (d: string) =>
  new Date(d).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' });

onMounted(() => load(1));
</script>

<style scoped>
.clients-view { display: grid; gap: var(--space-5); }

.filters-bar { background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); padding: var(--space-4); }
.search-wrapper { position: relative; max-width: 360px; }
.search-icon { position: absolute; left: 10px; top: 50%; transform: translateY(-50%); width: 16px; height: 16px; color: var(--color-text-secondary); pointer-events: none; }
.search-input { width: 100%; padding: var(--space-2) var(--space-3) var(--space-2) 34px; border: 1px solid var(--color-border); border-radius: var(--radius-md); font-size: var(--text-sm); background: var(--color-bg); color: var(--color-text); }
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
.cell-date { color: var(--color-text-secondary); white-space: nowrap; }
.cell-center { text-align: center; }
.cell-empty { color: var(--color-text-secondary); }

.activity-badge { display: inline-block; padding: 2px 8px; background: var(--color-primary-light); color: var(--color-primary); border-radius: 999px; font-size: var(--text-xs); font-weight: var(--font-medium); }
.count-badge { display: inline-flex; align-items: center; justify-content: center; min-width: 24px; height: 24px; border-radius: 999px; font-size: var(--text-xs); font-weight: var(--font-bold); padding: 0 6px; background: rgba(37,99,235,0.1); color: #2563EB; }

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
