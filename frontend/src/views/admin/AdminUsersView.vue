<template>
  <div class="users-view">
    <!-- Header -->
    <div class="page-header">
      <div>
        <h1>Utilisateurs Admin</h1>
        <p class="subtitle">Gestion des utilisateurs administrateurs du back-office.</p>
      </div>
      <button class="btn-export" :disabled="users.length === 0" @click="exportUsers">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
          <line x1="12" y1="18" x2="12" y2="12" />
          <polyline points="9 15 12 18 15 15" />
        </svg>
        Exporter Excel
      </button>
    </div>

    <!-- Loading State -->
    <section v-if="loading" class="loading-container" aria-busy="true" aria-label="Chargement des utilisateurs">
      <SLoader />
    </section>

    <!-- Users Table -->
    <section v-else-if="users.length > 0" class="table-section" aria-labelledby="users-table-title">
      <h2 id="users-table-title" class="sr-only">Liste des utilisateurs administrateur</h2>
      <div class="table-container">
        <table class="data-table" role="grid" aria-label="Tableau des utilisateurs">
          <thead>
            <tr role="row">
              <th scope="col" role="columnheader">Utilisateur</th>
              <th scope="col" role="columnheader">Rôle</th>
              <th scope="col" role="columnheader">Statut</th>
              <th scope="col" role="columnheader">Dernière connexion</th>
              <th scope="col" role="columnheader">Créé le</th>
              <th scope="col" role="columnheader" class="col-actions">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="user in users" :key="user.id" role="row" :aria-label="`Utilisateur ${user.fullName}`">
              <td role="gridcell">
                <div class="cell-user">
                  <p class="cell-name">{{ user.fullName }}</p>
                  <p class="cell-email">{{ user.email }}</p>
                </div>
              </td>
              <td role="gridcell">
                <SBadge :variant="`role-${user.role.toLowerCase()}`" size="md">
                  {{ roleLabel(user.role) }}
                </SBadge>
              </td>
              <td role="gridcell">
                <SBadge :variant="user.isActive ? 'success' : 'outline'" size="md">
                  {{ user.isActive ? 'Actif' : 'Inactif' }}
                </SBadge>
              </td>
              <td role="gridcell" class="cell-date">
                <time :datetime="user.lastLoginAt || ''">
                  {{ user.lastLoginAt ? formatDate(user.lastLoginAt) : '—' }}
                </time>
              </td>
              <td role="gridcell" class="cell-date">
                <time :datetime="user.createdAt" :title="user.createdAt">
                  {{ formatDate(user.createdAt) }}
                </time>
              </td>
              <td role="gridcell" class="cell-actions">
                <div class="actions-group">
                  <SButton 
                    variant="ghost" 
                    size="sm"
                    @click="openModal(user)"
                    :aria-label="`Modifier les informations de ${user.fullName}`"
                  >
                    Modifier
                  </SButton>
                  <SButton 
                    :variant="user.isActive ? 'outline' : 'secondary'" 
                    size="sm"
                    @click="toggleActive(user)"
                    :aria-label="user.isActive ? `Désactiver ${user.fullName}` : `Activer ${user.fullName}`"
                  >
                    {{ user.isActive ? 'Désactiver' : 'Activer' }}
                  </SButton>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <!-- Empty State -->
    <section v-else class="empty-state">
      <div class="empty-content">
        <p class="empty-icon" aria-hidden="true">👥</p>
        <h2>Aucun utilisateur admin</h2>
        <p>Commencez par créer un premier utilisateur administrateur.</p>
        <SButton variant="primary" @click="openModal()">
          Créer le premier utilisateur
        </SButton>
      </div>
    </section>

    <!-- Modal: Créer / Modifier utilisateur -->
    <Transition name="modal">
      <div v-if="showModal" class="modal-overlay" @click.self="closeModal" role="dialog" aria-modal="true">
        <div class="modal" role="document" :aria-labelledby="editingUser ? 'modal-edit-title' : 'modal-create-title'">
          <header class="modal-header">
            <h3 :id="editingUser ? 'modal-edit-title' : 'modal-create-title'">
              {{ editingUser ? `Modifier ${editingUser.fullName}` : 'Nouvel utilisateur admin' }}
            </h3>
            <button 
              class="modal-close" 
              @click="closeModal"
              aria-label="Fermer la modale"
              type="button"
            >
              ✕
            </button>
          </header>

          <form @submit.prevent="saveUser" class="modal-form">
            <!-- Nom complet -->
            <SInput 
              v-model="form.fullName" 
              label="Nom complet" 
              placeholder="Prénom Nom"
              type="text"
              required
              @blur="$ => {}"
            />

            <!-- Email (création seulement) -->
            <SInput 
              v-if="!editingUser"
              v-model="form.email" 
              label="Email" 
              placeholder="admin@simas.ci"
              type="email"
              required
            />

            <!-- Mot de passe -->
            <SInput 
              v-model="form.password" 
              :label="editingUser ? 'Nouveau mot de passe (optionnel)' : 'Mot de passe'" 
              placeholder="••••••••"
              type="password"
              :required="!editingUser"
              minlength="8"
              :help-text="editingUser ? 'Laisser vide pour ne pas changer' : ''"
            />

            <!-- Rôle -->
            <div class="form-group">
              <label for="role-select" class="form-label">
                Rôle
                <span class="form-required" aria-hidden="true">*</span>
              </label>
              <select v-model="form.role" id="role-select" class="form-select" required>
                <option disabled value="">Sélectionner un rôle</option>
                <option v-for="r in ROLES" :key="r.value" :value="r.value">
                  {{ r.label }}
                </option>
              </select>
            </div>

            <!-- Statut actif (édition seulement) -->
            <div v-if="editingUser" class="form-group form-group--checkbox">
              <label class="form-checkbox-label">
                <input 
                  type="checkbox" 
                  v-model="form.isActive"
                  class="form-checkbox"
                />
                <span class="checkbox-text">Compte actif</span>
              </label>
            </div>

            <!-- Messages d'erreur -->
            <p v-if="formError" class="form-error" role="alert" aria-live="polite">
              {{ formError }}
            </p>

            <!-- Actions -->
            <div class="modal-actions">
              <SButton 
                variant="ghost" 
                @click="closeModal"
                type="button"
              >
                Annuler
              </SButton>
              <SButton 
                variant="primary" 
                type="submit"
                :loading="saving"
                :disabled="saving"
              >
                {{ saving ? 'Enregistrement…' : (editingUser ? 'Modifier' : 'Créer') }}
              </SButton>
            </div>
          </form>
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue';
import { adminService, type AdminUser, type AdminRole } from '@/services/admin.service';
import { useExportExcel } from '@/composables/useExportExcel';
import SButton from '@/components/ui/SButton.vue';
import SInput from '@/components/ui/SInput.vue';
import SBadge from '@/components/ui/SBadge.vue';
import SLoader from '@/components/ui/SLoader.vue';

