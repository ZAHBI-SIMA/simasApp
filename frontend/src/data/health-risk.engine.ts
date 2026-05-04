/**
 * MOTEUR D'ÉVALUATION SANTÉ — version offline.
 *
 * Réplique fidèle de `backend/src/modules/products/health-risk.service.ts`.
 * Produit le même `RiskAssessment` que l'API à partir des seeds locaux.
 */

import type { HealthRiskAssessment } from '@/services/products.service';
import { HEALTH_PATHOLOGIES } from './catalog.seed';

export function assessHealthRiskLocal(declaredCodes: string[]): HealthRiskAssessment {
  const codes = Array.from(
    new Set(declaredCodes.map((c) => c.trim().toUpperCase()).filter(Boolean)),
  );

  // 0 pathologie → éligible
  if (codes.length === 0) {
    return {
      level: 1,
      label: 'Félicitations, vous êtes éligible !',
      action: 'Accepter sans réserve',
      blocking: false,
      requiresReview: false,
      reasons: [],
      declaredPathologies: [],
    };
  }

  // 1 pathologie → analyse d'adhésion (gestionnaire rappelle le prospect)
  if (codes.length === 1) {
    return {
      level: 2,
      label: "Votre cas nécessite une analyse d'adhésion",
      action: 'Un gestionnaire vous contactera dans un bref délai pour la suite de votre souscription',
      blocking: true,
      requiresReview: true,
      reasons: [],
      declaredPathologies: codes,
    };
  }

  // 2+ pathologies → non éligible (prospect doit appeler le gestionnaire)
  return {
    level: 3,
    label: "Vous n'êtes pas éligible",
    action: "Veuillez appeler notre gestionnaire pour votre adhésion",
    blocking: true,
    requiresReview: false,
    reasons: [],
    declaredPathologies: codes,
  };
}

/** Liste triée des pathologies pour le questionnaire frontend. */
export function listHealthPathologiesLocal() {
  return [...HEALTH_PATHOLOGIES].sort((a, b) => {
    if (a.category !== b.category) return a.category.localeCompare(b.category);
    return a.label.localeCompare(b.label);
  });
}
