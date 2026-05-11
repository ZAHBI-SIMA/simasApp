<template>
  <div class="product-page">

    <!-- ── Loading ──────────────────────────────────────────────────────────── -->
    <div v-if="loading" class="page-loader"><div class="spinner" /></div>

    <!-- ── Error ────────────────────────────────────────────────────────────── -->
    <div v-else-if="error" class="error-state">
      <span style="font-size:3rem">⚠️</span>
      <p>{{ error }}</p>
      <RouterLink :to="`/produits/${route.params.slug}`" class="btn-back-link">← Retour au produit</RouterLink>
    </div>

    <template v-else-if="product">

      <!-- ── Hero ─────────────────────────────────────────────────────────── -->
      <section class="product-hero" :style="{ '--accent': product.accentColor }">
        <div class="hero-inner">
          <RouterLink :to="`/produits/${route.params.slug}`" class="btn-back">← Retour</RouterLink>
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
          <!-- Étape "Classe" (Individuel Accident) ou "Couverture" (RelaxSanté) -->
          <template v-if="product.slug === 'individuel-accident' || isHealthProduct">
            <div class="step" :class="{ active: currentStep === 1, done: currentStep > 1 }">
              <span class="step-num">{{ currentStep > 1 ? '✓' : '1' }}</span>
              <span class="step-label">{{ isHealthProduct ? 'Couverture' : "Classe d'activité" }}</span>
            </div>
            <span class="step-sep">›</span>
          </template>
          <div class="step" :class="{ active: currentStep === 2, done: currentStep > 2 }">
            <span class="step-num">{{ (product.slug === 'individuel-accident' || isHealthProduct) ? '2' : '1' }}</span>
            <span class="step-label">Choisir une formule</span>
          </div>
          <span class="step-sep">›</span>
          <div class="step" :class="{ active: currentStep === 3 }">
            <span class="step-num">{{ (product.slug === 'individuel-accident' || isHealthProduct) ? '3' : '2' }}</span>
            <span class="step-label">Souscrire</span>
          </div>
        </div>
      </div>

      <!-- ── Étape 1 — Sélection de la classe (Individuel Accident) ──────────── -->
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

      <!-- ── Étape 1 — Sélection de la couverture (RelaxSanté) ─────────────── -->
      <section class="class-section coverage-section" v-if="isHealthProduct && !showFormulas">
        <div class="section-inner">
          <h2 class="step-title">Combien de personnes souhaitez-vous assurer ?</h2>
          <p class="step-subtitle">
            Les formules disponibles et leurs tarifs s'adaptent à votre situation familiale.
          </p>
          <div class="coverage-grid">
            <button
              v-for="cov in coverageTypes"
              :key="cov.key"
              class="coverage-card"
              :class="{ 'coverage-card--selected': selectedClass === cov.key }"
              @click="selectClass(cov.key)"
            >
              <span class="coverage-icon">{{ cov.icon }}</span>
              <div class="coverage-body">
                <strong class="coverage-name">{{ cov.name }}</strong>
                <span class="coverage-subtitle">{{ cov.subtitle }}</span>
              </div>
              <span class="coverage-check" v-if="selectedClass === cov.key">✓</span>
            </button>
          </div>

          <!-- Bannière enfants supplémentaires -->
          <div class="extra-child-notice">
            <span class="extra-child-icon">👶</span>
            <div class="extra-child-body">
              <p class="extra-child-title">Enfants supplémentaires</p>
              <p class="extra-child-desc">
                Pour chaque formule choisie, vous avez la possibilité d'ajouter des enfants
                supplémentaires lors de la souscription. Chaque ajout, entièrement
                <strong>optionnel</strong>, représente une majoration sur la prime.
              </p>
            </div>
          </div>
        </div>
      </section>

      <!-- ── Étape 2 — Formules ─────────────────────────────────────────────── -->
      <Transition name="slide-up">
        <section class="formulas-section" v-if="showFormulas" id="formulas-section">
          <div class="section-inner">
            <!-- Bouton retour (Accident = modifier classe, Santé = modifier couverture) -->
            <button
              v-if="product.slug === 'individuel-accident' || isHealthProduct"
              class="btn-step-back"
              @click="goBackToClass"
            >
              ← {{ isHealthProduct ? 'Modifier la couverture' : 'Modifier la classe' }}
            </button>

            <h2 class="step-title" style="text-align:center">Choisissez votre formule</h2>

            <!-- Sous-titre contextuel -->
            <p class="step-subtitle" style="text-align:center">
              <template v-if="isHealthProduct">
                Formules disponibles pour la couverture
                <strong :style="{ color: product.accentColor }">
                  {{ coverageTypes.find(c => c.key === selectedClass)?.name }}
                </strong>
                — {{ coverageTypes.find(c => c.key === selectedClass)?.subtitle }}
              </template>
              <template v-else-if="product.slug === 'individuel-accident'">
                Tarifs pour la
                <strong style="color: var(--color-primary)">
                  {{ activityClasses.find(c => c.key === selectedClass)?.name }}
                </strong>
              </template>
            </p>

            <div class="formulas-grid">
              <div
                v-for="formula in visibleFormulas"
                :key="formula.id"
                class="formula-card"
                :style="{ '--accent': product.accentColor }"
              >
                <div class="formula-accent-bar" />
                <div class="formula-header">
                  <h3 class="formula-name">{{ formula.name }}</h3>
                  <p v-if="formula.description" class="formula-desc">{{ formula.description }}</p>
                </div>

                <!-- Prix de base selon la classe / couverture -->
                <div class="formula-price-box">
                  <div class="formula-price">{{ formatFCFA(getBasePremium(formula, selectedClass!)) }}</div>
                  <div class="formula-price-label">
                    {{ isTravelProduct ? '/ voyage' : '/ an' }}
                    <span v-if="!isHealthProduct && !isTravelProduct"> · Classe {{ selectedClass }}</span>
                    <span v-if="isHealthProduct"> · {{ (formula.guarantees as any[]).length }} garanties</span>
                  </div>
                </div>

                <!-- Garanties sélectionnables — catégories (santé) -->
                <div v-if="isCategorized(formula)" class="guarantee-cats">
                  <div
                    v-for="cat in (formula.guarantees as any[])"
                    :key="cat.code ?? cat.category"
                    class="guarantee-cat"
                    :class="{ 'guarantee-cat--selected': isCatSelected(formula.id, cat.code ?? cat.category) }"
                    :style="isCatSelected(formula.id, cat.code ?? cat.category)
                      ? { borderColor: product.accentColor, background: product.accentColor + '0c' }
                      : {}"
                    @click="toggleCategory(formula.id, cat.code ?? cat.category)"
                  >
                    <div
                      class="guarantee-cat-header"
                      :style="{ borderLeftColor: isCatSelected(formula.id, cat.code ?? cat.category) ? product.accentColor : 'var(--color-border)' }"
                    >
                      <input
                        type="checkbox"
                        :checked="isCatSelected(formula.id, cat.code ?? cat.category)"
                        @click.stop
                        :style="{ accentColor: product.accentColor }"
                        class="cat-checkbox"
                      />
                      <span class="guarantee-cat-icon">{{ catIcon(cat.category) }}</span>
                      <span class="guarantee-cat-name">{{ cat.category }}</span>
                      <span v-if="cat.requiresQuestionnaire" class="cat-questionnaire-badge" title="Questionnaire médical requis">📋</span>
                      <span
                        class="guarantee-cat-price"
                        :style="{ color: isCatSelected(formula.id, cat.code ?? cat.category) ? product.accentColor : 'var(--color-text-secondary)' }"
                      >
                        +{{ formatFCFA(getCategoryPrice(formula)) }}/an
                      </span>
                      <span class="guarantee-cat-rate">{{ cat.coverageRate }}</span>
                    </div>
                    <!-- Items de la garantie -->
                    <ul v-if="cat.items?.length" class="guarantee-cat-items">
                      <li v-for="item in cat.items" :key="item" class="guarantee-cat-item">
                        <span class="g-dot" :style="{ background: product.accentColor }"></span>
                        {{ item }}
                      </li>
                    </ul>
                    <p v-else-if="cat.description" class="guarantee-cat-desc">{{ cat.description }}</p>
                  </div>
                </div>

                <!-- Garanties — format plat (autres produits) -->
                <ul v-else class="guarantees">
                  <li
                    v-for="g in (formula.guarantees as any[])"
                    :key="g.label"
                    class="guarantee-item"
                    :class="{ 'guarantee-item--no': !g.included }"
                  >
                    <span class="guarantee-check" :class="g.included ? 'check-ok' : 'check-no'">
                      {{ g.included ? '✓' : '✗' }}
                    </span>
                    <div class="guarantee-body">
                      <span class="guarantee-label">{{ g.label }}</span>
                      <span v-if="g.amount" class="guarantee-amount">{{ g.amount }}</span>
                    </div>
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
                    <span class="total-label">
                      {{ isTravelProduct ? 'Total par voyage' : 'Total annuel' }}
                      <span v-if="isHealthProduct" class="total-cats-count">
                        ({{ getCats(formula.id).length }}/{{ (formula.guarantees as any[]).length }})
                      </span>
                    </span>
                    <span class="total-amount" :style="{ color: product.accentColor }">
                      {{ formatFCFA(getTotalPremium(formula)) }}
                    </span>
                  </div>
                  <RouterLink
                    :to="subscribeLink(formula)"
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

