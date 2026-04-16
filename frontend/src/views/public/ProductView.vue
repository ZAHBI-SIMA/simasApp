<template>
  <div class="product-page">
    <!-- ── Loading ──────────────────────────────────────────────────────────── -->
    <div v-if="loading" class="page-loader">
      <div class="spinner" />
    </div>

    <!-- ── Error ────────────────────────────────────────────────────────────── -->
    <div v-else-if="error" class="error-state">
      <span class="error-icon">⚠️</span>
      <p>{{ error }}</p>
      <RouterLink to="/" class="btn-back">← Retour à l'accueil</RouterLink>
    </div>

    <template v-else-if="product">
      <!-- ── Hero produit ─────────────────────────────────────────────────── -->
      <section class="product-hero" :style="{ '--accent': product.accentColor }">
        <div class="hero-inner">
          <RouterLink to="/" class="btn-back-hero">← Retour</RouterLink>
          <div class="product-hero-content">
            <div class="product-hero-icon">{{ productIcon(product.slug) }}</div>
            <div>
              <h1 class="product-hero-title">{{ product.name }}</h1>
              <p class="product-hero-desc">{{ product.description }}</p>
            </div>
          </div>
        </div>
      </section>

      <!-- ── Classe activité ─────────────────────────────────────────────── -->
      <section v-if="product.slug === 'individuel-accident'" class="activity-section">
        <div class="section-inner">
          <h2 class="section-title">1. Sélectionnez votre classe d'activité</h2>
          <p class="section-subtitle">
            La classe de risque est déterminée par votre activité professionnelle
            et impacte le montant de votre prime.
          </p>
          <div class="activity-grid">
            <button
              v-for="cls in activityClasses"
              :key="cls.key"
              class="activity-card"
              :class="{ 'activity-card--active': selectedClass === cls.key }"
              @click="selectedClass = cls.key"
            >
              <span class="activity-class-badge">Classe {{ cls.key }}</span>
              <strong class="activity-class-name">{{ cls.name }}</strong>
              <p class="activity-class-examples">{{ cls.examples }}</p>
            </button>
          </div>
        </div>
      </section>

      <!-- ── Formules ────────────────────────────────────────────────────── -->
      <section class="formulas-section">
        <div class="section-inner">
          <h2 class="section-title">
            {{ product.slug === 'individuel-accident' ? '2. Choisissez votre formule' : 'Nos formules' }}
          </h2>

          <div class="formulas-grid">
            <div
              v-for="formula in product.formulas"
              :key="formula.id"
              class="formula-card"
              :class="{ 'formula-card--selected': selectedFormula === formula.id }"
              :style="{ '--accent': product.accentColor }"
            >
              <div class="formula-header">
                <h3 class="formula-name">{{ formula.name }}</h3>
                <p v-if="formula.description" class="formula-desc">{{ formula.description }}</p>
              </div>

              <!-- Prix par classe (Individuel Accident) -->
              <div v-if="product.slug === 'individuel-accident'" class="formula-price">
                <div class="price-amount">
                  {{ formatFCFA(getBasePremium(formula, selectedClass)) }}
                </div>
                <div class="price-label">/ an · Classe {{ selectedClass }}</div>
              </div>

              <!-- Garanties -->
              <ul class="guarantees-list">
                <li
                  v-for="g in (formula.guarantees as any[])"
                  :key="g.label"
                  class="guarantee-item"
                  :class="{ 'guarantee-item--excluded': !g.included }"
                >
                  <span class="guarantee-check">{{ g.included ? '✓' : '✗' }}</span>
                  <span class="guarantee-label">{{ g.label }}</span>
                  <span v-if="g.amount" class="guarantee-amount">{{ g.amount }}</span>
                </li>
              </ul>

              <!-- Options (Individuel Accident) -->
              <template v-if="product.slug === 'individuel-accident'">
                <div v-if="formula.option1Surcharge" class="option-block">
                  <label class="option-label">
                    <input
                      type="checkbox"
                      :checked="selectedOptions[formula.id]?.option1"
                      @change="toggleOption1(formula.id)"
                    />
                    <span>Option Décès Toutes Causes</span>
                    <span class="option-price">+{{ formatFCFA(Number(formula.option1Surcharge)) }}/an</span>
                  </label>
                </div>

                <div v-if="formula.option2Surcharges?.length" class="option-block">
                  <p class="option-title">Option Indemnité Journalière</p>
                  <div class="option-ij-grid">
                    <button
                      v-for="s in formula.option2Surcharges"
                      :key="s.dailyAmount"
                      class="option-ij-btn"
                      :class="{ 'option-ij-btn--active': selectedOptions[formula.id]?.option2?.dailyAmount === s.dailyAmount }"
                      @click="toggleOption2(formula.id, s.dailyAmount)"
                    >
                      <span class="ij-amount">{{ formatFCFA(s.dailyAmount) }}/j</span>
                      <span class="ij-surcharge">+{{ formatFCFA(s.byClass[selectedClass]) }}/an</span>
                    </button>
                  </div>
                </div>
              </template>

              <!-- Total & CTA -->
              <div class="formula-footer">
                <div v-if="product.slug === 'individuel-accident'" class="formula-total">
                  <span class="total-label">Total annuel</span>
                  <span class="total-amount" :style="{ color: product.accentColor }">
                    {{ formatFCFA(getTotalPremium(formula)) }}
                  </span>
                </div>
                <RouterLink
                  :to="`/souscrire/${formula.id}`"
                  class="btn-subscribe"
                  :style="{ background: product.accentColor }"
                >
                  Souscrire
                </RouterLink>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- ── Classes d'activité détail ──────────────────────────────────── -->
      <section v-if="product.slug === 'individuel-accident'" class="classes-detail-section">
        <div class="section-inner">
          <h2 class="section-title">Correspondance des classes d'activité</h2>
          <div class="classes-table">
            <div v-for="cls in activityClasses" :key="cls.key" class="class-row">
              <span class="class-badge">Classe {{ cls.key }}</span>
              <div>
                <strong>{{ cls.name }}</strong>
                <p class="class-professions">{{ cls.professions }}</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </template>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue';
