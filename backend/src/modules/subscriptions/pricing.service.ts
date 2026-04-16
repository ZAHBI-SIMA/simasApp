/**
 * pricing.service.ts
 * Calcul de la prime annuelle — Individuel Accident
 *
 * Formule :
 *   prime_totale = pricingGrid[classe]
 *                + option1Surcharge          (si option 1 sélectionnée)
 *                + option2Surcharges[dailyAmount].byClass[classe]  (si option 2 sélectionnée)
 */

import { AppError } from '../../shared/errors';

// ── Types ─────────────────────────────────────────────────────────────────────

export type ActivityClassKey = '1' | '2' | '3' | '4';

export interface PricingGrid {
  '1': number;
  '2': number;
  '3': number;
  '4': number;
}

export interface Option2Surcharge {
  dailyAmount: number;
  byClass: PricingGrid;
}

export interface SelectedOptions {
  option1: boolean;
  option2: {
    selected: boolean;
    dailyAmount: number; // FCFA/jour (ex: 1500 | 2000 | 3000)
  } | null;
}

export interface FormulaForPricing {
  pricingGrid: PricingGrid;
  option1Surcharge: number | null;
  option2Surcharges: Option2Surcharge[] | null;
}

export interface PriceBreakdown {
  basePremium: number;
  option1: number;
  option2: number;
  total: number;
  // Détail lisible
  activityClass: ActivityClassKey;
  selectedOptions: SelectedOptions;
}

// ── Helpers ───────────────────────────────────────────────────────────────────

/**
 * Convertit l'enum Prisma ActivityClass (CLASS_1…) en clé tarifaire ('1'…'4')
 */
export function activityClassToKey(cls: string): ActivityClassKey {
  const map: Record<string, ActivityClassKey> = {
    CLASS_1: '1',
    CLASS_2: '2',
    CLASS_3: '3',
    CLASS_4: '4',
  };
  const key = map[cls];
  if (!key) {
    throw AppError.badRequest(`Classe d'activité invalide : ${cls}`);
  }
  return key;
}

/**
 * Parse le pricing_grid depuis la DB (Prisma retourne Json = unknown)
 */
function parsePricingGrid(raw: unknown): PricingGrid {
  const grid = raw as Record<string, number>;
  if (
    typeof grid['1'] !== 'number' ||
    typeof grid['2'] !== 'number' ||
    typeof grid['3'] !== 'number' ||
    typeof grid['4'] !== 'number'
  ) {
    throw AppError.internal('Grille tarifaire invalide en base de données');
  }
  return grid as PricingGrid;
}

// ── Service principal ─────────────────────────────────────────────────────────

/**
 * Calcule la prime annuelle totale pour une souscription Individuel Accident.
 *
 * @param formula       Données de la formule (pricingGrid, option1Surcharge, option2Surcharges)
 * @param activityClass Classe de risque de l'assuré (ex: 'CLASS_2')
 * @param options       Options sélectionnées par le souscripteur
 * @returns             Décomposition complète de la prime
 */
export function calculateAnnualPremium(
  formula: FormulaForPricing,
  activityClass: string,
  options: SelectedOptions,
): PriceBreakdown {
  const classKey = activityClassToKey(activityClass);
  const grid = parsePricingGrid(formula.pricingGrid);

  // Prime de base
  const basePremium = grid[classKey];

  // Option 1 — Décès Toutes Causes
  let option1 = 0;
  if (options.option1) {
    if (formula.option1Surcharge === null || formula.option1Surcharge === undefined) {
      throw AppError.badRequest(
        'Option 1 non disponible pour cette formule',
      );
    }
    option1 = Number(formula.option1Surcharge);
  }

  // Option 2 — Indemnité Journalière
  let option2 = 0;
  if (options.option2?.selected) {
    const { dailyAmount } = options.option2;
    if (!formula.option2Surcharges || formula.option2Surcharges.length === 0) {
      throw AppError.badRequest(
        'Option 2 non disponible pour cette formule',
      );
    }

    const surcharge = (formula.option2Surcharges as Option2Surcharge[]).find(
      (s) => s.dailyAmount === dailyAmount,
    );

    if (!surcharge) {
      const available = (formula.option2Surcharges as Option2Surcharge[])
        .map((s) => s.dailyAmount)
        .join(', ');
      throw AppError.badRequest(
        `Montant journalier ${dailyAmount} FCFA non disponible. Valeurs acceptées : ${available} FCFA`,
      );
    }

    option2 = surcharge.byClass[classKey];
  }

  return {
    basePremium,
    option1,
    option2,
    total: basePremium + option1 + option2,
    activityClass: classKey,
    selectedOptions: options,
  };
}

/**
 * Retourne la prime mensuelle approximative (annuelle / 12, arrondie)
 */
export function toMonthlyPremium(annualPremium: number): number {
  return Math.ceil(annualPremium / 12);
}

/**
 * Formate un montant en FCFA pour l'affichage (ex: 14 500 FCFA)
 */
export function formatFCFA(amount: number): string {
  return `${amount.toLocaleString('fr-FR')} FCFA`;
}

/**
 * Construit un résumé lisible du calcul (pour logs / PDF contrat)
 */
export function formatPriceBreakdown(breakdown: PriceBreakdown): string {
  const lines: string[] = [
    `Prime de base (Classe ${breakdown.activityClass}) : ${formatFCFA(breakdown.basePremium)}`,
  ];
  if (breakdown.option1 > 0) {
    lines.push(`Option 1 — Décès Toutes Causes : +${formatFCFA(breakdown.option1)}`);
  }
  if (breakdown.option2 > 0) {
    const ij = breakdown.selectedOptions.option2?.dailyAmount;
    lines.push(`Option 2 — Indemnité Journalière ${ij} FCFA/j : +${formatFCFA(breakdown.option2)}`);
  }
  lines.push(`─────────────────────────────────────`);
  lines.push(`TOTAL ANNUEL : ${formatFCFA(breakdown.total)}`);
  lines.push(`TOTAL MENSUEL : ${formatFCFA(toMonthlyPremium(breakdown.total))}`);
  return lines.join('\n');
}
