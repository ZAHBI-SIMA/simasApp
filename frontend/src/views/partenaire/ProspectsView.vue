<template>
  <div class="prospects-view">
    <div class="view-header">
      <h2 class="view-title">Gestion des Prospects</h2>
      <p class="view-desc">Suivi des personnes qui ont rempli le formulaire mais n'ont pas finalisé leur souscription</p>
    </div>

    <div class="filters-bar">
      <div class="search-box">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16">
          <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
        </svg>
        <input v-model="searchTerm" placeholder="Rechercher par nom ou téléphone…" @input="load(1)" class="search-input"/>
      </div>
    </div>

    <div class="table-card">
      <div v-if="loading" class="table-loading"><div class="loader-spin"></div><span>Chargement…</span></div>

      <template v-else-if="list.length > 0">
        <div class="results-count">{{ meta?.total }} prospect{{ (meta?.total ?? 0) > 1 ? 's' : '' }}</div>

        <table class="data-table">
          <thead>
            <tr>
              <th>Souscripteur</th>
              <th>Assurés</th>
              <th>Couverture</th>
              <th>Formule</th>
              <th>Statut</th>
              <th>Date d'enregistrement</th>
              <th class="col-action">Action</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="prospect in list" :key="prospect.id">
              <td>
                <p class="cell-name">{{ prospect.subscriberName }}</p>
                <p class="cell-sub">{{ prospect.subscriberPhone }}</p>
              </td>
              <td class="cell-muted">
                {{ insuredCount(prospect) }} personne{{ insuredCount(prospect) > 1 ? 's' : '' }}
              </td>
              <td><span class="badge-coverage">{{ coverageLabel(prospect.coverageType) }}</span></td>
              <td class="cell-muted">{{ prospect.formula.name }}</td>
              <td><span class="badge-status" :class="`badge-status--${statusClass(prospect.status)}`">
                {{ statusLabel(prospect.status) }}
              </span></td>
              <td class="cell-muted">{{ formatDate(prospect.createdAt) }}</td>
              <td>
                <RouterLink :to="`/partenaire/souscriptions/${prospect.id}`" class="btn-action">
                  Voir détails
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
          <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>
          <polyline points="15 3 21 3 21 9"/>
          <line x1="10" y1="14" x2="21" y2="3"/>
        </svg>
        <p>Aucun prospect pour le moment</p>
        <p class="empty-sub">Tous les prospects ayant rempli le formulaire apparaîtront ici</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { partenaireService, type HealthSubscription } from '@/services/partenaire.service';

const list = ref<HealthSubscription[]>([]);
const meta = ref<{ total: number; page: number; limit: number; totalPages: number } | null>(null);
const page = ref(1);
const loading = ref(false);
const searchTerm = ref('');

const pagesToShow = computed(() => {
  if (!meta.value) return [];
  const cur = page.value; const total = meta.value.totalPages;
  const pages: number[] = [];
  for (let i = Math.max(1, cur - 2); i <= Math.min(total, cur + 2); i++) pages.push(i);
  return pages;
});

const load = async (p = 1) => {
  page.value = p;
  loading.value = true;
  try {
    const res: any = await partenaireService.listProspects({ 
      page: p, 
      limit: 20, 
      search: searchTerm.value 
    });
    list.value = res.data ?? [];
    meta.value = res.meta ?? null;
  } finally {
    loading.value = false;
  }
};

const insuredCount = (prospect: HealthSubscription) =>
  Array.isArray(prospect.healthInsuredPersons) ? prospect.healthInsuredPersons.length : 0;

const coverageLabel = (type: string | null) => {
  const map: Record<string, string> = { 
    individuelle: 'Individuelle', 
    duo: 'Duo', 
    famille: 'Famille' 
  };
  return type ? (map[type] ?? type) : '—';
};

const statusLabel = (status: string) => {
  const map: Record<string, string> = {
    DRAFT: 'Brouillon',
    PENDING_PAYMENT: 'En attente de paiement',
    NOT_ELIGIBLE: 'Non éligible',
  };
  return map[status] ?? status;
};

const statusClass = (status: string) => {
  const classMap: Record<string, string> = {
    DRAFT: 'draft',
    PENDING_PAYMENT: 'pending',
    NOT_ELIGIBLE: 'rejected',
  };
  return classMap[status] ?? 'default';
};

const formatDate = (date: string) =>
  new Date(date).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' });

