<template>
  <div class="sous-page">

    <!-- ── En-tête + toggle de mode ──────────────────────────────────────────── -->
    <div class="page-header">
      <div class="page-header-left">
        <h2 class="page-title">Souscription</h2>
        <p class="page-sub">Partagez votre lien personnalisé ou saisissez directement une souscription</p>
      </div>
      <div class="mode-toggle">
        <button
          class="mode-btn"
          :class="{ active: mode === 'link' }"
          @click="mode = 'link'"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="15" height="15"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>
          Lien client
        </button>
        <button
          class="mode-btn"
          :class="{ active: mode === 'direct' }"
          @click="mode = 'direct'"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="15" height="15"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
          Saisie directe
        </button>
      </div>
    </div>

    <!-- ══════════════════════════════════════════════════════════════════════ -->
    <!-- MODE LIEN CLIENT                                                      -->
    <!-- ══════════════════════════════════════════════════════════════════════ -->
    <div v-if="mode === 'link'">

      <div v-if="loadingProducts" class="loading-state">
        <div class="loader-spin"/><span>Chargement des produits…</span>
      </div>

      <div v-else-if="products.length === 0" class="empty-state">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" width="40" height="40"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
        <p>Aucun produit disponible. Contactez l'administrateur.</p>
      </div>

      <div v-else>
        <!-- Bannière code d'affiliation -->
        <div class="ref-banner">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="18" height="18"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>
          <span>Votre code d'affiliation : <strong>{{ partnerCode }}</strong></span>
        </div>

        <div class="link-grid">
          <div v-for="p in products" :key="p.productId" class="link-card">
            <div class="link-card-accent" :style="{ background: p.accentColor }"/>
            <div class="link-card-body">
              <div class="link-card-info">
                <span class="link-card-name">{{ p.name }}</span>
                <span class="link-card-cat">{{ p.category === 'health' ? 'Santé' : p.category }}</span>
                <span class="link-card-comm">
                  Commission : <strong>{{ p.commissionRate }}%</strong>
                </span>
              </div>
              <div class="link-card-actions">
                <!-- Ouvrir le parcours client -->
                <a
                  :href="clientUrl(p)"
                  target="_blank"
                  rel="noopener"
                  class="btn-open"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="14" height="14"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
                  Ouvrir le parcours
                </a>
                <!-- Copier le lien -->
                <button
                  class="btn-copy"
                  :class="{ copied: copiedId === p.productId }"
                  @click="copyLink(p)"
                >
                  <svg v-if="copiedId !== p.productId" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="14" height="14"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
                  <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="14" height="14"><polyline points="20 6 9 17 4 12"/></svg>
                  {{ copiedId === p.productId ? 'Copié !' : 'Copier le lien' }}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- ══════════════════════════════════════════════════════════════════════ -->
    <!-- MODE SAISIE DIRECTE                                                   -->
    <!-- ══════════════════════════════════════════════════════════════════════ -->
    <div v-else-if="mode === 'direct'">

      <!-- ── ÉTAPE 1 : Sélection produit ──────────────────────────────────── -->
      <div v-if="step === 1">
        <div class="step-header">
          <h3 class="step-title">Sélectionnez un produit</h3>
        </div>

        <div v-if="loadingProducts" class="loading-state">
          <div class="loader-spin"/><span>Chargement…</span>
        </div>

        <div v-else-if="products.length === 0" class="empty-state">
          <p>Aucun produit disponible.</p>
        </div>

        <div v-else class="products-grid">
          <button v-for="p in products" :key="p.productId"
            class="product-card" @click="selectProduct(p)">
            <div class="product-accent" :style="{ background: p.accentColor }"/>
            <div class="product-body">
              <span class="product-name">{{ p.name }}</span>
              <span class="product-cat">{{ p.category === 'health' ? 'Santé' : p.category }}</span>
              <span class="product-comm">
                Commission : <strong>{{ p.commissionRate }}%</strong>
              </span>
            </div>
            <div class="product-arrow">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="18" height="18"><polyline points="9 18 15 12 9 6"/></svg>
            </div>
          </button>
        </div>
      </div>

      <!-- ── ÉTAPE 2 : Sélection formule ──────────────────────────────────── -->
      <div v-else-if="step === 2">
        <div class="step-header">
          <button class="btn-back" @click="step = 1">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16"><polyline points="15 18 9 12 15 6"/></svg>
            Retour
          </button>
          <h3 class="step-title">{{ selectedProduct?.name }}</h3>
          <p class="page-sub">Choisissez une formule</p>
        </div>

        <div class="formulas-list">
          <button v-for="f in selectedProduct?.formulas" :key="f.id"
            class="formula-card" @click="selectFormula(f)">
            <span class="formula-name">{{ f.name }}</span>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16"><polyline points="9 18 15 12 9 6"/></svg>
          </button>
        </div>
      </div>

      <!-- ── ÉTAPE 3 : Formulaire souscription ────────────────────────────── -->
      <div v-else-if="step === 3">
        <div class="step-header">
          <button class="btn-back" @click="step = 2">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16"><polyline points="15 18 9 12 15 6"/></svg>
            Retour
          </button>
          <h3 class="step-title">Informations souscripteur</h3>
          <p class="page-sub">{{ selectedProduct?.name }} — {{ selectedFormula?.name }}</p>
        </div>

        <form class="sous-form" @submit.prevent="submit">
          <div class="form-section">
            <h3 class="form-section-title">Souscripteur</h3>
            <div class="form-row">
              <div class="form-group">
                <label class="form-label">Nom complet <span class="req">*</span></label>
                <input v-model="form.subscriberName" class="form-input" placeholder="Nom et prénom" required />
              </div>
              <div class="form-group">
                <label class="form-label">Téléphone <span class="req">*</span></label>
                <input v-model="form.subscriberPhone" class="form-input" placeholder="+225 …" required />
              </div>
            </div>
            <div class="form-row">
              <div class="form-group">
                <label class="form-label">Type d'activité</label>
                <select v-model="form.activityType" class="form-input">
                  <option value="">— Sélectionner —</option>
                  <option value="salarie">Salarié</option>
                  <option value="independant">Indépendant / Informel</option>
                  <option value="entreprise">Entreprise</option>
                  <option value="etudiant">Étudiant</option>
                </select>
              </div>
              <div class="form-group">
                <label class="form-label">
                  Classe d'activité
                  <span class="form-label-hint">(pour le calcul de la commission)</span>
                </label>
                <select v-model="form.activityClass" class="form-input">
                  <option value="">— Sélectionner —</option>
                  <option value="1">Classe 1 — Salarié / Étudiant</option>
                  <option value="2">Classe 2 — Indépendant / PME</option>
                  <option value="3">Classe 3 — Commerce / Artisanat</option>
                  <option value="4">Classe 4 — Agriculture / Informel</option>
                </select>
              </div>
            </div>
            <div class="form-row">
              <div class="form-group" v-if="selectedProduct?.category === 'health'">
                <label class="form-label">Type de couverture</label>
                <select v-model="form.coverageType" class="form-input">
                  <option value="">— Sélectionner —</option>
                  <option value="individuelle">Individuelle</option>
                  <option value="duo">Duo</option>
                  <option value="famille">Famille</option>
                </select>
              </div>
            </div>
          </div>

          <div v-if="formError" class="form-error">{{ formError }}</div>
          <div v-if="formSuccess" class="form-success">{{ formSuccess }}</div>

          <div class="form-actions">
            <button type="button" class="btn-cancel" @click="reset">Annuler</button>
            <button type="submit" class="btn-submit" :disabled="submitting">
              <span v-if="submitting" class="btn-spinner"/>
              {{ submitting ? 'Envoi en cours…' : 'Créer la souscription' }}
            </button>
          </div>
        </form>
      </div>

      <!-- ── ÉTAPE 4 : Confirmation ────────────────────────────────────────── -->
      <div v-else-if="step === 4" class="confirm-panel">
        <div class="confirm-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="40" height="40"><polyline points="20 6 9 17 4 12"/></svg>
        </div>
        <h2>Souscription créée</h2>
        <p>La souscription a été transmise à l'administration pour validation et émission du contrat.</p>
        <div class="confirm-details">
          <span><strong>Souscripteur :</strong> {{ lastSouscription?.subscriberName }}</span>
          <span><strong>Produit :</strong> {{ selectedProduct?.name }}</span>
          <span><strong>Formule :</strong> {{ selectedFormula?.name }}</span>
        </div>
        <div class="confirm-actions">
          <button class="btn-submit" @click="reset">Nouvelle souscription</button>
          <RouterLink to="/distributeur/souscriptions" class="btn-cancel">Voir mes souscriptions</RouterLink>
        </div>
      </div>

    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useAuthStore } from '@/stores/auth.store';
