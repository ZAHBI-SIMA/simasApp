<template>
  <div class="formulas-view">
    <!-- En-tête -->
    <div class="page-header">
      <div>
        <h1>Gestion des formules</h1>
        <p class="subtitle">
          Toutes les formules de tous les produits — modification rapide grille tarifaire et garanties.
        </p>
      </div>
      <div class="header-actions">
        <select v-model="productFilter" class="filter-select">
          <option value="">Tous les produits</option>
          <option v-for="p in products" :key="p.id" :value="p.id">{{ p.name }}</option>
        </select>
      </div>
    </div>

    <div v-if="loading" class="loading-state">
      <div class="loader" />
      <p>Chargement…</p>
    </div>

    <div v-else-if="filteredFormulas.length === 0" class="empty-state">
      Aucune formule pour ce filtre.
    </div>

    <table v-else class="formulas-table">
      <thead>
        <tr>
          <th>Formule</th>
          <th>Produit</th>
          <th>Tarif min</th>
          <th>Tarif max</th>
          <th>Souscriptions</th>
          <th>Version</th>
          <th>Statut</th>
          <th class="col-actions">Actions</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="row in filteredFormulas" :key="row.id" :class="{ 'row--inactive': !row.isActive }">
          <td>
            <div class="formula-cell">
              <span class="formula-name">{{ row.name }}</span>
              <span v-if="row.isPrivate" class="private-tag">Privée</span>
            </div>
            <p v-if="row.description" class="formula-desc">{{ row.description }}</p>
          </td>
          <td>
            <div class="product-cell">
              <span class="product-dot" :style="{ background: row.product.accentColor }" />
              <span>{{ row.product.name }}</span>
            </div>
          </td>
          <td>{{ formatFCFA(row.minPrice) }}</td>
          <td>{{ formatFCFA(row.maxPrice) }}</td>
          <td>{{ row._count.subscriptions }}</td>
          <td>v{{ row.version }}</td>
          <td>
            <span class="status-pill" :class="row.isActive ? 'pill--active' : 'pill--inactive'">
              {{ row.isActive ? 'Active' : 'Inactive' }}
            </span>
          </td>
          <td class="col-actions">
            <button class="btn-ghost btn-xs" @click="openEdit(row)">Modifier</button>
            <button class="btn-ghost btn-xs" @click="toggle(row)">
              {{ row.isActive ? 'Désactiver' : 'Activer' }}
            </button>
          </td>
        </tr>
      </tbody>
    </table>

    <!-- Modal édition -->
    <div v-if="showModal" class="modal-overlay" @click.self="closeModal">
      <div class="modal modal--wide">
        <h3>Modifier la formule « {{ form.name }} »</h3>
        <p v-if="editing" class="modal-subtitle">
          Produit : {{ editing.product.name }} · v{{ editing.version }} (sera incrémentée).
        </p>
        <form class="modal-form" @submit.prevent="save">
          <div class="form-row">
            <label>Nom <span class="required">*</span></label>
            <input v-model="form.name" required />
          </div>
          <div class="form-row">
            <label>Description</label>
            <textarea v-model="form.description" rows="2" />
          </div>
          <div class="form-row">
            <label>Grille tarifaire (JSON) <span class="required">*</span></label>
            <textarea v-model="form.pricingGridRaw" rows="4" required />
            <p class="form-hint">Format : &#123;"1": 10000, "2": 12000, "3": 14000, "4": 17000&#125;</p>
          </div>
          <div class="form-row">
            <label>Garanties (JSON) <span class="required">*</span></label>
            <textarea v-model="form.guaranteesRaw" rows="6" required />
          </div>
          <div class="form-checks">
            <label class="checkbox-label">
              <input type="checkbox" v-model="form.isPrivate" /> Formule privée
            </label>
            <label class="checkbox-label">
              <input type="checkbox" v-model="form.isActive" /> Active
            </label>
          </div>
          <p v-if="formError" class="form-error">{{ formError }}</p>
          <div class="modal-actions">
            <button type="button" class="btn-ghost" @click="closeModal">Annuler</button>
            <button type="submit" class="btn-primary" :disabled="saving">
              {{ saving ? 'Enregistrement…' : 'Enregistrer' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue';
import { adminService, type Formula } from '@/services/admin.service';

interface FormulaRow extends Formula {
  minPrice: number;
  maxPrice: number;
}

const loading = ref(false);
const saving = ref(false);
const formulas = ref<FormulaRow[]>([]);
const productFilter = ref('');
const products = ref<{ id: string; name: string }[]>([]);

const showModal = ref(false);
const editing = ref<FormulaRow | null>(null);
const formError = ref('');
const form = reactive({
  name: '',
  description: '',
  pricingGridRaw: '',
  guaranteesRaw: '',
  isActive: true,
  isPrivate: false,
});

function priceRange(grid: unknown): { min: number; max: number } {
  if (!grid || typeof grid !== 'object') return { min: 0, max: 0 };
  const values = Object.values(grid as Record<string, unknown>)
    .map((v) => Number(v))
    .filter((v) => Number.isFinite(v) && v > 0);
  if (values.length === 0) return { min: 0, max: 0 };
  return { min: Math.min(...values), max: Math.max(...values) };
}

function formatFCFA(amount: number): string {
  if (!amount) return '—';
  return amount.toLocaleString('fr-FR') + ' FCFA';
}

async function load() {
  loading.value = true;
  try {
    const res = await adminService.listFormulas();
    formulas.value = res.data.map((f) => {
      const { min, max } = priceRange(f.pricingGrid);
      return { ...f, minPrice: min, maxPrice: max };
    });

    // Liste de produits unique pour le filtre
    const seen = new Map<string, string>();
    for (const f of res.data) {
      seen.set(f.product.id, f.product.name);
    }
    products.value = Array.from(seen.entries()).map(([id, name]) => ({ id, name }));
  } finally {
    loading.value = false;
  }
}

const filteredFormulas = computed(() => {
  if (!productFilter.value) return formulas.value;
  return formulas.value.filter((f) => f.product.id === productFilter.value);
});

function openEdit(row: FormulaRow) {
  editing.value = row;
  form.name = row.name;
  form.description = row.description ?? '';
  form.pricingGridRaw = JSON.stringify(row.pricingGrid, null, 2);
  form.guaranteesRaw = JSON.stringify(row.guarantees, null, 2);
  form.isActive = row.isActive;
  form.isPrivate = row.isPrivate;
  formError.value = '';
  showModal.value = true;
}

function closeModal() {
  showModal.value = false;
  editing.value = null;
}

async function save() {
  if (!editing.value) return;
  formError.value = '';

  let pricingGrid: unknown;
  let guarantees: unknown;
  try { pricingGrid = JSON.parse(form.pricingGridRaw); } catch {
    formError.value = 'Grille tarifaire : JSON invalide.';
    return;
  }
  try { guarantees = JSON.parse(form.guaranteesRaw); } catch {
    formError.value = 'Garanties : JSON invalide.';
    return;
  }
  if (!form.name.trim()) {
    formError.value = 'Le nom est obligatoire.';
    return;
  }

  saving.value = true;
  try {
    await adminService.updateFormula(editing.value.id, {
      name: form.name,
      description: form.description,
      guarantees,
      pricingGrid,
      isActive: form.isActive,
      isPrivate: form.isPrivate,
    });
    closeModal();
    await load();
  } catch (e: any) {
    formError.value = e.message || 'Échec de la sauvegarde.';
  } finally {
    saving.value = false;
  }
}

async function toggle(row: FormulaRow) {
  const action = row.isActive ? 'désactiver' : 'activer';
  if (!confirm(`Voulez-vous ${action} la formule « ${row.name} » ?`)) return;
  await adminService.toggleFormula(row.id);
  await load();
}

onMounted(load);
</script>

<style scoped>
.formulas-view { display: grid; gap: var(--space-6); }

.page-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-4);
}
.page-header h1 { margin: 0; font-size: var(--text-2xl); }
.subtitle { margin: 4px 0 0; color: var(--color-text-secondary); font-size: var(--text-sm); }

