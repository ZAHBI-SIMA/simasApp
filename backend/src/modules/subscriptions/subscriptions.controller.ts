import { Request, Response } from 'express';
import { prisma } from '../../config/database';
import { asyncHandler } from '../../shared/asyncHandler';
import { sendSuccess, sendCreated, sendError } from '../../shared/response';
import { body, validationResult } from 'express-validator';
import { Decimal } from '@prisma/client/runtime/library';
import type { ActivityClass, SubscriptionStatus } from '@prisma/client';
import { createCheckoutSession, verifyWebhookSignature, WaveServiceError } from './wave.service';
import { ENV } from '../../config/env';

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
  await body('option1').isBoolean().run(req);
  await body('option2DailyAmount').optional().isNumeric().run(req);

  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return sendError(res, 'Données invalides', 400);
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

    // ── Mode test (WAVE_API_KEY non configurée) ──────────────────────────
    if (!ENV.WAVE_API_KEY) {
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

  const subscription = await prisma.subscription.findUnique({ where: { id: clientReference } });
  if (!subscription) {
    return sendSuccess(res, { received: true, ignored: 'unknown subscription' });
  }

  if (eventType === 'checkout.session.completed' || data.payment_status === 'succeeded') {
    const paidAt = new Date();

    await prisma.subscription.update({
      where: { id: clientReference },
      data: {
        status:              'ACTIVE',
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
      product: { select: { name: true, slug: true } },
      formula: { select: { name: true } },
    },
  });

  if (!subscription)                          return sendError(res, 'Souscription introuvable', 404);
  if (subscription.status === 'ACTIVE')       return sendError(res, 'Souscription déjà active', 400);
  if (subscription.status === 'NOT_ELIGIBLE') return sendError(res, 'Souscription non éligible', 400);

  const paidAt = new Date();

  // Numéro de contrat test — format SIM-AAAAMMJJ-XXXXXX
  const datePart = paidAt.toISOString().slice(0, 10).replace(/-/g, '');
  const randPart = Math.random().toString(36).slice(2, 8).toUpperCase();
  const contractNumber = `SIM-${datePart}-${randPart}`;

  await prisma.subscription.update({
    where: { id },
    data: {
      status:        'ACTIVE',
      waveStatus:    'success',
      paidAt,
      startDate:     paidAt,
      endDate:       new Date(paidAt.getFullYear() + 1, paidAt.getMonth(), paidAt.getDate()),
      contractNumber,
    },
  });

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

  // subscription.product / subscription.formula sont disponibles grâce au `include`
  const sub = subscription as typeof subscription & {
    product: { name: string; slug: string } | null;
    formula: { name: string } | null;
  };

  return sendSuccess(res, {
    subscriptionId: id,
    contractNumber,
    status:         'ACTIVE',
    paymentMode:    subscription.paymentMode ?? 'once',
    productName:    sub.product?.name ?? '',
    formulaName:    sub.formula?.name ?? '',
  }, 'Paiement test confirmé avec succès ✅');
});
