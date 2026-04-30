<template>
  <div class="products-view">
    <!-- En-tête -->
    <div class="page-header">
      <div>
        <h1>Produits & Formules</h1>
        <p class="subtitle">Gérez les produits d'assurance et leurs formules.</p>
      </div>
      <div class="header-actions">
        <button class="btn-export" :disabled="products.length === 0" @click="exportProducts">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <polyline points="14 2 14 8 20 8" />
            <line x1="12" y1="18" x2="12" y2="12" />
            <polyline points="9 15 12 18 15 15" />
          </svg>
          Exporter Excel
        </button>
        <button class="btn-primary" @click="openProductModal()">+ Nouveau produit</button>
      </div>
    </div>

    <div v-if="loading" class="loading-state">
      <div class="loader" />
      <p>Chargement…</p>
    </div>

    <!-- Liste des produits -->
    <div v-else class="products-list">
      <div v-for="product in products" :key="product.id" class="product-card">
        <!-- Header produit -->
        <div class="product-header">
          <div class="product-info">
            <div class="product-color-dot" :style="{ background: product.accentColor }" />
            <div>
              <h2>{{ product.name }}</h2>
              <p class="product-slug">{{ product.slug }}</p>
            </div>
          </div>
          <div class="product-actions">
            <span class="status-pill" :class="product.isActive ? 'pill--active' : 'pill--inactive'">
              {{ product.isActive ? 'Actif' : 'Inactif' }}
            </span>
            <span class="count-badge">{{ product._count.subscriptions }} souscription(s)</span>
            <button class="btn-ghost" @click="openProductModal(product)">Modifier</button>
            <button
              class="btn-toggle"
              :class="product.isActive ? 'btn-toggle--off' : 'btn-toggle--on'"
              :disabled="togglingProductId === product.id"
              @click="toggleProduct(product)"
            >
              <span v-if="togglingProductId === product.id" class="btn-spinner" />
              <template v-else>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <circle cx="12" cy="12" r="10" />
                  <line v-if="product.isActive" x1="18" y1="6" x2="6" y2="18" />
                  <line v-if="product.isActive" x1="6" y1="6" x2="18" y2="18" />
                  <polyline v-else points="20 6 9 17 4 12" />
                </svg>
                {{ product.isActive ? 'Désactiver' : 'Activer' }}
              </template>
            </button>
          </div>
        </div>

        <p class="product-desc">{{ product.description }}</p>

        <!-- Formules du produit -->
        <div class="formulas-section">
          <div class="formulas-header">
            <p class="formulas-title">Formules ({{ product.formulas.length }})</p>
            <button class="btn-sm" @click="openFormulaModal(product.id)">+ Ajouter</button>
          </div>

          <div v-if="product.formulas.length === 0" class="no-formulas">
            Aucune formule. Cliquez sur "+ Ajouter" pour en créer une.
          </div>

          <div v-else class="formulas-list">
            <div
              v-for="formula in product.formulas"
              :key="formula.id"
              class="formula-row"
              :class="{ 'formula-row--inactive': !formula.isActive }"
            >
              <div class="formula-info">
                <span class="formula-name">{{ formula.name }}</span>
                <span v-if="formula.isPrivate" class="private-tag">Privée</span>
                <span class="version-tag">v{{ formula.version }}</span>
              </div>
              <div class="formula-actions">
                <span class="status-pill" :class="formula.isActive ? 'pill--active' : 'pill--inactive'">
                  {{ formula.isActive ? 'Active' : 'Inactive' }}
                </span>
                <button class="btn-ghost btn-xs" @click="openFormulaModal(product.id, formula)">
                  Modifier
                </button>
                <button class="btn-ghost btn-xs" @click="toggleFormula(formula.id, product.id)">
                  {{ formula.isActive ? 'Désactiver' : 'Activer' }}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal Produit -->
    <div v-if="showProductModal" class="modal-overlay" @click.self="closeProductModal">
      <div class="modal">
        <h3>{{ editingProduct ? 'Modifier le produit' : 'Nouveau produit' }}</h3>
        <form @submit.prevent="saveProduct" class="modal-form">
          <div class="form-row" v-if="!editingProduct">
            <label>Slug <span class="required">*</span></label>
            <input v-model="productForm.slug" placeholder="individuel-accident" required />
            <p class="form-hint">Identifiant unique URL (minuscules, tirets)</p>
          </div>
          <div class="form-row">
            <label>Nom <span class="required">*</span></label>
            <input v-model="productForm.name" placeholder="Individuel Accident" required />
          </div>
          <div class="form-row">
            <label>Description <span class="required">*</span></label>
            <textarea v-model="productForm.description" rows="3" required />
          </div>
          <div class="form-row">
            <label>Couleur accent <span class="required">*</span></label>
            <div class="color-row">
              <input v-model="productForm.accentColor" placeholder="#F97316" required />
              <input type="color" v-model="productForm.accentColor" class="color-picker" />
            </div>
          </div>
          <div class="form-row">
            <label>Image bannière <span class="form-optional">(optionnel)</span></label>

            <!-- Aperçu + bouton supprimer -->
            <div v-if="productForm.bannerImage" class="banner-preview">
              <img :src="productForm.bannerImage" alt="Aperçu bannière" class="banner-preview-img" />
              <button type="button" class="banner-remove" @click="productForm.bannerImage = ''" title="Supprimer l'image">✕</button>
            </div>

            <!-- Zone d'upload -->
            <label class="upload-zone" :class="{ 'upload-zone--uploading': uploadingBanner }">
              <input
                type="file"
                accept="image/*"
                class="upload-input"
                :disabled="uploadingBanner"
                @change="onBannerFileChange"
              />
              <span v-if="uploadingBanner" class="upload-label">
                <span class="btn-spinner-dark" /> Envoi en cours…
              </span>
              <span v-else class="upload-label">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
                {{ productForm.bannerImage ? 'Changer l\'image' : 'Télécharger une image' }}
              </span>
            </label>
            <p class="form-hint">JPEG, PNG ou WebP — 5 Mo max. Affiché sur la carte produit du site vitrine.</p>
          </div>
          <div class="form-row">
            <label>Ordre d'affichage</label>
            <input v-model.number="productForm.sortOrder" type="number" min="0" />
          </div>
          <p v-if="productError" class="form-error">{{ productError }}</p>
          <div class="modal-actions">
            <button type="button" class="btn-ghost" @click="closeProductModal">Annuler</button>
            <button type="submit" class="btn-primary" :disabled="saving">
              {{ saving ? 'Enregistrement…' : (editingProduct ? 'Modifier' : 'Créer') }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Modal Formule -->
    <div v-if="showFormulaModal" class="modal-overlay" @click.self="closeFormulaModal">
      <div class="modal modal--wide">
        <h3>{{ editingFormula ? `Modifier la formule « ${editingFormula.name} »` : 'Nouvelle formule' }}</h3>
        <p v-if="editingFormula" class="modal-subtitle">
          Version actuelle : v{{ editingFormula.version }} · sera incrémentée à l'enregistrement.
        </p>
        <form @submit.prevent="saveFormula" class="modal-form">
          <div class="form-row">
            <label>Nom <span class="required">*</span></label>
            <input v-model="formulaForm.name" placeholder="Formule Standard" required />
          </div>
          <div class="form-row">
            <label>Description</label>
            <textarea v-model="formulaForm.description" rows="2" />
          </div>
          <div class="form-row">
            <label>Grille tarifaire (JSON) <span class="required">*</span></label>
            <textarea
              v-model="formulaForm.pricingGridRaw"
              rows="4"
              placeholder='{"1": 10000, "2": 12000, "3": 14000, "4": 17000}'
              required
            />
            <p class="form-hint">Format : &#123;"classe": montant_annuel&#125;</p>
          </div>
          <div class="form-row">
            <label>Garanties (JSON) <span class="required">*</span></label>
            <textarea
              v-model="formulaForm.guaranteesRaw"
              rows="6"
              placeholder='[{"label": "Décès accidentel", "included": true, "amount": "5 000 000"}]'
              required
            />
          </div>
          <div class="form-checks">
            <label class="checkbox-label">
              <input type="checkbox" v-model="formulaForm.isPrivate" />
              Formule privée (lien secret)
            </label>
            <label class="checkbox-label">
              <input type="checkbox" v-model="formulaForm.isActive" />
              {{ editingFormula ? 'Active' : 'Active dès la création' }}
            </label>
          </div>
          <p v-if="formulaError" class="form-error">{{ formulaError }}</p>
          <div class="modal-actions">
            <button type="button" class="btn-ghost" @click="closeFormulaModal">Annuler</button>
            <button type="submit" class="btn-primary" :disabled="saving">
              {{ saving ? 'Enregistrement…' : (editingFormula ? 'Enregistrer les modifications' : 'Créer la formule') }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue';
import { adminService, type Product } from '@/services/admin.service';
import { useExportExcel } from '@/composables/useExportExcel';

const loading = ref(false);
const saving = ref(false);
const uploadingBanner = ref(false);
const products = ref<Product[]>([]);

// ── Modal Produit ──────────────────────────────
const showProductModal = ref(false);
const editingProduct = ref<Product | null>(null);
const productError = ref('');
const productForm = reactive({
  slug: '',
  name: '',
  description: '',
  accentColor: '#F97316',
  bannerImage: '',
  sortOrder: 0,
});

const openProductModal = (p?: Product) => {
  editingProduct.value = p ?? null;
  productForm.slug = p?.slug ?? '';
  productForm.name = p?.name ?? '';
  productForm.description = p?.description ?? '';
  productForm.accentColor = p?.accentColor ?? '#F97316';
  productForm.bannerImage = p?.bannerImage ?? '';
  productForm.sortOrder = p?.sortOrder ?? 0;
  productError.value = '';
  showProductModal.value = true;
};
const closeProductModal = () => { showProductModal.value = false; };

const onBannerFileChange = async (e: Event) => {
  const file = (e.target as HTMLInputElement).files?.[0];
  if (!file) return;
  uploadingBanner.value = true;
  productError.value = '';
  try {
    const res = await adminService.uploadProductBanner(file);
    productForm.bannerImage = res.data.url;
  } catch (err: any) {
    productError.value = err.message || 'Échec de l\'upload de l\'image.';
  } finally {
    uploadingBanner.value = false;
    (e.target as HTMLInputElement).value = '';
  }
};

const saveProduct = async () => {
  saving.value = true;
  productError.value = '';
  try {
    if (editingProduct.value) {
      await adminService.updateProduct(editingProduct.value.id, {
        name: productForm.name,
        description: productForm.description,
        accentColor: productForm.accentColor,
        bannerImage: productForm.bannerImage || null,
        sortOrder: productForm.sortOrder,
      });
    } else {
      await adminService.createProduct({
        slug: productForm.slug,
        name: productForm.name,
        description: productForm.description,
        accentColor: productForm.accentColor,
        bannerImage: productForm.bannerImage || undefined,
        sortOrder: productForm.sortOrder,
      });
    }
    closeProductModal();
    await loadProducts();
  } catch (e: any) {
    productError.value = e.message || 'Une erreur est survenue lors de la sauvegarde.';
  } finally {
    saving.value = false;
  }
};

const togglingProductId = ref<string | null>(null);

const toggleProduct = async (p: Product) => {
  const action = p.isActive ? 'désactiver' : 'activer';
  const consequence = p.isActive
    ? 'Il ne sera plus affiché sur le site vitrine.'
    : 'Il sera à nouveau visible sur le site vitrine.';
  if (!confirm(`Voulez-vous ${action} le produit « ${p.name} » ?\n${consequence}`)) return;

  togglingProductId.value = p.id;
  try {
    await adminService.toggleProduct(p.id);
    await loadProducts();
  } finally {
    togglingProductId.value = null;
  }
};

// ── Modal Formule ──────────────────────────────
type FormulaItem = Product['formulas'][number];

const showFormulaModal = ref(false);
const formulaProductId = ref('');
const editingFormula = ref<FormulaItem | null>(null);
const formulaError = ref('');
const formulaForm = reactive({
  name: '',
  description: '',
  pricingGridRaw: '',
  guaranteesRaw: '',
  isActive: true,
  isPrivate: false,
});

const openFormulaModal = (productId: string, formula?: FormulaItem) => {
  formulaProductId.value = productId;
  editingFormula.value = formula ?? null;

  if (formula) {
    // Charger les valeurs existantes. Les champs JSON sont sérialisés avec
    // indentation pour faciliter l'édition manuelle dans la textarea.
    const product = products.value.find((p) => p.id === productId);
    const fullFormula = product?.formulas.find((f) => f.id === formula.id) ?? formula;
    formulaForm.name = fullFormula.name ?? '';
    formulaForm.description = (fullFormula as unknown as { description?: string | null }).description ?? '';
    const pricingGrid = (fullFormula as unknown as { pricingGrid?: unknown }).pricingGrid ?? {};
    const guarantees = (fullFormula as unknown as { guarantees?: unknown }).guarantees ?? [];
    formulaForm.pricingGridRaw = JSON.stringify(pricingGrid, null, 2);
    formulaForm.guaranteesRaw = JSON.stringify(guarantees, null, 2);
    formulaForm.isActive = fullFormula.isActive ?? true;
    formulaForm.isPrivate = fullFormula.isPrivate ?? false;
  } else {
    formulaForm.name = '';
    formulaForm.description = '';
    formulaForm.pricingGridRaw = '';
    formulaForm.guaranteesRaw = '';
    formulaForm.isActive = true;
    formulaForm.isPrivate = false;
  }

  formulaError.value = '';
  showFormulaModal.value = true;
};
const closeFormulaModal = () => {
  showFormulaModal.value = false;
  editingFormula.value = null;
};

const saveFormula = async () => {
  formulaError.value = '';
  let pricingGrid: unknown;
  let guarantees: unknown;

  try { pricingGrid = JSON.parse(formulaForm.pricingGridRaw); } catch {
    formulaError.value = 'La grille tarifaire n\'est pas un JSON valide.';
    return;
  }
  try { guarantees = JSON.parse(formulaForm.guaranteesRaw); } catch {
    formulaError.value = 'Les garanties ne sont pas un JSON valide.';
    return;
  }

  if (!formulaForm.name.trim()) {
    formulaError.value = 'Le nom est obligatoire.';
    return;
  }

  saving.value = true;
  try {
    if (editingFormula.value) {
      await adminService.updateFormula(editingFormula.value.id, {
        name: formulaForm.name,
        description: formulaForm.description,
        guarantees,
        pricingGrid,
        isActive: formulaForm.isActive,
        isPrivate: formulaForm.isPrivate,
      });
    } else {
      await adminService.createFormula({
        productId: formulaProductId.value,
        name: formulaForm.name,
        description: formulaForm.description || undefined,
        guarantees,
        pricingGrid,
        isActive: formulaForm.isActive,
        isPrivate: formulaForm.isPrivate,
      });
    }
    closeFormulaModal();
    await loadProducts();
  } catch (e: any) {
    formulaError.value = e.message || 'Une erreur est survenue lors de la sauvegarde.';
  } finally {
    saving.value = false;
  }
};

const toggleFormula = async (formulaId: string, _productId: string) => {
  await adminService.toggleFormula(formulaId);
  await loadProducts();
};

// ── Export ─────────────────────────────────
const { exportData } = useExportExcel();

const exportProducts = () => {
  const rows = products.value.map((p) => ({
    'Nom': p.name,
    'Slug': p.slug,
    'Description': p.description,
    'Statut': p.isActive ? 'Actif' : 'Inactif',
    'Souscriptions': p._count.subscriptions,
    'Nombre de formules': p.formulas.length,
  }));
  exportData(rows, `produits_${new Date().toISOString().split('T')[0]}`, 'Produits');
};

// ── Chargement ─────────────────────────────────
const loadProducts = async () => {
  loading.value = true;
  try {
    const res = await adminService.listProducts();
    products.value = res.data;
  } finally {
    loading.value = false;
  }
};

onMounted(loadProducts);
</script>

<style scoped>
.products-view { display: grid; gap: var(--space-6); }

.page-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-4);
}
h1 { margin: 0; font-size: 1.5rem; color: #004B9C; }
.subtitle { margin-top: var(--space-1); color: var(--color-text-secondary); font-size: var(--text-sm); }

.header-actions { display: flex; gap: var(--space-3); }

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

.products-list { display: flex; flex-direction: column; gap: var(--space-4); }

.product-card {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-2xl);
  padding: var(--space-6);
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.product-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
  flex-wrap: wrap;
}

