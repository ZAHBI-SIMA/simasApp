import { Request, Response } from 'express';
import { prisma } from '../../config/database';
import { asyncHandler } from '../../shared/asyncHandler';
import { sendSuccess, sendCreated, sendPaginated, sendError } from '../../shared/response';
import { AppError } from '../../shared/errors';
import { AuthRequest } from '../../types';
import bcrypt from 'bcryptjs';
import { generateContractPdf } from '../subscriptions/contract.pdf';

// ─────────────────────────────────────────────
// STATS / DASHBOARD
// ─────────────────────────────────────────────

// Décomposition standard du chiffre d'affaires (assurance CI)
const NET_PREMIUM_RATE = 0.84;
const ACCESSORIES_RATE = 0.04;
const TAXES_RATE = 0.12;

const FRENCH_MONTHS = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Août', 'Sep', 'Oct', 'Nov', 'Déc'];

export const getAdminStats = asyncHandler(async (req: Request, res: Response) => {
  // ── Plage de dates (optionnelle)
  const rangeFrom = typeof req.query.dateFrom === 'string' && req.query.dateFrom
    ? new Date(req.query.dateFrom)
    : null;
  const rangeTo = typeof req.query.dateTo === 'string' && req.query.dateTo
    ? new Date(req.query.dateTo + 'T23:59:59.999Z')
    : null;

  // ── Filtre produit (optionnel) — IDs séparés par virgule
  const productIdsRaw = typeof req.query.productIds === 'string' ? req.query.productIds : '';
  const productIds    = productIdsRaw ? productIdsRaw.split(',').filter(Boolean) : [];
  const productWhere  = productIds.length > 0 ? { productId: { in: productIds } } : {};

  const subsDateWhere = rangeFrom || rangeTo
    ? { startDate: { ...(rangeFrom && { gte: rangeFrom }), ...(rangeTo && { lte: rangeTo }) } }
    : {};
  const claimsDateWhere = rangeFrom || rangeTo
    ? { createdAt: { ...(rangeFrom && { gte: rangeFrom }), ...(rangeTo && { lte: rangeTo }) } }
    : {};

  const [
    revenueAgg,
    contractsCount,
    activeContractsCount,
    claimsCount,
    clientsCount,
    productList,
  ] = await Promise.all([
    prisma.subscription.aggregate({
      _sum: { premiumPaid: true },
      where: { contractNumber: { not: null }, premiumPaid: { not: null }, ...subsDateWhere, ...productWhere },
    }),
    prisma.subscription.count({ where: { contractNumber: { not: null }, ...subsDateWhere, ...productWhere } }),
    prisma.subscription.count({ where: { status: 'ACTIVE', ...subsDateWhere, ...productWhere } }),
    prisma.claim.count({ where: claimsDateWhere }),
    prisma.client.count(),
    prisma.product.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: 'asc' },
      select: { id: true, slug: true, name: true, accentColor: true },
    }),
  ]);

  const revenue = Number(revenueAgg._sum.premiumPaid || 0);

  // Prime nette + Accessoires = chiffre d'affaires (hors taxes reversées à l'État)
  // Prime TTC = prime nette + accessoires + taxes = montant total collecté (premiumPaid)
  sendSuccess(res, {
    netPremiums: Math.round(revenue * NET_PREMIUM_RATE),
    accessories: Math.round(revenue * ACCESSORIES_RATE),
    taxes:       Math.round(revenue * TAXES_RATE),
    premiumTtc:  Math.round(revenue), // prime TTC = total collecté (premiumPaid brut)
    contracts: activeContractsCount,
    totalContracts: contractsCount,
    claims: claimsCount,
    clients: clientsCount,
    products: productList.length,
    productList,
  });
});

// Données graphiques + KPIs étendus pour le dashboard admin
export const getDashboardData = asyncHandler(async (req: Request, res: Response) => {
  const now = new Date();

  // ── Plage de dates (optionnelle)
  const rangeFrom = typeof req.query.dateFrom === 'string' && req.query.dateFrom
    ? new Date(req.query.dateFrom)
    : null;
  const rangeTo = typeof req.query.dateTo === 'string' && req.query.dateTo
    ? new Date(req.query.dateTo + 'T23:59:59.999Z')
    : null;

  // ── Filtre produit (optionnel) — IDs séparés par virgule
  const productIdsRaw = typeof req.query.productIds === 'string' ? req.query.productIds : '';
  const productIds    = productIdsRaw ? productIdsRaw.split(',').filter(Boolean) : [];
  const productWhere  = productIds.length > 0 ? { productId: { in: productIds } } : {};

  // ── Buckets mensuels : plage fournie → couvre la période ; sinon 12 derniers mois
  const monthBuckets: { from: Date; to: Date; label: string }[] = [];

  if (rangeFrom && rangeTo) {
    let cur = new Date(rangeFrom.getFullYear(), rangeFrom.getMonth(), 1);
    const end = new Date(rangeTo.getFullYear(), rangeTo.getMonth() + 1, 1);
    while (cur < end) {
      const next = new Date(cur.getFullYear(), cur.getMonth() + 1, 1);
      monthBuckets.push({ from: new Date(cur), to: next, label: FRENCH_MONTHS[cur.getMonth()] });
      cur = next;
    }
    // Limite à 12 buckets (sous-échantillonnage si la plage est trop longue)
    if (monthBuckets.length > 12) {
      const step = Math.ceil(monthBuckets.length / 12);
      monthBuckets.splice(0, monthBuckets.length,
        ...monthBuckets.filter((_, i) => i % step === 0).slice(0, 12));
    }
  } else {
    const startOfMonth = (offset: number) => new Date(now.getFullYear(), now.getMonth() - offset, 1);
    for (let i = 11; i >= 0; i--) {
      const from = startOfMonth(i);
      const to   = startOfMonth(i - 1);
      monthBuckets.push({ from, to, label: FRENCH_MONTHS[from.getMonth()] });
    }
  }

  const monthly = await Promise.all(
    monthBuckets.map(async (bucket) => {
      const [premAgg, claimsCount] = await Promise.all([
        prisma.subscription.aggregate({
          _sum: { premiumPaid: true },
          where: {
            contractNumber: { not: null },
            premiumPaid: { not: null },
            startDate: { gte: bucket.from, lt: bucket.to },
            ...productWhere,
          },
        }),
        prisma.claim.count({
          where: { createdAt: { gte: bucket.from, lt: bucket.to } },
        }),
      ]);
      const total = Number(premAgg._sum.premiumPaid || 0);
      return {
        label:    bucket.label,
        premiums: Math.round(total * NET_PREMIUM_RATE),
        taxes:    Math.round(total * TAXES_RATE),
        claims:   claimsCount,
      };
    }),
  );

  // ── Buckets trimestriels : plage fournie → couvre la période ; sinon 4 derniers trimestres
  const quarterBuckets: { from: Date; to: Date; label: string }[] = [];

  if (rangeFrom && rangeTo) {
    const startQ = Math.floor(rangeFrom.getMonth() / 3);
    let cur = new Date(rangeFrom.getFullYear(), startQ * 3, 1);
    const end = new Date(rangeTo.getFullYear(), rangeTo.getMonth() + 1, 1);
    while (cur < end) {
      const next = new Date(cur.getFullYear(), cur.getMonth() + 3, 1);
      const q    = Math.floor(cur.getMonth() / 3) + 1;
      const yr   = cur.getFullYear() !== now.getFullYear() ? ` ${cur.getFullYear()}` : '';
      quarterBuckets.push({ from: new Date(cur), to: next, label: `T${q}${yr}` });
      cur = next;
    }
    if (quarterBuckets.length > 8) {
      quarterBuckets.splice(0, quarterBuckets.length, ...quarterBuckets.slice(-8));
    }
  } else {
    const startOfQuarter = (offset: number) => {
      const month = Math.floor(now.getMonth() / 3) * 3 - offset * 3;
      return new Date(now.getFullYear(), month, 1);
    };
    for (let i = 3; i >= 0; i--) {
      const from = startOfQuarter(i);
      const to   = startOfQuarter(i - 1);
      const q    = Math.floor(from.getMonth() / 3) + 1;
      quarterBuckets.push({ from, to, label: `T${q}` });
    }
  }

  const quarterly = await Promise.all(
    quarterBuckets.map(async (b) => {
      const [active, expired] = await Promise.all([
        prisma.subscription.count({
          where: { status: 'ACTIVE',  startDate: { gte: b.from, lt: b.to }, ...productWhere },
        }),
        prisma.subscription.count({
          where: { status: 'EXPIRED', startDate: { gte: b.from, lt: b.to }, ...productWhere },
        }),
      ]);
      return { label: b.label, active, expired };
    }),
  );

  // ── KPIs étendus (filtrés par la même plage et les mêmes produits si fournis)
  const dateWhere = rangeFrom || rangeTo
    ? { createdAt: { ...(rangeFrom && { gte: rangeFrom }), ...(rangeTo && { lte: rangeTo }) } }
    : {};

  const [compensatedClaims, cancelledCount, totalSubsCount, compensatedAvgRevenue] =
    await Promise.all([
      prisma.claim.count({ where: { status: 'COMPENSATED', ...dateWhere } }),
      prisma.subscription.count({ where: { status: 'CANCELLED', ...dateWhere, ...productWhere } }),
      prisma.subscription.count({ where: { contractNumber: { not: null }, ...dateWhere, ...productWhere } }),
      // Approx. sinistres payés = nb sinistres compensés × moyenne prime
      prisma.subscription.aggregate({
        _avg: { premiumPaid: true },
        where: { contractNumber: { not: null }, premiumPaid: { not: null }, ...dateWhere, ...productWhere },
      }),
    ]);

  const avgPremium = Number(compensatedAvgRevenue._avg.premiumPaid || 0);
  const claimsPaid = Math.round(compensatedClaims * avgPremium * 0.6); // estimation
  const churnRate  = totalSubsCount > 0 ? cancelledCount / totalSubsCount : 0;

  sendSuccess(res, {
    monthly,
    quarterly,
    claimsPaid,
    churnRate,
    compensatedClaims,
  });
});

