import { Request, Response } from 'express';
import { asyncHandler } from '../../shared/asyncHandler';
import { sendResponse, AppError } from '../../shared/response';
import { notificationsService } from './notifications.service';

/**
 * GET /api/admin/notifications
 * Get all notifications for the authenticated admin user
 */
export const getNotifications = asyncHandler(async (req: Request, res: Response) => {
  const adminId = (req as any).user.id;
  const limit = Math.min(Number(req.query.limit) || 20, 100);
  const offset = Number(req.query.offset) || 0;

  const result = await notificationsService.getNotifications(adminId, limit, offset);

  sendResponse(res, 200, 'Notifications retrieved successfully', result);
});

/**
 * GET /api/admin/notifications/:id
 * Get a specific notification by ID
 */
export const getNotification = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  const adminId = (req as any).user.id;

  const notification = await notificationsService.getNotification(id);

  if (!notification) {
    throw new AppError('Notification not found', 404);
  }

  if (notification.adminId !== adminId) {
    throw new AppError('Unauthorized', 403);
  }

  sendResponse(res, 200, 'Notification retrieved successfully', notification);
});

/**
 * PATCH /api/admin/notifications/:id/read
 * Mark a notification as read
 */
export const markNotificationAsRead = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  const adminId = (req as any).user.id;

  const notification = await notificationsService.getNotification(id);

  if (!notification) {
    throw new AppError('Notification not found', 404);
  }

  if (notification.adminId !== adminId) {
    throw new AppError('Unauthorized', 403);
  }

  const updated = await notificationsService.markAsRead(id);

  sendResponse(res, 200, 'Notification marked as read', updated);
});

/**
 * PATCH /api/admin/notifications/mark-all-read
 * Mark all notifications as read
 */
export const markAllNotificationsAsRead = asyncHandler(async (req: Request, res: Response) => {
  const adminId = (req as any).user.id;

  await notificationsService.markAllAsRead(adminId);

  sendResponse(res, 204, 'All notifications marked as read');
});

/**
 * DELETE /api/admin/notifications/:id
 * Delete a notification
 */
export const deleteNotification = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  const adminId = (req as any).user.id;

  const notification = await notificationsService.getNotification(id);

  if (!notification) {
    throw new AppError('Notification not found', 404);
  }

  if (notification.adminId !== adminId) {
    throw new AppError('Unauthorized', 403);
  }

  await notificationsService.deleteNotification(id);

  sendResponse(res, 204, 'Notification deleted');
});

/**
 * DELETE /api/admin/notifications
 * Delete all notifications
 */
export const deleteAllNotifications = asyncHandler(async (req: Request, res: Response) => {
  const adminId = (req as any).user.id;

  await notificationsService.deleteAllNotifications(adminId);

  sendResponse(res, 204, 'All notifications deleted');
});

/**
 * GET /api/admin/notifications/unread/count
 * Get unread notification count
 */
export const getUnreadCount = asyncHandler(async (req: Request, res: Response) => {
  const adminId = (req as any).user.id;

  const count = await notificationsService.getUnreadCount(adminId);

  sendResponse(res, 200, 'Unread count retrieved', { unread: count });
});
