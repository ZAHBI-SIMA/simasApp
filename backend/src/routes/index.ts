import { Router } from 'express';
import authRoutes from '../modules/auth/auth.routes';

const router = Router();

// ── Auth (client + admin) ────────────────────────────────────────────────────
router.use('/auth', authRoutes);

// ── Phase 1 : Produits & Formules (à venir) ──────────────────────────────────
// router.use('/products', productsRoutes);

// ── Phase 2 : Souscriptions, Éligibilité, Wave ───────────────────────────────
// router.use('/subscriptions', subscriptionsRoutes);
// router.use('/payments', paymentsRoutes);

// ── Phase 3 : Espace Client ──────────────────────────────────────────────────
// router.use('/client', clientRoutes);

// ── Phase 4 : Back-office Admin ──────────────────────────────────────────────
// router.use('/admin', adminRoutes);

export default router;