import { distributeurService, type ProductAccess, type FormulaRef, type SouscriptionDistributeur } from '@/services/distributeur.service';

const authStore = useAuthStore();

// ── Mode : 'link' (lien d'affiliation) | 'direct' (saisie manuelle) ──────────
const mode = ref<'link' | 'direct'>('link');

// ── Code du distributeur connecté ─────────────────────────────────────────────
const partnerCode = ref<string>('');

// ── Produits accessibles ──────────────────────────────────────────────────────
const loadingProducts = ref(true);
const products = ref<ProductAccess[]>([]);

// ── Mode saisie directe ───────────────────────────────────────────────────────
const step = ref<1|2|3|4>(1);
const selectedProduct  = ref<ProductAccess | null>(null);
const selectedFormula  = ref<FormulaRef | null>(null);
const lastSouscription = ref<SouscriptionDistributeur | null>(null);

const form = ref({
  subscriberName:  '',
  subscriberPhone: '',
  activityType:    '',
  activityClass:   '',
  coverageType:    '',
});

const formError   = ref('');
const formSuccess = ref('');
const submitting  = ref(false);

// ── Copier le lien ────────────────────────────────────────────────────────────
const copiedId = ref<string | null>(null);

/** Construit l'URL publique du parcours client avec le code d'affiliation */
function clientUrl(p: ProductAccess): string {
  const base = window.location.origin;
  return `${base}/produits/${p.slug}/formules?ref=${partnerCode.value}`;
}

