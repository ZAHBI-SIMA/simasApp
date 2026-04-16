/**
 * Classe d'erreur applicative centralisée.
 * Permet de distinguer les erreurs métier (AppError) des erreurs inattendues (Error).
 */
export class AppError extends Error {
  public readonly statusCode: number;
  public readonly code: string;
  public readonly isOperational: boolean;

  constructor(message: string, statusCode = 500, code = 'INTERNAL_ERROR') {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }

  // ── Factories ──────────────────────────────────────────────────────────────

  static badRequest(message: string, code = 'BAD_REQUEST') {
    return new AppError(message, 400, code);
  }

  static unauthorized(message = 'Non autorisé') {
    return new AppError(message, 401, 'UNAUTHORIZED');
  }

  static forbidden(message = 'Accès refusé') {
    return new AppError(message, 403, 'FORBIDDEN');
  }

  static notFound(resource = 'Ressource') {
    return new AppError(`${resource} introuvable`, 404, 'NOT_FOUND');
  }

  static conflict(message: string) {
    return new AppError(message, 409, 'CONFLICT');
  }

  static unprocessable(message: string) {
    return new AppError(message, 422, 'UNPROCESSABLE_ENTITY');
  }

  static internal(message = 'Erreur interne du serveur') {
    return new AppError(message, 500, 'INTERNAL_ERROR');
  }
}
