import api, { isOfflineError } from './api';
import {
  findFormulaById,
  findProductBySlug,
  SEED_PRODUCTS,
} from '@/data/catalog.seed';
import {
  assessHealthRiskLocal,
  listHealthPathologiesLocal,
} from '@/data/health-risk.engine';
import { enqueue } from './offlineQueue';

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
  solutionImage?: string | null;  // image spécifique à la section "Notre réponse"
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

// ── Fallback offline ──────────────────────────────────────────────────────────
// Toute méthode tente d'abord l'API ; si le backend est injoignable, elle bascule
// sur le catalogue local (`@/data/catalog.seed`). Les écritures sont mises en
// file (`offlineQueue`) pour rejeu au retour de connectivité.

async function withFallback<T>(call: () => Promise<T>, fallback: () => T): Promise<T> {
  try {
    return await call();
  } catch (err) {
    if (isOfflineError(err)) return fallback();
    throw err;
  }
}

function genLocalId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

// ── API calls ─────────────────────────────────────────────────────────────────

export const productsService = {
  /** Liste tous les produits actifs avec leurs formules publiques */
  list(): Promise<{ success: boolean; data: Product[] }> {
    return withFallback(
      () => api.get('/products'),
      () => ({ success: true, data: SEED_PRODUCTS }),
    );
  },

  /** Détail d'un produit par slug */
  getBySlug(slug: string): Promise<{ success: boolean; data: Product }> {
    return withFallback(
      () => api.get(`/products/${slug}`),
      () => {
        const product = findProductBySlug(slug);
        if (!product) throw new Error(`Produit '${slug}' introuvable (mode hors-ligne).`);
        return { success: true, data: product };
      },
    );
  },

  /** Formule par ID (pour page souscription) */
  getFormula(id: string): Promise<{ success: boolean; data: Formula & { product: Pick<Product, 'id' | 'slug' | 'name' | 'accentColor' | 'category'> } }> {
    return withFallback(
      () => api.get(`/products/formula/${id}`),
      () => {
        const formula = findFormulaById(id);
        if (!formula) throw new Error(`Formule '${id}' introuvable (mode hors-ligne).`);
        return { success: true, data: formula };
      },
    );
  },

  /** Liste des pathologies du questionnaire santé (RelaxSanté uniquement) */
  getHealthPathologies(slug: string): Promise<{ success: boolean; data: HealthPathology[] }> {
    return withFallback(
      () => api.get(`/products/${slug}/pathologies`),
      () => ({ success: true, data: listHealthPathologiesLocal() }),
    );
  },

  /** Évaluation du risque santé à partir des pathologies déclarées */
  assessHealthRisk(
    slug: string,
    pathologyCodes: string[],
  ): Promise<{ success: boolean; data: HealthRiskAssessment }> {
    return withFallback(
      () => api.post(`/products/${slug}/assess-risk`, { pathologyCodes }),
      () => ({ success: true, data: assessHealthRiskLocal(pathologyCodes) }),
    );
  },

  /**
   * Crée une souscription. En cas d'erreur réseau, la requête est mise en file
   * et sera rejouée automatiquement vers la (nouvelle) DB dès que le backend
   * répondra à nouveau. Une réponse simulée est retournée pour ne pas bloquer
   * le parcours utilisateur.
   */
  createSubscription(payload: {
    formulaId: string;
    subscriberName: string;
    subscriberPhone: string;
    insuredName?: string;
    insuredPhone?: string;
    insuredBirthDate?: string;
    insuredCniNumber?: string;
    activityType?: string;
    activityClass: string;
    beneficiaryName?: string;
    beneficiaryPhone?: string;
    option1: boolean;
    option2DailyAmount: number | null;
    wavePhone: string;
    healthAssessment?: HealthRiskAssessment;
    // Paiement échelonné
    paymentMode?: 'once' | 'installment';
    installmentCount?: number;
    signatureData?: string;
    // Santé
    healthInsuredPersons?: unknown[];
    coverageType?: string;
    pathologyAssignments?: unknown;
    // Affiliation distributeur
    distributeurRef?: string;
  }): Promise<{ success: boolean; data: { subscriptionId: string; waveRedirectUrl: string; status?: string; paymentMode?: string }; offline?: boolean }> {
    return withFallback(
      () => api.post('/subscriptions', payload),
      () => {
        const queueId = enqueue('post', '/subscriptions', payload);
        return {
          success: true,
          offline: true,
          data: {
            subscriptionId: genLocalId('local'),
            // URL placeholder ; le vrai lien Wave sera obtenu lors du rejeu de la file.
            waveRedirectUrl: `#offline-pending-${queueId}`,
          },
        };
      },
    );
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
