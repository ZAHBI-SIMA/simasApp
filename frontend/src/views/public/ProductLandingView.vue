<template>
  <div class="pl" ref="rootRef">

    <!-- Barre de progression scroll -->
    <div class="pl-progress">
      <div class="pl-progress-fill" :style="{ width: progress + '%', background: product?.accentColor }" />
    </div>

    <!-- Nav sticky (apparaît après le hero) -->
    <nav class="pl-snav" :class="{ visible: scrollY > wH * 0.9 }"
         :style="product ? { background: product.accentColor + 'f2', borderBottomColor: product.accentColor + '55' } : {}">
      <div class="pl-snav-inner">
        <RouterLink to="/produits" class="pl-snav-logo">
          <img src="/logo_sim.webp" alt="SIMAS" />
        </RouterLink>
        <div class="pl-snav-links">
          <a v-for="sec in NAV_SECTIONS" :key="sec.id"
             :href="`#${sec.id}`"
             class="pl-snav-link"
             :class="{ active: activeSection === sec.id }"
             :style="activeSection === sec.id ? { color: product?.accentColor } : {}"
             @click.prevent="go(sec.id)">
            {{ sec.label }}
          </a>
        </div>
        <RouterLink v-if="product" :to="`/produits/${slug}/formules`" class="pl-snav-cta"
                    :style="{ background: product.accentColor }">
          Souscrire
        </RouterLink>
      </div>
    </nav>

    <!-- Loading -->
    <div v-if="loading" class="pl-loader"><div class="pl-spin" /></div>

    <!-- 404 -->
    <div v-else-if="!product" class="pl-404">
      <p>Produit introuvable.</p>
      <RouterLink to="/produits">← Voir tous les produits</RouterLink>
    </div>

    <template v-else>

      <!-- ═══════════════════════════════════════════════════════════════
           S1 — HERO
      ═══════════════════════════════════════════════════════════════ -->
      <section id="hero" class="s s-hero" ref="heroRef">
        <div class="s-hero-bg" :style="{ backgroundImage: `url('${product.bannerImage}')` }" />
        <div class="s-hero-ov" :style="{
          background: 'linear-gradient(to right, rgba(3,6,14,0.88) 0%, rgba(3,6,14,0.60) 38%, rgba(3,6,14,0.10) 62%, transparent 80%)'
        }" />

        <div class="s-hero-content" :class="{ show: seen.hero }">
          <RouterLink to="/produits" class="hero-back-link">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
            Tous nos produits
          </RouterLink>

          <span class="hero-cat" :style="{ background: product.accentColor }">
            {{ C.icon }}&nbsp;&nbsp;{{ catLabel(product.category) }}
          </span>

          <!-- eslint-disable-next-line vue/no-v-html -->
          <h1 class="hero-h1" v-html="C.hero.headline" />
          <p class="hero-sub">{{ C.hero.sub }}</p>

          <div class="hero-btns">
            <a href="#formules" class="hero-btn-main" :style="{ background: product.accentColor }"
               @click.prevent="go('formules')">
              Voir les formules
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
            </a>
            <a href="#comment" class="hero-btn-ghost" @click.prevent="go('comment')">
              Comment ça marche
            </a>
          </div>
        </div>

        <button class="hero-scroll" @click="go('probleme')" aria-label="Défiler">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>
        </button>
      </section>

      <!-- ═══════════════════════════════════════════════════════════════
           S2 — PROBLÈME
      ═══════════════════════════════════════════════════════════════ -->
      <section id="probleme" class="s s-problem">
        <div class="s-inner">
          <span class="eyebrow" :style="{ color: product.accentColor }">Le problème</span>
          <h2 class="s-h2 anim" :class="{ show: seen.probleme }">{{ C.problem.title }}</h2>
          <p class="s-lead anim delay-1" :class="{ show: seen.probleme }">{{ C.problem.desc }}</p>
          <div class="prob-stats anim delay-2" :class="{ show: seen.probleme }">
            <div v-for="st in C.problem.stats" :key="st.value" class="prob-stat">
              <span class="prob-stat-icon">{{ st.icon }}</span>
              <span class="prob-stat-val" :style="{ color: product.accentColor }">{{ st.value }}</span>
              <span class="prob-stat-lbl">{{ st.label }}</span>
            </div>
          </div>
        </div>
      </section>

      <!-- ═══════════════════════════════════════════════════════════════
           S3 — SOLUTION
      ═══════════════════════════════════════════════════════════════ -->
      <section id="solution" class="s s-solution">
        <div class="s-inner sol-grid">
          <div class="sol-text anim anim-left" :class="{ show: seen.solution }">
            <span class="eyebrow" :style="{ color: product.accentColor }">Notre réponse</span>
            <h2 class="s-h2">{{ C.solution.title }}</h2>
            <p class="s-lead">{{ C.solution.desc }}</p>
            <ul class="sol-pts">
              <li v-for="pt in C.solution.points" :key="pt" class="sol-pt">
                <span class="sol-check" :style="{ background: product.accentColor + '22', color: product.accentColor }">
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                </span>
                {{ pt }}
              </li>
            </ul>
          </div>
          <div class="sol-img anim anim-right" :class="{ show: seen.solution }">
            <img :src="product.bannerImage" :alt="product.name" loading="lazy" />
            <div class="sol-img-badge" :style="{ background: product.accentColor }">
              <span>{{ C.icon }}</span>
              <span>{{ catLabel(product.category) }}</span>
            </div>
          </div>
        </div>
      </section>

      <!-- ═══════════════════════════════════════════════════════════════
           S4 — CHIFFRES CLÉS
      ═══════════════════════════════════════════════════════════════ -->
      <section id="chiffres" class="s s-numbers">
        <div class="s-inner">
          <div class="numbers-grid anim" :class="{ show: seen.chiffres }">
            <div v-for="n in C.keyNumbers" :key="n.label" class="num-item">
              <span class="num-ico">{{ n.icon }}</span>
              <span class="num-val" :style="{ color: product.accentColor }">{{ n.value }}</span>
              <span class="num-lbl">{{ n.label }}</span>
            </div>
          </div>
        </div>
      </section>

      <!-- ═══════════════════════════════════════════════════════════════
           S5 — COUVERTURE
      ═══════════════════════════════════════════════════════════════ -->
      <section id="couverture" class="s s-coverage">
        <div class="s-inner">
          <span class="eyebrow" :style="{ color: product.accentColor }">Ce que nous couvrons</span>
          <h2 class="s-h2 anim" :class="{ show: seen.couverture }">{{ C.coverage.title }}</h2>
          <div class="cov-grid anim delay-1" :class="{ show: seen.couverture }">
            <div v-for="item in C.coverage.items" :key="item.title" class="cov-card">
              <span class="cov-ico" :style="{ background: product.accentColor + '18' }">{{ item.icon }}</span>
              <h3 class="cov-title">{{ item.title }}</h3>
              <p class="cov-desc">{{ item.desc }}</p>
            </div>
          </div>
        </div>
      </section>

      <!-- ═══════════════════════════════════════════════════════════════
           S6 — NOS FORMULES
      ═══════════════════════════════════════════════════════════════ -->
      <section id="formules" class="s s-formulas">
        <div class="s-inner">
          <span class="eyebrow" :style="{ color: product.accentColor }">Nos formules</span>

          <!-- ── Sélecteur ménage ─────────────────────────────────────── -->
          <h2 class="s-h2 anim" :class="{ show: seen.formules }">
            Combien de personnes souhaitez-vous assurer&nbsp;?
          </h2>
          <p class="s-lead anim delay-1" :class="{ show: seen.formules }">
            Les formules disponibles et leurs tarifs s'adaptent à votre situation familiale.
          </p>

          <div class="hh-grid anim delay-2" :class="{ show: seen.formules }">
            <button
              v-for="h in HOUSEHOLDS"
              :key="h.key"
              class="hh-card"
              :class="{ 'hh-card--active': householdType === h.key }"
              :style="householdType === h.key ? { borderColor: product.accentColor, background: product.accentColor + '12' } : {}"
              @click="householdType = h.key"
              type="button"
            >
              <span class="hh-icon">{{ h.icon }}</span>
              <div class="hh-info">
                <strong class="hh-label" :style="householdType === h.key ? { color: product.accentColor } : {}">{{ h.label }}</strong>
                <span class="hh-desc">{{ h.desc }}</span>
              </div>
              <svg v-if="householdType === h.key" class="hh-check" width="18" height="18" viewBox="0 0 24 24" fill="none" :stroke="product.accentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="9 12 11 14 15 10"/></svg>
            </button>
          </div>

          <div class="hh-note anim delay-3" :class="{ show: seen.formules }">
            <span class="hh-note-icon">🍼</span>
            <div>
              <strong>Enfants supplémentaires</strong>
              <p>Pour chaque formule choisie, vous avez la possibilité d'ajouter des enfants supplémentaires lors de la souscription. Chaque ajout, entièrement <strong>optionnel</strong>, représente une majoration sur la prime.</p>
            </div>
          </div>

          <!-- ── Cartes formules ───────────────────────────────────────── -->
          <div v-if="product.formulas?.length" class="formulas-grid anim delay-3" :class="{ show: seen.formules }">
            <div
              v-for="(f, fi) in product.formulas"
              :key="f.id"
              class="fc"
              :class="{ 'fc--featured': fi === featuredIdx }"
              :style="fi === featuredIdx ? { '--fc-accent': product.accentColor } : {}"
            >
              <div class="fc-top">
                <span v-if="fi === featuredIdx" class="fc-badge" :style="{ background: product.accentColor }">
                  ⭐ Recommandée
                </span>
                <h3 class="fc-name">{{ f.name }}</h3>
                <p v-if="f.description" class="fc-desc">{{ f.description }}</p>
                <div class="fc-price">
                  <span class="fc-from">À partir de</span>
                  <span class="fc-amount" :style="fi === featuredIdx ? { color: product.accentColor } : {}">
                    {{ fmtPrice(f) }}
                  </span>
                  <span class="fc-unit">/ {{ product.slug === 'voyage' ? 'voyage' : 'mois' }}</span>
                </div>
              </div>
              <ul class="fc-list">
                <li v-for="g in (f.guarantees || []).filter(g => g.included).slice(0, 4)" :key="g.label" class="fc-li">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                  <span>{{ g.label }}<small v-if="g.amount">&nbsp;— {{ g.amount }}</small></span>
                </li>
              </ul>
              <RouterLink
                :to="`/souscrire/${f.id}`"
                class="fc-cta"
                :style="fi === featuredIdx
                  ? { background: product.accentColor }
                  : { border: `1.5px solid ${product.accentColor}50`, color: product.accentColor }"
              >
                Choisir cette formule
              </RouterLink>
            </div>
          </div>

          <div class="formulas-more anim delay-4" :class="{ show: seen.formules }">
            <RouterLink :to="`/produits/${slug}/formules`"
                        class="btn-compare"
                        :style="{ borderColor: product.accentColor + '55', color: product.accentColor }">
              Comparer toutes les formules en détail →
            </RouterLink>
          </div>
        </div>
      </section>

      <!-- ═══════════════════════════════════════════════════════════════
           S7 — POUR QUI
      ═══════════════════════════════════════════════════════════════ -->
      <section id="audience" class="s s-audience">
        <div class="s-inner">
          <span class="eyebrow" :style="{ color: product.accentColor }">Pour qui ?</span>
          <h2 class="s-h2 anim" :class="{ show: seen.audience }">{{ C.audience.title }}</h2>
          <div class="aud-grid anim delay-1" :class="{ show: seen.audience }">
            <div v-for="p in C.audience.profiles" :key="p.label" class="aud-card">
              <span class="aud-ico">{{ p.icon }}</span>
              <h3 class="aud-title">{{ p.label }}</h3>
              <p class="aud-desc">{{ p.desc }}</p>
            </div>
          </div>
        </div>
      </section>

      <!-- ═══════════════════════════════════════════════════════════════
           S8 — COMMENT ÇA MARCHE
      ═══════════════════════════════════════════════════════════════ -->
      <section id="comment" class="s s-steps">
        <div class="s-inner">
          <span class="eyebrow" :style="{ color: product.accentColor }">Le processus</span>
          <h2 class="s-h2 anim" :class="{ show: seen.comment }">Souscrire en 3 étapes simples</h2>
          <div class="steps-row anim delay-1" :class="{ show: seen.comment }">
            <div v-for="(step, si) in C.howItWorks" :key="step.num" class="step">
              <div class="step-head">
                <span class="step-num" :style="{ background: product.accentColor }">{{ step.num }}</span>
                <div v-if="si < C.howItWorks.length - 1" class="step-line" :style="{ background: `linear-gradient(to right, ${product.accentColor}, transparent)` }" />
              </div>
              <h3 class="step-title">{{ step.title }}</h3>
              <p class="step-desc">{{ step.desc }}</p>
            </div>
          </div>
        </div>
      </section>

      <!-- ═══════════════════════════════════════════════════════════════
           S9 — FAQ
      ═══════════════════════════════════════════════════════════════ -->
      <section id="faq" class="s s-faq">
        <div class="s-inner faq-layout">
          <div class="faq-aside">
            <span class="eyebrow" :style="{ color: product.accentColor }">FAQ</span>
            <h2 class="s-h2">Questions fréquentes</h2>
            <p class="s-lead">Tout ce que vous devez savoir avant de souscrire.</p>
            <RouterLink :to="`/produits/${slug}/formules`" class="faq-cta" :style="{ background: product.accentColor }">
              Je veux souscrire →
            </RouterLink>
          </div>
          <div class="faq-list anim" :class="{ show: seen.faq }">
            <div v-for="(item, qi) in C.faq" :key="qi" class="faq-item"
                 :class="{ open: openFaq === qi }"
                 :style="openFaq === qi ? { borderColor: product.accentColor + '50' } : {}">
              <button class="faq-q" @click="openFaq = openFaq === qi ? -1 : qi">
                <span>{{ item.q }}</span>
                <svg class="faq-chev" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>
              </button>
              <div class="faq-a">{{ item.a }}</div>
            </div>
          </div>
        </div>
      </section>

      <!-- ═══════════════════════════════════════════════════════════════
           S10 — CTA FINAL
      ═══════════════════════════════════════════════════════════════ -->
      <section id="cta-final" class="s s-final">
        <div class="final-glow" :style="{ background: `radial-gradient(ellipse 65% 55% at 50% 40%, ${product.accentColor}1e 0%, transparent 70%)` }" />
        <div class="s-inner final-inner anim" :class="{ show: seen['cta-final'] }">
          <span class="final-eyebrow">Votre protection commence aujourd'hui</span>
          <!-- eslint-disable-next-line vue/no-v-html -->
          <h2 class="final-h2" v-html="C.finalCta.headline" />
          <p class="final-sub">{{ C.finalCta.sub }}</p>
          <div class="final-btns">
            <RouterLink :to="`/produits/${slug}/formules`" class="final-btn"
                        :style="{ background: product.accentColor, boxShadow: `0 8px 40px ${product.accentColor}44` }">
              Souscrire maintenant
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
            </RouterLink>
            <RouterLink to="/produits" class="final-btn-ghost">Voir d'autres produits</RouterLink>
          </div>
          <div class="final-trust">
            <span>🔒 Paiement sécurisé Wave</span>
            <span>⚡ Souscription en 5 min</span>
            <span>✅ Agréé CIMA</span>
            <span>📞 Support 6j/7</span>
          </div>
        </div>
      </section>

    </template>

    <!-- Barre flottante mobile -->
    <div class="mobile-bar" :class="{ visible: scrollY > wH * 0.9 && product }" v-if="product">
      <div class="mb-price">
        <span class="mb-from">Dès</span>
        <span class="mb-val" :style="{ color: product.accentColor }">{{ C.fromPrice }}</span>
      </div>
      <RouterLink :to="`/produits/${slug}/formules`" class="mb-cta" :style="{ background: product.accentColor }">
        Souscrire maintenant
      </RouterLink>
    </div>

  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, onUnmounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { SEED_PRODUCTS } from '@/data/catalog.seed';
