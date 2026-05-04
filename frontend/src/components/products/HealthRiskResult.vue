<template>
  <div class="hrr" :data-outcome="outcome">

    <!-- ═══ OUTCOME 1 : Éligible ═══ -->
    <template v-if="outcome === 'eligible'">
      <div class="hrr-hero hrr-hero--green">
        <span class="hrr-hero-icon">✅</span>
        <div>
          <span class="hrr-hero-tag">Résultat du questionnaire</span>
          <h2 class="hrr-hero-title">Félicitations, vous êtes éligible !</h2>
        </div>
      </div>
      <p class="hrr-body">
        Votre profil de santé ne présente aucun antécédent médical à déclarer.
        Vous pouvez poursuivre votre souscription sans réserve.
      </p>
      <div class="hrr-actions">
        <SButton variant="primary" size="lg" @click="$emit('proceed')">
          Continuer la souscription →
        </SButton>
      </div>
    </template>

    <!-- ═══ OUTCOME 2 : Analyse d'adhésion (1 pathologie) ═══ -->
    <template v-else-if="outcome === 'review'">
      <div class="hrr-hero hrr-hero--amber">
        <span class="hrr-hero-icon">🕐</span>
        <div>
          <span class="hrr-hero-tag">Résultat du questionnaire</span>
          <h2 class="hrr-hero-title">Votre cas nécessite une analyse d'adhésion</h2>
        </div>
      </div>
      <p class="hrr-body">
        En raison de l'antécédent médical déclaré, votre dossier doit faire l'objet
        d'une analyse avant validation. La souscription est temporairement suspendue.
      </p>
      <div class="hrr-contact hrr-contact--amber">
        <div class="hrr-contact-head">
          <span class="hrr-contact-icon">📞</span>
          <div>
            <h4 class="hrr-contact-title">Un gestionnaire vous rappellera</h4>
            <p class="hrr-contact-sub">
              Notre équipe vous contactera dans un bref délai pour la suite de votre souscription.
              Assurez-vous que votre numéro de téléphone est correct.
            </p>
          </div>
        </div>
        <div class="hrr-contact-list">
          <a href="tel:+2252721250000" class="hrr-contact-item">
            <span class="hrr-contact-item-icon">📱</span>
            <div class="hrr-contact-item-body">
              <span class="hrr-contact-item-label">Téléphone direct</span>
              <span class="hrr-contact-item-value">+225 27 21 25 00 00</span>
            </div>
          </a>
          <div class="hrr-contact-item">
            <span class="hrr-contact-item-icon">🕐</span>
            <div class="hrr-contact-item-body">
              <span class="hrr-contact-item-label">Horaires</span>
              <span class="hrr-contact-item-value">Lun. – Ven. : 8h – 17h</span>
            </div>
          </div>
        </div>
      </div>
    </template>

    <!-- ═══ OUTCOME 3 : Non éligible (2+ pathologies) ═══ -->
    <template v-else>
      <div class="hrr-hero hrr-hero--red">
        <span class="hrr-hero-icon">⛔</span>
        <div>
          <span class="hrr-hero-tag">Résultat du questionnaire</span>
          <h2 class="hrr-hero-title">Vous n'êtes pas éligible</h2>
        </div>
      </div>
      <p class="hrr-body">
        Les antécédents médicaux déclarés ne permettent pas la souscription en ligne
        à ce contrat. Veuillez contacter directement notre gestionnaire pour étudier
        votre situation et vous orienter vers une solution adaptée.
      </p>
      <div class="hrr-contact hrr-contact--red">
        <div class="hrr-contact-head">
          <span class="hrr-contact-icon">📞</span>
          <div>
            <h4 class="hrr-contact-title">Contactez notre gestionnaire</h4>
            <p class="hrr-contact-sub">
              Notre équipe est à votre disposition pour étudier votre dossier
              et vous proposer la meilleure solution d'adhésion.
            </p>
          </div>
        </div>
        <div class="hrr-contact-list">
          <a href="tel:+2252721250000" class="hrr-contact-item">
            <span class="hrr-contact-item-icon">📱</span>
            <div class="hrr-contact-item-body">
              <span class="hrr-contact-item-label">Téléphone</span>
              <span class="hrr-contact-item-value">+225 27 21 25 00 00</span>
            </div>
          </a>
          <a href="mailto:contact@simassurance.com" class="hrr-contact-item">
            <span class="hrr-contact-item-icon">✉️</span>
            <div class="hrr-contact-item-body">
              <span class="hrr-contact-item-label">Email</span>
              <span class="hrr-contact-item-value">contact@simassurance.com</span>
            </div>
          </a>
          <div class="hrr-contact-item">
            <span class="hrr-contact-item-icon">📍</span>
            <div class="hrr-contact-item-body">
              <span class="hrr-contact-item-label">Adresse</span>
              <span class="hrr-contact-item-value">Plateau, Abidjan — Côte d'Ivoire</span>
            </div>
          </div>
          <div class="hrr-contact-item">
            <span class="hrr-contact-item-icon">🕐</span>
            <div class="hrr-contact-item-body">
              <span class="hrr-contact-item-label">Horaires</span>
              <span class="hrr-contact-item-value">Lun. – Ven. : 8h – 17h</span>
            </div>
          </div>
        </div>
      </div>
    </template>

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

