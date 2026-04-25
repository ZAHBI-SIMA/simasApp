<template>
  <div class="subs-view">
    <!-- Tabs -->
    <div class="tabs-bar">
      <button class="tab-btn" :class="{ 'tab-btn--active': mode === 'pending' }" @click="switchMode('pending')">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16">
          <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
        </svg>
        En attente
        <span class="tab-count">{{ mode === 'pending' ? meta?.total ?? 0 : pendingCount }}</span>
      </button>
      <button class="tab-btn" :class="{ 'tab-btn--active': mode === 'issued' }" @click="switchMode('issued')">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16">
          <polyline points="20 6 9 17 4 12"/>
        </svg>
        Contrats émis
        <span class="tab-count tab-count--success">{{ mode === 'issued' ? meta?.total ?? 0 : '' }}</span>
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
                <RouterLink :to="`/gestionnaire/souscriptions/${sub.id}`" class="btn-action">
                  {{ mode === 'pending' ? 'Traiter' : 'Voir' }}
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
        <p v-if="mode === 'pending'">Aucune souscription en attente</p>
        <p v-else>Aucun contrat émis pour le moment</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { gestionnaireService, type HealthSubscription } from '@/services/gestionnaire.service';

const mode = ref<'pending' | 'issued'>('pending');
const list = ref<HealthSubscription[]>([]);
const meta = ref<{ total: number; page: number; limit: number; totalPages: number } | null>(null);
const page = ref(1);
const loading = ref(false);
const pendingCount = ref(0);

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
    const res: any = await gestionnaireService.listSubscriptions({ page: p, limit: 15, mode: mode.value });
    list.value = res.data ?? [];
    meta.value = res.meta ?? null;
  } finally {
    loading.value = false;
  }
};

const switchMode = (m: 'pending' | 'issued') => {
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

onMounted(async () => {
  await load(1);
  // Récupérer le compteur pending pour l'onglet issued
  if (mode.value === 'issued') {
    const stats: any = await gestionnaireService.getStats();
    pendingCount.value = stats.data?.pending ?? 0;
  }
});
</script>

<style scoped>
.subs-view { display: flex; flex-direction: column; gap: var(--space-6); }

.tabs-bar {
  display: flex; gap: var(--space-2);
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-xl);
  padding: var(--space-2);
  width: fit-content;
}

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
