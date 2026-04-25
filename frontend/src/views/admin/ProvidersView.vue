<template>
  <div class="partners-view">

    <!-- HEADER -->
    <section class="page-header">
      <div class="header-left">
        <div class="header-icon header-icon--provider">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
            <polyline points="9 22 9 12 15 12 15 22"/>
          </svg>
        </div>
        <div>
          <h1>Gestionnaire</h1>
          <p class="header-subtitle">Cliniques, hôpitaux, pharmacies et réparateurs agréés</p>
        </div>
      </div>
      <div class="header-actions">
        <button class="btn-export" @click="exportExcel" :disabled="partners.length === 0">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="15" height="15">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
            <polyline points="14 2 14 8 20 8"/>
            <line x1="12" y1="18" x2="12" y2="12"/>
            <polyline points="9 15 12 18 15 15"/>
          </svg>
          Exporter
        </button>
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
        <input v-model="search" type="search" placeholder="Nom, code, ville…"
          class="search-input" @input="onSearch" />
      </div>
      <select v-model="filterSpecialty" class="filter-select" @change="load(1)">
        <option value="">Toutes spécialités</option>
        <option v-for="s in SPECIALTIES" :key="s.value" :value="s.value">{{ s.label }}</option>
      </select>
      <select v-model="filterStatus" class="filter-select" @change="load(1)">
        <option value="">Tous les statuts</option>
        <option value="ACTIVE">Actif</option>
        <option value="INACTIVE">Inactif</option>
        <option value="SUSPENDED">Suspendu</option>
      </select>
      <button v-if="search || filterStatus || filterSpecialty" class="btn-reset" @click="resetFilters">
        Réinitialiser
      </button>
    </div>

    <!-- COUNTER -->
    <div v-if="meta && !loading" class="results-count">
      {{ meta.total }} gestionnaire{{ meta.total > 1 ? 's' : '' }}
    </div>

    <!-- TABLE -->
    <div class="table-card">
      <div v-if="loading" class="table-loading">
        <div class="loader-spin"></div><span>Chargement…</span>
      </div>

      <table v-else-if="filteredPartners.length > 0" class="data-table">
        <thead>
          <tr>
            <th>Code</th>
            <th>Nom</th>
            <th>Spécialité</th>
            <th>Contact</th>
            <th>Téléphone</th>
            <th>Ville</th>
            <th>Statut</th>
            <th class="col-actions">Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="p in filteredPartners" :key="p.id">
            <td><span class="badge-code badge-code--provider">{{ p.code }}</span></td>
            <td>
              <p class="cell-name">{{ p.name }}</p>
              <p class="cell-sub" v-if="p.email">{{ p.email }}</p>
            </td>
            <td>
              <span v-if="p.specialty" class="badge-specialty" :class="`badge-specialty--${p.specialty.toLowerCase()}`">
                {{ specialtyLabel(p.specialty) }}
              </span>
              <span v-else class="cell-muted">—</span>
            </td>
            <td class="cell-muted">{{ p.contactName ?? '—' }}</td>
            <td class="cell-muted">{{ p.phone ?? '—' }}</td>
            <td class="cell-muted">{{ p.city ?? '—' }}</td>
            <td>
              <span class="status-badge" :class="`status-badge--${p.status.toLowerCase()}`">
                {{ statusLabel(p.status) }}
              </span>
            </td>
            <td class="cell-actions">
              <div class="actions-group">
                <button class="btn-action" title="Modifier" @click="openModal(p)">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="15" height="15">
                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                  </svg>
                </button>
                <button class="btn-action" :title="p.status === 'ACTIVE' ? 'Désactiver' : 'Activer'"
                  @click="toggleStatus(p)"
                  :class="{ 'btn-action--danger': p.status === 'ACTIVE' }">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="15" height="15">
                    <circle cx="12" cy="12" r="10"/>
                    <line v-if="p.status === 'ACTIVE'" x1="4.93" y1="4.93" x2="19.07" y2="19.07"/>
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
          <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
          <polyline points="9 22 9 12 15 12 15 22"/>
        </svg>
        <p>Aucun gestionnaire trouvé</p>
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
        role="dialog" aria-modal="true" :aria-labelledby="editing ? 'modal-edit-title' : 'modal-create-title'">
        <div class="modal">
          <header class="modal-header">
            <h3 :id="editing ? 'modal-edit-title' : 'modal-create-title'">
              {{ editing ? `Modifier — ${editing.name}` : 'Nouveau gestionnaire' }}
            </h3>
            <button class="modal-close" @click="closeModal" type="button" aria-label="Fermer">✕</button>
          </header>

          <form @submit.prevent="save" class="modal-form">
            <div class="form-row">
              <div class="form-group">
                <label class="form-label">Nom <span class="req">*</span></label>
                <input v-model="form.name" type="text" class="form-input" required placeholder="Nom du gestionnaire" />
              </div>
              <div class="form-group">
                <label class="form-label">Code <span class="req">*</span></label>
                <input v-model="form.code" type="text" class="form-input" required placeholder="PREST-001"
                  :disabled="!!editing" />
              </div>
            </div>
            <div class="form-row">
              <div class="form-group">
                <label class="form-label">Spécialité</label>
                <select v-model="form.specialty" class="form-select">
                  <option value="">Sélectionner…</option>
                  <option v-for="s in SPECIALTIES" :key="s.value" :value="s.value">{{ s.label }}</option>
                </select>
              </div>
              <div class="form-group">
                <label class="form-label">Nom du contact</label>
                <input v-model="form.contactName" type="text" class="form-input" placeholder="Prénom Nom" />
              </div>
            </div>
            <div class="form-row">
              <div class="form-group">
                <label class="form-label">Téléphone</label>
                <input v-model="form.phone" type="tel" class="form-input" placeholder="+225 00 00 00 00 00" />
              </div>
              <div class="form-group">
                <label class="form-label">Email</label>
                <input v-model="form.email" type="email" class="form-input" placeholder="contact@exemple.ci" />
              </div>
            </div>
            <div class="form-row">
              <div class="form-group">
                <label class="form-label">Ville</label>
                <input v-model="form.city" type="text" class="form-input" placeholder="Abidjan" />
              </div>
              <div class="form-group" v-if="editing">
                <label class="form-label">Statut</label>
                <select v-model="form.status" class="form-select">
                  <option value="ACTIVE">Actif</option>
                  <option value="INACTIVE">Inactif</option>
                  <option value="SUSPENDED">Suspendu</option>
                </select>
              </div>
            </div>
            <div class="form-group">
              <label class="form-label">Adresse</label>
              <input v-model="form.address" type="text" class="form-input" placeholder="Quartier, rue…" />
            </div>
            <div class="form-group">
              <label class="form-label">Description / Agréments</label>
              <textarea v-model="form.description" class="form-textarea" rows="3"
                placeholder="Spécialités couvertes, conditions de prise en charge…"></textarea>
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

    <!-- MODAL Confirmation suppression -->
    <Transition name="modal">
      <div v-if="deleteTarget" class="modal-overlay" @click.self="deleteTarget = null"
        role="dialog" aria-modal="true">
        <div class="modal modal--confirm">
          <header class="modal-header">
            <h3>Confirmer la suppression</h3>
            <button class="modal-close" @click="deleteTarget = null" type="button" aria-label="Fermer">✕</button>
          </header>
          <div class="modal-body">
            <p>Voulez-vous vraiment supprimer <strong>{{ deleteTarget.name }}</strong> ?</p>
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
import { adminService, type Partner, type PartnerStatus } from '@/services/admin.service';
import { useExportExcel } from '@/composables/useExportExcel';