const ROLES: { value: AdminRole; label: string }[] = [
  { value: 'SUPER_ADMIN', label: 'Super Administrateur' },
  { value: 'ADMIN_COMPAGNIE', label: 'Administrateur Compagnie' },
  { value: 'GESTIONNAIRE_SINISTRES', label: 'Gestionnaire Sinistres' },
  { value: 'GESTIONNAIRE_COMMERCIAL', label: 'Gestionnaire Commercial' },
];

const ROLE_LABELS: Record<string, string> = Object.fromEntries(ROLES.map((r) => [r.value, r.label]));

const loading = ref(false);
const saving = ref(false);
const users = ref<AdminUser[]>([]);
const showModal = ref(false);
const editingUser = ref<AdminUser | null>(null);
const formError = ref('');

const form = reactive({
  fullName: '',
  email: '',
  password: '',
  role: 'GESTIONNAIRE_COMMERCIAL' as AdminRole,
  isActive: true,
});

const roleLabel = (r: string) => ROLE_LABELS[r] ?? r;

const formatDate = (d: string) =>
  new Date(d).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });

const openModal = (user?: AdminUser) => {
  editingUser.value = user ?? null;
  form.fullName = user?.fullName ?? '';
  form.email = user?.email ?? '';
  form.password = '';
  form.role = user?.role ?? 'GESTIONNAIRE_COMMERCIAL';
  form.isActive = user?.isActive ?? true;
  formError.value = '';
  showModal.value = true;
};

const closeModal = () => {
  showModal.value = false;
  editingUser.value = null;
  formError.value = '';
};

