import pino from 'pino';

/**
 * Logger structuré avec Pino.
 * En dev : sortie lisible (pino-pretty).
 * En prod : JSON — compatible avec Datadog, CloudWatch, etc.
 *
 * Usage :
 *   import logger from '@/shared/logger'
 *   logger.info({ userId }, 'Connexion réussie')
 *   logger.error({ err }, 'Erreur inattendue')
 */
const logger = pino({
  level: process.env.LOG_LEVEL || 'info',
  ...(process.env.NODE_ENV !== 'production' && {
    transport: {
      target: 'pino-pretty',
      options: {
        colorize: true,
        translateTime: 'SYS:HH:MM:ss',
        ignore: 'pid,hostname',
      },
    },
  }),
  base: {
    app: 'simas-api',
    env: process.env.NODE_ENV,
  },
  redact: ['req.headers.authorization', 'body.password', 'body.passwordHash'],
});

export default logger;