import { productsService, type Formula, type Product } from '@/services/products.service';
import { useUiStore } from '@/stores/ui.store';

// ── Router ────────────────────────────────────────────────────────────────
const route = useRoute();
const uiStore = useUiStore();
const router = useRouter();
const slug = computed(() => route.params.slug as string);

// ── State ─────────────────────────────────────────────────────────────────
const loading = ref(true);
const product = ref<Product | null>(null);
const scrollY = ref(0);
const wH = ref(window.innerHeight);
const progress = ref(0);
const activeSection = ref('hero');
const seen = reactive<Record<string, boolean>>({});
const openFaq = ref(-1);

const NAV_SECTIONS = [
  { id: 'couverture', label: 'Couverture' },
  { id: 'formules',   label: 'Formules' },
  { id: 'comment',    label: 'Processus' },
  { id: 'faq',        label: 'FAQ' },
];

const SECTION_IDS = ['hero', 'probleme', 'solution', 'chiffres', 'couverture', 'formules', 'audience', 'comment', 'faq', 'cta-final'];

// ── Catégories ────────────────────────────────────────────────────────────
const CAT_LABELS: Record<string, string> = {
  accident: 'Accidents',
  life: 'Prévoyance',
  professional: 'Professionnel',
  property: 'Habitation',
  health: 'Santé',
  travel: 'Voyage',
};
function catLabel(cat: string) { return CAT_LABELS[cat] ?? cat; }

// ── Sélecteur ménage ──────────────────────────────────────────────────────
const HOUSEHOLDS = [
  { key: 'individual', icon: '🧑', label: 'Individuelle', desc: '1 personne' },
  { key: 'duo',        icon: '👫', label: 'Duo',          desc: '2 personnes — couple' },
  { key: 'family',     icon: '👨‍👩‍👧‍👦', label: 'Famille',     desc: '5 personnes — couple + 3 enfants' },
] as const;
type HouseholdKey = 'individual' | 'duo' | 'family';
const householdType = ref<HouseholdKey>('individual');

// ── Prix formule ──────────────────────────────────────────────────────────
function fmtPrice(f: Formula): string {
  const hp = f.householdPricing;
  if (hp) {
    const val = hp[householdType.value as keyof typeof hp];
    if (val) return (val as number).toLocaleString('fr-FR') + ' FCFA';
    // fallback : famille si individual/duo non dispo
    if (hp.family) return (hp.family as number).toLocaleString('fr-FR') + ' FCFA';
  }
  const base = f.pricingGrid?.['1'];
  if (base) return base.toLocaleString('fr-FR') + ' FCFA';
  return 'Sur devis';
}

// ── Index de la formule recommandée ───────────────────────────────────────
const featuredIdx = computed(() => {
  const len = product.value?.formulas?.length ?? 0;
  return len > 1 ? 1 : 0;
});

// ═══════════════════════════════════════════════════════════════════════════
// CONTENU PAR PRODUIT
// ═══════════════════════════════════════════════════════════════════════════

interface PC {
  icon: string;
  fromPrice: string;
  hero: { headline: string; sub: string };
  problem: { title: string; desc: string; stats: { value: string; label: string; icon: string }[] };
  solution: { title: string; desc: string; points: string[] };
  keyNumbers: { value: string; label: string; icon: string }[];
  coverage: { title: string; items: { icon: string; title: string; desc: string }[] };
  audience: { title: string; profiles: { icon: string; label: string; desc: string }[] };
  howItWorks: { num: string; title: string; desc: string }[];
  faq: { q: string; a: string }[];
  finalCta: { headline: string; sub: string };
}

