import { Response } from 'express';
import { prisma } from '../../config/database';
import { asyncHandler } from '../../shared/asyncHandler';
import { sendSuccess } from '../../shared/response';
import { AppError } from '../../shared/errors';
import { parsePagination } from '../../types';
import { AuthRequest } from '../../types';

// ── Helpers ───────────────────────────────────────────────────────────────────

/** Filtre de base : produits santé uniquement (relax-sante) */
const healthProductWhere = {
  product: { category: 'health' },
};

const subInclude = {
  product: { select: { id: true, name: true, slug: true, accentColor: true } },
  formula: { select: { id: true, name: true, coverageRate: true, householdPricing: true, guarantees: true } },
  client:  { select: { id: true, fullName: true, phone: true, email: true } },
};

const subDetailInclude = {
  ...subInclude,
  installments: {
    orderBy: { monthNumber: 'asc' as const },
    select: {
      id: true, monthNumber: true, dueDate: true, amount: true,
      status: true, paidAt: true, paidAmount: true,
    },
  },
};

function generatePoliceNumber(count: number): string {
  const year = new Date().getFullYear();
  const seq  = String(count + 1).padStart(5, '0');
  return `RELAX-${year}-${seq}`;
}

// ── Stats ─────────────────────────────────────────────────────────────────────

export const getStats = asyncHandler(async (_req: AuthRequest, res: Response) => {
  const now          = new Date();
  const startOfDay   = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  const [pending, issuedTotal, issuedToday, issuedThisMonth, suspended, cancelled] = await Promise.all([
    // Pending : ACTIVE mais pas encore de contractNumber (en attente de validation gestionnaire)
    prisma.subscription.count({
      where: { ...healthProductWhere, status: 'ACTIVE', contractNumber: null },
    }),
    // Issued : ACTIVE avec contractNumber (validés par le gestionnaire)
    prisma.subscription.count({
      where: { ...healthProductWhere, status: 'ACTIVE', NOT: { contractNumber: null } },
    }),
    prisma.subscription.count({
      where: {
        ...healthProductWhere, status: 'ACTIVE',
        NOT: { contractNumber: null },
        updatedAt: { gte: startOfDay },
      },
    }),
    prisma.subscription.count({
      where: {
        ...healthProductWhere, status: 'ACTIVE',
        NOT: { contractNumber: null },
        updatedAt: { gte: startOfMonth },
      },
    }),
    prisma.subscription.count({
      where: { ...healthProductWhere, status: 'SUSPENDED' },
    }),
    prisma.subscription.count({
      where: { ...healthProductWhere, status: 'CANCELLED' },
    }),
  ]);

  sendSuccess(res, { pending, issuedTotal, issuedToday, issuedThisMonth, suspended, cancelled });
});

// ── Liste souscriptions santé ─────────────────────────────────────────────────

type ListMode = 'pending' | 'issued' | 'suspended' | 'cancelled';

export const listSubscriptions = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { skip, take } = parsePagination(req.query);
  const requested      = String(req.query.mode ?? 'pending');
  const mode: ListMode = (['pending', 'issued', 'suspended', 'cancelled'].includes(requested)
    ? requested
    : 'pending') as ListMode;

  const modeFilter =
    mode === 'pending'
      ? { status: 'ACTIVE' as const, contractNumber: null }
    : mode === 'issued'
      ? { status: 'ACTIVE' as const, NOT: { contractNumber: null } }
    : mode === 'suspended'
      ? { status: 'SUSPENDED' as const }
      : { status: 'CANCELLED' as const };

  const where = { ...healthProductWhere, ...modeFilter };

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

// ── Détail souscription ───────────────────────────────────────────────────────

export const getSubscription = asyncHandler(async (req: AuthRequest, res: Response) => {
  const id  = req.params.id as string;
  const sub = await prisma.subscription.findFirst({
    where:   { id, ...healthProductWhere },
    include: subDetailInclude,
  });

  if (!sub) throw AppError.notFound('Souscription introuvable');

  sendSuccess(res, sub);
});

// ── Émettre le contrat (attribution n° police + validation) ──────────────────