// ── Produit santé ─────────────────────────────────────────────────────────
const isHealthProduct = computed(() => product.value?.slug === 'relax-sante');
const isTravelProduct = computed(() => product.value?.slug === 'voyage');

/** Couvertures disponibles pour RelaxSanté */
const coverageTypes = [
  { key: '1' as ActivityClassKey, icon: '👤', name: 'Individuelle', subtitle: '1 personne' },
  { key: '2' as ActivityClassKey, icon: '👫', name: 'Duo',          subtitle: '2 personnes — couple' },
  { key: '3' as ActivityClassKey, icon: '👨‍👩‍👧‍👦', name: 'Famille',      subtitle: '5 personnes — couple + 3 enfants' },
];

/**
 * Formules affichées dans la grille, filtrées + triées selon la couverture sélectionnée.
 * Pour RelaxSanté :
 *  - on n'affiche que les formules dont le prix est > 0 pour la couverture courante
 *    (Confort & VIP ont pricingGrid['1'] = 0 → masqués en Individuelle/Duo)
 *  - on force l'ordre : Essentiel → Équilibre → Confort → VIP
 */
const HEALTH_FORMULA_ORDER = [
  'relax-sante-essentiel',
  'relax-sante-equilibre',
  'relax-sante-confort',
  'relax-sante-vip',
];

