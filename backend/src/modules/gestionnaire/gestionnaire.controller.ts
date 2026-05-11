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

  const [
    pending, issuedTotal, issuedToday, issuedThisMonth,
    suspended, cancelled, pendingMedical,
    claimsTotal, claimsDeclared, claimsValidated,
  ] = await Promise.all([
    prisma.subscription.count({ where: { ...healthProductWhere, status: 'ACTIVE', contractNumber: null } }),
    prisma.subscription.count({ where: { ...healthProductWhere, status: 'ACTIVE', NOT: { contractNumber: null } } }),
    prisma.subscription.count({
      where: { ...healthProductWhere, status: 'ACTIVE', NOT: { contractNumber: null }, updatedAt: { gte: startOfDay } },
    }),
    prisma.subscription.count({
      where: { ...healthProductWhere, status: 'ACTIVE', NOT: { contractNumber: null }, updatedAt: { gte: startOfMonth } },
    }),
    prisma.subscription.count({ where: { ...healthProductWhere, status: 'SUSPENDED' } }),
    prisma.subscription.count({ where: { ...healthProductWhere, status: 'CANCELLED' } }),
    prisma.subscription.count({ where: { ...healthProductWhere, status: 'PENDING_MEDICAL_REVIEW' } }),
    // Sinistres liés aux produits santé
    prisma.claim.count({ where: { product: { category: 'health' } } }),
    prisma.claim.count({ where: { product: { category: 'health' }, status: 'DECLARED' } }),
    prisma.claim.count({ where: { product: { category: 'health' }, status: 'VALIDATED' } }),
  ]);

  sendSuccess(res, {
    pending, issuedTotal, issuedToday, issuedThisMonth,
    suspended, cancelled, pendingMedical,
    claimsTotal, claimsDeclared, claimsValidated,
  });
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

// ── Révision médicale ─────────────────────────────────────────────────────────

export const medicalReview = asyncHandler(async (req: AuthRequest, res: Response) => {
  const id      = req.params.id as string;
  const { decision, note } = req.body ?? {};

  if (!['approve', 'reject'].includes(decision)) {
    throw AppError.badRequest('Décision invalide. Valeurs attendues : approve | reject');
  }

  const sub = await prisma.subscription.findFirst({
    where: { id, ...healthProductWhere },
  });

  if (!sub) throw AppError.notFound('Souscription introuvable');
  if (sub.status !== 'PENDING_MEDICAL_REVIEW') {
    throw AppError.badRequest('Cette souscription n\'est pas en attente de révision médicale');
  }

  const updated = await prisma.subscription.update({
    where: { id },
    data: {
      status:            decision === 'approve' ? 'ACTIVE' : 'NOT_ELIGIBLE',
      medicalReviewNote: String(note ?? '').trim() || null,
      medicalReviewedAt: new Date(),
      medicalReviewedBy: req.user!.id,
    },
    include: subDetailInclude,
  });

  const label = decision === 'approve' ? 'approuvée' : 'rejetée';
  sendSuccess(res, updated, `Révision médicale ${label} avec succès`);
});

// ── Sinistres ─────────────────────────────────────────────────────────────────

const claimInclude = {
  client: { select: { id: true, fullName: true, phone: true, email: true } },
  notes:  { orderBy: { createdAt: 'asc' as const } },
};

export const listClaims = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { skip, take } = parsePagination(req.query);
  const status  = req.query.status as string | undefined;
  const search  = String(req.query.search ?? '').trim();

  const where: any = { product: { category: 'health' } };
  if (status) where.status = status;
  if (search) {
    where.OR = [
      { claimNumber:    { contains: search, mode: 'insensitive' } },
      { contractNumber: { contains: search, mode: 'insensitive' } },
      { client: { fullName: { contains: search, mode: 'insensitive' } } },
    ];
  }

  const [data, total] = await Promise.all([
    prisma.claim.findMany({ where, include: claimInclude, orderBy: { createdAt: 'desc' }, skip, take }),
    prisma.claim.count({ where }),
  ]);

  sendSuccess(res, data, undefined, {
    total,
    page:       Math.floor(skip / take) + 1,
    limit:      take,
    totalPages: Math.ceil(total / take),
  } as any);
});

