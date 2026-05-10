import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware';
import { requireDistributeur } from '../../middleware/auth.middleware';
import {
  getStats,
  getDashboardCharts,
  listAccessibleProducts,
  createSubscription,
  listSouscriptions,
  listContrats,
  listClients,
} from './distributeur.controller';

const router = Router();

router.use(authenticate, requireDistributeur);

// ── Stats & graphiques ────────────────────────────────────────────────────────
router.get('/stats',    getStats);
router.get('/charts',   getDashboardCharts);

// ── Produits accessibles ───────────────────────────────────────────────────────
router.get('/products', listAccessibleProducts);

// ── Souscriptions (toutes, filtrées par distributeurId) ───────────────────────
router.get('/souscriptions',  listSouscriptions);
router.post('/souscriptions', createSubscription);

// ── Contrats actifs uniquement ────────────────────────────────────────────────
router.get('/contrats', listContrats);

// ── Clients ───────────────────────────────────────────────────────────────────
router.get('/clients',  listClients);

export default router;
