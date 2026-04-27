import { Request, Response } from 'express';
import { loginSchema, changePasswordSchema, verifyOtpSchema } from './auth.validator';
import { loginClient, loginAdmin, changeClientPassword, loginWithFirebase, loginGestionnaire, loginPartenaire } from './auth.service';
import { sendSuccess } from '../../shared/response';
import { AppError } from '../../shared/errors';
import { AuthRequest } from '../../types';
import { logAuditFromRequest, type ActorType } from '../../shared/auditLog';

// ── Audit helpers ────────────────────────────────────────────────────────────

const auditLoginSuccess = (
  req: Request,
  user: { id: string; email?: string | null; phone?: string | null; fullName?: string | null; role?: string | null },
  actorType: ActorType,
) => {
  void logAuditFromRequest(req, {
    actorId: user.id,
    actorType,
    actorRole: user.role ?? actorType,
    action: 'LOGIN_SUCCESS',
    resource: 'auth',
    resourceId: user.id,
    metadata: {
      identifier: user.email || user.phone || null,
      fullName: user.fullName || null,
    },
  });
};

const auditLoginFailed = (req: Request, identifier: string, actorType: ActorType, reason: string) => {
  void logAuditFromRequest(req, {
    actorId: 'anonymous',
    actorType: 'anonymous',
    actorRole: null,
    action: 'LOGIN_FAILED',
    resource: 'auth',
    resourceId: null,
    metadata: { identifier, attemptedAs: actorType, reason },
  });
};

// ── Login unifié (admin = email, client = téléphone) ─────────────────────────

export const unifiedLogin = async (req: Request, res: Response): Promise<void> => {
  const { email, password } = req.body;

  if (!email || !password) {
    throw AppError.badRequest('Email/téléphone et mot de passe requis');
  }

  const isAdminLogin = email.includes('@');

  try {
    if (isAdminLogin) {
      // Admin : authentification par email
      const result = await loginAdmin({ email, password });
      auditLoginSuccess(req, result.user as never, 'admin');
      sendSuccess(res, result, 'Connexion réussie');
    } else {
      // Client : authentification par téléphone
      const result = await loginClient(email, password);
      auditLoginSuccess(req, result.user as never, 'client');
      sendSuccess(res, result, 'Connexion réussie');
    }
  } catch (err) {
    auditLoginFailed(req, email, isAdminLogin ? 'admin' : 'client', (err as Error).message);
    throw err;
  }
};

// ── Client ───────────────────────────────────────────────────────────────────

export const clientLogin = async (req: Request, res: Response): Promise<void> => {
  const { phone, password } = req.body;
  if (!phone || !password) throw AppError.badRequest('Téléphone et mot de passe requis');

  try {
    const result = await loginClient(phone, password);
    auditLoginSuccess(req, result.user as never, 'client');
    sendSuccess(res, result, 'Connexion réussie');
  } catch (err) {
    auditLoginFailed(req, phone, 'client', (err as Error).message);
    throw err;
  }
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

  try {
    const result = await loginAdmin(parsed.data);
    auditLoginSuccess(req, result.user as never, 'admin');
    sendSuccess(res, result, 'Connexion réussie');
  } catch (err) {
    auditLoginFailed(req, parsed.data.email, 'admin', (err as Error).message);
    throw err;
  }
};

// ── Gestionnaire ─────────────────────────────────────────────────────────────

export const gestionnaireLogin = async (req: Request, res: Response): Promise<void> => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    throw AppError.badRequest(parsed.error.issues[0].message);
  }

  try {
    const result = await loginGestionnaire(parsed.data);
    auditLoginSuccess(req, result.user as never, 'gestionnaire');
    sendSuccess(res, result, 'Connexion réussie');
  } catch (err) {
    auditLoginFailed(req, parsed.data.email, 'gestionnaire', (err as Error).message);
    throw err;
  }
};

// ── Partenaire ────────────────────────────────────────────────────────────────

export const partenaireLogin = async (req: Request, res: Response): Promise<void> => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    throw AppError.badRequest(parsed.error.issues[0].message);
  }

  try {
    const result = await loginPartenaire(parsed.data);
    auditLoginSuccess(req, result.user as never, 'partenaire');
    sendSuccess(res, result, 'Connexion réussie');
  } catch (err) {
    auditLoginFailed(req, parsed.data.email, 'partenaire', (err as Error).message);
    throw err;
  }
};

// ── Firebase (Google + Email/Password) ──────────────────────────────────────

export const firebaseLogin = async (req: Request, res: Response): Promise<void> => {
  const { idToken } = req.body;
  if (!idToken || typeof idToken !== 'string') {
    throw AppError.badRequest('idToken Firebase requis');
  }

  try {
    const result = await loginWithFirebase(idToken);
    auditLoginSuccess(req, result.user as never, result.userType as ActorType);
    sendSuccess(res, result, 'Connexion Firebase réussie');
  } catch (err) {
    auditLoginFailed(req, 'firebase-token', 'anonymous', (err as Error).message);
    throw err;
  }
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
