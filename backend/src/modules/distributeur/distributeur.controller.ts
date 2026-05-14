import { Response } from 'express';
import { prisma } from '../../config/database';
import { asyncHandler } from '../../shared/asyncHandler';
import { sendSuccess, sendPaginated } from '../../shared/response';
import { AppError } from '../../shared/errors';
import { AuthRequest } from '../../types';
import bcrypt from 'bcryptjs';

// ── Stats ─────────────────────────────────────────────────────────────────────

export const getStats = asyncHandler(async (req: AuthRequest, res: Response) => {
  const distId = req.user!.id;
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  const activeWhere = { distributeurId: distId, status: 'ACTIVE' as const };

  const [
    contratsTotal,
    contratsMonth,
    clientsTotal,
    commissionAgg,
    commissionMonthAgg,
    partner,
  ] = await Promise.all([
    prisma.subscription.count({ where: activeWhere }),
    prisma.subscription.count({ where: { ...activeWhere, createdAt: { gte: startOfMonth } } }),
    prisma.client.count({ where: { subscriptions: { some: activeWhere } } }),
    // Somme totale des commissions gagnées
    prisma.subscription.aggregate({
      where: { distributeurId: distId, commissionAmount: { not: null } },
      _sum:  { commissionAmount: true },
    }),
    // Commissions du mois en cours
    prisma.subscription.aggregate({
      where: { distributeurId: distId, commissionAmount: { not: null }, paidAt: { gte: startOfMonth } },
      _sum:  { commissionAmount: true },
    }),
    // Taux de commission du partenaire
    prisma.partner.findUnique({
      where:  { id: distId },
      select: { commission: true },
    }),
  ]);

  const commissionTotal = Number(commissionAgg._sum.commissionAmount ?? 0);
  const commissionMonth = Number(commissionMonthAgg._sum.commissionAmount ?? 0);
  const commissionRate  = Number(partner?.commission ?? 0);

  sendSuccess(res, {
    contratsTotal,
    contratsMonth,
    clientsTotal,
    commissionTotal,
    commissionMonth,
    commissionRate,
  });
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

  // ── Pré-calculer premiumPaid depuis la grille tarifaire ──────────────────
  // activityClass doit être fourni par le formulaire distributeur ('1'|'2'|'3'|'4').
  // Sans lui, premiumPaid reste null et sera calculé à l'activation.
  const { activityClass } = req.body as { activityClass?: string };
  let premiumPaid: import('@prisma/client/runtime/library').Decimal | null = null;
  if (activityClass && ['1', '2', '3', '4'].includes(activityClass)) {
    try {
      const pricingGrid = formula.pricingGrid as Record<string, number>;
      const rawPrice    = pricingGrid[activityClass] ?? 0;
      if (rawPrice > 0) {
        const { Decimal: D } = await import('@prisma/client/runtime/library');
        const now       = new Date();
        // Tarif proratisé 2026 (identique à getTariffRate dans subscriptions.controller)
        let tariffRate  = 100;
        if (now.getFullYear() === 2026) {
          const m = now.getMonth() + 1;
          if      (m <= 3)  tariffRate = 25;
          else if (m <= 6)  tariffRate = 50;
          else if (m <= 9)  tariffRate = 75;
          else              tariffRate = 100;
        }
        premiumPaid = new D(Math.round(rawPrice * tariffRate / 100));
      }
    } catch { /* Non bloquant */ }
  }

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
      activityClass:       activityClass as any ?? null,
      healthInsuredPersons: healthInsuredPersons ?? null,
      ...(premiumPaid ? { premiumPaid } : {}),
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
        paymentMode: true,
        premiumPaid: true,
        effectivePremium: true,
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
        paymentMode: true,
        premiumPaid: true,
        effectivePremium: true,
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
      paymentMode:      true,
      premiumPaid:      true,
      effectivePremium: true,
      commissionAmount: true,
      insuredBirthDate: true,
      createdAt:        true,
      paidAt:           true,
      status:           true,
      contractNumber:   true,
      formula: { select: { name: true } },
    },
  });

  const contrats = allSubs.filter(s => s.status === 'ACTIVE' && s.contractNumber !== null);

  // Prime nette = effectivePremium (mode échelonné) ou premiumPaid (comptant)
  const netPremium = (s: typeof contrats[0]) =>
    Number(s.effectivePremium ?? s.premiumPaid ?? 0);

  // 1. Par formule — total calculé sur la prime nette
  const fMap = new Map<string, { count: number; total: number }>();
  for (const s of contrats) {
    const name = s.formula?.name ?? 'Autre';
    const prev = fMap.get(name) ?? { count: 0, total: 0 };
    fMap.set(name, { count: prev.count + 1, total: prev.total + netPremium(s) });
  }
  const byFormula = Array.from(fMap.entries())
    .map(([name, d]) => ({ name, count: d.count, total: Math.round(d.total) }))
    .sort((a, b) => b.count - a.count).slice(0, 10);

  // 2. Par mois (12 derniers mois — toutes souscriptions du distributeur)
  const allDistSubs = await prisma.subscription.findMany({
    where: { distributeurId: distId },
    select: { createdAt: true, paidAt: true, commissionAmount: true },
  });
  const now = new Date();
  const byMonth = Array.from({ length: 12 }, (_, i) => {
    const start = new Date(now.getFullYear(), now.getMonth() - (11 - i), 1);
    const end   = new Date(now.getFullYear(), now.getMonth() - (11 - i) + 1, 1);
    const label = start.toLocaleString('fr-FR', { month: 'short' });
    const count = allDistSubs.filter(s => { const d = new Date(s.createdAt); return d >= start && d < end; }).length;
    const commission = Math.round(
      allDistSubs
        .filter(s => s.paidAt && new Date(s.paidAt) >= start && new Date(s.paidAt) < end)
        .reduce((sum, s) => sum + Number(s.commissionAmount ?? 0), 0)
    );
    return { label, count, commission };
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

  // Totaux sur prime nette (effectivePremium ?? premiumPaid)
  const totalPremium    = Math.round(contrats.reduce((sum, s) => sum + netPremium(s), 0));
  const totalCommission = Math.round(contrats.reduce((sum, s) => sum + Number(s.commissionAmount ?? 0), 0));

  sendSuccess(res, { byFormula, byMonth, byCoverage, byAgeGroup, totalPremium, totalCommission });
});

