<template>
  <div class="eligibility-results">
    <!-- Status Header -->
    <section class="results-header" :class="`status-${result.status}`">
      <div class="status-icon" :aria-label="`Statut: ${result.status}`">
        {{ getStatusIcon(result.status) }}
      </div>
      <h2 class="status-title">{{ getStatusTitle(result.status) }}</h2>
      <p class="status-message">{{ result.message }}</p>
    </section>

    <!-- Details Section -->
    <section v-if="result.selectedConditions.length > 0" class="details-section">
      <h3 class="section-title">Conditions Déclarées</h3>
      <div class="conditions-list">
        <div v-for="condition in result.selectedConditions" :key="condition" class="condition-item">
          <SBadge
            :variant="getConditionBadgeVariant(condition)"
            size="md"
          >
            {{ getConditionName(condition) }}
          </SBadge>
        </div>
      </div>
    </section>

    <!-- Surcharge Information -->
    <section v-if="result.surchargeRate || result.requiresHospitalization" class="info-section">
      <h3 class="section-title">💰 Informations Tarifaires</h3>
      <div class="info-grid">
        <div v-if="result.surchargeRate" class="info-card">
          <p class="info-label">Surcharge Appliquée</p>
          <p class="info-value">+{{ result.surchargeRate }}%</p>
          <p class="info-desc">Prime majorée de {{ result.surchargeRate }}% en raison de vos conditions</p>
        </div>
        <div v-if="result.requiresHospitalization" class="info-card info-card--warning">
          <p class="info-label">⚠️ Option Obligatoire</p>
          <p class="info-desc">L'hospitalisation est obligatoire avec votre profil de santé</p>
        </div>
        <div class="info-card info-card--highlight">
          <p class="info-label">💡 Exemple de Prime Estimée</p>
          <div class="premium-example">
            <div class="premium-line">
              <span>Base mensuelle</span>
              <span class="premium-base">15.000 FCFA</span>
            </div>
            <div v-if="result.surchargeRate" class="premium-line premium-line--surcharge">
              <span>Surcharge ({{ result.surchargeRate }}%)</span>
              <span class="premium-surcharge">+{{ calculateSurcharge(15000, result.surchargeRate) }} FCFA</span>
            </div>
            <div class="premium-line premium-line--total">
              <span class="total-label">Total mensuel</span>
              <span class="premium-total">{{ calculateTotal(15000, result.surchargeRate) }} FCFA</span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Status-Specific Information -->
    <section v-if="result.status === 'excluded'" class="exclusion-section">
      <div class="alert alert--error" role="alert" aria-label="Information importante">
        <p class="alert-title">❌ Inéligible</p>
        <p v-if="result.conflictingCondition" class="alert-message">
          La condition <strong>{{ result.conflictingCondition }}</strong> est exclue de cette couverture.
        </p>
        <p class="alert-message">
          Nous regrettons que vous ne soyez pas éligible à ce produit. Merci de nous contacter pour explorer d'autres options.
        </p>
      </div>
    </section>

    <section v-if="result.status === 'not_guaranteed'" class="not-guaranteed-section">
      <div class="alert alert--warning" role="alert" aria-label="Attention">
        <p class="alert-title">⚠️ Couverture Limitée</p>
        <p class="alert-message">
          Une ou plusieurs de vos conditions ne sont pas garanties par ce produit.
          Veuillez contacter nos conseillers pour discuter des garanties disponibles.
        </p>
      </div>
    </section>

    <!-- Next Steps -->
    <section class="next-steps-section">
      <h3 class="section-title">Prochaines Étapes</h3>
      <div v-if="isEligible" class="steps-list">
        <div class="step">
          <span class="step-number">1</span>
          <div>
            <p class="step-title">Configurer votre couverture</p>
            <p class="step-desc">Choisissez votre configuration familiale et vos options.</p>
          </div>
        </div>
        <div class="step">
          <span class="step-number">2</span>
          <div>
            <p class="step-title">Validation des informations</p>
            <p class="step-desc">Confirmez les détails et procédez au paiement.</p>
          </div>
        </div>
        <div class="step">
          <span class="step-number">3</span>
          <div>
            <p class="step-title">Activation du contrat</p>
            <p class="step-desc">Recevez vos identifiants et commencez votre couverture.</p>
          </div>
        </div>
      </div>
      <div v-else class="contact-info">
        <p class="contact-text">
          Nous vous invitons à contacter notre équipe pour discuter de votre situation.
        </p>
        <p class="contact-text">
          <strong>Numéro d'assistance:</strong> +225 27 22 44 44 44<br/>
          <strong>Email:</strong> support@simassurance.com
        </p>
      </div>
    </section>

    <!-- AI Analysis -->
    <HealthAIAnalysis 
      :analysis="aiAnalysis"
      :loading="loadingAnalysis"
    />

    <!-- Actions -->
    <section class="results-actions">
      <SButton
        variant="ghost"
        size="lg"
        @click="$emit('back')"
        icon-left="←"
      >
        Retour au questionnaire
      </SButton>
      <SButton
        v-if="isEligible"
        variant="primary"
        size="lg"
        @click="$emit('continue')"
        icon-right="→"
      >
        Continuer la souscription
      </SButton>
      <SButton
        v-else
        variant="secondary"
        size="lg"
        @click="$emit('contact')"
      >
        Nous Contacter
      </SButton>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, onMounted } from 'vue';
