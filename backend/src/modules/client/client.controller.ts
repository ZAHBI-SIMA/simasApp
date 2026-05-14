import { Response } from 'express';
import bcrypt from 'bcryptjs';
import { prisma } from '../../config/database';
import { asyncHandler } from '../../shared/asyncHandler';
import { sendSuccess, sendPaginated, sendError } from '../../shared/response';
import { AuthRequest } from '../../types';
import { createCheckoutSession, WaveServiceError } from '../subscriptions/wave.service';
import { ENV } from '../../config/env';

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
  const page   = Math.max(1, parseInt(String(req.query.page  || '1')));
  const limit  = Math.min(20, Math.max(1, parseInt(String(req.query.limit || '10'))));
  const skip   = (page - 1) * limit;
  const status = typeof req.query.status === 'string' ? req.query.status : undefined;

  // Construction du filtre selon l'onglet sélectionné
  let where: any;

  if (!status) {
    // "Tous" : contrats émis (contractNumber) + souscriptions ACTIVE sans numéro
    where = {
      clientId,
      OR: [
        { contractNumber: { not: null } },
        { status: 'ACTIVE' },
      ],
    };
  } else if (status === 'ACTIVE') {
    // "Actifs" : ACTIVE avec numéro de police (vraiment actif)
    where = { clientId, status: 'ACTIVE', contractNumber: { not: null } };
  } else if (status === 'PENDING') {
    // "En attente" : en attente de paiement, révision médicale
    //               OU ACTIVE sans numéro de police (attente validation)
    where = {
      clientId,
      OR: [
        { status: 'PENDING_PAYMENT' },
        { status: 'PENDING_MEDICAL_REVIEW' },
        { status: 'ACTIVE', contractNumber: null },
      ],
    };
  } else {
    // Autre statut exact (EXPIRED, CANCELLED, SUSPENDED, …)
    where = { clientId, status };
  }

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
    where: {
      id,
      clientId,
      // Accepter les contrats avec n° police ET les souscriptions santé ACTIVE en attente de validation
      OR: [
        { contractNumber: { not: null } },
        { status: 'ACTIVE' },
      ],
    },
    include: {
      product: { select: { id: true, name: true, slug: true, accentColor: true, description: true } },
      formula: { select: { id: true, name: true, guarantees: true } },
      installments: { orderBy: { monthNumber: 'asc' } },
    },
  });

  if (!contract) {
    res.status(404).json({ success: false, message: 'Contrat introuvable' });
    return;
  }

  sendSuccess(res, {
    ...contract,
    premiumPaid:        Number(contract.premiumPaid        ?? 0),
    effectivePremium:   Number((contract as any).effectivePremium   ?? contract.premiumPaid ?? 0),
    upfrontAmount:      Number((contract as any).upfrontAmount      ?? 0),
    upfrontPercent:     Number((contract as any).upfrontPercent     ?? 0),
    monthlyInstallment: Number((contract as any).monthlyInstallment ?? 0),
    installments: (contract as any).installments?.map((i: any) => ({
      id:          i.id,
      monthNumber: i.monthNumber,
      dueDate:     i.dueDate,
      amount:      Number(i.amount),
      status:      i.status,
    })) ?? [],
  });
});

// ─────────────────────────────────────────────
// PAIEMENT MENSUALITÉ
// ─────────────────────────────────────────────

export const payInstallment = asyncHandler(async (req: AuthRequest, res: Response) => {
  const clientId = req.user!.id;
  const instId   = req.params.id as string;

  const installment = await prisma.installmentSchedule.findFirst({
    where: { id: instId, subscription: { clientId } },
    include: { subscription: { select: { subscriberPhone: true, contractNumber: true } } },
  });

  if (!installment)                      return sendError(res, 'Mensualité introuvable', 404);
  if (installment.status === 'PAID')     return sendError(res, 'Mensualité déjà payée', 400);

  const label = installment.monthNumber === 0
    ? 'Versement initial'
    : `Mensualité ${installment.monthNumber}`;

  try {
    const session = await createCheckoutSession({
      amount:          installment.amount,
      clientReference: `inst_${instId}`,
      payerPhone:      (installment.subscription as any).subscriberPhone ?? undefined,
      successUrl:      `${ENV.FRONTEND_URL}/client/contrats?inst_paye=${instId}`,
      errorUrl:        `${ENV.FRONTEND_URL}/client/contrats?inst_erreur=${instId}`,
    });
    sendSuccess(res, {
      checkoutUrl:  session.wave_launch_url,
      installmentId: instId,
      amount:        installment.amount,
      label,
    });
  } catch (err) {
    const msg = err instanceof WaveServiceError ? err.message : 'Impossible de créer la session de paiement';
    sendError(res, msg, 502);
  }
});

