import { Router } from 'express';
import {
  listProducts,
  getProductBySlug,
  getFormula,
  getHealthPathologies,
  assessHealthRisk,
} from './products.controller';

const router = Router();

// Routes publiques (pas d'authentification requise)
router.get('/', listProducts);
router.get('/formula/:id', getFormula);
router.get('/:slug/pathologies', getHealthPathologies);
router.post('/:slug/assess-risk', assessHealthRisk);
router.get('/:slug', getProductBySlug);

export default router;
