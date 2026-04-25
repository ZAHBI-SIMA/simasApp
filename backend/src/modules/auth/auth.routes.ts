import { Router } from 'express';
import { asyncHandler } from '../../shared/asyncHandler';
import { authenticate } from '../../middleware/auth.middleware';
import {
  unifiedLogin,
  clientLogin,
  clientChangePassword,
  adminLogin,
  gestionnaireLogin,
  firebaseLogin,
  sendOtp,
  verifyOtp,
} from './auth.controller';

const router = Router();

// ── Login unifié (point d'entrée unique) ─────────────────────────────────────
router.post('/login', asyncHandler(unifiedLogin));

// ── Client Auth ──────────────────────────────────────────────────────────────
router.post('/client/login', asyncHandler(clientLogin));
router.post('/client/change-password', authenticate, asyncHandler(clientChangePassword));

// ── Admin Auth ───────────────────────────────────────────────────────────────
router.post('/admin/login', asyncHandler(adminLogin));

// ── Gestionnaire Auth (portail RelaxSanté) ───────────────────────────────────
router.post('/gestionnaire/login', asyncHandler(gestionnaireLogin));

// ── Firebase (Google + Email/Password) ──────────────────────────────────────
router.post('/firebase', asyncHandler(firebaseLogin));

// ── OTP ──────────────────────────────────────────────────────────────────────
router.post('/otp/send', asyncHandler(sendOtp));
router.post('/otp/verify', asyncHandler(verifyOtp));

export default router;
