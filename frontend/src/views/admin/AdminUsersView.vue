<template>
  <div class="users-view">
    <div class="page-header">
      <div>
        <h1>Utilisateurs Admin</h1>
        <p class="subtitle">Gestion des comptes back-office et de leurs rôles.</p>
      </div>
      <button class="btn-primary" @click="openModal()">+ Nouvel utilisateur</button>
    </div>

    <div v-if="loading" class="loading-state">
      <div class="loader" />
      <p>Chargement…</p>
    </div>

    <div v-else class="table-card">
      <table v-if="users.length > 0" class="data-table">
        <thead>
          <tr>
            <th>Utilisateur</th>
            <th>Rôle</th>
            <th>Statut</th>
            <th>Dernière connexion</th>
            <th>Créé le</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="user in users" :key="user.id">
            <td>
              <p class="cell-name">{{ user.fullName }}</p>
              <p class="cell-sub">{{ user.email }}</p>
            </td>
            <td>
              <span class="role-badge" :class="`role--${user.role.toLowerCase()}`">
                {{ roleLabel(user.role) }}
              </span>
            </td>
            <td>
              <span class="status-pill" :class="user.isActive ? 'pill--active' : 'pill--inactive'">
                {{ user.isActive ? 'Actif' : 'Inactif' }}
              </span>
            </td>
            <td class="cell-date">
              {{ user.lastLoginAt ? formatDate(user.lastLoginAt) : '—' }}
            </td>
            <td class="cell-date">{{ formatDate(user.createdAt) }}</td>
            <td class="cell-actions">
              <button class="btn-ghost" @click="openModal(user)">Modifier</button>
              <button
                class="btn-ghost"
                :class="user.isActive ? 'btn-ghost--danger' : ''"
                @click="toggleActive(user)"
              >
                {{ user.isActive ? 'Désactiver' : 'Activer' }}
              </button>
            </td>
          </tr>
        </tbody>
      </table>
      <div v-else class="empty-state">
        <p>Aucun utilisateur admin.</p>
      </div>
    </div>

    <!-- Modal création / édition -->
    <div v-if="showModal" class="modal-overlay" @click.self="closeModal">
      <div class="modal">
        <h3>{{ editingUser ? 'Modifier l\'utilisateur' : 'Nouvel utilisateur admin' }}</h3>
        <form @submit.prevent="saveUser" class="modal-form">
          <div class="form-row">
            <label>Nom complet <span class="required">*</span></label>
            <input v-model="form.fullName" placeholder="Prénom Nom" required />
          </div>
          <div class="form-row" v-if="!editingUser">
            <label>Email <span class="required">*</span></label>
            <input v-model="form.email" type="email" placeholder="admin@simas.ci" required />
          </div>
          <div class="form-row">
            <label>{{ editingUser ? 'Nouveau mot de passe (laisser vide pour ne pas changer)' : 'Mot de passe *' }}</label>
            <input
              v-model="form.password"
              type="password"
              placeholder="••••••••"
              :required="!editingUser"
              minlength="8"
            />
          </div>
          <div class="form-row">
            <label>Rôle <span class="required">*</span></label>
            <select v-model="form.role" required>
              <option v-for="r in ROLES" :key="r.value" :value="r.value">{{ r.label }}</option>
            </select>
          </div>
          <div class="form-row" v-if="editingUser">
            <label class="checkbox-label">
              <input type="checkbox" v-model="form.isActive" />
              Compte actif
            </label>
          </div>
          <p v-if="formError" class="form-error">{{ formError }}</p>
          <div class="modal-actions">
            <button type="button" class="btn-ghost" @click="closeModal">Annuler</button>
            <button type="submit" class="btn-primary" :disabled="saving">
              {{ saving ? 'Enregistrement…' : (editingUser ? 'Modifier' : 'Créer') }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue';
import { adminService, type AdminUser, type AdminRole } from '@/services/admin.service';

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
  form.role = (user?.role ?? 'GESTIONNAIRE_COMMERCIAL') as AdminRole;
  form.isActive = user?.isActive ?? true;
  formError.value = '';
  showModal.value = true;
};

const closeModal = () => { showModal.value = false; };

const saveUser = async () => {
  formError.value = '';
  saving.value = true;
  try {
    if (editingUser.value) {
      const payload: Parameters<typeof adminService.updateAdminUser>[1] = {
        fullName: form.fullName,
        role: form.role,
        isActive: form.isActive,
      };
      if (form.password) payload.password = form.password;
      await adminService.updateAdminUser(editingUser.value.id, payload);
    } else {
      await adminService.createAdminUser({
        email: form.email,
        fullName: form.fullName,
        password: form.password,
        role: form.role,
      });
    }
    closeModal();
    await loadUsers();
  } catch (err: unknown) {
    const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
    formError.value = msg ?? 'Une erreur est survenue.';
  } finally {
    saving.value = false;
  }
};

