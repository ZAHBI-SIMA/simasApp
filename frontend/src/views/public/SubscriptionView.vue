<template>
  <div class="subscription-page">

    <!-- ── Loading ──────────────────────────────────────────────────────────── -->
    <div v-if="loading" class="page-loader"><div class="spinner" /></div>

    <!-- ── Error ────────────────────────────────────────────────────────────── -->
    <div v-else-if="error" class="error-state">
      <span style="font-size:3rem">⚠️</span>
      <p>{{ error }}</p>
      <RouterLink to="/" class="link-back">← Retour à l'accueil</RouterLink>
    </div>

    <template v-else-if="formula">

      <!-- ── Hero résumé formule ──────────────────────────────────────────── -->
      <section class="sub-hero">
        <div class="sub-hero-inner">
          <RouterLink :to="`/produits/${formula.product.slug}`" class="btn-back">← Retour aux formules</RouterLink>
          <div class="sub-hero-content">
            <div class="sub-hero-info">
              <span class="sub-product-name">{{ formula.product.name }}</span>
              <h1 class="sub-formula-name">{{ formula.name }}</h1>
            </div>
            <div class="sub-hero-price" v-if="selectedClass">
              <span class="sub-price-label">Prime annuelle</span>
              <span class="sub-price-amount">{{ formatFCFA(totalPremium) }}</span>
              <span class="sub-price-class">Classe {{ selectedClass }}</span>
            </div>
          </div>
        </div>
      </section>

      <!-- ── Steps bar ─────────────────────────────────────────────────────── -->
      <div class="steps-bar">
        <div class="steps-bar-inner">
          <div v-for="(s, i) in steps" :key="s.key"
            class="step"
            :class="{ active: currentStep === i + 1, done: currentStep > i + 1 }">
            <span class="step-num">{{ currentStep > i + 1 ? '✓' : i + 1 }}</span>
            {{ s.label }}
          </div>
        </div>
      </div>

      <!-- ══════════════════════════════════════════════════════════════════ -->
      <!-- ÉTAPE 1 — Informations                                            -->
      <!-- ══════════════════════════════════════════════════════════════════ -->
      <div v-if="currentStepKey === 'info'" class="step-content">
        <div class="form-wrapper">

          <!-- Souscripteur -->
          <section class="form-section">
            <div class="form-section-header">
              <span class="form-section-icon">👤</span>
              <div>
                <h2 class="form-section-title">Souscripteur</h2>
                <p class="form-section-sub">La personne qui souscrit le contrat</p>
              </div>
            </div>
            <div class="form-grid">
              <SInput
                v-model="form.subscriberName"
                label="Nom complet"
                placeholder="Ex : Kouassi Jean-Baptiste"
                :required="true"
                :error-message="errors.subscriberName"
              />
              <SInput
                v-model="form.subscriberPhone"
                label="Téléphone"
                type="tel"
                placeholder="Ex : 07 00 00 00 00"
                :required="true"
                :error-message="errors.subscriberPhone"
              />
            </div>
          </section>

          <div class="form-divider" />

          <!-- Assuré -->
          <section class="form-section">
            <div class="form-section-header">
              <span class="form-section-icon">🛡️</span>
              <div>
                <h2 class="form-section-title">Assuré</h2>
                <p class="form-section-sub">La personne couverte par le contrat</p>
              </div>
            </div>
            <div class="form-grid">
              <SInput
                v-model="form.insuredName"
                label="Nom complet"
                placeholder="Ex : Kouassi Jean-Baptiste"
                :required="true"
                :error-message="errors.insuredName"
              />
              <SInput
                v-model="form.insuredPhone"
                label="Téléphone"
                type="tel"
                placeholder="Ex : 07 00 00 00 00"
                :required="true"
                :error-message="errors.insuredPhone"
              />
              <SInput
                v-model="form.insuredBirthDate"
                label="Date de naissance"
                type="date"
                :required="true"
                :error-message="errors.insuredBirthDate"
                :help-text="eligibilityNote"
              />
              <SInput
                v-model="form.insuredCniNumber"
                label="Numéro CNI"
                placeholder="Ex : CI0123456789"
                :required="true"
                :error-message="errors.insuredCniNumber"
              />
              <div class="input-full">
                <SInput
                  v-model="form.activityType"
                  label="Profession / Activité"
                  placeholder="Ex : Enseignant, Mécanicien, Commerçant…"
                  :required="true"
                  :error-message="errors.activityType"
                />
              </div>
              <!-- Classe d'activité (readonly si déjà sélectionnée) -->
              <div class="class-display">
                <label class="s-input-label">Classe de risque <span class="required-star">*</span></label>
                <div class="class-display-grid">
                  <button
                    v-for="c in activityClasses"
                    :key="c.key"
                    type="button"
                    class="class-mini-card"
                    :class="{ 'class-mini-card--active': form.activityClass === c.key }"
                    @click="form.activityClass = c.key"
                  >
                    <span class="class-mini-num">Cl. {{ c.key }}</span>
                    <span class="class-mini-name">{{ c.shortName }}</span>
                  </button>
                </div>
                <p v-if="errors.activityClass" class="field-error">{{ errors.activityClass }}</p>
              </div>
            </div>
          </section>

          <div class="form-divider" />

          <!-- Bénéficiaire -->
          <section class="form-section">
            <div class="form-section-header">
              <span class="form-section-icon">🤝</span>
              <div>
                <h2 class="form-section-title">Bénéficiaire</h2>
                <p class="form-section-sub">La personne qui recevra l'indemnisation</p>
              </div>
            </div>
            <div class="form-grid">
              <SInput
                v-model="form.beneficiaryName"
                label="Nom complet"
                placeholder="Ex : Kouassi Marie"
                :required="true"
                :error-message="errors.beneficiaryName"
              />
              <SInput
                v-model="form.beneficiaryPhone"
                label="Téléphone"
                type="tel"
                placeholder="Ex : 07 00 00 00 00"
                :required="true"
                :error-message="errors.beneficiaryPhone"
              />
            </div>
          </section>

          <div class="form-divider" />

          <!-- Options souscrites -->
          <section class="form-section" v-if="formula.option1Surcharge || formula.option2Surcharges?.length">
            <div class="form-section-header">
              <span class="form-section-icon">➕</span>
              <div>
                <h2 class="form-section-title">Options complémentaires</h2>
                <p class="form-section-sub">Renforcez votre couverture avec des options</p>
              </div>
            </div>
            <div class="options-list">
              <!-- Option 1 -->
              <label class="option-card" v-if="formula.option1Surcharge" :class="{ 'option-card--active': form.option1 }">
                <input type="checkbox" v-model="form.option1" class="option-checkbox" />
                <div class="option-card-body">
                  <div class="option-card-title">Décès Toutes Causes</div>
                  <div class="option-card-desc">Extension de la garantie décès à toutes les causes (non accidentelles incluses)</div>
                </div>
                <span class="option-card-price">+{{ formatFCFA(Number(formula.option1Surcharge)) }}/an</span>
              </label>

              <!-- Option 2 -->
              <div class="option-card-group" v-if="formula.option2Surcharges?.length">
                <div class="option-card-group-title">Indemnité Journalière</div>
                <p class="option-card-group-desc">En cas d'incapacité temporaire, recevez une indemnité journalière</p>
                <div class="ij-options">
                  <button
                    v-for="s in (formula.option2Surcharges as any[])"
                    :key="s.dailyAmount"
                    type="button"
                    class="ij-btn"
                    :class="{ 'ij-btn--active': form.option2DailyAmount === s.dailyAmount }"
                    @click="toggleIJ(s.dailyAmount)"
                  >
                    <span class="ij-daily">{{ formatFCFA(s.dailyAmount) }}/jour</span>
                    <span class="ij-surcharge" v-if="form.activityClass">
                      +{{ formatFCFA(s.byClass[form.activityClass]) }}/an
                    </span>
                  </button>
                </div>
              </div>
            </div>
          </section>

          <!-- CTA -->
          <div class="form-actions">
            <SButton variant="outline" @click="$router.back()">Annuler</SButton>
            <SButton variant="primary" size="lg" @click="goToStep2" :icon-right="'→'">
              Vérifier mes informations
            </SButton>
          </div>
        </div>
      </div>

      <!-- ══════════════════════════════════════════════════════════════════ -->
      <!-- ÉTAPE SANTÉ — Questionnaire d'assurabilité (RelaxSanté)          -->
      <!-- ══════════════════════════════════════════════════════════════════ -->
      <div v-if="currentStepKey === 'health'" class="step-content">
        <div class="recap-wrapper">
          <HealthRiskResult
            v-if="riskAssessment"
            :assessment="riskAssessment"
            @back="retakeQuestionnaire"
            @proceed="afterHealthAssessment"
          />
          <HealthRiskQuestionnaire
            v-else-if="formula"
            :product-slug="formula.product.slug"
            @submit="onHealthSubmit"
            @cancel="currentStep = currentStep - 1"
          />
        </div>
      </div>

      <!-- ══════════════════════════════════════════════════════════════════ -->
      <!-- ÉTAPE 2 — Récapitulatif                                           -->
      <!-- ══════════════════════════════════════════════════════════════════ -->
      <div v-if="currentStepKey === 'recap'" class="step-content">
        <div class="recap-wrapper">
          <h2 class="recap-title">Récapitulatif de votre souscription</h2>
          <p class="recap-subtitle">Vérifiez vos informations avant de procéder au paiement</p>

          <!-- Formule choisie -->
          <div class="recap-card">
            <div class="recap-card-header">
              <span class="recap-card-icon">🛡️</span>
              <h3 class="recap-card-title">Formule choisie</h3>
            </div>
            <div class="recap-rows">
              <div class="recap-row">
                <span class="recap-row-label">Produit</span>
                <span class="recap-row-value">{{ formula.product.name }}</span>
              </div>
              <div class="recap-row">
                <span class="recap-row-label">Formule</span>
                <span class="recap-row-value font-bold">{{ formula.name }}</span>
              </div>
              <div class="recap-row">
                <span class="recap-row-label">Classe de risque</span>
                <span class="recap-row-value">Classe {{ form.activityClass }}</span>
              </div>
              <div class="recap-row" v-if="form.option1">
                <span class="recap-row-label">Option Décès TC</span>
                <span class="recap-row-value">Incluse (+{{ formatFCFA(Number(formula.option1Surcharge)) }})</span>
              </div>
              <div class="recap-row" v-if="form.option2DailyAmount">
                <span class="recap-row-label">Indemnité Journalière</span>
                <span class="recap-row-value">{{ formatFCFA(form.option2DailyAmount) }}/jour incluse</span>
              </div>
              <div class="recap-row recap-row--total">
                <span class="recap-row-label">Prime annuelle</span>
                <span class="recap-row-value recap-total-amount">{{ formatFCFA(totalPremium) }}</span>
              </div>
            </div>
          </div>

          <!-- Souscripteur -->
          <div class="recap-card">
            <div class="recap-card-header">
              <span class="recap-card-icon">👤</span>
              <h3 class="recap-card-title">Souscripteur</h3>
            </div>
            <div class="recap-rows">
              <div class="recap-row">
                <span class="recap-row-label">Nom</span>
                <span class="recap-row-value">{{ form.subscriberName }}</span>
              </div>
              <div class="recap-row">
                <span class="recap-row-label">Téléphone</span>
                <span class="recap-row-value">{{ form.subscriberPhone }}</span>
              </div>
            </div>
          </div>

          <!-- Assuré -->
          <div class="recap-card">
            <div class="recap-card-header">
              <span class="recap-card-icon">🛡️</span>
              <h3 class="recap-card-title">Assuré</h3>
            </div>
            <div class="recap-rows">
              <div class="recap-row">
                <span class="recap-row-label">Nom</span>
                <span class="recap-row-value">{{ form.insuredName }}</span>
              </div>
              <div class="recap-row">
                <span class="recap-row-label">Téléphone</span>
                <span class="recap-row-value">{{ form.insuredPhone }}</span>
              </div>
              <div class="recap-row">
                <span class="recap-row-label">Date de naissance</span>
                <span class="recap-row-value">{{ formatDate(form.insuredBirthDate) }}</span>
              </div>
              <div class="recap-row">
                <span class="recap-row-label">CNI</span>
                <span class="recap-row-value">{{ form.insuredCniNumber }}</span>
              </div>
              <div class="recap-row">
                <span class="recap-row-label">Profession</span>
                <span class="recap-row-value">{{ form.activityType }}</span>
              </div>
            </div>
          </div>

          <!-- Bénéficiaire -->
          <div class="recap-card">
            <div class="recap-card-header">
              <span class="recap-card-icon">🤝</span>
              <h3 class="recap-card-title">Bénéficiaire</h3>
            </div>
            <div class="recap-rows">
              <div class="recap-row">
                <span class="recap-row-label">Nom</span>
                <span class="recap-row-value">{{ form.beneficiaryName }}</span>
              </div>
              <div class="recap-row">
                <span class="recap-row-label">Téléphone</span>
                <span class="recap-row-value">{{ form.beneficiaryPhone }}</span>
              </div>
            </div>
          </div>

          <!-- Évaluation médicale (produits santé) -->
          <div v-if="isHealthProduct && riskAssessment" class="recap-card">
            <div class="recap-card-header">
              <span class="recap-card-icon">🩺</span>
              <h3 class="recap-card-title">Évaluation médicale</h3>
            </div>
            <div class="recap-rows">
              <div class="recap-row">
                <span class="recap-row-label">Niveau de risque</span>
                <span class="recap-row-value font-bold">
                  {{ riskAssessment.level }}/5 — {{ riskAssessment.label }}
                </span>
              </div>
              <div class="recap-row">
                <span class="recap-row-label">Pathologies déclarées</span>
                <span class="recap-row-value">
                  {{ declaredPathologies.length > 0 ? declaredPathologies.join(', ') : 'Aucune' }}
                </span>
              </div>
              <div v-if="riskAssessment.requiresReview" class="recap-row">
                <span class="recap-row-label">Statut souscription</span>
                <span class="recap-row-value" style="color: #B45309; font-weight: 600;">
                  En attente de validation médicale
                </span>
              </div>
            </div>
          </div>

          <!-- Notice éligibilité -->
          <div class="eligibility-notice">
            <span class="eligibility-notice-icon">ℹ️</span>
            <p>
              Votre éligibilité sera vérifiée automatiquement en fonction de votre âge
              (conditions : 15–65 ans). En cas de non-éligibilité, votre dossier sera
              clôturé et aucun paiement ne sera demandé.
            </p>
          </div>

          <!-- CTA -->
          <div class="form-actions">
            <SButton variant="outline" @click="goToStep('info')">← Modifier</SButton>
            <SButton variant="primary" size="lg" @click="goToStep3" :loading="submitting">
              Procéder au paiement Wave →
            </SButton>
          </div>
        </div>
      </div>

      <!-- ══════════════════════════════════════════════════════════════════ -->
      <!-- ÉTAPE 3 — Paiement Wave                                           -->
      <!-- ══════════════════════════════════════════════════════════════════ -->
      <div v-if="currentStepKey === 'payment'" class="step-content">
        <div class="payment-wrapper">
          <div class="payment-card">
            <div class="payment-header">
              <span class="payment-icon">💳</span>
              <h2 class="payment-title">Paiement par Wave</h2>
              <p class="payment-subtitle">Vous allez être redirigé vers Wave CI pour finaliser votre paiement</p>
            </div>

            <!-- Erreur de paiement -->
            <div v-if="errors.wave" class="error-banner">
              <span class="error-icon">⚠️</span>
              <div class="error-content">
                <p class="error-title">Erreur de paiement</p>
                <p class="error-message">{{ errors.wave }}</p>
              </div>
            </div>

            <div class="payment-amount-box">
              <span class="payment-amount-label">Montant à payer</span>
              <span class="payment-amount">{{ formatFCFA(totalPremium) }}</span>
              <span class="payment-amount-freq">Prime annuelle</span>
            </div>

            <div class="payment-steps-info">
              <div class="payment-step-info">
                <span class="payment-step-num">1</span>
                <span>Cliquez sur « Payer avec Wave »</span>
              </div>
              <div class="payment-step-info">
                <span class="payment-step-num">2</span>
                <span>Confirmez le paiement dans l'application Wave</span>
              </div>
              <div class="payment-step-info">
                <span class="payment-step-num">3</span>
                <span>Votre contrat est généré automatiquement</span>
              </div>
            </div>

            <div class="payment-phone-field">
              <SInput
                v-model="wavePhone"
                label="Numéro Wave"
                type="tel"
                placeholder="Ex : 07 00 00 00 00"
                :required="true"
                help-text="Le numéro Wave sur lequel le paiement sera initié"
                :error-message="errors.wavePhone"
              />
            </div>

            <div class="form-actions form-actions--centered">
              <SButton variant="outline" @click="goToStep('recap')" :disabled="submitting">← Retour</SButton>
              <SButton
                variant="primary"
                size="lg"
                :loading="submitting"
                @click="submitPayment"
                style="background: #1DA1F2; border-color: #1DA1F2;"
              >
                💳 Payer {{ formatFCFA(totalPremium) }} avec Wave
              </SButton>
            </div>

            <p class="payment-notice">
              🔒 Paiement sécurisé — Vos données sont protégées par Wave CI
            </p>
          </div>
        </div>
      </div>

    </template>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import SInput from '@/components/ui/SInput.vue';
