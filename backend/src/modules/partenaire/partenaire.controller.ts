import { Response } from 'express';
import { prisma } from '../../config/database';
import { asyncHandler } from '../../shared/asyncHandler';
import { sendSuccess } from '../../shared/response';
import { AppError } from '../../shared/errors';
import { parsePagination, AuthRequest } from '../../types';

const healthWhere = {
  product: { category: 'health' },
  status: 'ACTIVE' as const,
};

const subInclude = {
  product: { select: { id: true, name: true, slug: true } },
  formula: { select: { id: true, name: true, coverageRate: true, householdPricing: true } },
};

function generatePoliceNumber(count: number): string {
  const year = new Date().getFullYear();
  const seq = String(count + 1).padStart(5, '0');
  return `RELAX-${year}-${seq}`;
}

// ── Stats ─────────────────────────────────────────────────────────────────────

export const getStats = asyncHandler(async (_req: AuthRequest, res: Response) => {
  const now = new Date();
  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  const [pending, issuedTotal, issuedToday, issuedThisMonth] = await Promise.all([
    prisma.subscription.count({ where: { ...healthWhere, contractNumber: null } }),
    prisma.subscription.count({ where: { ...healthWhere, NOT: { contractNumber: null } } }),
    prisma.subscription.count({
      where: { ...healthWhere, NOT: { contractNumber: null }, updatedAt: { gte: startOfDay } },
    }),
    prisma.subscription.count({
      where: { ...healthWhere, NOT: { contractNumber: null }, updatedAt: { gte: startOfMonth } },
    }),
  ]);

  sendSuccess(res, { pending, issuedTotal, issuedToday, issuedThisMonth });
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

  sendSuccess(res, data, undefined, {
    total,
    page: Math.floor(skip / take) + 1,
    limit: take,
    totalPages: Math.ceil(total / take),
  } as any);
});

// ── Détail souscription ───────────────────────────────────────────────────────

export const getSubscription = asyncHandler(async (req: AuthRequest, res: Response) => {
  const id = req.params.id as string;
  const sub = await prisma.subscription.findFirst({
    where: { id, ...healthWhere },
    include: {
      ...subInclude,
      client: { select: { fullName: true, phone: true, email: true } },
    },
  });

  if (!sub) throw AppError.notFound('Souscription introuvable');
  sendSuccess(res, sub);
});

// ── Liste des prospects (souscriptions incomplètes) ─────────────────────────────

export const listProspects = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { skip, take } = parsePagination(req.query);
  const searchTerm = req.query.search?.toString().toLowerCase() || '';

  // Prospects = souscriptions sans contrat émis ET sans paiement finalisé
  // ou celles en DRAFT/PENDING_PAYMENT/NOT_ELIGIBLE
  const where: any = {
    ...healthWhere,
    contractNumber: null,
    OR: [
      { status: 'DRAFT' },
      { status: 'PENDING_PAYMENT' },
      { status: 'NOT_ELIGIBLE' },
    ],
  };

  // Filtrage par recherche (nom ou téléphone du souscripteur)
  if (searchTerm) {
    where.AND = {
      OR: [
        { subscriberName: { contains: searchTerm, mode: 'insensitive' } },
        { subscriberPhone: { contains: searchTerm } },
      ],
    };
  }

  const [data, total] = await Promise.all([
    prisma.subscription.findMany({
      where,
      include: subInclude,
      orderBy: { createdAt: 'desc' },
      skip,
      take,
    }),
    prisma.subscription.count({ where }),
  ]);

  sendSuccess(res, data, undefined, {
    total,
    page: Math.floor(skip / take) + 1,
    limit: take,
    totalPages: Math.ceil(total / take),
  } as any);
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
