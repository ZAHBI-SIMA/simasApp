import { Response } from 'express';
import { prisma } from '../../config/database';
import { asyncHandler } from '../../shared/asyncHandler';
import { sendSuccess } from '../../shared/response';
import { AppError } from '../../shared/errors';
import { parsePagination, AuthRequest } from '../../types';

/**
 * GET /api/distributeur/notifications
 * Récupère toutes les notifications du distributeur connecté
 */
export const getNotifications = asyncHandler(async (req: AuthRequest, res: Response) => {
  const distributeurId = req.user?.id;
  if (!distributeurId) throw AppError.unauthorized('Distributeur ID not found in token');

  const { skip, take } = parsePagination(req.query);

  const [data, total] = await Promise.all([
    prisma.distributeurNotification.findMany({
      where: { distributeurId },
      orderBy: { createdAt: 'desc' },
      skip,
      take,
    }),
    prisma.distributeurNotification.count({ where: { distributeurId } }),
  ]);

  const unread = await prisma.distributeurNotification.count({
    where: { distributeurId, isRead: false },
  });

  sendSuccess(res, data, undefined, {
    total,
    page: Math.floor(skip / take) + 1,
    limit: take,
    totalPages: Math.ceil(total / take),
    unread,
  } as any);
});

/**
 * GET /api/distributeur/notifications/unread/count
 */
export const getUnreadCount = asyncHandler(async (req: AuthRequest, res: Response) => {
  const distributeurId = req.user?.id;
  if (!distributeurId) throw AppError.unauthorized('Distributeur ID not found in token');

  const count = await prisma.distributeurNotification.count({
    where: { distributeurId, isRead: false },
  });

  sendSuccess(res, { unread: count });
});

/**
 * GET /api/distributeur/notifications/:id
 */
export const getNotification = asyncHandler(async (req: AuthRequest, res: Response) => {
  const id = String(req.params['id']);
  const distributeurId = req.user?.id;
  if (!distributeurId) throw AppError.unauthorized('Distributeur ID not found in token');

  const notification = await prisma.distributeurNotification.findFirst({
    where: { id, distributeurId },
  });
  if (!notification) throw AppError.notFound('Notification introuvable');

  sendSuccess(res, notification);
});

/**
 * PATCH /api/distributeur/notifications/mark-all-read
 */
export const markAllNotificationsAsRead = asyncHandler(async (req: AuthRequest, res: Response) => {
  const distributeurId = req.user?.id;
  if (!distributeurId) throw AppError.unauthorized('Distributeur ID not found in token');

  await prisma.distributeurNotification.updateMany({
    where: { distributeurId, isRead: false },
    data: { isRead: true, readAt: new Date() },
  });

  sendSuccess(res, null, 'Toutes les notifications marquées comme lues');
});

/**
 * PATCH /api/distributeur/notifications/:id/read
 */
export const markNotificationAsRead = asyncHandler(async (req: AuthRequest, res: Response) => {
  const id = String(req.params['id']);
  const distributeurId = req.user?.id;
  if (!distributeurId) throw AppError.unauthorized('Distributeur ID not found in token');

  const notification = await prisma.distributeurNotification.findFirst({
    where: { id, distributeurId },
  });
  if (!notification) throw AppError.notFound('Notification introuvable');

  const updated = await prisma.distributeurNotification.update({
    where: { id },
    data: { isRead: true, readAt: new Date() },
  });

  sendSuccess(res, updated, 'Notification marquée comme lue');
});

/**
 * DELETE /api/distributeur/notifications/:id
 */
export const deleteNotification = asyncHandler(async (req: AuthRequest, res: Response) => {
  const id = String(req.params['id']);
  const distributeurId = req.user?.id;
  if (!distributeurId) throw AppError.unauthorized('Distributeur ID not found in token');

  const notification = await prisma.distributeurNotification.findFirst({
    where: { id, distributeurId },
  });
  if (!notification) throw AppError.notFound('Notification introuvable');

  await prisma.distributeurNotification.delete({ where: { id } });

  sendSuccess(res, null, 'Notification supprimée');
});

/**
 * DELETE /api/distributeur/notifications
 */
export const deleteAllNotifications = asyncHandler(async (req: AuthRequest, res: Response) => {
  const distributeurId = req.user?.id;
  if (!distributeurId) throw AppError.unauthorized('Distributeur ID not found in token');

  await prisma.distributeurNotification.deleteMany({ where: { distributeurId } });

  sendSuccess(res, null, 'Toutes les notifications supprimées');
});