import { useRoute } from 'vue-router';
import {
  productsService,
  type Product,
  type Formula,
  getBasePremium,
  calculateTotalPremium,
  formatFCFA,
  type ActivityClassKey,
} from '@/services/products.service';

const route = useRoute();
const product = ref<Product | null>(null);
const loading = ref(true);
const error = ref('');

const selectedClass = ref<ActivityClassKey>('1');
const selectedFormula = ref<string | null>(null);

// Options par formulaId
const selectedOptions = reactive<Record<string, {
  option1: boolean;
  option2: { selected: boolean; dailyAmount: number } | null;
}>>({});

const activityClasses = [
  {
    key: '1' as ActivityClassKey,
    name: 'Classe 1 — Sédentaire',
    examples: 'Fonctionnaires, enseignants, professions libérales, employés de bureau',
    professions: 'Avocats, médecins, comptables, enseignants, secrétaires, agents administratifs…',
  },
  {
    key: '2' as ActivityClassKey,
    name: 'Classe 2 — Léger',
    examples: 'Commerciaux, conducteurs, agents de terrain, artisans légers',
    professions: "Vendeurs, livreurs, chauffeurs, coiffeurs, agents d'assurance…",
  },
  {
    key: '3' as ActivityClassKey,
    name: 'Classe 3 — Manuel',
    examples: 'Mécaniciens, électriciens, soudeurs, techniciens',
    professions: 'Mécaniciens auto, électriciens, plombiers, menuisiers, soudeurs…',
  },
  {
    key: '4' as ActivityClassKey,
    name: 'Classe 4 — Risqué',
    examples: 'BTP, mineurs, pompiers, pêcheurs en haute mer',
    professions: "Maçons, conducteurs d'engins, pompiers, carriers, pêcheurs en mer…",
  },
];

function productIcon(slug: string): string {
  const icons: Record<string, string> = {
    'individuel-accident': '🦺',
    'deces': '🕊️',
    'secupro': '💼',
    'home': '🏠',
  };
  return icons[slug] ?? '🛡️';
}

function initOptions(formulas: Formula[]) {
  formulas.forEach((f) => {
    selectedOptions[f.id] = { option1: false, option2: null };
  });
}

function toggleOption1(formulaId: string) {
  if (!selectedOptions[formulaId]) return;
  selectedOptions[formulaId].option1 = !selectedOptions[formulaId].option1;
}

function toggleOption2(formulaId: string, dailyAmount: number) {
  if (!selectedOptions[formulaId]) return;
  const current = selectedOptions[formulaId].option2;
  if (current?.selected && current.dailyAmount === dailyAmount) {
    selectedOptions[formulaId].option2 = null;
  } else {
    selectedOptions[formulaId].option2 = { selected: true, dailyAmount };
  }
}

function getTotalPremium(formula: Formula): number {
  const opts = selectedOptions[formula.id] ?? { option1: false, option2: null };
  return calculateTotalPremium(formula, selectedClass.value, opts);
}

