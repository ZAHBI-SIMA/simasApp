import { Router } from 'express';
import {
  getNotifications,
  getNotification,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification,
  deleteAllNotifications,
  getUnreadCount,
} from './notifications.controller';

const router = Router();

// ── Routes spéciales (avant les routes dynamiques) ──────────────────────
router.get('/unread/count', getUnreadCount);
router.patch('/mark-all-read', markAllNotificationsAsRead);
router.delete('/', deleteAllNotifications);

// ── Routes générales ───────────────────────────────────────────────────
router.get('/', getNotifications);
router.get('/:id', getNotification);
router.patch('/:id/read', markNotificationAsRead);
router.delete('/:id', deleteNotification);

export default router;
