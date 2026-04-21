<template>
  <div class="health-questionnaire-page">
    <!-- Header -->
    <header class="page-header" role="banner">
      <div class="breadcrumb" aria-label="Chemin de navigation">
        <router-link to="/" class="breadcrumb-link">Accueil</router-link>
        <span class="breadcrumb-separator">/</span>
        <router-link to="/products" class="breadcrumb-link">Produits</router-link>
        <span class="breadcrumb-separator">/</span>
        <span class="breadcrumb-current" aria-current="page">Relax Santé</span>
      </div>
      <h1 class="page-title">Relax Santé</h1>
      <p class="page-subtitle">Couverture santé complète pour vous et votre famille</p>
    </header>

    <!-- Main Content -->
    <main class="page-content" role="main">
      <!-- Progress Indicator -->
      <section class="progress-section" aria-label="Progression">
        <div class="progress-steps">
          <div :class="['progress-step', { 'progress-step--active': currentStep === 'questionnaire' }]">
            <span class="step-indicator">1</span>
            <span class="step-label">Questionnaire</span>
          </div>
          <div class="progress-line" :class="{ 'progress-line--completed': currentStep === 'results' }" />
          <div :class="['progress-step', { 'progress-step--active': currentStep === 'results' }]">
            <span class="step-indicator">2</span>
            <span class="step-label">Résultats</span>
          </div>
        </div>
      </section>

      <!-- Questionnaire Step -->
      <Transition name="fade" mode="out-in">
        <section v-if="currentStep === 'questionnaire'" key="questionnaire" class="content-section">
          <HealthQuestionnaire
            @submit="handleQuestionnaireSubmit"
            @cancel="handleCancel"
          />
        </section>

        <!-- Results Step -->
        <section v-else-if="currentStep === 'results' && eligibilityResult" key="results" class="content-section">
          <HealthEligibilityResults
            :result="eligibilityResult"
            @back="handleBackToQuestionnaire"
            @continue="handleContinueSubscription"
            @contact="handleContactUs"
          />
        </section>
      </Transition>
    </main>

    <!-- Footer Note -->
    <footer class="page-footer">
      <div class="footer-content">
        <p class="footer-note">
          💡 <strong>Conseil:</strong> Soyez honnête dans vos réponses. Cela nous aide à vous proposer la meilleure couverture adaptée à vos besoins.
        </p>
        <p class="footer-contact">
          Questions? <router-link to="/contact" class="footer-link">Nous contacter</router-link> |
          <router-link to="/faq/health" class="footer-link">Consulter la FAQ</router-link>
        </p>
      </div>
    </footer>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import HealthQuestionnaire from '@/components/products/HealthQuestionnaire.vue';
import HealthEligibilityResults from '@/components/products/HealthEligibilityResults.vue';
import { checkEligibility } from '@/services/health-eligibility.service';
import type { HealthCondition, EligibilityResult } from '@/types/index';

const router = useRouter();

type Step = 'questionnaire' | 'results';

const currentStep = ref<Step>('questionnaire');
const eligibilityResult = ref<EligibilityResult | null>(null);

const handleQuestionnaireSubmit = (data: {
  conditions: HealthCondition[];
  age: number;
  gender: 'M' | 'F' | 'Other';
  hasOtherConditions: boolean;
}) => {
  // Check eligibility
  const result = checkEligibility(data.conditions);

  // Add age, gender and other info to result
  result.age = data.age;
  result.gender = data.gender;
  result.hasOtherConditions = data.hasOtherConditions;

  // Store result and move to results step
  eligibilityResult.value = result;
  currentStep.value = 'results';

  // Scroll to top
  window.scrollTo({ top: 0, behavior: 'smooth' });
};

const handleBackToQuestionnaire = () => {
  currentStep.value = 'questionnaire';
  window.scrollTo({ top: 0, behavior: 'smooth' });
};

const handleContinueSubscription = () => {
  // Navigate to subscription page with eligibility result
  // For now, just log
  console.log('Continue to subscription:', eligibilityResult.value);
  router.push({
    name: 'ProductHealthSubscription',
    params: { productSlug: 'relax-sante' },
  });
};

const handleContactUs = () => {
  router.push('/contact');
};

const handleCancel = () => {
  router.back();
};
</script>

<style scoped>
/* ═════════════════════════════════════════════════════════════════════════════ */
/* LAYOUT */
/* ═════════════════════════════════════════════════════════════════════════════ */

.health-questionnaire-page {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  background: var(--color-bg);
  font-family: var(--font-sans);
}

/* ═════════════════════════════════════════════════════════════════════════════ */
/* HEADER */
/* ═════════════════════════════════════════════════════════════════════════════ */

.page-header {
  background: linear-gradient(135deg, var(--color-primary) 0%, var(--color-secondary) 100%);
  color: white;
  padding: var(--space-8) var(--space-6);
  text-align: center;
  position: relative;
  overflow: hidden;
}

