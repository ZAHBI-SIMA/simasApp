import { Router } from 'express';
import { authenticate, requirePartenaire } from '../../middleware/auth.middleware';
import {
  getStats,
  getDashboardCharts,
  listSubscriptions,
  listProspects,
  getSubscription,
  issueContract,
  listCotations,
  listContrats,
  listClaims,
  getClaimDetail,
  listClients,
  getClientDetail,
  getPartenaireContractPdf,
  getProfile,
  updateProfile,
  changePassword,
  listDistributeurPending,
  validateDistributeurContract,
  rejectDistributeurContract,
} from './partenaire.controller';
import notificationsRoutes from './notifications.routes';

const router = Router();

router.use(authenticate, requirePartenaire);

// ── Notifications ─────────────────────────────────────────────────────────────
router.use('/notifications', notificationsRoutes);

// ── Stats globales ────────────────────────────────────────────────────────────
router.get('/stats',  getStats);
router.get('/charts', getDashboardCharts);

// ── Prospects ─────────────────────────────────────────────────────────────────
router.get('/prospects', listProspects);

// ── Cotations (ACTIVE sans contrat) ──────────────────────────────────────────
router.get('/cotations', listCotations);

// ── Contrats (ACTIVE avec contrat émis) ──────────────────────────────────────
router.get('/contrats', listContrats);

// ── Sinistres santé ───────────────────────────────────────────────────────────
router.get('/sinistres',     listClaims);
router.get('/sinistres/:id', getClaimDetail);

// ── Clients santé ─────────────────────────────────────────────────────────────
router.get('/clients',     listClients);
router.get('/clients/:id', getClientDetail);

// ── Contrats distributeur en attente de validation ───────────────────────────
router.get('/distributeur-pending',                          listDistributeurPending);
router.post('/distributeur-pending/:id/validate',            validateDistributeurContract);
router.post('/distributeur-pending/:id/reject',              rejectDistributeurContract);

// ── Souscriptions santé (endpoint générique conservé) ────────────────────────
router.get('/subscriptions',                        listSubscriptions);
router.get('/subscriptions/:id',                    getSubscription);
router.get('/subscriptions/:id/contract-pdf',       getPartenaireContractPdf);
router.post('/subscriptions/:id/issue-contract',    issueContract);

// ── Profil partenaire ─────────────────────────────────────────────────────────
router.get('/profil',                  getProfile);
router.patch('/profil',                updateProfile);
router.post('/profil/change-password', changePassword);

export default router;