const visibleFormulas = computed(() => {
  if (!product.value) return [];
  if (!isHealthProduct.value) return product.value.formulas;

  const key = selectedClass.value ?? '1';
  return [...product.value.formulas]
    .filter((f) => ((f.pricingGrid as Record<string, number>)[key] ?? 0) > 0)
    .sort((a, b) => {
      const ai = HEALTH_FORMULA_ORDER.indexOf(a.id);
      const bi = HEALTH_FORMULA_ORDER.indexOf(b.id);
      return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi);
    });
});

// Options par formulaId
const opts = reactive<Record<string, { option1: boolean; option2: { selected: boolean; dailyAmount: number } | null }>>({});

// ── Catégories de garanties sélectionnables (RelaxSanté — 9 catégories) ───
const selectedCategories = reactive<Record<string, string[]>>({});

function getCats(fid: string): string[] {
  if (!selectedCategories[fid]) selectedCategories[fid] = [];
  return selectedCategories[fid];
}

function isCatSelected(fid: string, code: string): boolean {
  return getCats(fid).includes(code);
}

function toggleCategory(fid: string, code: string) {
  const cats = getCats(fid);
  const idx = cats.indexOf(code);
  if (idx >= 0) cats.splice(idx, 1);
  else cats.push(code);
}

function getCategoryPrice(formula: Formula): number {
  if (!selectedClass.value) return 0;
  const total = (formula.guarantees as any[]).length || 9;
  return Math.round(getBasePremium(formula, selectedClass.value) / total);
}

function getHealthTotal(formula: Formula): number {
  if (!selectedClass.value) return 0;
  const total = (formula.guarantees as any[]).length || 9;
  const count = getCats(formula.id).length;
  if (count === 0) return 0;
  if (count === total) return getBasePremium(formula, selectedClass.value);
  return Math.round(count * getBasePremium(formula, selectedClass.value) / total);
}

function subscribeLink(formula: Formula) {
  const query: Record<string, string> = { class: selectedClass.value! };
  if (isHealthProduct.value) {
    const cats = getCats(formula.id);
    query.cats = cats.join(',');
    // Nb de garanties sélectionnées pour affichage côté souscription
    query.catsCount = String(cats.length);
  }
  // Transmettre le code d'affiliation dans l'URL pour qu'il reste
  // accessible même si l'utilisateur ouvre un nouvel onglet
  const ref = sessionStorage.getItem('distributeurRef');
  if (ref) query.ref = ref;
  return { name: 'Subscription', params: { formulaId: formula.id }, query };
}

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
  if (isHealthProduct.value) return getHealthTotal(formula);
  const o = getOpts(formula.id);
  return calculateTotalPremium(formula, selectedClass.value, o);
}

