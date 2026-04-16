import { Router } from 'express';
import { listProducts, getProductBySlug, getFormula } from './products.controller';

const router = Router();

// Routes publiques (pas d'authentification requise)
router.get('/', listProducts);
router.get('/formula/:id', getFormula);
router.get('/:slug', getProductBySlug);

export default router;
