import { Router, raw } from 'express';
import rateLimit from 'express-rate-limit';
import {
  createSubscription,
  handleWaveWebhook,
  testConfirmPayment,
  autoLoginAfterPayment,
  getSubscriptionSummary,
  getClientContractPdf,
} from './subscriptions.controller';
import { authenticate } from '../../middleware/auth.middleware';
import { subDocUpload, uploadSubscriptionDoc } from '../upload/upload.controller';

const router = Router();

// ── Rate-limiter auto-login (5 req / 15 min / IP) ────────────────────────────
const autoLoginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max:      5,
  standardHeaders: true,
  legacyHeaders:   false,
  message: { success: false, message: 'Trop de tentatives, réessayez dans 15 min.' },
});

// ── POST /api/subscriptions/upload-doc — Téléverser un document de souscription ─
// Doit être AVANT la route `/:id/...` pour ne pas être capturée par le param :id
router.post('/upload-doc', subDocUpload.single('file'), uploadSubscriptionDoc);

// ── POST /api/subscriptions — Créer une souscription (publique) ───────────────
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

// ── POST /api/subscriptions/:id/auto-login — Auto-login post-Wave (production) ─
router.post('/:id/auto-login', autoLoginLimiter, autoLoginAfterPayment);

// ── GET /api/subscriptions/:id/summary — Résumé souscription (client auth) ───
router.get('/:id/summary', authenticate, getSubscriptionSummary);

// ── GET /api/subscriptions/:id/contract-pdf — Télécharger contrat PDF ────────
router.get('/:id/contract-pdf', authenticate, getClientContractPdf);

export default router;
