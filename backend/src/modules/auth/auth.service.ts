import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from '../../config/database';
import { ENV } from '../../config/env';
import { AppError } from '../../shared/errors';
import { verifyFirebaseIdToken } from '../../config/firebase-admin';
import type { LoginInput } from './auth.validator';

interface TokenPayload {
  id: string;
  type: 'client' | 'admin' | 'gestionnaire' | 'partenaire';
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
    data: { passwordHash, mustChangePassword: false, temporaryPassword: null },
  });
};

// ── Admin Auth ───────────────────────────────────────────────────────────────

// Superadmin de secours — permet la connexion même sans base de données.
// Accès standard intégré à l'application.
const FALLBACK_SUPERADMIN = {
  id: 'fallback-superadmin',
  email: 'admin@simassurance.com',
  password: 'Admin@2026',
  fullName: 'Super Administrateur',
  role: 'SUPER_ADMIN',
};

const buildFallbackAdminSession = () => {
  const token = signToken(
    { id: FALLBACK_SUPERADMIN.id, type: 'admin', role: FALLBACK_SUPERADMIN.role },
    ENV.JWT_ADMIN_EXPIRES_IN
  );
  return {
    token,
    user: {
      id: FALLBACK_SUPERADMIN.id,
      email: FALLBACK_SUPERADMIN.email,
      fullName: FALLBACK_SUPERADMIN.fullName,
      role: FALLBACK_SUPERADMIN.role,
      isActive: true,
      lastLoginAt: new Date(),
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  };
};

export const loginAdmin = async ({ email, password }: LoginInput) => {
  const isFallbackMatch =
    email?.toLowerCase() === FALLBACK_SUPERADMIN.email &&
    password === FALLBACK_SUPERADMIN.password;

  try {
    const admin = await prisma.adminUser.findUnique({ where: { email } });

    if (admin && admin.isActive && (await bcrypt.compare(password, admin.passwordHash))) {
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
    }

    if (isFallbackMatch) {
      return buildFallbackAdminSession();
    }

    throw AppError.unauthorized('Email ou mot de passe incorrect');
  } catch (err) {
    if (isFallbackMatch) {
      return buildFallbackAdminSession();
    }
    throw err;
  }
};

// ── Gestionnaire Auth (portail RelaxSanté) ───────────────────────────────────

export const loginGestionnaire = async ({ email, password }: LoginInput) => {
  const admin = await prisma.adminUser.findUnique({ where: { email } });

  if (!admin || !admin.isActive || admin.role !== 'GESTIONNAIRE_SANTE') {
    throw AppError.unauthorized('Email ou mot de passe incorrect');
  }

  if (!(await bcrypt.compare(password, admin.passwordHash))) {
    throw AppError.unauthorized('Email ou mot de passe incorrect');
  }

  await prisma.adminUser.update({
    where: { id: admin.id },
    data: { lastLoginAt: new Date() },
  });

  const token = signToken(
    { id: admin.id, type: 'gestionnaire', role: admin.role },
    ENV.JWT_ADMIN_EXPIRES_IN
  );

  const { passwordHash: _, ...adminWithoutPassword } = admin;
  return { token, user: adminWithoutPassword };
};

// ── Partenaire Auth (portail RelaxSanté externe + distributeurs) ─────────────
// Tente HealthPartner d'abord (partenaire gestion), puis Partner distributeur.

export const loginPartenaire = async ({ email, password }: LoginInput) => {
  // ── HealthPartner ──────────────────────────────────────────────────────────
  const healthPartner = await prisma.healthPartner.findUnique({ where: { email } });
  if (healthPartner) {
    if (!healthPartner.isActive) throw AppError.unauthorized('Email ou mot de passe incorrect');
    if (!(await bcrypt.compare(password, healthPartner.passwordHash)))
      throw AppError.unauthorized('Email ou mot de passe incorrect');
    await prisma.healthPartner.update({ where: { id: healthPartner.id }, data: { lastLoginAt: new Date() } });
    const token = signToken(
      { id: healthPartner.id, type: 'partenaire', role: 'partenaire' },
      ENV.JWT_ADMIN_EXPIRES_IN
    );
    const { passwordHash: _, ...user } = healthPartner;
    return { token, user };
  }

  // ── Partner distributeur ───────────────────────────────────────────────────
  const distributor = await prisma.partner.findFirst({
    where: { email, type: 'DISTRIBUTOR' },
  });
  if (distributor && distributor.passwordHash) {
    if (!distributor.isActive) throw AppError.unauthorized('Email ou mot de passe incorrect');
    if (!(await bcrypt.compare(password, distributor.passwordHash)))
      throw AppError.unauthorized('Email ou mot de passe incorrect');
    await prisma.partner.update({ where: { id: distributor.id }, data: { lastLoginAt: new Date() } });
    const token = signToken(
      { id: distributor.id, type: 'distributeur', role: 'distributeur' },
      ENV.JWT_ADMIN_EXPIRES_IN
    );
    const { passwordHash: _, ...user } = distributor;
    return { token, user };
  }

  throw AppError.unauthorized('Email ou mot de passe incorrect');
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