import SButton from '@/components/ui/SButton.vue';
import HealthRiskQuestionnaire from '@/components/products/HealthRiskQuestionnaire.vue';
import HealthRiskResult from '@/components/products/HealthRiskResult.vue';
import { productsService, formatFCFA } from '@/services/products.service';
import type { Formula, HealthRiskAssessment } from '@/services/products.service';

const route = useRoute();
const router = useRouter();

// ── State ─────────────────────────────────────────────────────────────────
const formula = ref<(Formula & { product: { id: string; slug: string; name: string; accentColor: string; category?: string } }) | null>(null);
const loading = ref(true);
const error = ref('');
const currentStep = ref(1);
const submitting = ref(false);
const wavePhone = ref('');

// Évaluation du risque santé (produits `category === 'health'` uniquement)
const riskAssessment = ref<HealthRiskAssessment | null>(null);
const declaredPathologies = ref<string[]>([]);

const isHealthProduct = computed(() => formula.value?.product?.category === 'health');

const steps = computed(() => {
  const base = [
    { key: 'info',    label: 'Informations' },
    { key: 'recap',   label: 'Récapitulatif' },
    { key: 'payment', label: 'Paiement' },
  ];
  if (isHealthProduct.value) {
    base.splice(1, 0, { key: 'health', label: 'Questionnaire santé' });
  }
  return base;
});