// ─────────────────────────────────────────────
// SOUSCRIPTIONS
// ─────────────────────────────────────────────

export const listSubscriptions = asyncHandler(async (req: Request, res: Response) => {
  const page = Math.max(1, parseInt(String(req.query.page || '1')));
  const limit = Math.min(50, Math.max(1, parseInt(String(req.query.limit || '20'))));
  const skip = (page - 1) * limit;

  const status = typeof req.query.status === 'string' ? req.query.status : undefined;
  const productId = typeof req.query.productId === 'string' ? req.query.productId : undefined;
  const search = typeof req.query.search === 'string' ? req.query.search : undefined;

  const where: Record<string, unknown> = {};
  if (status) where.status = status;
  if (productId) where.productId = productId;
  if (search) {
    where.OR = [
      { subscriberName: { contains: search, mode: 'insensitive' } },
      { subscriberPhone: { contains: search, mode: 'insensitive' } },
      { insuredName: { contains: search, mode: 'insensitive' } },
      { contractNumber: { contains: search, mode: 'insensitive' } },
    ];
  }

  const [total, data] = await Promise.all([
    prisma.subscription.count({ where }),
    prisma.subscription.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        product: { select: { id: true, name: true, slug: true, accentColor: true } },
        formula: { select: { id: true, name: true } },
        client: { select: { id: true, username: true, fullName: true, phone: true } },
      },
    }),
  ]);

  sendPaginated(res, data, { total, page, limit, totalPages: Math.ceil(total / limit) });
});

export const getSubscription = asyncHandler(async (req: Request, res: Response) => {
  const sub = await prisma.subscription.findUnique({
    where: { id: req.params.id as string },
    include: {
      product: true,
      formula: true,
      client: { select: { id: true, username: true, fullName: true, phone: true, email: true } },
    },
  });

  if (!sub) throw AppError.notFound('Souscription introuvable');
  sendSuccess(res, sub);
});

// ── GET /api/admin/subscriptions/:id/contract-pdf ────────────────────────────
export const getAdminContractPdf = asyncHandler(async (req: Request, res: Response) => {
  const sub = await prisma.subscription.findUnique({
    where:   { id: req.params.id as string },
    include: {
      product: { select: { name: true } },
      formula: { select: { name: true, guarantees: true } },
    },
  });

  if (!sub)                return sendError(res, 'Souscription introuvable', 404);
  if (!sub.contractNumber) return sendError(res, 'Contrat non encore émis', 400);

  const persons = Array.isArray(sub.healthInsuredPersons)
    ? (sub.healthInsuredPersons as any[])
    : [];

  const guarantees = Array.isArray((sub.formula as any)?.guarantees)
    ? (sub.formula as any).guarantees
    : [];

  generateContractPdf({
    contractNumber:  sub.contractNumber,
    subscriberName:  sub.subscriberName,
    subscriberPhone: sub.subscriberPhone,
    formulaName:     (sub.formula as any)?.name ?? '',
    coverageType:    sub.coverageType,
    premiumPaid:     sub.premiumPaid?.toString() ?? null,
    startDate:       sub.startDate?.toISOString() ?? null,
    endDate:         sub.endDate?.toISOString() ?? null,
    paidAt:          sub.paidAt?.toISOString() ?? null,
    activityType:    sub.activityType,
    activityClass:   sub.activityClass ?? null,
    productName:     (sub.product as any)?.name ?? '',
    insuredPersons:  persons,
    guarantees,
  }, res);
});

export const updateSubscriptionStatus = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { status } = req.body;
  if (!status) throw AppError.badRequest('Statut requis');

  const sub = await prisma.subscription.findUnique({ where: { id: req.params.id as string } });
  if (!sub) throw AppError.notFound('Souscription introuvable');

  const updated = await prisma.subscription.update({
    where: { id: req.params.id as string },
    data: { status },
  });

  sendSuccess(res, updated, 'Statut mis à jour');
});

// ─────────────────────────────────────────────
// CONTRATS
// ─────────────────────────────────────────────

export const listContracts = asyncHandler(async (req: Request, res: Response) => {
  const page = Math.max(1, parseInt(String(req.query.page || '1')));
  const limit = Math.min(50, Math.max(1, parseInt(String(req.query.limit || '20'))));
  const skip = (page - 1) * limit;

  const search    = typeof req.query.search    === 'string' ? req.query.search    : undefined;
  const productId = typeof req.query.productId === 'string' ? req.query.productId : undefined;
  const status    = typeof req.query.status    === 'string' ? req.query.status    : undefined;
  const dateFrom  = typeof req.query.dateFrom  === 'string' ? req.query.dateFrom  : undefined;
  const dateTo    = typeof req.query.dateTo    === 'string' ? req.query.dateTo    : undefined;
  // 'active' = contrats émis (contractNumber != null)
  // 'pending' = en attente de validation gestionnaire (ACTIVE sans contrat ou PENDING_MEDICAL_REVIEW)
  const view      = typeof req.query.view      === 'string' ? req.query.view      : 'active';

  const where: Record<string, unknown> = {};

  if (view === 'pending') {
    // Contrats en attente de validation : santé payé (ACTIVE) sans numéro de contrat,
    // ou en révision médicale
    where.OR = [
      { status: 'PENDING_MEDICAL_REVIEW' },
      { status: 'ACTIVE', contractNumber: null },
    ];
  } else {
    // Contrats émis : ont un numéro de contrat
    where.contractNumber = { not: null };
    if (status) where.status = status;
  }

  if (productId) where.productId = productId;

  if (dateFrom || dateTo) {
    const dateField = view === 'pending' ? 'paidAt' : 'startDate';
    where[dateField] = {
      ...(dateFrom ? { gte: new Date(dateFrom) } : {}),
      ...(dateTo   ? { lte: new Date(dateTo + 'T23:59:59.999Z') } : {}),
    };
  }

  if (search) {
    const searchClauses = [
      { contractNumber:  { contains: search, mode: 'insensitive' as const } },
      { subscriberName:  { contains: search, mode: 'insensitive' as const } },
      { subscriberPhone: { contains: search, mode: 'insensitive' as const } },
      { insuredName:     { contains: search, mode: 'insensitive' as const } },
    ];
    // Combiner avec le filtre OR du mode pending si nécessaire
    if (where.OR) {
      where.AND = [{ OR: where.OR as any[] }, { OR: searchClauses }];
      delete where.OR;
    } else {
      where.OR = searchClauses;
    }
  }

  const [total, data] = await Promise.all([
    prisma.subscription.count({ where }),
    prisma.subscription.findMany({
      where,
      skip,
      take: limit,
      orderBy: view === 'pending' ? { createdAt: 'desc' } : { startDate: 'desc' },
      select: {
        id: true,
        contractNumber: true,
        status: true,
        subscriberName: true,
        subscriberPhone: true,
        insuredName: true,
        insuredPhone: true,
        premiumPaid: true,
        premiumFrequency: true,
        paymentMode: true,
        paidAt: true,
        startDate: true,
        endDate: true,
        createdAt: true,
        product: { select: { id: true, name: true, slug: true, accentColor: true } },
        formula: { select: { id: true, name: true } },
        client:  { select: { id: true, username: true, fullName: true, phone: true } },
      },
    }),
  ]);

  sendPaginated(res, data, { total, page, limit, totalPages: Math.ceil(total / limit) });
});

