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
  // ── Champs santé (optionnels, présents uniquement sur RelaxSanté) ──────────
  coverageRate?: number | null;
  annualCapPerPerson?: number | null;
  annualCapPerFamily?: number | null;
  territoriality?: string | null;
  householdPricing?: {
    individual: number | null;
    duo: number | null;
    family: number | null;
    extraChild: number | null;
  } | null;
  waitingPeriods?: { maternity?: number; hospitalization?: number } | null;
  maxSubscriptionAge?: number | null;
  chronicConditions?: Array<Record<string, unknown>> | null;
  groupDiscounts?: Array<Record<string, unknown>> | null;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  description: string;
  accentColor: string;
  bannerImage: string | null;
  isActive: boolean;
  sortOrder: number;
  category?: string;
  formulas: Formula[];
}

// ── Santé / Assurabilité RelaxSanté ──────────────────────────────────────────

export interface HealthPathology {
  code: string;
  label: string;
  category: string;
  level: 1 | 2 | 3 | 4 | 5;
  commentary?: string | null;
  action?: string | null;
}

export interface HealthRiskReason {
  type: 'pathology' | 'combination' | 'rule';
  code: string;
  label: string;
  level: number;
  action?: string | null;
  commentary?: string | null;
}

export interface HealthRiskAssessment {
  level: 1 | 2 | 3 | 4 | 5;
  label: string;
  action: string;
  blocking: boolean;
  requiresReview: boolean;
  reasons: HealthRiskReason[];
  declaredPathologies: string[];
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
  getFormula(id: string): Promise<{ success: boolean; data: Formula & { product: Pick<Product, 'id' | 'slug' | 'name' | 'accentColor' | 'category'> } }> {
    return api.get(`/products/formula/${id}`);
  },

  /** Liste des pathologies du questionnaire santé (RelaxSanté uniquement) */
  getHealthPathologies(slug: string): Promise<{ success: boolean; data: HealthPathology[] }> {
    return api.get(`/products/${slug}/pathologies`);
  },

  /** Évaluation du risque santé à partir des pathologies déclarées */
  assessHealthRisk(
    slug: string,
    pathologyCodes: string[],
  ): Promise<{ success: boolean; data: HealthRiskAssessment }> {
    return api.post(`/products/${slug}/assess-risk`, { pathologyCodes });
  },

  /** Créer une souscription et retourner l'URL de redirection Wave */
  createSubscription(payload: {
    formulaId: string;
    subscriberName: string;
    subscriberPhone: string;
    insuredName: string;
    insuredPhone: string;
    insuredBirthDate: string;
    insuredCniNumber: string;
    activityType: string;
    activityClass: string;
    beneficiaryName: string;
    beneficiaryPhone: string;
    option1: boolean;
    option2DailyAmount: number | null;
    wavePhone: string;
    healthAssessment?: HealthRiskAssessment;
  }): Promise<{ success: boolean; data: { subscriptionId: string; waveRedirectUrl: string } }> {
    return api.post('/subscriptions', payload);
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