// Clé logique de l'étape courante (indépendante de la numérotation)
const currentStepKey = computed(() => steps.value[currentStep.value - 1]?.key ?? 'info');

// ── Formulaire ────────────────────────────────────────────────────────────
const form = reactive({
  // Souscripteur
  subscriberName: '',
  subscriberPhone: '',
  // Assuré
  insuredName: '',
  insuredPhone: '',
  insuredBirthDate: '',
  insuredCniNumber: '',
  activityType: '',
  activityClass: '' as string,
  // Bénéficiaire
  beneficiaryName: '',
  beneficiaryPhone: '',
  // Options
  option1: false,
  option2DailyAmount: null as number | null,
});

const errors = reactive<Record<string, string>>({});

// ── Classe d'activité passée depuis la page produit (query param) ─────────
const selectedClass = computed(() => form.activityClass || route.query.class as string || '');

// ── Calcul prime totale ───────────────────────────────────────────────────
const totalPremium = computed(() => {
  if (!formula.value || !form.activityClass) return 0;
  const cls = form.activityClass as '1' | '2' | '3' | '4';
  const grid = formula.value.pricingGrid as Record<string, number>;
  let total = grid[cls] ?? 0;
  if (form.option1 && formula.value.option1Surcharge) total += Number(formula.value.option1Surcharge);
  if (form.option2DailyAmount && formula.value.option2Surcharges) {
    const s = (formula.value.option2Surcharges as any[]).find(x => x.dailyAmount === form.option2DailyAmount);
    if (s) total += s.byClass[cls] ?? 0;
  }
  return total;
});

