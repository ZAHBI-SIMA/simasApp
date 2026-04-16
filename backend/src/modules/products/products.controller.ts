import { Request, Response } from 'express';
import { prisma } from '../../config/database';
import { asyncHandler } from '../../shared/asyncHandler';
import { sendSuccess } from '../../shared/response';
import { AppError } from '../../shared/errors';

// ── GET /api/products ─────────────────────────────────────────────────────────
// Retourne tous les produits actifs avec leurs formules publiques actives
export const listProducts = asyncHandler(async (_req: Request, res: Response) => {
  const products = await prisma.product.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: 'asc' },
    include: {
      formulas: {
        where: { isActive: true, isPrivate: false },
        orderBy: { version: 'desc' },
        select: {
          id: true,
          name: true,
          description: true,
          guarantees: true,
          pricingGrid: true,
          option1Surcharge: true,
          option2Surcharges: true,
          version: true,
        },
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
    include: {
      formulas: {
        where: { isActive: true, isPrivate: false },
        orderBy: { name: 'asc' },
        select: {
          id: true,
          name: true,
          description: true,
          guarantees: true,
          pricingGrid: true,
          option1Surcharge: true,
          option2Surcharges: true,
          version: true,
        },
      },
    },
  });

  if (!product) throw AppError.notFound('Produit introuvable');
  if (!product.isActive) throw AppError.notFound('Ce produit n\'est pas disponible');

  sendSuccess(res, product);
});

// ── GET /api/products/formula/:id ─────────────────────────────────────────────
// Retourne une formule publique par ID (pour la page souscription)
export const getFormula = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;

  const formula = await prisma.formula.findUnique({
    where: { id },
    include: {
      product: {
        select: { id: true, slug: true, name: true, accentColor: true },
      },
    },
  });

  if (!formula) throw AppError.notFound('Formule introuvable');
  if (!formula.isActive) throw AppError.notFound('Cette formule n\'est plus disponible');
  if (formula.isPrivate) throw AppError.forbidden('Accès non autorisé');

  sendSuccess(res, formula);
});
