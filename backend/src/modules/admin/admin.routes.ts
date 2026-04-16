import { Router } from 'express';
import { authenticate, requireAdmin } from '../../middleware/auth.middleware';
import { getAdminStats } from './admin.controller';

const router = Router();

router.get('/stats', authenticate, requireAdmin, getAdminStats);

export default router;