const SPECIALTIES = [
  { value: 'HOSPITAL',  label: 'Hôpital' },
  { value: 'CLINIC',    label: 'Clinique' },
  { value: 'PHARMACY',  label: 'Pharmacie' },
  { value: 'RADIOLOGY', label: 'Radiologie' },
  { value: 'LABORATORY',label: 'Laboratoire' },
  { value: 'REPAIR',    label: 'Réparateur' },
  { value: 'OTHER',     label: 'Autre' },
];

const SPECIALTY_MAP = Object.fromEntries(SPECIALTIES.map(s => [s.value, s.label]));
const STATUS_LABELS: Record<string, string> = { ACTIVE: 'Actif', INACTIVE: 'Inactif', SUSPENDED: 'Suspendu' };
const statusLabel   = (s: string) => STATUS_LABELS[s] ?? s;
const specialtyLabel = (s: string) => SPECIALTY_MAP[s] ?? s;

// ── État ──────────────────────────────────────────────────────────────────────
const loading = ref(false);
const saving  = ref(false);
const partners  = ref<Partner[]>([]);
const meta      = ref<{ total: number; page: number; limit: number; totalPages: number } | null>(null);
const page      = ref(1);
const search    = ref('');
const filterStatus    = ref('');
const filterSpecialty = ref('');
const showModal = ref(false);
const editing   = ref<Partner | null>(null);
const deleteTarget = ref<Partner | null>(null);
const formError = ref('');

let searchTimeout: ReturnType<typeof setTimeout> | null = null;
const { exportData } = useExportExcel();

const form = ref({
  name: '', code: '', contactName: '', phone: '', email: '',
  city: '', address: '', description: '', specialty: '',
  status: 'ACTIVE' as PartnerStatus,
});

// ── Computed ──────────────────────────────────────────────────────────────────
const filteredPartners = computed(() =>
  filterSpecialty.value
    ? partners.value.filter(p => p.specialty === filterSpecialty.value)
    : partners.value
);

