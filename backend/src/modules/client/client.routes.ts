import { Router } from 'express';
import { authenticate, requireClient } from '../../middleware/auth.middleware';
import {
  getClientDashboard, getClientContracts, getClientContractDetail,
  getClientClaims, getClientPayments, getClientContractInstallments,
  payInstallment, getUpcomingInstallments, getNextInstallment,
  getClientProfile, updateClientProfile, changeClientPassword,
} from './client.controller';

const router = Router();

router.use(authenticate, requireClient);

router.get('/dashboard',       getClientDashboard);
router.get('/contracts',       getClientContracts);
router.get('/contracts/:id',              getClientContractDetail);
router.get('/contracts/:id/installments', getClientContractInstallments);
router.post('/installments/:id/pay',          payInstallment);
router.get('/installments/upcoming',          getUpcomingInstallments);
router.get('/installments/next',              getNextInstallment);
router.get('/claims',          getClientClaims);
router.get('/payments',        getClientPayments);

// Profil
router.get('/profile',          getClientProfile);
router.put('/profile',          updateClientProfile);
router.put('/profile/password', changeClientPassword);

export default router;