const outcome = computed(() => {
  if (!props.assessment.blocking) return 'eligible';
  if (props.assessment.requiresReview) return 'review';
  return 'denied';
});
</script>

<style scoped>
.hrr {
  border-radius: var(--radius-2xl);
  overflow: hidden;
  border: 2px solid;
}

/* ── Hero banner ──────────────────────────────────────── */
.hrr-hero {
  display: flex;
  align-items: center;
  gap: var(--space-5);
  padding: var(--space-7) var(--space-6);
}
.hrr-hero--green { background: linear-gradient(135deg, #16a34a 0%, #15803d 100%); color: white; }
.hrr-hero--amber { background: linear-gradient(135deg, #d97706 0%, #b45309 100%); color: white; }
.hrr-hero--red   { background: linear-gradient(135deg, #dc2626 0%, #991b1b 100%); color: white; }

.hrr[data-outcome="eligible"] { border-color: #86efac; }
.hrr[data-outcome="review"]   { border-color: #fcd34d; }
.hrr[data-outcome="denied"]   { border-color: #fca5a5; }

.hrr-hero-icon {
  font-size: 3.5rem;
  line-height: 1;
  flex-shrink: 0;
  filter: drop-shadow(0 2px 8px rgba(0,0,0,.25));
}
.hrr-hero-tag {
  display: block;
  font-size: var(--text-xs);
  font-weight: var(--font-bold);
  text-transform: uppercase;
  letter-spacing: .12em;
  opacity: 0.85;
  margin-bottom: 6px;
}
.hrr-hero-title {
  font-size: 1.75rem;
  font-weight: var(--font-bold);
  color: white;
  margin: 0;
  line-height: 1.15;
  letter-spacing: -0.01em;
}

/* ── Body message ─────────────────────────────────────── */
.hrr-body {
  font-size: var(--text-base);
  line-height: 1.65;
  margin: 0;
  padding: var(--space-5) var(--space-6);
  color: var(--color-text-secondary);
}

/* ── Contact block ────────────────────────────────────── */
.hrr-contact {
  padding: var(--space-5) var(--space-6) var(--space-6);
  border-top: 1px solid var(--color-border);
}
.hrr-contact--amber { background: #FFFBEB; }
.hrr-contact--red   { background: #FEF2F2; }

.hrr-contact-head {
  display: flex;
  gap: var(--space-4);
  align-items: flex-start;
  margin-bottom: var(--space-5);
}
.hrr-contact-icon { font-size: 2rem; flex-shrink: 0; }
.hrr-contact-title {
  font-size: var(--text-base);
  font-weight: var(--font-bold);
  color: var(--color-text);
  margin: 0 0 4px;
}
.hrr-contact-sub {
  font-size: var(--text-sm);
  color: var(--color-text-secondary);
  line-height: 1.5;
  margin: 0;
}

.hrr-contact-list {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: var(--space-3);
}
.hrr-contact-item {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-4);
  background: white;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  text-decoration: none;
  color: var(--color-text);
  transition: all .15s;
}
a.hrr-contact-item:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(0,0,0,.08);
}
.hrr-contact--amber a.hrr-contact-item:hover { border-color: #d97706; }
.hrr-contact--red   a.hrr-contact-item:hover { border-color: #dc2626; }

.hrr-contact-item-icon { font-size: 1.4rem; flex-shrink: 0; }
.hrr-contact-item-body { display: flex; flex-direction: column; min-width: 0; }
.hrr-contact-item-label {
  font-size: var(--text-xs);
  color: var(--color-text-secondary);
  text-transform: uppercase;
  letter-spacing: .05em;
  font-weight: var(--font-semibold);
  margin-bottom: 2px;
}
.hrr-contact-item-value {
  font-size: var(--text-sm);
  font-weight: var(--font-semibold);
  color: var(--color-text);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* ── CTA ─────────────────────────────────────────────── */
.hrr-actions {
  display: flex;
  justify-content: flex-end;
  padding: var(--space-4) var(--space-6) var(--space-5);
  border-top: 1px solid var(--color-border);
  background: #F0FDF4;
}

@media (max-width: 640px) {
  .hrr-hero { flex-direction: column; text-align: center; padding: var(--space-6) var(--space-4); }
  .hrr-hero-title { font-size: 1.4rem; }
  .hrr-body { padding: var(--space-4); }
  .hrr-contact { padding: var(--space-4); }
  .hrr-contact-list { grid-template-columns: 1fr; }
  .hrr-actions { padding: var(--space-4); }
  .hrr-actions .btn { width: 100%; }
}
</style>