async function copyLink(p: ProductAccess) {
  const url = clientUrl(p);
  try {
    await navigator.clipboard.writeText(url);
    copiedId.value = p.productId;
    setTimeout(() => { copiedId.value = null; }, 2500);
  } catch {
    // Fallback pour navigateurs sans clipboard API
    const ta = document.createElement('textarea');
    ta.value = url;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
    copiedId.value = p.productId;
    setTimeout(() => { copiedId.value = null; }, 2500);
  }
}

// ── Saisie directe ────────────────────────────────────────────────────────────
function selectProduct(p: ProductAccess) {
  selectedProduct.value = p;
  step.value = 2;
}

function selectFormula(f: FormulaRef) {
  selectedFormula.value = f;
  step.value = 3;
}

async function submit() {
  formError.value   = '';
  formSuccess.value = '';
  if (!form.value.subscriberName.trim() || !form.value.subscriberPhone.trim()) {
    formError.value = 'Nom et téléphone sont obligatoires.';
    return;
  }
  submitting.value = true;
  try {
    const res = await distributeurService.createSouscription({
      formulaId:      selectedFormula.value!.id,
      subscriberName: form.value.subscriberName.trim(),
      subscriberPhone: form.value.subscriberPhone.trim(),
      activityType:   form.value.activityType  || undefined,
      activityClass:  form.value.activityClass || undefined,
      coverageType:   form.value.coverageType  || undefined,
    });
    lastSouscription.value = (res as any).data ?? res;
    step.value = 4;
  } catch (e: any) {
    formError.value = e?.response?.data?.message ?? 'Une erreur est survenue.';
  } finally {
    submitting.value = false;
  }
}