const ALL_CONTENT: Record<string, PC> = {
  'individuel-accident': {
    icon: '🦺',
    fromPrice: '2 200 FCFA/mois',
    hero: {
      headline: 'Travaillez serein,<br/>protégé contre l\'imprévu.',
      sub: 'En Côte d\'Ivoire, les accidents du travail touchent des milliers de travailleurs chaque année. Notre assurance vous couvre 24h/24, quoi qu\'il arrive.',
    },
    problem: {
      title: 'Un accident peut tout changer en un instant',
      desc: 'Chaque jour, des milliers de travailleurs ivoiriens font face à des accidents sans aucune protection financière. Les conséquences peuvent être dramatiques pour toute la famille.',
      stats: [
        { value: '1 sur 3', label: 'Travailleurs victimes d\'accident sans aucune couverture', icon: '⚠️' },
        { value: '2,5 M+', label: 'FCFA de frais médicaux moyens après un accident grave', icon: '🏥' },
        { value: '68 %', label: 'Des familles en difficulté financière après un accident professionnel', icon: '📊' },
      ],
    },
    solution: {
      title: 'Une protection complète, active dès le premier jour',
      desc: 'L\'Assurance Individuelle Accidents SIMAS vous protège au travail, en déplacement et dans votre vie quotidienne. Simple, abordable et sans délai de carence.',
      points: [
        'Indemnisation rapide sous 48h en cas d\'accident',
        'Capital versé à vos proches en cas de décès accidentel',
        'Frais médicaux et d\'hospitalisation couverts',
        'Protection valable partout en Côte d\'Ivoire',
      ],
    },
    keyNumbers: [
      { value: '4', label: 'Classes d\'activité disponibles', icon: '📋' },
      { value: '48 h', label: 'Délai de traitement des dossiers', icon: '⚡' },
      { value: '5 M', label: 'FCFA de capital maximum garanti', icon: '💰' },
      { value: '0', label: 'Délai de carence à la souscription', icon: '✅' },
    ],
    coverage: {
      title: 'Une couverture pensée pour les travailleurs ivoiriens',
      items: [
        { icon: '💀', title: 'Décès Accidentel', desc: 'Capital versé immédiatement à votre famille désignée en cas de décès suite à un accident.' },
        { icon: '🦽', title: 'Invalidité Permanente', desc: 'Indemnisation calculée proportionnellement au taux d\'invalidité reconnu par un médecin.' },
        { icon: '🏥', title: 'Frais Médicaux', desc: 'Remboursement des soins, consultations, médicaments et hospitalisations post-accident.' },
        { icon: '🩺', title: 'Incapacité Temporaire', desc: 'Indemnités journalières versées pendant toute la période d\'incapacité de travail.' },
        { icon: '⚰️', title: 'Frais d\'Obsèques', desc: 'Prise en charge intégrale des frais funéraires jusqu\'à la limite contractuelle.' },
        { icon: '🎓', title: 'Rente Éducation', desc: 'Rente versée mensuellement aux enfants à charge pour financer leur scolarité.' },
      ],
    },
    audience: {
      title: 'Fait pour vous, quelle que soit votre activité',
      profiles: [
        { icon: '🔨', label: 'Artisans & Ouvriers', desc: 'Maçons, menuisiers, mécaniciens, électriciens, soudeurs, peintres…' },
        { icon: '🛒', label: 'Commerçants', desc: 'Revendeurs, grossistes, boutiquiers, marchands de marché, ambulants…' },
        { icon: '🚜', label: 'Agriculteurs', desc: 'Planteurs, éleveurs, pêcheurs, maraîchers, exploitants agricoles…' },
        { icon: '🚗', label: 'Travailleurs Indépendants', desc: 'Chauffeurs, prestataires, auto-entrepreneurs, freelances, livreurs…' },
      ],
    },
    howItWorks: [
      { num: '01', title: 'Choisissez votre classe', desc: 'Sélectionnez la classe d\'activité correspondant à votre profession et son niveau de risque.' },
      { num: '02', title: 'Choisissez votre formule', desc: 'Comparez Confort, Premium, Prestige ou Intégrale et choisissez selon votre budget.' },
      { num: '03', title: 'Payez via Wave', desc: 'Réglez votre prime en toute sécurité avec Wave Mobile Money. Couverture active immédiatement.' },
    ],
    faq: [
      { q: 'Quelle est la différence entre les 4 classes d\'activité ?', a: 'Les classes reflètent le niveau de risque de votre profession : Classe 1 = activités de bureau/commerce, Classe 4 = travaux à risques élevés (BTP, mines). Plus la classe est élevée, plus la prime augmente.' },
      { q: 'L\'assurance couvre-t-elle les accidents de la route ?', a: 'Oui, les accidents de circulation sont couverts lorsqu\'il ne s\'agit pas d\'un véhicule assuré sous une autre police auto. Renseignez-vous auprès de notre équipe pour les cas spécifiques.' },
      { q: 'Quand le capital est-il versé après un sinistre ?', a: 'Le dossier est instruit sous 48 heures ouvrables après réception des documents. Le versement se fait directement via Wave Mobile Money ou virement bancaire.' },
      { q: 'Puis-je souscrire pour mes employés ?', a: 'Absolument. Nous proposons des contrats collectifs adaptés aux PME et artisans employeurs. Contactez-nous pour un devis groupe personnalisé avec tarifs préférentiels.' },
      { q: 'Y a-t-il un délai de carence ?', a: 'Non. La couverture est effective dès le paiement de la première prime, sans aucun délai de carence.' },
    ],
    finalCta: {
      headline: 'Commencez à vous<br/>protéger aujourd\'hui.',
      sub: 'Rejoignez des milliers de travailleurs déjà protégés par SIMAS. Couverture active dès le premier paiement.',
    },
  },

  'deces': {
    icon: '🕊️',
    fromPrice: '1 500 FCFA/mois',
    hero: {
      headline: 'Protégez l\'avenir<br/>de ceux que vous aimez.',
      sub: 'En cas de décès, votre famille ne doit pas subir de difficultés financières. L\'Assurance Décès SIMAS garantit leur sécurité et la continuité de leur vie.',
    },
    problem: {
      title: 'Sans couverture, le décès peut plonger une famille dans la précarité',
      desc: 'En Côte d\'Ivoire, la majorité des ménages n\'ont aucune couverture décès. Les conséquences financières immédiates — obsèques, dettes, scolarité — peuvent être dévastatrices.',
      stats: [
        { value: '7 / 10', label: 'Familles ivoiriennes sans aucune couverture décès', icon: '😔' },
        { value: '3 M+', label: 'FCFA de coûts moyens (obsèques + dettes laissées)', icon: '💸' },
        { value: '45 %', label: 'Des enfants dont la scolarité est compromise après le décès d\'un parent', icon: '📚' },
      ],
    },
    solution: {
      title: 'Un capital versé rapidement pour que vos proches puissent continuer',
      desc: 'L\'Assurance Décès SIMAS verse un capital immédiat à vos bénéficiaires, sans démarches complexes. Votre famille reste protégée financièrement dès la première prime payée.',
      points: [
        'Capital décès versé sous 48h à vos bénéficiaires désignés',
        'Rente mensuelle pour financer la scolarité de vos enfants',
        'Frais d\'obsèques intégralement pris en charge',
        'Maintien du niveau de vie de votre famille',
      ],
    },
    keyNumbers: [
      { value: '10 M', label: 'FCFA de capital maximum garanti', icon: '💰' },
      { value: '48 h', label: 'Délai de versement du capital', icon: '⚡' },
      { value: '100 %', label: 'Des dossiers traités sans litige', icon: '✅' },
      { value: '0', label: 'Délai de carence à la souscription', icon: '🚀' },
    ],
    coverage: {
      title: 'Une protection intégrale pour votre famille',
      items: [
        { icon: '💰', title: 'Capital Décès', desc: 'Somme forfaitaire versée immédiatement à vos bénéficiaires pour faire face aux dépenses urgentes.' },
        { icon: '🎓', title: 'Rente Éducation', desc: 'Rente versée chaque mois jusqu\'à la fin des études de vos enfants à charge.' },
        { icon: '⚰️', title: 'Frais d\'Obsèques', desc: 'Prise en charge complète des frais funéraires selon les usages locaux et familiaux.' },
        { icon: '🏠', title: 'Protection du Patrimoine', desc: 'Le capital permet de rembourser les dettes et de protéger le logement familial.' },
        { icon: '👨‍👩‍👧', title: 'Protection du Conjoint', desc: 'Votre conjoint(e) bénéficie d\'un capital supplémentaire pour assurer sa transition.' },
        { icon: '📋', title: 'Versement Simplifié', desc: 'Procédure administrative simplifiée, sans expertise médicale post-sinistre.' },
      ],
    },
    audience: {
      title: 'Pour toute personne ayant des personnes à charge',
      profiles: [
        { icon: '👨‍👩‍👧‍👦', label: 'Chefs de famille', desc: 'Toute personne ayant un conjoint et/ou des enfants à protéger financièrement.' },
        { icon: '💼', label: 'Salariés', desc: 'Employés du secteur formel ou informel souhaitant compléter leur couverture professionnelle.' },
        { icon: '🏪', label: 'Entrepreneurs', desc: 'Dirigeants de PME, artisans et commerçants dont l\'activité repose sur leur présence.' },
        { icon: '👴', label: 'Seniors actifs', desc: 'Personnes de 40 à 60 ans souhaitant sécuriser la transmission de leur patrimoine.' },
      ],
    },
    howItWorks: [
      { num: '01', title: 'Choisissez votre formule', desc: 'Sélectionnez le niveau de capital et les options complémentaires (rente éducation, obsèques).' },
      { num: '02', title: 'Désignez vos bénéficiaires', desc: 'Indiquez les coordonnées des personnes qui recevront le capital en cas de décès.' },
      { num: '03', title: 'Payez via Wave', desc: 'Réglez votre prime mensuelle en quelques secondes. Votre famille est protégée immédiatement.' },
    ],
    faq: [
      { q: 'Qui peut souscrire cette assurance ?', a: 'Toute personne âgée de 18 à 65 ans, résidant en Côte d\'Ivoire, peut souscrire. Aucun questionnaire médical n\'est requis pour les formules de base.' },
      { q: 'Peut-on désigner plusieurs bénéficiaires ?', a: 'Oui, vous pouvez désigner autant de bénéficiaires que vous le souhaitez et définir la quote-part de chacun. Vous pouvez modifier vos bénéficiaires à tout moment.' },
      { q: 'Quels documents faut-il fournir en cas de sinistre ?', a: 'Un acte de décès, une pièce d\'identité du bénéficiaire et le contrat d\'assurance suffisent dans la majorité des cas. Notre équipe vous guide dans chaque démarche.' },
      { q: 'L\'assurance couvre-t-elle le décès par maladie ?', a: 'Oui. L\'assurance décès couvre le décès toutes causes (accident ou maladie). Consultez les conditions particulières de votre formule pour les exclusions spécifiques.' },
      { q: 'Que se passe-t-il si je cesse de payer mes primes ?', a: 'En cas d\'impayé, vous disposez d\'un délai de grâce de 30 jours. Au-delà, le contrat est suspendu. Une réactivation est possible sous conditions. Nous vous contactons proactivement.' },
    ],
    finalCta: {
      headline: 'Sécurisez l\'avenir<br/>de votre famille aujourd\'hui.',
      sub: 'Un geste simple et abordable pour protéger ceux que vous aimez. À partir de 1 500 FCFA seulement.',
    },
  },

  'secupro': {
    icon: '💼',
    fromPrice: '3 000 FCFA/mois',
    hero: {
      headline: 'Votre activité professionnelle<br/>mérite une protection d\'exception.',
      sub: 'Un sinistre non couvert peut mettre fin à des années d\'efforts. Secupro protège votre outil de travail, votre responsabilité et votre réputation.',
    },
    problem: {
      title: 'Un sinistre professionnel peut détruire des années de travail',
      desc: 'Les professionnels et entrepreneurs ivoiriens sont exposés à des risques spécifiques : litige client, incendie du local, bris de matériel. Sans couverture adaptée, un seul incident peut tout effacer.',
      stats: [
        { value: '1 / 2', label: 'PME ivoiriennes fragilisées par un sinistre non couvert dans les 3 ans', icon: '🏭' },
        { value: '15 M+', label: 'FCFA de pertes moyennes lors d\'un sinistre professionnel grave', icon: '💸' },
        { value: '72 %', label: 'Des litiges clients non couverts débouchent sur une procédure judiciaire', icon: '⚖️' },
      ],
    },
    solution: {
      title: 'Une couverture complète du risque professionnel',
      desc: 'Secupro est conçu pour les professions libérales, artisans, commerçants et PME. Responsabilité civile, matériel, locaux et perte d\'exploitation — tout est couvert.',
      points: [
        'Responsabilité civile professionnelle illimitée',
        'Protection du matériel et des équipements',
        'Couverture des locaux professionnels',
        'Prise en charge des frais de défense juridique',
      ],
    },
    keyNumbers: [
      { value: '4', label: 'Formules adaptées à chaque métier', icon: '📋' },
      { value: '72 h', label: 'Délai d\'intervention en cas de sinistre', icon: '⚡' },
      { value: '50 M', label: 'FCFA de couverture RC maximale', icon: '🛡️' },
      { value: '360°', label: 'Protection de votre activité', icon: '✅' },
    ],
    coverage: {
      title: 'Tout ce que votre activité professionnelle requiert',
      items: [
        { icon: '⚖️', title: 'Responsabilité Civile Pro', desc: 'Prise en charge des dommages causés à des tiers dans le cadre de votre activité professionnelle.' },
        { icon: '🔧', title: 'Matériel & Équipements', desc: 'Couverture du bris, vol ou destruction de vos outils, machines et équipements professionnels.' },
        { icon: '🏢', title: 'Locaux Professionnels', desc: 'Protection de vos bureaux, entrepôts, boutiques contre incendie, vol et dégâts des eaux.' },
        { icon: '📉', title: 'Perte d\'Exploitation', desc: 'Indemnisation de la perte de chiffre d\'affaires pendant l\'interruption forcée d\'activité.' },
        { icon: '🛡️', title: 'Protection Juridique', desc: 'Frais de défense et de recours pour tout litige professionnel, commercial ou contractuel.' },
        { icon: '🚚', title: 'Marchandises Transportées', desc: 'Couverture des marchandises pendant leur transport entre fournisseurs, entrepôts et clients.' },
      ],
    },
    audience: {
      title: 'Pour toutes les professions et activités',
      profiles: [
        { icon: '👨‍⚕️', label: 'Professions Libérales', desc: 'Médecins, avocats, architectes, comptables, consultants, ingénieurs…' },
        { icon: '🛒', label: 'Commerçants & Distributeurs', desc: 'Boutiques, supermarchés, grossistes, importateurs, distributeurs…' },
        { icon: '🔨', label: 'Artisans & BTP', desc: 'Maçons, électriciens, plombiers, menuisiers, entrepreneurs de construction…' },
        { icon: '🏢', label: 'PME & Startup', desc: 'Dirigeants de TPE/PME, startups, agences et entreprises de services…' },
      ],
    },
    howItWorks: [
      { num: '01', title: 'Décrivez votre activité', desc: 'Renseignez votre secteur, votre chiffre d\'affaires et vos besoins en couverture spécifiques.' },
      { num: '02', title: 'Choisissez votre formule', desc: 'Sélectionnez parmi nos 4 formules Secupro adaptées à la taille et au risque de votre activité.' },
      { num: '03', title: 'Payez et restez serein', desc: 'Réglez via Wave Mobile Money. Votre activité est couverte dès la confirmation de paiement.' },
    ],
    faq: [
      { q: 'Secupro couvre-t-il toutes les professions ?', a: 'Secupro couvre la grande majorité des activités professionnelles légales en Côte d\'Ivoire. Certaines activités à risques très spécifiques nécessitent un devis personnalisé. Contactez-nous.' },
      { q: 'La RC Pro couvre-t-elle les erreurs et omissions ?', a: 'Oui, selon la formule choisie. Les formules Prestige et Intégrale incluent la couverture des erreurs professionnelles et omissions ayant causé un préjudice à un client.' },
      { q: 'Puis-je assurer plusieurs locaux professionnels ?', a: 'Oui. Un avenant peut être ajouté à votre contrat pour couvrir plusieurs sites, entrepôts ou points de vente au même tarif avantageux.' },
      { q: 'Le contrat couvre-t-il mes employés ?', a: 'La RC Pro couvre les actes de vos employés réalisés dans le cadre de leur mission. Pour une couverture accidents du travail de vos salariés, nous recommandons une assurance complémentaire.' },
      { q: 'Comment déclarer un sinistre professionnel ?', a: 'Appelez notre hotline dédiée ou envoyez un message via l\'application. Un gestionnaire dédié vous rappelle sous 2 heures pour initier la procédure d\'indemnisation.' },
    ],
    finalCta: {
      headline: 'Protégez votre activité<br/>dès aujourd\'hui.',
      sub: 'Votre entreprise mérite une protection à la hauteur de vos ambitions. Sans délai de carence.',
    },
  },

  'home': {
    icon: '🏠',
    fromPrice: '2 500 FCFA/mois',
    hero: {
      headline: 'Votre foyer,<br/>notre engagement.',
      sub: 'Un incendie, un cambriolage ou une inondation peut survenir à tout moment. L\'Assurance Habitation SIMAS protège votre maison et vos biens 365 jours par an.',
    },
    problem: {
      title: 'Votre logement est votre bien le plus précieux — et l\'un des moins protégés',
      desc: 'En Côte d\'Ivoire, moins de 8 % des logements sont assurés. Pourtant, les sinistres habitation surviennent régulièrement : incendies, vols, dégâts des eaux, catastrophes naturelles.',
      stats: [
        { value: '< 8 %', label: 'Des logements en Côte d\'Ivoire sont actuellement assurés', icon: '🏘️' },
        { value: '20 M+', label: 'FCFA de pertes moyennes lors d\'un incendie domestique', icon: '🔥' },
        { value: '3 min', label: 'Temps moyen d\'un cambriolage — suffisant pour tout perdre', icon: '⏱️' },
      ],
    },
    solution: {
      title: 'Une protection complète pour votre chez-vous',
      desc: 'L\'Assurance Habitation SIMAS couvre votre bâtiment, votre mobilier et votre responsabilité civile. Propriétaire ou locataire, nous avons une formule pour vous.',
      points: [
        'Bâtiment et mobilier couverts contre tous les risques',
        'Responsabilité civile incluse dans toutes les formules',
        'Prise en charge d\'hôtel pendant les travaux de réparation',
        'Couverture valable aussi pour les résidences secondaires',
      ],
    },
    keyNumbers: [
      { value: '100 %', label: 'Remboursement valeur à neuf en cas de sinistre total', icon: '💯' },
      { value: '24 h', label: 'Délai d\'intervention d\'un expert en cas de sinistre', icon: '⚡' },
      { value: '6', label: 'Types de garanties couvertes par notre formule Intégrale', icon: '🛡️' },
      { value: '0 FCFA', label: 'De franchise sur les sinistres de moins de 500K FCFA', icon: '✅' },
    ],
    coverage: {
      title: 'Un bouclier complet pour votre logement',
      items: [
        { icon: '🔥', title: 'Incendie & Explosion', desc: 'Reconstruction ou remboursement total de votre logement en cas d\'incendie, explosion ou foudre.' },
        { icon: '💧', title: 'Dégâts des Eaux', desc: 'Couverture des dommages causés par les fuites, infiltrations, débordements et inondations.' },
        { icon: '🔓', title: 'Vol & Cambriolage', desc: 'Indemnisation de vos biens volés et remplacement des serrures et ouvertures forcées.' },
        { icon: '🌀', title: 'Catastrophes Naturelles', desc: 'Tempêtes, inondations, éboulements, séismes — tous les événements climatiques exceptionnels.' },
        { icon: '🪟', title: 'Bris de Glace', desc: 'Remplacement rapide de toutes vos vitres, miroirs, sanitaires et équipements en verre.' },
        { icon: '🤝', title: 'Responsabilité Civile', desc: 'Protection contre les réclamations de tiers pour les dommages causés depuis votre logement.' },
      ],
    },
    audience: {
      title: 'Pour tous les types d\'occupants',
      profiles: [
        { icon: '🏠', label: 'Propriétaires Occupants', desc: 'Couvrez à la fois le bâtiment et votre contenu mobilier en une seule formule.' },
        { icon: '🏢', label: 'Propriétaires Bailleurs', desc: 'Protégez votre investissement locatif et votre responsabilité vis-à-vis des locataires.' },
        { icon: '🗝️', label: 'Locataires', desc: 'Protégez vos effets personnels et couvrez votre responsabilité locative.' },
        { icon: '🏡', label: 'Résidence Secondaire', desc: 'Assurance adaptée pour les villas, maisons de vacances et résidences secondaires.' },
      ],
    },
    howItWorks: [
      { num: '01', title: 'Décrivez votre logement', desc: 'Indiquez la surface, le type de logement (appartement/villa), votre statut et la valeur des biens.' },
      { num: '02', title: 'Choisissez votre formule', desc: 'Sélectionnez la formule adaptée à votre budget : Essentiel, Confort, Prestige ou Intégrale.' },
      { num: '03', title: 'Payez et soyez serein', desc: 'Payez via Wave Mobile Money. Votre logement est protégé dès réception de votre confirmation.' },
    ],
    faq: [
      { q: 'La couverture s\'applique-t-elle aux appartements en location ?', a: 'Oui. Les locataires peuvent assurer leur mobilier et leur responsabilité civile locative. Le propriétaire, lui, assure le bâtiment via notre formule propriétaire bailleur.' },
      { q: 'Que couvre exactement la responsabilité civile habitation ?', a: 'Elle couvre les dommages que vous, vos enfants ou vos animaux domestiques causeriez à des tiers depuis votre logement (dégât des eaux chez le voisin, accident dans votre jardin, etc.).' },
      { q: 'Mon mobilier est-il couvert en cas de vol à l\'extérieur du logement ?', a: 'Les formules Prestige et Intégrale incluent une extension "vol hors domicile" pour les appareils nomades (téléphone, ordinateur portable) jusqu\'à une certaine valeur.' },
      { q: 'Quelles pièces justificatives fournir en cas de sinistre ?', a: 'Un constat de police ou des pompiers (pour vol/incendie), des photos du sinistre, les factures des biens endommagés. Notre application mobile facilite la déclaration en 3 minutes.' },
      { q: 'Existe-t-il une couverture spéciale pour les équipements solaires et panneaux ?', a: 'Oui, les équipements solaires, climatiseurs, groupes électrogènes et installations techniques peuvent être ajoutés en avenant à votre contrat habitation.' },
    ],
    finalCta: {
      headline: 'Protégez votre foyer<br/>dès ce soir.',
      sub: 'Parce que vous avez mis des années à construire votre chez-vous. Protégez-le en 5 minutes.',
    },
  },

  'relax-sante': {
    icon: '🩺',
    fromPrice: '5 000 FCFA/mois',
    hero: {
      headline: 'Votre santé n\'a pas de prix.<br/>Sa protection, si.',
      sub: 'En Côte d\'Ivoire, une hospitalisation sans couverture peut coûter plusieurs millions de FCFA. RelaxSanté vous protège, vous et toute votre famille, pour des soins sereins.',
    },
    problem: {
      title: 'Les soins médicaux peuvent ruiner une famille sans couverture',
      desc: 'L\'accès aux soins de santé de qualité reste coûteux en Côte d\'Ivoire. Une seule hospitalisation non couverte peut compromettre des années d\'épargne familiale.',
      stats: [
        { value: '85 %', label: 'Des Ivoiriens n\'ont pas accès à une couverture santé suffisante', icon: '🏥' },
        { value: '4 M+', label: 'FCFA de coût moyen d\'une hospitalisation sans assurance', icon: '💸' },
        { value: '60 %', label: 'Des ménages renoncent aux soins pour des raisons financières', icon: '😔' },
      ],
    },
    solution: {
      title: 'Une couverture santé familiale complète à prix abordable',
      desc: 'RelaxSanté offre une couverture médicale complète — consultations, pharmacie, hospitalisation, maternité, dentaire et optique — en 4 formules adaptées à chaque budget.',
      points: [
        'Consultations médicales et analyses biologiques remboursées',
        'Hospitalisation et chirurgie couvertes jusqu\'au plafond choisi',
        'Maternité complète : suivi prénatal, accouchement, post-natal',
        'Dentaire, optique et spécialistes inclus selon la formule',
      ],
    },
    keyNumbers: [
      { value: '4', label: 'Formules : Essentiel, Équilibre, Confort, VIP', icon: '📋' },
      { value: '60', label: 'Ans : âge limite de souscription', icon: '👥' },
      { value: '100+', label: 'Prestataires de santé agréés en réseau', icon: '🏥' },
      { value: '70 %', label: 'À 100 % de remboursement selon la formule', icon: '✅' },
    ],
    coverage: {
      title: 'Une prise en charge médicale à 360°',
      items: [
        { icon: '🩻', title: 'Consultations & Diagnostic', desc: 'Médecins généralistes, spécialistes, radiologie, imagerie et analyses biologiques couverts.' },
        { icon: '💊', title: 'Pharmacie & Soins', desc: 'Médicaments prescrits, actes infirmiers et dispositifs médicaux remboursés selon votre formule.' },
        { icon: '🛏️', title: 'Hospitalisation', desc: 'Hospitalisation médicale et chirurgicale avec prise en charge des frais de séjour complets.' },
        { icon: '🤱', title: 'Maternité', desc: 'Suivi prénatal, accouchement simple ou multiple, césarienne et soins post-natals couverts.' },
        { icon: '🦷', title: 'Dentaire', desc: 'Soins dentaires courants, détartrages, extractions et appareils dentaires selon la formule.' },
        { icon: '👓', title: 'Optique', desc: 'Verres correcteurs et montures remboursés une fois par an selon votre formule choisie.' },
      ],
    },
    audience: {
      title: 'Pour vous et toute votre famille',
      profiles: [
        { icon: '👨‍👩‍👧‍👦', label: 'Familles', desc: 'Couverture individuelle, duo ou famille entière avec tarif préférentiel par membre supplémentaire.' },
        { icon: '👷', label: 'Travailleurs indépendants', desc: 'Artisans, commerçants et auto-entrepreneurs qui n\'ont pas accès à la CNPS employeur.' },
        { icon: '🏢', label: 'Entreprises & PME', desc: 'Offrir une mutuelle santé à vos salariés améliore leur bien-être et votre attractivité employeur.' },
        { icon: '👴', label: 'Seniors jusqu\'à 60 ans', desc: 'Souscription ouverte jusqu\'à 60 ans avec questionnaire médical pour les pathologies chroniques.' },
      ],
    },
    howItWorks: [
      { num: '01', title: 'Évaluez votre santé', desc: 'Répondez au questionnaire santé pour les pathologies chroniques. Rapide, confidentiel et sans jugement.' },
      { num: '02', title: 'Choisissez votre formule', desc: 'Comparez Essentiel, Équilibre, Confort et VIP selon vos besoins et votre budget familial.' },
      { num: '03', title: 'Payez et consultez', desc: 'Payez via Wave. Votre carte de tiers payant est émise sous 48h. Consultez dans notre réseau agréé.' },
    ],
    faq: [
      { q: 'Quels sont les délais de carence pour RelaxSanté ?', a: 'La maternité est soumise à un délai de carence de 9 mois. L\'hospitalisation non urgente a un délai de carence de 4 jours. Les urgences et accidents sont couverts immédiatement.' },
      { q: 'Comment fonctionne le tiers payant dans le réseau SIMAS ?', a: 'Chez les prestataires du réseau agréé, vous présentez votre carte RelaxSanté. SIMAS règle directement le praticien selon votre taux de remboursement, sans avance de frais.' },
      { q: 'Peut-on ajouter des membres de la famille en cours de contrat ?', a: 'Oui, à tout moment par avenant. La prime est ajustée au prorata temporis. Un questionnaire santé peut être requis pour les personnes de plus de 45 ans.' },
      { q: 'Les maladies chroniques déclarées sont-elles couvertes ?', a: 'Oui, sous conditions. Selon votre pathologie et votre formule (option 1 hospitalisation requise), les affections chroniques déclarées au questionnaire sont prises en charge selon un taux défini.' },
      { q: 'Quels médecins puis-je consulter avec RelaxSanté ?', a: 'Vous pouvez consulter tout médecin en Côte d\'Ivoire. Le tiers payant s\'applique uniquement dans notre réseau agréé. Hors réseau, vous avancez les frais et envoyez votre feuille de soins pour remboursement.' },
    ],
    finalCta: {
      headline: 'Consultez sans stress,<br/>soignez-vous sans compter.',
      sub: 'Votre santé est votre capital le plus précieux. Protégez-le avec RelaxSanté dès aujourd\'hui.',
    },
  },

  'voyage': {
    icon: '✈️',
    fromPrice: '250 FCFA/voyage',
    hero: {
      headline: 'Partez l\'esprit tranquille.<br/>Nous veillons sur vous.',
      sub: 'Une urgence médicale à l\'étranger peut coûter plusieurs dizaines de millions de FCFA. L\'Assurance Voyage SIMAS vous protège à chaque déplacement, au prix d\'un café.',
    },
    problem: {
      title: 'Un voyage sans assurance, c\'est un risque financier majeur',
      desc: 'Des milliers de voyageurs ivoiriens se retrouvent sans couverture à l\'étranger. Une hospitalisation, une évacuation médicale ou des bagages perdus peuvent transformer un voyage en cauchemar financier.',
      stats: [
        { value: '30 M+', label: 'FCFA : coût moyen d\'une évacuation médicale internationale', icon: '🚑' },
        { value: '1 / 4', label: 'Voyageurs confrontés à un incident médical lors d\'un séjour à l\'étranger', icon: '🌍' },
        { value: '95 %', label: 'Des pays exigent une assurance voyage valable pour l\'obtention du visa', icon: '🛂' },
      ],
    },
    solution: {
      title: 'Une protection complète pour chaque voyage, dès 250 FCFA',
      desc: 'SIMAS Voyage vous couvre pour les frais médicaux, le rapatriement, les bagages et l\'annulation. 4 formules disponibles pour s\'adapter à chaque type de voyage et budget.',
      points: [
        'Frais médicaux à l\'étranger couverts sans limite selon la formule',
        'Rapatriement médicalisé organisé 24h/24 par notre équipe',
        'Bagages perdus, volés ou endommagés indemnisés',
        'Annulation de voyage remboursée en cas de force majeure',
      ],
    },
    keyNumbers: [
      { value: '4', label: 'Formules adaptées (2Togos50, 4Togos, 6Togos, Bâ)', icon: '🗺️' },
      { value: '24h', label: 'Assistance d\'urgence disponible 7j/7 dans le monde', icon: '📞' },
      { value: '250', label: 'FCFA seulement pour la formule d\'entrée de gamme', icon: '💰' },
      { value: '150+', label: 'Pays couverts par notre réseau d\'assistance internationale', icon: '🌐' },
    ],
    coverage: {
      title: 'Une couverture pour voyager en toute confiance',
      items: [
        { icon: '🏥', title: 'Frais Médicaux', desc: 'Consultations, hospitalisations, opérations et soins médicaux reçus à l\'étranger intégralement couverts.' },
        { icon: '🚁', title: 'Rapatriement Sanitaire', desc: 'Organisation et financement de votre retour médicalisé en Côte d\'Ivoire en cas d\'urgence.' },
        { icon: '🧳', title: 'Bagages & Effets personnels', desc: 'Indemnisation des bagages perdus, volés ou endommagés par la compagnie aérienne ou tiers.' },
        { icon: '❌', title: 'Annulation de Voyage', desc: 'Remboursement des frais engagés en cas d\'annulation pour maladie grave, décès, catastrophe.' },
        { icon: '✈️', title: 'Retard de Vol', desc: 'Indemnité journalière en cas de retard de vol supérieur à 6 heures vous causant des frais.' },
        { icon: '⚖️', title: 'Responsabilité Civile', desc: 'Couverture des dommages que vous pourriez causer à des tiers durant votre séjour à l\'étranger.' },
      ],
    },
    audience: {
      title: 'Pour chaque type de voyageur',
      profiles: [
        { icon: '💼', label: 'Voyageurs d\'affaires', desc: 'Déplacements professionnels fréquents en Afrique et à l\'international, avec option multitrip.' },
        { icon: '🏖️', label: 'Touristes & Familles', desc: 'Vacances, pèlerinage, visites familiales — protégez toute la famille pour un seul aller-retour.' },
        { icon: '🎓', label: 'Étudiants à l\'étranger', desc: 'Année académique à l\'étranger avec couverture médicale longue durée et rapatriement garanti.' },
        { icon: '🌍', label: 'Expatriés & Résidents', desc: 'Couverture pour les Ivoiriens vivant à l\'étranger ou en mission internationale de longue durée.' },
      ],
    },
    howItWorks: [
      { num: '01', title: 'Planifiez votre voyage', desc: 'Indiquez votre destination, les dates et le nombre de voyageurs à assurer pour ce déplacement.' },
      { num: '02', title: 'Choisissez votre formule', desc: 'Sélectionnez parmi nos 4 formules selon le niveau de couverture souhaité et votre budget.' },
      { num: '03', title: 'Payez et partez', desc: 'Payez via Wave. Attestation d\'assurance reçue par SMS en 2 minutes. Bon voyage !' },
    ],
    faq: [
      { q: 'L\'assurance voyage est-elle obligatoire pour obtenir un visa ?', a: 'Oui, la plupart des ambassades (espace Schengen, USA, Canada, Royaume-Uni…) exigent une attestation d\'assurance voyage. Nous vous la délivrons en quelques minutes après souscription.' },
      { q: 'Comment appeler l\'assistance d\'urgence depuis l\'étranger ?', a: 'Le numéro d\'assistance international figure sur votre attestation. Il est disponible 24h/24, 7j/7. Vous pouvez aussi nous contacter via l\'application SIMAS ou WhatsApp.' },
      { q: 'La formule couvre-t-elle les sports extrêmes ?', a: 'Les formules standard excluent les sports à risques (parachute, ski hors-piste, plongée technique). Une extension sport est disponible sur demande pour les activités physiques intensives.' },
      { q: 'Puis-je souscrire après le départ ?', a: 'Non. Pour être valide, la souscription doit être effectuée avant le départ de Côte d\'Ivoire. Nous vous recommandons de souscrire au moins 24 heures avant votre vol.' },
      { q: 'Les frais COVID-19 sont-ils couverts ?', a: 'Oui. Les hospitalisations et soins liés à la COVID-19 contractée à l\'étranger sont couverts comme toute autre maladie dans les formules Confort, Prestige et Intégrale.' },
    ],
    finalCta: {
      headline: 'Votre prochain voyage,<br/>votre prochaine protection.',
      sub: 'En quelques secondes, obtenez votre attestation d\'assurance voyage. Dès 250 FCFA seulement.',
    },
  },
};

