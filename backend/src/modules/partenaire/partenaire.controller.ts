import { Response } from 'express';
import { prisma } from '../../config/database';
import { asyncHandler } from '../../shared/asyncHandler';
import { sendSuccess, sendPaginated, sendError } from '../../shared/response';
import { AppError } from '../../shared/errors';
import { parsePagination, AuthRequest } from '../../types';
import { generateContractPdf } from '../subscriptions/contract.pdf';

// Filtre commun à toutes les requêtes sur les souscriptions santé actives
const healthWhere = {
  product: { category: 'health' },
  status: 'ACTIVE' as const,
};

// Filtre pour les prospects : santé, non finalisés (pas ACTIVE/SUSPENDED/EXPIRED/CANCELLED)
const PROSPECT_STATUSES = ['DRAFT', 'PENDING_MEDICAL_REVIEW', 'PENDING_PAYMENT', 'NOT_ELIGIBLE'] as const;

const subInclude = {
  product: { select: { id: true, name: true, slug: true } },
  formula: { select: { id: true, name: true, coverageRate: true, householdPricing: true, guarantees: true } },
};

function generatePoliceNumber(count: number): string {
  const year = new Date().getFullYear();
  const seq = String(count + 1).padStart(5, '0');
  return `RELAX-${year}-${seq}`;
}

// ── Stats ─────────────────────────────────────────────────────────────────────

export const getStats = asyncHandler(async (_req: AuthRequest, res: Response) => {
  const now = new Date();
  const startOfDay   = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  const healthCategory = { product: { category: 'health' } };

  // IDs produits santé — nécessaires pour les sinistres (pas de FK directe)
  const healthProducts = await prisma.product.findMany({
    where: { category: 'health' },
    select: { id: true },
  });
  const healthProductIds = healthProducts.map(p => p.id);

  const contractIssuedFilter = { ...healthWhere, contractNumber: { not: null as string | null } };

  const [
    pending,
    pendingPartnerValidation,
    issuedTotal,
    issuedToday,
    issuedThisMonth,
    prospectsTotal,
    prospectsPendingPayment,
    prospectsThisMonth,
    sinistresTotal,
    sinistresThisMonth,
    clientsTotal,
  ] = await Promise.all([
    // Cotations : ACTIVE sans contrat émis
    prisma.subscription.count({ where: { ...healthWhere, contractNumber: null } }),
    // Contrats distributeur en attente de validation partenaire
    prisma.subscription.count({ where: { status: 'PENDING_PARTNER_VALIDATION', distributeurId: { not: null } } }),
    // Contrats émis
    prisma.subscription.count({ where: contractIssuedFilter }),
    prisma.subscription.count({ where: { ...contractIssuedFilter, updatedAt: { gte: startOfDay } } }),
    prisma.subscription.count({ where: { ...contractIssuedFilter, updatedAt: { gte: startOfMonth } } }),
    // Prospects
    prisma.subscription.count({ where: { ...healthCategory, status: { in: PROSPECT_STATUSES as any } } }),
    prisma.subscription.count({ where: { ...healthCategory, status: 'PENDING_PAYMENT' } }),
    prisma.subscription.count({
      where: { ...healthCategory, status: { in: PROSPECT_STATUSES as any }, createdAt: { gte: startOfMonth } },
    }),
    // Sinistres santé
    prisma.claim.count({ where: { productId: { in: healthProductIds } } }),
    prisma.claim.count({ where: { productId: { in: healthProductIds }, createdAt: { gte: startOfMonth } } }),
    // Clients avec au moins un contrat santé actif
    prisma.client.count({
      where: { subscriptions: { some: { ...healthWhere, contractNumber: { not: null } } } },
    }),
  ]);

  sendSuccess(res, {
    pending,
    pendingPartnerValidation,
    issuedTotal,
    issuedToday,
    issuedThisMonth,
    prospectsTotal,
    prospectsPendingPayment,
    prospectsThisMonth,
    sinistresTotal,
    sinistresThisMonth,
    clientsTotal,
  });
});

