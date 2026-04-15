import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { connectDB } from './config/database';
import { ENV } from './config/env';
import routes from './routes';
import { errorHandler, notFound } from './middleware/error.middleware';

const app = express();

// Sécurité
app.use(helmet());
app.use(cors({
  origin: ENV.CORS_ORIGIN,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

// Rate limiting (protection brute force)
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100,
  message: { success: false, message: 'Trop de requêtes, réessayez plus tard' },
});
app.use('/api', limiter);

// Auth rate limiting (plus strict)
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { success: false, message: 'Trop de tentatives de connexion' },
});
app.use('/api/auth', authLimiter);

// Parsing
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api', routes);

// Health check
app.get('/health', (_req, res) => {
  res.json({ status: 'OK', env: ENV.NODE_ENV });
});

// Gestion des erreurs
app.use(notFound);
app.use(errorHandler);

// Démarrage
const start = async () => {
  await connectDB();
  app.listen(ENV.PORT, () => {
    console.log(`Serveur démarré sur le port ${ENV.PORT} [${ENV.NODE_ENV}]`);
  });
};

start();

export default app;
