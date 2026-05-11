import { Router } from 'express';
import { authenticate, requireAdmin } from '../../middleware/auth.middleware';
import { auditAction } from '../../middleware/audit.middleware';
import { multerUpload, uploadProductBanner } from '../upload/upload.controller';
import {
  getAdminStats,
  getDashboardData,
  listContracts,
  getContractDetail,
  listClients,
  getClient,
  listSubscriptions,
  getSubscription,
  getAdminContractPdf,
  updateSubscriptionStatus,
  listProducts,
  createProduct,
  updateProduct,
  toggleProduct,
  listFormulas,
  createFormula,
  updateFormula,
  toggleFormula,
  listClaims,
  getClaim,
  updateClaimStatus,
  assignClaim,
  addClaimNote,
  listPartners,
  getPartner,
  createPartner,
  updatePartner,
  togglePartnerStatus,
  deletePartner,
  setPartnerPassword,
  listPartnerProductAccesses,
  addPartnerProductAccess,
  updatePartnerProductAccess,
  removePartnerProductAccess,
  getReportsOverview,
  listAdminUsers,
  createAdminUser,
  updateAdminUser,
  listHealthPartners,
  getHealthPartner,
  createHealthPartner,
  updateHealthPartner,
  toggleHealthPartner,
  deleteHealthPartner,
  listAuditLogs,
  getAuditLogFacets,
  listProspects,
  getProspectsStats,
  getInstallmentPipeline,
  markInstallmentPaid,
  triggerInstallmentReminder,
  getAdminProfile,
  updateAdminProfile,
  changeAdminPassword,
} from './admin.controller';
import notificationsRoutes from '../notifications/notifications.routes';

const router = Router();

// Toutes les routes admin nécessitent authenticate + requireAdmin
// + journalisation automatique des actions mutantes (POST/PUT/PATCH/DELETE)
router.use(authenticate, requireAdmin, auditAction);

// ── Stats ──────────────────────────────────────────────────────────────────────
router.get('/stats', getAdminStats);
router.get('/dashboard', getDashboardData);

// ── Contrats ───────────────────────────────────────────────────────────────────
router.get('/contracts',     listContracts);
router.get('/contracts/:id', getContractDetail);

// ── Clients ────────────────────────────────────────────────────────────────────
router.get('/clients', listClients);
router.get('/clients/:id', getClient);

// ── Prospects ─────────────────────────────────────────────────────────────────
router.get('/prospects', listProspects);
router.get('/prospects/stats', getProspectsStats);

// ── Souscriptions ──────────────────────────────────────────────────────────────
router.get('/subscriptions',                  listSubscriptions);
router.get('/subscriptions/:id',              getSubscription);
router.get('/subscriptions/:id/contract-pdf', getAdminContractPdf);
router.patch('/subscriptions/:id/status',     updateSubscriptionStatus);

// ── Upload image bannière produit ─────────────────────────────────────────────
router.post('/products/upload-banner', multerUpload.single('image'), uploadProductBanner);

// ── Produits ───────────────────────────────────────────────────────────────────
router.get('/products', listProducts);
router.post('/products', createProduct);
router.put('/products/:id', updateProduct);
router.patch('/products/:id/toggle', toggleProduct);

// ── Formules ───────────────────────────────────────────────────────────────────
router.get('/formulas', listFormulas);
router.post('/formulas', createFormula);
router.put('/formulas/:id', updateFormula);
router.patch('/formulas/:id/toggle', toggleFormula);

// ── Sinistres ──────────────────────────────────────────────────────────────────
router.get('/claims', listClaims);
router.get('/claims/:id', getClaim);
router.patch('/claims/:id/status', updateClaimStatus);
router.patch('/claims/:id/assign', assignClaim);
router.post('/claims/:id/notes', addClaimNote);

// ── Partenaires ────────────────────────────────────────────────────────────────
router.get('/partners',           listPartners);
router.get('/partners/:id',       getPartner);
router.post('/partners',          createPartner);
router.put('/partners/:id',       updatePartner);
router.patch('/partners/:id/toggle', togglePartnerStatus);
router.delete('/partners/:id',             deletePartner);
router.post('/partners/:id/set-password',  setPartnerPassword);

// ── Accès produits distributeur ────────────────────────────────────────────────
router.get('/partners/:id/product-accesses',                  listPartnerProductAccesses);
router.post('/partners/:id/product-accesses',                 addPartnerProductAccess);
router.patch('/partners/:id/product-accesses/:productId',     updatePartnerProductAccess);
router.delete('/partners/:id/product-accesses/:productId',    removePartnerProductAccess);

// ── Rapports ───────────────────────────────────────────────────────────────────
router.get('/reports/overview', getReportsOverview);

// ── Utilisateurs admin ────────────────────────────────────────────────────────
router.get('/users', listAdminUsers);
router.post('/users', createAdminUser);
router.patch('/users/:id', updateAdminUser);

// ── Gestionnaires santé ────────────────────────────────────────────────────────
router.get('/health-partners',                listHealthPartners);
router.get('/health-partners/:id',            getHealthPartner);
router.post('/health-partners',               createHealthPartner);
router.put('/health-partners/:id',            updateHealthPartner);
router.patch('/health-partners/:id/toggle',   toggleHealthPartner);
router.delete('/health-partners/:id',         deleteHealthPartner);

// ── Journal d'activité (audit logs) ───────────────────────────────────────────
router.get('/audit-logs',        listAuditLogs);
router.get('/audit-logs/facets', getAuditLogFacets);

// ── Notifications ─────────────────────────────────────────────────────────────
router.use('/notifications', notificationsRoutes);

// ── Pipeline versements échelonnés ────────────────────────────────────────────
router.get('/installments',                        getInstallmentPipeline);
router.patch('/installments/:id/mark-paid',        markInstallmentPaid);
router.post('/installments/:id/remind',            triggerInstallmentReminder);

// ── Profil admin connecté ─────────────────────────────────────────────────────
router.get('/profil',                  getAdminProfile);
router.patch('/profil',                updateAdminProfile);
router.post('/profil/change-password', changeAdminPassword);

export default router;