// ── Helpers garanties catégorisées ────────────────────────────────────────
function isCategorized(formula: Formula): boolean {
  const first = (formula.guarantees as any[])?.[0];
  return first && typeof first.category === 'string' && Array.isArray(first.items);
}

function catIcon(category: string): string {
  const icons: Record<string, string> = {
    'Diagnostic':                   '🔬',
    'Soins':                        '💊',
    'Soins ambulatoires':           '💊',
    'Hospitalisation':              '🏥',
    'Maternité':                    '🤱',
    'Chirurgies':                   '🩺',
    'Dentisterie & Ophtalmologie':  '🦷',
    'Maladies chroniques':          '📋',
    'Transports':                   '🚑',
    'Vaccins':                      '💉',
  };
  return icons[category] ?? '✅';
}

// ── Données ───────────────────────────────────────────────────────────────
const activityClasses = [
  { key: '1' as ActivityClassKey, name: 'Sédentaire / Libéral', examples: 'Fonctionnaires, enseignants, professions libérales, employés de bureau', professions: 'Avocats, médecins, comptables, enseignants, secrétaires, agents administratifs…' },
  { key: '2' as ActivityClassKey, name: 'Déplacements / Manuel léger', examples: 'Commerciaux, conducteurs, agents de terrain, artisans légers', professions: "Vendeurs, livreurs, chauffeurs, coiffeurs, agents d'assurance…" },
  { key: '3' as ActivityClassKey, name: 'Manuel avec outils dangereux', examples: 'Mécaniciens, électriciens, soudeurs, techniciens', professions: 'Mécaniciens auto, électriciens, plombiers, menuisiers, soudeurs…' },
  { key: '4' as ActivityClassKey, name: 'Activité à haut risque', examples: 'BTP, mineurs, pompiers, pêcheurs en haute mer', professions: "Maçons, conducteurs d'engins, pompiers, carriers, pêcheurs en mer…" },
];

function productIcon(slug: string): string {
  return ({ 'individuel-accident': '🦺', 'deces': '🕊️', 'secupro': '💼', 'home': '🏠', 'relax-sante': '🩺', 'voyage': '✈️' } as any)[slug] ?? '🛡️';
}