export const issueContract = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { startDate, endDate, policeNumber } = req.body ?? {};

  const id  = req.params.id as string;
  const sub = await prisma.subscription.findFirst({
    where: { id, ...healthProductWhere },
  });

  if (!sub) throw AppError.notFound('Souscription introuvable');
  if (sub.status !== 'ACTIVE') {
    throw AppError.badRequest('Seules les souscriptions actives peuvent être validées');
  }
  if (sub.contractNumber) {
    throw AppError.badRequest('Un contrat a déjà été émis pour cette souscription');
  }

  // Générer ou utiliser le numéro de police fourni
  let contractNumber: string = String(policeNumber ?? '').trim();
  if (!contractNumber) {
    const count = await prisma.subscription.count({
      where: { product: { category: 'health' }, NOT: { contractNumber: null } },
    });
    contractNumber = generatePoliceNumber(count);
  }

  // Vérifier unicité
  const existing = await prisma.subscription.findFirst({ where: { contractNumber } });
  if (existing) throw AppError.badRequest('Ce numéro de police est déjà utilisé');

  // Dates : si non fournies, on garde celles du paiement (par défaut +1 an)
  const newStart = startDate ? new Date(startDate) : (sub.startDate ?? new Date());
  const newEnd   = endDate   ? new Date(endDate)   : (sub.endDate   ?? new Date(newStart.getFullYear() + 1, newStart.getMonth(), newStart.getDate()));

  const updated = await prisma.subscription.update({
    where: { id: sub.id },
    data:  {
      contractNumber,
      startDate: newStart,
      endDate:   newEnd,
    },
    include: subDetailInclude,
  });

  sendSuccess(res, updated, 'Contrat émis avec succès');
});

// ── Suspendre la carte (retard de paiement) ───────────────────────────────────

export const suspendCard = asyncHandler(async (req: AuthRequest, res: Response) => {
  const id     = req.params.id as string;
  const reason = String(req.body?.reason ?? '').trim() || 'Retard de paiement';

  const sub = await prisma.subscription.findFirst({
    where: { id, ...healthProductWhere },
  });

  if (!sub) throw AppError.notFound('Souscription introuvable');
  if (sub.status === 'CANCELLED') throw AppError.badRequest('Contrat déjà résilié');
  if (sub.status === 'SUSPENDED') throw AppError.badRequest('Carte déjà suspendue');
  if (!sub.contractNumber)        throw AppError.badRequest('Le contrat doit d\'abord être émis');

  const updated = await prisma.subscription.update({
    where: { id: sub.id },
    data:  {
      status: 'SUSPENDED',
      suspensionReason: reason,
      suspendedAt:      new Date(),
    },
    include: subInclude,
  });

  sendSuccess(res, updated, 'Carte suspendue avec succès');
});

// ── Réactiver la carte ────────────────────────────────────────────────────────

export const reactivateCard = asyncHandler(async (req: AuthRequest, res: Response) => {
  const id  = req.params.id as string;
  const sub = await prisma.subscription.findFirst({
    where: { id, ...healthProductWhere },
  });

  if (!sub) throw AppError.notFound('Souscription introuvable');
  if (sub.status !== 'SUSPENDED') {
    throw AppError.badRequest('Seules les cartes suspendues peuvent être réactivées');
  }

  const updated = await prisma.subscription.update({
    where: { id: sub.id },
    data:  {
      status: 'ACTIVE',
      suspensionReason: null,
      suspendedAt:      null,
    },
    include: subInclude,
  });

  sendSuccess(res, updated, 'Carte réactivée avec succès');
});

// ── Résilier le contrat ───────────────────────────────────────────────────────

export const terminateContract = asyncHandler(async (req: AuthRequest, res: Response) => {
  const id     = req.params.id as string;
  const reason = String(req.body?.reason ?? '').trim() || 'Résiliation par le gestionnaire';

  const sub = await prisma.subscription.findFirst({
    where: { id, ...healthProductWhere },
  });

  if (!sub) throw AppError.notFound('Souscription introuvable');
  if (sub.status === 'CANCELLED') throw AppError.badRequest('Contrat déjà résilié');

  const updated = await prisma.subscription.update({
    where: { id: sub.id },
    data:  {
      status:              'CANCELLED',
      cancellationReason:  reason,
      cancelledAt:         new Date(),
    },
    include: subInclude,
  });

  sendSuccess(res, updated, 'Contrat résilié avec succès');
});
