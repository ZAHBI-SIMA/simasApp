<template>
  <div class="partners-view">

    <!-- HEADER -->
    <section class="page-header">
      <div class="header-left">
        <div class="header-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="8" r="4"/><path d="M6 20v-2a6 6 0 0 1 12 0v2"/>
            <path d="M18 11.5a2.5 2.5 0 1 0 0-5"/>
          </svg>
        </div>
        <div>
          <h1>Distributeurs</h1>
          <p class="header-subtitle">Agents, courtiers et apporteurs d'affaires</p>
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
          Nouveau distributeur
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
      <select v-model="filterStatus" class="filter-select" @change="load(1)">
        <option value="">Tous les statuts</option>
        <option value="ACTIVE">Actif</option>
        <option value="INACTIVE">Inactif</option>
        <option value="SUSPENDED">Suspendu</option>
      </select>
      <button v-if="search || filterStatus" class="btn-reset" @click="resetFilters">
        Réinitialiser
      </button>
    </div>

    <!-- COUNTER -->
    <div v-if="meta && !loading" class="results-count">
      {{ meta.total }} distributeur{{ meta.total > 1 ? 's' : '' }}
    </div>

    <!-- TABLE -->
    <div class="table-card">
      <div v-if="loading" class="table-loading">
        <div class="loader-spin"></div><span>Chargement…</span>
      </div>

      <table v-else-if="partners.length > 0" class="data-table">
        <thead>
          <tr>
            <th>Code</th>
            <th>Nom</th>
            <th>Contact</th>
            <th>Téléphone</th>
            <th>Ville</th>
            <th>Commission</th>
            <th>Statut</th>
            <th class="col-actions">Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="p in partners" :key="p.id">
            <td><span class="badge-code">{{ p.code }}</span></td>
            <td>
              <p class="cell-name">{{ p.name }}</p>
              <p class="cell-sub" v-if="p.email">{{ p.email }}</p>
            </td>
            <td class="cell-muted">{{ p.contactName ?? '—' }}</td>
            <td class="cell-muted">{{ p.phone ?? '—' }}</td>
            <td class="cell-muted">{{ p.city ?? '—' }}</td>
            <td>
              <span v-if="p.commission" class="badge-commission">{{ p.commission }}%</span>
              <span v-else class="cell-muted">—</span>
            </td>
            <td>
              <span class="status-badge" :class="`status-badge--${p.status.toLowerCase()}`">
                {{ statusLabel(p.status) }}
              </span>
            </td>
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
                <button class="btn-action btn-action--key" title="Définir le mot de passe" @click="openPasswordModal(p)">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="15" height="15">
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                    <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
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
                <button class="btn-action btn-action--delete" title="Supprimer"
                  @click="confirmDelete(p)">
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
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" width="48" height="48" aria-hidden="true">
          <circle cx="12" cy="8" r="4"/><path d="M6 20v-2a6 6 0 0 1 12 0v2"/>
        </svg>
        <p>Aucun distributeur trouvé</p>
        <button class="btn-add" @click="openModal()">Ajouter le premier distributeur</button>
      </div>
    </div>

    <!-- PAGINATION -->
    <div v-if="meta && meta.totalPages > 1" class="pagination">
      <button class="page-btn" :disabled="page === 1" @click="load(page - 1)">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16">
          <polyline points="15 18 9 12 15 6"/>
        </svg>
      </button>
      <button v-for="p in pagesToShow" :key="p" class="page-btn"
        :class="{ 'page-btn--active': p === page }" @click="load(p)">{{ p }}</button>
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
              {{ editing ? `Modifier — ${editing.name}` : 'Nouveau distributeur' }}
            </h3>
            <button class="modal-close" @click="closeModal" type="button" aria-label="Fermer">✕</button>
          </header>

          <form @submit.prevent="save" class="modal-form">
            <div class="form-row">
              <div class="form-group">
                <label class="form-label">Nom <span class="req">*</span></label>
                <input v-model="form.name" type="text" class="form-input" required placeholder="Nom du distributeur" />
              </div>
              <div class="form-group">
                <label class="form-label">Code <span class="req">*</span></label>
                <input v-model="form.code" type="text" class="form-input" required placeholder="DIST-001"
                  :disabled="!!editing" />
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
            <div class="form-row">
              <div class="form-group">
                <label class="form-label">Email</label>
                <input v-model="form.email" type="email" class="form-input" placeholder="contact@exemple.ci" />
              </div>
              <div class="form-group">
                <label class="form-label">Ville</label>
                <input v-model="form.city" type="text" class="form-input" placeholder="Abidjan" />
              </div>
            </div>
            <div class="form-group">
              <label class="form-label">Adresse</label>
              <input v-model="form.address" type="text" class="form-input" placeholder="Quartier, rue…" />
            </div>
            <div class="form-row">
              <div class="form-group">
                <label class="form-label">Taux de commission (%)</label>
                <input v-model="form.commission" type="number" min="0" max="100" step="0.1"
                  class="form-input" placeholder="ex: 5.5" />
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
              <label class="form-label">Description</label>
              <textarea v-model="form.description" class="form-textarea" rows="3"
                placeholder="Zone de couverture, spécialité…"></textarea>
            </div>

            <div class="form-group" v-if="!editing">
              <label class="form-label">Mot de passe provisoire <span style="color:var(--color-text-muted);font-weight:400;">(optionnel)</span></label>
              <div style="position:relative;display:flex;align-items:center;">
                <input
                  v-model="form.temporaryPassword"
                  :type="showTempPassword ? 'text' : 'password'"
                  class="form-input"
                  placeholder="Laisser vide si non défini maintenant"
                  autocomplete="new-password"
                  style="padding-right:40px;width:100%;"
                />
                <button
                  type="button"
                  @click="showTempPassword = !showTempPassword"
                  aria-label="Afficher/Masquer le mot de passe"
                  style="position:absolute;right:10px;background:none;border:none;cursor:pointer;color:var(--color-text-muted);display:flex;align-items:center;padding:0;"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="18" height="18">
                    <template v-if="!showTempPassword">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                      <circle cx="12" cy="12" r="3"/>
                    </template>
                    <template v-else>
                      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/>
                      <line x1="1" y1="1" x2="23" y2="23"/>
                    </template>
                  </svg>
                </button>
              </div>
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

    <!-- MODAL Mot de passe distributeur -->
    <Transition name="modal">
      <div v-if="passwordTarget" class="modal-overlay" @click.self="closePasswordModal"
        role="dialog" aria-modal="true" aria-labelledby="modal-pwd-title">
        <div class="modal modal--confirm">
          <header class="modal-header">
            <h3 id="modal-pwd-title">Accès distributeur — {{ passwordTarget.name }}</h3>
            <button class="modal-close" @click="closePasswordModal" type="button" aria-label="Fermer">✕</button>
          </header>
          <form @submit.prevent="doSetPassword" class="modal-form">
            <p class="pwd-hint">Définissez un mot de passe pour permettre à ce distributeur de se connecter via l'espace partenaire.</p>
            <div class="form-group">
              <label class="form-label">Nouveau mot de passe <span class="req">*</span></label>
              <input v-model="passwordForm.password" type="password" class="form-input"
                required minlength="6" placeholder="Minimum 6 caractères" autocomplete="new-password" />
            </div>
            <div class="form-group">
              <label class="form-label">Confirmer le mot de passe <span class="req">*</span></label>
              <input v-model="passwordForm.confirm" type="password" class="form-input"
                required minlength="6" placeholder="Répétez le mot de passe" autocomplete="new-password" />
            </div>
            <p v-if="passwordError" class="form-error" role="alert">{{ passwordError }}</p>
            <p v-if="passwordSuccess" class="form-success" role="status">{{ passwordSuccess }}</p>
            <div class="modal-actions">
              <button type="button" class="btn-cancel" @click="closePasswordModal">Annuler</button>
              <button type="submit" class="btn-submit" :disabled="passwordSaving">
                {{ passwordSaving ? 'Enregistrement…' : 'Définir le mot de passe' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </Transition>

    <!-- ── TIROIR DÉTAIL DISTRIBUTEUR ────────────────────────────────────── -->
    <Transition name="drawer">
      <div v-if="detailPartner" class="drawer-overlay" @click.self="closeDetail">
        <aside class="drawer" role="dialog" aria-modal="true">
          <header class="drawer-header">
            <div class="drawer-header-info">
              <span class="drawer-badge">{{ detailPartner.code }}</span>
              <h2 class="drawer-title">{{ detailPartner.name }}</h2>
            </div>
            <button class="modal-close" @click="closeDetail" aria-label="Fermer">✕</button>
          </header>

          <!-- Tabs -->
          <div class="drawer-tabs">
            <button class="drawer-tab" :class="{ 'drawer-tab--active': detailTab === 'info' }"
              @click="detailTab = 'info'" type="button">Informations</button>
            <button class="drawer-tab" :class="{ 'drawer-tab--active': detailTab === 'products' }"
              @click="detailTab = 'products'" type="button">
              Produits &amp; Accès
              <span class="tab-count">{{ detailAccesses.length }}</span>
            </button>
          </div>

          <div class="drawer-body" v-if="!detailLoading">

            <!-- TAB : Informations -->
            <div v-if="detailTab === 'info'" class="drawer-section">
              <div class="info-grid">
                <div class="info-row"><span class="info-label">Statut</span>
                  <span class="status-badge" :class="`status-badge--${detailPartner.status.toLowerCase()}`">{{ statusLabel(detailPartner.status) }}</span>
                </div>
                <div class="info-row" v-if="detailPartner.contactName"><span class="info-label">Contact</span><span>{{ detailPartner.contactName }}</span></div>
                <div class="info-row" v-if="detailPartner.phone"><span class="info-label">Téléphone</span><span>{{ detailPartner.phone }}</span></div>
                <div class="info-row" v-if="detailPartner.email"><span class="info-label">Email</span><span>{{ detailPartner.email }}</span></div>
                <div class="info-row" v-if="detailPartner.city"><span class="info-label">Ville</span><span>{{ detailPartner.city }}</span></div>
                <div class="info-row" v-if="detailPartner.address"><span class="info-label">Adresse</span><span>{{ detailPartner.address }}</span></div>
                <div class="info-row" v-if="detailPartner.commission"><span class="info-label">Commission globale</span>
                  <span class="badge-commission">{{ detailPartner.commission }}%</span>
                </div>
                <div class="info-row"><span class="info-label">Créé le</span><span>{{ fmtDate(detailPartner.createdAt) }}</span></div>
              </div>
              <div class="info-desc" v-if="detailPartner.description">
                <p class="info-label" style="margin-bottom:6px;">Description</p>
                <p>{{ detailPartner.description }}</p>
              </div>
            </div>

            <!-- TAB : Produits & Accès -->
            <div v-else-if="detailTab === 'products'" class="drawer-section">

              <!-- Ajouter un produit -->
              <div class="add-access-box" v-if="availableProducts.length > 0">
                <p class="add-access-title">Activer un produit</p>
                <div class="add-access-row">
                  <select v-model="addProductId" class="form-select-sm">
                    <option value="">— Choisir un produit —</option>
                    <option v-for="prod in availableProducts" :key="prod.id" :value="prod.id">{{ prod.name }}</option>
                  </select>
                  <input v-model="addCommission" type="number" min="0" max="100" step="0.1"
                    class="form-input-sm" placeholder="Comm. %" />
                  <button class="btn-access-add" :disabled="!addProductId || addingAccess" @click="doAddAccess" type="button">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" width="14" height="14">
                      <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
                    </svg>
                    {{ addingAccess ? '…' : 'Activer' }}
                  </button>
                </div>
              </div>

              <!-- Aucun produit disponible -->
              <p v-else-if="availableProducts.length === 0 && allProducts.length > 0"
                class="no-more-products">✓ Tous les produits sont déjà activés</p>

              <!-- Liste des accès -->
              <div v-if="detailAccesses.length === 0" class="empty-accesses">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" width="32" height="32">
                  <path d="M12 2L2 7v10c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V7l-10-5z"/>
                </svg>
                <p>Aucun produit activé</p>
              </div>

              <div v-else class="accesses-list">
                <div v-for="access in detailAccesses" :key="access.productId" class="access-item">
                  <div class="access-info">
                    <span class="access-product-name">{{ access.product.name }}</span>
                    <span class="access-category">{{ access.product.category }}</span>
                  </div>
                  <div class="access-commission">
                    <input
                      v-model="editCommissions[access.productId]"
                      type="number" min="0" max="100" step="0.1"
                      class="form-input-sm commission-input"
                      placeholder="Comm. %"
                    />
                    <button class="btn-access-save" type="button"
                      :disabled="updatingId === access.productId"
                      @click="doUpdateCommission(access.productId)"
                      title="Enregistrer la commission">
                      <svg v-if="updatingId !== access.productId" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" width="13" height="13">
                        <polyline points="20 6 9 17 4 12"/>
                      </svg>
                      <span v-else style="font-size:10px;">…</span>
                    </button>
                    <button class="btn-access-remove" type="button"
                      @click="doRemoveAccess(access.productId)" title="Révoquer l'accès">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" width="13" height="13">
                        <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                      </svg>
                    </button>
                  </div>
                </div>
              </div>

            </div>
          </div>

          <div v-else class="drawer-loading">
            <div class="loader-spin"></div><span>Chargement…</span>
          </div>
        </aside>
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
import { adminService, type Partner, type PartnerStatus, type ProductAccess, type Product } from '@/services/admin.service';
import { useExportExcel } from '@/composables/useExportExcel';

const STATUS_LABELS: Record<string, string> = {
  ACTIVE: 'Actif', INACTIVE: 'Inactif', SUSPENDED: 'Suspendu',
};

const statusLabel = (s: string) => STATUS_LABELS[s] ?? s;

// ── État ──────────────────────────────────────────────────────────────────────
const loading = ref(false);
const saving  = ref(false);
const partners  = ref<Partner[]>([]);
const meta      = ref<{ total: number; page: number; limit: number; totalPages: number } | null>(null);
const page      = ref(1);
const search    = ref('');
const filterStatus = ref('');
const showModal = ref(false);
const editing   = ref<Partner | null>(null);
const deleteTarget  = ref<Partner | null>(null);
const passwordTarget  = ref<Partner | null>(null);
const passwordSaving  = ref(false);
const passwordError   = ref('');
const passwordSuccess = ref('');
const passwordForm = ref({ password: '', confirm: '' });
const formError = ref('');
const showTempPassword = ref(false);

let searchTimeout: ReturnType<typeof setTimeout> | null = null;
const { exportData } = useExportExcel();

const form = ref({
  name: '', code: '', contactName: '', phone: '', email: '',
  city: '', address: '', description: '', commission: '',
  temporaryPassword: '',
  status: 'ACTIVE' as PartnerStatus,
});

// ── Computed ──────────────────────────────────────────────────────────────────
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
      type: 'DISTRIBUTOR',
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

const resetFilters = () => { search.value = ''; filterStatus.value = ''; load(1); };

// ── CRUD ──────────────────────────────────────────────────────────────────────
const openModal = (partner?: Partner) => {
  editing.value = partner ?? null;
  formError.value = '';
  showTempPassword.value = false;
  form.value = {
    name:              partner?.name        ?? '',
    code:              partner?.code        ?? '',
    contactName:       partner?.contactName ?? '',
    phone:             partner?.phone       ?? '',
    email:             partner?.email       ?? '',
    city:              partner?.city        ?? '',
    address:           partner?.address     ?? '',
    description:       partner?.description ?? '',
    commission:        partner?.commission  ?? '',
    temporaryPassword: '',
    status:            partner?.status      ?? 'ACTIVE',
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
        commission: form.value.commission ? parseFloat(form.value.commission) : undefined,
        status: form.value.status,
      });
    } else {
      await adminService.createPartner({
        type: 'DISTRIBUTOR',
        name: form.value.name,
        code: form.value.code,
        contactName:       form.value.contactName       || undefined,
        phone:             form.value.phone             || undefined,
        email:             form.value.email             || undefined,
        city:              form.value.city              || undefined,
        address:           form.value.address           || undefined,
        description:       form.value.description       || undefined,
        commission:        form.value.commission        ? parseFloat(form.value.commission) : undefined,
        temporaryPassword: form.value.temporaryPassword || undefined,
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

const openPasswordModal = (p: Partner) => {
  passwordTarget.value = p;
  passwordForm.value = { password: '', confirm: '' };
  passwordError.value = '';
  passwordSuccess.value = '';
};

const closePasswordModal = () => {
  passwordTarget.value = null;
  passwordError.value = '';
  passwordSuccess.value = '';
};

const doSetPassword = async () => {
  if (!passwordTarget.value) return;
  passwordError.value = '';
  passwordSuccess.value = '';
  if (passwordForm.value.password !== passwordForm.value.confirm) {
    passwordError.value = 'Les mots de passe ne correspondent pas.';
    return;
  }
  passwordSaving.value = true;
  try {
    await adminService.setPartnerPassword(passwordTarget.value.id, passwordForm.value.password);
    passwordSuccess.value = 'Mot de passe défini — accès distributeur activé.';
    passwordForm.value = { password: '', confirm: '' };
  } catch (err: any) {
    passwordError.value = err.response?.data?.message ?? err.message ?? 'Une erreur est survenue';
  } finally {
    passwordSaving.value = false;
  }
};

// ── Tiroir Détail ─────────────────────────────────────────────────────────────
const detailPartner   = ref<Partner | null>(null);
const detailTab       = ref<'info' | 'products'>('info');
const detailAccesses  = ref<ProductAccess[]>([]);
const allProducts     = ref<Product[]>([]);
const detailLoading   = ref(false);
const addProductId    = ref('');
const addCommission   = ref('');
const addingAccess    = ref(false);
const editCommissions = ref<Record<string, string>>({});
const updatingId      = ref<string | null>(null);

const openDetail = async (partner: Partner) => {
  detailPartner.value = partner;
  detailTab.value = 'info';
  detailLoading.value = true;
  addProductId.value = '';
  addCommission.value = '';
  editCommissions.value = {};
  try {
    const [accessRes, prodRes] = await Promise.all([
      adminService.listPartnerProductAccesses(partner.id),
      adminService.listProducts(),
    ]);
    detailAccesses.value = accessRes.data;
    allProducts.value    = prodRes.data;
    // Pré-remplir les champs commission éditable
    accessRes.data.forEach(a => {
      editCommissions.value[a.productId] = a.commissionRate ?? '';
    });
  } finally {
    detailLoading.value = false;
  }
};

const closeDetail = () => { detailPartner.value = null; };

const availableProducts = computed(() => {
  const assigned = new Set(detailAccesses.value.map(a => a.productId));
  return allProducts.value.filter(p => !assigned.has(p.id));
});

const doAddAccess = async () => {
  if (!detailPartner.value || !addProductId.value) return;
  addingAccess.value = true;
  try {
    const res = await adminService.addPartnerProductAccess(detailPartner.value.id, {
      productId:      addProductId.value,
      commissionRate: addCommission.value ? parseFloat(addCommission.value) : undefined,
    });
    detailAccesses.value = [...detailAccesses.value, res.data];
    editCommissions.value[res.data.productId] = res.data.commissionRate ?? '';
    addProductId.value  = '';
    addCommission.value = '';
  } catch (e: any) { alert(e.response?.data?.message ?? e.message); }
  finally { addingAccess.value = false; }
};

const doUpdateCommission = async (productId: string) => {
  if (!detailPartner.value) return;
  updatingId.value = productId;
  try {
    const val = editCommissions.value[productId];
    const res = await adminService.updatePartnerProductAccess(detailPartner.value.id, productId, {
      commissionRate: val !== '' ? parseFloat(val) : null,
    });
    const idx = detailAccesses.value.findIndex(a => a.productId === productId);
    if (idx !== -1) detailAccesses.value[idx] = res.data;
  } catch (e: any) { alert(e.response?.data?.message ?? e.message); }
  finally { updatingId.value = null; }
};

const doRemoveAccess = async (productId: string) => {
  if (!detailPartner.value || !confirm('Révoquer cet accès produit ?')) return;
  try {
    await adminService.removePartnerProductAccess(detailPartner.value.id, productId);
    detailAccesses.value = detailAccesses.value.filter(a => a.productId !== productId);
    delete editCommissions.value[productId];
  } catch (e: any) { alert(e.response?.data?.message ?? e.message); }
};

const fmtDate = (d: string) => new Date(d).toLocaleDateString('fr-FR');

// ── Export ────────────────────────────────────────────────────────────────────
const exportExcel = () => {
  exportData(
    partners.value.map(p => ({
      Code: p.code, Nom: p.name, Contact: p.contactName ?? '—',
      Téléphone: p.phone ?? '—', Email: p.email ?? '—', Ville: p.city ?? '—',
      Adresse: p.address ?? '—', Commission: p.commission ? `${p.commission}%` : '—',
      Statut: statusLabel(p.status),
      'Créé le': new Date(p.createdAt).toLocaleDateString('fr-FR'),
    })),
    'Distributeurs',
    'Distributeurs',
  );
};

onMounted(() => load(1));
</script>

<style scoped>
@import './partners-shared.css';

/* ── Bouton détail ────────────────────────────────────────────── */
.btn-action--detail { color: var(--color-primary); }
.btn-action--detail:hover { background: rgba(37,99,235,0.1); }

/* ── Tiroir ───────────────────────────────────────────────────── */
.drawer-overlay {
  position: fixed; inset: 0; z-index: 300;
  background: rgba(0,0,0,0.35);
}
.drawer {
  position: fixed; right: 0; top: 0; bottom: 0;
  width: min(520px, 100vw);
  background: var(--color-surface);
  border-left: 1px solid var(--color-border);
  box-shadow: -4px 0 24px rgba(0,0,0,0.12);
  display: flex; flex-direction: column; overflow: hidden;
}
.drawer-enter-active, .drawer-leave-active { transition: transform 280ms ease, opacity 280ms ease; }
.drawer-enter-from, .drawer-leave-to { transform: translateX(100%); opacity: 0; }

.drawer-header {
  display: flex; align-items: center; justify-content: space-between;
  padding: 20px 24px; border-bottom: 1px solid var(--color-border);
  background: var(--color-bg); flex-shrink: 0;
}
.drawer-header-info { display: flex; align-items: center; gap: 10px; }
.drawer-badge {
  font-size: var(--text-xs); font-weight: var(--font-bold); font-family: monospace;
  background: rgba(37,99,235,0.1); color: var(--color-primary);
  padding: 3px 8px; border-radius: var(--radius-sm); border: 1px solid rgba(37,99,235,0.2);
}
.drawer-title { font-size: var(--text-lg); font-weight: var(--font-bold); color: var(--color-text); margin: 0; }

.drawer-tabs {
  display: flex; border-bottom: 1px solid var(--color-border);
  padding: 0 24px; gap: 4px; flex-shrink: 0; background: var(--color-surface);
}
.drawer-tab {
  padding: 12px 16px; font-size: var(--text-sm); font-weight: var(--font-medium);
  color: var(--color-text-secondary); background: none; border: none;
  border-bottom: 2px solid transparent; cursor: pointer; display: flex;
  align-items: center; gap: 6px; font-family: inherit; margin-bottom: -1px;
  transition: color var(--transition-fast), border-color var(--transition-fast);
}
.drawer-tab--active { color: var(--color-primary); border-bottom-color: var(--color-primary); }
.tab-count {
  background: rgba(37,99,235,0.12); color: var(--color-primary);
  font-size: var(--text-xs); font-weight: var(--font-bold);
  padding: 1px 6px; border-radius: 999px;
}

.drawer-body { flex: 1; overflow-y: auto; padding: 24px; }
.drawer-loading {
  flex: 1; display: flex; align-items: center; justify-content: center;
  gap: var(--space-3); color: var(--color-text-secondary);
}
.drawer-section { display: flex; flex-direction: column; gap: 20px; }

/* Infos */
.info-grid { display: flex; flex-direction: column; gap: 0; }
.info-row {
  display: flex; justify-content: space-between; align-items: center;
  padding: 10px 0; border-bottom: 1px solid var(--color-border);
  font-size: var(--text-sm); color: var(--color-text);
  gap: 12px;
}
.info-row:last-child { border-bottom: none; }
.info-label { color: var(--color-text-secondary); font-weight: var(--font-medium); flex-shrink: 0; }
.info-desc { font-size: var(--text-sm); color: var(--color-text-secondary); line-height: 1.6; }

/* Produits */
.add-access-box {
  background: var(--color-bg); border: 1px dashed var(--color-border);
  border-radius: var(--radius-lg); padding: 16px; display: flex;
  flex-direction: column; gap: 10px;
}
.add-access-title { font-size: var(--text-sm); font-weight: var(--font-semibold); color: var(--color-text); margin: 0; }
.add-access-row { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }
.form-select-sm {
  flex: 1; min-width: 160px; padding: 7px 10px;
  border: 1px solid var(--color-border); border-radius: var(--radius-md);
  font-size: var(--text-sm); font-family: inherit; background: var(--color-surface);
  color: var(--color-text);
}
.form-input-sm {
  width: 90px; padding: 7px 10px;
  border: 1px solid var(--color-border); border-radius: var(--radius-md);
  font-size: var(--text-sm); font-family: inherit; background: var(--color-surface);
  color: var(--color-text);
}
.btn-access-add {
  display: inline-flex; align-items: center; gap: 5px; padding: 7px 14px;
  background: var(--color-primary); color: white;
  border: none; border-radius: var(--radius-md); font-size: var(--text-sm);
  font-weight: var(--font-semibold); cursor: pointer; font-family: inherit;
  white-space: nowrap;
}
.btn-access-add:hover { background: var(--color-primary-dark); }
.btn-access-add:disabled { opacity: 0.6; cursor: not-allowed; }

.no-more-products {
  font-size: var(--text-sm); color: #059669; font-weight: var(--font-medium);
  background: rgba(16,185,129,0.08); padding: 10px 14px; border-radius: var(--radius-md);
  margin: 0;
}

.empty-accesses {
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  gap: 8px; padding: 32px 0; color: var(--color-text-secondary); font-size: var(--text-sm);
}

.accesses-list { display: flex; flex-direction: column; gap: 8px; }
.access-item {
  display: flex; align-items: center; justify-content: space-between;
  padding: 12px 14px; background: var(--color-bg);
  border: 1px solid var(--color-border); border-radius: var(--radius-md); gap: 12px;
}
.access-info { display: flex; flex-direction: column; gap: 2px; flex: 1; min-width: 0; }
.access-product-name { font-size: var(--text-sm); font-weight: var(--font-semibold); color: var(--color-text); }
.access-category { font-size: var(--text-xs); color: var(--color-text-muted); text-transform: uppercase; letter-spacing: 0.04em; }
.access-commission { display: flex; align-items: center; gap: 6px; flex-shrink: 0; }
.commission-input { width: 80px !important; }
.btn-access-save {
  width: 28px; height: 28px; display: flex; align-items: center; justify-content: center;
  background: rgba(16,185,129,0.1); border: 1px solid rgba(16,185,129,0.3);
  border-radius: var(--radius-sm); cursor: pointer; color: #059669;
}
.btn-access-save:hover { background: rgba(16,185,129,0.2); }
.btn-access-save:disabled { opacity: 0.5; cursor: not-allowed; }
.btn-access-remove {
  width: 28px; height: 28px; display: flex; align-items: center; justify-content: center;
  background: rgba(239,68,68,0.08); border: 1px solid rgba(239,68,68,0.25);
  border-radius: var(--radius-sm); cursor: pointer; color: #DC2626;
}
.btn-access-remove:hover { background: rgba(239,68,68,0.18); }
</style>