.page-header::before {
  content: '';
  position: absolute;
  top: -50%;
  right: -10%;
  width: 400px;
  height: 400px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 50%;
  pointer-events: none;
}

.page-header::after {
  content: '';
  position: absolute;
  bottom: -10%;
  left: -5%;
  width: 300px;
  height: 300px;
  background: rgba(255, 255, 255, 0.03);
  border-radius: 50%;
  pointer-events: none;
}

.breadcrumb {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  margin-bottom: var(--space-4);
  font-size: var(--text-sm);
  flex-wrap: wrap;
  position: relative;
  z-index: 1;
}

.breadcrumb-link {
  color: rgba(255, 255, 255, 0.8);
  text-decoration: none;
  transition: color var(--transition-fast);
}

.breadcrumb-link:hover {
  color: white;
}

.breadcrumb-separator {
  color: rgba(255, 255, 255, 0.5);
  opacity: 0.5;
}

.breadcrumb-current {
  color: white;
  font-weight: var(--font-semibold);
}

.page-title {
  margin: 0 0 var(--space-2) 0;
  padding: 0;
  font-size: clamp(2rem, 4vw, 3rem);
  font-weight: var(--font-bold);
  line-height: var(--leading-snug);
  position: relative;
  z-index: 1;
}

.page-subtitle {
  margin: 0;
  padding: 0;
  font-size: var(--text-lg);
  color: rgba(255, 255, 255, 0.9);
  position: relative;
  z-index: 1;
}

/* ═════════════════════════════════════════════════════════════════════════════ */
/* PAGE CONTENT */
/* ═════════════════════════════════════════════════════════════════════════════ */

.page-content {
  flex: 1;
  padding: var(--space-8) var(--space-6);
  max-width: 900px;
  width: 100%;
  margin: 0 auto;
}

/* ═════════════════════════════════════════════════════════════════════════════ */
/* PROGRESS SECTION */
/* ═════════════════════════════════════════════════════════════════════════════ */

.progress-section {
  margin-bottom: var(--space-8);
}

.progress-steps {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  justify-content: center;
}

.progress-step {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-2);
  opacity: 0.5;
  transition: opacity var(--transition-normal);
}

.progress-step--active {
  opacity: 1;
}

.step-indicator {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: var(--color-border);
  color: var(--color-text-secondary);
  font-weight: var(--font-bold);
  transition: all var(--transition-normal);
}

.progress-step--active .step-indicator {
  background: var(--color-primary);
  color: white;
  box-shadow: 0 0 0 4px var(--color-primary-light);
}

.step-label {
  font-size: var(--text-xs);
  font-weight: var(--font-semibold);
  color: var(--color-text);
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.progress-line {
  width: 100px;
  height: 2px;
  background: var(--color-border);
  transition: background var(--transition-normal);
  margin: 0 var(--space-2);
}

.progress-line--completed {
  background: var(--color-primary);
}

/* ═════════════════════════════════════════════════════════════════════════════ */
/* CONTENT SECTION */
/* ═════════════════════════════════════════════════════════════════════════════ */

.content-section {
  animation: fadeIn var(--transition-normal) ease;
}

/* ═════════════════════════════════════════════════════════════════════════════ */
/* FOOTER */
/* ═════════════════════════════════════════════════════════════════════════════ */

.page-footer {
  padding: var(--space-6);
  background: var(--color-surface);
  border-top: 1px solid var(--color-border);
  text-align: center;
}

.footer-content {
  max-width: 900px;
  margin: 0 auto;
  display: grid;
  gap: var(--space-3);
}

.footer-note {
  margin: 0;
  padding: 0;
  font-size: var(--text-sm);
  color: var(--color-text);
  line-height: var(--leading-normal);
}

.footer-contact {
  margin: 0;
  padding: 0;
  font-size: var(--text-sm);
  color: var(--color-text-secondary);
}

.footer-link {
  color: var(--color-primary);
  text-decoration: none;
  transition: color var(--transition-fast);
}

.footer-link:hover {
  color: var(--color-primary-hover);
  text-decoration: underline;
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

.fade-enter-active,
.fade-leave-active {
  transition: all var(--transition-normal);
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
  transform: translateY(8px);
}

/* ═════════════════════════════════════════════════════════════════════════════ */
/* RESPONSIVE */
/* ═════════════════════════════════════════════════════════════════════════════ */

@media (max-width: 768px) {
  .page-header {
    padding: var(--space-6) var(--space-4);
  }

  .page-title {
    font-size: 2rem;
  }

  .page-content {
    padding: var(--space-4);
  }

  .progress-steps {
    flex-wrap: wrap;
    gap: var(--space-4);
  }

  .progress-line {
    display: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .content-section,
  .progress-step,
  .step-indicator {
    animation: none !important;
    transition: none !important;
  }
}
</style>
