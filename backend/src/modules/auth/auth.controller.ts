import { Request, Response } from 'express';
import { loginSchema, changePasswordSchema, verifyOtpSchema } from './auth.validator';
import { loginClient, loginAdmin, changeClientPassword, loginWithFirebase, loginGestionnaire } from './auth.service';
import { sendSuccess } from '../../shared/response';
import { AppError } from '../../shared/errors';
import { AuthRequest } from '../../types';

// ── Login unifié (admin = email, client = téléphone) ─────────────────────────

export const unifiedLogin = async (req: Request, res: Response): Promise<void> => {
  const { email, password } = req.body;

  if (!email || !password) {
    throw AppError.badRequest('Email/téléphone et mot de passe requis');
  }

  const isAdminLogin = email.includes('@');

  if (isAdminLogin) {
    // Admin : authentification par email
    const result = await loginAdmin({ email, password });
    sendSuccess(res, result, 'Connexion réussie');
  } else {
    // Client : authentification par téléphone
    const result = await loginClient(email, password);
    sendSuccess(res, result, 'Connexion réussie');
  }
};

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

// ── Gestionnaire ─────────────────────────────────────────────────────────────

export const gestionnaireLogin = async (req: Request, res: Response): Promise<void> => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    throw AppError.badRequest(parsed.error.issues[0].message);
  }

  const result = await loginGestionnaire(parsed.data);
  sendSuccess(res, result, 'Connexion réussie');
};

// ── Firebase (Google + Email/Password) ──────────────────────────────────────

export const firebaseLogin = async (req: Request, res: Response): Promise<void> => {
  const { idToken } = req.body;
  if (!idToken || typeof idToken !== 'string') {
    throw AppError.badRequest('idToken Firebase requis');
  }

  const result = await loginWithFirebase(idToken);
  sendSuccess(res, result, 'Connexion Firebase réussie');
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
