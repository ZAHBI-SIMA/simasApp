<template>
  <div class="home">
    <!-- ── Hero ──────────────────────────────────────────────────────────── -->
    <section class="hero">
      <div class="hero-inner">
        <div class="hero-text">
          <span class="hero-badge">SIM Assurances Côte d'Ivoire</span>
          <h1 class="hero-title">
            Protégez ce qui<br />
            <span class="hero-title-accent">compte vraiment</span>
          </h1>
          <p class="hero-desc">
            Des solutions d'assurance simples, accessibles et adaptées à votre
            vie quotidienne. Souscrivez en quelques minutes, directement en ligne.
          </p>
          <div class="hero-actions">
            <a href="#produits" class="btn-primary">Découvrir nos produits</a>
            <RouterLink to="/auth/login" class="btn-outline">Mon espace client</RouterLink>
          </div>
        </div>
        <div class="hero-visual" aria-hidden="true">
          <div class="hero-card">
            <div class="hero-card-icon">🛡️</div>
            <p class="hero-card-text">Couverture immédiate</p>
          </div>
          <div class="hero-card">
            <div class="hero-card-icon">⚡</div>
            <p class="hero-card-text">Souscription en ligne</p>
          </div>
          <div class="hero-card">
            <div class="hero-card-icon">💳</div>
            <p class="hero-card-text">Paiement par Mobile Money</p>
          </div>
        </div>
      </div>
    </section>

    <!-- ── Comment ça marche ─────────────────────────────────────────────── -->
    <section id="comment-ca-marche" class="how-section">
      <div class="section-inner">
        <div class="section-header">
          <h2 class="section-title">Comment ça marche ?</h2>
          <p class="section-subtitle">
            Souscrivez à votre assurance en 4 étapes simples
          </p>
        </div>

        <div class="steps-grid">
          <div class="step-item" v-for="(s, i) in steps" :key="s.title">
            <div class="step-number">{{ String(i + 1).padStart(2, '0') }}</div>
            <div class="step-icon">{{ s.icon }}</div>
            <h3 class="step-title">{{ s.title }}</h3>
            <p class="step-text">{{ s.text }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- ── Produits ───────────────────────────────────────────────────────── -->
    <section id="produits" class="products-section">
      <div class="section-inner">
        <div class="section-header">
          <h2 class="section-title">Nos produits d'assurance</h2>
          <p class="section-subtitle">
            Choisissez la couverture qui correspond à votre situation
          </p>
        </div>

        <div v-if="loading" class="products-grid">
          <div v-for="i in 3" :key="i" class="product-card product-card--skeleton" />
        </div>

        <div v-else-if="error" class="error-state">
          <p>{{ error }}</p>
          <button class="btn-primary" @click="loadProducts">Réessayer</button>
        </div>

        <div v-else class="products-grid">
          <RouterLink
            v-for="product in products"
            :key="product.slug"
            :to="`/produits/${product.slug}`"
            class="product-card"
            :style="{ '--accent': product.accentColor }"
          >
            <div class="product-card-accent" />
            <div class="product-card-body">
              <div class="product-icon" :style="{ background: product.accentColor + '1A' }">
                {{ productIcon(product.slug) }}
              </div>
              <h3 class="product-name">{{ product.name }}</h3>
              <p class="product-desc">{{ product.description }}</p>
              <div class="product-formulas-count">
                {{ product.formulas.length }} formule{{ product.formulas.length > 1 ? 's' : '' }} disponible{{ product.formulas.length > 1 ? 's' : '' }}
              </div>
            </div>
            <div class="product-card-footer">
              <span class="product-cta">Voir les offres →</span>
            </div>
          </RouterLink>
        </div>
      </div>
    </section>

    <!-- ── Avantages ──────────────────────────────────────────────────────── -->
    <section class="advantages-section">
      <div class="section-inner">
        <h2 class="section-title advantages-title">Pourquoi choisir SIM Assurances ?</h2>
        <div class="advantages-grid">
          <div class="advantage-item" v-for="a in advantages" :key="a.title">
            <span class="advantage-icon">{{ a.icon }}</span>
            <h3 class="advantage-title">{{ a.title }}</h3>
            <p class="advantage-text">{{ a.text }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- ── CTA final ──────────────────────────────────────────────────────── -->
    <section class="cta-section">
      <div class="section-inner cta-inner">
        <h2 class="cta-title">Prêt à vous protéger ?</h2>
        <p class="cta-subtitle">Souscrivez en moins de 5 minutes depuis votre téléphone.</p>
        <a href="#produits" class="btn-primary btn-primary--large">Commencer ma souscription</a>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { productsService, type Product } from '@/services/products.service';

const products = ref<Product[]>([]);
const loading = ref(true);
const error = ref('');

const productIcon = (slug: string): string => {
  const icons: Record<string, string> = {
    'individuel-accident': '🦺',
    'deces': '🕊️',
    'secupro': '💼',
    'home': '🏠',
    'relax-sante': '🩺',
    'voyage': '✈️',
  };
  return icons[slug] ?? '🛡️';
};

const steps = [
  { icon: '🔍', title: 'Choisissez votre produit', text: "Parcourez nos offres et sélectionnez la couverture qui correspond à vos besoins." },
  { icon: '📝', title: 'Remplissez le formulaire', text: "Renseignez vos informations personnelles en quelques minutes, en toute simplicité." },
  { icon: '💳', title: 'Payez en ligne', text: "Réglez votre prime via Wave ou Mobile Money, de manière sécurisée." },
  { icon: '✅', title: 'Recevez votre contrat', text: "Votre attestation d'assurance est générée instantanément et envoyée par email." },
];

const advantages = [
  { icon: '⚡', title: 'Souscription 100% en ligne', text: 'Obtenez votre couverture sans vous déplacer, depuis votre téléphone ou ordinateur.' },
  { icon: '💳', title: 'Paiement par Wave', text: 'Réglez votre prime en toute sécurité via Wave CI, la solution mobile money de référence.' },
  { icon: '📄', title: 'Contrat immédiat', text: "Votre attestation d'assurance est générée et disponible dès la confirmation du paiement." },
  { icon: '🤝', title: 'Accompagnement dédié', text: 'Notre équipe de gestionnaires vous accompagne tout au long de vos démarches sinistres.' },
];

async function loadProducts() {
  loading.value = true;
  error.value = '';
  try {
    const res = await productsService.list();
    products.value = res.data;
  } catch (e: any) {
    error.value = e.message || 'Impossible de charger les produits';
  } finally {
    loading.value = false;
  }
}

onMounted(loadProducts);
</script>

<style scoped>
/* ── Hero ──────────────────────────────────────────────────────────────────── */
.hero {
  background: linear-gradient(135deg, var(--color-primary) 0%, #003580 100%);
  padding: var(--space-16) var(--space-6);
  color: white;
}

.hero-inner {
  max-width: var(--content-max-width);
  margin: 0 auto;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--space-12);
  align-items: center;
}

.hero-badge {
  display: inline-block;
  background: rgba(255, 255, 255, 0.15);
  padding: var(--space-1) var(--space-3);
  border-radius: var(--radius-full);
  font-size: var(--text-xs);
  font-weight: var(--font-semibold);
  letter-spacing: 0.08em;
  text-transform: uppercase;
  margin-bottom: var(--space-4);
}

.hero-title {
  font-size: clamp(2rem, 4vw, 3rem);
  font-weight: var(--font-bold);
  line-height: 1.15;
  margin-bottom: var(--space-5);
  color: white;
}

.hero-title-accent {
  color: var(--color-secondary);
}

.hero-desc {
  font-size: var(--text-lg);
  color: rgba(255, 255, 255, 0.8);
  line-height: 1.7;
  margin-bottom: var(--space-8);
  max-width: 480px;
}

.hero-actions {
  display: flex;
  gap: var(--space-4);
  flex-wrap: wrap;
}

.hero-visual {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.hero-card {
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.15);
  border-radius: var(--radius-xl);
  padding: var(--space-5);
  display: flex;
  align-items: center;
  gap: var(--space-4);
  backdrop-filter: blur(8px);
}

.hero-card-icon { font-size: 1.75rem; }

.hero-card-text {
  font-size: var(--text-sm);
  font-weight: var(--font-semibold);
  color: white;
}

/* ── Buttons ──────────────────────────────────────────────────────────────── */
.btn-primary {
  display: inline-flex;
  align-items: center;
  padding: var(--space-3) var(--space-6);
  background: var(--color-secondary);
  color: white;
  border-radius: var(--radius-lg);
  font-weight: var(--font-semibold);
  font-size: var(--text-sm);
  text-decoration: none;
  transition: all var(--transition-fast);
  border: none;
  cursor: pointer;
}

.btn-primary:hover { background: #3d9fd4; transform: translateY(-1px); }
.btn-primary--large { padding: var(--space-4) var(--space-8); font-size: var(--text-base); }

.btn-outline {
  display: inline-flex;
  align-items: center;
  padding: var(--space-3) var(--space-6);
  border: 2px solid rgba(255, 255, 255, 0.4);
  color: white;
  border-radius: var(--radius-lg);
  font-weight: var(--font-semibold);
  font-size: var(--text-sm);
  text-decoration: none;
  transition: all var(--transition-fast);
}

.btn-outline:hover { border-color: white; background: rgba(255,255,255,0.1); }

/* ── Sections communes ────────────────────────────────────────────────────── */
.section-inner {
  max-width: var(--content-max-width);
  margin: 0 auto;
  padding: 0 var(--space-6);
}

.section-header { text-align: center; margin-bottom: var(--space-12); }

.section-title {
  font-size: clamp(1.5rem, 3vw, 2rem);
  font-weight: var(--font-bold);
  color: var(--color-text);
  margin-bottom: var(--space-3);
}

.section-subtitle {
  font-size: var(--text-lg);
  color: var(--color-text-secondary);
}

/* ── Products ─────────────────────────────────────────────────────────────── */
.products-section {
  padding: var(--space-16) 0;
  background: var(--color-bg);
}

.products-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: var(--space-6);
}

.product-card {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-2xl);
  overflow: hidden;
  text-decoration: none;
  display: flex;
  flex-direction: column;
  transition: all var(--transition-base);
  position: relative;
}

.product-card:hover {
  transform: translateY(-4px);
  box-shadow: var(--shadow-lg);
  border-color: var(--accent);
}

.product-card-accent {
  height: 4px;
  background: var(--accent);
}

.product-card-body {
  padding: var(--space-6);
  flex: 1;
}

.product-icon {
  width: 52px;
  height: 52px;
  border-radius: var(--radius-xl);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
  margin-bottom: var(--space-4);
}

.product-name {
  font-size: var(--text-xl);
  font-weight: var(--font-bold);
  color: var(--color-text);
  margin-bottom: var(--space-2);
}

.product-desc {
  font-size: var(--text-sm);
  color: var(--color-text-secondary);
  line-height: 1.6;
  margin-bottom: var(--space-4);
}

.product-formulas-count {
  font-size: var(--text-xs);
  font-weight: var(--font-semibold);
  color: var(--accent);
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.product-card-footer {
  padding: var(--space-4) var(--space-6);
  border-top: 1px solid var(--color-border);
  display: flex;
  justify-content: flex-end;
}

.product-cta {
  font-size: var(--text-sm);
  font-weight: var(--font-semibold);
  color: var(--accent);
  transition: gap var(--transition-fast);
}

/* ── Skeleton ─────────────────────────────────────────────────────────────── */
.product-card--skeleton {
  height: 280px;
  background: linear-gradient(90deg, var(--color-border) 25%, var(--color-bg) 50%, var(--color-border) 75%);
  background-size: 200% 100%;
  animation: shimmer 1.5s infinite;
  pointer-events: none;
}

@keyframes shimmer {
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}

/* ── Error state ──────────────────────────────────────────────────────────── */
.error-state {
  text-align: center;
  padding: var(--space-12);
  color: var(--color-text-secondary);
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  align-items: center;
}

/* ── How it works ─────────────────────────────────────────────────────────── */
.how-section {
  padding: var(--space-16) 0;
  background: var(--color-bg);
  border-top: 1px solid var(--color-border);
}

.steps-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: var(--space-6);
  position: relative;
}

.step-item {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-2xl);
  padding: var(--space-6);
  text-align: center;
  position: relative;
  transition: all var(--transition-base);
}