// ─────────────────────────────────────────────
// DÉTAIL CONTRAT ADMIN
// ─────────────────────────────────────────────

/**
 * GET /api/admin/contracts/:id
 * Retourne tous les champs d'une souscription + échéancier complet + infos client.
 */
export const getContractDetail = asyncHandler(async (req: Request, res: Response) => {
  const id = String(req.params['id']);

  const sub = await prisma.subscription.findUnique({
    where: { id },
    include: {
      product:      { select: { id: true, name: true, slug: true, accentColor: true } },
      formula:      { select: { id: true, name: true, guarantees: true } },
      client:       {
        select: {
          id: true, username: true, fullName: true,
          phone: true, email: true, createdAt: true,
          mustChangePassword: true,
        },
      },
      installments: { orderBy: { monthNumber: 'asc' } },
    },
  });

  if (!sub) return sendError(res, 'Contrat introuvable', 404);

  // Calculer les stats de paiement pour les contrats échelonnés
  const installmentStats = sub.installments.length > 0 ? {
    total:   sub.installments.length,
    paid:    sub.installments.filter(i => i.status === 'PAID').length,
    overdue: sub.installments.filter(i => i.status === 'OVERDUE').length,
    pending: sub.installments.filter(i => i.status === 'PENDING').length,
    totalAmountPaid: sub.installments
      .filter(i => i.status === 'PAID')
      .reduce((sum, i) => sum + Number(i.amount), 0),
    totalAmountRemaining: sub.installments
      .filter(i => i.status !== 'PAID')
      .reduce((sum, i) => sum + Number(i.amount), 0),
  } : null;

  sendSuccess(res, { ...sub, installmentStats });
});

// ─────────────────────────────────────────────
// CLIENTS
// ─────────────────────────────────────────────

export const listClients = asyncHandler(async (req: Request, res: Response) => {
  const page = Math.max(1, parseInt(String(req.query.page || '1')));
  const limit = Math.min(50, Math.max(1, parseInt(String(req.query.limit || '20'))));
  const skip = (page - 1) * limit;

  const search = typeof req.query.search === 'string' ? req.query.search : undefined;
  const productId = typeof req.query.productId === 'string' ? req.query.productId : undefined;
  const dateFrom = typeof req.query.dateFrom === 'string' ? req.query.dateFrom : undefined;
  const dateTo = typeof req.query.dateTo === 'string' ? req.query.dateTo : undefined;

  const where: Record<string, unknown> = {};

  if (search) {
    where.OR = [
      { fullName: { contains: search, mode: 'insensitive' } },
      { phone: { contains: search, mode: 'insensitive' } },
      { username: { contains: search, mode: 'insensitive' } },
      { email: { contains: search, mode: 'insensitive' } },
    ];
  }

  if (productId) {
    where.subscriptions = { some: { productId } };
  }

  if (dateFrom || dateTo) {
    where.createdAt = {
      ...(dateFrom ? { gte: new Date(dateFrom) } : {}),
      ...(dateTo ? { lte: new Date(dateTo + 'T23:59:59.999Z') } : {}),
    };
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
        username: true,
        fullName: true,
        phone: true,
        email: true,
        activityType: true,
        createdAt: true,
        _count: { select: { subscriptions: true, claims: true } },
      },
    }),
  ]);

  sendPaginated(res, data, { total, page, limit, totalPages: Math.ceil(total / limit) });
});

export const getClient = asyncHandler(async (req: Request, res: Response) => {
  const id = String(req.params['id']);

  const client = await prisma.client.findUnique({
    where: { id },
    select: {
      id: true,
      username: true,
      fullName: true,
      phone: true,
      email: true,
      activityType: true,
      mustChangePassword: true,
      temporaryPassword: true,
      createdAt: true,
      subscriptions: {
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          contractNumber: true,
          status: true,
          premiumPaid: true,
          startDate: true,
          endDate: true,
          product: { select: { name: true, accentColor: true } },
          formula: { select: { name: true } },
          createdAt: true,
        },
      },
      _count: { select: { subscriptions: true, claims: true } },
    },
  });

  if (!client) return sendError(res, 'Client introuvable', 404);

  sendSuccess(res, {
    ...client,
    temporaryPassword: client.mustChangePassword ? client.temporaryPassword : null,
  });
});

// ─────────────────────────────────────────────
// PRODUITS
// ─────────────────────────────────────────────

export const listProducts = asyncHandler(async (_req: Request, res: Response) => {
  const products = await prisma.product.findMany({
    orderBy: { sortOrder: 'asc' },
    include: {
      formulas: {
        orderBy: { createdAt: 'asc' },
        select: { id: true, name: true, isActive: true, isPrivate: true, version: true },
      },
      _count: { select: { subscriptions: true } },
    },
  });
  sendSuccess(res, products);
});

export const createProduct = asyncHandler(async (req: Request, res: Response) => {
  const { slug, name, description, accentColor, bannerImage, sortOrder } = req.body;
  if (!slug || !name || !description || !accentColor) {
    throw AppError.badRequest('slug, name, description et accentColor sont requis');
  }

  const existing = await prisma.product.findUnique({ where: { slug } });
  if (existing) throw AppError.conflict('Ce slug existe déjà');

  const product = await prisma.product.create({
    data: {
      slug,
      name,
      description,
      accentColor,
      bannerImage: bannerImage ?? null,
      sortOrder: sortOrder ?? 0,
    },
  });

  sendCreated(res, product, 'Produit créé');
});

export const updateProduct = asyncHandler(async (req: Request, res: Response) => {
  const { name, description, accentColor, bannerImage, sortOrder, isActive } = req.body;

  const product = await prisma.product.findUnique({ where: { id: req.params.id as string } });
  if (!product) throw AppError.notFound('Produit introuvable');

  const updated = await prisma.product.update({
    where: { id: req.params.id as string },
    data: {
      ...(name !== undefined && { name }),
      ...(description !== undefined && { description }),
      ...(accentColor !== undefined && { accentColor }),
      // bannerImage peut être null (suppression) ou une string (nouvelle URL)
      ...(bannerImage !== undefined && { bannerImage: bannerImage || null }),
      ...(sortOrder !== undefined && { sortOrder }),
      ...(isActive !== undefined && { isActive }),
    },
  });

  sendSuccess(res, updated, 'Produit mis à jour');
});

export const toggleProduct = asyncHandler(async (req: Request, res: Response) => {
  const product = await prisma.product.findUnique({ where: { id: req.params.id as string } });
  if (!product) throw AppError.notFound('Produit introuvable');

  const updated = await prisma.product.update({
    where: { id: req.params.id as string },
    data: { isActive: !product.isActive },
  });

  sendSuccess(res, updated, `Produit ${updated.isActive ? 'activé' : 'désactivé'}`);
});

// ─────────────────────────────────────────────
// FORMULES
// ─────────────────────────────────────────────