export const getClaim = asyncHandler(async (req: AuthRequest, res: Response) => {
  const claim = await prisma.claim.findFirst({
    where:   { id: req.params.id, product: { category: 'health' } },
    include: claimInclude,
  });
  if (!claim) throw AppError.notFound('Sinistre introuvable');
  sendSuccess(res, claim);
});

export const updateClaimStatus = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { status } = req.body ?? {};
  const allowed = ['DECLARED','UNDER_REVIEW','MISSING_DOCUMENTS','VALIDATED','REJECTED','COMPENSATED'];
  if (!allowed.includes(status)) throw AppError.badRequest('Statut invalide');

  const claim = await prisma.claim.findFirst({
    where: { id: req.params.id, product: { category: 'health' } },
  });
  if (!claim) throw AppError.notFound('Sinistre introuvable');

  const updated = await prisma.claim.update({
    where:   { id: claim.id },
    data:    { status },
    include: claimInclude,
  });
  sendSuccess(res, updated, 'Statut mis à jour');
});

export const addClaimNote = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { content, isInternal = true } = req.body ?? {};
  if (!String(content ?? '').trim()) throw AppError.badRequest('Le contenu de la note est requis');

  const claim = await prisma.claim.findFirst({
    where: { id: req.params.id, product: { category: 'health' } },
  });
  if (!claim) throw AppError.notFound('Sinistre introuvable');

  const note = await prisma.claimNote.create({
    data: {
      claimId:    claim.id,
      authorId:   req.user!.id,
      authorRole: 'gestionnaire',
      content:    String(content).trim(),
      isInternal: Boolean(isInternal),
    },
  });
  sendSuccess(res, note, 'Note ajoutée');
});

// ── Export CSV (données brutes → le client génère le CSV) ────────────────────

export const exportSubscriptions = asyncHandler(async (req: AuthRequest, res: Response) => {
  const modeParam = String(req.query.mode ?? 'issued');
  const modeFilter =
    modeParam === 'pending'   ? { status: 'ACTIVE' as const, contractNumber: null }
    : modeParam === 'issued'  ? { status: 'ACTIVE' as const, NOT: { contractNumber: null } }
    : modeParam === 'suspended' ? { status: 'SUSPENDED' as const }
    : { status: 'CANCELLED' as const };

  const rows = await prisma.subscription.findMany({
    where:   { ...healthProductWhere, ...modeFilter },
    include: {
      formula: { select: { name: true } },
      client:  { select: { fullName: true, email: true, phone: true } },
    },
    orderBy: { createdAt: 'desc' },
    take:    5000,
  });

  sendSuccess(res, rows, 'Export prêt');
});

// ── Profil gestionnaire ───────────────────────────────────────────────────────

export const getProfile = asyncHandler(async (req: AuthRequest, res: Response) => {
  const admin = await prisma.adminUser.findUnique({
    where:  { id: req.user!.id },
    select: { id: true, fullName: true, email: true, role: true, createdAt: true, lastLoginAt: true },
  });
  if (!admin) throw AppError.notFound('Profil introuvable');
  sendSuccess(res, admin);
});

export const updateProfile = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { fullName } = req.body ?? {};
  if (!String(fullName ?? '').trim()) throw AppError.badRequest('Le nom complet est requis');

  const updated = await prisma.adminUser.update({
    where:  { id: req.user!.id },
    data:   { fullName: String(fullName).trim() },
    select: { id: true, fullName: true, email: true, role: true },
  });
  sendSuccess(res, updated, 'Profil mis à jour');
});

export const changePassword = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { currentPassword, newPassword } = req.body ?? {};
  if (!currentPassword || !newPassword) {
    throw AppError.badRequest('Les deux mots de passe sont requis');
  }
  if (String(newPassword).length < 8) {
    throw AppError.badRequest('Le nouveau mot de passe doit comporter au moins 8 caractères');
  }

  const admin = await prisma.adminUser.findUnique({ where: { id: req.user!.id } });
  if (!admin) throw AppError.notFound('Compte introuvable');

  const bcrypt = await import('bcryptjs');
  const valid  = await bcrypt.compare(String(currentPassword), admin.passwordHash);
  if (!valid) throw AppError.badRequest('Mot de passe actuel incorrect');

  const hash = await bcrypt.hash(String(newPassword), 12);
  await prisma.adminUser.update({ where: { id: req.user!.id }, data: { passwordHash: hash } });
  sendSuccess(res, null, 'Mot de passe modifié avec succès');
});