// ─────────────────────────────────────────────
// MENSUALITÉS À VENIR (alertes J-7)
// ─────────────────────────────────────────────

export const getUpcomingInstallments = asyncHandler(async (req: AuthRequest, res: Response) => {
  const clientId = req.user!.id;
  const now            = new Date();
  const sevenDaysLater = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

  const items = await prisma.installmentSchedule.findMany({
    where: {
      status:  'PENDING',
      dueDate: { gte: now, lte: sevenDaysLater },
      subscription: { clientId, status: 'ACTIVE' },
    },
    include: {
      subscription: {
        select: { contractNumber: true, product: { select: { name: true, accentColor: true } } },
      },
    },
    orderBy: { dueDate: 'asc' },
  });

  sendSuccess(res, items.map(i => ({
    id:             i.id,
    monthNumber:    i.monthNumber,
    dueDate:        i.dueDate,
    amount:         i.amount,
    contractNumber: (i.subscription as any).contractNumber ?? '—',
    productName:    (i.subscription as any).product?.name ?? '',
    accentColor:    (i.subscription as any).product?.accentColor ?? '#004B9C',
    daysUntilDue:   Math.max(0, Math.ceil((i.dueDate.getTime() - now.getTime()) / 86_400_000)),
  })));
});

// ─────────────────────────────────────────────
// PROCHAIN VERSEMENT (carte dashboard)
// ─────────────────────────────────────────────

export const getNextInstallment = asyncHandler(async (req: AuthRequest, res: Response) => {
  const clientId = req.user!.id;
  const now = new Date();

  // Chercher le prochain versement PENDING (passé ou futur), trié par date croissante
  const next = await prisma.installmentSchedule.findFirst({
    where: {
      status: { in: ['PENDING', 'OVERDUE'] },
      subscription: { clientId, status: 'ACTIVE' },
    },
    include: {
      subscription: {
        select: { contractNumber: true, product: { select: { name: true, accentColor: true } } },
      },
    },
    orderBy: { dueDate: 'asc' },
  });

  if (!next) {
    return sendSuccess(res, null);
  }

  const daysUntilDue = Math.ceil((next.dueDate.getTime() - now.getTime()) / 86_400_000);

  return sendSuccess(res, {
    id:             next.id,
    monthNumber:    next.monthNumber,
    dueDate:        next.dueDate,
    amount:         Number(next.amount),
    status:         next.status,
    contractNumber: (next.subscription as any).contractNumber ?? '—',
    productName:    (next.subscription as any).product?.name ?? '',
    accentColor:    (next.subscription as any).product?.accentColor ?? '#004B9C',
    daysUntilDue,
    isOverdue:      daysUntilDue < 0,
    isUrgent:       daysUntilDue >= 0 && daysUntilDue <= 7,
  });
});

// ─────────────────────────────────────────────
// ÉCHÉANCIER
// ─────────────────────────────────────────────

export const getClientContractInstallments = asyncHandler(async (req: AuthRequest, res: Response) => {
  const clientId = req.user!.id;
  const { id }   = req.params as { id: string };

  const sub = await prisma.subscription.findFirst({
    where: { id, clientId, OR: [{ contractNumber: { not: null } }, { status: 'ACTIVE' }] },
    select: {
      id:                 true,
      contractNumber:     true,
      status:             true,
      paymentMode:        true,
      premiumPaid:        true,
      effectivePremium:   true,
      upfrontAmount:      true,
      upfrontPercent:     true,
      installmentCount:   true,
      monthlyInstallment: true,
      paidAt:             true,
      startDate:          true,
      endDate:            true,
      product:  { select: { name: true, accentColor: true } },
      formula:  { select: { name: true } },
      installments: { orderBy: { monthNumber: 'asc' } },
    },
  });

  if (!sub) {
    res.status(404).json({ success: false, message: 'Contrat introuvable' });
    return;
  }

  sendSuccess(res, {
    id:                 sub.id,
    contractNumber:     sub.contractNumber,
    status:             sub.status,
    paymentMode:        sub.paymentMode ?? 'once',
    premiumPaid:        Number(sub.premiumPaid   ?? 0),
    effectivePremium:   Number(sub.effectivePremium ?? sub.premiumPaid ?? 0),
    upfrontAmount:      Number(sub.upfrontAmount  ?? 0),
    upfrontPercent:     Number(sub.upfrontPercent ?? 0),
    installmentCount:   sub.installmentCount ?? 0,
    monthlyInstallment: Number(sub.monthlyInstallment ?? 0),
    paidAt:             sub.paidAt,
    startDate:          sub.startDate,
    endDate:            sub.endDate,
    productName:        (sub.product as any)?.name       ?? '',
    accentColor:        (sub.product as any)?.accentColor ?? '#004B9C',
    formulaName:        (sub.formula as any)?.name       ?? '',
    installments:       sub.installments.map((inst: any) => ({
      id:          inst.id,
      monthNumber: inst.monthNumber,
      dueDate:     inst.dueDate,
      amount:      Number(inst.amount),
      status:      inst.status,        // PENDING | PAID | OVERDUE
    })),
  });
});