const pagesToShow = computed(() => {
  if (!meta.value) return [];
  const cur = page.value; const total = meta.value.totalPages;
  const pages: number[] = [];
  for (let i = Math.max(1, cur - 2); i <= Math.min(total, cur + 2); i++) pages.push(i);
  return pages;
});

// ── Chargement ────────────────────────────────────────────────────────────────
const load = async (p = 1) => {
  page.value = p;
  loading.value = true;
  try {
    const res = await adminService.listPartners({
      type: 'PROVIDER',
      page: p, limit: 15,
      search: search.value || undefined,
      status: (filterStatus.value as PartnerStatus) || undefined,
    });
    partners.value = res.data;
    meta.value = res.meta;
  } finally {
    loading.value = false;
  }
};

const onSearch = () => {
  if (searchTimeout) clearTimeout(searchTimeout);
  searchTimeout = setTimeout(() => load(1), 350);
};

const resetFilters = () => { search.value = ''; filterStatus.value = ''; filterSpecialty.value = ''; load(1); };

// ── CRUD ──────────────────────────────────────────────────────────────────────
const openModal = (partner?: Partner) => {
  editing.value = partner ?? null;
  formError.value = '';
  form.value = {
    name:        partner?.name        ?? '',
    code:        partner?.code        ?? '',
    contactName: partner?.contactName ?? '',
    phone:       partner?.phone       ?? '',
    email:       partner?.email       ?? '',
    city:        partner?.city        ?? '',
    address:     partner?.address     ?? '',
    description: partner?.description ?? '',
    specialty:   partner?.specialty   ?? '',
    status:      partner?.status      ?? 'ACTIVE',
  };
  showModal.value = true;
};

const closeModal = () => { showModal.value = false; editing.value = null; formError.value = ''; };

const save = async () => {
  formError.value = '';
  saving.value = true;
  try {
    if (editing.value) {
      await adminService.updatePartner(editing.value.id, {
        name: form.value.name,
        contactName: form.value.contactName || undefined,
        phone: form.value.phone || undefined,
        email: form.value.email || undefined,
        city: form.value.city || undefined,
        address: form.value.address || undefined,
        description: form.value.description || undefined,
        specialty: form.value.specialty || undefined,
        status: form.value.status,
      });
    } else {
      await adminService.createPartner({
        type: 'PROVIDER',
        name: form.value.name,
        code: form.value.code,
        contactName: form.value.contactName || undefined,
        phone: form.value.phone || undefined,
        email: form.value.email || undefined,
        city: form.value.city || undefined,
        address: form.value.address || undefined,
        description: form.value.description || undefined,
        specialty: form.value.specialty || undefined,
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

const toggleStatus = async (p: Partner) => {
  try { await adminService.togglePartner(p.id); await load(page.value); }
  catch (err: any) { formError.value = err.message; }
};

const confirmDelete = (p: Partner) => { deleteTarget.value = p; };

const doDelete = async () => {
  if (!deleteTarget.value) return;
  saving.value = true;
  try {
    await adminService.deletePartner(deleteTarget.value.id);
    deleteTarget.value = null;
    await load(page.value);
  } catch (err: any) {
    formError.value = err.message;
  } finally { saving.value = false; }
};

// ── Export ────────────────────────────────────────────────────────────────────
const exportExcel = () => {
  exportData(
    partners.value.map(p => ({
      Code: p.code, Nom: p.name,
      Spécialité: p.specialty ? specialtyLabel(p.specialty) : '—',
      Contact: p.contactName ?? '—',
      Téléphone: p.phone ?? '—', Email: p.email ?? '—', Ville: p.city ?? '—',
      Adresse: p.address ?? '—', Statut: statusLabel(p.status),
      'Créé le': new Date(p.createdAt).toLocaleDateString('fr-FR'),
    })),
    'Gestionnaire',
    'Gestionnaire',
  );
};

onMounted(() => load(1));
</script>

<style scoped>
@import './partners-shared.css';

.badge-code--provider { background: rgba(16,185,129,0.12); color: #059669; }

.badge-specialty {
  display: inline-block;
  padding: 2px var(--space-2);
  border-radius: 999px;
  font-size: var(--text-xs);
  font-weight: var(--font-semibold);
  white-space: nowrap;
  background: rgba(59,130,246,0.1);
  color: #2563EB;
}

.badge-specialty--hospital   { background: rgba(239,68,68,0.1);   color: #DC2626; }
.badge-specialty--clinic      { background: rgba(249,115,22,0.1);  color: #EA580C; }
.badge-specialty--pharmacy    { background: rgba(34,197,94,0.1);   color: #16A34A; }
.badge-specialty--radiology   { background: rgba(139,92,246,0.1);  color: #7C3AED; }
.badge-specialty--laboratory  { background: rgba(59,130,246,0.1);  color: #2563EB; }
.badge-specialty--repair      { background: rgba(234,179,8,0.1);   color: #CA8A04; }
.badge-specialty--other       { background: rgba(107,114,128,0.1); color: #6B7280; }
</style>