// ── Profil distributeur ───────────────────────────────────────────────────────

export const getProfile = asyncHandler(async (req: AuthRequest, res: Response) => {
  const distId = req.user!.id;

  const partner = await prisma.partner.findUnique({
    where: { id: distId },
    select: {
      id: true,
      name: true,
      code: true,
      contactName: true,
      email: true,
      phone: true,
      city: true,
      address: true,
      type: true,
      status: true,
      isActive: true,
      lastLoginAt: true,
      createdAt: true,
    },
  });

  if (!partner) throw AppError.notFound('Distributeur introuvable');

  sendSuccess(res, partner);
});

export const updateProfile = asyncHandler(async (req: AuthRequest, res: Response) => {
  const distId = req.user!.id;
  const { contactName, phone, city, address } = req.body;

  const updated = await prisma.partner.update({
    where: { id: distId },
    data: {
      ...(contactName !== undefined && { contactName }),
      ...(phone       !== undefined && { phone }),
      ...(city        !== undefined && { city }),
      ...(address     !== undefined && { address }),
    },
    select: {
      id: true, name: true, code: true, contactName: true,
      email: true, phone: true, city: true, address: true,
      type: true, status: true, isActive: true, lastLoginAt: true, createdAt: true,
    },
  });

  sendSuccess(res, updated, 'Profil mis à jour');
});

export const changePassword = asyncHandler(async (req: AuthRequest, res: Response) => {
  const distId = req.user!.id;
  const { currentPassword, newPassword } = req.body;

  if (!currentPassword || !newPassword) {
    throw AppError.badRequest('Mot de passe actuel et nouveau mot de passe requis');
  }

  const partner = await prisma.partner.findUnique({
    where: { id: distId },
    select: { passwordHash: true },
  });

  if (!partner) throw AppError.notFound('Distributeur introuvable');

  if (!partner.passwordHash) {
    throw AppError.badRequest('Aucun mot de passe défini. Contactez l\'administrateur.');
  }

  const isValid = await bcrypt.compare(currentPassword, partner.passwordHash);
  if (!isValid) throw AppError.badRequest('Mot de passe actuel incorrect');

  const hash = await bcrypt.hash(newPassword, 12);
  await prisma.partner.update({
    where: { id: distId },
    data: { passwordHash: hash },
  });

  sendSuccess(res, null, 'Mot de passe modifié avec succès');
});