export const listFormulas = asyncHandler(async (req: Request, res: Response) => {
  const productId = typeof req.query.productId === 'string' ? req.query.productId : undefined;

  const formulas = await prisma.formula.findMany({
    where: productId ? { productId } : undefined,
    orderBy: { createdAt: 'asc' },
    include: {
      product: { select: { id: true, name: true, slug: true, accentColor: true } },
      _count: { select: { subscriptions: true } },
    },
  });

  sendSuccess(res, formulas);
});

export const createFormula = asyncHandler(async (req: Request, res: Response) => {
  const { productId, name, description, guarantees, pricingGrid, isActive, isPrivate } = req.body;
  if (!productId || !name || !guarantees || !pricingGrid) {
    throw AppError.badRequest('productId, name, guarantees et pricingGrid sont requis');
  }

  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product) throw AppError.notFound('Produit introuvable');

  const formula = await prisma.formula.create({
    data: {
      productId,
      name,
      description: description ?? null,
      guarantees,
      pricingGrid,
      isActive: isActive ?? true,
      isPrivate: isPrivate ?? false,
    },
  });

  sendCreated(res, formula, 'Formule créée');
});

export const updateFormula = asyncHandler(async (req: Request, res: Response) => {
  const { name, description, guarantees, pricingGrid, isActive, isPrivate } = req.body;

  const formula = await prisma.formula.findUnique({ where: { id: req.params.id as string } });
  if (!formula) throw AppError.notFound('Formule introuvable');

  const updated = await prisma.formula.update({
    where: { id: req.params.id as string },
    data: {
      ...(name !== undefined && { name }),
      ...(description !== undefined && { description }),
      ...(guarantees !== undefined && { guarantees }),
      ...(pricingGrid !== undefined && { pricingGrid }),
      ...(isActive !== undefined && { isActive }),
      ...(isPrivate !== undefined && { isPrivate }),
      version: { increment: 1 },
    },
  });

  sendSuccess(res, updated, 'Formule mise à jour');
});

export const toggleFormula = asyncHandler(async (req: Request, res: Response) => {
  const formula = await prisma.formula.findUnique({ where: { id: req.params.id as string } });
  if (!formula) throw AppError.notFound('Formule introuvable');

  const updated = await prisma.formula.update({
    where: { id: req.params.id as string },
    data: { isActive: !formula.isActive },
  });

  sendSuccess(res, updated, `Formule ${updated.isActive ? 'activée' : 'désactivée'}`);
});

// ─────────────────────────────────────────────
// SINISTRES
// ─────────────────────────────────────────────

export const listClaims = asyncHandler(async (req: Request, res: Response) => {
  const page = Math.max(1, parseInt(String(req.query.page || '1')));
  const limit = Math.min(50, Math.max(1, parseInt(String(req.query.limit || '20'))));
  const skip = (page - 1) * limit;

  const status = typeof req.query.status === 'string' ? req.query.status : undefined;
  const assignedTo = typeof req.query.assignedTo === 'string' ? req.query.assignedTo : undefined;
  const search = typeof req.query.search === 'string' ? req.query.search : undefined;

  const where: Record<string, unknown> = {};
  if (status) where.status = status;
  if (assignedTo === 'unassigned') {
    where.assignedTo = null;
  } else if (assignedTo) {
    where.assignedTo = assignedTo;
  }
  if (search) {
    where.OR = [
      { claimNumber: { contains: search, mode: 'insensitive' } },
      { nature: { contains: search, mode: 'insensitive' } },
      { contractNumber: { contains: search, mode: 'insensitive' } },
      { client: { fullName: { contains: search, mode: 'insensitive' } } },
    ];
  }

  const [total, data] = await Promise.all([
    prisma.claim.count({ where }),
    prisma.claim.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        client: { select: { id: true, fullName: true, phone: true, username: true } },
        _count: { select: { notes: true } },
      },
    }),
  ]);

  sendPaginated(res, data, { total, page, limit, totalPages: Math.ceil(total / limit) });
});

export const getClaim = asyncHandler(async (req: Request, res: Response) => {
  const claim = await prisma.claim.findUnique({
    where: { id: req.params.id as string },
    include: {
      client: { select: { id: true, fullName: true, phone: true, email: true, username: true } },
      notes: { orderBy: { createdAt: 'asc' } },
    },
  });

  if (!claim) throw AppError.notFound('Sinistre introuvable');
  sendSuccess(res, claim);
});

export const updateClaimStatus = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { status } = req.body;
  if (!status) throw AppError.badRequest('Statut requis');

  const claim = await prisma.claim.findUnique({ where: { id: req.params.id as string } });
  if (!claim) throw AppError.notFound('Sinistre introuvable');

  const updated = await prisma.claim.update({
    where: { id: req.params.id as string },
    data: { status },
  });

  sendSuccess(res, updated, 'Statut du sinistre mis à jour');
});

export const assignClaim = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { adminId } = req.body;

  const claim = await prisma.claim.findUnique({ where: { id: req.params.id as string } });
  if (!claim) throw AppError.notFound('Sinistre introuvable');

  if (adminId) {
    const admin = await prisma.adminUser.findUnique({ where: { id: adminId } });
    if (!admin) throw AppError.notFound('Administrateur introuvable');
  }

  const updated = await prisma.claim.update({
    where: { id: req.params.id as string },
    data: {
      assignedTo: adminId ?? null,
      status: adminId ? 'UNDER_REVIEW' : 'DECLARED',
    },
  });

  sendSuccess(res, updated, adminId ? 'Sinistre affecté' : 'Affectation retirée');
});

export const addClaimNote = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { content, isInternal } = req.body;
  if (!content) throw AppError.badRequest('Contenu de la note requis');

  const claim = await prisma.claim.findUnique({ where: { id: req.params.id as string } });
  if (!claim) throw AppError.notFound('Sinistre introuvable');

  const note = await prisma.claimNote.create({
    data: {
      claimId: req.params.id as string,
      authorId: req.user!.id,
      authorRole: req.user!.role ?? 'ADMIN',
      content,
      isInternal: isInternal ?? true,
    },
  });

  sendCreated(res, note, 'Note ajoutée');
});

// ─────────────────────────────────────────────
// PARTENAIRES
// ─────────────────────────────────────────────

export const listPartners = asyncHandler(async (req: Request, res: Response) => {
  const page  = Math.max(1, parseInt(String(req.query.page  || '1')));
  const limit = Math.min(50, Math.max(1, parseInt(String(req.query.limit || '20'))));
  const skip  = (page - 1) * limit;

  const type   = typeof req.query.type   === 'string' ? req.query.type   : undefined;
  const status = typeof req.query.status === 'string' ? req.query.status : undefined;
  const search = typeof req.query.search === 'string' ? req.query.search : undefined;

  const where: Record<string, unknown> = {};
  if (type)   where.type   = type;
  if (status) where.status = status;
  if (search) {
    where.OR = [
      { name:        { contains: search, mode: 'insensitive' } },
      { code:        { contains: search, mode: 'insensitive' } },
      { contactName: { contains: search, mode: 'insensitive' } },
      { city:        { contains: search, mode: 'insensitive' } },
      { email:       { contains: search, mode: 'insensitive' } },
    ];
  }

  const [total, data] = await Promise.all([
    prisma.partner.count({ where }),
    prisma.partner.findMany({ where, skip, take: limit, orderBy: { createdAt: 'desc' } }),
  ]);

  sendPaginated(res, data, { total, page, limit, totalPages: Math.ceil(total / limit) });
});

export const getPartner = asyncHandler(async (req: Request, res: Response) => {
  const partner = await prisma.partner.findUnique({ where: { id: req.params.id as string } });
  if (!partner) throw AppError.notFound('Partenaire introuvable');
  sendSuccess(res, partner);
});

