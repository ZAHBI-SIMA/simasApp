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
} from './gestionnaire.controller';

const router = Router();

router.use(authenticate, requireGestionnaire);

router.get('/stats',                                getStats);
router.get('/subscriptions',                        listSubscriptions);
router.get('/subscriptions/:id',                    getSubscription);
router.post('/subscriptions/:id/issue-contract',    issueContract);
router.post('/subscriptions/:id/suspend',           suspendCard);
router.post('/subscriptions/:id/reactivate',        reactivateCard);
router.post('/subscriptions/:id/terminate',         terminateContract);

export default router;
