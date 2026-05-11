import { Response } from 'express';
import { asyncHandler } from '../../shared/asyncHandler';
import { sendSuccess, sendNoContent } from '../../shared/response';
import { AppError } from '../../shared/errors';
import { notificationsService } from '../notifications/notifications.service';
import { AuthRequest } from '../../types';

/**
 * GET /api/gestionnaire/notifications
 * Récupère les notifications du gestionnaire connecté.
 * Le gestionnaire est stocké en tant qu'AdminUser → son id est un adminId valide.
 */
export const getNotifications = asyncHandler(async (req: AuthRequest, res: Response) => {
  const gestionnaireId = req.user!.id;
  const limit  = Math.min(Number(req.query.limit)  || 20, 100);
  const offset = Number(req.query.offset) || 0;

  const result = await notificationsService.getNotifications(gestionnaireId, limit, offset);
  sendSuccess(res, result, 'Notifications récupérées');
});

/**
 * GET /api/gestionnaire/notifications/unread/count
 */
export const getUnreadCount = asyncHandler(async (req: AuthRequest, res: Response) => {
  const gestionnaireId = req.user!.id;
  const count = await notificationsService.getUnreadCount(gestionnaireId);
  sendSuccess(res, { unread: count }, 'Compteur récupéré');
});

/**
 * PATCH /api/gestionnaire/notifications/:id/read
 */
export const markNotificationAsRead = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const gestionnaireId = req.user!.id;

  const notification = await notificationsService.getNotification(id);
  if (!notification) throw AppError.notFound('Notification introuvable');
  if (notification.adminId !== gestionnaireId) throw AppError.forbidden();

  const updated = await notificationsService.markAsRead(id);
  sendSuccess(res, updated, 'Notification marquée comme lue');
});

/**
 * PATCH /api/gestionnaire/notifications/mark-all-read
 */
export const markAllNotificationsAsRead = asyncHandler(async (req: AuthRequest, res: Response) => {
  const gestionnaireId = req.user!.id;
  await notificationsService.markAllAsRead(gestionnaireId);
  sendNoContent(res);
});

/**
 * DELETE /api/gestionnaire/notifications/:id
 */
export const deleteNotification = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const gestionnaireId = req.user!.id;

  const notification = await notificationsService.getNotification(id);
  if (!notification) throw AppError.notFound('Notification introuvable');
  if (notification.adminId !== gestionnaireId) throw AppError.forbidden();

  await notificationsService.deleteNotification(id);
  sendNoContent(res);
});

/**
 * DELETE /api/gestionnaire/notifications
 */
export const deleteAllNotifications = asyncHandler(async (req: AuthRequest, res: Response) => {
  const gestionnaireId = req.user!.id;
  await notificationsService.deleteAllNotifications(gestionnaireId);
  sendNoContent(res);
});