onMounted(() => load(1));
</script>

<style scoped>
.prospects-view { display: flex; flex-direction: column; gap: var(--space-6); }

.view-header { margin-bottom: var(--space-2); }

.view-title {
  font-size: var(--text-2xl); font-weight: var(--font-bold); color: var(--color-text);
  margin: 0 0 var(--space-2) 0; line-height: var(--leading-snug);
}

.view-desc {
  font-size: var(--text-sm); color: var(--color-text-muted); margin: 0;
}

.filters-bar {
  display: flex; gap: var(--space-4); align-items: center;
  padding: var(--space-4); background: var(--color-surface);
  border: 1px solid var(--color-border); border-radius: var(--radius-xl);
}

.search-box {
  display: flex; align-items: center; gap: var(--space-2);
  flex: 1; padding: var(--space-2) var(--space-3);
  background: var(--color-bg); border-radius: var(--radius-lg);
  border: 1px solid var(--color-border); color: var(--color-text-muted);
}

.search-box svg { flex-shrink: 0; }

.search-input {
  flex: 1; border: none; background: none; outline: none;
  font-size: var(--text-sm); color: var(--color-text); font-family: var(--font-sans);
}

.search-input::placeholder { color: var(--color-text-muted); }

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
.col-action { width: 120px; text-align: center; }

.cell-name { font-size: var(--text-sm); font-weight: var(--font-semibold); color: var(--color-text); margin: 0 0 2px 0; }
.cell-sub { font-size: var(--text-xs); color: var(--color-text-muted); margin: 0; }
.cell-muted { font-size: var(--text-sm); color: var(--color-text-muted); }

.badge-coverage {
  display: inline-block; padding: 3px 10px; border-radius: 999px;
  font-size: var(--text-xs); font-weight: var(--font-semibold);
  background: rgba(0,75,156,0.1); color: #004B9C;
}

.badge-status {
  display: inline-block; padding: 4px 12px; border-radius: 999px;
  font-size: var(--text-xs); font-weight: var(--font-semibold);
}

.badge-status--draft {
  background: rgba(107,114,128,0.1); color: #374151;
}

.badge-status--pending {
  background: rgba(251,146,60,0.1); color: #EA580C;
}

.badge-status--rejected {
  background: rgba(239,68,68,0.1); color: #DC2626;
}

.badge-status--default {
  background: rgba(148,163,184,0.1); color: #64748B;
}

.btn-action {
  display: inline-flex; align-items: center; justify-content: center;
  padding: var(--space-2) var(--space-3);
  background: var(--color-primary); color: white; border-radius: var(--radius-lg);
  font-size: var(--text-xs); font-weight: var(--font-semibold); text-decoration: none;
  transition: opacity var(--transition-fast); white-space: nowrap;
}

.btn-action:hover { opacity: 0.9; }

.pagination {
  display: flex; align-items: center; justify-content: center; gap: var(--space-1);
  padding: var(--space-4); border-top: 1px solid var(--color-border);
}

.page-btn {
  display: flex; align-items: center; justify-content: center;
  width: 32px; height: 32px; border-radius: var(--radius-lg);
  border: 1px solid var(--color-border); background: var(--color-bg);
  color: var(--color-text-muted); cursor: pointer; font-size: var(--text-sm);
  font-weight: var(--font-semibold); font-family: var(--font-sans);
  transition: all var(--transition-fast);
}

.page-btn:hover:not(:disabled) {
  border-color: var(--color-primary); background: var(--color-primary); color: white;
}

.page-btn--active {
  border-color: var(--color-primary); background: var(--color-primary); color: white;
}

.page-btn:disabled {
  opacity: 0.5; cursor: not-allowed;
}

.table-loading {
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  gap: var(--space-4); padding: var(--space-12);
}

.loader-spin {
  width: 40px; height: 40px; border: 3px solid var(--color-border);
  border-top-color: var(--color-primary); border-radius: 50%; animation: spin 1s linear infinite;
}

@keyframes spin { to { transform: rotate(360deg); } }

.table-empty {
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  gap: var(--space-3); padding: var(--space-12); text-align: center; color: var(--color-text-muted);
}

.table-empty svg { color: var(--color-text-muted); opacity: 0.5; }

.table-empty p { font-size: var(--text-sm); margin: 0; }

.empty-sub { font-size: var(--text-xs); opacity: 0.8; }
</style>
