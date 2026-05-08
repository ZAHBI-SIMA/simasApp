import { Response, NextFunction } from 'express';
import { verifyToken } from '../modules/auth/auth.service';
import { AppError } from '../shared/errors';
import { AuthRequest } from '../types';

/**
 * Vérifie le JWT Bearer et attache req.user.
 * Throw 401 si token absent ou invalide.
 */
export const authenticate = (req: AuthRequest, res: Response, next: NextFunction): void => {
  const authHeader = req.headers.authorization;

  if (!authHeader?.startsWith('Bearer ')) {
    throw AppError.unauthorized('Token manquant ou invalide');
  }

  const token = authHeader.split(' ')[1];

  try {
    req.user = verifyToken(token);
    next();
  } catch {
    throw AppError.unauthorized('Token expiré ou invalide');
  }
};

/**
 * Vérifie que l'utilisateur a l'un des rôles autorisés.
 * À utiliser après authenticate.
 */
export const authorize = (...roles: string[]) => {
  return (req: AuthRequest, _res: Response, next: NextFunction): void => {
    if (!req.user || !roles.includes(req.user.role)) {
      throw AppError.forbidden();
    }
    next();
  };
};

/**
 * Guard spécifique admin (type === 'admin' dans le JWT).
 */
export const requireAdmin = (req: AuthRequest, _res: Response, next: NextFunction): void => {
  if (!req.user || req.user.type !== 'admin') {
    throw AppError.forbidden('Accès réservé aux administrateurs');
  }
  next();
};

/**
 * Guard spécifique client.
 */
export const requireClient = (req: AuthRequest, _res: Response, next: NextFunction): void => {
  if (!req.user || req.user.type !== 'client') {
    throw AppError.forbidden('Accès réservé aux clients');
  }
  next();
};

/**
 * Guard spécifique gestionnaire santé interne (portail RelaxSanté).
 */
export const requireGestionnaire = (req: AuthRequest, _res: Response, next: NextFunction): void => {
  if (!req.user || req.user.type !== 'gestionnaire') {
    throw AppError.forbidden('Accès réservé aux gestionnaires santé');
  }
  next();
};

/**
 * Guard spécifique gestionnaire santé externe (entreprises RelaxSanté).
 */
export const requirePartenaire = (req: AuthRequest, _res: Response, next: NextFunction): void => {
  if (!req.user || req.user.type !== 'partenaire') {
    throw AppError.forbidden('Accès réservé aux gestionnaires santé');
  }
  next();
};

/**
 * Guard spécifique partenaire distributeur.
 */
export const requireDistributeur = (req: AuthRequest, _res: Response, next: NextFunction): void => {
  if (!req.user || req.user.type !== 'distributeur') {
    throw AppError.forbidden('Accès réservé aux partenaires distributeurs');
  }
  next();
};