function reset() {
  step.value = 1;
  selectedProduct.value  = null;
  selectedFormula.value  = null;
  lastSouscription.value = null;
  form.value = { subscriberName: '', subscriberPhone: '', activityType: '', activityClass: '', coverageType: '' };
  formError.value   = '';
  formSuccess.value = '';
}

// ── Init ──────────────────────────────────────────────────────────────────────
onMounted(async () => {
  // Récupérer le code d'affiliation du distributeur connecté
  partnerCode.value = authStore.distributeurUser?.code ?? '';

  try {
    const res = await distributeurService.listProducts();
    products.value = (res as any).data ?? res;
  } finally {
    loadingProducts.value = false;
  }
});
</script>

<style scoped>
.sous-page { display: flex; flex-direction: column; gap: var(--space-5); }

/* ── En-tête ─────────────────────────────────────────────────────────────────── */
.page-header {
  display: flex; align-items: flex-start; justify-content: space-between;
  flex-wrap: wrap; gap: var(--space-3);
}
.page-header-left { display: flex; flex-direction: column; gap: 4px; }
.page-title { font-size: var(--text-xl); font-weight: var(--font-bold); color: var(--color-primary); margin: 0; }
.page-sub   { font-size: var(--text-sm); color: var(--color-text-secondary); margin: 0; }

/* ── Toggle mode ─────────────────────────────────────────────────────────────── */
.mode-toggle {
  display: flex; gap: 4px;
  background: var(--color-bg); border: 1px solid var(--color-border);
  border-radius: var(--radius-lg); padding: 4px;
}
.mode-btn {
  display: flex; align-items: center; gap: 6px;
  padding: 7px 14px; border-radius: var(--radius-md);
  font-size: var(--text-sm); font-weight: var(--font-medium);
  border: none; background: transparent; cursor: pointer;
  color: var(--color-text-secondary); font-family: inherit;
  transition: background 0.15s, color 0.15s;
}
.mode-btn.active {
  background: var(--color-primary); color: white;
}
.mode-btn:not(.active):hover { background: var(--color-border); }

/* ── Bannière code d'affiliation ─────────────────────────────────────────────── */
.ref-banner {
  display: inline-flex; align-items: center; gap: 8px;
  padding: 8px 16px;
  background: rgba(37,99,235,0.06); border: 1px solid rgba(37,99,235,0.15);
  border-radius: var(--radius-lg); font-size: var(--text-sm);
  color: var(--color-primary);
}

/* ── Grille liens ────────────────────────────────────────────────────────────── */
.link-grid { display: flex; flex-direction: column; gap: var(--space-3); }

.link-card {
  display: flex; align-items: stretch;
  background: var(--color-surface); border: 1px solid var(--color-border);
  border-radius: var(--radius-lg); overflow: hidden;
  box-shadow: var(--shadow-sm);
}

.link-card-accent { width: 5px; flex-shrink: 0; }

.link-card-body {
  flex: 1; display: flex; align-items: center; justify-content: space-between;
  flex-wrap: wrap; gap: var(--space-3); padding: var(--space-4) var(--space-5);
}