.header-actions { display: flex; gap: var(--space-3); }
.filter-select {
  padding: 8px 12px;
  border: 1px solid var(--color-border);
  border-radius: 8px;
  background: white;
  font-size: var(--text-sm);
  cursor: pointer;
}

.loading-state, .empty-state {
  text-align: center;
  padding: var(--space-12) var(--space-4);
  color: var(--color-text-secondary);
}
.loader {
  width: 40px; height: 40px;
  border: 3px solid var(--color-border);
  border-top-color: var(--color-primary);
  border-radius: 50%;
  margin: 0 auto var(--space-3);
  animation: spin 1s linear infinite;
}
@keyframes spin { to { transform: rotate(360deg); } }

.formulas-table {
  width: 100%;
  border-collapse: collapse;
  background: white;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 1px 3px rgba(0,0,0,0.06);
}
.formulas-table th, .formulas-table td {
  padding: 14px 16px;
  text-align: left;
  border-bottom: 1px solid var(--color-border);
  font-size: var(--text-sm);
  vertical-align: top;
}
.formulas-table th {
  background: var(--color-bg-subtle, #F8FAFC);
  font-weight: 600;
  color: var(--color-text-secondary);
  font-size: var(--text-xs);
  text-transform: uppercase;
  letter-spacing: 0.5px;
}
.formulas-table tr:last-child td { border-bottom: none; }
.row--inactive { opacity: 0.55; }

.formula-cell { display: flex; align-items: center; gap: 8px; }
.formula-name { font-weight: 600; color: var(--color-text); }
.formula-desc {
  margin: 4px 0 0;
  font-size: var(--text-xs);
  color: var(--color-text-secondary);
  max-width: 320px;
}

.product-cell { display: flex; align-items: center; gap: 8px; }
.product-dot {
  width: 10px; height: 10px;
  border-radius: 50%;
  flex-shrink: 0;
}

.private-tag {
  background: rgba(245, 158, 11, 0.1);
  color: #B45309;
  font-size: 10px;
  font-weight: 700;
  padding: 2px 6px;
  border-radius: 4px;
  text-transform: uppercase;
}

.status-pill {
  display: inline-block;
  font-size: 11px;
  font-weight: 700;
  padding: 4px 10px;
  border-radius: 99px;
  text-transform: uppercase;
}
.pill--active { background: rgba(16, 185, 129, 0.1); color: #047857; }
.pill--inactive { background: rgba(148, 163, 184, 0.15); color: #475569; }

.col-actions { white-space: nowrap; }
.btn-ghost {
  background: transparent;
  border: 1px solid var(--color-border);
  color: var(--color-text);
  padding: 6px 12px;
  border-radius: 6px;
  cursor: pointer;
  font-size: var(--text-sm);
  transition: background 0.15s;
}
.btn-ghost:hover { background: var(--color-bg-subtle, #F1F5F9); }
.btn-xs { padding: 4px 10px; font-size: var(--text-xs); margin-right: 4px; }

/* Modal */
.modal-overlay {
  position: fixed; inset: 0;
  background: rgba(15, 23, 42, 0.5);
  display: flex; align-items: center; justify-content: center;
  z-index: 1000;
  padding: var(--space-4);
}
.modal {
  background: white;
  border-radius: 16px;
  padding: var(--space-6);
  width: 100%;
  max-width: 520px;
  max-height: 90vh;
  overflow-y: auto;
  display: grid;
  gap: var(--space-4);
}
.modal--wide { max-width: 720px; }
.modal h3 { margin: 0; font-size: var(--text-xl); color: var(--color-text); }
.modal-subtitle { margin: -8px 0 0; font-size: var(--text-sm); color: var(--color-text-secondary); }

.modal-form { display: grid; gap: var(--space-4); }
.form-row { display: grid; gap: 6px; }
.form-row label {
  font-size: var(--text-sm);
  font-weight: 600;
  color: var(--color-text);
}
.required { color: #DC2626; }
.form-row input, .form-row textarea {
  padding: 10px 12px;
  border: 1px solid var(--color-border);
  border-radius: 8px;
  font-size: var(--text-sm);
  font-family: inherit;
}
.form-row textarea {
  font-family: 'JetBrains Mono', 'Fira Code', monospace;
  font-size: 12px;
  resize: vertical;
}
.form-hint {
  margin: 0;
  font-size: var(--text-xs);
  color: var(--color-text-secondary);
}

.form-checks { display: flex; gap: var(--space-4); flex-wrap: wrap; }
.checkbox-label {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: var(--text-sm);
  cursor: pointer;
}

.form-error {
  margin: 0;
  padding: 10px 12px;
  background: rgba(239, 68, 68, 0.08);
  color: #B91C1C;
  border-radius: 8px;
  font-size: var(--text-sm);
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: var(--space-3);
  padding-top: var(--space-2);
  border-top: 1px solid var(--color-border);
}
.btn-primary {
  background: var(--color-primary);
  color: white;
  border: none;
  padding: 10px 20px;
  border-radius: 8px;
  font-weight: 600;
  font-size: var(--text-sm);
  cursor: pointer;
  transition: opacity 0.15s;
}
.btn-primary:disabled { opacity: 0.6; cursor: not-allowed; }
.btn-primary:hover:not(:disabled) { opacity: 0.92; }
</style>
