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
          <tr v-for="c in clients" :key="c.id" class="row-clickable" @click="openDetail(c)">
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

    <!-- Modale de détail client -->
    <Teleport to="body">
      <div v-if="detailOpen" class="modal-overlay" @click.self="closeDetail">
        <div class="modal-panel">
          <!-- En-tête -->
          <div class="modal-header">
            <div class="modal-title-group">
              <div class="modal-avatar">{{ initials(detail?.fullName) }}</div>
              <div>
                <h2 class="modal-title">{{ detail?.fullName }}</h2>
                <p class="modal-sub">@{{ detail?.username }}</p>
              </div>
            </div>
            <button class="modal-close" @click="closeDetail">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>

          <div v-if="detailLoading" class="modal-loading">
            <div class="loader" /><span>Chargement…</span>
          </div>

          <div v-else-if="detail" class="modal-body">
            <!-- Informations générales -->
            <section class="detail-section">
              <h3 class="section-title">Informations</h3>
              <div class="info-grid">
                <div class="info-item">
                  <span class="info-label">Téléphone</span>
                  <span class="info-value">{{ detail.phone }}</span>
                </div>
                <div class="info-item">
                  <span class="info-label">Email</span>
                  <span class="info-value">{{ detail.email || '—' }}</span>
                </div>
                <div class="info-item">
                  <span class="info-label">Type d'activité</span>
                  <span class="info-value">
                    <span class="activity-badge">{{ detail.activityType }}</span>
                  </span>
                </div>
                <div class="info-item">
                  <span class="info-label">Inscrit le</span>
                  <span class="info-value">{{ fmtDate(detail.createdAt) }}</span>
                </div>
                <div class="info-item">
                  <span class="info-label">Souscriptions</span>
                  <span class="info-value">{{ detail._count.subscriptions }}</span>
                </div>
                <div class="info-item">
                  <span class="info-label">Sinistres</span>
                  <span class="info-value">{{ detail._count.claims }}</span>
                </div>
              </div>
            </section>

            <!-- Accès compte / Mot de passe provisoire -->
            <section class="detail-section">
              <h3 class="section-title">Accès compte</h3>
              <div v-if="detail.mustChangePassword && detail.temporaryPassword" class="password-block">
                <div class="password-badge-row">
                  <span class="badge-warning">Mot de passe non encore changé</span>
                </div>
                <p class="password-hint">
                  Ce mot de passe provisoire a été créé automatiquement lors de la première souscription. Il sera effacé dès que le client le changera.
                </p>
                <div class="password-display">
                  <span class="password-value">{{ showPassword ? detail.temporaryPassword : '••••••••' }}</span>
                  <button class="btn-icon" :title="showPassword ? 'Masquer' : 'Afficher'" @click="showPassword = !showPassword">
                    <svg v-if="!showPassword" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" />
                    </svg>
                    <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                      <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                      <line x1="1" y1="1" x2="23" y2="23" />
                    </svg>
                  </button>
                  <button class="btn-icon" title="Copier" @click="copyPassword(detail.temporaryPassword!)">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                    </svg>
                  </button>
                </div>
                <p v-if="copied" class="copy-confirm">Copié !</p>
              </div>
              <div v-else class="password-ok">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" />
                </svg>
                <span>Mot de passe défini par le client</span>
              </div>
            </section>

            <!-- Souscriptions -->
            <section v-if="detail.subscriptions.length > 0" class="detail-section">
              <h3 class="section-title">Souscriptions ({{ detail.subscriptions.length }})</h3>
              <div class="subs-list">
                <div v-for="s in detail.subscriptions" :key="s.id" class="sub-item">
                  <div class="sub-left">
                    <div class="sub-dot" :style="{ background: s.product.accentColor }" />
                    <div>
                      <p class="sub-product">{{ s.product.name }} — {{ s.formula.name }}</p>
                      <p class="sub-meta">
                        <span v-if="s.contractNumber">N° {{ s.contractNumber }}</span>
                        <span v-else class="cell-empty">Sans numéro</span>
                        · {{ fmtDate(s.createdAt) }}
                      </p>
                    </div>
                  </div>
                  <span class="status-badge" :class="`status-${s.status.toLowerCase()}`">{{ fmtStatus(s.status) }}</span>
                </div>
              </div>
            </section>
            <section v-else class="detail-section">
              <h3 class="section-title">Souscriptions</h3>
              <p class="cell-empty" style="font-size: var(--text-sm)">Aucune souscription.</p>
            </section>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue';
