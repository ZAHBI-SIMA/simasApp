import api from './api';

// ── Types ─────────────────────────────────────────────────────────────────────

export interface Formula {
  id: string;
  name: string;
  description: string | null;
  guarantees: Array<{ label: string; included: boolean; amount?: string }>;
  pricingGrid: Record<'1' | '2' | '3' | '4', number>;
  option1Surcharge: number | null;
  option2Surcharges: Array<{
    dailyAmount: number;
    byClass: Record<'1' | '2' | '3' | '4', number>;
  }> | null;
  version: number;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  description: string;
  accentColor: string;
  isActive: boolean;
  sortOrder: number;
  formulas: Formula[];
}

// ── API calls ─────────────────────────────────────────────────────────────────

export const productsService = {
  /** Liste tous les produits actifs avec leurs formules publiques */
  list(): Promise<{ success: boolean; data: Product[] }> {
    return api.get('/products');
  },

  /** Détail d'un produit par slug */
  getBySlug(slug: string): Promise<{ success: boolean; data: Product }> {
    return api.get(`/products/${slug}`);
  },

  /** Formule par ID (pour page souscription) */
  getFormula(id: string): Promise<{ success: boolean; data: Formula & { product: Pick<Product, 'id' | 'slug' | 'name' | 'accentColor'> } }> {
    return api.get(`/products/formula/${id}`);
  },
};

// ── Helpers tarifaires ────────────────────────────────────────────────────────

export type ActivityClassKey = '1' | '2' | '3' | '4';

export function getBasePremium(formula: Formula, classKey: ActivityClassKey): number {
  return formula.pricingGrid[classKey] ?? 0;
}

export function calculateTotalPremium(
  formula: Formula,
  classKey: ActivityClassKey,
  opts: { option1: boolean; option2: { selected: boolean; dailyAmount: number } | null }
): number {
  let total = getBasePremium(formula, classKey);

  if (opts.option1 && formula.option1Surcharge) {
    total += Number(formula.option1Surcharge);
  }

  if (opts.option2?.selected && formula.option2Surcharges) {
    const surcharge = formula.option2Surcharges.find(
      (s) => s.dailyAmount === opts.option2!.dailyAmount
    );
    if (surcharge) total += surcharge.byClass[classKey] ?? 0;
  }

  return total;
}

export function formatFCFA(amount: number): string {
  return amount.toLocaleString('fr-FR') + ' FCFA';
}
