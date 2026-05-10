import { Response } from 'express';
import { prisma } from '../../config/database';
import { asyncHandler } from '../../shared/asyncHandler';
import { sendSuccess, sendPaginated } from '../../shared/response';
import { AppError } from '../../shared/errors';
import { AuthRequest } from '../../types';

// ── Stats ─────────────────────────────────────────────────────────────────────

export const getStats = asyncHandler(async (req: AuthRequest, res: Response) => {
  const distId = req.user!.id;
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  const [contratsTotal, contratsMonth, clientsTotal] = await Promise.all([
    prisma.subscription.count({ where: { distributeurId: distId, status: 'ACTIVE' } }),
    prisma.subscription.count({ where: { distributeurId: distId, status: 'ACTIVE', createdAt: { gte: startOfMonth } } }),
    prisma.client.count({ where: { subscriptions: { some: { distributeurId: distId, status: 'ACTIVE' } } } }),
  ]);

  sendSuccess(res, { contratsTotal, contratsMonth, clientsTotal });
});

// ── Produits accessibles ───────────────────────────────────────────────────────

export const listAccessibleProducts = asyncHandler(async (req: AuthRequest, res: Response) => {
  const distId = req.user!.id;

  const accesses = await prisma.partnerProductAccess.findMany({
    where: { partnerId: distId },
    include: {
      product: {
        include: { formulas: { where: { isActive: true }, orderBy: { name: 'asc' } } },
      },
    },
  });

  const data = accesses.map(a => ({
    productId:      a.product.id,
    name:           a.product.name,
    slug:           a.product.slug,
    category:       a.product.category,
    accentColor:    a.product.accentColor,
    description:    a.product.description,
    commissionRate: Number(a.commissionRate ?? 0),
    formulas: a.product.formulas.map(f => ({
      id:   f.id,
      name: f.name,
    })),
  }));

  sendSuccess(res, data);
});

// ── Créer une souscription ────────────────────────────────────────────────────

export const createSubscription = asyncHandler(async (req: AuthRequest, res: Response) => {
  const distId = req.user!.id;
  const {
    formulaId,
    subscriberName,
    subscriberPhone,
    coverageType,
    healthInsuredPersons,
    activityType,
  } = req.body;

  if (!formulaId || !subscriberName || !subscriberPhone) {
    throw AppError.badRequest('formulaId, subscriberName et subscriberPhone sont requis');
  }

  // Vérifier que le distributeur a accès au produit de cette formule
  const formula = await prisma.formula.findUnique({
    where: { id: formulaId },
    include: { product: true },
  });
  if (!formula) throw AppError.notFound('Formule introuvable');

  const access = await prisma.partnerProductAccess.findUnique({
    where: { partnerId_productId: { partnerId: distId, productId: formula.productId } },
    include: { partner: true },
  });
  if (!access) throw AppError.forbidden('Vous n\'avez pas accès à ce produit');

  // Taux de commission figé au moment de la souscription
  const commissionRate = Number(access.commissionRate ?? access.partner.commission ?? 0);

  const subscription = await prisma.subscription.create({
    data: {
      productId:           formula.productId,
      formulaId,
      formulaVersion:      formula.version,
      distributeurId:      distId,
      commissionRate:      commissionRate > 0 ? commissionRate : null,
      subscriberName,
      subscriberPhone,
      coverageType:        coverageType ?? null,
      activityType:        activityType ?? null,
      healthInsuredPersons: healthInsuredPersons ?? null,
      status:              'DRAFT',
    },
    include: {
      formula:  { select: { name: true } },
      product:  { select: { name: true, category: true } },
    },
  });

  sendSuccess(res, subscription, 'Souscription créée', 201);
});

// ── Lister les souscriptions du distributeur ──────────────────────────────────

export const listSouscriptions = asyncHandler(async (req: AuthRequest, res: Response) => {
  const distId = req.user!.id;
  const page   = Math.max(1, parseInt(String(req.query.page  || '1')));
  const limit  = Math.min(50, Math.max(1, parseInt(String(req.query.limit || '20'))));
  const skip   = (page - 1) * limit;
  const search = typeof req.query.search === 'string' ? req.query.search : undefined;
  const status = typeof req.query.status === 'string' ? req.query.status : undefined;

  const where: Record<string, unknown> = { distributeurId: distId };
  if (status) where.status = status;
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
        coverageType: true,
        premiumPaid: true,
        commissionRate: true,
        commissionAmount: true,
        startDate: true,
        endDate: true,
        createdAt: true,
        product: { select: { id: true, name: true, category: true, accentColor: true } },
        formula:  { select: { id: true, name: true } },
      },
    }),
  ]);

  sendPaginated(res, data, { total, page, limit, totalPages: Math.ceil(total / limit) });
});