const eligibilityNote = computed(() => {
  if (!form.insuredBirthDate) return 'Conditions : entre 15 et 65 ans';
  const age = Math.floor((Date.now() - new Date(form.insuredBirthDate).getTime()) / (365.25 * 24 * 3600 * 1000));
  if (age < 15 || age > 65) return `⚠️ ${age} ans — hors des conditions d'éligibilité (15–65 ans)`;
  return `✓ ${age} ans — éligible`;
});

// ── Classes d'activité ────────────────────────────────────────────────────
const activityClasses = [
  { key: '1', shortName: 'Sédentaire' },
  { key: '2', shortName: 'Léger' },
  { key: '3', shortName: 'Manuel' },
  { key: '4', shortName: 'Risqué' },
];

// ── Helpers ───────────────────────────────────────────────────────────────
function formatDate(d: string) {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' });
}

function toggleIJ(daily: number) {
  form.option2DailyAmount = form.option2DailyAmount === daily ? null : daily;
}

// ── Validation ────────────────────────────────────────────────────────────
function validate(): boolean {
  Object.keys(errors).forEach(k => delete (errors as any)[k]);
  const required: Array<[keyof typeof form, string]> = [
    ['subscriberName', 'Nom du souscripteur requis'],
    ['subscriberPhone', 'Téléphone du souscripteur requis'],
    ['insuredName', "Nom de l'assuré requis"],
    ['insuredPhone', "Téléphone de l'assuré requis"],
    ['insuredBirthDate', 'Date de naissance requise'],
    ['insuredCniNumber', 'Numéro CNI requis'],
    ['activityType', 'Profession requise'],
    ['beneficiaryName', 'Nom du bénéficiaire requis'],
    ['beneficiaryPhone', 'Téléphone du bénéficiaire requis'],
  ];
  required.forEach(([field, msg]) => {
    if (!form[field]) errors[field] = msg;
  });
  if (!form.activityClass) errors['activityClass'] = 'Sélectionnez une classe d\'activité';
  return Object.keys(errors).length === 0;
}

