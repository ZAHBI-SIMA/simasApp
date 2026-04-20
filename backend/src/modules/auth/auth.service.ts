import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from '../../config/database';
import { ENV } from '../../config/env';
import { AppError } from '../../shared/errors';
import { verifyFirebaseIdToken } from '../../config/firebase-admin';
import type { LoginInput } from './auth.validator';

interface TokenPayload {
  id: string;
  type: 'client' | 'admin';
  role: string;
}

// ── Helpers JWT ──────────────────────────────────────────────────────────────

export const signToken = (payload: TokenPayload, expiresIn: string): string => {
  return jwt.sign(payload, ENV.JWT_SECRET, { expiresIn } as jwt.SignOptions);
};

export const verifyToken = (token: string): TokenPayload => {
  return jwt.verify(token, ENV.JWT_SECRET) as TokenPayload;
};

// ── Client Auth ──────────────────────────────────────────────────────────────

export const loginClient = async (phone: string, password: string) => {
  const client = await prisma.client.findUnique({ where: { phone } });

  if (!client || !(await bcrypt.compare(password, client.passwordHash))) {
    throw AppError.unauthorized('Téléphone ou mot de passe incorrect');
  }

  const token = signToken(
    { id: client.id, type: 'client', role: 'client' },
    ENV.JWT_EXPIRES_IN
  );

  const { passwordHash: _, ...clientWithoutPassword } = client;
  return {
    token,
    user: clientWithoutPassword,
    mustChangePassword: client.mustChangePassword,
  };
};

export const changeClientPassword = async (
  clientId: string,
  currentPassword: string,
  newPassword: string
) => {
  const client = await prisma.client.findUniqueOrThrow({ where: { id: clientId } });

  if (!(await bcrypt.compare(currentPassword, client.passwordHash))) {
    throw AppError.unauthorized('Mot de passe actuel incorrect');
  }

  const passwordHash = await bcrypt.hash(newPassword, ENV.BCRYPT_ROUNDS);
  await prisma.client.update({
    where: { id: clientId },
    data: { passwordHash, mustChangePassword: false },
  });
};

// ── Admin Auth ───────────────────────────────────────────────────────────────

export const loginAdmin = async ({ email, password }: LoginInput) => {
  const admin = await prisma.adminUser.findUnique({ where: { email } });

  if (!admin || !admin.isActive) {
    throw AppError.unauthorized('Email ou mot de passe incorrect');
  }

  if (!(await bcrypt.compare(password, admin.passwordHash))) {
    throw AppError.unauthorized('Email ou mot de passe incorrect');
  }

  // Mettre à jour lastLoginAt
  await prisma.adminUser.update({
    where: { id: admin.id },
    data: { lastLoginAt: new Date() },
  });

  const token = signToken(
    { id: admin.id, type: 'admin', role: admin.role },
    ENV.JWT_ADMIN_EXPIRES_IN
  );

  const { passwordHash: _, ...adminWithoutPassword } = admin;
  return { token, user: adminWithoutPassword };
};

// ── Firebase Auth (Google + Email/Password) ─────────────────────────────────
// Vérifie l'ID token Firebase, matche un compte existant par email,
// et émet le JWT maison. Ne crée pas de compte (KYC requis pour Client).

export const loginWithFirebase = async (idToken: string) => {
  let decoded;
  try {
    decoded = await verifyFirebaseIdToken(idToken);
  } catch {
    throw AppError.unauthorized('Token Firebase invalide ou expiré');
  }

  const email = decoded.email;
  if (!email || !decoded.email_verified) {
    throw AppError.unauthorized('Email Firebase non vérifié');
  }

  // 1. Essai match admin
  const admin = await prisma.adminUser.findUnique({ where: { email } });
  if (admin && admin.isActive) {
    await prisma.adminUser.update({
      where: { id: admin.id },
      data: { lastLoginAt: new Date() },
    });
    const token = signToken(
      { id: admin.id, type: 'admin', role: admin.role },
      ENV.JWT_ADMIN_EXPIRES_IN
    );
    const { passwordHash: _, ...adminWithoutPassword } = admin;
    return { token, user: adminWithoutPassword, userType: 'admin' as const };
  }

  // 2. Essai match client (email optionnel sur Client)
  const client = await prisma.client.findFirst({ where: { email } });
  if (client) {
    const token = signToken(
      { id: client.id, type: 'client', role: 'client' },
      ENV.JWT_EXPIRES_IN
    );
    const { passwordHash: _, ...clientWithoutPassword } = client;
    return {
      token,
      user: clientWithoutPassword,
      userType: 'client' as const,
      mustChangePassword: client.mustChangePassword,
    };
  }

  throw AppError.unauthorized('Aucun compte SIMAS associé à cet email');
};
