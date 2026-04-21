import { Router } from 'express';
import { body, validationResult } from 'express-validator';
import { analyzeHealthResponse } from './health.controller';

const router = Router();

/**
 * POST /api/health/analyze
 * Analyser les réponses du questionnaire santé
 */
router.post(
  '/analyze',
  [
    body('age').isInt({ min: 0, max: 150 }).withMessage('L\'âge doit être entre 0 et 150'),
    body('gender').isIn(['M', 'F', 'Other']).withMessage('Genre invalide'),
    body('conditions').isArray().optional(),
    body('eligibilityStatus').isIn(['eligible', 'eligible_with_surcharge', 'not_guaranteed', 'excluded']).withMessage('Statut invalide'),
  ],
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }
    next();
  },
  analyzeHealthResponse
);

export default router;