// ── Liste souscriptions santé ─────────────────────────────────────────────────

export const listSubscriptions = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { skip, take } = parsePagination(req.query);
  const mode = req.query.mode === 'issued' ? 'issued' : 'pending';
  const contractFilter =
    mode === 'pending' ? { contractNumber: null } : { NOT: { contractNumber: null } };

  const [data, total] = await Promise.all([
    prisma.subscription.findMany({
      where: { ...healthWhere, ...contractFilter },
      include: subInclude,
      orderBy: { createdAt: 'desc' },
      skip,
      take,
    }),
    prisma.subscription.count({ where: { ...healthWhere, ...contractFilter } }),
  ]);

  sendPaginated(res, data, { total, page: Math.floor(skip / take) + 1, limit: take, totalPages: Math.ceil(total / take) });
});

// ── Détail souscription ───────────────────────────────────────────────────────

export const getSubscription = asyncHandler(async (req: AuthRequest, res: Response) => {
  const id = req.params.id as string;
  const sub = await prisma.subscription.findFirst({
    where: { id, product: { category: 'health' } },
    include: {
      ...subInclude,
      client: { select: { id: true, fullName: true, phone: true, email: true } },
      installments: { orderBy: { monthNumber: 'asc' } },
    },
  });

  if (!sub) throw AppError.notFound('Souscription introuvable');
  sendSuccess(res, sub);
});

// ── Liste des prospects (personnes entrées dans le tunnel sans finaliser) ─────

export const listProspects = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { skip, take } = parsePagination(req.query);
  const search  = typeof req.query.search  === 'string' ? req.query.search.trim()  : '';
  const statusFilter = typeof req.query.status === 'string' ? req.query.status : '';

  // NB: on N'utilise PAS healthWhere ici car il contient status:'ACTIVE'
  // On compose manuellement le filtre produit santé + statuts prospects
  const where: any = {
    product: { category: 'health' },
    status: statusFilter && PROSPECT_STATUSES.includes(statusFilter as any)
      ? statusFilter
      : { in: PROSPECT_STATUSES },
  };

  if (search) {
    where.OR = [
      { subscriberName: { contains: search, mode: 'insensitive' } },
      { subscriberPhone: { contains: search } },
    ];
  }

  const [data, total] = await Promise.all([
    prisma.subscription.findMany({
      where,
      include: {
        ...subInclude,
        // Inclure les infos de paiement pour afficher la progression
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take,
    }),
    prisma.subscription.count({ where }),
  ]);

  sendPaginated(res, data, { total, page: Math.floor(skip / take) + 1, limit: take, totalPages: Math.ceil(total / take) });
});

// ── Émettre le contrat ────────────────────────────────────────────────────────

export const issueContract = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { startDate, endDate, policeNumber } = req.body;

  if (!startDate || !endDate) throw AppError.badRequest('Date de début et de fin requises');

  const id = req.params.id as string;
  const sub = await prisma.subscription.findFirst({
    where: { id, ...healthWhere },
  });

  if (!sub) throw AppError.notFound('Souscription introuvable');
  if (sub.contractNumber) throw AppError.badRequest('Un contrat a déjà été émis pour cette souscription');

  let contractNumber = policeNumber?.trim();
  if (!contractNumber) {
    const count = await prisma.subscription.count({
      where: { product: { category: 'health' }, NOT: { contractNumber: null } },
    });
    contractNumber = generatePoliceNumber(count);
  }

  const existing = await prisma.subscription.findFirst({ where: { contractNumber } });
  if (existing) throw AppError.badRequest('Ce numéro de police est déjà utilisé');

  const updated = await prisma.subscription.update({
    where: { id: sub.id },
    data: {
      contractNumber,
      startDate: new Date(startDate),
      endDate: new Date(endDate),
    },
    include: subInclude,
  });

  sendSuccess(res, updated, 'Contrat émis avec succès');
});

// ── Cotations (ACTIVE, contrat pas encore émis) ───────────────────────────────

