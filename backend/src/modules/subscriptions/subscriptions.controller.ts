import { Request, Response } from 'express';
import { prisma } from '../../config/database';
import { asyncHandler } from '../../shared/asyncHandler';
import { sendSuccess, sendError } from '../../shared/response';
import { body, validationResult } from 'express-validator';
import { Decimal } from '@prisma/client/runtime/library';
import type { ActivityClass, SubscriptionStatus } from '@prisma/client';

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
    return sendError(res, 400, 'Données invalides', errors.array());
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
  } = req.body;

  const isHealthProduct = Array.isArray(healthInsuredPersons) && healthInsuredPersons.length > 0;

  try {
    // ── Vérifier que la formule existe ────────────────────────────────────
    const formula = await prisma.formula.findUnique({
      where: { id: formulaId },
      include: { product: true },
    });

    if (!formula) {
      return sendError(res, 404, 'Formule non trouvée');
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
        premiumPaid: isEligible ? new Decimal(totalPremium) : null,
        premiumFrequency: 'annual',
      },
    });

    // ── Déterminer l'étape suivante ───────────────────────────────────────
    let nextStatus: SubscriptionStatus = 'PENDING_PAYMENT';
    let waveRedirectUrl = '';

    if (!isEligible) {
      // Non éligible — dossier fermé
      nextStatus = 'NOT_ELIGIBLE';
      waveRedirectUrl = ''; // Pas de redirection
      return sendSuccess(res, 200, {
        subscriptionId: subscription.id,
        waveRedirectUrl,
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
      return sendSuccess(res, 200, {
        subscriptionId: subscription.id,
        waveRedirectUrl,
        status: nextStatus,
        message: 'Souscription en attente de validation médicale',
      });
    }

    // Éligible et pret pour paiement — générer l'URL Wave
    // TODO: Intégrer le vrai SDK Wave pour générer l'URL
    waveRedirectUrl = generateWaveRedirectUrl(subscription.id, wavePhone, totalPremium);

    sendSuccess(res, 201, {
      subscriptionId: subscription.id,
      waveRedirectUrl,
      status: nextStatus,
    });
  } catch (error: any) {
    console.error('Erreur création souscription:', error);
    sendError(res, 500, 'Erreur lors de la création de la souscription', error.message);
  }
});

/**
 * Générer une URL de redirection Wave (temporaire)
 * TODO: À remplacer par l'intégration réelle du SDK Wave
 */
function generateWaveRedirectUrl(subscriptionId: string, phoneNumber: string, amount: number): string {
  // Format temporaire pour développement
  // À remplacer par : new WaveClient().generateCheckoutUrl(...)
  const baseUrl = process.env.WAVE_API_URL || 'https://app.wave.ci/checkout';
  const params = new URLSearchParams({
    reference: subscriptionId,
    phone: phoneNumber,
    amount: Math.round(amount).toString(),
    description: 'Prime d\'assurance SimasApp',
    callback: `${process.env.API_URL || 'http://localhost:3000'}/api/subscriptions/wave-callback`,
  });
  return `${baseUrl}?${params.toString()}`;
}
