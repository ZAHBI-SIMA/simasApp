import { Router, raw } from 'express';
import {
  createSubscription,
  handleWaveWebhook,
  testConfirmPayment,
} from './subscriptions.controller';

const router = Router();

// ── POST /api/subscriptions — Créer une souscription (publique) ────────────────
router.post('/', createSubscription);

// ── POST /api/subscriptions/wave-webhook — Notification de paiement Wave ─────
// IMPORTANT : on utilise `raw()` pour conserver le body brut nécessaire à la
// vérification HMAC. Le rawBody est attaché à `req.body` (Buffer).
router.post(
  '/wave-webhook',
  raw({ type: 'application/json', limit: '50kb' }),
  handleWaveWebhook,
);

// ── POST /api/subscriptions/:id/test-confirm — Simulation paiement (hors prod) ─
router.post('/:id/test-confirm', testConfirmPayment);

export default router;