import { adminService, type ClientAdmin, type ClientDetail, type Product } from '@/services/admin.service';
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

const STATUS_LABELS: Record<string, string> = {
  DRAFT: 'Brouillon',
  PENDING_PAYMENT: 'En attente',
  NOT_ELIGIBLE: 'Non éligible',
  ACTIVE: 'Actif',
  SUSPENDED: 'Suspendu',
  EXPIRED: 'Expiré',
  CANCELLED: 'Annulé',
};
const fmtStatus = (s: string) => STATUS_LABELS[s] ?? s;

const initials = (name?: string) =>
  (name ?? '?')
    .split(' ')
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();

// ── Modale détail ─────────────────────────────────────────────────────────────

const detailOpen = ref(false);
const detailLoading = ref(false);
const detail = ref<ClientDetail | null>(null);
const showPassword = ref(false);
const copied = ref(false);

const openDetail = async (client: ClientAdmin) => {
  detailOpen.value = true;
  detailLoading.value = true;
  showPassword.value = false;
  copied.value = false;
  detail.value = null;
  try {
    const res = await adminService.getClient(client.id);
    detail.value = res.data;
  } finally {
    detailLoading.value = false;
  }
};

const closeDetail = () => {
  detailOpen.value = false;
  detail.value = null;
};

const copyPassword = async (pwd: string) => {
  await navigator.clipboard.writeText(pwd);
  copied.value = true;
  setTimeout(() => { copied.value = false; }, 2000);
};

// ── Export ────────────────────────────────────────────────────────────────────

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

.row-clickable { cursor: pointer; }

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

/* ── Modale ─────────────────────────────────────────────────────────────────── */
.modal-overlay {
  position: fixed; inset: 0; z-index: 1000;
  background: rgba(0, 0, 0, 0.45);
  display: flex; align-items: center; justify-content: flex-end;
}

.modal-panel {
  width: 480px; max-width: 96vw; height: 100vh;
  background: var(--color-surface);
  display: flex; flex-direction: column;
  overflow: hidden;
  box-shadow: -4px 0 32px rgba(0, 0, 0, 0.15);
}

.modal-header {
  display: flex; align-items: center; justify-content: space-between;
  padding: var(--space-5) var(--space-6);
  border-bottom: 1px solid var(--color-border);
  flex-shrink: 0;
}

.modal-title-group {
  display: flex; align-items: center; gap: var(--space-3);
}

.modal-avatar {
  width: 44px; height: 44px; border-radius: var(--radius-full);
  background: var(--color-primary); color: white;
  display: flex; align-items: center; justify-content: center;
  font-size: var(--text-sm); font-weight: var(--font-bold);
  flex-shrink: 0;
}

.modal-title { margin: 0; font-size: var(--text-lg); font-weight: var(--font-semibold); color: var(--color-text); }
.modal-sub { margin: 2px 0 0; font-size: var(--text-xs); color: var(--color-text-secondary); }

.modal-close {
  width: 32px; height: 32px; border: none; background: transparent;
  border-radius: var(--radius-md); cursor: pointer;
  display: flex; align-items: center; justify-content: center;
  color: var(--color-text-secondary);
  transition: background var(--transition-fast);
}
.modal-close:hover { background: var(--color-bg); }
.modal-close svg { width: 18px; height: 18px; }

.modal-loading {
  display: flex; align-items: center; justify-content: center;
  gap: var(--space-3); padding: var(--space-12, 3rem);
  color: var(--color-text-secondary); font-size: var(--text-sm);
  flex: 1;
}

.modal-body {
  flex: 1; overflow-y: auto;
  padding: var(--space-6);
  display: flex; flex-direction: column; gap: var(--space-6);
}

.detail-section { display: flex; flex-direction: column; gap: var(--space-3); }