function validateWavePhone(): boolean {
  if (!wavePhone.value) { errors['wavePhone'] = 'Numéro Wave requis'; return false; }
  return true;
}

// ── Navigation étapes ─────────────────────────────────────────────────────
function goToStep(key: 'info' | 'health' | 'recap' | 'payment') {
  const idx = steps.value.findIndex((s) => s.key === key);
  if (idx === -1) return;
  currentStep.value = idx + 1;
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function goToStep2() {
  if (!validate()) {
    document.querySelector('.s-input-wrapper--error, .field-error')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    return;
  }
  // Pour les produits santé, passer d'abord par le questionnaire d'assurabilité
  if (isHealthProduct.value && !riskAssessment.value) {
    goToStep('health');
    return;
  }
  goToStep('recap');
}

async function goToStep3() {
  submitting.value = true;
  await new Promise(r => setTimeout(r, 600)); // Simule vérification éligibilité
  submitting.value = false;
  goToStep('payment');
}

// ── Handlers questionnaire santé ──────────────────────────────────────────
function onHealthSubmit(payload: { assessment: HealthRiskAssessment; pathologyCodes: string[] }) {
  riskAssessment.value = payload.assessment;
  declaredPathologies.value = payload.pathologyCodes;
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function retakeQuestionnaire() {
  riskAssessment.value = null;
  declaredPathologies.value = [];
}

function afterHealthAssessment() {
  // Niveau 1-2 = souscription directe ; niveau 3-4 = workflow médecin-conseil (même parcours)
  // Niveau 5 : le bouton est désactivé, cette fonction ne sera pas appelée
  goToStep('recap');
}

async function submitPayment() {
  if (!validateWavePhone()) return;
  submitting.value = true;
  try {
    // Construire le payload de souscription
    const payload = {
      formulaId: formula.value!.id,
      subscriberName: form.subscriberName,
      subscriberPhone: form.subscriberPhone,
      insuredName: form.insuredName,
      insuredPhone: form.insuredPhone,
      insuredBirthDate: form.insuredBirthDate,
      insuredCniNumber: form.insuredCniNumber,
      activityType: form.activityType,
      activityClass: form.activityClass,
      beneficiaryName: form.beneficiaryName,
      beneficiaryPhone: form.beneficiaryPhone,
      option1: form.option1,
      option2DailyAmount: form.option2DailyAmount,
      wavePhone: wavePhone.value,
      healthAssessment: riskAssessment.value || undefined,
    };

    // Appel API pour créer la souscription
    const response = await productsService.createSubscription(payload);
    const result: any = response.data || {};

    // Cas 1 — Souscription en attente de validation médicale (santé niveau 3-4)
    if (result.status === 'PENDING_MEDICAL_REVIEW') {
      alert(
        "Votre dossier a bien été enregistré et est en attente de validation médicale.\n" +
        "Vous serez contacté par notre médecin-conseil dans les prochains jours. " +
        "Aucun paiement ne sera débité avant validation.",
      );
      router.push('/');
      return;
    }

    // Cas 2 — Non éligible (âge hors limites)
    if (result.status === 'NOT_ELIGIBLE') {
      alert(
        "Votre dossier n'est pas éligible : " + (result.reason || 'critère d\'âge non respecté.'),
      );
      router.push('/');
      return;
    }

    // Cas 3 — Redirection Wave pour paiement
    if (result.waveRedirectUrl) {
      window.location.href = result.waveRedirectUrl;
    } else {
      error.value = 'Erreur : URL de paiement non reçue';
    }
  } catch (e: any) {
    error.value = e.message || 'Erreur lors de la création de la souscription';
    errors['wave'] = error.value;
  } finally {
    submitting.value = false;
  }
}

// ── Init ──────────────────────────────────────────────────────────────────
onMounted(async () => {
  try {
    const res = await productsService.getFormula(route.params.formulaId as string);
    formula.value = res.data;
    // Pré-remplir la classe depuis le query param (passé depuis ProductView)
    if (route.query.class) form.activityClass = route.query.class as string;
  } catch (e: any) {
    error.value = e.message || 'Formule introuvable';
  } finally {
    loading.value = false;
  }
});
</script>

<style scoped>
.subscription-page { background: var(--color-bg); min-height: 100vh; }

/* ── Hero ──────────────────────────────────────────────────────────────────── */
.sub-hero {
  background: linear-gradient(135deg, var(--color-primary) 0%, #003580 100%);
  padding: var(--space-8) var(--space-6);
}
.sub-hero-inner { max-width: 860px; margin: 0 auto; }
.btn-back { display: inline-flex; align-items: center; gap: 6px; color: rgba(255,255,255,0.7); text-decoration: none; font-size: var(--text-sm); font-weight: var(--font-semibold); margin-bottom: var(--space-5); transition: color .2s; }
.btn-back:hover { color: white; }
.sub-hero-content { display: flex; align-items: flex-end; justify-content: space-between; flex-wrap: wrap; gap: var(--space-4); }
.sub-product-name { font-size: var(--text-xs); font-weight: var(--font-bold); color: var(--color-secondary); text-transform: uppercase; letter-spacing: .1em; display: block; margin-bottom: var(--space-1); }
.sub-formula-name { font-size: 1.75rem; font-weight: var(--font-bold); color: white; }
.sub-hero-price { background: rgba(255,255,255,0.12); border: 1px solid rgba(255,255,255,0.2); border-radius: var(--radius-xl); padding: var(--space-4) var(--space-6); text-align: center; }
.sub-price-label { font-size: var(--text-xs); color: rgba(255,255,255,0.7); display: block; margin-bottom: 2px; }
.sub-price-amount { font-size: 1.5rem; font-weight: var(--font-bold); color: white; display: block; }
.sub-price-class { font-size: var(--text-xs); color: rgba(255,255,255,0.6); display: block; margin-top: 2px; }

/* ── Steps bar ─────────────────────────────────────────────────────────────── */
.steps-bar { background: var(--color-surface); border-bottom: 1px solid var(--color-border); padding: 0 var(--space-6); }
.steps-bar-inner { max-width: 860px; margin: 0 auto; display: flex; align-items: center; height: 56px; gap: 0; }
.step { display: flex; align-items: center; gap: var(--space-2); padding: 0 var(--space-5); height: 100%; font-size: var(--text-sm); font-weight: var(--font-semibold); color: var(--color-text-secondary); border-bottom: 3px solid transparent; flex: 1; justify-content: center; }
.step.active { color: var(--color-primary); border-bottom-color: var(--color-primary); }
.step.done { color: #16A34A; }
.step-num { width: 24px; height: 24px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 0.72rem; font-weight: var(--font-bold); background: var(--color-border); color: var(--color-text-secondary); flex-shrink: 0; }
.step.active .step-num { background: var(--color-primary); color: white; }
.step.done .step-num { background: #22C55E; color: white; }

/* ── Content ───────────────────────────────────────────────────────────────── */
.step-content { padding: var(--space-10) var(--space-6); }
.form-wrapper, .recap-wrapper, .payment-wrapper { max-width: 860px; margin: 0 auto; }

/* ── Form sections ─────────────────────────────────────────────────────────── */
.form-section { margin-bottom: var(--space-8); }
.form-section-header { display: flex; align-items: flex-start; gap: var(--space-3); margin-bottom: var(--space-6); }
.form-section-icon { font-size: 1.5rem; flex-shrink: 0; margin-top: 2px; }
.form-section-title { font-size: var(--text-lg); font-weight: var(--font-bold); color: var(--color-text); margin-bottom: 2px; }
.form-section-sub { font-size: var(--text-sm); color: var(--color-text-secondary); }
.form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: var(--space-5); }
.input-full { grid-column: 1 / -1; }
.form-divider { height: 1px; background: var(--color-border); margin: var(--space-8) 0; }

/* ── Classe mini cards ─────────────────────────────────────────────────────── */
.class-display { grid-column: 1 / -1; }
.s-input-label { font-size: var(--text-sm); font-weight: var(--font-semibold); color: var(--color-text); display: flex; align-items: center; gap: var(--space-1); margin-bottom: var(--space-2); }
.required-star { color: var(--color-error); font-size: var(--text-base); }
.class-display-grid { display: flex; flex-wrap: wrap; gap: var(--space-3); }
.class-mini-card { padding: var(--space-3) var(--space-4); border: 2px solid var(--color-border); border-radius: var(--radius-lg); background: var(--color-surface); cursor: pointer; font-family: inherit; text-align: left; transition: all .15s; display: flex; flex-direction: column; gap: 2px; }
.class-mini-card:hover { border-color: var(--color-primary); }
.class-mini-card--active { border-color: var(--color-primary); background: var(--color-primary-light); }
.class-mini-num { font-size: var(--text-xs); font-weight: var(--font-bold); color: var(--color-primary); }
.class-mini-name { font-size: var(--text-sm); font-weight: var(--font-semibold); color: var(--color-text); }
.field-error { font-size: var(--text-sm); color: var(--color-error); margin-top: var(--space-2); }

/* ── Options ───────────────────────────────────────────────────────────────── */
.options-list { display: flex; flex-direction: column; gap: var(--space-4); }
.option-card { display: flex; align-items: flex-start; gap: var(--space-4); padding: var(--space-5); border: 2px solid var(--color-border); border-radius: var(--radius-xl); background: var(--color-surface); cursor: pointer; transition: all .15s; }
.option-card:hover { border-color: var(--color-primary); }
.option-card--active { border-color: var(--color-primary); background: var(--color-primary-light); }
.option-checkbox { width: 18px; height: 18px; accent-color: var(--color-primary); flex-shrink: 0; margin-top: 2px; }
.option-card-body { flex: 1; }
.option-card-title { font-size: var(--text-base); font-weight: var(--font-bold); color: var(--color-text); margin-bottom: 4px; }
.option-card-desc { font-size: var(--text-sm); color: var(--color-text-secondary); line-height: 1.5; }
.option-card-price { font-size: var(--text-sm); font-weight: var(--font-bold); color: var(--color-primary); white-space: nowrap; }
.option-card-group { padding: var(--space-5); border: 2px solid var(--color-border); border-radius: var(--radius-xl); background: var(--color-surface); }
.option-card-group-title { font-size: var(--text-base); font-weight: var(--font-bold); color: var(--color-text); margin-bottom: 4px; }
.option-card-group-desc { font-size: var(--text-sm); color: var(--color-text-secondary); margin-bottom: var(--space-4); }
.ij-options { display: flex; flex-wrap: wrap; gap: var(--space-3); }
.ij-btn { padding: var(--space-3) var(--space-5); border: 2px solid var(--color-border); border-radius: var(--radius-lg); background: var(--color-bg); cursor: pointer; font-family: inherit; text-align: center; transition: all .15s; }
.ij-btn:hover { border-color: var(--color-primary); }
.ij-btn--active { border-color: var(--color-primary); background: var(--color-primary-light); }
.ij-daily { display: block; font-size: var(--text-sm); font-weight: var(--font-bold); color: var(--color-text); }
.ij-surcharge { display: block; font-size: var(--text-xs); color: var(--color-primary); margin-top: 2px; }

/* ── Form actions ──────────────────────────────────────────────────────────── */
.form-actions { display: flex; align-items: center; justify-content: flex-end; gap: var(--space-4); margin-top: var(--space-10); padding-top: var(--space-6); border-top: 1px solid var(--color-border); }
.form-actions--centered { justify-content: center; }

/* ── Recap ─────────────────────────────────────────────────────────────────── */
.recap-title { font-size: var(--text-2xl); font-weight: var(--font-bold); color: var(--color-text); margin-bottom: var(--space-2); }
.recap-subtitle { font-size: var(--text-base); color: var(--color-text-secondary); margin-bottom: var(--space-8); }
.recap-card { background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-2xl); overflow: hidden; margin-bottom: var(--space-5); }
.recap-card-header { display: flex; align-items: center; gap: var(--space-3); padding: var(--space-4) var(--space-6); background: var(--color-bg); border-bottom: 1px solid var(--color-border); }
.recap-card-icon { font-size: 1.25rem; }
.recap-card-title { font-size: var(--text-base); font-weight: var(--font-bold); color: var(--color-text); }
.recap-rows { padding: var(--space-2) var(--space-6); }
.recap-row { display: flex; justify-content: space-between; align-items: center; padding: var(--space-3) 0; border-bottom: 1px solid var(--color-border); }
.recap-row:last-child { border-bottom: none; }
.recap-row--total { background: var(--color-primary-light); margin: 0 calc(-1 * var(--space-6)); padding: var(--space-3) var(--space-6); }
.recap-row-label { font-size: var(--text-sm); color: var(--color-text-secondary); }
.recap-row-value { font-size: var(--text-sm); color: var(--color-text); font-weight: var(--font-semibold); }
.font-bold { font-weight: var(--font-bold) !important; }
.recap-total-amount { font-size: var(--text-lg); font-weight: var(--font-bold); color: var(--color-primary); }

/* ── Eligibility notice ────────────────────────────────────────────────────── */
.eligibility-notice { display: flex; gap: var(--space-3); align-items: flex-start; background: #EFF6FF; border: 1px solid #BFDBFE; border-radius: var(--radius-xl); padding: var(--space-4) var(--space-5); margin-bottom: var(--space-6); }
.eligibility-notice-icon { font-size: 1.25rem; flex-shrink: 0; }
.eligibility-notice p { font-size: var(--text-sm); color: #1E40AF; line-height: 1.6; }

/* ── Payment ───────────────────────────────────────────────────────────────── */
.payment-card { background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-2xl); padding: var(--space-10); max-width: 560px; margin: 0 auto; text-align: center; }
.payment-icon { font-size: 3rem; display: block; margin-bottom: var(--space-4); }
.payment-title { font-size: var(--text-2xl); font-weight: var(--font-bold); color: var(--color-text); margin-bottom: var(--space-2); }
.payment-subtitle { font-size: var(--text-base); color: var(--color-text-secondary); margin-bottom: var(--space-8); }
.payment-amount-box { background: var(--color-primary-light); border-radius: var(--radius-xl); padding: var(--space-6); margin-bottom: var(--space-8); }
.payment-amount-label { font-size: var(--text-sm); color: var(--color-text-secondary); display: block; margin-bottom: 4px; }
.payment-amount { font-size: 2.25rem; font-weight: var(--font-bold); color: var(--color-primary); display: block; }
.payment-amount-freq { font-size: var(--text-xs); color: var(--color-text-secondary); }
.payment-steps-info { display: flex; flex-direction: column; gap: var(--space-3); margin-bottom: var(--space-8); text-align: left; }
.payment-step-info { display: flex; align-items: center; gap: var(--space-3); font-size: var(--text-sm); color: var(--color-text); }
.payment-step-num { width: 28px; height: 28px; border-radius: 50%; background: var(--color-primary); color: white; display: flex; align-items: center; justify-content: center; font-size: var(--text-xs); font-weight: var(--font-bold); flex-shrink: 0; }
.payment-phone-field { text-align: left; margin-bottom: var(--space-8); }
.payment-notice { margin-top: var(--space-5); font-size: var(--text-xs); color: var(--color-text-secondary); }

/* ── Error banner ──────────────────────────────────────────────────────────── */
.error-banner { display: flex; align-items: flex-start; gap: var(--space-3); background: #FEE2E2; border: 1px solid #FECACA; border-radius: var(--radius-xl); padding: var(--space-4) var(--space-5); margin-bottom: var(--space-6); }
.error-icon { font-size: 1.5rem; flex-shrink: 0; }
.error-content { flex: 1; }
.error-title { font-size: var(--text-sm); font-weight: var(--font-bold); color: #991B1B; margin-bottom: 2px; }
.error-message { font-size: var(--text-sm); color: #7F1D1D; line-height: 1.5; }

/* ── States ────────────────────────────────────────────────────────────────── */
.page-loader { display: flex; justify-content: center; padding: var(--space-16); }
.spinner { width: 48px; height: 48px; border: 3px solid var(--color-border); border-top-color: var(--color-primary); border-radius: 50%; animation: spin .8s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }
.error-state { text-align: center; padding: var(--space-16); display: flex; flex-direction: column; align-items: center; gap: var(--space-4); }
.link-back { color: var(--color-primary); text-decoration: none; font-weight: var(--font-semibold); }

@media (max-width: 640px) {
  .form-grid { grid-template-columns: 1fr; }
  .sub-hero-content { flex-direction: column; align-items: flex-start; }
  .step { font-size: var(--text-xs); padding: 0 var(--space-2); }
  .form-actions { flex-direction: column-reverse; }
  .form-actions .btn { width: 100%; }
}
</style>
