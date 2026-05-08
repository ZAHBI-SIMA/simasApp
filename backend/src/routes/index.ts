import { Router } from 'express';
import authRoutes from '../modules/auth/auth.routes';
import productsRoutes from '../modules/products/products.routes';
import adminRoutes from '../modules/admin/admin.routes';
import healthRoutes from '../modules/health/health.routes';
import subscriptionsRoutes from '../modules/subscriptions/subscriptions.routes';
import clientRoutes from '../modules/client/client.routes';
import gestionnaireRoutes from '../modules/gestionnaire/gestionnaire.routes';
import partenaireRoutes from '../modules/partenaire/partenaire.routes';
import distributeurRoutes from '../modules/distributeur/distributeur.routes';

const router = Router();

// ── Auth (client + admin) ────────────────────────────────────────────────────
router.use('/auth', authRoutes);

// ── Phase 1 : Produits & Formules ────────────────────────────────────────────
router.use('/products', productsRoutes);

// ── Analyse Santé avec IA ────────────────────────────────────────────────────
router.use('/health', healthRoutes);

// ── Phase 2 : Souscriptions, Éligibilité, Wave ───────────────────────────────
router.use('/subscriptions', subscriptionsRoutes);

// ── Phase 3 : Espace Client ──────────────────────────────────────────────────
router.use('/client', clientRoutes);

// ── Phase 4 : Back-office Admin ──────────────────────────────────────────────
router.use('/admin', adminRoutes);

// ── Portail Gestionnaire interne (RelaxSanté) ────────────────────────────────
router.use('/gestionnaire', gestionnaireRoutes);

// ── Portail Partenaire externe (RelaxSanté) ───────────────────────────────────
router.use('/partenaire', partenaireRoutes);

// ── Portail Distributeur ──────────────────────────────────────────────────────
router.use('/distributeur', distributeurRoutes);

export default router;