async function loadProduct() {
  const slug = route.params.slug as string;

  // ── Capture du lien d'affiliation ─────────────────────────────────────
  // Si un code distributeur est passé en ?ref=CODE, on le sauvegarde dans
  // sessionStorage pour le retrouver lors de la souscription.
  const refCode = route.query.ref as string | undefined;
  if (refCode) {
    sessionStorage.setItem('distributeurRef', refCode);
  }

  loading.value = true;
  error.value = '';
  try {
    const res = await productsService.getBySlug(slug);
    product.value = res.data;
    res.data.formulas.forEach((f: Formula) => {
      opts[f.id] = { option1: false, option2: null };
      if (res.data.slug === 'relax-sante') {
        // Pré-sélectionner toutes les garanties par défaut (code ou category comme clé)
        selectedCategories[f.id] = (f.guarantees as any[])
          .map((g: any) => (g.code ?? g.category) as string)
          .filter(Boolean);
      }
    });

    // Si un type de ménage est passé en query (?coverage=1/2/3), sauter à l'étape 2
    const coverageQuery = route.query.coverage as string | undefined;
    if (coverageQuery && ['1', '2', '3'].includes(coverageQuery)) {
      selectedClass.value = coverageQuery as ActivityClassKey;
      showFormulas.value = true;
      currentStep.value = 2;
    } else if (slug !== 'individuel-accident' && slug !== 'relax-sante') {
      selectedClass.value = '1';
      showFormulas.value = true;
      currentStep.value = 2;
    }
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

/* ── Coverage section (RelaxSanté) ───────────────────────────────────────── */
.coverage-section { background: #F0FDFA; }
.coverage-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: var(--space-5); max-width: 820px; margin: 0 auto; }
.coverage-card {
  display: flex; align-items: center; gap: var(--space-4);
  padding: var(--space-6) var(--space-7);
  border: 2px solid #CCFBF1; border-radius: var(--radius-2xl);
  background: white; cursor: pointer; font-family: inherit;
  transition: all .2s; text-align: left; position: relative;
}
.coverage-card:hover { border-color: #14B8A6; box-shadow: 0 6px 24px rgba(20,184,166,.15); transform: translateY(-3px); }
.coverage-card--selected { border-color: #14B8A6; background: #F0FDFA; box-shadow: 0 6px 24px rgba(20,184,166,.2); }
.coverage-icon { font-size: 2.5rem; flex-shrink: 0; }
.coverage-body { display: flex; flex-direction: column; gap: 4px; flex: 1; }
.coverage-name { font-size: var(--text-lg); font-weight: var(--font-bold); color: var(--color-text); }
.coverage-subtitle { font-size: var(--text-sm); color: var(--color-text-secondary); }
.coverage-check { width: 26px; height: 26px; border-radius: 50%; background: #14B8A6; color: white; display: flex; align-items: center; justify-content: center; font-size: 0.75rem; font-weight: var(--font-bold); flex-shrink: 0; }

@media (max-width: 768px) {
  .coverage-grid { grid-template-columns: 1fr; }
}

/* ── Bannière enfants supplémentaires ─────────────────────────────────────── */
.extra-child-notice {
  display: flex; align-items: flex-start; gap: var(--space-4);
  margin-top: var(--space-6);
  padding: var(--space-4) var(--space-5);
  background: #FFFBEB; border: 1.5px solid #FCD34D;
  border-radius: var(--radius-xl);
  max-width: 820px; margin-left: auto; margin-right: auto;
}
.extra-child-icon { font-size: 1.6rem; flex-shrink: 0; margin-top: 2px; }
.extra-child-body { flex: 1; }
.extra-child-title { font-size: var(--text-sm); font-weight: var(--font-bold); color: #92400E; margin-bottom: var(--space-1); }
.extra-child-desc { font-size: var(--text-sm); color: #78350F; line-height: 1.6; margin: 0; }
.extra-child-price { color: #B45309; }

/* ── Formulas section ─────────────────────────────────────────────────────── */
.formulas-section { padding: var(--space-12) var(--space-4); background: var(--color-bg); border-top: 1px solid var(--color-border); }
.formulas-section .section-inner { max-width: 1400px; padding: 0 var(--space-4); margin: 0 auto; }
.formulas-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: var(--space-5);
}

/* ── Transition ───────────────────────────────────────────────────────────── */
.slide-up-enter-active { transition: all .45s cubic-bezier(.16,1,.3,1); }
.slide-up-enter-from { opacity: 0; transform: translateY(30px); }
.slide-up-enter-to { opacity: 1; transform: translateY(0); }

/* ── Formula card ─────────────────────────────────────────────────────────── */
.formula-card { background: var(--color-surface); border: 2px solid var(--color-border); border-radius: var(--radius-2xl); overflow: hidden; display: flex; flex-direction: column; transition: all .25s; }
.formula-card:hover { box-shadow: var(--shadow-lg); border-color: var(--accent); }
.formula-accent-bar { height: 4px; background: var(--accent); }
.formula-header { padding: var(--space-6) var(--space-6) 0; }
.formula-name { font-size: var(--text-lg); font-weight: var(--font-bold); color: var(--color-text); margin-bottom: var(--space-1); }
.formula-desc { font-size: var(--text-xs); color: var(--color-text-secondary); line-height: 1.5; }
.formula-price-box { margin: var(--space-5) var(--space-6); background: var(--color-bg); border-radius: var(--radius-lg); padding: var(--space-5); text-align: center; }
.formula-price { font-size: var(--text-2xl); font-weight: var(--font-bold); color: var(--accent); }
.formula-price-label { font-size: var(--text-xs); color: var(--color-text-secondary); margin-top: var(--space-1); }

/* ── Guarantees — format plat ─────────────────────────────────────────────── */
.guarantees { list-style: none; padding: 0 var(--space-6); flex: 1; }
.guarantee-item { display: flex; align-items: flex-start; gap: var(--space-2); padding: var(--space-2) 0; border-bottom: 1px solid var(--color-border); font-size: var(--text-sm); }
.guarantee-item:last-child { border-bottom: none; }
.guarantee-item--no { opacity: 0.45; }
.guarantee-check { width: 18px; height: 18px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 0.65rem; font-weight: var(--font-bold); flex-shrink: 0; margin-top: 1px; }
.check-ok { background: #DCFCE7; color: #16A34A; }
.check-no { background: var(--color-border); color: var(--color-text-secondary); }
.guarantee-body { flex: 1; display: flex; flex-direction: column; gap: 3px; }
.guarantee-label { color: var(--color-text); line-height: 1.45; }
.guarantee-amount { font-weight: var(--font-semibold); color: var(--color-text-secondary); font-size: var(--text-xs); line-height: 1.5; word-break: break-word; }

/* ── Guarantees — 9 catégories sélectionnables (santé) ───────────────────── */
.guarantee-cats { display: flex; flex-direction: column; gap: var(--space-2); padding: 0 var(--space-4) var(--space-2); flex: 1; }
.guarantee-cat {
  border: 1px solid var(--color-border); border-radius: var(--radius-lg); overflow: hidden;
  cursor: pointer; user-select: none;
  transition: border-color .15s, background .15s;
}
.guarantee-cat:hover { border-color: var(--color-primary); }
.guarantee-cat-header {
  display: flex; align-items: center; gap: var(--space-2);
  padding: var(--space-2) var(--space-3);
  background: transparent;
  border-left: 4px solid;
}
.cat-checkbox { width: 15px; height: 15px; flex-shrink: 0; pointer-events: none; }
.guarantee-cat-icon { font-size: 1rem; flex-shrink: 0; }
.guarantee-cat-name { font-size: var(--text-xs); font-weight: var(--font-bold); color: var(--color-text); flex: 1; }
.cat-questionnaire-badge { font-size: 0.75rem; flex-shrink: 0; }
.guarantee-cat-price {
  font-size: var(--text-xs); font-weight: var(--font-bold);
  white-space: nowrap; transition: color .15s;
}
.guarantee-cat-rate {
  font-size: 0.65rem; font-weight: var(--font-semibold);
  color: var(--color-text-secondary);
  background: var(--color-border); padding: 2px 5px; border-radius: var(--radius-sm);
  white-space: nowrap;
}
.guarantee-cat-desc {
  margin: 0; padding: 0 var(--space-3) var(--space-2) calc(var(--space-3) + 4px);
  font-size: 0.68rem; color: var(--color-text-secondary); line-height: 1.4;
}
/* garder les anciens styles pour rétro-compat éventuelle */
.guarantee-cat-items { list-style: none; padding: var(--space-2) var(--space-4) var(--space-3); display: flex; flex-direction: column; gap: 5px; }
.guarantee-cat-item { display: flex; align-items: flex-start; gap: var(--space-2); font-size: var(--text-xs); color: var(--color-text-secondary); line-height: 1.4; }
.g-dot { width: 6px; height: 6px; border-radius: 50%; flex-shrink: 0; margin-top: 4px; }
.total-cats-count { font-size: var(--text-xs); color: var(--color-text-secondary); font-weight: normal; margin-left: 4px; }

/* ── Options ──────────────────────────────────────────────────────────────── */
.option-block { padding: var(--space-4) var(--space-6); border-top: 1px solid var(--color-border); }
.option-row { display: flex; align-items: center; gap: var(--space-2); font-size: var(--text-sm); cursor: pointer; }
.option-label { flex: 1; font-weight: var(--font-semibold); color: var(--color-text); }
.option-surcharge { font-weight: var(--font-bold); font-size: var(--text-xs); white-space: nowrap; }
.option-ij-title { font-size: var(--text-xs); font-weight: var(--font-bold); color: var(--color-text-secondary); text-transform: uppercase; letter-spacing: .08em; margin-bottom: var(--space-2); }
.ij-btns { display: flex; flex-wrap: wrap; gap: var(--space-2); }
.ij-btn { padding: var(--space-2) var(--space-3); border: 1.5px solid var(--color-border); border-radius: var(--radius-lg); background: var(--color-bg); cursor: pointer; font-family: inherit; text-align: center; transition: all .15s; }
.ij-daily { display: block; font-size: var(--text-xs); font-weight: var(--font-bold); color: var(--color-text); }
.ij-price { display: block; font-size: var(--text-xs); }

/* ── Footer formule ───────────────────────────────────────────────────────── */
.formula-footer { padding: var(--space-5) var(--space-6); border-top: 1px solid var(--color-border); display: flex; align-items: center; justify-content: space-between; gap: var(--space-3); }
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
  .step { padding: 0 var(--space-3); }
  .step-label { display: none; }
}
</style>