async function loadProduct() {
  loading.value = true;
  error.value = '';
  try {
    const res = await productsService.getBySlug(route.params.slug as string);
    product.value = res.data;
    initOptions(res.data.formulas);
  } catch (e: any) {
    error.value = e.message || 'Produit introuvable';
  } finally {
    loading.value = false;
  }
}

onMounted(loadProduct);
</script>

<style scoped>
.product-page { background: var(--color-bg); min-height: 100vh; }

/* ── Hero ──────────────────────────────────────────────────────────────────── */
.product-hero {
  background: linear-gradient(135deg, var(--color-primary) 0%, #003580 100%);
  padding: var(--space-10) var(--space-6);
  border-bottom: 3px solid var(--accent);
}

.hero-inner { max-width: var(--content-max-width); margin: 0 auto; }

.btn-back-hero {
  display: inline-block;
  color: rgba(255,255,255,0.7);
  text-decoration: none;
  font-size: var(--text-sm);
  margin-bottom: var(--space-6);
  transition: color var(--transition-fast);
}

.btn-back-hero:hover { color: white; }

.product-hero-content {
  display: flex;
  align-items: center;
  gap: var(--space-5);
}

.product-hero-icon { font-size: 3rem; }

.product-hero-title {
  font-size: clamp(1.75rem, 3vw, 2.5rem);
  font-weight: var(--font-bold);
  color: white;
  margin-bottom: var(--space-2);
}

.product-hero-desc {
  color: rgba(255,255,255,0.8);
  font-size: var(--text-lg);
}

/* ── Section communes ──────────────────────────────────────────────────────── */
.section-inner { max-width: var(--content-max-width); margin: 0 auto; padding: 0 var(--space-6); }
.section-title { font-size: var(--text-2xl); font-weight: var(--font-bold); color: var(--color-text); margin-bottom: var(--space-2); }
.section-subtitle { color: var(--color-text-secondary); font-size: var(--text-base); margin-bottom: var(--space-8); }

/* ── Activity section ──────────────────────────────────────────────────────── */
.activity-section {
  padding: var(--space-12) 0;
  background: var(--color-surface);
  border-bottom: 1px solid var(--color-border);
}

.activity-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: var(--space-4);
}

.activity-card {
  text-align: left;
  padding: var(--space-4);
  border: 2px solid var(--color-border);
  border-radius: var(--radius-xl);
  background: var(--color-bg);
  cursor: pointer;
  transition: all var(--transition-fast);
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.activity-card:hover { border-color: var(--color-primary); }
.activity-card--active { border-color: var(--color-primary); background: var(--color-primary-light); }

.activity-class-badge {
  font-size: var(--text-xs);
  font-weight: var(--font-bold);
  color: var(--color-primary);
  text-transform: uppercase;
  letter-spacing: 0.08em;
}

.activity-class-name { font-size: var(--text-sm); font-weight: var(--font-semibold); color: var(--color-text); }
.activity-class-examples { font-size: var(--text-xs); color: var(--color-text-secondary); line-height: 1.5; }

/* ── Formulas ──────────────────────────────────────────────────────────────── */
.formulas-section { padding: var(--space-12) 0; }

.formulas-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: var(--space-6);
}

.formula-card {
  background: var(--color-surface);
  border: 2px solid var(--color-border);
  border-radius: var(--radius-2xl);
  overflow: hidden;
  display: flex;
  flex-direction: column;
  transition: all var(--transition-base);
}

.formula-card:hover { box-shadow: var(--shadow-lg); border-color: var(--accent); }
.formula-card--selected { border-color: var(--accent); }

.formula-header {
  padding: var(--space-5) var(--space-5) 0;
  border-top: 3px solid var(--accent);
}

.formula-name { font-size: var(--text-lg); font-weight: var(--font-bold); color: var(--color-text); }
.formula-desc { font-size: var(--text-xs); color: var(--color-text-secondary); margin-top: var(--space-1); }

.formula-price {
  padding: var(--space-4) var(--space-5);
  background: var(--color-bg);
  margin: var(--space-4) var(--space-5);
  border-radius: var(--radius-lg);
  text-align: center;
}

.price-amount { font-size: var(--text-2xl); font-weight: var(--font-bold); color: var(--accent); }
.price-label { font-size: var(--text-xs); color: var(--color-text-secondary); margin-top: var(--space-1); }

