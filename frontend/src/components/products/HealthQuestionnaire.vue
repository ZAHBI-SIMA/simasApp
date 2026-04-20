<template>
  <div class="health-questionnaire">
    <!-- Header -->
    <section class="questionnaire-header">
      <h2 class="questionnaire-title">Questionnaire de Santé</h2>
      <p class="questionnaire-subtitle">
        Veuillez répondre honnêtement aux questions ci-dessous pour évaluer votre admissibilité.
      </p>
    </section>

    <!-- Conditions Section -->
    <section class="conditions-section" aria-labelledby="conditions-heading">
      <h3 id="conditions-heading" class="section-title">Avez-vous l'une des conditions following de santé chronique?</h3>
      <p class="section-description">
        Sélectionnez toutes les conditions qui s'appliquent à vous.
      </p>

      <!-- Condition Categories -->
      <div class="conditions-grid">
        <!-- Cardiovascular -->
        <fieldset class="condition-category" role="group" aria-label="Conditions cardiovasculaires">
          <legend class="category-title">🫀 Conditions Cardiovasculaires</legend>
          <div class="condition-options">
            <label v-for="condition in cardiovascularConditions" :key="condition.id" class="condition-checkbox">
              <input
                type="checkbox"
                :checked="selectedConditions.includes(condition.id)"
                :value="condition.id"
                @change="toggleCondition(condition.id)"
                :aria-label="condition.name"
              />
              <span class="checkbox-label">{{ condition.name }}</span>
            </label>
          </div>
        </fieldset>

        <!-- Endocrine -->
        <fieldset class="condition-category" role="group" aria-label="Conditions endocrines">
          <legend class="category-title">🔬 Conditions Endocrines</legend>
          <div class="condition-options">
            <label v-for="condition in endocrineConditions" :key="condition.id" class="condition-checkbox">
              <input
                type="checkbox"
                :checked="selectedConditions.includes(condition.id)"
                :value="condition.id"
                @change="toggleCondition(condition.id)"
                :aria-label="condition.name"
              />
              <span class="checkbox-label">{{ condition.name }}</span>
            </label>
          </div>
        </fieldset>

        <!-- Infection -->
        <fieldset v-if="infectionConditions.length > 0" class="condition-category" role="group" aria-label="Conditions infectieuses">
          <legend class="category-title">🦠 Conditions Infectieuses</legend>
          <div class="condition-options">
            <label v-for="condition in infectionConditions" :key="condition.id" class="condition-checkbox">
              <input
                type="checkbox"
                :checked="selectedConditions.includes(condition.id)"
                :value="condition.id"
                @change="toggleCondition(condition.id)"
                :aria-label="condition.name"
              />
              <span class="checkbox-label">{{ condition.name }}</span>
            </label>
          </div>
        </fieldset>

        <!-- Other -->
        <fieldset class="condition-category" role="group" aria-label="Autres conditions">
          <legend class="category-title">📋 Autres Conditions</legend>
          <div class="condition-options">
            <label v-for="condition in otherConditions" :key="condition.id" class="condition-checkbox">
              <input
                type="checkbox"
                :checked="selectedConditions.includes(condition.id)"
                :value="condition.id"
                @change="toggleCondition(condition.id)"
                :aria-label="condition.name"
              />
              <span class="checkbox-label">{{ condition.name }}</span>
            </label>
          </div>
        </fieldset>
      </div>
    </section>

    <!-- Demographics Section -->
    <section class="demographics-section">
      <h3 class="section-title">Informations Personnelles</h3>

      <!-- Age Input -->
      <div class="form-group">
        <label for="age-input" class="form-label">
          Âge<span class="required" aria-label="requis">*</span>
        </label>
        <input
          id="age-input"
          v-model.number="form.age"
          type="number"
          min="0"
          max="120"
          placeholder="Ex: 35"
          class="form-input"
          required
          aria-required="true"
          aria-describedby="age-help"
        />
        <p id="age-help" class="form-help">Entre 0 et 120 ans</p>
      </div>

      <!-- Gender Selection -->
      <div class="form-group">
        <label class="form-label">
          Genre<span class="required" aria-label="requis">*</span>
        </label>
        <div class="gender-options" role="group" aria-label="Sélectionner votre genre">
          <label class="radio-option">
            <input
              type="radio"
              v-model="form.gender"
              value="M"
              name="gender"
              required
            />
            <span>Homme</span>
          </label>
          <label class="radio-option">
            <input
              type="radio"
              v-model="form.gender"
              value="F"
              name="gender"
              required
            />
            <span>Femme</span>
          </label>
          <label class="radio-option">
            <input
              type="radio"
              v-model="form.gender"
              value="Other"
              name="gender"
            />
            <span>Autre</span>
          </label>
        </div>
      </div>

      <!-- Other Conditions -->
      <div class="form-group form-group--checkbox">
        <label class="checkbox-label">
          <input
            v-model="form.hasOtherConditions"
            type="checkbox"
            aria-label="Avez-vous d'autres conditions de santé non listées?"
          />
          <span>Avez-vous d'autres conditions de santé non listées?</span>
        </label>
      </div>
    </section>

    <!-- Actions -->
    <section class="questionnaire-actions">
      <SButton
        variant="ghost"
        size="lg"
        @click="$emit('cancel')"
        type="button"
      >
        Annuler
      </SButton>
      <SButton
        variant="primary"
        size="lg"
        :disabled="!isFormValid"
        :loading="loading"
        @click="handleSubmit"
        type="button"
        aria-label="Vérifier l'admissibilité"
      >
        {{ loading ? 'Vérification...' : 'Vérifier l\'admissibilité' }}
      </SButton>
    </section>

    <!-- Info Box -->
    <div class="info-box" role="note" aria-label="Information importante">
      <p class="info-icon">ℹ️</p>
      <p class="info-text">
        Vos réponses nous aideront à évaluer votre admissibilité à ce produit d'assurance santé.
        Toutes les informations seront traitées confidentiellement.
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { HEALTH_CONDITIONS } from '@/services/health-eligibility.service';
import type { HealthCondition, HealthConditionInfo } from '@/types/index';
import SButton from '@/components/ui/SButton.vue';