import type { EligibilityResult, HealthCondition } from '@/types/index';
import type { HealthAnalysis } from '@/services/health-analysis.service';
import { HEALTH_CONDITIONS, getHealthCondition } from '@/services/health-eligibility.service';
import { healthAnalysisService } from '@/services/health-analysis.service';
import SBadge from '@/components/ui/SBadge.vue';
import SButton from '@/components/ui/SButton.vue';
import HealthAIAnalysis from './HealthAIAnalysis.vue';

interface Props {
  result: EligibilityResult;
}

const props = defineProps<Props>();

defineEmits<{
  back: [];
  continue: [];
  contact: [];
}>();

const isEligible = computed(() => props.result && props.result.status !== 'excluded');

const aiAnalysis = ref<HealthAnalysis | null>(null);
const loadingAnalysis = ref(false);

/**
 * Load AI analysis when component mounts
 */
onMounted(async () => {
  loadingAnalysis.value = true;
  try {
    const analysis = await healthAnalysisService.analyzeResponse({
      conditions: props.result.selectedConditions || [],
      age: props.result.age || 0,
      gender: props.result.gender || 'Other',
      hasOtherConditions: props.result.hasOtherConditions || false,
      eligibilityStatus: props.result.status,
      surchargeRate: props.result.surchargeRate,
    });
    aiAnalysis.value = analysis;
  } catch (error) {
    console.error('Failed to load AI analysis:', error);
    // Continue without analysis if it fails
  } finally {
    loadingAnalysis.value = false;
  }
});

const calculateSurcharge = (baseAmount: number, surchargeRate: number | undefined): string => {
  if (!surchargeRate) return '0';
  const surcharge = Math.round(baseAmount * (surchargeRate / 100));
  return surcharge.toLocaleString('fr-CM', { maximumFractionDigits: 0 });
};

const calculateTotal = (baseAmount: number, surchargeRate: number | undefined): string => {
  const surcharge = surchargeRate ? baseAmount * (surchargeRate / 100) : 0;
  const total = Math.round(baseAmount + surcharge);
  return total.toLocaleString('fr-CM', { maximumFractionDigits: 0 });
};

const getStatusIcon = (status: string): string => {
  const icons: Record<string, string> = {
    eligible: '✅',
    eligible_with_surcharge: '⚠️',
    not_guaranteed: '❓',
    excluded: '❌',
  };
  return icons[status] || '❓';
};

const getStatusTitle = (status: string): string => {
  const titles: Record<string, string> = {
    eligible: 'Félicitations ! Vous êtes éligible',
    eligible_with_surcharge: 'Éligible avec modifier',
    not_guaranteed: 'Couverture partielle',
    excluded: 'Non éligible',
  };
  return titles[status] || 'Résultat';
};

const getConditionBadgeVariant = (condition: HealthCondition): string => {
  return 'outline';
};