const saveUser = async () => {
  formError.value = '';
  saving.value = true;

  try {
    if (editingUser.value) {
      await adminService.updateUser(editingUser.value.id, {
        fullName: form.fullName,
        password: form.password || undefined,
        role: form.role,
        isActive: form.isActive,
      });
    } else {
      await adminService.createUser({
        fullName: form.fullName,
        email: form.email,
        password: form.password,
        role: form.role,
      });
    }
    await loadUsers();
    closeModal();
  } catch (err: any) {
    formError.value = err.message || 'Une erreur s\'est produite';
  } finally {
    saving.value = false;
  }
};

const toggleActive = async (user: AdminUser) => {
  try {
    await adminService.updateUser(user.id, { isActive: !user.isActive });
    await loadUsers();
  } catch (err: any) {
    formError.value = err.message || 'Impossible de modifier le statut';
  }
};

const { exportData } = useExportExcel();

const exportUsers = () => {
  const rows = users.value.map((u) => ({
    'Nom complet': u.fullName,
    'Email': u.email,
    'Rôle': roleLabel(u.role),
    'Statut': u.isActive ? 'Actif' : 'Inactif',
    'Dernière connexion': u.lastLoginAt ? formatDate(u.lastLoginAt) : '—',
    'Créé le': formatDate(u.createdAt),
  }));
  exportData(rows, `utilisateurs_admin_${new Date().toISOString().split('T')[0]}`, 'Utilisateurs Admin');
};

const loadUsers = async () => {
  loading.value = true;
  try {
    const res = await adminService.listUsers();
    users.value = res.data;
  } catch (err: any) {
    formError.value = err.message || 'Impossible de charger les utilisateurs';
  } finally {
    loading.value = false;
  }
};

onMounted(loadUsers);
</script>

<style scoped>
/* ═════════════════════════════════════════════════════════════════════════════ */
/* PAGE HEADER */
/* ═════════════════════════════════════════════════════════════════════════════ */

.page-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: var(--space-6); }
.page-header h1 { font-size: var(--text-2xl); font-weight: var(--font-bold); color: var(--color-primary); margin: 0; }
.subtitle { margin: var(--space-1) 0 0; color: var(--color-text-secondary); font-size: var(--text-sm); }

.btn-export {
  display: flex; align-items: center; gap: var(--space-2);
  padding: var(--space-2) var(--space-4);
  background: var(--color-primary); color: white;
  border: none; border-radius: var(--radius-md);
  font-size: var(--text-sm); font-weight: var(--font-medium);
  cursor: pointer; transition: all var(--transition-fast);
  white-space: nowrap;
}
.btn-export:hover:not(:disabled) { background: var(--color-primary-dark); transform: translateY(-1px); box-shadow: 0 4px 12px rgba(37, 99, 235, 0.3); }
.btn-export:disabled { opacity: 0.5; cursor: not-allowed; }
.btn-export svg { width: 16px; height: 16px; }

/* ═════════════════════════════════════════════════════════════════════════════ */
/* BUTTON STYLING */
/* ═════════════════════════════════════════════════════════════════════════════ */

:deep(.btn--primary) {
  background: #004B9C;
  border-color: #004B9C;
  color: white;
}

:deep(.btn--primary:hover:not(.btn--disabled)) {
  background: #003580;
  border-color: #003580;
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(0, 75, 156, 0.25);
}

:deep(.btn--primary:focus) {
  outline: 2px solid #004B9C;
  outline-offset: 2px;
}

:deep(.btn--ghost) {
  background: transparent;
  color: #004B9C;
  border-color: transparent;
}

:deep(.btn--ghost:hover:not(.btn--disabled)) {
  background: rgba(0, 75, 156, 0.1);
  color: #003580;
}

:deep(.btn--outline) {
  background: transparent;
  color: #004B9C;
  border-color: #004B9C;
}

:deep(.btn--outline:hover:not(.btn--disabled)) {
  background: rgba(0, 75, 156, 0.05);
  color: #003580;
  border-color: #003580;
}

/* ═════════════════════════════════════════════════════════════════════════════ */
/* LAYOUT & TYPOGRAPHY */
/* ═════════════════════════════════════════════════════════════════════════════ */

.users-view {
  display: grid;
  gap: var(--space-8);
  animation: fadeIn var(--transition-normal) ease;
}

.page-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-6);
  background: linear-gradient(135deg, var(--color-surface) 0%, rgba(81, 174, 226, 0.05) 100%);
  padding: var(--space-8);
  border: 1px solid var(--color-border);
  border-bottom: 2px solid var(--color-primary);
  border-radius: var(--radius-2xl);
  box-shadow: var(--shadow-sm);
}

