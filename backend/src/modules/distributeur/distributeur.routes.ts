import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware';
import { requireDistributeur } from '../../middleware/auth.middleware';
import { getStats, listContrats, listClients } from './distributeur.controller';

const router = Router();

router.use(authenticate, requireDistributeur);

router.get('/stats',    getStats);
router.get('/contrats', listContrats);
router.get('/clients',  listClients);

export default router;