// ── Contrats (ACTIVE émis) ────────────────────────────────────────────────────

export const listContrats = asyncHandler(async (req: AuthRequest, res: Response) => {
  const distId = req.user!.id;
  const page   = Math.max(1, parseInt(String(req.query.page  || '1')));
  const limit  = Math.min(50, Math.max(1, parseInt(String(req.query.limit || '20'))));
  const skip   = (page - 1) * limit;
  const search = typeof req.query.search === 'string' ? req.query.search : undefined;

  const where: Record<string, unknown> = { distributeurId: distId, status: 'ACTIVE' };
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
        commissionRate: true,
        commissionAmount: true,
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
  const distId = req.user!.id;
  const page   = Math.max(1, parseInt(String(req.query.page  || '1')));
  const limit  = Math.min(50, Math.max(1, parseInt(String(req.query.limit || '20'))));
  const skip   = (page - 1) * limit;
  const search = typeof req.query.search === 'string' ? req.query.search : undefined;

  const where: Record<string, unknown> = {
    subscriptions: { some: { distributeurId: distId, status: 'ACTIVE' } },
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

// ── Dashboard Charts ─────────────────────────────────────────────────────────

export const getDashboardCharts = asyncHandler(async (req: AuthRequest, res: Response) => {
  const distId = req.user!.id;

  const allSubs = await prisma.subscription.findMany({
    where: { distributeurId: distId, product: { category: 'health' } },
    select: {
      coverageType:     true,
      premiumPaid:      true,
      insuredBirthDate: true,
      createdAt:        true,
      status:           true,
      contractNumber:   true,
      formula: { select: { name: true } },
    },
  });

  const contrats = allSubs.filter(s => s.status === 'ACTIVE' && s.contractNumber !== null);

  // 1. Par formule
  const fMap = new Map<string, { count: number; total: number }>();
  for (const s of contrats) {
    const name = s.formula?.name ?? 'Autre';
    const prev = fMap.get(name) ?? { count: 0, total: 0 };
    fMap.set(name, { count: prev.count + 1, total: prev.total + Number(s.premiumPaid ?? 0) });
  }
  const byFormula = Array.from(fMap.entries())
    .map(([name, d]) => ({ name, count: d.count, total: Math.round(d.total) }))
    .sort((a, b) => b.count - a.count).slice(0, 10);

  // 2. Par mois (12 derniers mois — toutes souscriptions du distributeur)
  const allDistSubs = await prisma.subscription.findMany({
    where: { distributeurId: distId },
    select: { createdAt: true },
  });
  const now = new Date();
  const byMonth = Array.from({ length: 12 }, (_, i) => {
    const start = new Date(now.getFullYear(), now.getMonth() - (11 - i), 1);
    const end   = new Date(now.getFullYear(), now.getMonth() - (11 - i) + 1, 1);
    const label = start.toLocaleString('fr-FR', { month: 'short' });
    const count = allDistSubs.filter(s => { const d = new Date(s.createdAt); return d >= start && d < end; }).length;
    return { label, count };
  });

  // 3. Répartition couverture
  const byCoverage = {
    individuelle: contrats.filter(s => s.coverageType === 'individuelle').length,
    duo:          contrats.filter(s => s.coverageType === 'duo').length,
    famille:      contrats.filter(s => s.coverageType === 'famille').length,
  };

  // 4. Par tranche d'âge
  const getGroup = (bd: Date | string | null): string | null => {
    if (!bd) return null;
    const age = Math.floor((Date.now() - new Date(bd).getTime()) / (365.25 * 24 * 3600 * 1000));
    if (age < 20) return '< 20'; if (age < 30) return '20-29';
    if (age < 40) return '30-39'; if (age < 50) return '40-49';
    if (age <= 60) return '50-60'; return '> 60';
  };
  const AGE_LABELS = ['> 60', '50-60', '40-49', '30-39', '20-29', '< 20'];
  const byAgeGroup = AGE_LABELS.map(label => {
    const subs = contrats.filter(s => getGroup(s.insuredBirthDate) === label);
    return { label, individuelle: subs.filter(s => s.coverageType === 'individuelle').length, groupe: subs.filter(s => s.coverageType !== 'individuelle').length };
  });

  const totalPremium = Math.round(contrats.reduce((sum, s) => sum + Number(s.premiumPaid ?? 0), 0));

  sendSuccess(res, { byFormula, byMonth, byCoverage, byAgeGroup, totalPremium });
});