// ── Contenu actif ─────────────────────────────────────────────────────────
const FALLBACK_CONTENT: PC = {
  icon: '🛡️',
  fromPrice: 'Sur devis',
  hero: { headline: 'Votre protection,<br/>notre engagement.', sub: 'Découvrez nos garanties et souscrivez en quelques minutes.' },
  problem: { title: 'Protégez-vous maintenant', desc: '', stats: [] },
  solution: { title: 'Notre solution', desc: '', points: [] },
  keyNumbers: [],
  coverage: { title: 'Nos garanties', items: [] },
  audience: { title: 'Pour qui ?', profiles: [] },
  howItWorks: [],
  faq: [],
  finalCta: { headline: 'Souscrivez maintenant.', sub: '' },
};

const C = computed<PC>(() => ALL_CONTENT[slug.value] ?? FALLBACK_CONTENT);

// ── Scroll & IntersectionObserver ─────────────────────────────────────────
let io: IntersectionObserver | null = null;

function go(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
}

function onScroll() {
  scrollY.value = window.scrollY;
  uiStore.hidePublicHeader = scrollY.value > 80;
  const totalH = document.documentElement.scrollHeight - window.innerHeight;
  progress.value = totalH > 0 ? (scrollY.value / totalH) * 100 : 0;

  // Section active
  const mid = window.innerHeight * 0.45;
  for (const id of SECTION_IDS) {
    const el = document.getElementById(id);
    if (!el) continue;
    const r = el.getBoundingClientRect();
    if (r.top <= mid && r.bottom >= mid) { activeSection.value = id; break; }
  }
}