.link-card-info { display: flex; flex-direction: column; gap: 3px; }
.link-card-name { font-size: var(--text-sm); font-weight: var(--font-semibold); color: var(--color-text); }
.link-card-cat  { font-size: var(--text-xs); color: var(--color-text-muted); text-transform: uppercase; }
.link-card-comm { font-size: var(--text-xs); color: #059669; }

.link-card-actions { display: flex; align-items: center; gap: var(--space-2); flex-wrap: wrap; }

.btn-open {
  display: inline-flex; align-items: center; gap: 6px;
  padding: 8px 14px;
  background: var(--color-primary); color: white;
  border: none; border-radius: var(--radius-md);
  font-size: var(--text-sm); font-weight: var(--font-semibold);
  cursor: pointer; font-family: inherit; text-decoration: none;
  transition: background 0.15s;
}
.btn-open:hover { background: var(--color-primary-dark); }

.btn-copy {
  display: inline-flex; align-items: center; gap: 6px;
  padding: 8px 14px;
  background: var(--color-bg); color: var(--color-text-secondary);
  border: 1px solid var(--color-border); border-radius: var(--radius-md);
  font-size: var(--text-sm); font-weight: var(--font-medium);
  cursor: pointer; font-family: inherit;
  transition: all 0.15s;
}
.btn-copy:hover { border-color: var(--color-primary); color: var(--color-primary); }
.btn-copy.copied {
  background: rgba(16,185,129,0.08); border-color: rgba(16,185,129,0.4);
  color: #059669;
}

/* ── Saisie directe : en-tête d'étape ───────────────────────────────────────── */
.step-header { margin-bottom: var(--space-4); }
.step-title  { font-size: var(--text-lg); font-weight: var(--font-bold); color: var(--color-text); margin: 0 0 4px 0; }

.btn-back {
  display: inline-flex; align-items: center; gap: 6px;
  font-size: var(--text-sm); color: var(--color-text-secondary);
  background: none; border: none; cursor: pointer; padding: 0;
  margin-bottom: var(--space-3); font-family: inherit;
}
.btn-back:hover { color: var(--color-primary); }

/* ── Grille produits ─────────────────────────────────────────────────────────── */
.products-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: var(--space-4); }

.product-card {
  display: flex; align-items: center;
  background: var(--color-surface); border: 1px solid var(--color-border);
  border-radius: var(--radius-lg); overflow: hidden;
  cursor: pointer; text-align: left;
  box-shadow: var(--shadow-sm); transition: box-shadow 0.15s, transform 0.1s;
  font-family: inherit; padding: 0;
}
.product-card:hover { box-shadow: var(--shadow-md); transform: translateY(-1px); }

