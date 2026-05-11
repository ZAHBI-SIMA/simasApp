import { Request, Response } from 'express';
import { prisma } from '../../config/database';
import { asyncHandler } from '../../shared/asyncHandler';
import { sendSuccess, sendCreated, sendError } from '../../shared/response';
import { body, validationResult } from 'express-validator';
import { Decimal } from '@prisma/client/runtime/library';
import { AdminRole } from '@prisma/client';
import type { ActivityClass, SubscriptionStatus } from '@prisma/client';
import { createCheckoutSession, verifyWebhookSignature, WaveServiceError } from './wave.service';
import { ENV } from '../../config/env';
import bcrypt from 'bcryptjs';
import { signToken } from '../auth/auth.service';
import { generateContractPdf } from './contract.pdf';
import { notificationsService } from '../notifications/notifications.service';

// ── Helper : notifier tous les gestionnaires santé (portail gestionnaire) ──────
async function notifyGestionnaires(
  subscriberName: string,
  formulaName: string,
  subscriptionId: string,
): Promise<void> {
  try {
    const gestionnaires = await prisma.adminUser.findMany({
      where: { role: 'GESTIONNAIRE_SANTE', isActive: true },
      select: { id: true },
    });
    if (!gestionnaires.length) return;
    await Promise.all(
      gestionnaires.map((g) =>
        notificationsService.createNotification({
          adminId: g.id,
          type:    'subscription',
          title:   'Nouvelle souscription RelaxSanté',
          message: `${subscriberName} a souscrit à la formule « ${formulaName} » et attend la validation de son dossier.`,
          link:    `/gestionnaire/souscriptions/${subscriptionId}`,
        }),
      ),
    );
  } catch {
    // Notifications non bloquantes — on ne laisse pas planter le flux principal
  }
}

// ── Helper : notifier les administrateurs du portail admin ─────────────────────
// Cible : SUPER_ADMIN, ADMIN_COMPAGNIE, GESTIONNAIRE_COMMERCIAL, GESTIONNAIRE_SINISTRES
// (rôles qui se connectent via le portail /admin, pas via /gestionnaire)
async function notifyPlatformAdmins(
  subscriberName: string,
  formulaName: string,
  subscriptionId: string,
  productCategory: string,
): Promise<void> {
  try {
    const admins = await prisma.adminUser.findMany({
      where: {
        role: { in: [AdminRole.SUPER_ADMIN, AdminRole.ADMIN_COMPAGNIE, AdminRole.GESTIONNAIRE_COMMERCIAL, AdminRole.GESTIONNAIRE_SINISTRES] },
        isActive: true,
      },
      select: { id: true },
    });
    if (!admins.length) return;

    const isHealth = productCategory === 'health';
    const title    = isHealth
      ? 'Nouvelle souscription santé'
      : 'Nouvelle souscription confirmée';
    const message  = isHealth
      ? `${subscriberName} a souscrit à la formule « ${formulaName} » — en attente de validation partenaire.`
      : `${subscriberName} a souscrit à la formule « ${formulaName} » et son contrat est actif.`;

    await Promise.all(
      admins.map((a) =>
        notificationsService.createNotification({
          adminId: a.id,
          type:    'subscription',
          title,
          message,
          link:    `/admin/subscriptions/${subscriptionId}`,
        }),
      ),
    );
  } catch {
    // Non bloquant
  }
}

async function notifyPartners(
  subscriberName: string,
  formulaName: string,
  subscriptionId: string,
): Promise<void> {
  try {
    const partners = await prisma.healthPartner.findMany({
      where:  { isActive: true },
      select: { id: true },
    });
    if (!partners.length) return;
    await Promise.all(
      partners.map((p) =>
        prisma.partnerNotification.create({
          data: {
            partnerId: p.id,
            type:      'subscription',
            title:     'Nouvelle souscription reçue',
            message:   `${subscriberName} a souscrit à la formule « ${formulaName} » et est en attente de traitement.`,
            link:      `/partenaire/souscriptions/${subscriptionId}`,
          },
        }),
      ),
    );
  } catch {
    // Non bloquant
  }
}

// ── Helper : notifier le distributeur lié à la souscription ─────────────────
async function notifyDistributeur(
  distributeurId: string | null | undefined,
  subscriberName: string,
  formulaName: string,
  subscriptionId: string,
): Promise<void> {
  if (!distributeurId) return;
  try {
    await prisma.distributeurNotification.create({
      data: {
        distributeurId,
        type:    'subscription',
        title:   'Nouvelle souscription confirmée',
        message: `${subscriberName} a souscrit à la formule « ${formulaName} » via votre agence.`,
        link:    `/distributeur/souscriptions/${subscriptionId}`,
      },
    });
  } catch {
    // Non bloquant
  }
}

