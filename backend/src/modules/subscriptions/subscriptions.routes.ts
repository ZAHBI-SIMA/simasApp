import { Router } from 'express';
import { createSubscription } from './subscriptions.controller';

const router = Router();

// ── POST /api/subscriptions — Créer une souscription (publique) ────────────────
router.post('/', createSubscription);

export default router;
