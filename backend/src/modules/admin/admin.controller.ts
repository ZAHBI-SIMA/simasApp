import { Request, Response } from 'express';
import { prisma } from '../../config/database';
import { asyncHandler } from '../../shared/asyncHandler';
import { sendSuccess } from '../../shared/response';

export const getAdminStats = asyncHandler(async (_req: Request, res: Response) => {
  const [products, formulas, subscriptions, claims, clients, admins] = await Promise.all([
    prisma.product.count(),
    prisma.formula.count(),
    prisma.subscription.count(),
    prisma.claim.count(),
    prisma.client.count(),
    prisma.adminUser.count({ where: { isActive: true } }),
  ]);

  sendSuccess(res, {
    products,
    formulas,
    subscriptions,
    claims,
    clients,
    admins,
  });
});