export const listCotations = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { skip, take } = parsePagination(req.query);
  const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';

  const where: any = {
    product: { category: 'health' },
    status: 'ACTIVE',
    contractNumber: null,
  };
  if (search) {
    where.OR = [
      { subscriberName: { contains: search, mode: 'insensitive' } },
      { subscriberPhone: { contains: search } },
    ];
  }

  const [data, total] = await Promise.all([
    prisma.subscription.findMany({
      where,
      include: {
        ...subInclude,
        client: { select: { id: true, fullName: true, phone: true } },
      },
      orderBy: { updatedAt: 'desc' },
      skip,
      take,
    }),
    prisma.subscription.count({ where }),
  ]);

  sendPaginated(res, data, { total, page: Math.floor(skip / take) + 1, limit: take, totalPages: Math.ceil(total / take) });
});

// ── Contrats (ACTIVE, contrat émis — visible dans l'espace client) ────────────

export const listContrats = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { skip, take } = parsePagination(req.query);
  const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';

  const where: any = {
    product: { category: 'health' },
    status: 'ACTIVE',
    contractNumber: { not: null },
  };
  if (search) {
    where.OR = [
      { subscriberName:  { contains: search, mode: 'insensitive' } },
      { subscriberPhone: { contains: search } },
      { contractNumber:  { contains: search, mode: 'insensitive' } },
    ];
  }

  const [data, total] = await Promise.all([
    prisma.subscription.findMany({
      where,
      include: {
        ...subInclude,
        client: { select: { id: true, fullName: true, phone: true } },
      },
      orderBy: { updatedAt: 'desc' },
      skip,
      take,
    }),
    prisma.subscription.count({ where }),
  ]);

  sendPaginated(res, data, { total, page: Math.floor(skip / take) + 1, limit: take, totalPages: Math.ceil(total / take) });
});

// ── Sinistres santé (lecture seule pour le partenaire) ────────────────────────

export const listClaims = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { skip, take } = parsePagination(req.query);
  const search       = typeof req.query.search === 'string' ? req.query.search.trim() : '';
  const statusFilter = typeof req.query.status === 'string' ? req.query.status        : '';

  const healthProducts = await prisma.product.findMany({
    where: { category: 'health' },
    select: { id: true },
  });
  const healthProductIds = healthProducts.map(p => p.id);

  const where: any = { productId: { in: healthProductIds } };
  if (statusFilter) where.status = statusFilter;
  if (search) {
    where.OR = [
      { claimNumber:    { contains: search, mode: 'insensitive' } },
      { contractNumber: { contains: search, mode: 'insensitive' } },
      { nature:         { contains: search, mode: 'insensitive' } },
      { client: { fullName: { contains: search, mode: 'insensitive' } } },
    ];
  }

  const [data, total] = await Promise.all([
    prisma.claim.findMany({
      where,
      include: {
        client: { select: { id: true, fullName: true, phone: true, email: true } },
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take,
    }),
    prisma.claim.count({ where }),
  ]);

  sendPaginated(res, data, { total, page: Math.floor(skip / take) + 1, limit: take, totalPages: Math.ceil(total / take) });
});

export const getClaimDetail = asyncHandler(async (req: AuthRequest, res: Response) => {
  const id = req.params.id as string;

  const healthProducts = await prisma.product.findMany({
    where: { category: 'health' },
    select: { id: true },
  });
  const healthProductIds = healthProducts.map(p => p.id);

  const claim = await prisma.claim.findFirst({
    where: { id, productId: { in: healthProductIds } },
    include: {
      client: { select: { id: true, fullName: true, phone: true, email: true, cniNumber: true } },
      notes: {
        where: { isInternal: false }, // Seulement les notes visibles par les partenaires
        orderBy: { createdAt: 'asc' },
      },
    },
  });

  if (!claim) throw AppError.notFound('Sinistre introuvable');
  sendSuccess(res, claim);
});

// ── Clients santé (avec contrat actif, documents à jour) ─────────────────────