const toggleActive = async (user: AdminUser) => {
  await adminService.updateAdminUser(user.id, { isActive: !user.isActive });
  await loadUsers();
};

const loadUsers = async () => {
  loading.value = true;
  try {
    const res = await adminService.listAdminUsers();
    users.value = res.data;
  } finally {
    loading.value = false;
  }
};

onMounted(loadUsers);
</script>

<style scoped>
.users-view { display: grid; gap: var(--space-6); }

.page-header { display: flex; align-items: flex-start; justify-content: space-between; gap: var(--space-4); }
h1 { margin: 0; font-size: clamp(1.5rem, 2vw, 2rem); color: var(--color-text); }
.subtitle { margin-top: var(--space-1); color: var(--color-text-secondary); font-size: var(--text-sm); }

.loading-state {
  display: flex; align-items: center; justify-content: center;
  gap: var(--space-3); padding: var(--space-12);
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

.table-card {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-2xl);
  overflow: hidden;
}

.data-table { width: 100%; border-collapse: collapse; font-size: var(--text-sm); }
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
.data-table td { padding: var(--space-3) var(--space-4); border-bottom: 1px solid var(--color-border); vertical-align: middle; }
.data-table tr:last-child td { border-bottom: none; }
.data-table tr:hover td { background: var(--color-bg); }

.cell-name { margin: 0; font-weight: var(--font-medium); color: var(--color-text); }
.cell-sub  { margin: 0; color: var(--color-text-secondary); font-size: var(--text-xs); }
.cell-date { color: var(--color-text-secondary); white-space: nowrap; }
.cell-actions { display: flex; gap: var(--space-2); }

.role-badge {
  display: inline-flex; padding: 3px 10px;
  border-radius: var(--radius-full);
  font-size: var(--text-xs); font-weight: var(--font-semibold);
  white-space: nowrap;
}
.role--super_admin             { background: #fef3c7; color: #92400e; }
.role--admin_compagnie         { background: #dbeafe; color: #1e40af; }
.role--gestionnaire_sinistres  { background: #fee2e2; color: #991b1b; }
.role--gestionnaire_commercial { background: #d1fae5; color: #065f46; }

.status-pill {
  display: inline-flex; padding: 3px 10px;
  border-radius: var(--radius-full);
  font-size: var(--text-xs); font-weight: var(--font-semibold);
}
.pill--active   { background: #d1fae5; color: #065f46; }
.pill--inactive { background: #f3f4f6; color: #6b7280; }

.btn-primary {
  padding: var(--space-2) var(--space-4);
  background: var(--color-primary); color: white; border: none;
  border-radius: var(--radius-md); font-size: var(--text-sm); font-weight: var(--font-semibold); cursor: pointer;
}
.btn-primary:hover:not(:disabled) { opacity: 0.9; }
.btn-primary:disabled { opacity: 0.5; cursor: not-allowed; }

.btn-ghost {
  padding: var(--space-1) var(--space-3);
  background: transparent; border: 1px solid var(--color-border); border-radius: var(--radius-md);
  font-size: var(--text-sm); color: var(--color-text); cursor: pointer;
}
.btn-ghost:hover { background: var(--color-bg); }
.btn-ghost--danger:hover { border-color: #ef4444; color: #ef4444; background: #fee2e2; }

.empty-state { padding: var(--space-12); text-align: center; color: var(--color-text-secondary); }

/* Modal */
.modal-overlay {
  position: fixed; inset: 0;
  background: rgba(0,0,0,0.5);
  display: flex; align-items: center; justify-content: center;
  z-index: 200; padding: var(--space-4);
}
.modal {
  background: var(--color-surface); border-radius: var(--radius-2xl);
  padding: var(--space-6); width: 100%; max-width: 460px;
  max-height: 90vh; overflow-y: auto;
  display: flex; flex-direction: column; gap: var(--space-4);
}
.modal h3 { margin: 0; font-size: var(--text-xl); color: var(--color-text); }
.modal-form { display: flex; flex-direction: column; gap: var(--space-4); }

.form-row { display: flex; flex-direction: column; gap: var(--space-1); }
.form-row label { font-size: var(--text-sm); font-weight: var(--font-semibold); color: var(--color-text); }
.form-row input, .form-row select {
  padding: var(--space-2) var(--space-3);
  border: 1px solid var(--color-border); border-radius: var(--radius-md);
  background: var(--color-bg); color: var(--color-text); font-size: var(--text-sm);
}
.required { color: #ef4444; }
.form-error { margin: 0; font-size: var(--text-sm); color: #ef4444; }
.checkbox-label { display: flex; align-items: center; gap: var(--space-2); font-size: var(--text-sm); cursor: pointer; font-weight: normal; }
.modal-actions { display: flex; justify-content: flex-end; gap: var(--space-2); }
</style>
