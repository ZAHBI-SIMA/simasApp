import path from 'path';
import fs from 'fs';
import multer from 'multer';
import { Request, Response, NextFunction } from 'express';
import { sendSuccess } from '../../shared/response';
import { AppError } from '../../shared/errors';

const UPLOADS_DIR = path.join(process.cwd(), 'uploads', 'products');

// Crée le dossier si absent
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOADS_DIR),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const unique = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}${ext}`;
    cb(null, unique);
  },
});

const fileFilter = (_req: Request, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Seules les images sont acceptées (JPEG, PNG, WebP…)'));
  }
};

const baseUpload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10 Mo max
});

/**
 * Middleware d'upload qui convertit toute erreur multer
 * (taille, type MIME, etc.) en AppError 400 lisible côté client.
 */
export const multerUpload = {
  single(field: string) {
    return (req: Request, res: Response, next: NextFunction): void => {
      baseUpload.single(field)(req, res, (err: unknown) => {
        if (!err) return next();

        if (err instanceof multer.MulterError) {
          if (err.code === 'LIMIT_FILE_SIZE') {
            return next(AppError.badRequest('Fichier trop volumineux (10 Mo max).'));
          }
          if (err.code === 'LIMIT_UNEXPECTED_FILE') {
            return next(AppError.badRequest(`Champ de fichier inattendu : ${err.field}.`));
          }
          return next(AppError.badRequest(err.message));
        }

        const message = err instanceof Error ? err.message : 'Échec du téléversement.';
        return next(AppError.badRequest(message));
      });
    };
  },
};

export const uploadProductBanner = (req: Request, res: Response, next: NextFunction): void => {
  if (!req.file) {
    next(AppError.badRequest('Aucun fichier reçu'));
    return;
  }
  const url = `/uploads/products/${req.file.filename}`;
  sendSuccess(res, { url }, 'Image uploadée');
};