const getConditionName = (condition: HealthCondition): string => {
  const conditionInfo = getHealthCondition(condition);
  return conditionInfo?.name || condition;
};
</script>

<style scoped>
/* ═════════════════════════════════════════════════════════════════════════════ */
/* LAYOUT */
/* ═════════════════════════════════════════════════════════════════════════════ */

.eligibility-results {
  display: grid;
  gap: var(--space-6);
  animation: fadeIn var(--transition-normal) ease;
}

/* ═════════════════════════════════════════════════════════════════════════════ */
/* RESULTS HEADER */
/* ═════════════════════════════════════════════════════════════════════════════ */

.results-header {
  padding: var(--space-8);
  border-radius: var(--radius-2xl);
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-4);
  border: 2px solid;
}

.results-header.status-eligible {
  background: linear-gradient(135deg, rgba(16, 185, 129, 0.1) 0%, rgba(16, 185, 129, 0.05) 100%);
  border-color: var(--color-success);
}

.results-header.status-eligible_with_surcharge {
  background: linear-gradient(135deg, rgba(81, 174, 226, 0.1) 0%, rgba(81, 174, 226, 0.05) 100%);
  border-color: var(--color-secondary);
}

.results-header.status-not_guaranteed {
  background: linear-gradient(135deg, rgba(234, 179, 8, 0.1) 0%, rgba(234, 179, 8, 0.05) 100%);
  border-color: var(--color-warning);
}

.results-header.status-excluded {
  background: linear-gradient(135deg, rgba(239, 68, 68, 0.1) 0%, rgba(239, 68, 68, 0.05) 100%);
  border-color: var(--color-error);
}

.status-icon {
  font-size: 3rem;
  line-height: 1;
  animation: bounce 0.6s ease;
}

.status-title {
  margin: 0;
  padding: 0;
  font-size: var(--text-2xl);
  font-weight: var(--font-bold);
  color: var(--color-text);
  line-height: var(--leading-snug);
}

.status-message {
  margin: 0;
  padding: 0;
  font-size: var(--text-base);
  color: var(--color-text-secondary);
  max-width: 500px;
  line-height: var(--leading-normal);
}

/* ═════════════════════════════════════════════════════════════════════════════ */
/* DETAILS SECTION */
/* ═════════════════════════════════════════════════════════════════════════════ */

.details-section {
  display: grid;
  gap: var(--space-4);
  padding: var(--space-6);
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-xl);
}

.section-title {
  margin: 0;
  padding: 0;
  font-size: var(--text-lg);
  font-weight: var(--font-semibold);
  color: var(--color-text);
  line-height: var(--leading-snug);
}

.conditions-list {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-3);
}

.condition-item {
  display: flex;
  align-items: center;
}

/* ═════════════════════════════════════════════════════════════════════════════ */
/* INFO SECTION */
/* ═════════════════════════════════════════════════════════════════════════════ */

.info-section {
  display: grid;
  gap: var(--space-4);
  padding: var(--space-6);
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-xl);
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: var(--space-4);
}

.info-card {
  padding: var(--space-5);
  background: var(--color-bg);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  text-align: center;
}

.info-card--warning {
  background: rgba(81, 174, 226, 0.05);
  border-color: var(--color-secondary);
}

.info-card--highlight {
  background: linear-gradient(135deg, rgba(0, 75, 156, 0.08) 0%, rgba(81, 174, 226, 0.05) 100%);
  border-color: var(--color-secondary);
  border-width: 2px;
}

.premium-example {
  display: grid;
  gap: var(--space-3);
  margin-top: var(--space-3);
  padding: var(--space-4);
  background: var(--color-bg);
  border-radius: var(--radius-lg);
  font-size: var(--text-sm);
}

.premium-line {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: var(--space-2) 0;
  border-bottom: 1px solid var(--color-border);
}

.premium-line:last-child {
  border-bottom: none;
}

.premium-line--surcharge {
  color: var(--color-secondary);
}

.premium-line--total {
  border-top: 2px solid var(--color-border);
  padding-top: var(--space-3);
  padding-bottom: 0;
  font-weight: var(--font-semibold);
  color: var(--color-primary);
}

.premium-base {
  font-weight: var(--font-semibold);
  color: var(--color-text);
}

