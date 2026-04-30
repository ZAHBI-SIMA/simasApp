import { Router, raw } from 'express';
import { createSubscription, handleWaveWebhook } from './subscriptions.controller';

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

export default router;
