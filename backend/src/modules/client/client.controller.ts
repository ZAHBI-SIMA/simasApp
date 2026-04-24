import { Response } from 'express';
import { prisma } from '../../config/database';
import { asyncHandler } from '../../shared/asyncHandler';
import { sendSuccess, sendPaginated } from '../../shared/response';
import { AuthRequest } from '../../types';

// ─────────────────────────────────────────────
// DASHBOARD
// ─────────────────────────────────────────────

export const getClientDashboard = asyncHandler(async (req: AuthRequest, res: Response) => {
  const clientId = req.user!.id;

  const [
    activeContracts,
    totalContracts,
    openClaims,
    totalClaims,
    recentContracts,
    recentClaims,
    premiumAgg,
  ] = await Promise.all([
    prisma.subscription.count({ where: { clientId, status: 'ACTIVE' } }),
    prisma.subscription.count({ where: { clientId, contractNumber: { not: null } } }),
    prisma.claim.count({
      where: { clientId, status: { in: ['DECLARED', 'UNDER_REVIEW', 'MISSING_DOCUMENTS'] } },
    }),
    prisma.claim.count({ where: { clientId } }),
    prisma.subscription.findMany({
      where: { clientId, contractNumber: { not: null } },
      take: 4,
      orderBy: { startDate: 'desc' },
      select: {
        id: true,
        contractNumber: true,
        status: true,
        premiumPaid: true,
        startDate: true,
        endDate: true,
        product: { select: { name: true, slug: true, accentColor: true } },
        formula: { select: { name: true } },
      },
    }),
    prisma.claim.findMany({
      where: { clientId },
      take: 4,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        claimNumber: true,
        status: true,
        nature: true,
        incidentDate: true,
        contractNumber: true,
        createdAt: true,
      },
    }),
    prisma.subscription.aggregate({
      where: { clientId, premiumPaid: { not: null } },
      _sum: { premiumPaid: true },
    }),
  ]);

  const nextExpiry = await prisma.subscription.findFirst({
    where: { clientId, status: 'ACTIVE', endDate: { gte: new Date() } },
    orderBy: { endDate: 'asc' },
    select: {
      contractNumber: true,
      endDate: true,
      product: { select: { name: true } },
    },
  });

  sendSuccess(res, {
    kpis: {
      activeContracts,
      totalContracts,
      openClaims,
      totalClaims,
      totalPremiums: Number(premiumAgg._sum.premiumPaid || 0),
      nextExpiry: nextExpiry
        ? { date: nextExpiry.endDate, productName: nextExpiry.product.name, contractNumber: nextExpiry.contractNumber }
        : null,
    },
    recentContracts,
    recentClaims,
  });
});

// ─────────────────────────────────────────────
// CONTRATS
// ─────────────────────────────────────────────

export const getClientContracts = asyncHandler(async (req: AuthRequest, res: Response) => {
  const clientId = req.user!.id;
  const page  = Math.max(1, parseInt(String(req.query.page  || '1')));
  const limit = Math.min(20, Math.max(1, parseInt(String(req.query.limit || '10'))));
  const skip  = (page - 1) * limit;
  const status = typeof req.query.status === 'string' ? req.query.status : undefined;

  const where: Record<string, unknown> = { clientId, contractNumber: { not: null } };
  if (status) where.status = status;

  const [total, data] = await Promise.all([
    prisma.subscription.count({ where }),
    prisma.subscription.findMany({
      where,
      skip,
      take: limit,
      orderBy: { startDate: 'desc' },
      select: {
        id: true,
        contractNumber: true,
        status: true,
        premiumPaid: true,
        premiumFrequency: true,
        startDate: true,
        endDate: true,
        subscriberName: true,
        insuredName: true,
        product: { select: { id: true, name: true, slug: true, accentColor: true } },
        formula: { select: { id: true, name: true } },
      },
    }),
  ]);

  sendPaginated(res, data, { total, page, limit, totalPages: Math.ceil(total / limit) });
});

// ─────────────────────────────────────────────
// SINISTRES
// ─────────────────────────────────────────────

export const getClientClaims = asyncHandler(async (req: AuthRequest, res: Response) => {
  const clientId = req.user!.id;
  const page  = Math.max(1, parseInt(String(req.query.page  || '1')));
  const limit = Math.min(20, Math.max(1, parseInt(String(req.query.limit || '10'))));
  const skip  = (page - 1) * limit;
  const status = typeof req.query.status === 'string' ? req.query.status : undefined;

  const where: Record<string, unknown> = { clientId };
  if (status) where.status = status;

  const [total, data] = await Promise.all([
    prisma.claim.count({ where }),
    prisma.claim.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        claimNumber: true,
        status: true,
        nature: true,
        description: true,
        incidentDate: true,
        contractNumber: true,
        productId: true,
        createdAt: true,
        updatedAt: true,
        notes: {
          where: { isInternal: false },
          orderBy: { createdAt: 'desc' },
          select: { id: true, content: true, authorRole: true, createdAt: true },
        },
      },
    }),
  ]);

  sendPaginated(res, data, { total, page, limit, totalPages: Math.ceil(total / limit) });
});

// ─────────────────────────────────────────────
// DÉTAIL CONTRAT
// ─────────────────────────────────────────────

export const getClientContractDetail = asyncHandler(async (req: AuthRequest, res: Response) => {
  const clientId = req.user!.id;
  const { id } = req.params as { id: string };

  const contract = await prisma.subscription.findFirst({
    where: { id, clientId, contractNumber: { not: null } },
    include: {
      product: { select: { id: true, name: true, slug: true, accentColor: true, description: true } },
      formula: { select: { id: true, name: true, guarantees: true } },
    },
  });

  if (!contract) {
    res.status(404).json({ success: false, message: 'Contrat introuvable' });
    return;
  }

  sendSuccess(res, contract);
});

// ─────────────────────────────────────────────
// PAIEMENTS
// ─────────────────────────────────────────────

export const getClientPayments = asyncHandler(async (req: AuthRequest, res: Response) => {
  const clientId = req.user!.id;
  const page  = Math.max(1, parseInt(String(req.query.page  || '1')));
  const limit = Math.min(20, Math.max(1, parseInt(String(req.query.limit || '10'))));
  const skip  = (page - 1) * limit;

  // Un "paiement" = une souscription avec paidAt renseigné
  const where = { clientId, paidAt: { not: null } };

  const [total, data, totalAgg] = await Promise.all([
    prisma.subscription.count({ where }),
    prisma.subscription.findMany({
      where,
      skip,
      take: limit,
      orderBy: { paidAt: 'desc' },
      select: {
        id: true,
        contractNumber: true,
        premiumPaid: true,
        premiumFrequency: true,
        paidAt: true,
        waveTransactionId: true,
        wavePhoneNumber: true,
        waveStatus: true,
        status: true,
        product: { select: { name: true, slug: true, accentColor: true } },
        formula: { select: { name: true } },
      },
    }),
    prisma.subscription.aggregate({
      where: { clientId, premiumPaid: { not: null } },
      _sum: { premiumPaid: true },
      _count: { paidAt: true },
    }),
  ]);

  sendSuccess(res, {
    data,
    meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    summary: {
      totalPaid: Number(totalAgg._sum.premiumPaid || 0),
      transactionCount: totalAgg._count.paidAt,
    },
  });
});