// ── Tarif selon date de souscription (exercice 2026) ─────────────────────────
function getTariffRate(): number {
  const now = new Date();
  if (now.getFullYear() !== 2026) return 100;
  const m   = now.getMonth() + 1; // 1-indexed
  const day = now.getDate();
  if ((m === 3 && day >= 20) || m === 4) return 100;
  if (m === 5) return 90;
  if (m === 6) return 85;
  if (m === 7) return 80;
  if (m === 8 || m === 9) return 75;
  return 100; // Oct-Déc → plein tarif, échelonnement non disponible
}

// ── Génération automatique des lignes de l'échéancier ─────────────────────────
async function generateInstallmentSchedules(
  subscriptionId: string,
  opts: {
    upfrontAmount:      number;
    monthlyInstallment: number;
    installmentCount:   number;
    paidAt:             Date;
  },
): Promise<void> {
  const { upfrontAmount, monthlyInstallment, installmentCount, paidAt } = opts;

  const records: Array<{
    subscriptionId: string;
    monthNumber:    number;
    dueDate:        Date;
    amount:         number;
    status:         'PAID' | 'PENDING';
    paidAt?:        Date;
  }> = [];

  // Index 0 — versement initial déjà encaissé via Wave
  records.push({
    subscriptionId,
    monthNumber: 0,
    dueDate:     paidAt,
    amount:      upfrontAmount,
    status:      'PAID',
    paidAt,
  });

  // Index 1..N — mensualités le 5 de chaque mois suivant
  for (let i = 1; i <= installmentCount; i++) {
    records.push({
      subscriptionId,
      monthNumber: i,
      dueDate:     new Date(paidAt.getFullYear(), paidAt.getMonth() + i, 5),
      amount:      monthlyInstallment,
      status:      'PENDING',
    });
  }

  await prisma.installmentSchedule.createMany({ data: records });
}