.header-content {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.page-header h1 {
  margin: 0;
  padding: 0;
  font-size: clamp(2rem, 2.5vw, 2.75rem);
  font-weight: var(--font-bold);
  color: var(--color-primary);
  line-height: var(--leading-snug);
  letter-spacing: -0.01em;
}

.header-subtitle {
  margin: 0;
  padding: 0;
  font-size: var(--text-base);
  color: var(--color-text-secondary);
  line-height: var(--leading-relaxed);
}

/* ═════════════════════════════════════════════════════════════════════════════ */
/* LOADING STATE */
/* ═════════════════════════════════════════════════════════════════════════════ */

.loading-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 320px;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-2xl);
}

/* ═════════════════════════════════════════════════════════════════════════════ */
/* TABLE SECTION */
/* ═════════════════════════════════════════════════════════════════════════════ */

.table-section {
  display: grid;
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

.table-container {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-2xl);
  overflow-x: auto;
  box-shadow: var(--shadow-sm);
}

.data-table {
  width: 100%;
  border-collapse: collapse;
  font-size: var(--text-sm);
}

.data-table thead {
  background: var(--color-bg);
  border-bottom: 2px solid var(--color-border);
}

.data-table th {
  padding: var(--space-4) var(--space-5);
  text-align: left;
  font-weight: var(--font-bold);
  color: var(--color-text);
  font-size: var(--text-xs);
  text-transform: uppercase;
  letter-spacing: 0.05em;
  line-height: var(--leading-tight);
}

.data-table td {
  padding: var(--space-4) var(--space-5);
  border-bottom: 1px solid var(--color-border);
  vertical-align: middle;
}

.data-table tr:last-child td {
  border-bottom: none;
}

.data-table tbody tr {
  transition: background-color var(--transition-fast);
}

.data-table tbody tr:hover td {
  background: var(--color-bg);
}

.data-table tbody tr:focus-within td {
  background: rgba(81, 174, 226, 0.05);
}

/* ═════════════════════════════════════════════════════════════════════════════ */
/* CELL CONTENT */
/* ═════════════════════════════════════════════════════════════════════════════ */

.cell-user {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}

.cell-name {
  margin: 0;
  padding: 0;
  font-weight: var(--font-semibold);
  color: var(--color-text);
  line-height: var(--leading-snug);
}

.cell-email {
  margin: 0;
  padding: 0;
  color: var(--color-text-secondary);
  font-size: var(--text-xs);
  line-height: var(--leading-tight);
}

.cell-date {
  color: var(--color-text-secondary);
  white-space: nowrap;
  font-size: var(--text-sm);
  line-height: var(--leading-normal);
}

.cell-actions {
  text-align: center;
}

.actions-group {
  display: flex;
  gap: var(--space-2);
  justify-content: center;
  flex-wrap: wrap;
}

/* ═════════════════════════════════════════════════════════════════════════════ */
/* EMPTY STATE */
/* ═════════════════════════════════════════════════════════════════════════════ */

.empty-state {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 320px;
  padding: var(--space-8);
  background: var(--color-surface);
  border: 2px dashed var(--color-border);
  border-radius: var(--radius-2xl);
}

.empty-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-4);
  text-align: center;
}

.empty-icon {
  font-size: clamp(3rem, 5vw, 4rem);
  margin: 0;
  padding: 0;
  line-height: var(--leading-tight);
  animation: bounce 2s ease-in-out infinite;
}

.empty-content h2 {
  margin: 0;
  padding: 0;
  font-size: var(--text-2xl);
  font-weight: var(--font-bold);
  color: var(--color-text);
}

.empty-content p {
  margin: 0;
  padding: 0;
  color: var(--color-text-secondary);
  max-width: 32rem;
}

/* ═════════════════════════════════════════════════════════════════════════════ */
/* MODAL */
/* ═════════════════════════════════════════════════════════════════════════════ */

.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 200;
  padding: var(--space-4);
  backdrop-filter: blur(1px);
  animation: fadeIn var(--transition-normal) ease;
}

.modal {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-2xl);
  width: 100%;
  max-width: 480px;
  max-height: 90vh;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  box-shadow: var(--shadow-xl);
  animation: slideUp var(--transition-normal) ease;
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
  padding: var(--space-6) var(--space-6) var(--space-4);
  border-bottom: 1px solid var(--color-border);
  background: linear-gradient(135deg, transparent 0%, rgba(81, 174, 226, 0.05) 100%);
}