.section-title {
  margin: 0; font-size: var(--text-xs); font-weight: var(--font-semibold);
  text-transform: uppercase; letter-spacing: 0.06em;
  color: var(--color-text-secondary);
  padding-bottom: var(--space-2);
  border-bottom: 1px solid var(--color-border);
}

.info-grid {
  display: grid; grid-template-columns: 1fr 1fr; gap: var(--space-3);
}
.info-item { display: flex; flex-direction: column; gap: 2px; }
.info-label { font-size: var(--text-xs); color: var(--color-text-secondary); }
.info-value { font-size: var(--text-sm); color: var(--color-text); font-weight: var(--font-medium); }

/* Bloc mot de passe */
.password-block {
  background: #FFF7ED;
  border: 1px solid #FED7AA;
  border-radius: var(--radius-md);
  padding: var(--space-4);
  display: flex; flex-direction: column; gap: var(--space-3);
}

.password-badge-row { display: flex; align-items: center; }

.badge-warning {
  display: inline-block; padding: 2px 10px;
  background: #FEF3C7; color: #D97706;
  border: 1px solid #FCD34D;
  border-radius: var(--radius-full);
  font-size: var(--text-xs); font-weight: var(--font-semibold);
}

.password-hint {
  margin: 0; font-size: var(--text-xs); color: #92400E; line-height: 1.5;
}

.password-display {
  display: flex; align-items: center; gap: var(--space-2);
  background: white; border: 1px solid #FED7AA;
  border-radius: var(--radius-md); padding: var(--space-2) var(--space-3);
}

.password-value {
  flex: 1; font-family: monospace; font-size: var(--text-base);
  font-weight: var(--font-bold); color: #92400E; letter-spacing: 0.08em;
}

.btn-icon {
  width: 28px; height: 28px; border: none; background: transparent;
  border-radius: var(--radius-sm); cursor: pointer;
  display: flex; align-items: center; justify-content: center;
  color: #D97706; transition: background var(--transition-fast);
  flex-shrink: 0;
}
.btn-icon:hover { background: #FEF3C7; }
.btn-icon svg { width: 15px; height: 15px; }

.copy-confirm {
  margin: 0; font-size: var(--text-xs); color: #059669; font-weight: var(--font-medium);
  text-align: right;
}

.password-ok {
  display: flex; align-items: center; gap: var(--space-2);
  color: #059669; font-size: var(--text-sm); font-weight: var(--font-medium);
  background: #F0FDF4; border: 1px solid #BBF7D0;
  border-radius: var(--radius-md); padding: var(--space-3) var(--space-4);
}
.password-ok svg { width: 18px; height: 18px; flex-shrink: 0; }

/* Souscriptions */
.subs-list { display: flex; flex-direction: column; gap: var(--space-2); }

.sub-item {
  display: flex; align-items: center; justify-content: space-between;
  padding: var(--space-3) var(--space-4);
  background: var(--color-bg); border: 1px solid var(--color-border);
  border-radius: var(--radius-md); gap: var(--space-3);
}

.sub-left { display: flex; align-items: center; gap: var(--space-3); min-width: 0; }
.sub-dot { width: 10px; height: 10px; border-radius: 50%; flex-shrink: 0; }
.sub-product { margin: 0; font-size: var(--text-sm); font-weight: var(--font-medium); color: var(--color-text); }
.sub-meta { margin: 2px 0 0; font-size: var(--text-xs); color: var(--color-text-secondary); }

.status-badge {
  display: inline-block; padding: 2px 8px;
  border-radius: var(--radius-full); font-size: var(--text-xs); font-weight: var(--font-medium);
  white-space: nowrap; flex-shrink: 0;
}
.status-active      { background: #DCFCE7; color: #166534; }
.status-pending_payment { background: #FEF9C3; color: #854D0E; }
.status-draft       { background: var(--color-bg); color: var(--color-text-secondary); border: 1px solid var(--color-border); }
.status-suspended   { background: #FEE2E2; color: #991B1B; }
.status-expired     { background: #F3F4F6; color: #6B7280; }
.status-cancelled   { background: #F3F4F6; color: #6B7280; }
.status-not_eligible { background: #FEE2E2; color: #991B1B; }
</style>
