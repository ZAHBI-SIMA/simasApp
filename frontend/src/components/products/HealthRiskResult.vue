<template>
  <div class="hrr" :data-level="assessment.level">
    <!-- Icône de niveau -->
    <div class="hrr-badge">
      <span class="hrr-badge-icon">{{ levelIcon }}</span>
      <div class="hrr-badge-text">
        <span class="hrr-level-tag">Niveau {{ assessment.level }} / 5</span>
        <h3 class="hrr-label">{{ assessment.label }}</h3>
      </div>
    </div>

    <!-- Message -->
    <p class="hrr-message">{{ statusMessage }}</p>

    <!-- Action préconisée -->
    <div class="hrr-action">
      <strong>Action :</strong> {{ assessment.action }}
    </div>

    <!-- Détail des motifs -->
    <details v-if="assessment.reasons.length" class="hrr-details">
      <summary>Détail de l'évaluation ({{ assessment.reasons.length }} motif(s))</summary>
      <ul class="reasons">
        <li
          v-for="reason in assessment.reasons"
          :key="`${reason.type}-${reason.code}`"
          class="reason"
        >
          <div class="reason-header">
            <span class="reason-code">{{ reason.code }}</span>
            <span class="reason-level" :data-level="reason.level">Niveau {{ reason.level }}</span>
            <span class="reason-type">{{ typeLabel(reason.type) }}</span>
          </div>
          <div class="reason-label">{{ reason.label }}</div>
          <p v-if="reason.commentary" class="reason-comment">{{ reason.commentary }}</p>
        </li>
      </ul>
    </details>

    <!-- CTA selon niveau -->
    <div class="hrr-actions">
      <SButton variant="outline" @click="$emit('back')">← Modifier mes réponses</SButton>

      <SButton
        v-if="!assessment.blocking"
        variant="primary"
        size="lg"
        @click="$emit('proceed')"
      >
        Continuer la souscription →
      </SButton>

      <SButton
        v-else-if="assessment.requiresReview"
        variant="primary"
        size="lg"
        @click="$emit('proceed')"
      >
        Soumettre au médecin-conseil
      </SButton>

      <SButton
        v-else
        variant="outline"
        size="lg"
        disabled
      >
        Souscription non autorisée
      </SButton>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import SButton from '@/components/ui/SButton.vue';
import type { HealthRiskAssessment } from '@/services/products.service';

const props = defineProps<{
  assessment: HealthRiskAssessment;
}>();

defineEmits<{
  proceed: [];
  back: [];
}>();

const levelIcon = computed(() => {
  switch (props.assessment.level) {
    case 1: return '✅';
    case 2: return '👁️';
    case 3: return '🔍';
    case 4: return '⚠️';
    case 5: return '⛔';
    default: return 'ℹ️';
  }
});

const statusMessage = computed(() => {
  switch (props.assessment.level) {
    case 1:
      return "D'après vos déclarations, votre dossier peut être accepté sans réserve.";
    case 2:
      return "Votre dossier est accepté avec une clause de suivi médical annuel.";
    case 3:
      return "Votre dossier doit être soumis au médecin-conseil pour avis. La souscription sera mise en attente jusqu'à validation.";
    case 4:
      return "Une analyse approfondie et un certificat médical détaillé sont requis. La souscription sera mise en attente jusqu'à validation par notre médecin-conseil.";
    case 5:
      return "Les pathologies déclarées ne permettent pas la souscription à ce contrat dans les conditions standard. Un conseiller pourra vous orienter vers une offre adaptée.";
    default:
      return '';
  }
});

function typeLabel(type: string): string {
  if (type === 'pathology') return 'Pathologie';
  if (type === 'combination') return 'Combinaison';
  if (type === 'rule') return 'Règle automatique';
  return type;
}
</script>

<style scoped>
.hrr {
  border-radius: var(--radius-2xl);
  padding: var(--space-6);
  border: 2px solid;
  display: grid; gap: var(--space-5);
}
.hrr[data-level="1"] { background: #F0FDF4; border-color: #86EFAC; color: #14532D; }
.hrr[data-level="2"] { background: #FFFBEB; border-color: #FDE68A; color: #78350F; }
.hrr[data-level="3"] { background: #FFF7ED; border-color: #FDBA74; color: #7C2D12; }
.hrr[data-level="4"] { background: #FEF2F2; border-color: #FCA5A5; color: #7F1D1D; }
.hrr[data-level="5"] { background: #1F2937; border-color: #4B5563; color: #F9FAFB; }

.hrr-badge { display: flex; align-items: center; gap: var(--space-4); }
.hrr-badge-icon { font-size: 2.5rem; }
.hrr-level-tag { font-size: var(--text-xs); font-weight: var(--font-bold); text-transform: uppercase; letter-spacing: .1em; opacity: 0.8; display: block; margin-bottom: 4px; }
.hrr-label { font-size: 1.5rem; font-weight: var(--font-bold); margin: 0; }

.hrr-message { font-size: var(--text-base); line-height: 1.6; margin: 0; }

.hrr-action {
  background: rgba(255,255,255,0.5);
  padding: var(--space-3) var(--space-4);
  border-radius: var(--radius-lg);
  font-size: var(--text-sm); line-height: 1.5;
}
.hrr[data-level="5"] .hrr-action { background: rgba(255,255,255,0.1); }

/* Détails */
.hrr-details { background: rgba(255,255,255,0.5); border-radius: var(--radius-lg); padding: var(--space-4); }
.hrr[data-level="5"] .hrr-details { background: rgba(255,255,255,0.1); }
.hrr-details summary { cursor: pointer; font-weight: var(--font-semibold); font-size: var(--text-sm); }
.reasons { list-style: none; padding: 0; margin: var(--space-3) 0 0; display: grid; gap: var(--space-3); }
.reason { background: rgba(255,255,255,0.7); padding: var(--space-3); border-radius: var(--radius-md); }
.hrr[data-level="5"] .reason { background: rgba(255,255,255,0.08); }
.reason-header { display: flex; gap: var(--space-2); align-items: center; margin-bottom: var(--space-1); flex-wrap: wrap; }
.reason-code { font-family: monospace; font-weight: var(--font-bold); font-size: var(--text-xs); background: rgba(0,0,0,0.1); padding: 2px 6px; border-radius: var(--radius-sm); }
.hrr[data-level="5"] .reason-code { background: rgba(255,255,255,0.15); }
.reason-type { font-size: var(--text-xs); opacity: 0.7; text-transform: uppercase; letter-spacing: .05em; }
.reason-level { font-size: 0.65rem; font-weight: var(--font-bold); padding: 2px 6px; border-radius: var(--radius-sm); }
.reason-level[data-level="1"] { background: #DCFCE7; color: #166534; }
.reason-level[data-level="2"] { background: #FEF3C7; color: #92400E; }
.reason-level[data-level="3"] { background: #FED7AA; color: #9A3412; }
.reason-level[data-level="4"] { background: #FECACA; color: #991B1B; }
.reason-level[data-level="5"] { background: #1F2937; color: #F9FAFB; }
.reason-label { font-weight: var(--font-semibold); font-size: var(--text-sm); margin-bottom: 4px; }
.reason-comment { font-size: var(--text-xs); opacity: 0.85; margin: 0; line-height: 1.5; }

/* Actions */
.hrr-actions { display: flex; justify-content: flex-end; gap: var(--space-4); flex-wrap: wrap; }

@media (max-width: 640px) {
  .hrr-actions { flex-direction: column-reverse; }
  .hrr-actions .btn { width: 100%; }
}
</style>
