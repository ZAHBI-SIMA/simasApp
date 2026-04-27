import { Router } from 'express';
import { authenticate, requirePartenaire } from '../../middleware/auth.middleware';
import { getStats, listSubscriptions, getSubscription, issueContract } from './partenaire.controller';

const router = Router();

router.use(authenticate, requirePartenaire);

router.get('/stats', getStats);
router.get('/subscriptions', listSubscriptions);
router.get('/subscriptions/:id', getSubscription);
router.post('/subscriptions/:id/issue-contract', issueContract);

export default router;
