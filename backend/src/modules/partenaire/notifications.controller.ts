import { Response } from 'express';
import { prisma } from '../../config/database';
import { asyncHandler } from '../../shared/asyncHandler';
import { sendSuccess } from '../../shared/response';
import { AppError } from '../../shared/errors';
import { parsePagination, AuthRequest } from '../../types';

/**
 * GET /api/partenaire/notifications
 * Get all notifications for the authenticated partner
 */
export const getNotifications = asyncHandler(async (req: AuthRequest, res: Response) => {
  const partnerId = req.user?.id;

  if (!partnerId) throw AppError.unauthorized('Partner ID not found in token');

  const { skip, take } = parsePagination(req.query);

  const [data, total] = await Promise.all([
    prisma.partnerNotification.findMany({
      where: { partnerId },
      orderBy: { createdAt: 'desc' },
      skip,
      take,
    }),
    prisma.partnerNotification.count({ where: { partnerId } }),
  ]);

  const unread = await prisma.partnerNotification.count({
    where: { partnerId, isRead: false },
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
 * GET /api/partenaire/notifications/:id
 * Get a specific notification
 */
export const getNotification = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const partnerId = req.user?.id;

  if (!partnerId) throw AppError.unauthorized('Partner ID not found in token');

  const notification = await prisma.partnerNotification.findFirst({
    where: { id, partnerId },
  });

  if (!notification) throw AppError.notFound('Notification not found');

  sendSuccess(res, notification);
});

/**
 * PATCH /api/partenaire/notifications/:id/read
 * Mark a notification as read
 */
export const markNotificationAsRead = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const partnerId = req.user?.id;

  if (!partnerId) throw AppError.unauthorized('Partner ID not found in token');

  const notification = await prisma.partnerNotification.findFirst({
    where: { id, partnerId },
  });

  if (!notification) throw AppError.notFound('Notification not found');

  const updated = await prisma.partnerNotification.update({
    where: { id },
    data: {
      isRead: true,
      readAt: new Date(),
    },
  });

  sendSuccess(res, updated, 'Notification marked as read');
});

/**
 * PATCH /api/partenaire/notifications/mark-all-read
 * Mark all notifications as read
 */
export const markAllNotificationsAsRead = asyncHandler(async (req: AuthRequest, res: Response) => {
  const partnerId = req.user?.id;

  if (!partnerId) throw AppError.unauthorized('Partner ID not found in token');

  await prisma.partnerNotification.updateMany({
    where: { partnerId, isRead: false },
    data: {
      isRead: true,
      readAt: new Date(),
    },
  });

  sendSuccess(res, null, 'All notifications marked as read');
});

/**
 * GET /api/partenaire/notifications/unread/count
 * Get unread notification count
 */
export const getUnreadCount = asyncHandler(async (req: AuthRequest, res: Response) => {
  const partnerId = req.user?.id;

  if (!partnerId) throw AppError.unauthorized('Partner ID not found in token');

  const count = await prisma.partnerNotification.count({
    where: { partnerId, isRead: false },
  });

  sendSuccess(res, { unread: count });
});

/**
 * DELETE /api/partenaire/notifications/:id
 * Delete a notification
 */
export const deleteNotification = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const partnerId = req.user?.id;

  if (!partnerId) throw AppError.unauthorized('Partner ID not found in token');

  const notification = await prisma.partnerNotification.findFirst({
    where: { id, partnerId },
  });

  if (!notification) throw AppError.notFound('Notification not found');

  await prisma.partnerNotification.delete({ where: { id } });

  sendSuccess(res, null, 'Notification deleted');
});

/**
 * DELETE /api/partenaire/notifications
 * Delete all notifications
 */
export const deleteAllNotifications = asyncHandler(async (req: AuthRequest, res: Response) => {
  const partnerId = req.user?.id;

  if (!partnerId) throw AppError.unauthorized('Partner ID not found in token');

  await prisma.partnerNotification.deleteMany({
    where: { partnerId },
  });

  sendSuccess(res, null, 'All notifications deleted');
});
