import { Response } from 'express';

interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

/**
 * Helpers pour des réponses API cohérentes sur tout le projet.
 * Format : { success, message, data?, meta?, errors? }
 */
export const sendSuccess = <T>(
  res: Response,
  data: T,
  message = 'Succès',
  statusCode = 200
): Response => {
  return res.status(statusCode).json({ success: true, message, data });
};

export const sendCreated = <T>(res: Response, data: T, message = 'Créé avec succès'): Response => {
  return sendSuccess(res, data, message, 201);
};

export const sendPaginated = <T>(
  res: Response,
  data: T[],
  meta: PaginationMeta,
  message = 'Succès'
): Response => {
  return res.status(200).json({ success: true, message, data, meta });
};

export const sendNoContent = (res: Response): Response => {
  return res.status(204).send();
};

export const sendError = (
  res: Response,
  message: string,
  statusCode = 500,
  code = 'INTERNAL_ERROR',
  errors?: string[]
): Response => {
  return res.status(statusCode).json({ success: false, message, code, ...(errors && { errors }) });
};
