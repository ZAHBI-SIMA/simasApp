import { Request, Response } from 'express';
import { asyncHandler } from '../../shared/asyncHandler';
import { sendSuccess } from '../../shared/response';
import { healthAIService } from './health-ai.service';
import { logger } from '../../shared/logger';

/**
 * POST /api/health/analyze
 * Analyser les réponses du questionnaire santé avec l'IA
 */
export const analyzeHealthResponse = asyncHandler(async (req: Request, res: Response) => {
  const { conditions, age, gender, hasOtherConditions, eligibilityStatus, surchargeRate } = req.body;

  logger.info('Analyze health response request', {
    conditions: conditions?.length || 0,
    age,
    gender,
  });

  const analysis = await healthAIService.analyzeHealthResponse({
    conditions: conditions || [],
    age: parseInt(age),
    gender,
    hasOtherConditions: Boolean(hasOtherConditions),
    eligibilityStatus,
    surchargeRate: surchargeRate ? parseInt(surchargeRate) : undefined,
  });

  sendSuccess(res, analysis, 'Analyse complétée avec succès');
});
