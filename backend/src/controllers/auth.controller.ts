import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { pool } from '../config/database';
import { ENV } from '../config/env';
import { ApiResponse } from '../types';

export const register = async (req: Request, res: Response): Promise<void> => {
  const { name, email, password } = req.body;

  try {
    const existing = await pool.query('SELECT id FROM users WHERE email = $1', [email]);
    if (existing.rows.length > 0) {
      res.status(409).json({ success: false, message: 'Email déjà utilisé' } as ApiResponse);
      return;
    }

    const hashedPassword = await bcrypt.hash(password, ENV.BCRYPT_ROUNDS);
    const result = await pool.query(
      'INSERT INTO users (name, email, password) VALUES ($1, $2, $3) RETURNING id, name, email, role, created_at',
      [name, email, hashedPassword]
    );

    const user = result.rows[0];
    const token = jwt.sign(
      { userId: user.id, email: user.email, role: user.role },
      ENV.JWT_SECRET,
      { expiresIn: ENV.JWT_EXPIRES_IN }
    );

    res.status(201).json({
      success: true,
      message: 'Compte créé avec succès',
      data: { user, token },
    } as ApiResponse);
  } catch (error) {
    res.status(500).json({ success: false, message: 'Erreur serveur' } as ApiResponse);
  }
};

export const login = async (req: Request, res: Response): Promise<void> => {
  const { email, password } = req.body;

  try {
    const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    const user = result.rows[0];

    if (!user || !(await bcrypt.compare(password, user.password))) {
      res.status(401).json({ success: false, message: 'Email ou mot de passe incorrect' } as ApiResponse);
      return;
    }

    const token = jwt.sign(
      { userId: user.id, email: user.email, role: user.role },
      ENV.JWT_SECRET,
      { expiresIn: ENV.JWT_EXPIRES_IN }
    );

    const { password: _, ...userWithoutPassword } = user;
    res.json({
      success: true,
      message: 'Connexion réussie',
      data: { user: userWithoutPassword, token },
    } as ApiResponse);
  } catch (error) {
    res.status(500).json({ success: false, message: 'Erreur serveur' } as ApiResponse);
  }
};
