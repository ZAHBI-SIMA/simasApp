import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from '../config/database';
import { ENV } from '../config/env';
import { ApiResponse } from '../types';

export const register = async (req: Request, res: Response): Promise<void> => {
  const { fullName, email, password } = req.body;

  try {
    const existing = await prisma.adminUser.findUnique({ where: { email } });
    if (existing) {
      res.status(409).json({ success: false, message: 'Email déjà utilisé' } as ApiResponse);
      return;
    }

    const hashedPassword = await bcrypt.hash(password, ENV.BCRYPT_ROUNDS);
    const user = await prisma.adminUser.create({
      data: { fullName, email, passwordHash: hashedPassword },
    });

    const token = jwt.sign(
      { userId: user.id, email: user.email, role: 'ADMIN_COMPAGNIE' },
      ENV.JWT_SECRET as string,
      { expiresIn: ENV.JWT_EXPIRES_IN }
    );

    res.status(201).json({
      success: true,
      message: 'Compte créé avec succès',
      data: { user: { id: user.id, fullName: user.fullName, email: user.email }, token },
    } as ApiResponse);
  } catch (error) {
    res.status(500).json({ success: false, message: 'Erreur serveur' } as ApiResponse);
  }
};

export const login = async (req: Request, res: Response): Promise<void> => {
  const { email, password } = req.body;

  try {
    const user = await prisma.adminUser.findUnique({ where: { email } });

    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      res.status(401).json({ success: false, message: 'Email ou mot de passe incorrect' } as ApiResponse);
      return;
    }

    const token = jwt.sign(
      { userId: user.id, email: user.email, role: 'ADMIN_COMPAGNIE' },
      ENV.JWT_SECRET as string,
      { expiresIn: ENV.JWT_EXPIRES_IN }
    );

    res.json({
      success: true,
      message: 'Connexion réussie',
      data: { user: { id: user.id, fullName: user.fullName, email: user.email }, token },
    } as ApiResponse);
  } catch (error) {
    res.status(500).json({ success: false, message: 'Erreur serveur' } as ApiResponse);
  }
};
