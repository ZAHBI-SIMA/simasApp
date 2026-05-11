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
  getProfile,
  updateProfile,
  changePassword,
} from './distributeur.controller';
import notificationsRoutes from './notifications.routes';

const router = Router();

router.use(authenticate, requireDistributeur);

// ── Notifications ─────────────────────────────────────────────────────────────
router.use('/notifications', notificationsRoutes);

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

// ── Profil ────────────────────────────────────────────────────────────────────
router.get('/profil',                  getProfile);
router.patch('/profil',                updateProfile);
router.post('/profil/change-password', changePassword);

export default router;
