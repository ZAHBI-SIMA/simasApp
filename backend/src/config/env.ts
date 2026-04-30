import { z } from 'zod';
import dotenv from 'dotenv';

// Load .env first
dotenv.config();

// Load .env.local to override (for local secrets)
dotenv.config({ path: '.env.local' });

/**
 * Validation fail-fast des variables d'environnement.
 * Le serveur refuse de démarrer si une variable critique est manquante.
 */
const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().default(3000),

  // Base de données
  DATABASE_URL: z.string().min(1, 'DATABASE_URL est obligatoire'),

  // JWT
  JWT_SECRET: z
    .string()
    .min(32, 'JWT_SECRET doit contenir au moins 32 caractères pour la sécurité'),
  JWT_EXPIRES_IN: z.string().default('24h'),
  JWT_ADMIN_EXPIRES_IN: z.string().default('8h'),

  // Sécurité
  BCRYPT_ROUNDS: z.coerce.number().min(10).max(14).default(12),

  // CORS
  CORS_ORIGIN: z.string().default('http://localhost:5173'),

  // AWS S3
  AWS_REGION: z.string().optional(),
  AWS_ACCESS_KEY_ID: z.string().optional(),
  AWS_SECRET_ACCESS_KEY: z.string().optional(),
  S3_BUCKET_NAME: z.string().optional(),

  // Wave CI
  WAVE_API_URL: z.string().default('https://api.wave.com/v1'),
  WAVE_API_KEY: z.string().optional(),
  WAVE_HMAC_SECRET: z.string().optional(),

  // URLs publiques (success_url / error_url Wave, callbacks)
  API_URL: z.string().default('http://localhost:3000'),
  FRONTEND_URL: z.string().default('http://localhost:5173'),

  // Notifications
  SMS_GATEWAY_URL: z.string().optional(),
  SMS_GATEWAY_API_KEY: z.string().optional(),
  SENDGRID_API_KEY: z.string().optional(),
  SENDGRID_FROM_EMAIL: z.string().optional(),
  WHATSAPP_API_URL: z.string().optional(),
  WHATSAPP_API_TOKEN: z.string().optional(),

  // Logging
  LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace']).default('info'),

  // Firebase Admin (service account JSON sérialisé en une ligne)
  FIREBASE_SERVICE_ACCOUNT_JSON: z.string().optional(),
});

const result = envSchema.safeParse(process.env);

if (!result.success) {
  console.error('❌ Variables d\'environnement invalides :');
  result.error.issues.forEach((issue) => {
    console.error(`  • ${issue.path.join('.')}: ${issue.message}`);
  });
  process.exit(1);
}

export const ENV = result.data;
export type Env = typeof ENV;