.product-info { display: flex; align-items: center; gap: var(--space-3); }

.product-color-dot {
  width: 14px; height: 14px;
  border-radius: 50%;
  flex-shrink: 0;
}

.product-info h2 { margin: 0; font-size: var(--text-lg); color: var(--color-text); }
.product-slug { margin: 0; font-size: var(--text-xs); color: var(--color-text-secondary); font-family: monospace; }

.product-actions { display: flex; align-items: center; gap: var(--space-2); flex-wrap: wrap; }

.product-desc { margin: 0; color: var(--color-text-secondary); font-size: var(--text-sm); }

.count-badge {
  font-size: var(--text-xs);
  color: var(--color-text-secondary);
  background: var(--color-bg);
  border: 1px solid var(--color-border);
  padding: 2px 8px;
  border-radius: var(--radius-full);
}

.status-pill {
  font-size: var(--text-xs);
  font-weight: var(--font-semibold);
  padding: 2px 8px;
  border-radius: var(--radius-full);
}
.pill--active   { background: #d1fae5; color: #065f46; }
.pill--inactive { background: #f3f4f6; color: #6b7280; }

.btn-primary {
  padding: var(--space-2) var(--space-4);
  background: var(--color-primary);
  color: white;
  border: none;
  border-radius: var(--radius-md);
  font-size: var(--text-sm);
  font-weight: var(--font-semibold);
  cursor: pointer;
}
.btn-primary:hover:not(:disabled) { opacity: 0.9; }
.btn-primary:disabled { opacity: 0.5; cursor: not-allowed; }

.btn-ghost {
  padding: var(--space-1) var(--space-3);
  background: transparent;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  font-size: var(--text-sm);
  color: var(--color-text);
  cursor: pointer;
}
.btn-ghost:hover { background: var(--color-bg); }
.btn-xs { font-size: var(--text-xs); padding: 2px 8px; }

.btn-toggle {
  display: inline-flex; align-items: center; gap: 6px;
  padding: var(--space-1) var(--space-3);
  border-radius: var(--radius-md);
  font-size: var(--text-xs); font-weight: var(--font-semibold);
  border: 1.5px solid transparent;
  cursor: pointer; transition: all var(--transition-fast);
}
.btn-toggle svg { width: 13px; height: 13px; }
.btn-toggle--off {
  background: #fee2e2; color: #991b1b; border-color: #fca5a5;
}
.btn-toggle--off:hover:not(:disabled) {
  background: #fca5a5; border-color: #ef4444;
}
.btn-toggle--on {
  background: #d1fae5; color: #065f46; border-color: #6ee7b7;
}
.btn-toggle--on:hover:not(:disabled) {
  background: #6ee7b7; border-color: #10b981;
}
.btn-toggle:disabled { opacity: 0.6; cursor: not-allowed; }
.btn-spinner {
  width: 12px; height: 12px;
  border: 2px solid currentColor; border-top-color: transparent;
  border-radius: 50%; animation: spin 0.7s linear infinite; display: inline-block;
}
@keyframes spin { to { transform: rotate(360deg); } }

.btn-sm {
  padding: 4px 10px;
  background: transparent;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  font-size: var(--text-xs);
  font-weight: var(--font-semibold);
  color: var(--color-primary);
  cursor: pointer;
}
.btn-sm:hover { background: var(--color-primary-light); }

/* Formules */
.formulas-section {
  border-top: 1px solid var(--color-border);
  padding-top: var(--space-4);
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.formulas-header {
  display: flex; align-items: center; justify-content: space-between;
}
.formulas-title { margin: 0; font-size: var(--text-sm); font-weight: var(--font-semibold); color: var(--color-text-secondary); }

.no-formulas { font-size: var(--text-sm); color: var(--color-text-secondary); font-style: italic; }

.formulas-list { display: flex; flex-direction: column; gap: var(--space-2); }

.formula-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--space-2) var(--space-3);
  background: var(--color-bg);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  gap: var(--space-3);
}
.formula-row--inactive { opacity: 0.6; }

.formula-info { display: flex; align-items: center; gap: var(--space-2); }
.formula-name { font-size: var(--text-sm); font-weight: var(--font-medium); color: var(--color-text); }

.private-tag {
  font-size: var(--text-xs);
  background: #ede9fe;
  color: #5b21b6;
  padding: 1px 6px;
  border-radius: var(--radius-full);
}
.version-tag {
  font-size: var(--text-xs);
  color: var(--color-text-secondary);
  font-family: monospace;
}

.formula-actions { display: flex; align-items: center; gap: var(--space-2); }

/* Modal */
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 200;
  padding: var(--space-4);
}

