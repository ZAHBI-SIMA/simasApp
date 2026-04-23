<template>
  <div class="hrr" :data-level="assessment.level" :class="{ 'hrr--denied': isNonInsurable }">

    <!-- ═══ NIVEAUX 1-4 : Affichage standard (sans mention de niveau) ═══ -->
    <template v-if="!isNonInsurable">
      <!-- Icône + libellé du statut -->
      <div class="hrr-badge">
        <span class="hrr-badge-icon">{{ levelIcon }}</span>
        <div class="hrr-badge-text">
          <h3 class="hrr-label">{{ assessment.label }}</h3>
        </div>
      </div>

      <!-- Message -->
      <p class="hrr-message">{{ statusMessage }}</p>

      <!-- Action préconisée -->
      <div class="hrr-action">
        <strong>Action :</strong> {{ assessment.action }}
      </div>

      <!-- Détail des motifs (sans niveau) -->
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
              <span class="reason-type">{{ typeLabel(reason.type) }}</span>
            </div>
            <div class="reason-label">{{ reason.label }}</div>
            <p v-if="reason.commentary" class="reason-comment">{{ reason.commentary }}</p>
          </li>
        </ul>
      </details>
    </template>

    <!-- ═══ NIVEAU 5 / NON ASSURABLE : Affichage dédié ═══ -->
    <template v-else>
      <!-- Bandeau « Non assurable » très visible -->
      <div class="denied-hero">
        <span class="denied-icon">⛔</span>
        <div class="denied-hero-text">
          <span class="denied-tag">Résultat de l'évaluation</span>
          <h2 class="denied-title">Non assurable</h2>
        </div>
      </div>

      <!-- Message explicatif -->
      <div class="denied-message">
        <p>{{ statusMessage }}</p>
      </div>

      <!-- Motifs (sans niveau) -->
      <details v-if="assessment.reasons.length" class="hrr-details">
        <summary>Motifs invoqués ({{ assessment.reasons.length }})</summary>
        <ul class="reasons">
          <li
            v-for="reason in assessment.reasons"
            :key="`${reason.type}-${reason.code}`"
            class="reason"
          >
            <div class="reason-header">
              <span class="reason-code">{{ reason.code }}</span>
              <span class="reason-type">{{ typeLabel(reason.type) }}</span>
            </div>
            <div class="reason-label">{{ reason.label }}</div>
            <p v-if="reason.commentary" class="reason-comment">{{ reason.commentary }}</p>
          </li>
        </ul>
      </details>

      <!-- Contacts de l'entreprise -->
      <div class="denied-contact">
        <div class="denied-contact-header">
          <span class="denied-contact-icon">📞</span>
          <div>
            <h4 class="denied-contact-title">Besoin de plus de détails sur ce refus ?</h4>
            <p class="denied-contact-sub">
              Nos conseillers sont à votre disposition pour vous expliquer la décision
              et vous orienter vers une offre adaptée à votre situation.
            </p>
          </div>
        </div>
        <div class="denied-contact-list">
          <a href="tel:+2252721250000" class="denied-contact-item">
            <span class="denied-contact-item-icon">📱</span>
            <div class="denied-contact-item-body">
              <span class="denied-contact-item-label">Téléphone</span>
              <span class="denied-contact-item-value">+225 27 21 25 00 00</span>
            </div>
          </a>
          <a href="mailto:contact@simassurance.com" class="denied-contact-item">
            <span class="denied-contact-item-icon">✉️</span>
            <div class="denied-contact-item-body">
              <span class="denied-contact-item-label">Email</span>
              <span class="denied-contact-item-value">contact@simassurance.com</span>
            </div>
          </a>
          <div class="denied-contact-item">
            <span class="denied-contact-item-icon">📍</span>
            <div class="denied-contact-item-body">
              <span class="denied-contact-item-label">Adresse</span>
              <span class="denied-contact-item-value">Plateau, Abidjan — Côte d'Ivoire</span>
            </div>
          </div>
          <div class="denied-contact-item">
            <span class="denied-contact-item-icon">🕐</span>
            <div class="denied-contact-item-body">
              <span class="denied-contact-item-label">Horaires</span>
              <span class="denied-contact-item-value">Lun. – Ven. : 8h – 17h</span>
            </div>
          </div>
        </div>
      </div>
    </template>

    <!-- CTA selon niveau — bouton « Modifier mes réponses » supprimé : la décision est définitive -->
    <div class="hrr-actions" v-if="!isNonInsurable">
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

