<template>
  <div class="partners-view">

    <!-- HEADER -->
    <section class="page-header">
      <div class="header-left">
        <div class="header-icon header-icon--health">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M22 12h-4l-3 9L9 3l-3 9H2"/>
          </svg>
        </div>
        <div>
          <h1>Gestionnaires santé</h1>
          <p class="header-subtitle">Entreprises habilitées à émettre les contrats RelaxSanté</p>
        </div>
      </div>
      <div class="header-actions">
        <button class="btn-add" @click="openModal()">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" width="16" height="16">
            <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
          </svg>
          Nouveau gestionnaire
        </button>
      </div>
    </section>

    <!-- FILTERS -->
    <div class="filters-bar">
      <div class="search-wrapper">
        <svg class="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
        </svg>
        <input v-model="search" type="search" placeholder="Nom, email…"
          class="search-input" @input="onSearch" />
      </div>
      <button v-if="search" class="btn-reset" @click="search = ''; load(1)">Réinitialiser</button>
    </div>

    <!-- COUNTER -->
    <div v-if="meta && !loading" class="results-count">
      {{ meta.total }} partenaire{{ meta.total > 1 ? 's' : '' }}
    </div>

    <!-- TABLE -->
    <div class="table-card">
      <div v-if="loading" class="table-loading">
        <div class="loader-spin"></div><span>Chargement…</span>
      </div>

      <table v-else-if="partners.length > 0" class="data-table">
        <thead>
          <tr>
            <th>Entreprise</th>
            <th>Email de connexion</th>
            <th>Contact</th>
            <th>Téléphone</th>
            <th>Statut</th>
            <th>Dernière connexion</th>
            <th class="col-actions">Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="p in partners" :key="p.id">
            <td>
              <p class="cell-name">{{ p.companyName }}</p>
              <p class="cell-sub" v-if="p.address">{{ p.address }}</p>
            </td>
            <td class="cell-muted">{{ p.email }}</td>
            <td class="cell-muted">{{ p.contactName ?? '—' }}</td>
            <td class="cell-muted">{{ p.phone ?? '—' }}</td>
            <td>
              <span class="status-badge" :class="p.isActive ? 'status-badge--active' : 'status-badge--inactive'">
                {{ p.isActive ? 'Actif' : 'Inactif' }}
              </span>
            </td>
            <td class="cell-muted">{{ p.lastLoginAt ? formatDate(p.lastLoginAt) : 'Jamais' }}</td>
            <td class="cell-actions">
              <div class="actions-group">
                <button class="btn-action btn-action--detail" title="Voir les détails" @click="openDetail(p)">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="15" height="15">
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                    <circle cx="12" cy="12" r="3"/>
                  </svg>
                </button>
                <button class="btn-action" title="Modifier" @click="openModal(p)">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="15" height="15">
                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                  </svg>
                </button>
                <button class="btn-action" :title="p.isActive ? 'Désactiver' : 'Activer'"
                  @click="toggleStatus(p)" :class="{ 'btn-action--danger': p.isActive }">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="15" height="15">
                    <circle cx="12" cy="12" r="10"/>
                    <line v-if="p.isActive" x1="4.93" y1="4.93" x2="19.07" y2="19.07"/>
                    <polyline v-else points="20 6 9 17 4 12"/>
                  </svg>
                </button>
                <button class="btn-action btn-action--delete" title="Supprimer" @click="confirmDelete(p)">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="15" height="15">
                    <polyline points="3 6 5 6 21 6"/>
                    <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
                    <path d="M10 11v6"/><path d="M14 11v6"/>
                    <path d="M9 6V4h6v2"/>
                  </svg>
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>

      <div v-else class="table-empty">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" width="48" height="48">
          <path d="M22 12h-4l-3 9L9 3l-3 9H2"/>
        </svg>
        <p>Aucun gestionnaire santé trouvé</p>
        <button class="btn-add" @click="openModal()">Ajouter le premier gestionnaire</button>
      </div>
    </div>

    <!-- PAGINATION -->
    <div v-if="meta && meta.totalPages > 1" class="pagination">
      <button class="page-btn" :disabled="page === 1" @click="load(page - 1)">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16">
          <polyline points="15 18 9 12 15 6"/>
        </svg>
      </button>
      <button v-for="pg in pagesToShow" :key="pg" class="page-btn"
        :class="{ 'page-btn--active': pg === page }" @click="load(pg)">{{ pg }}</button>
      <button class="page-btn" :disabled="page === meta.totalPages" @click="load(page + 1)">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16">
          <polyline points="9 18 15 12 9 6"/>
        </svg>
      </button>
    </div>

    <!-- MODAL Créer / Modifier -->
    <Transition name="modal">
      <div v-if="showModal" class="modal-overlay" @click.self="closeModal"
        role="dialog" aria-modal="true">
        <div class="modal">
          <header class="modal-header">
            <h3>{{ editing ? `Modifier — ${editing.companyName}` : 'Nouveau gestionnaire santé' }}</h3>
            <button class="modal-close" @click="closeModal" type="button" aria-label="Fermer">✕</button>
          </header>

          <form @submit.prevent="save" class="modal-form">
            <div class="form-group">
              <label class="form-label">Nom de l'entreprise <span class="req">*</span></label>
              <input v-model="form.companyName" type="text" class="form-input" required
                placeholder="Assurances Partenaires CI" />
            </div>

            <div class="form-row">
              <div class="form-group">
                <label class="form-label">Email de connexion <span class="req">*</span></label>
                <input v-model="form.email" type="email" class="form-input"
                  :required="!editing" :disabled="!!editing"
                  placeholder="contact@partenaire.ci" />
              </div>
              <div class="form-group">
                <label class="form-label">
                  Mot de passe <span class="req" v-if="!editing">*</span>
                  <span class="hint" v-else>(laisser vide = inchangé)</span>
                </label>
                <input v-model="form.password" type="password" class="form-input"
                  :required="!editing" placeholder="••••••••" autocomplete="new-password" />
              </div>
            </div>

            <div class="form-row">
              <div class="form-group">
                <label class="form-label">Nom du contact</label>
                <input v-model="form.contactName" type="text" class="form-input" placeholder="Prénom Nom" />
              </div>
              <div class="form-group">
                <label class="form-label">Téléphone</label>
                <input v-model="form.phone" type="tel" class="form-input" placeholder="+225 00 00 00 00 00" />
              </div>
            </div>

            <div class="form-group">
              <label class="form-label">Adresse</label>
              <input v-model="form.address" type="text" class="form-input" placeholder="Abidjan, Cocody…" />
            </div>

            <div class="form-group" v-if="editing">
              <label class="form-label">Statut</label>
              <select v-model="form.isActive" class="form-select">
                <option :value="true">Actif</option>
                <option :value="false">Inactif</option>
              </select>
            </div>

            <p v-if="formError" class="form-error" role="alert">{{ formError }}</p>

            <div class="modal-actions">
              <button type="button" class="btn-cancel" @click="closeModal">Annuler</button>
              <button type="submit" class="btn-submit" :disabled="saving">
                {{ saving ? 'Enregistrement…' : (editing ? 'Modifier' : 'Créer') }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </Transition>

    <!-- ── TIROIR DÉTAIL GESTIONNAIRE ─────────────────────────────────────── -->
    <Transition name="drawer">
      <div v-if="detailPartner" class="drawer-overlay" @click.self="closeDetail">
        <aside class="drawer" role="dialog" aria-modal="true">
          <header class="drawer-header">
            <div class="drawer-header-info">
              <span class="drawer-type-badge">Gestionnaire santé</span>
              <h2 class="drawer-title">{{ detailPartner.companyName }}</h2>
            </div>
            <button class="modal-close" @click="closeDetail" aria-label="Fermer">✕</button>
          </header>

          <div class="drawer-body">
            <div class="info-grid">
              <div class="info-row">
                <span class="info-label">Statut</span>
                <span class="status-badge" :class="detailPartner.isActive ? 'status-badge--active' : 'status-badge--inactive'">
                  {{ detailPartner.isActive ? 'Actif' : 'Inactif' }}
                </span>
              </div>
              <div class="info-row">
                <span class="info-label">Email</span>
                <span>{{ detailPartner.email }}</span>
              </div>
              <div class="info-row" v-if="detailPartner.contactName">
                <span class="info-label">Contact</span>
                <span>{{ detailPartner.contactName }}</span>
              </div>
              <div class="info-row" v-if="detailPartner.phone">
                <span class="info-label">Téléphone</span>
                <span>{{ detailPartner.phone }}</span>
              </div>
              <div class="info-row" v-if="detailPartner.address">
                <span class="info-label">Adresse</span>
                <span>{{ detailPartner.address }}</span>
              </div>
              <div class="info-row">
                <span class="info-label">Dernière connexion</span>
                <span>{{ detailPartner.lastLoginAt ? formatDate(detailPartner.lastLoginAt) : 'Jamais' }}</span>
              </div>
              <div class="info-row">
                <span class="info-label">Créé le</span>
                <span>{{ formatDate(detailPartner.createdAt) }}</span>
              </div>
            </div>

            <div class="detail-actions">
              <button class="btn-detail-edit" type="button" @click="openModal(detailPartner); closeDetail()">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="14" height="14">
                  <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                  <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                </svg>
                Modifier
              </button>
              <button class="btn-detail-toggle" type="button" @click="toggleStatus(detailPartner); closeDetail()">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="14" height="14">
                  <circle cx="12" cy="12" r="10"/>
                  <line v-if="detailPartner.isActive" x1="4.93" y1="4.93" x2="19.07" y2="19.07"/>
                  <polyline v-else points="20 6 9 17 4 12"/>
                </svg>
                {{ detailPartner.isActive ? 'Désactiver' : 'Activer' }}
              </button>
            </div>
          </div>
        </aside>
      </div>
    </Transition>

    <!-- MODAL Confirmation suppression -->
    <Transition name="modal">
      <div v-if="deleteTarget" class="modal-overlay" @click.self="deleteTarget = null" role="dialog" aria-modal="true">
        <div class="modal modal--confirm">
          <header class="modal-header">
            <h3>Confirmer la suppression</h3>
            <button class="modal-close" @click="deleteTarget = null" type="button" aria-label="Fermer">✕</button>
          </header>
          <div class="modal-body">
            <p>Voulez-vous vraiment supprimer <strong>{{ deleteTarget.companyName }}</strong> ?</p>
            <p class="confirm-warning">Cette action est irréversible.</p>
          </div>
          <div class="modal-actions">
            <button type="button" class="btn-cancel" @click="deleteTarget = null">Annuler</button>
            <button type="button" class="btn-danger" @click="doDelete" :disabled="saving">
              {{ saving ? 'Suppression…' : 'Supprimer' }}
            </button>
          </div>
        </div>
      </div>
    </Transition>

  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import api from '@/services/api';

interface HealthPartner {
  id: string;
  companyName: string;
  email: string;
  phone?: string;
  address?: string;
  contactName?: string;
  isActive: boolean;
  lastLoginAt?: string;
  createdAt: string;
}

const loading = ref(false);
const saving = ref(false);
const partners = ref<HealthPartner[]>([]);
const meta = ref<{ total: number; page: number; limit: number; totalPages: number } | null>(null);
const page = ref(1);
const search = ref('');
const showModal = ref(false);
const editing = ref<HealthPartner | null>(null);
const deleteTarget = ref<HealthPartner | null>(null);
const detailPartner = ref<HealthPartner | null>(null);
const formError = ref('');

const openDetail = (p: HealthPartner) => { detailPartner.value = p; };
const closeDetail = () => { detailPartner.value = null; };

let searchTimeout: ReturnType<typeof setTimeout> | null = null;

const form = ref({
  companyName: '', email: '', password: '',
  contactName: '', phone: '', address: '', isActive: true,
});

const pagesToShow = computed(() => {
  if (!meta.value) return [];
  const cur = page.value; const total = meta.value.totalPages;
  const pages: number[] = [];
  for (let i = Math.max(1, cur - 2); i <= Math.min(total, cur + 2); i++) pages.push(i);
  return pages;
});

const formatDate = (date: string) =>
  new Date(date).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' });

const load = async (p = 1) => {
  page.value = p;
  loading.value = true;
  try {
    const res: any = await api.get('/admin/health-partners', {
      params: { page: p, limit: 15, search: search.value || undefined },
    });
    partners.value = res.data ?? [];
    meta.value = res.meta ?? null;
  } finally {
    loading.value = false;
  }
};

const onSearch = () => {
  if (searchTimeout) clearTimeout(searchTimeout);
  searchTimeout = setTimeout(() => load(1), 350);
};

const openModal = (partner?: HealthPartner) => {
  editing.value = partner ?? null;
  formError.value = '';
  form.value = {
    companyName: partner?.companyName ?? '',
    email: partner?.email ?? '',
    password: '',
    contactName: partner?.contactName ?? '',
    phone: partner?.phone ?? '',
    address: partner?.address ?? '',
    isActive: partner?.isActive ?? true,
  };
  showModal.value = true;
};

const closeModal = () => { showModal.value = false; editing.value = null; formError.value = ''; };

const save = async () => {
  formError.value = '';
  saving.value = true;
  try {
    if (editing.value) {
      await api.put(`/admin/health-partners/${editing.value.id}`, {
        companyName: form.value.companyName,
        contactName: form.value.contactName || undefined,
        phone: form.value.phone || undefined,
        address: form.value.address || undefined,
        isActive: form.value.isActive,
        password: form.value.password || undefined,
      });
    } else {
      await api.post('/admin/health-partners', {
        companyName: form.value.companyName,
        email: form.value.email,
        password: form.value.password,
        contactName: form.value.contactName || undefined,
        phone: form.value.phone || undefined,
        address: form.value.address || undefined,
      });
    }
    await load(editing.value ? page.value : 1);
    closeModal();
  } catch (err: any) {
    formError.value = err.response?.data?.message ?? err.message ?? 'Une erreur est survenue';
  } finally {
    saving.value = false;
  }
};

const toggleStatus = async (p: HealthPartner) => {
  try { await api.patch(`/admin/health-partners/${p.id}/toggle`); await load(page.value); }
  catch (err: any) { formError.value = err.message; }
};

const confirmDelete = (p: HealthPartner) => { deleteTarget.value = p; };

const doDelete = async () => {
  if (!deleteTarget.value) return;
  saving.value = true;
  try {
    await api.delete(`/admin/health-partners/${deleteTarget.value.id}`);
    deleteTarget.value = null;
    await load(page.value);
  } catch (err: any) {
    formError.value = err.message;
  } finally { saving.value = false; }
};

onMounted(() => load(1));
</script>

<style scoped>
@import './partners-shared.css';

.header-icon--health { background: rgba(20,184,166,0.12); color: #0D9488; }

.status-badge {
  display: inline-block; padding: 3px 10px; border-radius: 999px;
  font-size: var(--text-xs); font-weight: var(--font-semibold);
}
.status-badge--active { background: rgba(16,185,129,0.1); color: #059669; border: 1px solid rgba(16,185,129,0.2); }
.status-badge--inactive { background: rgba(107,114,128,0.1); color: #6B7280; border: 1px solid rgba(107,114,128,0.2); }

.hint { font-weight: var(--font-normal); color: var(--color-text-muted); font-size: var(--text-xs); }
.req { color: #ef4444; }
.btn-action--detail { color: var(--color-primary); }
.btn-action--detail:hover { background: rgba(37,99,235,0.1); }

/* ── Tiroir ───────────────────────────────────────────────────── */
.drawer-overlay {
  position: fixed; inset: 0; z-index: 300; background: rgba(0,0,0,0.35);
}
.drawer {
  position: fixed; right: 0; top: 0; bottom: 0; width: min(460px, 100vw);
  background: var(--color-surface); border-left: 1px solid var(--color-border);
  box-shadow: -4px 0 24px rgba(0,0,0,0.12); display: flex; flex-direction: column;
}
.drawer-enter-active, .drawer-leave-active { transition: transform 280ms ease, opacity 280ms ease; }
.drawer-enter-from, .drawer-leave-to { transform: translateX(100%); opacity: 0; }

.drawer-header {
  display: flex; align-items: center; justify-content: space-between;
  padding: 20px 24px; border-bottom: 1px solid var(--color-border);
  background: var(--color-bg); flex-shrink: 0;
}
.drawer-header-info { display: flex; align-items: center; gap: 10px; }
.drawer-type-badge {
  font-size: var(--text-xs); font-weight: var(--font-bold);
  background: rgba(20,184,166,0.12); color: #0D9488;
  padding: 3px 8px; border-radius: var(--radius-sm); border: 1px solid rgba(20,184,166,0.25);
}
.drawer-title { font-size: var(--text-lg); font-weight: var(--font-bold); color: var(--color-text); margin: 0; }
.drawer-body { flex: 1; overflow-y: auto; padding: 24px; display: flex; flex-direction: column; gap: 20px; }
.info-grid { display: flex; flex-direction: column; gap: 0; }
.info-row {
  display: flex; justify-content: space-between; align-items: center;
  padding: 11px 0; border-bottom: 1px solid var(--color-border);
  font-size: var(--text-sm); gap: 12px;
}
.info-row:last-child { border-bottom: none; }
.info-label { color: var(--color-text-secondary); font-weight: var(--font-medium); flex-shrink: 0; }
.detail-actions {
  display: flex; gap: 10px; padding-top: 4px;
}
.btn-detail-edit, .btn-detail-toggle {
  display: inline-flex; align-items: center; gap: 6px; padding: 8px 16px;
  border-radius: var(--radius-md); font-size: var(--text-sm); font-weight: var(--font-semibold);
  cursor: pointer; font-family: inherit; border: 1px solid;
}
.btn-detail-edit {
  background: var(--color-primary); color: white; border-color: var(--color-primary);
}
.btn-detail-edit:hover { background: var(--color-primary-dark); }
.btn-detail-toggle {
  background: transparent; color: var(--color-text-secondary);
  border-color: var(--color-border);
}
.btn-detail-toggle:hover { background: var(--color-bg); }
</style>
