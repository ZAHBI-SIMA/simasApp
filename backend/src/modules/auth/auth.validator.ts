import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().email('Email invalide').toLowerCase(),
  password: z.string().min(1, 'Mot de passe requis'),
});

export const registerAdminSchema = z.object({
  email: z.string().email('Email invalide').toLowerCase(),
  fullName: z.string().min(2, 'Nom requis').max(100),
  password: z
    .string()
    .min(8, 'Minimum 8 caractères')
    .regex(/[A-Z]/, 'Une majuscule requise')
    .regex(/[a-z]/, 'Une minuscule requise')
    .regex(/[0-9]/, 'Un chiffre requis'),
  role: z.enum(['SUPER_ADMIN', 'ADMIN_COMPAGNIE', 'GESTIONNAIRE_SINISTRES', 'GESTIONNAIRE_COMMERCIAL']),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Mot de passe actuel requis'),
  newPassword: z
    .string()
    .min(8, 'Minimum 8 caractères')
    .regex(/[A-Z]/, 'Une majuscule requise')
    .regex(/[a-z]/, 'Une minuscule requise')
    .regex(/[0-9]/, 'Un chiffre requis'),
});

export const otpSchema = z.object({
  phone: z
    .string()
    .regex(/^(07|05|01)\d{8}$/, 'Numéro de téléphone ivoirien invalide (ex: 0700000000)'),
});

export const verifyOtpSchema = z.object({
  phone: z.string(),
  code: z.string().length(6, 'Le code OTP doit contenir 6 chiffres'),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;