// ─────────────────────────────────────────────
// PAIEMENTS (primes + mensualités unifiés)
// ─────────────────────────────────────────────

export const getClientPayments = asyncHandler(async (req: AuthRequest, res: Response) => {
  const clientId  = req.user!.id;
  const page      = Math.max(1, parseInt(String(req.query.page  || '1')));
  const limit     = Math.min(50, Math.max(1, parseInt(String(req.query.limit || '10'))));
  const skip      = (page - 1) * limit;
  const typeFilter = typeof req.query.type === 'string' ? req.query.type : 'all';

  // ── Requêtes parallèles ──────────────────────────────────────────────────
  const subscriptionWhere = { clientId, paidAt: { not: null as any } };
  const installmentWhere  = {
    status: 'PAID' as const,
    paidAt: { not: null as any },
    subscription: { clientId },
  };

  const [
    rawSubscriptions,
    rawInstallments,
    subAgg,
    instAgg,
  ] = await Promise.all([
    typeFilter !== 'installment'
      ? prisma.subscription.findMany({
          where: subscriptionWhere,
          orderBy: { paidAt: 'desc' },
          select: {
            id: true, contractNumber: true, premiumPaid: true,
            premiumFrequency: true, paidAt: true, paymentMode: true,
            waveTransactionId: true, wavePhoneNumber: true, waveStatus: true, status: true,
            product: { select: { name: true, slug: true, accentColor: true } },
            formula: { select: { name: true } },
          },
        })
      : Promise.resolve([]),

    typeFilter !== 'subscription'
      ? prisma.installmentSchedule.findMany({
          where: installmentWhere,
          orderBy: { paidAt: 'desc' },
          include: {
            subscription: {
              select: {
                id: true, contractNumber: true, waveTransactionId: true,
                waveStatus: true,
                product: { select: { name: true, slug: true, accentColor: true } },
                formula: { select: { name: true } },
              },
            },
          },
        })
      : Promise.resolve([]),

    prisma.subscription.aggregate({
      where: subscriptionWhere,
      _sum: { premiumPaid: true },
      _count: { paidAt: true },
    }),

    prisma.installmentSchedule.aggregate({
      where: installmentWhere,
      _sum: { amount: true },
      _count: { id: true },
    }),
  ]);

  // ── Normalisation en un type unifié ──────────────────────────────────────
  type PaymentEntry = {
    id: string; type: 'subscription' | 'installment';
    label: string; contractNumber: string | null;
    amount: number; paidAt: Date | string;
    waveTransactionId: string | null; waveStatus: string | null;
    product: { name: string; slug: string; accentColor: string };
    formula: { name: string };
  };

  const subscriptionEntries: PaymentEntry[] = rawSubscriptions.map((s: any) => ({
    id:               s.id,
    type:             'subscription',
    label:            s.paymentMode === 'installment' ? 'Versement initial' : 'Prime',
    contractNumber:   s.contractNumber,
    amount:           Number(s.premiumPaid ?? 0),
    paidAt:           s.paidAt,
    waveTransactionId: s.waveTransactionId,
    waveStatus:       s.waveStatus,
    product:          s.product,
    formula:          s.formula,
  }));

  const installmentEntries: PaymentEntry[] = rawInstallments.map((i: any) => ({
    id:               i.id,
    type:             'installment',
    label:            i.monthNumber === 0 ? 'Versement initial' : `Mensualité n°${i.monthNumber}`,
    contractNumber:   i.subscription?.contractNumber ?? null,
    amount:           Number(i.amount),
    paidAt:           i.paidAt,
    waveTransactionId: i.subscription?.waveTransactionId ?? null,
    waveStatus:       i.subscription?.waveStatus ?? null,
    product:          i.subscription?.product,
    formula:          i.subscription?.formula,
  }));

  // Fusion + tri par date desc
  const allEntries = [...subscriptionEntries, ...installmentEntries]
    .sort((a, b) => new Date(b.paidAt as string).getTime() - new Date(a.paidAt as string).getTime());

  const total      = allEntries.length;
  const paginated  = allEntries.slice(skip, skip + limit);
  const totalPages = Math.ceil(total / limit);

  // ── Summary global ───────────────────────────────────────────────────────
  const totalPremiums    = Number(subAgg._sum.premiumPaid  ?? 0);
  const totalInstallments = Number(instAgg._sum.amount     ?? 0);
  const totalPaid        = totalPremiums + totalInstallments;
  const transactionCount = (subAgg._count.paidAt ?? 0) + (instAgg._count.id ?? 0);

  // Réponse à plat (data + meta + summary au même niveau) pour correspondre
  // au format attendu par le frontend (même structure que sendPaginated)
  res.status(200).json({
    success: true,
    data: paginated,
    meta: { total, page, limit, totalPages },
    summary: {
      totalPaid,
      totalPremiums,
      totalInstallments,
      transactionCount,
      subscriptionCount: subAgg._count.paidAt ?? 0,
      installmentCount:  instAgg._count.id    ?? 0,
    },
  });
});

