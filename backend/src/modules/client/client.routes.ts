import { Router } from 'express';
import { authenticate, requireClient } from '../../middleware/auth.middleware';
import { getClientDashboard, getClientContracts, getClientContractDetail, getClientClaims, getClientPayments } from './client.controller';

const router = Router();

router.use(authenticate, requireClient);

router.get('/dashboard',       getClientDashboard);
router.get('/contracts',       getClientContracts);
router.get('/contracts/:id',   getClientContractDetail);
router.get('/claims',          getClientClaims);
router.get('/payments',        getClientPayments);

export default router;
