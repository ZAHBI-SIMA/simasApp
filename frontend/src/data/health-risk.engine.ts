/**
 * MOTEUR D'ÉVALUATION SANTÉ — version offline.
 *
 * Réplique fidèle de `backend/src/modules/products/health-risk.service.ts`.
 * Produit le même `RiskAssessment` que l'API à partir des seeds locaux.
 */

import type { HealthRiskAssessment, HealthRiskReason } from '@/services/products.service';
import { HEALTH_COMBINATIONS, HEALTH_PATHOLOGIES } from './catalog.seed';

type RiskLevel = 1 | 2 | 3 | 4 | 5;

const LEVEL_META: Record<RiskLevel, { label: string; action: string }> = {
  1: { label: 'Félicitation, vous êtes éligible !', action: 'Accepter sans réserve' },
  2: { label: 'À surveiller', action: 'Accepter avec clause de suivi médical annuel' },
  3: { label: 'Analyse inférieure', action: 'Soumettre au médecin-conseil pour avis' },
  4: { label: 'Analyse supérieure', action: 'Analyse approfondie + certificat médical détaillé requis' },
  5: { label: 'Non assurable', action: 'Refuser la souscription ou exclure la pathologie du contrat' },
};

export function assessHealthRiskLocal(declaredCodes: string[]): HealthRiskAssessment {
  const codes = Array.from(
    new Set(declaredCodes.map((c) => c.trim().toUpperCase()).filter(Boolean)),
  );

  if (codes.length === 0) {
    return {
      level: 1,
      label: LEVEL_META[1].label,
      action: LEVEL_META[1].action,
      blocking: false,
      requiresReview: false,
      reasons: [],
      declaredPathologies: [],
    };
  }

  const pathByCode = new Map(HEALTH_PATHOLOGIES.map((p) => [p.code, p]));
  const reasons: HealthRiskReason[] = [];
  let finalLevel: RiskLevel = 1;

  // 1. Niveau individuel
  for (const code of codes) {
    const p = pathByCode.get(code);
    if (!p) continue;
    reasons.push({
      type: 'pathology',
      code: p.code,
      label: p.label,
      level: p.level,
      action: p.action ?? null,
      commentary: p.commentary ?? null,
    });
    if (p.level > finalLevel) finalLevel = p.level as RiskLevel;
  }

  // 2. Combinaisons explicites
  const codeSet = new Set(codes);
  for (const combo of HEALTH_COMBINATIONS) {
    const allPresent = combo.pathologyCodes.every((c) => codeSet.has(c));
    if (!allPresent) continue;
    reasons.push({
      type: 'combination',
      code: combo.code,
      label: combo.label,
      level: combo.level,
      action: combo.action ?? null,
      commentary: combo.commentary ?? null,
    });
    if (combo.level > finalLevel) finalLevel = combo.level as RiskLevel;
  }

  // 3. Règles algorithmiques
  const levels: number[] = [];
  for (const c of codeSet) {
    const lvl = pathByCode.get(c)?.level;
    if (typeof lvl === 'number') levels.push(lvl);
  }

  const count2 = levels.filter((l) => l === 2).length;
  const count3plus = levels.filter((l) => l >= 3).length;
  const has4 = levels.some((l) => l === 4);
  const has3 = levels.some((l) => l === 3);

  if (count2 === 2 && finalLevel < 3) {
    finalLevel = 3;
    reasons.push({
      type: 'rule',
      code: 'R14',
      label: '2 pathologies de niveau 2 cumulées',
      level: 3,
      action: LEVEL_META[3].action,
      commentary: 'Cumul de 2 facteurs « à surveiller » → passage en analyse inférieure.',
    });
  }

  if (count2 >= 3 && finalLevel < 4) {
    finalLevel = 4;
    reasons.push({
      type: 'rule',
      code: 'R15',
      label: '3 pathologies de niveau 2 ou plus cumulées',
      level: 4,
      action: LEVEL_META[4].action,
      commentary: 'Cumul de 3+ facteurs « à surveiller » → analyse supérieure.',
    });
  }

  if (has3 && count2 >= 1 && finalLevel < 4) {
    finalLevel = 4;
    reasons.push({
      type: 'rule',
      code: 'R16',
      label: 'Pathologie niveau 3 combinée à niveau 2',
      level: 4,
      action: LEVEL_META[4].action,
      commentary: 'Pathologie à analyser cumulée à un facteur à surveiller → analyse supérieure.',
    });
  }

  if (count3plus >= 2 && finalLevel < 5) {
    finalLevel = 5;
    reasons.push({
      type: 'rule',
      code: 'R17',
      label: '2 pathologies de niveau 3 ou plus cumulées',
      level: 5,
      action: LEVEL_META[5].action,
      commentary: 'Cumul de 2 pathologies lourdes → non assurable.',
    });
  }

  if (has4 && levels.length >= 2 && finalLevel < 5) {
    finalLevel = 5;
    reasons.push({
      type: 'rule',
      code: 'R18',
      label: 'Pathologie niveau 4 combinée à toute autre pathologie',
      level: 5,
      action: LEVEL_META[5].action,
      commentary: 'Cumul avec une pathologie déjà classée « analyse supérieure » → non assurable.',
    });
  }

  return {
    level: finalLevel,
    label: LEVEL_META[finalLevel].label,
    action: LEVEL_META[finalLevel].action,
    blocking: finalLevel >= 3,
    requiresReview: finalLevel === 3 || finalLevel === 4,
    reasons,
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