export const listClients = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { skip, take } = parsePagination(req.query);
  const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';

  const activeContractCondition = {
    product: { category: 'health' },
    status:  'ACTIVE' as const,
    contractNumber: { not: null as string | null },
  };

  const where: any = {
    subscriptions: { some: activeContractCondition },
  };
  if (search) {
    where.OR = [
      { fullName:  { contains: search, mode: 'insensitive' } },
      { phone:     { contains: search } },
      { cniNumber: { contains: search, mode: 'insensitive' } },
    ];
  }

  const [data, total] = await Promise.all([
    prisma.client.findMany({
      where,
      select: {
        id: true,
        fullName: true,
        phone: true,
        email: true,
        cniNumber: true,
        cniFileUrl: true,
        mustChangePassword: true,
        createdAt: true,
        subscriptions: {
          where: activeContractCondition,
          select: {
            id: true,
            contractNumber: true,
            startDate: true,
            endDate: true,
            coverageType: true,
            premiumPaid: true,
            product: { select: { id: true, name: true, slug: true } },
            formula:  { select: { id: true, name: true, coverageRate: true } },
          },
          orderBy: { createdAt: 'desc' },
        },
        claims: {
          select: { id: true, status: true, claimNumber: true },
          orderBy: { createdAt: 'desc' },
          take: 5,
        },
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take,
    }),
    prisma.client.count({ where }),
  ]);

  sendPaginated(res, data, { total, page: Math.floor(skip / take) + 1, limit: take, totalPages: Math.ceil(total / take) });
});

export const getClientDetail = asyncHandler(async (req: AuthRequest, res: Response) => {
  const id = req.params.id as string;

  const client = await prisma.client.findFirst({
    where: {
      id,
      subscriptions: {
        some: {
          product: { category: 'health' },
          status:  'ACTIVE',
          contractNumber: { not: null },
        },
      },
    },
    select: {
      id: true, fullName: true, phone: true, email: true,
      cniNumber: true, cniFileUrl: true, activityType: true,
      mustChangePassword: true, notifSms: true, notifWhatsapp: true, notifEmail: true,
      createdAt: true,
      subscriptions: {
        where: { product: { category: 'health' } },
        select: {
          id: true, status: true, contractNumber: true,
          startDate: true, endDate: true, coverageType: true,
          premiumPaid: true, healthInsuredPersons: true,
          product: { select: { id: true, name: true, slug: true } },
          formula:  { select: { id: true, name: true, coverageRate: true } },
          createdAt: true,
        },
        orderBy: { createdAt: 'desc' },
      },
      claims: {
        select: {
          id: true, claimNumber: true, status: true,
          nature: true, incidentDate: true, createdAt: true,
        },
        orderBy: { createdAt: 'desc' },
      },
    },
  });

  if (!client) throw AppError.notFound('Client introuvable');
  sendSuccess(res, client);
});

// ── Contrats distributeur en attente de validation ────────────────────────────

export const listDistributeurPending = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { skip, take } = parsePagination(req.query);
  const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';

  const where: any = {
    status:        'PENDING_PARTNER_VALIDATION',
    distributeurId: { not: null },
  };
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
        ...subInclude,
        distributeur: { select: { id: true, name: true, code: true } },
      },
      orderBy: { paidAt: 'desc' },
      skip,
      take,
    }),
    prisma.subscription.count({ where }),
  ]);

  sendPaginated(res, data, { total, page: Math.floor(skip / take) + 1, limit: take, totalPages: Math.ceil(total / take) });
});