export const createPartner = asyncHandler(async (req: Request, res: Response) => {
  const { type, name, code, contactName, phone, email, city, address, description, specialty, commission, temporaryPassword } = req.body;
  if (!type || !name || !code) throw AppError.badRequest('type, name et code sont requis');
  if (!['DISTRIBUTOR', 'PROVIDER'].includes(type)) throw AppError.badRequest('type invalide');

  const existing = await prisma.partner.findUnique({ where: { code } });
  if (existing) throw AppError.conflict('Ce code partenaire est déjà utilisé');

  const partner = await prisma.partner.create({
    data: {
      type, name, code,
      contactName:       contactName       ?? null,
      phone:             phone             ?? null,
      email:             email             ?? null,
      city:              city              ?? null,
      address:           address           ?? null,
      description:       description       ?? null,
      specialty:         specialty         ?? null,
      commission:        commission        ? parseFloat(commission) : null,
      temporaryPassword: temporaryPassword ?? null,
    },
  });

  sendCreated(res, partner, 'Partenaire créé');
});

export const updatePartner = asyncHandler(async (req: Request, res: Response) => {
  const { name, contactName, phone, email, city, address, description, specialty, commission, status } = req.body;

  const partner = await prisma.partner.findUnique({ where: { id: req.params.id as string } });
  if (!partner) throw AppError.notFound('Partenaire introuvable');

  const updated = await prisma.partner.update({
    where: { id: req.params.id as string },
    data: {
      ...(name        !== undefined && { name }),
      ...(contactName !== undefined && { contactName }),
      ...(phone       !== undefined && { phone }),
      ...(email       !== undefined && { email }),
      ...(city        !== undefined && { city }),
      ...(address     !== undefined && { address }),
      ...(description !== undefined && { description }),
      ...(specialty   !== undefined && { specialty }),
      ...(commission  !== undefined && { commission: commission ? parseFloat(commission) : null }),
      ...(status      !== undefined && { status }),
    },
  });

  sendSuccess(res, updated, 'Partenaire mis à jour');
});

export const togglePartnerStatus = asyncHandler(async (req: Request, res: Response) => {
  const partner = await prisma.partner.findUnique({ where: { id: req.params.id as string } });
  if (!partner) throw AppError.notFound('Partenaire introuvable');

  const newStatus = partner.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
  const updated   = await prisma.partner.update({
    where: { id: req.params.id as string },
    data:  { status: newStatus },
  });

  sendSuccess(res, updated, `Partenaire ${newStatus === 'ACTIVE' ? 'activé' : 'désactivé'}`);
});

export const deletePartner = asyncHandler(async (req: Request, res: Response) => {
  const partner = await prisma.partner.findUnique({ where: { id: req.params.id as string } });
  if (!partner) throw AppError.notFound('Partenaire introuvable');

  await prisma.partner.delete({ where: { id: req.params.id as string } });
  sendSuccess(res, null, 'Partenaire supprimé');
});

// ── Accès produits distributeur ───────────────────────────────────────────────

export const listPartnerProductAccesses = asyncHandler(async (req: Request, res: Response) => {
  const partnerId = req.params.id as string;
  const partner = await prisma.partner.findUnique({ where: { id: partnerId } });
  if (!partner) throw AppError.notFound('Partenaire introuvable');

  const accesses = await prisma.partnerProductAccess.findMany({
    where: { partnerId },
    include: { product: { select: { id: true, name: true, slug: true, category: true, isActive: true } } },
    orderBy: { createdAt: 'asc' },
  });

  sendSuccess(res, accesses);
});

export const addPartnerProductAccess = asyncHandler(async (req: Request, res: Response) => {
  const partnerId = req.params.id as string;
  const { productId, commissionRate } = req.body;
  if (!productId) throw AppError.badRequest('productId requis');

  const partner = await prisma.partner.findUnique({ where: { id: partnerId } });
  if (!partner) throw AppError.notFound('Partenaire introuvable');

  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product) throw AppError.notFound('Produit introuvable');

  const existing = await prisma.partnerProductAccess.findUnique({
    where: { partnerId_productId: { partnerId, productId } },
  });
  if (existing) throw AppError.conflict('Cet accès existe déjà');

  const access = await prisma.partnerProductAccess.create({
    data: {
      partnerId,
      productId,
      commissionRate: commissionRate !== undefined && commissionRate !== '' ? parseFloat(commissionRate) : null,
    },
    include: { product: { select: { id: true, name: true, slug: true, category: true, isActive: true } } },
  });

  sendCreated(res, access, 'Accès produit accordé');
});

export const updatePartnerProductAccess = asyncHandler(async (req: Request, res: Response) => {
  const partnerId  = req.params.id as string;
  const productId  = req.params.productId as string;
  const { commissionRate } = req.body;

  const access = await prisma.partnerProductAccess.findUnique({
    where: { partnerId_productId: { partnerId, productId } },
  });
  if (!access) throw AppError.notFound('Accès introuvable');

  const updated = await prisma.partnerProductAccess.update({
    where: { partnerId_productId: { partnerId, productId } },
    data: { commissionRate: commissionRate !== undefined && commissionRate !== '' ? parseFloat(commissionRate) : null },
    include: { product: { select: { id: true, name: true, slug: true, category: true, isActive: true } } },
  });

  sendSuccess(res, updated, 'Commission mise à jour');
});

export const removePartnerProductAccess = asyncHandler(async (req: Request, res: Response) => {
  const partnerId = req.params.id as string;
  const productId = req.params.productId as string;

  const access = await prisma.partnerProductAccess.findUnique({
    where: { partnerId_productId: { partnerId, productId } },
  });
  if (!access) throw AppError.notFound('Accès introuvable');

  await prisma.partnerProductAccess.delete({
    where: { partnerId_productId: { partnerId, productId } },
  });

  sendSuccess(res, null, 'Accès produit retiré');
});

export const setPartnerPassword = asyncHandler(async (req: Request, res: Response) => {
  const { password } = req.body;
  if (!password || password.length < 6) throw AppError.badRequest('Mot de passe requis (6 caractères minimum)');

  const partner = await prisma.partner.findUnique({ where: { id: req.params.id as string } });
  if (!partner) throw AppError.notFound('Partenaire introuvable');
  if (!partner.email) throw AppError.badRequest('Ce partenaire n\'a pas d\'adresse e-mail — impossible de créer un accès');

  const passwordHash = await bcrypt.hash(password, 12);
  const updated = await prisma.partner.update({
    where: { id: req.params.id as string },
    data: { passwordHash, isActive: true },
    select: { id: true, name: true, email: true, type: true, isActive: true },
  });
  sendSuccess(res, updated, 'Mot de passe défini — accès distributeur activé');
});

// ─────────────────────────────────────────────
// RAPPORTS
// ─────────────────────────────────────────────

export const getReportsOverview = asyncHandler(async (_req: Request, res: Response) => {
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const startOfPrevMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const endOfPrevMonth = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59);

  const [
    totalSubscriptions,
    activeSubscriptions,
    subsThisMonth,
    subsPrevMonth,
    totalClaims,
    openClaims,
    claimsThisMonth,
    claimsPrevMonth,
    totalClients,
    clientsThisMonth,
    subsByStatus,
    claimsByStatus,
    subsByProduct,
  ] = await Promise.all([
    prisma.subscription.count(),
    prisma.subscription.count({ where: { status: 'ACTIVE' } }),
    prisma.subscription.count({ where: { createdAt: { gte: startOfMonth } } }),
    prisma.subscription.count({ where: { createdAt: { gte: startOfPrevMonth, lte: endOfPrevMonth } } }),
    prisma.claim.count(),
    prisma.claim.count({ where: { status: { in: ['DECLARED', 'UNDER_REVIEW', 'MISSING_DOCUMENTS'] } } }),
    prisma.claim.count({ where: { createdAt: { gte: startOfMonth } } }),
    prisma.claim.count({ where: { createdAt: { gte: startOfPrevMonth, lte: endOfPrevMonth } } }),
    prisma.client.count(),
    prisma.client.count({ where: { createdAt: { gte: startOfMonth } } }),
    prisma.subscription.groupBy({ by: ['status'], _count: { id: true } }),
    prisma.claim.groupBy({ by: ['status'], _count: { id: true } }),
    prisma.subscription.groupBy({
      by: ['productId'],
      _count: { id: true },
      orderBy: { _count: { id: 'desc' } },
    }),
  ]);

  // Résoudre les noms des produits
  const productIds = subsByProduct.map((s) => s.productId);
  const products = await prisma.product.findMany({
    where: { id: { in: productIds } },
    select: { id: true, name: true, accentColor: true },
  });
  const productMap = Object.fromEntries(products.map((p) => [p.id, p]));

  sendSuccess(res, {
    subscriptions: {
      total: totalSubscriptions,
      active: activeSubscriptions,
      thisMonth: subsThisMonth,
      prevMonth: subsPrevMonth,
      byStatus: subsByStatus.map((s) => ({ status: s.status, count: s._count.id })),
    },
    claims: {
      total: totalClaims,
      open: openClaims,
      thisMonth: claimsThisMonth,
      prevMonth: claimsPrevMonth,
      byStatus: claimsByStatus.map((s) => ({ status: s.status, count: s._count.id })),
    },
    clients: {
      total: totalClients,
      thisMonth: clientsThisMonth,
    },
    subscriptionsByProduct: subsByProduct.map((s) => ({
      productId: s.productId,
      productName: productMap[s.productId]?.name ?? s.productId,
      accentColor: productMap[s.productId]?.accentColor ?? '#6B7280',
      count: s._count.id,
    })),
  });
});

