import { Request, Response } from 'express';
import { prisma } from '../../config/database';
import { asyncHandler } from '../../shared/asyncHandler';
import { sendSuccess } from '../../shared/response';
import { AppError } from '../../shared/errors';
import { assessRisk, listPathologies } from './health-risk.service';

// Sélection complète d'une formule (inclut les champs santé optionnels)
const FORMULA_SELECT = {
  id: true,
  name: true,
  description: true,
  guarantees: true,
  pricingGrid: true,
  option1Surcharge: true,
  option2Surcharges: true,
  version: true,
  coverageRate: true,
  annualCapPerPerson: true,
  annualCapPerFamily: true,
  territoriality: true,
  householdPricing: true,
  waitingPeriods: true,
  maxSubscriptionAge: true,
  chronicConditions: true,
  groupDiscounts: true,
} as const;

// ── GET /api/products ─────────────────────────────────────────────────────────
// Retourne tous les produits actifs avec leurs formules publiques actives
export const listProducts = asyncHandler(async (_req: Request, res: Response) => {
  const products = await prisma.product.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: 'asc' },
    select: {
      id: true,
      slug: true,
      name: true,
      description: true,
      accentColor: true,
      bannerImage: true,
      isActive: true,
      sortOrder: true,
      category: true,
      formulas: {
        where: { isActive: true, isPrivate: false },
        orderBy: { version: 'desc' },
        select: FORMULA_SELECT,
      },
    },
  });

  sendSuccess(res, products);
});

// ── GET /api/products/:slug ───────────────────────────────────────────────────
// Retourne un produit par slug avec ses formules publiques actives
export const getProductBySlug = asyncHandler(async (req: Request, res: Response) => {
  const { slug } = req.params;

  const product = await prisma.product.findUnique({
    where: { slug },
    select: {
      id: true,
      slug: true,
      name: true,
      description: true,
      accentColor: true,
      bannerImage: true,
      isActive: true,
      sortOrder: true,
      category: true,
      formulas: {
        where: { isActive: true, isPrivate: false },
        orderBy: { name: 'asc' },
        select: FORMULA_SELECT,
      },
    },
  });

  if (!product) throw AppError.notFound('Produit introuvable');
  if (!product.isActive) throw AppError.notFound('Ce produit n\'est pas disponible');

  sendSuccess(res, product);
});

// ── GET /api/products/:slug/pathologies ───────────────────────────────────────
// Liste des pathologies affichables dans le questionnaire santé RelaxSanté
export const getHealthPathologies = asyncHandler(async (req: Request, res: Response) => {
  const { slug } = req.params;
  if (slug !== 'relax-sante') {
    throw AppError.notFound('Questionnaire santé disponible uniquement pour RelaxSanté');
  }
  const pathologies = await listPathologies();
  sendSuccess(res, pathologies);
});

// ── POST /api/products/:slug/assess-risk ──────────────────────────────────────
// Évalue le niveau de risque à partir des pathologies déclarées
export const assessHealthRisk = asyncHandler(async (req: Request, res: Response) => {
  const { slug } = req.params;
  if (slug !== 'relax-sante') {
    throw AppError.notFound("Évaluation de risque disponible uniquement pour RelaxSanté");
  }

  const { pathologyCodes } = req.body as { pathologyCodes?: unknown };
  if (!Array.isArray(pathologyCodes)) {
    throw AppError.badRequest('`pathologyCodes` doit être un tableau de codes (string[])');
  }
  const codes = pathologyCodes.filter((c): c is string => typeof c === 'string');

  const assessment = await assessRisk(codes);
  sendSuccess(res, assessment);
});

// ── GET /api/products/formula/:id ─────────────────────────────────────────────
// Retourne une formule publique par ID (pour la page souscription)
export const getFormula = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;

  const formula = await prisma.formula.findUnique({
    where: { id },
    include: {
      product: {
        select: { id: true, slug: true, name: true, accentColor: true, category: true },
      },
    },
  });

  if (!formula) throw AppError.notFound('Formule introuvable');
  if (!formula.isActive) throw AppError.notFound('Cette formule n\'est plus disponible');
  if (formula.isPrivate) throw AppError.forbidden('Accès non autorisé');

  sendSuccess(res, formula);
});
