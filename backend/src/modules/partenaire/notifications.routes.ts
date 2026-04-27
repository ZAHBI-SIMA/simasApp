import { Router } from 'express';
import { authenticate, requirePartenaire } from '../../middleware/auth.middleware';
import {
  getNotifications,
  getNotification,
  getUnreadCount,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification,
  deleteAllNotifications,
} from './notifications.controller';

const router = Router();

router.use(authenticate, requirePartenaire);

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