// ── Génération d'un mot de passe temporaire (8 chars, sans ambiguïté visuelle) ─
function generateTempPassword(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789';
  return Array.from({ length: 8 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
}

/**
 * Trouve un Client existant par son numéro de téléphone, ou en crée un nouveau
 * avec un mot de passe temporaire (mustChangePassword = true).
 * Idempotent : deux appels pour le même numéro renvoient le même client.
 */
async function findOrCreateClient(
  phone: string,
  fullName: string,
  subscriptionId: string,
  activityType?: string | null,
): Promise<{ client: any; isNew: boolean }> {
  const existing = await prisma.client.findUnique({ where: { phone } });
  if (existing) return { client: existing, isNew: false };

  const tempPassword = generateTempPassword();
  const passwordHash = await bcrypt.hash(tempPassword, (ENV as any).BCRYPT_ROUNDS ?? 12);

  const client = await prisma.client.create({
    data: {
      username:           phone,                                                   // @unique, == phone
      fullName,
      phone,
      email:              null,
      passwordHash,
      temporaryPassword:  tempPassword,
      mustChangePassword: true,
      cniNumber:          `AUTO-${subscriptionId.slice(0, 8).toUpperCase()}`,      // placeholder @unique
      cniFileUrl:         '',
      activityType:       activityType ?? 'non_renseigné',
    },
  });
  return { client, isNew: true };
}

/**
 * POST /api/subscriptions
 * Créer une souscription et retourner l'URL de redirection Wave
 */
export const createSubscription = asyncHandler(async (req: Request, res: Response) => {
  // ── Validation de base (toujours requise) ─────────────────────────────────
  await body('formulaId').notEmpty().isString().run(req);
  await body('subscriberName').notEmpty().isString().trim().run(req);
  await body('subscriberPhone').notEmpty().isString().run(req);
  await body('activityClass').notEmpty().isIn(['1', '2', '3', '4']).run(req);
  await body('wavePhone').notEmpty().isString().run(req);
  await body('option1').optional().isBoolean().run(req);
  await body('option2DailyAmount').optional({ nullable: true }).isNumeric().run(req);

  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const details = errors.array().map(e => {
      const path = (e as any).path ?? (e as any).param ?? 'unknown';
      const msg  = (e as any).msg ?? 'invalide';
      return `${path}: ${msg}`;
    }).join(' | ');
    console.error('[createSubscription] Validation failed:', details, 'Body:', JSON.stringify(req.body).slice(0, 500));
    return sendError(res, `Données invalides — ${details}`, 400);
  }

  const {
    formulaId,
    subscriberName,
    subscriberPhone,
    // Champs non-santé (optionnels)
    insuredName,
    insuredPhone,
    insuredBirthDate,
    insuredCniNumber,
    activityType,
    beneficiaryName,
    beneficiaryPhone,
    // Champs santé
    healthInsuredPersons,
    coverageType,
    // Communs
    activityClass,
    option1,
    option2DailyAmount,
    wavePhone,
    healthAssessment,
    // Paiement échelonné
    paymentMode: rawPaymentMode,
    installmentCount: rawInstallmentCount,
    signatureData,
    // Affiliation distributeur
    distributeurRef,
  } = req.body;

  const paymentMode: 'once' | 'installment' =
    rawPaymentMode === 'installment' ? 'installment' : 'once';
  const installmentCount = Math.max(1, Math.min(8, Number(rawInstallmentCount) || 1));

  const isHealthProduct = Array.isArray(healthInsuredPersons) && healthInsuredPersons.length > 0;

  try {
    // ── Vérifier que la formule existe ────────────────────────────────────
    const formula = await prisma.formula.findUnique({
      where: { id: formulaId },
      include: { product: true },
    });

    if (!formula) {
      return sendError(res, 'Formule non trouvée', 404);
    }

    // ── Calculer l'âge et vérifier l'éligibilité ──────────────────────────
    // Pour les produits santé, on utilise la date de naissance de l'assuré principal
    const primaryBirthDateStr = isHealthProduct
      ? (healthInsuredPersons[0] as any)?.birthDate
      : insuredBirthDate;

    let age = 0;
    let isEligible = true;
    let eligibilityReason: string | null = null;

    if (primaryBirthDateStr) {
      const birthDate = new Date(primaryBirthDateStr);
      age = Math.floor((Date.now() - birthDate.getTime()) / (365.25 * 24 * 3600 * 1000));
      if (age < 15 || age > 65) {
        isEligible = false;
        eligibilityReason = `Âge ${age} ans — Éligibilité : 15–65 ans`;
      }
    }

    // ── Calculer la prime totale ─────────────────────────────────────────
    const classKey = activityClass as '1' | '2' | '3' | '4';
    const pricingGrid = formula.pricingGrid as Record<string, number>;
    let totalPremium = pricingGrid[classKey] ?? 0;

    if (option1 && formula.option1Surcharge) {
      totalPremium += Number(formula.option1Surcharge);
    }

    if (option2DailyAmount && formula.option2Surcharges) {
      const surcharges = formula.option2Surcharges as Array<{
        dailyAmount: number;
        byClass: Record<string, number>;
      }>;
      const surcharge = surcharges.find((s) => s.dailyAmount === option2DailyAmount);
      if (surcharge) {
        totalPremium += surcharge.byClass[classKey] ?? 0;
      }
    }

    // Enfants supplémentaires (produits santé) — surprime par enfant (clé '4' du pricingGrid)
    if (isHealthProduct && Array.isArray(healthInsuredPersons)) {
      const extraChildrenCount = (healthInsuredPersons as any[]).filter(
        (p) => typeof p?.type === 'string' && p.type.startsWith('enfant_supp_'),
      ).length;
      if (extraChildrenCount > 0) {
        const extraUnitPrice = pricingGrid['4'] ?? 0;
        totalPremium += extraUnitPrice * extraChildrenCount;
      }
    }

    // ── Tarif & calculs échelonnés ────────────────────────────────────────
    const tariffRate        = getTariffRate();
    const effectivePremium  = Math.round(totalPremium * tariffRate / 100);
    const upfrontPct        = activityClass === '1' ? 30 : 20;          // % versement initial
    const upfrontAmt        = paymentMode === 'installment'
                              ? Math.round(effectivePremium * upfrontPct / 100)
                              : effectivePremium;
    const monthlyAmt        = paymentMode === 'installment' && installmentCount > 0
                              ? Math.ceil((effectivePremium - upfrontAmt) / installmentCount)
                              : 0;
    const lastInstDate      = paymentMode === 'installment'
                              ? new Date(new Date().getFullYear(), new Date().getMonth() + installmentCount, 5)
                              : null;
    // Montant débité maintenant via Wave
    const waveAmount        = upfrontAmt; // 'once' → effectivePremium, 'installment' → upfrontAmt

    // ── Résoudre le distributeur affilié (via ?ref=CODE) ─────────────────
    let distributeurId: string | null = null;
    let commissionRate: Decimal | null = null;
    if (distributeurRef && typeof distributeurRef === 'string') {
      const partner = await prisma.partner.findFirst({
        where: { code: distributeurRef, type: 'DISTRIBUTOR', isActive: true },
      });
      if (partner) {
        distributeurId = partner.id;
        // Commission spécifique au produit > commission globale
        const access = await prisma.partnerProductAccess.findUnique({
          where: { partnerId_productId: { partnerId: partner.id, productId: formula.productId } },
        });
        const rate = access?.commissionRate ?? partner.commission;
        if (rate !== null && rate !== undefined) {
          commissionRate = new Decimal(rate.toString());
        }
      }
    }

    // ── Créer la souscription en base ────────────────────────────────────
    const activityClassMap: Record<string, ActivityClass> = {
      '1': 'CLASS_1',
      '2': 'CLASS_2',
      '3': 'CLASS_3',
      '4': 'CLASS_4',
    };

    const subscription = await prisma.subscription.create({
      data: {
        productId: formula.productId,
        formulaId,
        status: isEligible ? 'PENDING_PAYMENT' : 'NOT_ELIGIBLE',
        subscriberName,
        subscriberPhone,
        // Champs non-santé
        ...(isHealthProduct ? {} : {
          insuredName,
          insuredPhone,
          insuredBirthDate: insuredBirthDate ? new Date(insuredBirthDate) : undefined,
          insuredCniNumber,
          activityType,
          beneficiaryName,
          beneficiaryPhone,
        }),
        // Champs santé
        ...(isHealthProduct ? {
          healthInsuredPersons: healthInsuredPersons as any,
          coverageType: coverageType ?? null,
        } : {}),
        activityClass: activityClassMap[classKey],
        selectedOptions: {
          option1,
          option2: option2DailyAmount ? { selected: true, dailyAmount: option2DailyAmount } : null,
        },
        isEligible,
        eligibilityAge: age || null,
        eligibilityReason,
        wavePhoneNumber: wavePhone,
        declaredPathologies: healthAssessment?.declaredPathologies ?? [],
        assessedRiskLevel: healthAssessment?.level ?? null,
        formulaVersion: formula.version ?? 1,
        premiumPaid:      isEligible ? new Decimal(effectivePremium) : null,
        premiumFrequency: paymentMode === 'installment' ? 'installment' : 'annual',
        // ── Champs échelonnement ──
        paymentMode,
        effectivePremium:    paymentMode === 'installment' ? new Decimal(effectivePremium)  : null,
        upfrontPercent:      paymentMode === 'installment' ? upfrontPct                     : null,
        upfrontAmount:       paymentMode === 'installment' ? new Decimal(upfrontAmt)        : null,
        installmentCount:    paymentMode === 'installment' ? installmentCount               : null,
        monthlyInstallment:  paymentMode === 'installment' ? new Decimal(monthlyAmt)        : null,
        installmentLastDate: lastInstDate,
        signatureData:       signatureData ?? null,
        // Affiliation distributeur
        ...(distributeurId ? { distributeurId, commissionRate } : {}),
      },
    });

    // ── Déterminer l'étape suivante ───────────────────────────────────────
    let nextStatus: SubscriptionStatus = 'PENDING_PAYMENT';
    let waveRedirectUrl = '';

    if (!isEligible) {
      // Non éligible — dossier fermé
      nextStatus = 'NOT_ELIGIBLE';
      return sendSuccess(res, {
        subscriptionId: subscription.id,
        waveRedirectUrl: '',
        status: nextStatus,
        reason: eligibilityReason,
      });
    }

    // Santé : niveau 3-4 = révision médicale
    if (healthAssessment && (healthAssessment.level === 3 || healthAssessment.level === 4)) {
      nextStatus = 'PENDING_MEDICAL_REVIEW';
      await prisma.subscription.update({
        where: { id: subscription.id },
        data: { status: nextStatus },
      });
      return sendSuccess(res, {
        subscriptionId: subscription.id,
        waveRedirectUrl: '',
        status: nextStatus,
        message: 'Souscription en attente de validation médicale',
      });
    }

    // ── Mode test ────────────────────────────────────────────────────────
    // Forcé en non-production OU si la clé Wave n'est pas configurée.
    // Garantit qu'aucun vrai débit Wave ne peut survenir hors prod.
    const isTestMode = ENV.NODE_ENV !== 'production' || !ENV.WAVE_API_KEY;
    if (isTestMode) {
      const params = new URLSearchParams({
        ref:     subscription.id,
        amount:  String(waveAmount),
        mode:    paymentMode,
        name:    subscriberName,
        product: formula.product.name,
      });
      if (paymentMode === 'installment') {
        params.set('installmentCount', String(installmentCount));
        params.set('monthlyAmount',    String(monthlyAmt));
      }
      waveRedirectUrl = `${ENV.FRONTEND_URL}/souscription/test-paiement?${params}`;

      await prisma.subscription.update({
        where: { id: subscription.id },
        data: {
          waveTransactionId:   `test_${Date.now()}`,
          waveStatus:          'pending',
          paymentAttempts:     { increment: 1 },
          lastPaymentAttemptAt: new Date(),
        },
      });

      return sendCreated(res, {
        subscriptionId:  subscription.id,
        waveRedirectUrl,
        status:          nextStatus,
        paymentMode,
        testMode:        true,
      });
    }

    // ── Mode réel — créer la session Wave CI ─────────────────────────────
    try {
      const session = await createCheckoutSession({
        amount:          waveAmount,
        clientReference: subscription.id,
        payerPhone:      wavePhone,
      });
      waveRedirectUrl = session.wave_launch_url;

      await prisma.subscription.update({
        where: { id: subscription.id },
        data: {
          waveTransactionId:   session.id,
          waveStatus:          'pending',
          paymentAttempts:     { increment: 1 },
          lastPaymentAttemptAt: new Date(),
        },
      });
    } catch (waveErr) {
      console.error('Wave : échec création session', waveErr);
      const msg =
        waveErr instanceof WaveServiceError
          ? waveErr.message
          : "Impossible de générer l'URL de paiement";
      return sendError(res, msg, 502);
    }

    return sendCreated(res, {
      subscriptionId:  subscription.id,
      waveRedirectUrl,
      status:          nextStatus,
      paymentMode,
    });
  } catch (error: any) {
    console.error('Erreur création souscription:', error);
    sendError(res, 'Erreur lors de la création de la souscription', 500);
  }
});

/**
 * POST /api/subscriptions/wave-webhook
 *
 * Endpoint webhook appelé par Wave après paiement.
 * IMPORTANT : ce handler nécessite le `rawBody` (avant parsing JSON) pour
 * vérifier la signature HMAC. La route est montée avec `express.raw()` —
 * voir `subscriptions.routes.ts`.
 */
export const handleWaveWebhook = asyncHandler(async (req: Request, res: Response) => {
  const rawBody: Buffer | string = (req as any).rawBody ?? req.body;
  const signature = req.header('Wave-Signature');

  if (!verifyWebhookSignature(rawBody, signature)) {
    console.warn('Wave webhook : signature invalide');
    return sendError(res, 'Signature invalide', 401);
  }

  let event: any;
  try {
    event = typeof rawBody === 'string' ? JSON.parse(rawBody) : JSON.parse(rawBody.toString('utf8'));
  } catch {
    return sendError(res, 'Payload JSON invalide', 400);
  }

  const eventType: string = event.type ?? '';
  const data = event.data ?? {};
  const clientReference: string | undefined = data.client_reference;
  const sessionId: string | undefined = data.id;

  if (!clientReference) {
    // Wave envoie aussi des events qui ne nous concernent pas — on accuse réception
    return sendSuccess(res, { received: true, ignored: 'no client_reference' });
  }

  // ── Paiement d'une mensualité (clientReference = "inst_<id>") ─────────────
  if (clientReference.startsWith('inst_')) {
    const instId = clientReference.slice(5);
    if (eventType === 'checkout.session.completed' || data.payment_status === 'succeeded') {
      await prisma.installmentSchedule.update({
        where: { id: instId },
        data: { status: 'PAID', paidAt: new Date() },
      });
    }
    return sendSuccess(res, { received: true, type: 'installment' });
  }

  const subscription = await prisma.subscription.findUnique({
    where: { id: clientReference },
    include: {
      product: { select: { category: true } },
      formula: { select: { name: true } },
    },
  });
  if (!subscription) {
    return sendSuccess(res, { received: true, ignored: 'unknown subscription' });
  }

  if (eventType === 'checkout.session.completed' || data.payment_status === 'succeeded') {
    const paidAt = new Date();

    // Les souscriptions créées par un distributeur passent en attente de validation
    // partenaire/gestionnaire avant d'être activées définitivement.
    const nextStatus = subscription.distributeurId ? 'PENDING_PARTNER_VALIDATION' : 'ACTIVE';

    await prisma.subscription.update({
      where: { id: clientReference },
      data: {
        status:              nextStatus,
        waveStatus:          'success',
        waveTransactionId:   sessionId ?? subscription.waveTransactionId,
        waveCallbackPayload: event,
        paidAt,
        startDate: paidAt,
        endDate:   new Date(paidAt.getFullYear() + 1, paidAt.getMonth(), paidAt.getDate()),
      },
    });

    // ── Générer l'échéancier si paiement échelonné ────────────────────────
    if (
      subscription.paymentMode === 'installment' &&
      subscription.installmentCount &&
      subscription.installmentCount > 0 &&
      !await prisma.installmentSchedule.count({ where: { subscriptionId: clientReference } })
    ) {
      await generateInstallmentSchedules(clientReference, {
        upfrontAmount:      Number(subscription.upfrontAmount     ?? 0),
        monthlyInstallment: Number(subscription.monthlyInstallment ?? 0),
        installmentCount:   subscription.installmentCount,
        paidAt,
      });
    }

    // ── Calculer la commission du distributeur ────────────────────────────
    // premiumPaid peut être null pour les souscriptions créées via le portail
    // distributeur (pas de pricing précomputé). On utilise le montant Wave comme
    // fallback, puis on stocke premiumPaid pour les usages futurs.
    if (subscription.distributeurId && subscription.commissionRate) {
      let premiumBase = subscription.premiumPaid;

      if (!premiumBase) {
        const waveAmount = Number(data.amount ?? 0);
        if (waveAmount > 0) {
          premiumBase = new Decimal(waveAmount);
          await prisma.subscription.update({
            where: { id: clientReference },
            data:  { premiumPaid: premiumBase },
          });
        }
      }

      if (premiumBase) {
        const commissionAmount = new Decimal(premiumBase.toString())
          .mul(new Decimal(subscription.commissionRate.toString()))
          .div(100)
          .toDecimalPlaces(2);
        await prisma.subscription.update({
          where: { id: clientReference },
          data:  { commissionAmount },
        });
      }
    }

    // ── Notifier les gestionnaires, partenaires, distributeur et admins ────────
    const name     = subscription.subscriberName;
    const formula  = subscription.formula?.name ?? 'formule';
    const category = subscription.product?.category ?? '';
    if (category === 'health') {
      await notifyGestionnaires(name, formula, clientReference);
      await notifyPartners(name, formula, clientReference);
    }
    await notifyDistributeur(subscription.distributeurId, name, formula, clientReference);
    await notifyPlatformAdmins(name, formula, clientReference, category);
  } else if (
    eventType === 'checkout.session.payment_failed' ||
    data.payment_status === 'failed'
  ) {
    await prisma.subscription.update({
      where: { id: clientReference },
      data: {
        waveStatus: 'failed',
        waveCallbackPayload: event,
      },
    });
  } else {
    // Autres events (expired, etc.) — on stocke le payload pour audit
    await prisma.subscription.update({
      where: { id: clientReference },
      data: { waveCallbackPayload: event },
    });
  }

  return sendSuccess(res, { received: true });
});

/**
 * POST /api/subscriptions/:id/test-confirm
 *
 * Simule un paiement réussi Wave — UNIQUEMENT hors production.
 * Active la souscription, génère le numéro de contrat et l'échéancier.
 */
export const testConfirmPayment = asyncHandler(async (req: Request, res: Response) => {
  if (ENV.NODE_ENV === 'production') {
    return sendError(res, 'Mode test non disponible en production', 403);
  }

  const id = String(req.params['id']);

  // Récupérer la souscription + ses relations produit/formule
  const subscription = await prisma.subscription.findUnique({
    where:   { id },
    include: {
      product: { select: { name: true, slug: true, category: true } },
      formula: { select: { name: true } },
    },
  });

  if (!subscription)                                              return sendError(res, 'Souscription introuvable', 404);
  if (subscription.status === 'ACTIVE')                         return sendError(res, 'Souscription déjà active', 400);
  if (subscription.status === 'PENDING_PARTNER_VALIDATION')     return sendError(res, 'Paiement déjà confirmé — en attente de validation partenaire', 400);
  if (subscription.status === 'NOT_ELIGIBLE')                   return sendError(res, 'Souscription non éligible', 400);

  const paidAt = new Date();

  // ── Workflow contrat ───────────────────────────────────────────────────────
  // Produits SANTÉ : pas de numéro de contrat à l'activation, le gestionnaire
  // RelaxSanté l'attribue après vérification du dossier (workflow "issue-contract").
  // Autres produits : numéro de contrat généré directement à la confirmation.
  const isHealthProduct = subscription.product?.category === 'health';

  let contractNumber: string | null = null;
  if (!isHealthProduct) {
    const datePart = paidAt.toISOString().slice(0, 10).replace(/-/g, '');
    const randPart = Math.random().toString(36).slice(2, 8).toUpperCase();
    contractNumber = `SIM-${datePart}-${randPart}`;
  }

  // Les souscriptions créées par un distributeur passent en attente de validation
  // partenaire/gestionnaire plutôt qu'en ACTIVE directement.
  const nextStatus = subscription.distributeurId ? 'PENDING_PARTNER_VALIDATION' : 'ACTIVE';

  await prisma.subscription.update({
    where: { id },
    data: {
      status:        nextStatus,
      waveStatus:    'success',
      paidAt,
      startDate:     paidAt,
      endDate:       new Date(paidAt.getFullYear() + 1, paidAt.getMonth(), paidAt.getDate()),
      ...(contractNumber ? { contractNumber } : {}),
    },
  });

  // ── Notifier les gestionnaires, partenaires, distributeur et admins ──────────
  const _name        = subscription.subscriberName;
  const _formulaName = subscription.formula?.name ?? 'formule';
  const _category    = subscription.product?.category ?? '';
  if (isHealthProduct) {
    await notifyGestionnaires(_name, _formulaName, id);
    await notifyPartners(_name, _formulaName, id);
  }
  await notifyDistributeur(subscription.distributeurId, _name, _formulaName, id);
  await notifyPlatformAdmins(_name, _formulaName, id, _category);

  // ── Calculer la commission du distributeur ────────────────────────────
  // premiumPaid est null pour les souscriptions créées via le portail distributeur
  // (pas de pricing appliqué à la création). On le calcule depuis la grille
  // tarifaire de la formule en utilisant activityClass (défaut : classe '1').
  if (subscription.distributeurId && subscription.commissionRate) {
    let premiumBase = subscription.premiumPaid;

    if (!premiumBase) {
      const formulaData = await prisma.formula.findUnique({
        where:  { id: subscription.formulaId },
        select: { pricingGrid: true },
      });
      if (formulaData) {
        const pricingGrid = formulaData.pricingGrid as Record<string, number>;
        const classKey    = (subscription.activityClass as string | null) ?? '1';
        const rawPrice    = pricingGrid[classKey] ?? pricingGrid['1'] ?? 0;
        if (rawPrice > 0) {
          const computed = Math.round(rawPrice * getTariffRate() / 100);
          premiumBase    = new Decimal(computed);
          // Persister premiumPaid pour les statistiques et rapports futurs
          await prisma.subscription.update({
            where: { id },
            data:  { premiumPaid: premiumBase },
          });
        }
      }
    }

    if (premiumBase) {
      const commissionAmount = new Decimal(premiumBase.toString())
        .mul(new Decimal(subscription.commissionRate.toString()))
        .div(100)
        .toDecimalPlaces(2);
      await prisma.subscription.update({
        where: { id },
        data:  { commissionAmount },
      });
    }
  }

  // Générer l'échéancier si paiement échelonné
  if (
    subscription.paymentMode === 'installment' &&
    subscription.installmentCount &&
    subscription.installmentCount > 0
  ) {
    const existingCount = await prisma.installmentSchedule.count({
      where: { subscriptionId: id },
    });
    if (!existingCount) {
      await generateInstallmentSchedules(id, {
        upfrontAmount:      Number(subscription.upfrontAmount      ?? 0),
        monthlyInstallment: Number(subscription.monthlyInstallment ?? 0),
        installmentCount:   subscription.installmentCount,
        paidAt,
      });
    }
  }

  // ── Créer ou retrouver le compte client ────────────────────────────────────
  const { client } = await findOrCreateClient(
    subscription.subscriberPhone,
    subscription.subscriberName,
    id,
    subscription.activityType,
  );

  // Lier la souscription au client (idempotent)
  if (!subscription.clientId) {
    await prisma.subscription.update({ where: { id }, data: { clientId: client.id } });
  }

  // Émettre le JWT client
  const token = signToken(
    { id: client.id, type: 'client', role: 'client' },
    ENV.JWT_EXPIRES_IN,
  );
  const { passwordHash: _pw, ...clientPublic } = client;

  // subscription.product / subscription.formula sont disponibles grâce au `include`
  const sub = subscription as typeof subscription & {
    product: { name: string; slug: string; category: string } | null;
    formula: { name: string } | null;
  };

  return sendSuccess(res, {
    subscriptionId:    id,
    contractNumber,                                       // null pour santé en attente
    awaitingContract:  isHealthProduct,                   // signal frontend : "en attente validation gestionnaire"
    status:            'ACTIVE',
    paymentMode:       subscription.paymentMode ?? 'once',
    productName:       sub.product?.name ?? '',
    formulaName:       sub.formula?.name ?? '',
    // ── Session auto-login ────────────────────────────────────────────────
    token,
    user:              clientPublic,
    mustChangePassword: client.mustChangePassword,
  }, 'Paiement test confirmé avec succès ✅');
});

/**
 * POST /api/subscriptions/:id/auto-login
 *
 * Appelé par ConfirmationView après redirection Wave (production).
 * Vérifie que la souscription est ACTIVE et a été payée dans les 30 dernières
 * minutes, puis crée/retrouve le client et émet un JWT.
 * Rate-limité à 5 req/15 min/IP via subscriptions.routes.ts.
 */
export const autoLoginAfterPayment = asyncHandler(async (req: Request, res: Response) => {
  const id = String(req.params['id']);

  const subscription = await prisma.subscription.findUnique({
    where:   { id },
    include: {
      product: { select: { name: true } },
      formula: { select: { name: true } },
    },
  });

  if (!subscription) return sendError(res, 'Souscription introuvable', 404);

  const paidStatuses = ['ACTIVE', 'PENDING_PARTNER_VALIDATION'] as const;
  if (!(paidStatuses as readonly string[]).includes(subscription.status))
    return sendError(res, 'Paiement non encore confirmé', 402);

  if (!subscription.paidAt)
    return sendError(res, 'Date de paiement manquante', 400);

  // Fenêtre anti-rejeu : 30 minutes
  if (subscription.paidAt < new Date(Date.now() - 30 * 60 * 1000)) {
    return sendError(
      res,
      'Session expirée. Veuillez vous connecter manuellement.',
      403,
    );
  }

  // Idempotence — si la souscription a déjà un clientId, on réutilise le client
  let clientRecord: any = subscription.clientId
    ? await prisma.client.findUnique({ where: { id: subscription.clientId } })
    : null;

  if (!clientRecord) {
    const result = await findOrCreateClient(
      subscription.subscriberPhone,
      subscription.subscriberName,
      id,
      subscription.activityType,
    );
    clientRecord = result.client;
    await prisma.subscription.update({ where: { id }, data: { clientId: clientRecord.id } });
  }

  const token = signToken(
    { id: clientRecord.id, type: 'client', role: 'client' },
    ENV.JWT_EXPIRES_IN,
  );
  const { passwordHash: _pw, ...clientPublic } = clientRecord;
  const sub = subscription as typeof subscription & {
    product: { name: string } | null;
    formula: { name: string } | null;
  };

  return sendSuccess(res, {
    token,
    user:              clientPublic,
    mustChangePassword: clientRecord.mustChangePassword,
    subscriptionId:    id,
    contractNumber:    subscription.contractNumber,
    status:            subscription.status,
    paymentMode:       subscription.paymentMode ?? 'once',
    productName:       sub.product?.name ?? '',
    formulaName:       sub.formula?.name ?? '',
  }, 'Connexion automatique réussie');
});

/**
 * GET /api/subscriptions/:id/summary
 *
 * Retourne les infos résumées d'une souscription pour la bannière d'activation
 * du dashboard post-paiement. Requiert JWT client valide (ownership check).
 */
export const getSubscriptionSummary = asyncHandler(async (req: any, res: Response) => {
  const id       = String(req.params['id']);
  const clientId = req.user?.id as string;

  const subscription = await prisma.subscription.findFirst({
    where:   { id, clientId },
    include: {
      product:      { select: { name: true, accentColor: true } },
      formula:      { select: { name: true } },
      installments: { orderBy: { monthNumber: 'asc' } },
    },
  });

  if (!subscription) return sendError(res, 'Souscription introuvable', 404);

  const s = subscription as typeof subscription & {
    product:      { name: string; accentColor: string } | null;
    formula:      { name: string } | null;
    installments: Array<{
      monthNumber: number; dueDate: Date; amount: any;
      status: string; paidAt: Date | null;
    }>;
  };

  return sendSuccess(res, {
    id:                 s.id,
    contractNumber:     s.contractNumber,
    status:             s.status,
    paymentMode:        s.paymentMode,
    paidAt:             s.paidAt,
    startDate:          s.startDate,
    endDate:            s.endDate,
    productName:        s.product?.name ?? '',
    accentColor:        s.product?.accentColor ?? '',
    formulaName:        s.formula?.name ?? '',
    effectivePremium:   s.effectivePremium ? Number(s.effectivePremium) : null,
    upfrontAmount:      s.upfrontAmount    ? Number(s.upfrontAmount)    : null,
    installmentCount:   s.installmentCount,
    monthlyInstallment: s.monthlyInstallment ? Number(s.monthlyInstallment) : null,
    installments:       s.installments.map(inst => ({
      monthNumber: inst.monthNumber,
      dueDate:     inst.dueDate,
      amount:      Number(inst.amount),
      status:      inst.status,
      paidAt:      inst.paidAt,
    })),
  });
});

// ── GET /api/subscriptions/:id/contract-pdf — Télécharger le contrat en PDF ──
export const getClientContractPdf = asyncHandler(async (req: any, res: Response) => {
  const id       = String(req.params['id']);
  const clientId = req.user?.id as string;

  const sub = await prisma.subscription.findFirst({
    where:   { id, clientId },
    include: {
      product:  { select: { name: true } },
      formula:  { select: { name: true, guarantees: true } },
    },
  });

  if (!sub)                  return sendError(res, 'Souscription introuvable', 404);
  if (!sub.contractNumber)   return sendError(res, 'Contrat non encore émis', 400);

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