const emit = defineEmits<{
  submit: [{ conditions: HealthCondition[]; age: number; gender: 'M' | 'F' | 'Other'; hasOtherConditions: boolean }];
  cancel: [];
}>();

const loading = ref(false);

const selectedConditions = ref<HealthCondition[]>([]);
const form = ref({
  age: null as number | null,
  gender: '' as 'M' | 'F' | 'Other' | '',
  hasOtherConditions: false,
});

const allConditions = computed(() => Object.values(HEALTH_CONDITIONS));

const cardiovascularConditions = computed(() =>
  allConditions.value.filter((c) => c.category === 'cardiovascular')
);

const endocrineConditions = computed(() =>
  allConditions.value.filter((c) => c.category === 'endocrine')
);

const infectionConditions = computed(() =>
  allConditions.value.filter((c) => c.category === 'infection')
);

const otherConditions = computed(() =>
  allConditions.value.filter((c) => !c.category || (c.category !== 'cardiovascular' && c.category !== 'endocrine' && c.category !== 'infection'))
);

const isFormValid = computed(() => {
  return form.value.age !== null && form.value.age > 0 && form.value.gender !== '';
});

const toggleCondition = (condition: HealthCondition) => {
  const index = selectedConditions.value.indexOf(condition);
  if (index > -1) {
    selectedConditions.value.splice(index, 1);
  } else {
    selectedConditions.value.push(condition);
  }
};

const handleSubmit = async () => {
  if (!isFormValid.value) return;

  loading.value = true;
  try {
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 500));

    // Emit results
    emit('submit', {
      conditions: selectedConditions.value,
      age: form.value.age!,
      gender: form.value.gender as 'M' | 'F' | 'Other',
      hasOtherConditions: form.value.hasOtherConditions,
    });
  } finally {
    loading.value = false;
  }
};
</script>

<style scoped>
/* ═════════════════════════════════════════════════════════════════════════════ */
/* LAYOUT */
/* ═════════════════════════════════════════════════════════════════════════════ */

.health-questionnaire {
  display: grid;
  gap: var(--space-8);
  animation: fadeIn var(--transition-normal) ease;
}

/* ═════════════════════════════════════════════════════════════════════════════ */
/* HEADER */
/* ═════════════════════════════════════════════════════════════════════════════ */

.questionnaire-header {
  text-align: center;
  padding: var(--space-6);
  background: linear-gradient(135deg, var(--color-primary-light) 0%, rgba(81, 174, 226, 0.1) 100%);
  border-radius: var(--radius-2xl);
  border: 1px solid var(--color-border);
}

.questionnaire-title {
  margin: 0 0 var(--space-2) 0;
  padding: 0;
  font-size: var(--text-2xl);
  font-weight: var(--font-bold);
  color: var(--color-primary);
  line-height: var(--leading-snug);
}

.questionnaire-subtitle {
  margin: 0;
  padding: 0;
  font-size: var(--text-base);
  color: var(--color-text-secondary);
  line-height: var(--leading-normal);
}

/* ═════════════════════════════════════════════════════════════════════════════ */
/* CONDITIONS SECTION */
/* ═════════════════════════════════════════════════════════════════════════════ */

.conditions-section {
  display: grid;
  gap: var(--space-4);
}

.section-title {
  margin: 0;
  padding: 0;
  font-size: var(--text-lg);
  font-weight: var(--font-bold);
  color: var(--color-text);
  line-height: var(--leading-snug);
}

