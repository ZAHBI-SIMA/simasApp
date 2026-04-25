import { Router } from 'express';
import { authenticate, requireGestionnaire } from '../../middleware/auth.middleware';
import { getStats, listSubscriptions, getSubscription, issueContract } from './gestionnaire.controller';

const router = Router();

router.use(authenticate, requireGestionnaire);

router.get('/stats', getStats);
router.get('/subscriptions', listSubscriptions);
router.get('/subscriptions/:id', getSubscription);
router.post('/subscriptions/:id/issue-contract', issueContract);

export default router;