.product-accent { width: 6px; align-self: stretch; flex-shrink: 0; }
.product-body   { flex: 1; padding: var(--space-4); display: flex; flex-direction: column; gap: 2px; }
.product-name   { font-size: var(--text-sm); font-weight: var(--font-semibold); color: var(--color-text); }
.product-cat    { font-size: var(--text-xs); color: var(--color-text-muted); text-transform: uppercase; }
.product-comm   { font-size: var(--text-xs); color: #059669; margin-top: 4px; }
.product-arrow  { padding: 0 var(--space-4); color: var(--color-text-muted); }

/* ── Formules ────────────────────────────────────────────────────────────────── */
.formulas-list { display: flex; flex-direction: column; gap: var(--space-3); max-width: 500px; }

.formula-card {
  display: flex; align-items: center; justify-content: space-between;
  padding: var(--space-4) var(--space-5);
  background: var(--color-surface); border: 1px solid var(--color-border);
  border-radius: var(--radius-lg); cursor: pointer;
  font-size: var(--text-sm); font-family: inherit;
  box-shadow: var(--shadow-sm); transition: all 0.15s;
}
.formula-card:hover { background: var(--color-primary-light); border-color: var(--color-primary); }
.formula-name { font-weight: var(--font-semibold); color: var(--color-text); }

/* ── Formulaire ──────────────────────────────────────────────────────────────── */
.sous-form { background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-xl); padding: var(--space-6); max-width: 700px; }
.form-section       { margin-bottom: var(--space-5); }
.form-section-title { font-size: var(--text-sm); font-weight: var(--font-semibold); color: var(--color-primary); margin: 0 0 var(--space-3) 0; padding-bottom: var(--space-2); border-bottom: 1px solid var(--color-border); }
.form-row   { display: grid; grid-template-columns: 1fr 1fr; gap: var(--space-4); }
.form-group { display: flex; flex-direction: column; gap: 6px; }
.form-label { font-size: var(--text-sm); font-weight: var(--font-medium); color: var(--color-text); }
.form-label-hint { font-size: var(--text-xs); font-weight: var(--font-normal); color: var(--color-text-muted); margin-left: 4px; }
.req { color: #ef4444; }
.form-input {
  padding: 10px 12px; border: 1px solid var(--color-border); border-radius: var(--radius-md);
  font-size: var(--text-sm); font-family: inherit; background: var(--color-bg);
  color: var(--color-text); transition: border-color 0.15s;
}
.form-input:focus { outline: none; border-color: var(--color-primary); box-shadow: 0 0 0 3px rgba(37,99,235,0.1); }

.form-error   { padding: 10px 14px; border-radius: var(--radius-md); font-size: var(--text-sm); background: rgba(239,68,68,0.08); color: #dc2626; border: 1px solid rgba(239,68,68,0.2); }
.form-success { padding: 10px 14px; border-radius: var(--radius-md); font-size: var(--text-sm); background: rgba(16,185,129,0.08); color: #059669; border: 1px solid rgba(16,185,129,0.2); }

.form-actions { display: flex; gap: var(--space-3); justify-content: flex-end; margin-top: var(--space-5); padding-top: var(--space-4); border-top: 1px solid var(--color-border); }

.btn-submit {
  padding: 10px 24px; background: var(--color-primary); color: white;
  border: none; border-radius: var(--radius-md); font-size: var(--text-sm);
  font-weight: var(--font-semibold); cursor: pointer; font-family: inherit;
  display: flex; align-items: center; gap: 8px; text-decoration: none;
  transition: background 0.15s;
}
.btn-submit:hover:not(:disabled) { background: var(--color-primary-dark); }
.btn-submit:disabled { opacity: 0.6; cursor: not-allowed; }

.btn-cancel {
  padding: 10px 20px; background: transparent; color: var(--color-text-secondary);
  border: 1px solid var(--color-border); border-radius: var(--radius-md);
  font-size: var(--text-sm); cursor: pointer; font-family: inherit; text-decoration: none;
  display: flex; align-items: center;
  transition: background 0.15s;
}
.btn-cancel:hover { background: var(--color-bg); }

.btn-spinner {
  width: 14px; height: 14px; border-radius: 50%;
  border: 2px solid rgba(255,255,255,0.3); border-top-color: white;
  animation: spin 0.7s linear infinite;
}
@keyframes spin { to { transform: rotate(360deg); } }

/* ── Confirmation ────────────────────────────────────────────────────────────── */
.confirm-panel {
  text-align: center; max-width: 500px; margin: 0 auto;
  background: var(--color-surface); border: 1px solid var(--color-border);
  border-radius: var(--radius-xl); padding: var(--space-8);
}
.confirm-icon {
  width: 70px; height: 70px; background: rgba(16,185,129,0.1); color: #059669;
  border-radius: 50%; display: flex; align-items: center; justify-content: center;
  margin: 0 auto var(--space-4) auto;
}
.confirm-panel h2 { font-size: var(--text-xl); color: var(--color-primary); margin: 0 0 var(--space-2) 0; }
.confirm-panel p  { color: var(--color-text-secondary); font-size: var(--text-sm); margin: 0 0 var(--space-5) 0; }
.confirm-details {
  display: flex; flex-direction: column; gap: 6px; text-align: left;
  background: var(--color-bg); border-radius: var(--radius-md); padding: var(--space-4);
  font-size: var(--text-sm); color: var(--color-text); margin-bottom: var(--space-5);
}
.confirm-actions { display: flex; gap: var(--space-3); justify-content: center; flex-wrap: wrap; }

/* ── États ───────────────────────────────────────────────────────────────────── */
.loading-state, .empty-state {
  display: flex; align-items: center; gap: var(--space-3);
  color: var(--color-text-secondary); font-size: var(--text-sm); padding: var(--space-8);
}
.loader-spin {
  width: 20px; height: 20px; border-radius: 50%;
  border: 2px solid var(--color-border); border-top-color: var(--color-primary);
  animation: spin 0.8s linear infinite; flex-shrink: 0;
}
</style>