.step-item:hover {
  transform: translateY(-4px);
  box-shadow: var(--shadow-lg);
  border-color: var(--color-secondary);
}

.step-number {
  position: absolute;
  top: var(--space-4);
  right: var(--space-5);
  font-size: var(--text-2xl, 1.5rem);
  font-weight: var(--font-bold);
  color: var(--color-secondary);
  opacity: 0.3;
}

.step-icon {
  font-size: 2.5rem;
  margin-bottom: var(--space-4);
}

.step-title {
  font-size: var(--text-base);
  font-weight: var(--font-bold);
  color: var(--color-text);
  margin-bottom: var(--space-2);
}

.step-text {
  font-size: var(--text-sm);
  color: var(--color-text-secondary);
  line-height: 1.6;
}

/* ── Advantages ───────────────────────────────────────────────────────────── */
.advantages-section {
  padding: var(--space-16) 0;
  background: var(--color-surface);
  border-top: 1px solid var(--color-border);
}

.advantages-title { text-align: center; }

.advantages-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: var(--space-8);
  margin-top: var(--space-10);
}

.advantage-item { text-align: center; }

.advantage-icon { font-size: 2.5rem; display: block; margin-bottom: var(--space-3); }

.advantage-title {
  font-size: var(--text-base);
  font-weight: var(--font-bold);
  color: var(--color-text);
  margin-bottom: var(--space-2);
}

.advantage-text {
  font-size: var(--text-sm);
  color: var(--color-text-secondary);
  line-height: 1.6;
}

/* ── CTA final ────────────────────────────────────────────────────────────── */
.cta-section {
  background: linear-gradient(135deg, var(--color-primary) 0%, #003580 100%);
  padding: var(--space-16) 0;
}

.cta-inner { text-align: center; }

.cta-title {
  font-size: clamp(1.5rem, 3vw, 2.25rem);
  font-weight: var(--font-bold);
  color: white;
  margin-bottom: var(--space-3);
}

.cta-subtitle {
  color: rgba(255,255,255,0.8);
  font-size: var(--text-lg);
  margin-bottom: var(--space-8);
}

/* ── Responsive ───────────────────────────────────────────────────────────── */
@media (max-width: 768px) {
  .hero-inner {
    grid-template-columns: 1fr;
  }
  .hero-visual { display: none; }
}
</style>
