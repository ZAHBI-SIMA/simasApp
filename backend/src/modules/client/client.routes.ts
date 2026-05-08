import { Router } from 'express';
import { authenticate, requireClient } from '../../middleware/auth.middleware';
import {
  getClientDashboard, getClientContracts, getClientContractDetail,
  getClientClaims, getClientPayments, getClientContractInstallments,
  payInstallment, testConfirmInstallment, getUpcomingInstallments, getNextInstallment,
} from './client.controller';

const router = Router();

router.use(authenticate, requireClient);

router.get('/dashboard',       getClientDashboard);
router.get('/contracts',       getClientContracts);
router.get('/contracts/:id',              getClientContractDetail);
router.get('/contracts/:id/installments', getClientContractInstallments);
router.post('/installments/:id/pay',          payInstallment);
router.post('/installments/:id/test-confirm', testConfirmInstallment);
router.get('/installments/upcoming',          getUpcomingInstallments);
router.get('/installments/next',              getNextInstallment);
router.get('/claims',          getClientClaims);
router.get('/payments',        getClientPayments);

export default router;
