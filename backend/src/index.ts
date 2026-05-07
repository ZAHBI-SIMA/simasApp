import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import compression from 'compression';
import path from 'path';
import { connectDB } from './config/database';
import { ENV } from './config/env';
import routes from './routes';
import { errorHandler, notFound } from './middleware/error.middleware';
import logger from './shared/logger';
import { startRemindersScheduler } from './modules/notifications/reminders.scheduler';

const app = express();

// ── Fichiers statiques (images uploadées) ─────────────────────────────────────
app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

// ── Sécurité ─────────────────────────────────────────────────────────────────
app.use(helmet());
app.use(
  cors({
    origin: ENV.CORS_ORIGIN.split(','),
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

// ── Rate Limiting ─────────────────────────────────────────────────────────────
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Trop de requêtes, réessayez plus tard' },
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: ENV.NODE_ENV === 'production' ? 10 : 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Trop de tentatives de connexion, réessayez dans 15 min' },
});

app.use('/api', globalLimiter);
app.use('/api/auth', authLimiter);

// ── Performance ───────────────────────────────────────────────────────────────
app.use(compression());

// ── Parsing ───────────────────────────────────────────────────────────────────
// Limite à 5 MB pour supporter les payloads de souscription avec signature
// PNG en base64 (~100-200 KB) + données santé multi-assurés.
// Le webhook Wave utilise sa propre instance `raw()` avec une limite de 50 KB.
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true, limit: '5mb' }));

// ── Health check ──────────────────────────────────────────────────────────────
app.get('/health', (_req, res) => {
  res.json({
    status: 'OK',
    env: ENV.NODE_ENV,
    timestamp: new Date().toISOString(),
  });
});

// ── Routes API ────────────────────────────────────────────────────────────────
app.use('/api', routes);

// ── Error Handling ────────────────────────────────────────────────────────────
app.use(notFound);
app.use(errorHandler);

// ── Start ─────────────────────────────────────────────────────────────────────
const start = async () => {
  await connectDB();
  app.listen(ENV.PORT, () => {
    logger.info({ port: ENV.PORT, env: ENV.NODE_ENV }, '🚀 SIMAS API démarrée');
  });

  // Planificateur de relances paiements échelonnés
  // — J-7 : rappel email + WhatsApp à 08h00
  // — J+1 : suspension contrat + notification à 09h00
  if (ENV.NODE_ENV !== 'test') {
    startRemindersScheduler();
  }
};

start();

export default app;