.modal {
  background: var(--color-surface);
  border-radius: var(--radius-2xl);
  padding: var(--space-6);
  width: 100%;
  max-width: 480px;
  max-height: 90vh;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}
.modal--wide { max-width: 600px; }

.modal h3 { margin: 0; font-size: var(--text-xl); color: var(--color-text); }
.modal-subtitle { margin: -8px 0 0; font-size: var(--text-sm); color: var(--color-text-secondary); }

.modal-form { display: flex; flex-direction: column; gap: var(--space-4); }

.form-row { display: flex; flex-direction: column; gap: var(--space-1); }
.form-row label { font-size: var(--text-sm); font-weight: var(--font-semibold); color: var(--color-text); }
.form-row input, .form-row textarea {
  padding: var(--space-2) var(--space-3);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-bg);
  color: var(--color-text);
  font-size: var(--text-sm);
  font-family: inherit;
  resize: vertical;
}
.form-row textarea { font-family: monospace; }
.form-hint { margin: 2px 0 0; font-size: var(--text-xs); color: var(--color-text-secondary); }
.form-error { margin: 0; font-size: var(--text-sm); color: #ef4444; }
.required { color: #ef4444; }
.form-optional { font-size: var(--text-xs); color: var(--color-text-secondary); font-weight: 400; margin-left: 4px; }

/* Aperçu bannière dans le modal */
.banner-preview {
  position: relative;
  margin-top: var(--space-2);
  border-radius: var(--radius-lg);
  overflow: hidden;
  height: 120px;
  border: 1px solid var(--color-border);
}
.banner-preview-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}
.banner-remove {
  position: absolute;
  top: 6px;
  right: 6px;
  width: 26px;
  height: 26px;
  border-radius: 50%;
  background: rgba(0,0,0,0.55);
  color: white;
  border: none;
  cursor: pointer;
  font-size: 0.75rem;
  display: flex;
  align-items: center;
  justify-content: center;
  line-height: 1;
  transition: background 0.15s;
}
.banner-remove:hover { background: rgba(239,68,68,0.85); }

/* Zone d'upload */
.upload-zone {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  margin-top: var(--space-2);
  padding: var(--space-3) var(--space-4);
  border: 1.5px dashed var(--color-border);
  border-radius: var(--radius-lg);
  background: var(--color-bg);
  cursor: pointer;
  transition: border-color 0.2s, background 0.2s;
  font-size: var(--text-sm);
  font-weight: var(--font-semibold);
  color: var(--color-primary);
  font-family: inherit;
}
.upload-zone:hover:not(.upload-zone--uploading) {
  border-color: var(--color-primary);
  background: var(--color-primary-light);
}
.upload-zone--uploading {
  opacity: 0.6;
  cursor: not-allowed;
}
.upload-input {
  display: none;
}
.upload-label {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  pointer-events: none;
}
.btn-spinner-dark {
  width: 14px;
  height: 14px;
  border: 2px solid var(--color-primary);
  border-top-color: transparent;
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
  display: inline-block;
  flex-shrink: 0;
}

.color-row { display: flex; gap: var(--space-2); align-items: center; }
.color-row input:first-child { flex: 1; }
.color-picker { width: 40px; height: 36px; padding: 2px; border: 1px solid var(--color-border); border-radius: var(--radius-md); cursor: pointer; }

.form-checks { display: flex; flex-direction: column; gap: var(--space-2); }
.checkbox-label { display: flex; align-items: center; gap: var(--space-2); font-size: var(--text-sm); cursor: pointer; }

.modal-actions { display: flex; justify-content: flex-end; gap: var(--space-2); }
</style>