// ─────────────────────────────────────────────
// UTILISATEURS ADMIN
// ─────────────────────────────────────────────

export const listAdminUsers = asyncHandler(async (_req: Request, res: Response) => {
  const users = await prisma.adminUser.findMany({
    orderBy: { createdAt: 'asc' },
    select: {
      id: true,
      email: true,
      fullName: true,
      role: true,
      isActive: true,
      lastLoginAt: true,
      createdAt: true,
    },
  });
  sendSuccess(res, users);
});

export const createAdminUser = asyncHandler(async (req: Request, res: Response) => {
  const { email, fullName, password, role } = req.body;
  if (!email || !fullName || !password || !role) {
    throw AppError.badRequest('email, fullName, password et role sont requis');
  }

  const existing = await prisma.adminUser.findUnique({ where: { email } });
  if (existing) throw AppError.conflict('Cet email est déjà utilisé');

  const passwordHash = await bcrypt.hash(password, 12);

  const user = await prisma.adminUser.create({
    data: { email, fullName, passwordHash, role, isActive: true },
    select: { id: true, email: true, fullName: true, role: true, isActive: true, createdAt: true },
  });

  sendCreated(res, user, 'Utilisateur admin créé');
});

export const updateAdminUser = asyncHandler(async (req: Request, res: Response) => {
  const { fullName, role, isActive, password } = req.body;

  const user = await prisma.adminUser.findUnique({ where: { id: req.params.id as string } });
  if (!user) throw AppError.notFound('Utilisateur introuvable');

  const updateData: Record<string, unknown> = {};
  if (fullName !== undefined) updateData.fullName = fullName;
  if (role !== undefined) updateData.role = role;
  if (isActive !== undefined) updateData.isActive = isActive;
  if (password) updateData.passwordHash = await bcrypt.hash(password, 12);

  const updated = await prisma.adminUser.update({
    where: { id: req.params.id as string },
    data: updateData,
    select: { id: true, email: true, fullName: true, role: true, isActive: true, createdAt: true, lastLoginAt: true },
  });

  sendSuccess(res, updated, 'Utilisateur mis à jour');
});

// ─────────────────────────────────────────────
// PROSPECTS (souscriptions non finalisées)
// ─────────────────────────────────────────────

const PROSPECT_STATUSES = ['DRAFT', 'PENDING_MEDICAL_REVIEW', 'PENDING_PAYMENT', 'NOT_ELIGIBLE'] as const;

export const listProspects = asyncHandler(async (req: Request, res: Response) => {
  const page   = Math.max(1, parseInt(String(req.query.page  || '1')));
  const limit  = Math.min(100, Math.max(1, parseInt(String(req.query.limit || '20'))));
  const skip   = (page - 1) * limit;
  const search = typeof req.query.search   === 'string' ? req.query.search.trim()  : '';
  const status = typeof req.query.status   === 'string' ? req.query.status         : '';
  const category = typeof req.query.category === 'string' ? req.query.category     : '';

  const where: Record<string, unknown> = {
    status: status && PROSPECT_STATUSES.includes(status as any)
      ? status
      : { in: PROSPECT_STATUSES },
  };

  if (category) where.product = { category };

  if (search) {
    where.OR = [
      { subscriberName:  { contains: search, mode: 'insensitive' } },
      { subscriberPhone: { contains: search } },
    ];
  }

  const [data, total] = await Promise.all([
    prisma.subscription.findMany({
      where,
      include: {
        product: { select: { id: true, name: true, slug: true, category: true, accentColor: true } },
        formula: { select: { id: true, name: true } },
      },
      orderBy: { updatedAt: 'desc' },
      skip,
      take: limit,
    }),
    prisma.subscription.count({ where }),
  ]);

  // Stats agrégées retournées dans le même appel
  const [byStatus, byCategory] = await Promise.all([
    prisma.subscription.groupBy({
      by: ['status'],
      where: { status: { in: PROSPECT_STATUSES as any } },
      _count: true,
    }),
    prisma.subscription.groupBy({
      by: ['productId'],
      where: { status: { in: PROSPECT_STATUSES as any } },
      _count: true,
    }),
  ]);

  sendPaginated(res, data, { total, page, limit, totalPages: Math.ceil(total / limit) });
});

export const getProspectsStats = asyncHandler(async (_req: Request, res: Response) => {
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  const [total, pendingPayment, pendingMedical, draft, notEligible, thisMonth, products] = await Promise.all([
    prisma.subscription.count({ where: { status: { in: PROSPECT_STATUSES as any } } }),
    prisma.subscription.count({ where: { status: 'PENDING_PAYMENT' } }),
    prisma.subscription.count({ where: { status: 'PENDING_MEDICAL_REVIEW' } }),
    prisma.subscription.count({ where: { status: 'DRAFT' } }),
    prisma.subscription.count({ where: { status: 'NOT_ELIGIBLE' } }),
    prisma.subscription.count({ where: { status: { in: PROSPECT_STATUSES as any }, createdAt: { gte: startOfMonth } } }),
    prisma.subscription.groupBy({
      by: ['productId'],
      where: { status: { in: PROSPECT_STATUSES as any } },
      _count: { _all: true },
    }),
  ]);

  // Total contrats émis pour le taux de conversion
  const issued = await prisma.subscription.count({ where: { contractNumber: { not: null } } });

  sendSuccess(res, {
    total, pendingPayment, pendingMedical, draft, notEligible, thisMonth,
    conversionRate: total + issued > 0 ? Math.round((issued / (total + issued)) * 100) : 0,
  });
});

// ─────────────────────────────────────────────
// GESTIONNAIRES SANTÉ (HealthPartner)
// ─────────────────────────────────────────────

export const listHealthPartners = asyncHandler(async (req: Request, res: Response) => {
  const page  = Math.max(1, parseInt(String(req.query.page  || '1')));
  const limit = Math.min(50, Math.max(1, parseInt(String(req.query.limit || '20'))));
  const skip  = (page - 1) * limit;
  const search = typeof req.query.search === 'string' ? req.query.search : undefined;

  const where: Record<string, unknown> = {};
  if (search) {
    where.OR = [
      { companyName: { contains: search, mode: 'insensitive' } },
      { email:       { contains: search, mode: 'insensitive' } },
      { contactName: { contains: search, mode: 'insensitive' } },
    ];
  }

  const [total, data] = await Promise.all([
    prisma.healthPartner.count({ where }),
    prisma.healthPartner.findMany({
      where, skip, take: limit, orderBy: { createdAt: 'desc' },
      select: { id: true, companyName: true, email: true, phone: true, address: true, contactName: true, isActive: true, lastLoginAt: true, createdAt: true },
    }),
  ]);

  sendPaginated(res, data, { total, page, limit, totalPages: Math.ceil(total / limit) });
});

