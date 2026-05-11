import { Router } from 'express';
import {
  getNotifications,
  getUnreadCount,
  getNotification,
  markAllNotificationsAsRead,
  markNotificationAsRead,
  deleteNotification,
  deleteAllNotifications,
} from './notifications.controller';

const router = Router();

// Routes spécifiques AVANT les routes avec paramètres
router.get('/unread/count',     getUnreadCount);
router.patch('/mark-all-read',  markAllNotificationsAsRead);
router.delete('/',              deleteAllNotifications);

router.get('/',    getNotifications);
router.get('/:id', getNotification);
router.patch('/:id/read', markNotificationAsRead);
router.delete('/:id',     deleteNotification);

export default router;