onMounted(async () => {
  wH.value = window.innerHeight;
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', () => { wH.value = window.innerHeight; }, { passive: true });

  // Charger le produit
  const fromSeed = SEED_PRODUCTS.find(p => p.slug === slug.value);
  if (fromSeed) { product.value = fromSeed; loading.value = false; }

  try {
    const res = await productsService.getBySlug(slug.value);
    if (res.data) { product.value = res.data; }
  } catch { /* seed data conservée */ } finally {
    loading.value = false;
  }

  // Observer les sections
  io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) seen[(e.target as HTMLElement).id] = true;
    });
  }, { threshold: 0.1 });

  SECTION_IDS.forEach(id => {
    const el = document.getElementById(id);
    if (el) io!.observe(el);
  });
});

onUnmounted(() => {
  window.removeEventListener('scroll', onScroll);
  io?.disconnect();
  uiStore.hidePublicHeader = false;
});
</script>

<style scoped>
/* ════════════════════════════════════════════════════════════════════════════
   BASE
════════════════════════════════════════════════════════════════════════════ */
.pl {
  background: #030610;
  color: #fff;
  font-family: 'Inter', system-ui, -apple-system, sans-serif;
  overflow-x: hidden;
}

/* ════════════════════════════════════════════════════════════════════════════
   BARRE DE PROGRESSION
════════════════════════════════════════════════════════════════════════════ */
.pl-progress {
  position: fixed;
  top: 0; left: 0; right: 0;
  height: 3px;
  background: rgba(255,255,255,0.07);
  z-index: 9999;
}
.pl-progress-fill {
  height: 100%;
  border-radius: 0 2px 2px 0;
  transition: width 0.1s linear;
}