export const getHealthPartner = asyncHandler(async (req: Request, res: Response) => {
  const partner = await prisma.healthPartner.findUnique({
    where: { id: req.params.id as string },
    select: { id: true, companyName: true, email: true, phone: true, address: true, contactName: true, isActive: true, lastLoginAt: true, createdAt: true },
  });
  if (!partner) throw AppError.notFound('Gestionnaire santé introuvable');
  sendSuccess(res, partner);
});

export const createHealthPartner = asyncHandler(async (req: Request, res: Response) => {
  const { companyName, email, password, phone, address, contactName } = req.body;
  if (!companyName || !email || !password) {
    throw AppError.badRequest('companyName, email et password sont requis');
  }

  const existing = await prisma.healthPartner.findUnique({ where: { email } });
  if (existing) throw AppError.conflict('Cet email est déjà utilisé');

  const passwordHash = await bcrypt.hash(password, 12);

  const partner = await prisma.healthPartner.create({
    data: { companyName, email, passwordHash, phone: phone ?? null, address: address ?? null, contactName: contactName ?? null },
    select: { id: true, companyName: true, email: true, phone: true, address: true, contactName: true, isActive: true, createdAt: true },
  });

  sendCreated(res, partner, 'Gestionnaire santé créé');
});

export const updateHealthPartner = asyncHandler(async (req: Request, res: Response) => {
  const { companyName, phone, address, contactName, isActive, password } = req.body;

  const partner = await prisma.healthPartner.findUnique({ where: { id: req.params.id as string } });
  if (!partner) throw AppError.notFound('Gestionnaire santé introuvable');

  const data: Record<string, unknown> = {};
  if (companyName !== undefined) data.companyName = companyName;
  if (phone !== undefined) data.phone = phone;
  if (address !== undefined) data.address = address;
  if (contactName !== undefined) data.contactName = contactName;
  if (isActive !== undefined) data.isActive = isActive;
  if (password) data.passwordHash = await bcrypt.hash(password, 12);

  const updated = await prisma.healthPartner.update({
    where: { id: req.params.id as string },
    data,
    select: { id: true, companyName: true, email: true, phone: true, address: true, contactName: true, isActive: true, createdAt: true },
  });

  sendSuccess(res, updated, 'Gestionnaire santé mis à jour');
});

export const toggleHealthPartner = asyncHandler(async (req: Request, res: Response) => {
  const partner = await prisma.healthPartner.findUnique({ where: { id: req.params.id as string } });
  if (!partner) throw AppError.notFound('Gestionnaire santé introuvable');

  const updated = await prisma.healthPartner.update({
    where: { id: req.params.id as string },
    data: { isActive: !partner.isActive },
    select: { id: true, companyName: true, isActive: true },
  });

  sendSuccess(res, updated, `Partenaire ${updated.isActive ? 'activé' : 'désactivé'}`);
});

export const deleteHealthPartner = asyncHandler(async (req: Request, res: Response) => {
  const partner = await prisma.healthPartner.findUnique({ where: { id: req.params.id as string } });
  if (!partner) throw AppError.notFound('Gestionnaire santé introuvable');

  await prisma.healthPartner.delete({ where: { id: req.params.id as string } });
  sendSuccess(res, null, 'Gestionnaire santé supprimé');
});

// ─────────────────────────────────────────────
// JOURNAL D'ACTIVITÉ (Audit logs)
// ─────────────────────────────────────────────

/**
 * Liste les évènements du journal d'activité, paginés et filtrables.
 * Filtres : actorType, action, resource, recherche (id/IP/agent), plage de dates.
 */
export const listAuditLogs = asyncHandler(async (req: Request, res: Response) => {
  const page  = Math.max(1, parseInt((req.query.page as string)  || '1', 10));
  const limit = Math.min(200, Math.max(1, parseInt((req.query.limit as string) || '25', 10)));
  const skip  = (page - 1) * limit;

  const actorType = (req.query.actorType as string) || '';
  const action    = (req.query.action    as string) || '';
  const resource  = (req.query.resource  as string) || '';
  const search    = (req.query.search    as string) || '';
  const dateFrom  = (req.query.dateFrom  as string) || '';
  const dateTo    = (req.query.dateTo    as string) || '';

  const where: Record<string, unknown> = {};
  if (actorType) where.actorType = actorType;
  if (action)    where.action    = action;
  if (resource)  where.resource  = resource;

  if (dateFrom || dateTo) {
    where.createdAt = {
      ...(dateFrom && { gte: new Date(dateFrom) }),
      ...(dateTo   && { lte: new Date(`${dateTo}T23:59:59.999Z`) }),
    };
  }

  if (search) {
    (where as Record<string, unknown>).OR = [
      { actorId:    { contains: search, mode: 'insensitive' } },
      { actorRole:  { contains: search, mode: 'insensitive' } },
      { resourceId: { contains: search, mode: 'insensitive' } },
      { ipAddress:  { contains: search, mode: 'insensitive' } },
      { userAgent:  { contains: search, mode: 'insensitive' } },
    ];
  }

  const [items, total] = await Promise.all([
    prisma.auditLog.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    }),
    prisma.auditLog.count({ where }),
  ]);

  // Enrichissement : on tente de récupérer un nom lisible pour chaque actorId
  // afin d'afficher "Marie Dupont" plutôt qu'un cuid dans le tableau.
  const adminIds  = [...new Set(items.filter((i) => i.actorType === 'admin' || i.actorType === 'gestionnaire').map((i) => i.actorId))];
  const clientIds = [...new Set(items.filter((i) => i.actorType === 'client').map((i) => i.actorId))];
  const partnerIds = [...new Set(items.filter((i) => i.actorType === 'partenaire').map((i) => i.actorId))];

  const [admins, clients, partners] = await Promise.all([
    adminIds.length
      ? prisma.adminUser.findMany({
          where: { id: { in: adminIds } },
          select: { id: true, fullName: true, email: true },
        })
      : Promise.resolve([]),
    clientIds.length
      ? prisma.client.findMany({
          where: { id: { in: clientIds } },
          select: { id: true, fullName: true, phone: true },
        })
      : Promise.resolve([]),
    partnerIds.length
      ? prisma.healthPartner.findMany({
          where: { id: { in: partnerIds } },
          select: { id: true, companyName: true, email: true },
        })
      : Promise.resolve([]),
  ]);

  const adminMap   = new Map(admins.map((a) => [a.id, { name: a.fullName, identifier: a.email }]));
  const clientMap  = new Map(clients.map((c) => [c.id, { name: c.fullName, identifier: c.phone }]));
  const partnerMap = new Map(partners.map((p) => [p.id, { name: p.companyName, identifier: p.email }]));

  const enriched = items.map((item) => {
    let actorName: string | null = null;
    let actorIdentifier: string | null = null;
    if (item.actorType === 'admin' || item.actorType === 'gestionnaire') {
      const a = adminMap.get(item.actorId);
      if (a) { actorName = a.name; actorIdentifier = a.identifier; }
    } else if (item.actorType === 'client') {
      const c = clientMap.get(item.actorId);
      if (c) { actorName = c.name; actorIdentifier = c.identifier; }
    } else if (item.actorType === 'partenaire') {
      const p = partnerMap.get(item.actorId);
      if (p) { actorName = p.name; actorIdentifier = p.identifier; }
    }
    return { ...item, actorName, actorIdentifier };
  });

  sendPaginated(res, enriched, {
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit) || 1,
  });
});

/**
 * Renvoie les listes de valeurs distinctes (actions, ressources, types d'acteur)
 * pour alimenter les selects de filtre côté frontend.
 */
export const getAuditLogFacets = asyncHandler(async (_req: Request, res: Response) => {
  const [actions, resources, actorTypes] = await Promise.all([
    prisma.auditLog.findMany({ distinct: ['action'],    select: { action: true },    orderBy: { action: 'asc' } }),
    prisma.auditLog.findMany({ distinct: ['resource'],  select: { resource: true },  orderBy: { resource: 'asc' } }),
    prisma.auditLog.findMany({ distinct: ['actorType'], select: { actorType: true }, orderBy: { actorType: 'asc' } }),
  ]);

  sendSuccess(res, {
    actions:    actions.map((a) => a.action),
    resources:  resources.map((r) => r.resource),
    actorTypes: actorTypes.map((t) => t.actorType),
  });
});