export const validateDistributeurContract = asyncHandler(async (req: AuthRequest, res: Response) => {
  const id = req.params.id as string;

  const sub = await prisma.subscription.findFirst({
    where: { id, status: 'PENDING_PARTNER_VALIDATION', distributeurId: { not: null } },
    include: { product: { select: { category: true, name: true } }, formula: { select: { name: true } } },
  });
  if (!sub) throw AppError.notFound('Souscription introuvable ou déjà validée');

  // Générer le numéro de contrat si non fourni
  let contractNumber = (req.body.contractNumber as string | undefined)?.trim();
  if (!contractNumber) {
    const count = await prisma.subscription.count({ where: { NOT: { contractNumber: null } } });
    contractNumber = generatePoliceNumber(count);
  }

  const existingPol = await prisma.subscription.findFirst({ where: { contractNumber } });
  if (existingPol) throw AppError.badRequest('Ce numéro de police est déjà utilisé');

  // Pour les produits santé le contrat est émis ici (startDate/endDate fournis ou calculés)
  const isHealth = sub.product?.category === 'health';
  const startDate = req.body.startDate ? new Date(req.body.startDate) : sub.startDate ?? new Date();
  const endDate   = req.body.endDate   ? new Date(req.body.endDate)   : sub.endDate   ?? new Date(startDate.getFullYear() + 1, startDate.getMonth(), startDate.getDate());

  const updated = await prisma.subscription.update({
    where: { id },
    data: {
      status: 'ACTIVE',
      contractNumber,
      startDate,
      endDate,
    },
    include: subInclude,
  });

  // ── Notifier le distributeur ────────────────────────────────────────────
  if (sub.distributeurId) {
    try {
      await prisma.distributeurNotification.create({
        data: {
          distributeurId: sub.distributeurId,
          type:           'contract_validated',
          title:          'Contrat validé ✅',
          message:        `Le contrat de ${sub.subscriberName} (${sub.formula?.name}) a été validé. N° ${contractNumber}`,
          link:           `/distributeur/souscriptions`,
          data:           { subscriptionId: id, contractNumber },
        },
      });
    } catch { /* non-bloquant */ }
  }

  sendSuccess(res, updated, `Contrat ${isHealth ? 'validé' : 'activé'} avec succès — N° ${contractNumber}`);
});

export const rejectDistributeurContract = asyncHandler(async (req: AuthRequest, res: Response) => {
  const id     = req.params.id as string;
  const reason = typeof req.body.reason === 'string' ? req.body.reason.trim() : '';

  const sub = await prisma.subscription.findFirst({
    where:   { id, status: 'PENDING_PARTNER_VALIDATION', distributeurId: { not: null } },
    include: { formula: { select: { name: true } } },
  });
  if (!sub) throw AppError.notFound('Souscription introuvable ou déjà traitée');

  await prisma.subscription.update({
    where: { id },
    data: {
      status:             'CANCELLED',
      cancellationReason: reason || 'Rejeté par le partenaire gestionnaire',
      cancelledAt:        new Date(),
    },
  });

  // ── Notifier le distributeur ────────────────────────────────────────────
  if (sub.distributeurId) {
    try {
      await prisma.distributeurNotification.create({
        data: {
          distributeurId: sub.distributeurId,
          type:           'contract_rejected',
          title:          'Contrat rejeté ❌',
          message:        `Le contrat de ${sub.subscriberName} (${sub.formula?.name}) a été rejeté.${reason ? ` Motif : ${reason}` : ''}`,
          link:           `/distributeur/souscriptions`,
          data:           { subscriptionId: id, reason },
        },
      });
    } catch { /* non-bloquant */ }
  }

  sendSuccess(res, null, 'Contrat rejeté');
});

