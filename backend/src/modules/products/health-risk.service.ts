import { prisma } from '../../config/database';

// ── Types publics ─────────────────────────────────────────────────────────────
export type RiskLevel = 1 | 2 | 3 | 4 | 5;

export interface RiskReason {
  type: 'pathology' | 'combination' | 'rule';
  code: string;
  label: string;
  level: number;
  action?: string | null;
  commentary?: string | null;
}

export interface RiskAssessment {
  level: RiskLevel;
  label: string;
  action: string;
  blocking: boolean; // true = bloque la souscription (niveau 3-5)
  requiresReview: boolean; // true = médecin-conseil requis (niveau 3-4)
  reasons: RiskReason[];
  declaredPathologies: string[];
}

// ── Libellés des niveaux (référentiel CIMA / médecin-conseil SIM Assurances) ──
const LEVEL_META: Record<RiskLevel, { label: string; action: string }> = {
  1: { label: 'Félicitation, vous êtes éligible !', action: 'Accepter sans réserve' },
  2: { label: 'À surveiller', action: 'Accepter avec clause de suivi médical annuel' },
  3: { label: 'Analyse inférieure', action: 'Soumettre au médecin-conseil pour avis' },
  4: { label: 'Analyse supérieure', action: 'Analyse approfondie + certificat médical détaillé requis' },
  5: { label: 'Non assurable', action: "Refuser la souscription ou exclure la pathologie du contrat" },
};

// ── Fonction principale ───────────────────────────────────────────────────────
/**
 * Évalue le niveau de risque d'un souscripteur RelaxSanté à partir de ses
 * pathologies déclarées. La décision suit la grille métier (Excel :
 * RELAXSANTE_Classement_Risques.xlsx) :
 *   1. Niveau individuel = max(niveaux des pathologies déclarées)
 *   2. Combinaisons explicites (R01-R13) : si une combinaison est remplie,
 *      son niveau s'applique.
 *   3. Règles algorithmiques :
 *      - R14 : 2 pathologies niveau 2 → niveau 3
 *      - R15 : 3+ pathologies niveau 2 → niveau 4
 *      - R16 : 1 pathologie niveau 3 + 1 niveau 2 → niveau 4
 *      - R17 : 2 pathologies niveau 3+ → niveau 5
 *      - R18 : 1 pathologie niveau 4 + toute autre → niveau 5
 *   4. Le niveau final est le maximum de toutes ces règles.
 */
export const assessRisk = async (declaredCodes: string[]): Promise<RiskAssessment> => {
  // Nettoyage / déduplication
  const codes = Array.from(new Set(declaredCodes.map((c) => c.trim().toUpperCase()).filter(Boolean)));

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

  // Charger pathologies + combinaisons actives
  const [pathologies, combinations] = await Promise.all([
    prisma.healthRiskPathology.findMany({
      where: { code: { in: codes }, isActive: true },
    }),
    prisma.healthRiskCombination.findMany({
      where: { isActive: true },
    }),
  ]);

  const pathByCode = new Map(pathologies.map((p) => [p.code, p]));
  const reasons: RiskReason[] = [];
  let finalLevel: RiskLevel = 1;

  // 1. Niveau individuel (pour chaque pathologie déclarée)
  for (const code of codes) {
    const p = pathByCode.get(code);
    if (!p) continue;
    reasons.push({
      type: 'pathology',
      code: p.code,
      label: p.label,
      level: p.level,
      action: p.action,
      commentary: p.commentary,
    });
    if (p.level > finalLevel) finalLevel = p.level as RiskLevel;
  }

  // 2. Combinaisons explicites (toutes les pathologies de la combinaison doivent être déclarées)
  const codeSet = new Set(codes);
  for (const combo of combinations) {
    const allPresent = combo.pathologyCodes.every((c) => codeSet.has(c));
    if (!allPresent) continue;
    reasons.push({
      type: 'combination',
      code: combo.code,
      label: combo.label,
      level: combo.level,
      action: combo.action,
      commentary: combo.commentary,
    });
    if (combo.level > finalLevel) finalLevel = combo.level as RiskLevel;
  }

  // 3. Règles algorithmiques (R14-R18)
  const levels = Array.from(codeSet)
    .map((c) => pathByCode.get(c)?.level)
    .filter((l): l is number => typeof l === 'number');

  const count2 = levels.filter((l) => l === 2).length;
  const count3plus = levels.filter((l) => l >= 3).length;
  const has4 = levels.some((l) => l === 4);
  const has3 = levels.some((l) => l === 3);

  // R14 : 2 pathologies niveau 2 → niveau 3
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

  // R15 : 3+ pathologies niveau 2 → niveau 4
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

  // R16 : 1 pathologie niveau 3 + 1 niveau 2 → niveau 4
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

  // R17 : 2 pathologies niveau 3+ → niveau 5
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

  // R18 : 1 pathologie niveau 4 + toute autre → niveau 5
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
    blocking: finalLevel >= 3, // niveaux 3, 4, 5 bloquent la souscription automatique
    requiresReview: finalLevel === 3 || finalLevel === 4, // médecin-conseil
    reasons,
    declaredPathologies: codes,
  };
};

/**
 * Liste toutes les pathologies actives pour alimenter le questionnaire frontend.
 */
export const listPathologies = async () => {
  return prisma.healthRiskPathology.findMany({
    where: { isActive: true },
    orderBy: [{ category: 'asc' }, { sortOrder: 'asc' }, { label: 'asc' }],
    select: {
      code: true,
      label: true,
      category: true,
      level: true,
      commentary: true,
      action: true,
    },
  });
};