// ─────────────────────────────────────────────
// PIPELINE VERSEMENTS ÉCHELONNÉS
// ─────────────────────────────────────────────

/** KPIs + liste complète des échéances pour le pipeline admin */
export const getInstallmentPipeline = asyncHandler(async (req: Request, res: Response) => {
  const search   = typeof req.query.search   === 'string' ? req.query.search.trim()   : '';
  const statusF  = typeof req.query.status   === 'string' ? req.query.status           : '';
  const monthF   = typeof req.query.month    === 'string' ? req.query.month            : ''; // YYYY-MM

  // ── KPIs globaux ──
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const monthEnd   = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
  const in7        = new Date(now.getTime() + 7 * 24 * 3600 * 1000);

  const [
    activeCount,
    pendingThisMonth,
    overdueCount,
    collectedTotal,
    urgentCount,
  ] = await Promise.all([
    prisma.subscription.count({ where: { paymentMode: 'installment', status: 'ACTIVE' } }),
    prisma.installmentSchedule.aggregate({
      _sum: { amount: true },
      where: { status: 'PENDING', dueDate: { gte: monthStart, lte: monthEnd } },
    }),
    prisma.installmentSchedule.count({ where: { status: 'OVERDUE' } }),
    prisma.installmentSchedule.aggregate({
      _sum: { amount: true },
      where: { status: 'PAID' },
    }),
    prisma.installmentSchedule.count({
      where: { status: 'PENDING', dueDate: { gte: now, lte: in7 } },
    }),
  ]);

  // ── Filtrage des échéances ──
  const whereSchedule: any = {};
  if (statusF)  whereSchedule.status  = statusF;
  if (monthF) {
    const [y, m] = monthF.split('-').map(Number);
    whereSchedule.dueDate = {
      gte: new Date(y, m - 1, 1),
      lte: new Date(y, m, 0, 23, 59, 59, 999),
    };
  }

  const schedules = await prisma.installmentSchedule.findMany({
    where: {
      ...whereSchedule,
      subscription: search ? {
        OR: [
          { subscriberName:  { contains: search, mode: 'insensitive' } },
          { contractNumber:  { contains: search, mode: 'insensitive' } },
          { subscriberPhone: { contains: search, mode: 'insensitive' } },
        ],
      } : undefined,
    },
    include: {
      subscription: {
        select: {
          id:              true,
          subscriberName:  true,
          subscriberPhone: true,
          contractNumber:  true,
          status:          true,
          paymentMode:     true,
          effectivePremium: true,
          upfrontPercent:  true,
          installmentCount: true,
          monthlyInstallment: true,
          installmentLastDate: true,
          installments:    {
            select: { id: true, monthNumber: true, dueDate: true, amount: true, status: true, paidAt: true },
            orderBy: { monthNumber: 'asc' },
          },
          product: { select: { name: true, accentColor: true, slug: true } },
          formula: { select: { name: true } },
        },
      },
    },
    orderBy: { dueDate: 'asc' },
  });

  sendSuccess(res, {
    stats: {
      activeSubscriptions: activeCount,
      pendingThisMonth:    Number(pendingThisMonth._sum.amount ?? 0),
      overdueCount,
      collectedTotal:      Number(collectedTotal._sum.amount ?? 0),
      urgentCount,
    },
    schedules,
  });
});

/** Marquer un versement comme payé */
export const markInstallmentPaid = asyncHandler(async (req: Request, res: Response) => {
  const id = String(req.params['id']);

  const scheduleWithSub = await prisma.installmentSchedule.findUnique({
    where:   { id },
    include: { subscription: { select: { id: true, installmentCount: true } } },
  });
  if (!scheduleWithSub) throw AppError.notFound('Échéance introuvable');
  if (scheduleWithSub.status === 'PAID') throw AppError.badRequest('Versement déjà marqué payé');

  const updated = await prisma.installmentSchedule.update({
    where: { id },
    data:  { status: 'PAID', paidAt: new Date() },
  });

  // Si toutes les échéances sont payées → noter sur la souscription
  const remaining = await prisma.installmentSchedule.count({
    where: { subscriptionId: scheduleWithSub.subscriptionId, status: { not: 'PAID' } },
  });
  if (remaining === 0) {
    await prisma.subscription.update({
      where: { id: scheduleWithSub.subscriptionId },
      data:  { premiumFrequency: 'completed' },
    });
  }

  sendSuccess(res, updated, 'Versement marqué comme payé');
});

/** Déclencher une relance manuelle (log + notif DB) */
export const triggerInstallmentReminder = asyncHandler(async (req: Request, res: Response) => {
  const id = String(req.params['id']);

  const scheduleWithSub = await prisma.installmentSchedule.findUnique({
    where:   { id },
    include: {
      subscription: {
        select: {
          subscriberName:  true,
          subscriberPhone: true,
          contractNumber:  true,
          client:          { select: { id: true } },
        },
      },
    },
  });
  if (!scheduleWithSub) throw AppError.notFound('Échéance introuvable');

  const sub    = (scheduleWithSub as typeof scheduleWithSub & {
    subscription: { subscriberName: string; subscriberPhone: string; contractNumber: string | null; client: { id: string } | null };
  }).subscription;
  const amount = new Intl.NumberFormat('fr-FR').format(scheduleWithSub.amount);
  const due    = scheduleWithSub.dueDate.toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' });

  // Journaliser la relance dans client_notifications si client lié
  if (sub.client?.id) {
    await prisma.clientNotification.create({
      data: {
        clientId: sub.client.id,
        channel:  'WHATSAPP',
        subject:  `Relance manuelle — ${sub.contractNumber}`,
        content:  `Relance versement de ${amount} FCFA prévue le ${due} pour le contrat ${sub.contractNumber}.`,
        status:   'sent',
        sentAt:   new Date(),
      },
    });
  }

  await prisma.installmentSchedule.update({
    where: { id },
    data:  { reminderSentAt: new Date() },
  });

  sendSuccess(res, { scheduledId: id }, 'Relance déclenchée avec succès');
});

// ─────────────────────────────────────────────
// PROFIL ADMIN CONNECTÉ
// ─────────────────────────────────────────────

/** GET /api/admin/profil — Profil de l'admin connecté */
export const getAdminProfile = asyncHandler(async (req: AuthRequest, res: Response) => {
  const admin = await prisma.adminUser.findUnique({
    where:  { id: req.user!.id },
    select: {
      id: true, email: true, fullName: true, role: true,
      isActive: true, lastLoginAt: true, createdAt: true,
    },
  });
  if (!admin) throw AppError.notFound('Profil introuvable');
  sendSuccess(res, admin);
});

/** PATCH /api/admin/profil — Mettre à jour le nom de l'admin */
export const updateAdminProfile = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { fullName } = req.body ?? {};
  if (!fullName || !String(fullName).trim()) throw AppError.badRequest('Le nom complet est requis');
  const updated = await prisma.adminUser.update({
    where:  { id: req.user!.id },
    data:   { fullName: String(fullName).trim() },
    select: { id: true, email: true, fullName: true, role: true, lastLoginAt: true },
  });
  sendSuccess(res, updated, 'Profil mis à jour');
});

/** POST /api/admin/profil/change-password — Changer le mot de passe */
export const changeAdminPassword = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { currentPassword, newPassword } = req.body ?? {};
  if (!currentPassword || !newPassword) throw AppError.badRequest('Les deux mots de passe sont requis');
  if (String(newPassword).length < 8)    throw AppError.badRequest('Le nouveau mot de passe doit comporter au moins 8 caractères');

  const admin = await prisma.adminUser.findUnique({ where: { id: req.user!.id } });
  if (!admin) throw AppError.notFound('Compte introuvable');

  const valid = await bcrypt.compare(String(currentPassword), admin.passwordHash);
  if (!valid) throw AppError.badRequest('Mot de passe actuel incorrect');

  const hash = await bcrypt.hash(String(newPassword), 12);
  await prisma.adminUser.update({ where: { id: req.user!.id }, data: { passwordHash: hash } });
  sendSuccess(res, null, 'Mot de passe modifié avec succès');
});