// ── GET /api/partenaire/subscriptions/:id/contract-pdf ────────────────────────
export const getPartenaireContractPdf = asyncHandler(async (_req: AuthRequest, res: Response) => {
  const id = _req.params.id as string;

  const sub = await prisma.subscription.findFirst({
    where:   { id, product: { category: 'health' } },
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

// ── Dashboard Charts ─────────────────────────────────────────────────────────

export const getDashboardCharts = asyncHandler(async (_req: AuthRequest, res: Response) => {
  // Toutes souscriptions santé (tous statuts) pour la tendance mensuelle
  const allSubs = await prisma.subscription.findMany({
    where: { product: { category: 'health' } },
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

  // Contrats actifs émis uniquement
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
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);

  // 2. Par mois (12 derniers mois)
  const now = new Date();
  const byMonth = Array.from({ length: 12 }, (_, i) => {
    const start = new Date(now.getFullYear(), now.getMonth() - (11 - i), 1);
    const end   = new Date(now.getFullYear(), now.getMonth() - (11 - i) + 1, 1);
    const label = start.toLocaleString('fr-FR', { month: 'short' });
    const count = allSubs.filter(s => {
      const d = new Date(s.createdAt);
      return d >= start && d < end;
    }).length;
    return { label, count };
  });

  // 3. Répartition par couverture (contrats actifs)
  const byCoverage = {
    individuelle: contrats.filter(s => s.coverageType === 'individuelle').length,
    duo:          contrats.filter(s => s.coverageType === 'duo').length,
    famille:      contrats.filter(s => s.coverageType === 'famille').length,
  };

  // 4. Par tranche d'âge (contrats actifs)
  const getGroup = (bd: Date | string | null): string | null => {
    if (!bd) return null;
    const age = Math.floor((Date.now() - new Date(bd).getTime()) / (365.25 * 24 * 3600 * 1000));
    if (age <  20) return '< 20';
    if (age <  30) return '20-29';
    if (age <  40) return '30-39';
    if (age <  50) return '40-49';
    if (age <= 60) return '50-60';
    return '> 60';
  };

  const AGE_LABELS = ['> 60', '50-60', '40-49', '30-39', '20-29', '< 20'];
  const byAgeGroup = AGE_LABELS.map(label => {
    const subs = contrats.filter(s => getGroup(s.insuredBirthDate) === label);
    return {
      label,
      individuelle: subs.filter(s => s.coverageType === 'individuelle').length,
      groupe:       subs.filter(s => s.coverageType !== 'individuelle').length,
    };
  });

  const totalPremium = Math.round(contrats.reduce((sum, s) => sum + Number(s.premiumPaid ?? 0), 0));

  sendSuccess(res, { byFormula, byMonth, byCoverage, byAgeGroup, totalPremium });
});

// ── Profil partenaire ─────────────────────────────────────────────────────────

export const getProfile = asyncHandler(async (req: AuthRequest, res: Response) => {
  const partner = await prisma.healthPartner.findUnique({
    where:  { id: req.user!.id },
    select: {
      id: true, companyName: true, contactName: true,
      email: true, phone: true, address: true,
      isActive: true, lastLoginAt: true, createdAt: true,
    },
  });
  if (!partner) throw AppError.notFound('Profil introuvable');
  sendSuccess(res, partner);
});

export const updateProfile = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { contactName, phone, address } = req.body ?? {};
  const updated = await prisma.healthPartner.update({
    where: { id: req.user!.id },
    data:  {
      ...(contactName !== undefined && { contactName: String(contactName).trim() }),
      ...(phone       !== undefined && { phone:       String(phone).trim()       }),
      ...(address     !== undefined && { address:     String(address).trim()     }),
    },
    select: { id: true, companyName: true, contactName: true, email: true, phone: true, address: true },
  });
  sendSuccess(res, updated, 'Profil mis à jour');
});

export const changePassword = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { currentPassword, newPassword } = req.body ?? {};
  if (!currentPassword || !newPassword) throw AppError.badRequest('Les deux mots de passe sont requis');
  if (String(newPassword).length < 8)    throw AppError.badRequest('Le nouveau mot de passe doit comporter au moins 8 caractères');

  const partner = await prisma.healthPartner.findUnique({ where: { id: req.user!.id } });
  if (!partner) throw AppError.notFound('Compte introuvable');

  const bcrypt = await import('bcryptjs');
  const valid  = await bcrypt.compare(String(currentPassword), partner.passwordHash);
  if (!valid) throw AppError.badRequest('Mot de passe actuel incorrect');

  const hash = await bcrypt.hash(String(newPassword), 12);
  await prisma.healthPartner.update({ where: { id: req.user!.id }, data: { passwordHash: hash } });
  sendSuccess(res, null, 'Mot de passe modifié avec succès');
});