/* ── Guarantees ────────────────────────────────────────────────────────────── */
.guarantees-list { list-style: none; padding: 0 var(--space-5); margin: 0 0 var(--space-4); flex: 1; }

.guarantee-item {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-2) 0;
  border-bottom: 1px solid var(--color-border);
  font-size: var(--text-sm);
}

.guarantee-item:last-child { border-bottom: none; }
.guarantee-item--excluded { opacity: 0.45; }

.guarantee-check { font-size: var(--text-xs); font-weight: var(--font-bold); flex-shrink: 0; }
.guarantee-label { flex: 1; color: var(--color-text); }
.guarantee-amount { font-size: var(--text-xs); font-weight: var(--font-semibold); color: var(--color-text-secondary); }

/* ── Options ───────────────────────────────────────────────────────────────── */
.option-block {
  padding: var(--space-3) var(--space-5);
  border-top: 1px solid var(--color-border);
}

.option-label {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  font-size: var(--text-sm);
  color: var(--color-text);
  cursor: pointer;
}

.option-price { margin-left: auto; font-weight: var(--font-semibold); color: var(--accent); font-size: var(--text-xs); }
.option-title { font-size: var(--text-xs); font-weight: var(--font-semibold); color: var(--color-text-secondary); margin-bottom: var(--space-2); text-transform: uppercase; letter-spacing: 0.05em; }

.option-ij-grid { display: flex; flex-wrap: wrap; gap: var(--space-2); }

.option-ij-btn {
  flex: 1;
  min-width: 80px;
  padding: var(--space-2) var(--space-3);
  border: 1.5px solid var(--color-border);
  border-radius: var(--radius-lg);
  background: var(--color-bg);
  cursor: pointer;
  text-align: center;
  transition: all var(--transition-fast);
}

.option-ij-btn:hover { border-color: var(--accent); }
.option-ij-btn--active { border-color: var(--accent); background: var(--color-primary-light); }

.ij-amount { display: block; font-size: var(--text-xs); font-weight: var(--font-bold); color: var(--color-text); }
.ij-surcharge { display: block; font-size: var(--text-xs); color: var(--accent); }

/* ── Footer formule ────────────────────────────────────────────────────────── */
.formula-footer {
  padding: var(--space-4) var(--space-5);
  border-top: 1px solid var(--color-border);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
}

.formula-total { display: flex; flex-direction: column; }
.total-label { font-size: var(--text-xs); color: var(--color-text-secondary); }
.total-amount { font-size: var(--text-xl); font-weight: var(--font-bold); }

.btn-subscribe {
  padding: var(--space-3) var(--space-5);
  color: white;
  border-radius: var(--radius-lg);
  font-weight: var(--font-semibold);
  font-size: var(--text-sm);
  text-decoration: none;
  transition: opacity var(--transition-fast);
  flex-shrink: 0;
}

.btn-subscribe:hover { opacity: 0.88; }

/* ── Classes detail ────────────────────────────────────────────────────────── */
.classes-detail-section {
  padding: var(--space-12) 0;
  background: var(--color-surface);
  border-top: 1px solid var(--color-border);
}

.classes-table { display: flex; flex-direction: column; gap: var(--space-4); margin-top: var(--space-8); }

.class-row {
  display: flex;
  gap: var(--space-5);
  align-items: flex-start;
  padding: var(--space-4);
  background: var(--color-bg);
  border-radius: var(--radius-xl);
  border: 1px solid var(--color-border);
}

.class-badge {
  flex-shrink: 0;
  padding: var(--space-1) var(--space-3);
  background: var(--color-primary-light);
  color: var(--color-primary);
  border-radius: var(--radius-full);
  font-size: var(--text-xs);
  font-weight: var(--font-bold);
  white-space: nowrap;
}

.class-professions { font-size: var(--text-sm); color: var(--color-text-secondary); margin-top: var(--space-1); }

/* ── States ────────────────────────────────────────────────────────────────── */
.page-loader {
  display: flex;
  justify-content: center;
  padding: var(--space-16);
}

.spinner {
  width: 48px; height: 48px;
  border: 3px solid var(--color-border);
  border-top-color: var(--color-primary);
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin { to { transform: rotate(360deg); } }

.error-state {
  text-align: center;
  padding: var(--space-16);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-4);
}

.error-icon { font-size: 3rem; }
.btn-back {
  color: var(--color-primary);
  text-decoration: none;
  font-weight: var(--font-semibold);
}

@media (max-width: 640px) {
  .formulas-grid { grid-template-columns: 1fr; }
  .activity-grid { grid-template-columns: 1fr 1fr; }
}
</style>