.modal-title {
  margin: 0;
  padding: 0;
  font-size: var(--text-xl);
  font-weight: var(--font-bold);
  color: var(--color-text);
  line-height: var(--leading-snug);
}

.modal-close {
  background: transparent;
  border: none;
  font-size: var(--text-lg);
  color: var(--color-text-secondary);
  cursor: pointer;
  padding: var(--space-2);
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: var(--radius-md);
  transition: all var(--transition-fast);
  min-width: 32px;
  min-height: 32px;
}

.modal-close:hover {
  background: var(--color-bg);
  color: var(--color-text);
}

.modal-close:focus {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}

.modal-form {
  display: flex;
  flex-direction: column;
  gap: var(--space-5);
  padding: var(--space-6);
}

/* ═════════════════════════════════════════════════════════════════════════════ */
/* FORM GROUPS */
/* ═════════════════════════════════════════════════════════════════════════════ */

.form-group {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.form-label {
  font-size: var(--text-sm);
  font-weight: var(--font-semibold);
  color: var(--color-text);
  line-height: var(--leading-snug);
}

.form-required {
  color: var(--color-error);
  margin-left: var(--space-1);
}

.form-select {
  padding: var(--space-3) var(--space-4);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  background: var(--color-surface);
  color: var(--color-text);
  font-size: var(--text-sm);
  font-family: var(--font-sans);
  cursor: pointer;
  transition: all var(--transition-fast);
  min-height: 44px;
}

.form-select:hover {
  border-color: var(--color-primary);
}

.form-select:focus {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
  border-color: var(--color-primary);
}

/* ═════════════════════════════════════════════════════════════════════════════ */
/* CHECKBOX */
/* ═════════════════════════════════════════════════════════════════════════════ */

.form-group--checkbox {
  gap: var(--space-3);
}

.form-checkbox-label {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  font-size: var(--text-sm);
  color: var(--color-text);
  cursor: pointer;
  font-weight: normal;
  line-height: var(--leading-normal);
}

.form-checkbox {
  width: 20px;
  height: 20px;
  cursor: pointer;
  accent-color: var(--color-primary);
}

.checkbox-text {
  user-select: none;
}

/* ═════════════════════════════════════════════════════════════════════════════ */
/* FORM ACTIONS */
/* ═════════════════════════════════════════════════════════════════════════════ */

.form-error {
  margin: 0;
  padding: var(--space-2) var(--space-3);
  background: var(--color-error-bg);
  color: var(--color-error);
  border: 1px solid var(--color-error);
  border-radius: var(--radius-lg);
  font-size: var(--text-sm);
  line-height: var(--leading-normal);
  animation: slideUp 300ms ease;
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: var(--space-3);
  margin-top: var(--space-2);
}

/* ═════════════════════════════════════════════════════════════════════════════ */
/* ANIMATIONS */
/* ═════════════════════════════════════════════════════════════════════════════ */

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(8px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(32px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes bounce {
  0%, 100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-8px);
  }
}

.modal-enter-active,
.modal-leave-active {
  transition: opacity var(--transition-normal), transform var(--transition-normal);
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
  transform: scale(0.95);
}

/* ═════════════════════════════════════════════════════════════════════════════ */
/* RESPONSIVE DESIGN */
/* ═════════════════════════════════════════════════════════════════════════════ */

@media (max-width: 768px) {
  .users-view {
    gap: var(--space-6);
  }

  .page-header {
    flex-direction: column;
    align-items: stretch;
    padding: var(--space-6);
  }

  .page-header h1 {
    font-size: 1.875rem;
  }

  .header-subtitle {
    font-size: var(--text-sm);
  }

  .table-container {
    font-size: var(--text-xs);
  }

  .data-table th,
  .data-table td {
    padding: var(--space-2) var(--space-3);
  }

  .actions-group {
    flex-direction: column;
  }

  .modal {
    max-width: 100%;
    max-height: 100vh;
  }

  .modal-form {
    gap: var(--space-4);
    padding: var(--space-4);
  }
}

/* ═════════════════════════════════════════════════════════════════════════════ */
/* ACCESSIBILITY */
/* ═════════════════════════════════════════════════════════════════════════════ */

@media (prefers-reduced-motion: reduce) {
  * {
    animation: none !important;
    transition: none !important;
  }
}

@media (prefers-color-scheme: dark) {
  .modal-overlay {
    background: rgba(0, 0, 0, 0.7);
  }
}
</style>