.section-description {
  margin: 0;
  padding: 0;
  font-size: var(--text-sm);
  color: var(--color-text-secondary);
  line-height: var(--leading-normal);
}

.conditions-grid {
  display: grid;
  gap: var(--space-6);
}

.condition-category {
  border: 1px solid var(--color-border);
  border-radius: var(--radius-xl);
  padding: var(--space-5);
  background: var(--color-surface);
}

.category-title {
  margin: 0 0 var(--space-3) 0;
  padding: 0;
  font-size: var(--text-base);
  font-weight: var(--font-semibold);
  color: var(--color-primary);
  display: block;
  line-height: var(--leading-snug);
}

.condition-options {
  display: grid;
  gap: var(--space-3);
}

.condition-checkbox {
  display: flex;
  align-items: flex-start;
  gap: var(--space-3);
  cursor: pointer;
  padding: var(--space-2);
  border-radius: var(--radius-lg);
  transition: background-color var(--transition-fast);
}

.condition-checkbox:hover {
  background: var(--color-bg);
}

.condition-checkbox input[type='checkbox'] {
  flex-shrink: 0;
  width: 20px;
  height: 20px;
  margin-top: 2px;
  cursor: pointer;
  accent-color: var(--color-primary);
}

.checkbox-label {
  flex: 1;
  font-size: var(--text-sm);
  color: var(--color-text);
  line-height: var(--leading-normal);
  user-select: none;
}

/* ═════════════════════════════════════════════════════════════════════════════ */
/* DEMOGRAPHICS SECTION */
/* ═════════════════════════════════════════════════════════════════════════════ */

.demographics-section {
  display: grid;
  gap: var(--space-5);
  padding: var(--space-5);
  background: var(--color-bg);
  border-radius: var(--radius-xl);
}

.form-group {
  display: grid;
  gap: var(--space-2);
}

.form-label {
  font-size: var(--text-sm);
  font-weight: var(--font-semibold);
  color: var(--color-text);
  line-height: var(--leading-snug);
  display: flex;
  align-items: center;
  gap: var(--space-1);
}

.required {
  color: var(--color-error);
}

.form-input {
  padding: var(--space-3) var(--space-4);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  font-size: var(--text-base);
  font-family: var(--font-sans);
  color: var(--color-text);
  background: var(--color-surface);
  transition: all var(--transition-fast);
  min-height: 44px;
}

.form-input:focus {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
  border-color: var(--color-primary);
}

.form-help {
  margin: 0;
  padding: 0;
  font-size: var(--text-xs);
  color: var(--color-text-secondary);
  line-height: var(--leading-tight);
}

.gender-options {
  display: flex;
  gap: var(--space-3);
  flex-wrap: wrap;
}

.radio-option {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  cursor: pointer;
  font-size: var(--text-sm);
  color: var(--color-text);
}

.radio-option input[type='radio'] {
  cursor: pointer;
  accent-color: var(--color-primary);
}

.form-group--checkbox {
  gap: var(--space-2);
}

.form-group--checkbox .checkbox-label {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-3);
  background: var(--color-surface);
  border-radius: var(--radius-lg);
  border: 1px solid var(--color-border);
  transition: all var(--transition-fast);
}

.form-group--checkbox .checkbox-label:hover {
  border-color: var(--color-primary);
}

.form-group--checkbox input[type='checkbox'] {
  flex-shrink: 0;
  accent-color: var(--color-primary);
}

/* ═════════════════════════════════════════════════════════════════════════════ */
/* ACTIONS */
/* ═════════════════════════════════════════════════════════════════════════════ */

.questionnaire-actions {
  display: flex;
  gap: var(--space-3);
  justify-content: flex-end;
  padding: var(--space-6);
  background: var(--color-surface);
  border-radius: var(--radius-xl);
  border: 1px solid var(--color-border);
}

/* ═════════════════════════════════════════════════════════════════════════════ */
/* INFO BOX */
/* ═════════════════════════════════════════════════════════════════════════════ */

.info-box {
  display: flex;
  gap: var(--space-3);
  padding: var(--space-4);
  background: var(--color-info-bg);
  border: 1px solid var(--color-info);
  border-radius: var(--radius-lg);
  align-items: flex-start;
}

.info-icon {
  flex-shrink: 0;
  font-size: 1.5rem;
  margin: 0;
}

.info-text {
  margin: 0;
  padding: 0;
  font-size: var(--text-sm);
  color: var(--color-info);
  line-height: var(--leading-normal);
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

/* ═════════════════════════════════════════════════════════════════════════════ */
/* RESPONSIVE */
/* ═════════════════════════════════════════════════════════════════════════════ */

@media (max-width: 768px) {
  .questionnaire-actions {
    flex-direction: column;
  }

  .conditions-grid {
    gap: var(--space-4);
  }
}

@media (prefers-reduced-motion: reduce) {
  .health-questionnaire {
    animation: none;
  }
}
</style>
