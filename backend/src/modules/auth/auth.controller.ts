import { Request, Response } from 'express';
import { loginSchema, changePasswordSchema, verifyOtpSchema } from './auth.validator';
import { loginClient, loginAdmin, changeClientPassword } from './auth.service';
import { sendSuccess } from '../../shared/response';
import { AppError } from '../../shared/errors';
import { AuthRequest } from '../../types';

// ── Client ───────────────────────────────────────────────────────────────────

export const clientLogin = async (req: Request, res: Response): Promise<void> => {
  const { phone, password } = req.body;
  if (!phone || !password) throw AppError.badRequest('Téléphone et mot de passe requis');

  const result = await loginClient(phone, password);
  sendSuccess(res, result, 'Connexion réussie');
};

export const clientChangePassword = async (req: AuthRequest, res: Response): Promise<void> => {
  const parsed = changePasswordSchema.safeParse(req.body);
  if (!parsed.success) {
    throw AppError.badRequest(parsed.error.issues[0].message);
  }

  await changeClientPassword(
    req.user!.id,
    parsed.data.currentPassword,
    parsed.data.newPassword
  );
  sendSuccess(res, null, 'Mot de passe modifié avec succès');
};

// ── Admin ────────────────────────────────────────────────────────────────────

export const adminLogin = async (req: Request, res: Response): Promise<void> => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    throw AppError.badRequest(parsed.error.issues[0].message);
  }

  const result = await loginAdmin(parsed.data);
  sendSuccess(res, result, 'Connexion réussie');
};

// ── OTP (stub — implémentation Phase 3) ─────────────────────────────────────

export const sendOtp = async (req: Request, res: Response): Promise<void> => {
  // TODO Phase 3 : intégrer SMS Gateway
  sendSuccess(res, null, 'Code OTP envoyé');
};

export const verifyOtp = async (req: Request, res: Response): Promise<void> => {
  const parsed = verifyOtpSchema.safeParse(req.body);
  if (!parsed.success) throw AppError.badRequest(parsed.error.issues[0].message);
  // TODO Phase 3 : vérifier OTP en base/Redis
  sendSuccess(res, { verified: true }, 'OTP vérifié');
};