.premium-surcharge {
  font-weight: var(--font-semibold);
  color: var(--color-secondary);
}

.premium-total {
  font-size: var(--text-lg);
  font-weight: var(--font-bold);
  color: var(--color-primary);
}

.total-label {
  font-weight: var(--font-bold);
}

.info-label {
  margin: 0 0 var(--space-2) 0;
  padding: 0;
  font-size: var(--text-sm);
  font-weight: var(--font-semibold);
  color: var(--color-text);
}

.info-value {
  margin: 0 0 var(--space-2) 0;
  padding: 0;
  font-size: 2rem;
  font-weight: var(--font-bold);
  color: var(--color-primary);
}

.info-desc {
  margin: 0;
  padding: 0;
  font-size: var(--text-sm);
  color: var(--color-text-secondary);
  line-height: var(--leading-normal);
}

/* ═════════════════════════════════════════════════════════════════════════════ */
/* ALERTS */
/* ═════════════════════════════════════════════════════════════════════════════ */

.alert {
  padding: var(--space-5);
  border-radius: var(--radius-lg);
  border-left: 4px solid;
}

.alert--error {
  background: var(--color-error-bg);
  border-color: var(--color-error);
}

.alert--warning {
  background: var(--color-warning-bg);
  border-color: var(--color-warning);
}

.alert-title {
  margin: 0 0 var(--space-2) 0;
  padding: 0;
  font-size: var(--text-base);
  font-weight: var(--font-bold);
  color: var(--color-error);
}

.alert--warning .alert-title {
  color: var(--color-warning);
}

.alert-message {
  margin: 0 0 var(--space-2) 0;
  padding: 0;
  font-size: var(--text-sm);
  line-height: var(--leading-normal);
}

.alert-message:last-child {
  margin-bottom: 0;
}

/* ═════════════════════════════════════════════════════════════════════════════ */
/* NEXT STEPS */
/* ═════════════════════════════════════════════════════════════════════════════ */

.next-steps-section {
  display: grid;
  gap: var(--space-4);
  padding: var(--space-6);
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-xl);
}

.steps-list {
  display: grid;
  gap: var(--space-4);
}

.step {
  display: flex;
  gap: var(--space-4);
  padding: var(--space-4);
  background: var(--color-bg);
  border-radius: var(--radius-lg);
  border-left: 3px solid var(--color-primary);
}

.step-number {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: var(--color-primary);
  color: white;
  font-weight: var(--font-bold);
  font-size: var(--text-lg);
  flex-shrink: 0;
}

.step-title {
  margin: 0 0 var(--space-1) 0;
  padding: 0;
  font-size: var(--text-base);
  font-weight: var(--font-semibold);
  color: var(--color-text);
  line-height: var(--leading-snug);
}

.step-desc {
  margin: 0;
  padding: 0;
  font-size: var(--text-sm);
  color: var(--color-text-secondary);
  line-height: var(--leading-normal);
}

.contact-info {
  display: grid;
  gap: var(--space-3);
  padding: var(--space-4);
  background: var(--color-bg);
  border-radius: var(--radius-lg);
}

.contact-text {
  margin: 0;
  padding: 0;
  font-size: var(--text-sm);
  color: var(--color-text);
  line-height: var(--leading-normal);
}

/* ═════════════════════════════════════════════════════════════════════════════ */
/* ACTIONS */
/* ═════════════════════════════════════════════════════════════════════════════ */

.results-actions {
  display: flex;
  gap: var(--space-3);
  justify-content: flex-end;
  padding: var(--space-6);
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-xl);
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

@keyframes bounce {
  0%, 100% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.1);
  }
}

/* ═════════════════════════════════════════════════════════════════════════════ */
/* RESPONSIVE */
/* ═════════════════════════════════════════════════════════════════════════════ */

@media (max-width: 768px) {
  .results-actions {
    flex-direction: column;
  }

  .status-icon {
    font-size: 2rem;
  }

  .status-title {
    font-size: var(--text-xl);
  }
}

@media (prefers-reduced-motion: reduce) {
  .eligibility-results,
  .status-icon {
    animation: none;
  }
}
</style>
