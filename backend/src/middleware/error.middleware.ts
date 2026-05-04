import { Request, Response, NextFunction } from 'express';
import { AppError } from '../shared/errors';
import logger from '../shared/logger';

/**
 * Handler 404 — route inconnue
 */
export const notFound = (req: Request, res: Response): void => {
  res.status(404).json({
    success: false,
    message: `Route introuvable : ${req.method} ${req.originalUrl}`,
    code: 'NOT_FOUND',
  });
};

/**
 * Error handler global Express (4 paramètres obligatoires).
 * Toutes les erreurs throwées dans les controllers arrivent ici via asyncHandler.
 */
export const errorHandler = (
  err: Error,
  req: Request,
  res: Response,
  _next: NextFunction
): void => {
  // Erreur métier connue (AppError)
  if (err instanceof AppError && err.isOperational) {
    logger.warn({ err, path: req.path, method: req.method }, err.message);
    res.status(err.statusCode).json({
      success: false,
      message: err.message,
      code: err.code,
    });
    return;
  }

  // Erreur de connexion DB (Prisma ne peut pas joindre PostgreSQL)
  if (
    err.constructor.name === 'PrismaClientInitializationError' ||
    err.constructor.name === 'PrismaClientRustPanicError'
  ) {
    logger.error({ err }, 'Base de données indisponible');
    res.status(503).json({
      success: false,
      message: 'Base de données indisponible',
      code: 'DB_UNAVAILABLE',
    });
    return;
  }

  // Erreur de validation Prisma
  if (err.constructor.name === 'PrismaClientKnownRequestError') {
    const prismaErr = err as unknown as { code: string; meta?: { target?: string[] } };

    if (prismaErr.code === 'P2002') {
      const field = prismaErr.meta?.target?.[0] ?? 'champ';
      logger.warn({ err }, 'Contrainte unique violée');
      res.status(409).json({
        success: false,
        message: `Ce ${field} est déjà utilisé`,
        code: 'CONFLICT',
      });
      return;
    }

    if (prismaErr.code === 'P2025') {
      res.status(404).json({
        success: false,
        message: 'Ressource introuvable',
        code: 'NOT_FOUND',
      });
      return;
    }
  }

  // Erreur inattendue — ne jamais exposer les détails en production
  logger.error({ err, path: req.path, method: req.method }, 'Erreur inattendue');

  res.status(500).json({
    success: false,
    message:
      process.env.NODE_ENV === 'production'
        ? 'Erreur interne du serveur'
        : err.message,
    code: 'INTERNAL_ERROR',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
};