// ─────────────────────────────────────────────
// PROFIL CLIENT
// ─────────────────────────────────────────────

export const getClientProfile = asyncHandler(async (req: AuthRequest, res: Response) => {
  const clientId = req.user!.id;

  const client = await prisma.client.findUnique({
    where: { id: clientId },
    select: {
      id:           true,
      username:     true,
      fullName:     true,
      phone:        true,
      email:        true,
      cniNumber:    true,
      activityType: true,
      notifSms:     true,
      notifWhatsapp: true,
      notifEmail:   true,
      mustChangePassword: true,
      createdAt:    true,
    },
  });

  if (!client) {
    return sendError(res, 'Client introuvable', 404);
  }

  return sendSuccess(res, client);
});

export const updateClientProfile = asyncHandler(async (req: AuthRequest, res: Response) => {
  const clientId = req.user!.id;
  const { email, notifSms, notifWhatsapp, notifEmail } = req.body;

  // Vérifier unicité email si fourni
  if (email !== undefined && email !== null && email !== '') {
    const existing = await prisma.client.findFirst({
      where: { email: email.trim(), id: { not: clientId } },
    });
    if (existing) {
      return sendError(res, 'Cette adresse e-mail est déjà utilisée.', 400);
    }
  }

  const updated = await prisma.client.update({
    where: { id: clientId },
    data: {
      ...(email !== undefined ? { email: email === '' ? null : email.trim() } : {}),
      ...(notifSms     !== undefined ? { notifSms:     Boolean(notifSms)     } : {}),
      ...(notifWhatsapp !== undefined ? { notifWhatsapp: Boolean(notifWhatsapp) } : {}),
      ...(notifEmail   !== undefined ? { notifEmail:   Boolean(notifEmail)   } : {}),
    },
    select: {
      id:           true,
      username:     true,
      fullName:     true,
      phone:        true,
      email:        true,
      cniNumber:    true,
      activityType: true,
      notifSms:     true,
      notifWhatsapp: true,
      notifEmail:   true,
      mustChangePassword: true,
      createdAt:    true,
    },
  });

  return sendSuccess(res, updated, 'Profil mis à jour avec succès.');
});

export const changeClientPassword = asyncHandler(async (req: AuthRequest, res: Response) => {
  const clientId = req.user!.id;
  const { currentPassword, newPassword } = req.body;

  if (!currentPassword || !newPassword) {
    return sendError(res, 'Tous les champs sont obligatoires.', 400);
  }
  if (newPassword.length < 8) {
    return sendError(res, 'Le nouveau mot de passe doit contenir au moins 8 caractères.', 400);
  }

  const client = await prisma.client.findUnique({
    where: { id: clientId },
    select: { passwordHash: true, temporaryPassword: true },
  });
  if (!client) return sendError(res, 'Client introuvable', 404);

  // Vérifier l'ancien mot de passe (hash bcrypt ou mot de passe provisoire en clair)
  let valid = false;
  if (client.passwordHash) {
    valid = await bcrypt.compare(currentPassword, client.passwordHash);
  }
  // Fallback mot de passe provisoire en clair (première connexion)
  if (!valid && client.temporaryPassword) {
    valid = currentPassword === client.temporaryPassword;
  }

  if (!valid) {
    return sendError(res, 'Mot de passe actuel incorrect.', 400);
  }

  const hash = await bcrypt.hash(newPassword, 12);

  await prisma.client.update({
    where: { id: clientId },
    data: {
      passwordHash:      hash,
      temporaryPassword: null,
      mustChangePassword: false,
    },
  });

  return sendSuccess(res, null, 'Mot de passe modifié avec succès.');
});