// Cas "Non assurable" = bloquant et ne nécessite pas de passage médecin-conseil
const isNonInsurable = computed(() => props.assessment.blocking && !props.assessment.requiresReview);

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
.hrr[data-level="5"] { background: #FFFFFF; border-color: #DC2626; color: #1F2937; }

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

/* ═══════════════════════════════════════════════════════════════════════ */
/* Cas « Non assurable » — affichage dédié                                 */
/* ═══════════════════════════════════════════════════════════════════════ */
.hrr--denied { padding: 0; overflow: hidden; }

/* Bandeau rouge bien visible en haut */
.denied-hero {
  display: flex; align-items: center; gap: var(--space-5);
  padding: var(--space-8) var(--space-6);
  background: linear-gradient(135deg, #DC2626 0%, #991B1B 100%);
  color: white;
}
.denied-icon {
  font-size: 4rem; line-height: 1;
  flex-shrink: 0;
  filter: drop-shadow(0 2px 8px rgba(0,0,0,.3));
}
.denied-hero-text { flex: 1; }
.denied-tag {
  display: inline-block;
  font-size: var(--text-xs); font-weight: var(--font-bold);
  text-transform: uppercase; letter-spacing: .15em;
  opacity: 0.85; margin-bottom: 6px;
}
.denied-title {
  font-size: 2.5rem; font-weight: var(--font-bold);
  color: white; margin: 0; line-height: 1.1;
  letter-spacing: -0.01em;
  text-shadow: 0 2px 8px rgba(0,0,0,.25);
}

/* Message explicatif */
.denied-message {
  padding: var(--space-5) var(--space-6);
  background: #FEF2F2;
  border-bottom: 1px solid #FECACA;
}
.denied-message p {
  font-size: var(--text-base);
  line-height: 1.6;
  color: #7F1D1D;
  margin: 0;
}

/* Détails (motifs) — espacement cohérent dans le conteneur sans padding */
.hrr--denied .hrr-details {
  margin: var(--space-4) var(--space-6);
  background: #F9FAFB;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  padding: var(--space-4);
}

/* Bloc contacts */
.denied-contact {
  padding: var(--space-6);
  background: #F8FAFC;
  border-top: 1px solid var(--color-border);
}
.denied-contact-header {
  display: flex; gap: var(--space-4); align-items: flex-start;
  margin-bottom: var(--space-5);
}
.denied-contact-icon { font-size: 2rem; flex-shrink: 0; }
.denied-contact-title {
  font-size: var(--text-lg); font-weight: var(--font-bold);
  color: var(--color-text); margin: 0 0 4px;
}
.denied-contact-sub {
  font-size: var(--text-sm);
  color: var(--color-text-secondary);
  line-height: 1.5; margin: 0;
}
.denied-contact-list {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: var(--space-3);
}
.denied-contact-item {
  display: flex; align-items: center; gap: var(--space-3);
  padding: var(--space-4);
  background: white;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  text-decoration: none;
  color: var(--color-text);
  transition: all .15s;
}
a.denied-contact-item:hover {
  border-color: #DC2626;
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(0,0,0,.08);
}
.denied-contact-item-icon { font-size: 1.5rem; flex-shrink: 0; }
.denied-contact-item-body { display: flex; flex-direction: column; min-width: 0; }
.denied-contact-item-label {
  font-size: var(--text-xs);
  color: var(--color-text-secondary);
  text-transform: uppercase;
  letter-spacing: .05em;
  font-weight: var(--font-semibold);
  margin-bottom: 2px;
}
.denied-contact-item-value {
  font-size: var(--text-sm);
  color: var(--color-text);
  font-weight: var(--font-semibold);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* ═══════════════════════════════════════════════════════════════════════ */
/* Détails (niveaux 1-4)                                                   */
/* ═══════════════════════════════════════════════════════════════════════ */
.hrr-details { background: rgba(255,255,255,0.5); border-radius: var(--radius-lg); padding: var(--space-4); }
.hrr-details summary { cursor: pointer; font-weight: var(--font-semibold); font-size: var(--text-sm); }
.reasons { list-style: none; padding: 0; margin: var(--space-3) 0 0; display: grid; gap: var(--space-3); }
.reason { background: rgba(255,255,255,0.7); padding: var(--space-3); border-radius: var(--radius-md); }
.hrr--denied .reason { background: white; border: 1px solid var(--color-border); }
.reason-header { display: flex; gap: var(--space-2); align-items: center; margin-bottom: var(--space-1); flex-wrap: wrap; }
.reason-code { font-family: monospace; font-weight: var(--font-bold); font-size: var(--text-xs); background: rgba(0,0,0,0.1); padding: 2px 6px; border-radius: var(--radius-sm); }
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
.hrr--denied .hrr-actions { padding: var(--space-5) var(--space-6); border-top: 1px solid var(--color-border); background: white; }

@media (max-width: 640px) {
  .hrr-actions { flex-direction: column-reverse; }
  .hrr-actions .btn { width: 100%; }
  .denied-hero { flex-direction: column; text-align: center; padding: var(--space-6) var(--space-4); }
  .denied-title { font-size: 2rem; }
  .denied-contact-list { grid-template-columns: 1fr; }
}
</style>
