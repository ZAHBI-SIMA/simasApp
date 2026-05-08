import { Response } from 'express';
import { prisma } from '../../config/database';
import { asyncHandler } from '../../shared/asyncHandler';
import { sendSuccess, sendPaginated } from '../../shared/response';
import { AuthRequest } from '../../types';

// ── Stats ─────────────────────────────────────────────────────────────────────

export const getStats = asyncHandler(async (_req: AuthRequest, res: Response) => {
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  const [contratsTotal, contratsMonth, clientsTotal] = await Promise.all([
    prisma.subscription.count({ where: { status: 'ACTIVE' } }),
    prisma.subscription.count({ where: { status: 'ACTIVE', createdAt: { gte: startOfMonth } } }),
    prisma.client.count({ where: { subscriptions: { some: { status: 'ACTIVE' } } } }),
  ]);

  sendSuccess(res, { contratsTotal, contratsMonth, clientsTotal });
});

// ── Contrats ──────────────────────────────────────────────────────────────────

export const listContrats = asyncHandler(async (req: AuthRequest, res: Response) => {
  const page  = Math.max(1, parseInt(String(req.query.page  || '1')));
  const limit = Math.min(50, Math.max(1, parseInt(String(req.query.limit || '20'))));
  const skip  = (page - 1) * limit;
  const search = typeof req.query.search === 'string' ? req.query.search : undefined;

  const where: Record<string, unknown> = { status: 'ACTIVE' };

  if (search) {
    where.OR = [
      { subscriberName:  { contains: search, mode: 'insensitive' } },
      { subscriberPhone: { contains: search, mode: 'insensitive' } },
      { contractNumber:  { contains: search, mode: 'insensitive' } },
    ];
  }

  const [total, data] = await Promise.all([
    prisma.subscription.count({ where }),
    prisma.subscription.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        contractNumber: true,
        status: true,
        subscriberName: true,
        subscriberPhone: true,
        premiumPaid: true,
        startDate: true,
        endDate: true,
        createdAt: true,
        product: { select: { id: true, name: true, accentColor: true } },
        formula:  { select: { id: true, name: true } },
      },
    }),
  ]);

  sendPaginated(res, data, { total, page, limit, totalPages: Math.ceil(total / limit) });
});

// ── Clients ───────────────────────────────────────────────────────────────────

export const listClients = asyncHandler(async (req: AuthRequest, res: Response) => {
  const page  = Math.max(1, parseInt(String(req.query.page  || '1')));
  const limit = Math.min(50, Math.max(1, parseInt(String(req.query.limit || '20'))));
  const skip  = (page - 1) * limit;
  const search = typeof req.query.search === 'string' ? req.query.search : undefined;

  const where: Record<string, unknown> = {
    subscriptions: { some: { status: 'ACTIVE' } },
  };

  if (search) {
    where.OR = [
      { fullName: { contains: search, mode: 'insensitive' } },
      { phone:    { contains: search, mode: 'insensitive' } },
    ];
  }

  const [total, data] = await Promise.all([
    prisma.client.count({ where }),
    prisma.client.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        fullName: true,
        phone: true,
        email: true,
        activityType: true,
        createdAt: true,
        _count: { select: { subscriptions: true } },
      },
    }),
  ]);

  sendPaginated(res, data, { total, page, limit, totalPages: Math.ceil(total / limit) });
});