/* ════════════════════════════════════════════════════════════════════════════
   NAV STICKY
════════════════════════════════════════════════════════════════════════════ */
.pl-snav {
  position: fixed;
  inset: 0 0 auto 0;
  z-index: 200;
  height: 62px;
  display: flex;
  align-items: center;
  padding: 0 2rem;
  transform: translateY(-100%);
  transition: transform 0.35s cubic-bezier(0.16,1,0.3,1), background 0.3s;
  background: rgba(3,6,16,0.92);
  backdrop-filter: blur(18px);
  -webkit-backdrop-filter: blur(18px);
  border-bottom: 1px solid rgba(255,255,255,0.06);
}
.pl-snav.visible { transform: translateY(0); }

.pl-snav-inner {
  display: flex;
  align-items: center;
  gap: 1.5rem;
  width: 100%;
  max-width: 1200px;
  margin: 0 auto;
}

.pl-snav-logo img {
  height: 32px;
  filter: brightness(0) invert(1);
  flex-shrink: 0;
}

.pl-snav-links {
  flex: 1;
  display: flex;
  gap: 0.25rem;
  overflow-x: auto;
  scrollbar-width: none;
}
.pl-snav-links::-webkit-scrollbar { display: none; }

.pl-snav-link {
  flex-shrink: 0;
  padding: 0.375rem 0.875rem;
  border-radius: 100px;
  font-size: 0.8125rem;
  font-weight: 500;
  color: rgba(255,255,255,0.5);
  text-decoration: none;
  white-space: nowrap;
  transition: color 0.2s, background 0.2s;
}
.pl-snav-link:hover, .pl-snav-link.active { color: #fff; background: rgba(255,255,255,0.07); }

.pl-snav-cta {
  flex-shrink: 0;
  padding: 0.45rem 1.125rem;
  border-radius: 100px;
  font-size: 0.8125rem;
  font-weight: 700;
  color: #fff;
  text-decoration: none;
  transition: filter 0.2s, transform 0.2s;
}
.pl-snav-cta:hover { filter: brightness(1.1); transform: translateY(-1px); }

/* ════════════════════════════════════════════════════════════════════════════
   STATES
════════════════════════════════════════════════════════════════════════════ */
.pl-loader, .pl-404 {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1rem;
  color: rgba(255,255,255,0.5);
}
.pl-spin {
  width: 40px;
  height: 40px;
  border: 3px solid rgba(255,255,255,0.1);
  border-top-color: #51AEE2;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}
@keyframes spin { to { transform: rotate(360deg); } }
.pl-404 a { color: #51AEE2; text-decoration: none; }

/* ════════════════════════════════════════════════════════════════════════════
   SECTIONS — BASE
════════════════════════════════════════════════════════════════════════════ */
.s { position: relative; overflow: hidden; }
.s-inner {
  max-width: 1180px;
  margin: 0 auto;
  padding: 5.5rem 2rem;
}
.eyebrow {
  display: block;
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  margin-bottom: 1rem;
  opacity: 0.9;
}
.s-h2 {
  font-size: clamp(1.75rem, 3.5vw, 2.75rem);
  font-weight: 800;
  letter-spacing: -0.03em;
  line-height: 1.1;
  color: #fff;
  margin-bottom: 1rem;
}
.s-lead {
  font-size: 1.0625rem;
  line-height: 1.7;
  color: rgba(255,255,255,0.58);
  max-width: 600px;
}

/* ── Animations ──────────────────────────────────────────────────────────── */
.anim {
  opacity: 0;
  transform: translateY(36px);
  transition: opacity 0.75s cubic-bezier(0.16,1,0.3,1), transform 0.75s cubic-bezier(0.16,1,0.3,1);
}
.anim.show { opacity: 1; transform: translateY(0); }
.anim.delay-1 { transition-delay: 0.1s; }
.anim.delay-2 { transition-delay: 0.2s; }
.anim.delay-3 { transition-delay: 0.3s; }
.anim-left  { transform: translateX(-36px); }
.anim-right { transform: translateX(36px); }
.anim-left.show, .anim-right.show { transform: translateX(0); opacity: 1; }

/* ════════════════════════════════════════════════════════════════════════════
   S1 — HERO
════════════════════════════════════════════════════════════════════════════ */
.s-hero {
  height: 100vh;
  min-height: 620px;
  display: flex;
  align-items: center;
}
.s-hero-bg {
  position: absolute;
  inset: 0;
  background-size: cover;
  background-position: center;
  transform: scale(1.04);
  transition: transform 9s ease;
}
.s-hero:hover .s-hero-bg { transform: scale(1.08); }
.s-hero-ov { position: absolute; inset: 0; }

.s-hero-content {
  position: relative;
  z-index: 10;
  max-width: 680px;
  padding: 0 clamp(1.5rem, 7vw, 8rem);
  opacity: 0;
  transform: translateY(44px);
  transition: opacity 0.9s cubic-bezier(0.16,1,0.3,1), transform 0.9s cubic-bezier(0.16,1,0.3,1);
}
.s-hero-content.show { opacity: 1; transform: translateY(0); }

.hero-back-link {
  display: inline-flex;
  align-items: center;
  gap: 0.375rem;
  color: rgba(255,255,255,0.5);
  font-size: 0.8125rem;
  text-decoration: none;
  margin-bottom: 1.5rem;
  transition: color 0.2s;
}
.hero-back-link:hover { color: #fff; }

.hero-cat {
  display: inline-block;
  padding: 0.3rem 0.875rem;
  border-radius: 100px;
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: #fff;
  margin-bottom: 1rem;
}

.hero-h1 {
  font-size: clamp(2.25rem, 5vw, 4rem);
  font-weight: 900;
  line-height: 1.08;
  letter-spacing: -0.035em;
  color: #fff;
  text-shadow: 0 2px 32px rgba(0,0,0,0.4);
  margin-bottom: 1rem;
}

.hero-sub {
  font-size: clamp(1rem, 1.5vw, 1.125rem);
  line-height: 1.65;
  color: rgba(255,255,255,0.78);
  max-width: 500px;
  text-shadow: 0 1px 12px rgba(0,0,0,0.3);
  margin-bottom: 2rem;
}

.hero-btns { display: flex; gap: 1rem; flex-wrap: wrap; }

.hero-btn-main {
  display: inline-flex;
  align-items: center;
  gap: 0.625rem;
  padding: 0.9375rem 1.875rem;
  border-radius: 100px;
  font-size: 0.9375rem;
  font-weight: 700;
  color: #fff;
  text-decoration: none;
  transition: filter 0.22s, transform 0.22s, box-shadow 0.22s;
  box-shadow: 0 4px 28px rgba(0,0,0,0.35);
}
.hero-btn-main:hover { filter: brightness(1.1); transform: translateY(-3px); }
.hero-btn-main svg { transition: transform 0.2s; }
.hero-btn-main:hover svg { transform: translateX(4px); }

.hero-btn-ghost {
  display: inline-flex;
  align-items: center;
  padding: 0.9375rem 1.875rem;
  border-radius: 100px;
  border: 1.5px solid rgba(255,255,255,0.25);
  font-size: 0.9375rem;
  font-weight: 500;
  color: rgba(255,255,255,0.85);
  text-decoration: none;
  transition: all 0.22s;
}
.hero-btn-ghost:hover { border-color: rgba(255,255,255,0.6); color: #fff; background: rgba(255,255,255,0.06); }

.hero-scroll {
  position: absolute;
  bottom: 2rem;
  left: 50%;
  transform: translateX(-50%);
  z-index: 20;
  width: 46px;
  height: 46px;
  border-radius: 50%;
  background: rgba(255,255,255,0.1);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255,255,255,0.18);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  animation: bounce 2.2s ease-in-out infinite;
}
.hero-scroll:hover { background: rgba(255,255,255,0.2); animation: none; }
@keyframes bounce {
  0%, 100% { transform: translateX(-50%) translateY(0); }
  50% { transform: translateX(-50%) translateY(7px); }
}

/* ════════════════════════════════════════════════════════════════════════════
   S2 — PROBLÈME
════════════════════════════════════════════════════════════════════════════ */
.s-problem { background: #060c1a; }

.prob-stats {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1.25rem;
  margin-top: 2.5rem;
}

.prob-stat {
  background: rgba(255,255,255,0.035);
  border: 1px solid rgba(255,255,255,0.07);
  border-radius: 16px;
  padding: 1.75rem 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  transition: border-color 0.2s;
}
.prob-stat:hover { border-color: rgba(255,255,255,0.14); }
.prob-stat-icon { font-size: 1.75rem; }
.prob-stat-val { font-size: 2rem; font-weight: 800; letter-spacing: -0.04em; line-height: 1; }
.prob-stat-lbl { font-size: 0.875rem; line-height: 1.5; color: rgba(255,255,255,0.5); }

/* ════════════════════════════════════════════════════════════════════════════
   S3 — SOLUTION
════════════════════════════════════════════════════════════════════════════ */
.s-solution { background: #03060e; }

.sol-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 5rem;
  align-items: center;
}

.sol-pts {
  list-style: none;
  padding: 0;
  margin: 1.5rem 0 0;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.sol-pt {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  font-size: 0.9375rem;
  color: rgba(255,255,255,0.85);
}

.sol-check {
  flex-shrink: 0;
  width: 22px;
  height: 22px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.sol-img {
  position: relative;
  border-radius: 20px;
  overflow: hidden;
  aspect-ratio: 4/3;
  box-shadow: 0 40px 80px rgba(0,0,0,0.5);
}
.sol-img img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}
.sol-img-badge {
  position: absolute;
  bottom: 1rem;
  left: 1rem;
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  border-radius: 100px;
  font-size: 0.8125rem;
  font-weight: 700;
  color: #fff;
  backdrop-filter: blur(10px);
}

/* ════════════════════════════════════════════════════════════════════════════
   S4 — CHIFFRES CLÉS
════════════════════════════════════════════════════════════════════════════ */
.s-numbers {
  background: #060c1a;
  border-top: 1px solid rgba(255,255,255,0.05);
  border-bottom: 1px solid rgba(255,255,255,0.05);
}

.numbers-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 2rem;
  text-align: center;
}

.num-item { display: flex; flex-direction: column; gap: 0.5rem; align-items: center; }
.num-ico { font-size: 2rem; }
.num-val { font-size: clamp(1.75rem, 3.5vw, 2.75rem); font-weight: 800; letter-spacing: -0.04em; line-height: 1; }
.num-lbl { font-size: 0.875rem; color: rgba(255,255,255,0.5); max-width: 160px; line-height: 1.4; }

/* ════════════════════════════════════════════════════════════════════════════
   S5 — COUVERTURE
════════════════════════════════════════════════════════════════════════════ */
.s-coverage { background: #030610; }

.cov-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1.25rem;
  margin-top: 2.5rem;
}

.cov-card {
  background: rgba(255,255,255,0.03);
  border: 1px solid rgba(255,255,255,0.07);
  border-radius: 16px;
  padding: 1.75rem;
  transition: border-color 0.2s, transform 0.25s;
}
.cov-card:hover { border-color: rgba(255,255,255,0.15); transform: translateY(-4px); }

.cov-ico {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 52px;
  height: 52px;
  border-radius: 14px;
  font-size: 1.5rem;
  margin-bottom: 1rem;
}
.cov-title { font-size: 1.0625rem; font-weight: 700; color: #fff; margin-bottom: 0.5rem; }
.cov-desc { font-size: 0.875rem; line-height: 1.6; color: rgba(255,255,255,0.5); }

/* ════════════════════════════════════════════════════════════════════════════
   S6 — FORMULES
════════════════════════════════════════════════════════════════════════════ */
/* ════════════════════════════════════════════════════════════════════════════
   S6 — FORMULES (thème clair — style ProductView)
════════════════════════════════════════════════════════════════════════════ */
.s-formulas {
  background: #F0FDFA;
  border-top: none;
}
.s-formulas .s-h2 { color: #1e293b; }
.s-formulas .s-lead { color: #475569; }
.s-formulas .eyebrow { font-weight: 700; letter-spacing: .06em; text-transform: uppercase; font-size: 0.75rem; }

/* ── Sélecteur ménage ───────────────────────────────────────────────────── */
.hh-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1rem;
  max-width: 820px;
  margin: 2rem auto 1rem;
}
.hh-card {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1.25rem 1.4rem;
  background: #fff;
  border: 2px solid #CCFBF1;
  border-radius: 16px;
  cursor: pointer;
  text-align: left;
  transition: border-color 0.2s, box-shadow 0.2s, transform 0.15s;
  font-family: inherit;
  color: #1e293b;
}
.hh-card:hover { border-color: #14B8A6; box-shadow: 0 6px 24px rgba(20,184,166,.15); transform: translateY(-3px); }
.hh-card--active { border-color: #14B8A6; background: #F0FDFA; box-shadow: 0 6px 24px rgba(20,184,166,.2); }
.hh-icon { font-size: 2.2rem; flex-shrink: 0; }
.hh-info { display: flex; flex-direction: column; gap: 3px; flex: 1; }
.hh-label { font-size: 1rem; font-weight: 700; color: #0f172a; }
.hh-desc { font-size: 0.82rem; color: #64748b; }
.hh-check { flex-shrink: 0; }

.hh-note {
  display: flex;
  align-items: flex-start;
  gap: 1rem;
  background: #FFFBEB;
  border: 1.5px solid #FCD34D;
  border-radius: 14px;
  padding: 1rem 1.25rem;
  margin: 0 auto 2.5rem;
  max-width: 820px;
}
.hh-note-icon { font-size: 1.5rem; flex-shrink: 0; margin-top: 2px; }
.hh-note strong { display: block; color: #92400E; font-size: 0.875rem; font-weight: 700; margin-bottom: 4px; }
.hh-note p { font-size: 0.83rem; line-height: 1.6; margin: 0; color: #78350F; }
.hh-note p strong { display: inline; color: #92400E; }

/* ── Cartes formules (thème clair) ──────────────────────────────────────── */
.formulas-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 1.25rem;
  margin-top: 2.5rem;
}

.fc {
  background: #fff;
  border: 2px solid #e2e8f0;
  border-radius: 20px;
  padding: 1.75rem;
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
  transition: border-color 0.2s, box-shadow 0.2s, transform 0.25s;
  position: relative;
}
.fc:hover { border-color: #94a3b8; box-shadow: 0 8px 30px rgba(0,0,0,.1); transform: translateY(-4px); }

.fc--featured {
  border-color: var(--fc-accent, #004B9C);
  background: #fff;
  transform: translateY(-6px);
  box-shadow: 0 20px 48px rgba(0,75,156,.18);
}
.fc--featured:hover { transform: translateY(-10px); }

.fc-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  padding: 0.25rem 0.75rem;
  border-radius: 100px;
  font-size: 0.6875rem;
  font-weight: 700;
  letter-spacing: 0.04em;
  color: #fff;
  margin-bottom: 0.5rem;
}

.fc-name { font-size: 1.2rem; font-weight: 700; color: #0f172a; }
.fc-desc { font-size: 0.8rem; color: #64748b; margin-top: 0.25rem; }

.fc-price { display: flex; align-items: baseline; gap: 0.25rem; margin-top: 0.75rem; flex-wrap: wrap; }
.fc-from { font-size: 0.6875rem; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.08em; }
.fc-amount { font-size: 1.375rem; font-weight: 800; letter-spacing: -0.03em; color: #0f172a; }
.fc-unit { font-size: 0.75rem; color: #94a3b8; }

.fc-list {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  flex: 1;
}

.fc-li {
  display: flex;
  align-items: flex-start;
  gap: 0.5rem;
  font-size: 0.875rem;
  color: #334155;
}
.fc-li svg { flex-shrink: 0; color: #16a34a; margin-top: 2px; }
.fc-li small { color: #94a3b8; }

.fc-cta {
  display: block;
  text-align: center;
  padding: 0.75rem;
  border-radius: 100px;
  font-size: 0.875rem;
  font-weight: 700;
  color: #fff;
  text-decoration: none;
  transition: filter 0.2s, transform 0.2s;
}
.fc-cta:hover { filter: brightness(1.1); transform: translateY(-1px); }

.formulas-more { margin-top: 2rem; text-align: center; }
.btn-compare {
  display: inline-block;
  padding: 0.75rem 1.75rem;
  border-radius: 100px;
  border: 1.5px solid;
  font-size: 0.9375rem;
  font-weight: 600;
  text-decoration: none;
  transition: background 0.2s, opacity 0.2s;
}
.btn-compare:hover { opacity: 0.8; }

/* ════════════════════════════════════════════════════════════════════════════
   S7 — POUR QUI
════════════════════════════════════════════════════════════════════════════ */
.s-audience { background: #030610; }

.aud-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 1.25rem;
  margin-top: 2.5rem;
}

.aud-card {
  background: rgba(255,255,255,0.03);
  border: 1px solid rgba(255,255,255,0.07);
  border-radius: 16px;
  padding: 1.75rem 1.5rem;
  text-align: center;
  transition: border-color 0.2s, transform 0.25s;
}
.aud-card:hover { border-color: rgba(255,255,255,0.15); transform: translateY(-4px); }
.aud-ico { font-size: 2.25rem; display: block; margin-bottom: 0.875rem; }
.aud-title { font-size: 1rem; font-weight: 700; color: #fff; margin-bottom: 0.5rem; }
.aud-desc { font-size: 0.8125rem; line-height: 1.55; color: rgba(255,255,255,0.48); }

/* ════════════════════════════════════════════════════════════════════════════
   S8 — COMMENT ÇA MARCHE
════════════════════════════════════════════════════════════════════════════ */
.s-steps {
  background: #060c1a;
  border-top: 1px solid rgba(255,255,255,0.05);
}

.steps-row {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 2.5rem;
  margin-top: 3rem;
}

.step-head {
  display: flex;
  align-items: center;
  gap: 0;
  margin-bottom: 1.25rem;
  position: relative;
}

.step-num {
  width: 52px;
  height: 52px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.125rem;
  font-weight: 800;
  color: #fff;
  flex-shrink: 0;
  z-index: 1;
}

.step-line {
  flex: 1;
  height: 2px;
  opacity: 0.3;
}

.step-title { font-size: 1.0625rem; font-weight: 700; color: #fff; margin-bottom: 0.5rem; }
.step-desc { font-size: 0.875rem; line-height: 1.65; color: rgba(255,255,255,0.5); }

/* ════════════════════════════════════════════════════════════════════════════
   S9 — FAQ
════════════════════════════════════════════════════════════════════════════ */
.s-faq { background: #030610; }

.faq-layout {
  display: grid;
  grid-template-columns: 340px 1fr;
  gap: 5rem;
  align-items: start;
}

.faq-aside .s-h2 { margin-bottom: 0.75rem; }
.faq-aside .s-lead { margin-bottom: 1.75rem; }

.faq-cta {
  display: inline-flex;
  padding: 0.75rem 1.5rem;
  border-radius: 100px;
  font-size: 0.875rem;
  font-weight: 700;
  color: #fff;
  text-decoration: none;
  transition: filter 0.2s, transform 0.2s;
}
.faq-cta:hover { filter: brightness(1.1); transform: translateY(-2px); }

.faq-list { display: flex; flex-direction: column; gap: 0; }

.faq-item {
  border: 1px solid rgba(255,255,255,0.07);
  border-radius: 14px;
  margin-bottom: 0.75rem;
  overflow: hidden;
  transition: border-color 0.25s;
}

.faq-q {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 1.25rem 1.5rem;
  background: transparent;
  border: none;
  color: #fff;
  font-size: 0.9375rem;
  font-weight: 600;
  text-align: left;
  cursor: pointer;
  transition: background 0.2s;
}
.faq-q:hover { background: rgba(255,255,255,0.04); }

.faq-chev {
  flex-shrink: 0;
  transition: transform 0.3s cubic-bezier(0.34,1.56,0.64,1);
  color: rgba(255,255,255,0.4);
}
.faq-item.open .faq-chev { transform: rotate(180deg); color: #fff; }

.faq-a {
  max-height: 0;
  overflow: hidden;
  transition: max-height 0.4s ease, padding 0.4s ease;
  font-size: 0.9rem;
  line-height: 1.7;
  color: rgba(255,255,255,0.58);
  padding: 0 1.5rem;
}
.faq-item.open .faq-a { max-height: 300px; padding: 0 1.5rem 1.25rem; }

/* ════════════════════════════════════════════════════════════════════════════
   S10 — CTA FINAL
════════════════════════════════════════════════════════════════════════════ */
.s-final {
  background: #03060e;
  border-top: 1px solid rgba(255,255,255,0.05);
  position: relative;
}
.final-glow { position: absolute; inset: 0; pointer-events: none; }

.final-inner { text-align: center; padding-top: 7rem; padding-bottom: 7rem; }

.final-eyebrow {
  display: block;
  font-size: 0.8125rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: rgba(255,255,255,0.35);
  margin-bottom: 1.25rem;
}

.final-h2 {
  font-size: clamp(2.25rem, 5vw, 3.75rem);
  font-weight: 900;
  letter-spacing: -0.04em;
  line-height: 1.05;
  color: #fff;
  margin-bottom: 1.25rem;
}

.final-sub {
  font-size: 1.0625rem;
  line-height: 1.7;
  color: rgba(255,255,255,0.48);
  max-width: 520px;
  margin: 0 auto 2.5rem;
}

.final-btns {
  display: flex;
  gap: 1rem;
  justify-content: center;
  flex-wrap: wrap;
  margin-bottom: 2.5rem;
}

.final-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.625rem;
  padding: 1.0625rem 2.25rem;
  border-radius: 100px;
  font-size: 1rem;
  font-weight: 700;
  color: #fff;
  text-decoration: none;
  transition: filter 0.22s, transform 0.22s;
}
.final-btn:hover { filter: brightness(1.12); transform: translateY(-3px); }
.final-btn svg { transition: transform 0.2s; }
.final-btn:hover svg { transform: translateX(5px); }

.final-btn-ghost {
  display: inline-flex;
  align-items: center;
  padding: 1.0625rem 2.25rem;
  border-radius: 100px;
  border: 1.5px solid rgba(255,255,255,0.2);
  font-size: 1rem;
  font-weight: 500;
  color: rgba(255,255,255,0.75);
  text-decoration: none;
  transition: all 0.22s;
}
.final-btn-ghost:hover { border-color: rgba(255,255,255,0.5); color: #fff; background: rgba(255,255,255,0.05); }

.final-trust {
  display: flex;
  gap: 2rem;
  justify-content: center;
  flex-wrap: wrap;
  font-size: 0.875rem;
  color: rgba(255,255,255,0.32);
}

/* ════════════════════════════════════════════════════════════════════════════
   BARRE MOBILE FLOTTANTE
════════════════════════════════════════════════════════════════════════════ */
.mobile-bar {
  position: fixed;
  bottom: 0; left: 0; right: 0;
  z-index: 300;
  display: none;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 0.875rem 1.25rem;
  background: rgba(3,6,16,0.95);
  backdrop-filter: blur(16px);
  border-top: 1px solid rgba(255,255,255,0.08);
  transform: translateY(100%);
  transition: transform 0.35s cubic-bezier(0.16,1,0.3,1);
}
.mobile-bar.visible { transform: translateY(0); }

.mb-price { display: flex; flex-direction: column; }
.mb-from { font-size: 0.6875rem; color: rgba(255,255,255,0.4); text-transform: uppercase; letter-spacing: 0.08em; }
.mb-val { font-size: 1.125rem; font-weight: 700; }

.mb-cta {
  flex-shrink: 0;
  padding: 0.75rem 1.375rem;
  border-radius: 100px;
  font-size: 0.875rem;
  font-weight: 700;
  color: #fff;
  text-decoration: none;
  transition: filter 0.2s;
}
.mb-cta:hover { filter: brightness(1.1); }

/* ════════════════════════════════════════════════════════════════════════════
   RESPONSIVE
════════════════════════════════════════════════════════════════════════════ */
@media (max-width: 1024px) {
  .aud-grid { grid-template-columns: repeat(2, 1fr); }
  .sol-grid { grid-template-columns: 1fr; gap: 2.5rem; }
  .sol-img { max-height: 340px; }
  .faq-layout { grid-template-columns: 1fr; gap: 2.5rem; }
}

@media (max-width: 768px) {
  .s-inner { padding: 4rem 1.5rem; }
  .numbers-grid { grid-template-columns: repeat(2, 1fr); gap: 1.5rem; }
  .cov-grid { grid-template-columns: repeat(2, 1fr); }
  .prob-stats { grid-template-columns: 1fr; }
  .steps-row { grid-template-columns: 1fr; gap: 2rem; }
  .step-line { display: none; }
  .mobile-bar { display: flex; }
  .pl-snav-links { display: none; }
  .final-trust { gap: 1rem; }
}

@media (max-width: 580px) {
  .cov-grid { grid-template-columns: 1fr; }
  .aud-grid { grid-template-columns: 1fr; }
  .hero-btns { flex-direction: column; }
  .hero-btn-main, .hero-btn-ghost { justify-content: center; }
  .formulas-grid { grid-template-columns: 1fr; }
  .hh-grid { grid-template-columns: 1fr; }
  .hh-note { margin-left: 0; margin-right: 0; }
  .fc--featured { transform: none; }
  .final-btns { flex-direction: column; }
  .final-btn, .final-btn-ghost { justify-content: center; }
}
</style>
