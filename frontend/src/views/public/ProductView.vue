<template>
  <div class="product-page">

    <!-- ── Loading ──────────────────────────────────────────────────────────── -->
    <div v-if="loading" class="page-loader"><div class="spinner" /></div>

    <!-- ── Error ────────────────────────────────────────────────────────────── -->
    <div v-else-if="error" class="error-state">
      <span style="font-size:3rem">⚠️</span>
      <p>{{ error }}</p>
      <RouterLink to="/" class="btn-back-link">← Retour à l'accueil</RouterLink>
    </div>

    <template v-else-if="product">

      <!-- ── Hero ─────────────────────────────────────────────────────────── -->
      <section class="product-hero" :style="{ '--accent': product.accentColor }">
        <div class="hero-inner">
          <RouterLink to="/" class="btn-back">← Retour</RouterLink>
          <div class="hero-content">
            <span class="hero-icon">{{ productIcon(product.slug) }}</span>
            <div>
              <h1 class="hero-title">{{ product.name }}</h1>
              <p class="hero-desc">{{ product.description }}</p>
            </div>
          </div>
        </div>
      </section>

      <!-- ── Steps bar ─────────────────────────────────────────────────────── -->
      <div class="steps-bar">
        <div class="steps-bar-inner">
          <div class="step" :class="{ active: currentStep === 1, done: currentStep > 1 }">
            <span class="step-num">{{ currentStep > 1 ? '✓' : '1' }}</span>
            Classe d'activité
          </div>
          <span class="step-sep">›</span>
          <div class="step" :class="{ active: currentStep === 2, done: currentStep > 2 }">
            <span class="step-num">2</span>
            Choisir une formule
          </div>
          <span class="step-sep">›</span>
          <div class="step" :class="{ active: currentStep === 3 }">
            <span class="step-num">3</span>
            Souscrire
          </div>
        </div>
      </div>

      <!-- ── Étape 1 — Sélection de la classe ─────────────────────────────── -->
      <section class="class-section" v-if="product.slug === 'individuel-accident' && !showFormulas">
        <div class="section-inner">
          <h2 class="step-title">Sélectionnez votre classe d'activité</h2>
          <p class="step-subtitle">
            La classe de risque est déterminée par votre activité professionnelle
            et impacte le montant de votre prime.
          </p>
          <div class="class-grid">
            <button
              v-for="cls in activityClasses"
              :key="cls.key"
              class="class-card"
              :class="{ 'class-card--selected': selectedClass === cls.key }"
              @click="selectClass(cls.key)"
            >
              <div class="class-card-top">
                <span class="class-num">Classe {{ cls.key }}</span>
                <span class="class-check" v-if="selectedClass === cls.key">✓</span>
              </div>
              <strong class="class-name">{{ cls.name }}</strong>
              <p class="class-examples">{{ cls.examples }}</p>
            </button>
          </div>
        </div>
      </section>

      <!-- ── Étape 2 — Formules (apparaît après sélection de classe) ────────── -->
      <Transition name="slide-up">
        <section class="formulas-section" v-if="showFormulas" id="formulas-section">
          <div class="section-inner">
            <button class="btn-step-back" @click="goBackToClass">← Modifier la classe</button>
            <h2 class="step-title" style="text-align:center">Choisissez votre formule</h2>
            <p class="step-subtitle" style="text-align:center">
              Tarifs pour la
              <strong style="color: var(--color-primary)">
                {{ activityClasses.find(c => c.key === selectedClass)?.name }}
              </strong>
            </p>
            <div class="formulas-grid">
              <div
                v-for="formula in product.formulas"
                :key="formula.id"
                class="formula-card"
                :style="{ '--accent': product.accentColor }"
              >
                <div class="formula-accent-bar" />
                <div class="formula-header">
                  <h3 class="formula-name">{{ formula.name }}</h3>
                  <p v-if="formula.description" class="formula-desc">{{ formula.description }}</p>
                </div>

                <!-- Prix de base selon la classe -->
                <div class="formula-price-box">
                  <div class="formula-price">{{ formatFCFA(getBasePremium(formula, selectedClass!)) }}</div>
                  <div class="formula-price-label">/ an · Classe {{ selectedClass }}</div>
                </div>

                <!-- Garanties -->
                <ul class="guarantees">
                  <li
                    v-for="g in (formula.guarantees as any[])"
                    :key="g.label"
                    class="guarantee-item"
                    :class="{ 'guarantee-item--no': !g.included }"
                  >
                    <span class="guarantee-check" :class="g.included ? 'check-ok' : 'check-no'">
                      {{ g.included ? '✓' : '✗' }}
                    </span>
                    <span class="guarantee-label">{{ g.label }}</span>
                    <span v-if="g.amount" class="guarantee-amount">{{ g.amount }}</span>
                  </li>
                </ul>

                <!-- Option 1 — Décès Toutes Causes -->
                <div v-if="formula.option1Surcharge" class="option-block">
                  <label class="option-row">
                    <input
                      type="checkbox"
                      :checked="getOpts(formula.id).option1"
                      @change="toggleOpt1(formula.id)"
                      :style="{ accentColor: product.accentColor }"
                    />
                    <span class="option-label">Décès Toutes Causes</span>
                    <span class="option-surcharge" :style="{ color: product.accentColor }">
                      +{{ formatFCFA(Number(formula.option1Surcharge)) }}/an
                    </span>
                  </label>
                </div>

                <!-- Option 2 — Indemnité Journalière -->
                <div v-if="formula.option2Surcharges?.length" class="option-block">
                  <p class="option-ij-title">Indemnité Journalière</p>
                  <div class="ij-btns">
                    <button
                      v-for="s in (formula.option2Surcharges as any[])"
                      :key="s.dailyAmount"
                      class="ij-btn"
                      :class="{ 'ij-btn--active': getOpts(formula.id).option2?.dailyAmount === s.dailyAmount }"
                      :style="getOpts(formula.id).option2?.dailyAmount === s.dailyAmount ? { borderColor: product.accentColor, background: product.accentColor + '15' } : {}"
                      @click="toggleOpt2(formula.id, s.dailyAmount)"
                    >
                      <span class="ij-daily">{{ formatFCFA(s.dailyAmount) }}/j</span>
                      <span class="ij-price" :style="{ color: product.accentColor }">
                        +{{ formatFCFA(s.byClass[selectedClass!]) }}/an
                      </span>
                    </button>
                  </div>
                </div>

                <!-- Total & CTA -->
                <div class="formula-footer">
                  <div class="formula-total">
                    <span class="total-label">Total annuel</span>
                    <span class="total-amount" :style="{ color: product.accentColor }">
                      {{ formatFCFA(getTotalPremium(formula)) }}
                    </span>
                  </div>
                  <RouterLink
                    :to="{ name: 'Subscription', params: { formulaId: formula.id }, query: { class: selectedClass } }"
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
      </Transition>


    </template>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, nextTick, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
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
const router = useRouter();
const product = ref<Product | null>(null);
const loading = ref(true);
const error = ref('');

