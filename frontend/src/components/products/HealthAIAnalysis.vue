<template>
  <section v-if="!loading && analysis" class="ai-analysis-section">
    <div class="ai-header">
      <span class="ai-badge">🤖 Analyse IA Personnalisée</span>
      <p class="ai-disclaimer">{{ analysis.disclaimers }}</p>
    </div>

    <!-- Summary -->
    <div class="analysis-card analysis-card--summary">
      <div class="card-icon">💡</div>
      <div class="card-content">
        <h4 class="card-title">Résumé Personnalisé</h4>
        <p class="card-text">{{ analysis.summary }}</p>
      </div>
    </div>

    <!-- Recommendations -->
    <div class="analysis-card analysis-card--recommendations">
      <div class="card-icon">✅</div>
      <div class="card-content">
        <h4 class="card-title">Recommandations</h4>
        <ul class="recommendations-list">
          <li v-for="(rec, idx) in analysis.recommendations" :key="`rec-${idx}`">
            {{ rec }}
          </li>
        </ul>
      </div>
    </div>

    <!-- Risks -->
    <div v-if="analysis.risks.length > 0" class="analysis-card analysis-card--risks">
      <div class="card-icon">⚠️</div>
      <div class="card-content">
        <h4 class="card-title">Risques Identifiés</h4>
        <ul class="risks-list">
          <li v-for="(risk, idx) in analysis.risks" :key="`risk-${idx}`">
            {{ risk }}
          </li>
        </ul>
      </div>
    </div>

    <!-- Preventive Measures -->
    <div v-if="analysis.preventiveMeasures.length > 0" class="analysis-card analysis-card--preventive">
      <div class="card-icon">🛡️</div>
      <div class="card-content">
        <h4 class="card-title">Mesures Préventives</h4>
        <ul class="preventive-list">
          <li v-for="(measure, idx) in analysis.preventiveMeasures" :key="`measure-${idx}`">
            {{ measure }}
          </li>
        </ul>
      </div>
    </div>
  </section>

  <!-- Loading State -->
  <section v-else-if="loading" class="ai-analysis-section">
    <div class="ai-loading">
      <div class="spinner" />
      <p>Analyse personnalisée en cours...</p>
      <small>L'IA examine vos réponses pour vous proposer des conseils adaptés</small>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import type { HealthAnalysis } from '@/services/health-analysis.service';

interface Props {
  analysis: HealthAnalysis | null;
  loading?: boolean;
}

withDefaults(defineProps<Props>(), {
  analysis: null,
  loading: false,
});
</script>

<style scoped>
/* ═════════════════════════════════════════════════════════════════════════════ */
/* AI ANALYSIS SECTION */
/* ═════════════════════════════════════════════════════════════════════════════ */

.ai-analysis-section {
  display: grid;
  gap: var(--space-5);
  padding: var(--space-6);
  background: linear-gradient(135deg, rgba(0, 75, 156, 0.04) 0%, rgba(81, 174, 226, 0.04) 100%);
  border: 2px dashed var(--color-secondary);
  border-radius: var(--radius-xl);
}

.ai-header {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.ai-badge {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  font-size: var(--text-sm);
  font-weight: var(--font-bold);
  color: var(--color-secondary);
  background: rgba(81, 174, 226, 0.1);
  padding: var(--space-2) var(--space-3);
  border-radius: var(--radius-lg);
  width: fit-content;
}

.ai-disclaimer {
  margin: 0;
  padding: 0;
  font-size: var(--text-xs);
  color: var(--color-text-secondary);
  font-style: italic;
  line-height: var(--leading-relaxed);
}

/* ═════════════════════════════════════════════════════════════════════════════ */
/* ANALYSIS CARDS */
/* ═════════════════════════════════════════════════════════════════════════════ */

.analysis-card {
  display: flex;
  gap: var(--space-4);
  padding: var(--space-5);
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  animation: slideInUp 0.4s ease;
}

.card-icon {
  font-size: 1.75rem;
  line-height: 1;
  flex-shrink: 0;
}

.card-content {
  display: grid;
  gap: var(--space-2);
  flex: 1;
}

.card-title {
  margin: 0;
  padding: 0;
  font-size: var(--text-base);
  font-weight: var(--font-semibold);
  color: var(--color-text);
}

.card-text {
  margin: 0;
  padding: 0;
  font-size: var(--text-sm);
  color: var(--color-text-secondary);
  line-height: var(--leading-normal);
}

/* Status-specific styling */
.analysis-card--summary {
  border-left: 4px solid var(--color-primary);
}

.analysis-card--recommendations {
  border-left: 4px solid #10B981;
}

.analysis-card--risks {
  border-left: 4px solid var(--color-warning);
}

.analysis-card--preventive {
  border-left: 4px solid var(--color-secondary);
}

/* ═════════════════════════════════════════════════════════════════════════════ */
/* LISTS */
/* ═════════════════════════════════════════════════════════════════════════════ */

.recommendations-list,
.risks-list,
.preventive-list {
  margin: 0;
  padding-left: var(--space-5);
  display: grid;
  gap: var(--space-2);
  list-style: none;
}

.recommendations-list li {
  position: relative;
  padding-left: var(--space-3);
  font-size: var(--text-sm);
  color: var(--color-text-secondary);
  line-height: var(--leading-normal);
}

.recommendations-list li::before {
  content: '✓';
  position: absolute;
  left: 0;
  color: #10B981;
  font-weight: var(--font-bold);
}

.risks-list li {
  position: relative;
  padding-left: var(--space-3);
  font-size: var(--text-sm);
  color: var(--color-text-secondary);
  line-height: var(--leading-normal);
}

.risks-list li::before {
  content: '•';
  position: absolute;
  left: 0;
  color: var(--color-warning);
}

.preventive-list li {
  position: relative;
  padding-left: var(--space-3);
  font-size: var(--text-sm);
  color: var(--color-text-secondary);
  line-height: var(--leading-normal);
}

.preventive-list li::before {
  content: '→';
  position: absolute;
  left: 0;
  color: var(--color-secondary);
  font-weight: var(--font-bold);
}

/* ═════════════════════════════════════════════════════════════════════════════ */
/* LOADING STATE */
/* ═════════════════════════════════════════════════════════════════════════════ */

.ai-loading {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--space-4);
  padding: var(--space-8);
  text-align: center;
}

.spinner {
  width: 40px;
  height: 40px;
  border: 3px solid rgba(81, 174, 226, 0.2);
  border-top-color: var(--color-secondary);
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

.ai-loading p {
  margin: 0;
  padding: 0;
  font-size: var(--text-base);
  font-weight: var(--font-semibold);
  color: var(--color-text);
}

.ai-loading small {
  font-size: var(--text-sm);
  color: var(--color-text-secondary);
}

/* ═════════════════════════════════════════════════════════════════════════════ */
/* ANIMATIONS */
/* ═════════════════════════════════════════════════════════════════════════════ */

@keyframes slideInUp {
  from {
    opacity: 0;
    transform: translateY(12px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

/* ═════════════════════════════════════════════════════════════════════════════ */
/* RESPONSIVE */
/* ═════════════════════════════════════════════════════════════════════════════ */

@media (max-width: 768px) {
  .analysis-card {
    flex-direction: column;
    align-items: flex-start;
  }

  .ai-analysis-section {
    padding: var(--space-4);
  }
}

@media (prefers-reduced-motion: reduce) {
  .analysis-card {
    animation: none;
  }

  .spinner {
    animation: none;
  }
}
</style>
