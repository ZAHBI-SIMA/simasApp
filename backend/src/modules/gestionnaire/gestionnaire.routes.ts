import { Router } from 'express';
import { authenticate, requireGestionnaire } from '../../middleware/auth.middleware';
import {
  getStats,
  listSubscriptions,
  getSubscription,
  issueContract,
  suspendCard,
  reactivateCard,
  terminateContract,
  medicalReview,
  listClaims,
  getClaim,
  updateClaimStatus,
  addClaimNote,
  exportSubscriptions,
  getProfile,
  updateProfile,
  changePassword,
} from './gestionnaire.controller';
import {
  getNotifications,
  getUnreadCount,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification,
  deleteAllNotifications,
} from './gestionnaire-notifications.controller';

const router = Router();

router.use(authenticate, requireGestionnaire);

// ── Souscriptions ────────────────────────────────────────────────────────────
router.get('/stats',                                getStats);
router.get('/subscriptions',                        listSubscriptions);
router.get('/subscriptions/export',                 exportSubscriptions);   // ← avant :id
router.get('/subscriptions/:id',                    getSubscription);
router.post('/subscriptions/:id/issue-contract',    issueContract);
router.post('/subscriptions/:id/suspend',           suspendCard);
router.post('/subscriptions/:id/reactivate',        reactivateCard);
router.post('/subscriptions/:id/terminate',         terminateContract);
router.post('/subscriptions/:id/medical-review',    medicalReview);

// ── Sinistres ────────────────────────────────────────────────────────────────
router.get('/claims',                               listClaims);
router.get('/claims/:id',                           getClaim);
router.patch('/claims/:id/status',                  updateClaimStatus);
router.post('/claims/:id/notes',                    addClaimNote);

// ── Profil ───────────────────────────────────────────────────────────────────
router.get('/profil',                               getProfile);
router.patch('/profil',                             updateProfile);
router.post('/profil/change-password',              changePassword);

// ── Notifications ────────────────────────────────────────────────────────────
router.get('/notifications/unread/count',   getUnreadCount);
router.patch('/notifications/mark-all-read', markAllNotificationsAsRead);
router.delete('/notifications',             deleteAllNotifications);
router.get('/notifications',                getNotifications);
router.patch('/notifications/:id/read',     markNotificationAsRead);
router.delete('/notifications/:id',         deleteNotification);

export default router;