// ── État flux étapes ──────────────────────────────────────────────────────
const selectedClass = ref<ActivityClassKey | null>(null);
const showFormulas = ref(false);
const currentStep = ref(1);

// Options par formulaId
const opts = reactive<Record<string, { option1: boolean; option2: { selected: boolean; dailyAmount: number } | null }>>({});

function getOpts(fid: string) {
  if (!opts[fid]) opts[fid] = { option1: false, option2: null };
  return opts[fid];
}

// ── Retour à la sélection de classe ──────────────────────────────────────
function goBackToClass() {
  showFormulas.value = false;
  selectedClass.value = null;
  currentStep.value = 1;
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ── Sélection de classe → affichage formules ──────────────────────────────
async function selectClass(key: ActivityClassKey) {
  selectedClass.value = key;
  currentStep.value = 2;

  if (!showFormulas.value) {
    showFormulas.value = true;
    await nextTick();
  }

  // Scroll vers les formules
  await nextTick();
  document.getElementById('formulas-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// ── Options ───────────────────────────────────────────────────────────────
function toggleOpt1(fid: string) {
  getOpts(fid).option1 = !getOpts(fid).option1;
}

function toggleOpt2(fid: string, dailyAmount: number) {
  const o = getOpts(fid);
  if (o.option2?.dailyAmount === dailyAmount) {
    o.option2 = null;
  } else {
    o.option2 = { selected: true, dailyAmount };
  }
}

function getTotalPremium(formula: Formula): number {
  if (!selectedClass.value) return 0;
  const o = getOpts(formula.id);
  return calculateTotalPremium(formula, selectedClass.value, o);
}

// ── Données ───────────────────────────────────────────────────────────────
const activityClasses = [
  { key: '1' as ActivityClassKey, name: 'Sédentaire / Libéral', examples: 'Fonctionnaires, enseignants, professions libérales, employés de bureau', professions: 'Avocats, médecins, comptables, enseignants, secrétaires, agents administratifs…' },
  { key: '2' as ActivityClassKey, name: 'Déplacements / Manuel léger', examples: 'Commerciaux, conducteurs, agents de terrain, artisans légers', professions: "Vendeurs, livreurs, chauffeurs, coiffeurs, agents d'assurance…" },
  { key: '3' as ActivityClassKey, name: 'Manuel avec outils dangereux', examples: 'Mécaniciens, électriciens, soudeurs, techniciens', professions: 'Mécaniciens auto, électriciens, plombiers, menuisiers, soudeurs…' },
  { key: '4' as ActivityClassKey, name: 'Activité à haut risque', examples: 'BTP, mineurs, pompiers, pêcheurs en haute mer', professions: "Maçons, conducteurs d'engins, pompiers, carriers, pêcheurs en mer…" },
];

function productIcon(slug: string): string {
  return ({ 'individuel-accident': '🦺', 'deces': '🕊️', 'secupro': '💼', 'home': '🏠', 'relax-sante': '🩺' } as any)[slug] ?? '🛡️';
}

async function loadProduct() {
  // ── Redirection pour Relax Santé vers le questionnaire ──
  const slug = route.params.slug as string;
  if (slug === 'relax-sante') {
    router.replace({ name: 'HealthQuestionnaire' });
    return;
  }

  loading.value = true;
  error.value = '';
  try {
    const res = await productsService.getBySlug(slug);
    product.value = res.data;
    res.data.formulas.forEach((f: Formula) => {
      opts[f.id] = { option1: false, option2: null };
    });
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

/* ── Hero ─────────────────────────────────────────────────────────────────── */
.product-hero {
  background: linear-gradient(135deg, var(--color-primary) 0%, #003580 100%);
  padding: var(--space-10) var(--space-6);
  border-bottom: 4px solid var(--accent);
}
.hero-inner { max-width: var(--content-max-width); margin: 0 auto; }
.btn-back { display: inline-flex; align-items: center; gap: 6px; color: rgba(255,255,255,0.7); text-decoration: none; font-size: var(--text-sm); font-weight: var(--font-semibold); margin-bottom: var(--space-6); transition: color .2s; }
.btn-back:hover { color: white; }
.hero-content { display: flex; align-items: center; gap: var(--space-5); }
.hero-icon { font-size: 3rem; }
.hero-title { font-size: clamp(1.75rem, 3vw, 2.5rem); font-weight: var(--font-bold); color: white; margin-bottom: var(--space-2); }
.hero-desc { color: rgba(255,255,255,0.8); font-size: var(--text-lg); }

/* ── Steps bar ────────────────────────────────────────────────────────────── */
.steps-bar { background: var(--color-surface); border-bottom: 1px solid var(--color-border); padding: 0 var(--space-6); }
.steps-bar-inner { max-width: var(--content-max-width); margin: 0 auto; display: flex; align-items: center; height: 56px; }
.step { display: flex; align-items: center; gap: var(--space-2); padding: 0 var(--space-5); height: 100%; font-size: var(--text-sm); font-weight: var(--font-semibold); color: var(--color-text-secondary); border-bottom: 3px solid transparent; }
.step.active { color: var(--color-primary); border-bottom-color: var(--color-primary); }
.step.done { color: var(--color-text-secondary); }
.step-num { width: 24px; height: 24px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 0.72rem; font-weight: var(--font-bold); background: var(--color-border); color: var(--color-text-secondary); flex-shrink: 0; }
.step.active .step-num { background: var(--color-primary); color: white; }
.step.done .step-num { background: #22C55E; color: white; }
.step-sep { color: var(--color-border); font-size: 1.2rem; padding: 0 var(--space-1); }

/* ── Section common ───────────────────────────────────────────────────────── */
.section-inner { max-width: var(--content-max-width); margin: 0 auto; padding: 0 var(--space-6); }
.step-title { font-size: var(--text-2xl); font-weight: var(--font-bold); color: var(--color-text); margin-bottom: var(--space-2); }
.step-subtitle { color: var(--color-text-secondary); font-size: var(--text-base); margin-bottom: var(--space-10); }

/* ── Class section ────────────────────────────────────────────────────────── */
.class-section { padding: var(--space-12) var(--space-6); }
.class-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(230px, 1fr)); gap: var(--space-4); }
.class-card { text-align: left; padding: var(--space-5); border: 2px solid var(--color-border); border-radius: var(--radius-xl); background: var(--color-surface); cursor: pointer; transition: all .2s; display: flex; flex-direction: column; gap: var(--space-2); font-family: inherit; }
.class-card:hover { border-color: var(--color-primary); box-shadow: 0 4px 16px rgba(0,75,156,0.1); transform: translateY(-2px); }
.class-card--selected { border-color: var(--color-primary); background: var(--color-primary-light); }
.class-card-top { display: flex; justify-content: space-between; align-items: center; }
.class-num { font-size: var(--text-xs); font-weight: var(--font-bold); color: var(--color-primary); text-transform: uppercase; letter-spacing: .1em; }
.class-check { width: 22px; height: 22px; border-radius: 50%; background: var(--color-primary); color: white; display: flex; align-items: center; justify-content: center; font-size: 0.72rem; font-weight: var(--font-bold); }
.class-name { font-size: var(--text-sm); font-weight: var(--font-bold); color: var(--color-text); }
.class-examples { font-size: var(--text-xs); color: var(--color-text-secondary); line-height: 1.5; }

/* ── Formulas section ─────────────────────────────────────────────────────── */
.formulas-section { padding: var(--space-12) var(--space-6); background: var(--color-bg); border-top: 1px solid var(--color-border); }
.formulas-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: var(--space-4); max-width: 100%; margin: 0 auto; }

@media (max-width: 1200px) {
  .formulas-grid { grid-template-columns: repeat(3, 1fr); }
}

@media (max-width: 768px) {
  .formulas-grid { grid-template-columns: repeat(2, 1fr); }
}

@media (max-width: 480px) {
  .formulas-grid { grid-template-columns: 1fr; }
}

/* ── Transition ───────────────────────────────────────────────────────────── */
.slide-up-enter-active { transition: all .45s cubic-bezier(.16,1,.3,1); }
.slide-up-enter-from { opacity: 0; transform: translateY(30px); }
.slide-up-enter-to { opacity: 1; transform: translateY(0); }

/* ── Formula card ─────────────────────────────────────────────────────────── */
.formula-card { background: var(--color-surface); border: 2px solid var(--color-border); border-radius: var(--radius-2xl); overflow: hidden; display: flex; flex-direction: column; transition: all .25s; }
.formula-card:hover { box-shadow: var(--shadow-lg); border-color: var(--accent); }
.formula-accent-bar { height: 4px; background: var(--accent); }
.formula-header { padding: var(--space-5) var(--space-5) 0; }
.formula-name { font-size: var(--text-lg); font-weight: var(--font-bold); color: var(--color-text); margin-bottom: var(--space-1); }
.formula-desc { font-size: var(--text-xs); color: var(--color-text-secondary); line-height: 1.5; }
.formula-price-box { margin: var(--space-4) var(--space-5); background: var(--color-bg); border-radius: var(--radius-lg); padding: var(--space-4); text-align: center; }
.formula-price { font-size: var(--text-2xl); font-weight: var(--font-bold); color: var(--accent); }
.formula-price-label { font-size: var(--text-xs); color: var(--color-text-secondary); margin-top: var(--space-1); }

/* ── Guarantees ───────────────────────────────────────────────────────────── */
.guarantees { list-style: none; padding: 0 var(--space-5); flex: 1; }
.guarantee-item { display: flex; align-items: flex-start; gap: var(--space-2); padding: var(--space-2) 0; border-bottom: 1px solid var(--color-border); font-size: var(--text-sm); }
.guarantee-item:last-child { border-bottom: none; }
.guarantee-item--no { opacity: 0.45; }
.guarantee-check { width: 18px; height: 18px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 0.65rem; font-weight: var(--font-bold); flex-shrink: 0; margin-top: 1px; }
.check-ok { background: #DCFCE7; color: #16A34A; }
.check-no { background: var(--color-border); color: var(--color-text-secondary); }
.guarantee-label { flex: 1; color: var(--color-text); }
.guarantee-amount { font-weight: var(--font-semibold); color: var(--color-text-secondary); font-size: var(--text-xs); white-space: nowrap; }

/* ── Options ──────────────────────────────────────────────────────────────── */
.option-block { padding: var(--space-3) var(--space-5); border-top: 1px solid var(--color-border); }
.option-row { display: flex; align-items: center; gap: var(--space-2); font-size: var(--text-sm); cursor: pointer; }
.option-label { flex: 1; font-weight: var(--font-semibold); color: var(--color-text); }
.option-surcharge { font-weight: var(--font-bold); font-size: var(--text-xs); white-space: nowrap; }
.option-ij-title { font-size: var(--text-xs); font-weight: var(--font-bold); color: var(--color-text-secondary); text-transform: uppercase; letter-spacing: .08em; margin-bottom: var(--space-2); }
.ij-btns { display: flex; flex-wrap: wrap; gap: var(--space-2); }
.ij-btn { padding: var(--space-2) var(--space-3); border: 1.5px solid var(--color-border); border-radius: var(--radius-lg); background: var(--color-bg); cursor: pointer; font-family: inherit; text-align: center; transition: all .15s; }
.ij-daily { display: block; font-size: var(--text-xs); font-weight: var(--font-bold); color: var(--color-text); }
.ij-price { display: block; font-size: var(--text-xs); }

/* ── Footer formule ───────────────────────────────────────────────────────── */
.formula-footer { padding: var(--space-4) var(--space-5); border-top: 1px solid var(--color-border); display: flex; align-items: center; justify-content: space-between; gap: var(--space-3); }
.formula-total { display: flex; flex-direction: column; }
.total-label { font-size: var(--text-xs); color: var(--color-text-secondary); }
.total-amount { font-size: var(--text-xl); font-weight: var(--font-bold); }
.btn-subscribe { padding: var(--space-3) var(--space-5); border-radius: var(--radius-lg); color: white; font-weight: var(--font-bold); font-size: var(--text-sm); text-decoration: none; cursor: pointer; border: none; font-family: inherit; transition: opacity .2s; flex-shrink: 0; }
.btn-subscribe:hover { opacity: 0.88; }

/* ── Step back button ─────────────────────────────────────────────────────── */
.btn-step-back { display: inline-flex; align-items: center; gap: 6px; background: none; border: none; color: var(--color-text-secondary); font-size: var(--text-sm); font-weight: var(--font-semibold); cursor: pointer; font-family: inherit; padding: 0; margin-bottom: var(--space-4); transition: color .2s; }
.btn-step-back:hover { color: var(--color-primary); }

/* ── Classes détail ───────────────────────────────────────────────────────── */
.classes-detail { padding: var(--space-12) var(--space-6); background: var(--color-surface); border-top: 1px solid var(--color-border); }
.classes-table { display: flex; flex-direction: column; gap: var(--space-3); margin-top: var(--space-8); }
.class-row { display: flex; gap: var(--space-4); align-items: flex-start; background: var(--color-bg); border-radius: var(--radius-xl); border: 1px solid var(--color-border); padding: var(--space-4) var(--space-5); }
.class-badge { flex-shrink: 0; padding: var(--space-1) var(--space-3); background: var(--color-primary-light); color: var(--color-primary); border-radius: var(--radius-full); font-size: var(--text-xs); font-weight: var(--font-bold); white-space: nowrap; }
.class-row strong { font-size: var(--text-sm); font-weight: var(--font-bold); color: var(--color-text); display: block; margin-bottom: var(--space-1); }
.class-row p { font-size: var(--text-sm); color: var(--color-text-secondary); }

/* ── States ───────────────────────────────────────────────────────────────── */
.page-loader { display: flex; justify-content: center; padding: var(--space-16); }
.spinner { width: 48px; height: 48px; border: 3px solid var(--color-border); border-top-color: var(--color-primary); border-radius: 50%; animation: spin .8s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }
.error-state { text-align: center; padding: var(--space-16); display: flex; flex-direction: column; align-items: center; gap: var(--space-4); }
.btn-back-link { color: var(--color-primary); text-decoration: none; font-weight: var(--font-semibold); }

@media (max-width: 640px) {
  .class-grid { grid-template-columns: 1fr 1fr; }
  .formulas-grid { grid-template-columns: 1fr; }
  .steps-bar-inner { overflow-x: auto; }
  .step { white-space: nowrap; font-size: var(--text-xs); padding: 0 var(--space-3); }
}
</style>
