import path from 'path';
import fs from 'fs';
import multer from 'multer';
import { Request, Response, NextFunction } from 'express';
import { sendSuccess } from '../../shared/response';
import { AppError } from '../../shared/errors';

// ── Dossier images produits ───────────────────────────────────────────────────

const PRODUCTS_DIR = path.join(process.cwd(), 'uploads', 'products');
if (!fs.existsSync(PRODUCTS_DIR)) fs.mkdirSync(PRODUCTS_DIR, { recursive: true });

const productStorage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, PRODUCTS_DIR),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `${Date.now()}-${Math.random().toString(36).slice(2, 8)}${ext}`);
  },
});

const imageFilter = (_req: Request, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  if (file.mimetype.startsWith('image/')) cb(null, true);
  else cb(new Error('Seules les images sont acceptées (JPEG, PNG, WebP…)'));
};

const baseUpload = multer({ storage: productStorage, fileFilter: imageFilter, limits: { fileSize: 10 * 1024 * 1024 } });

/**
 * Middleware d'upload qui convertit toute erreur multer en AppError 400.
 */
export const multerUpload = {
  single(field: string) {
    return (req: Request, res: Response, next: NextFunction): void => {
      baseUpload.single(field)(req, res, (err: unknown) => {
        if (!err) return next();
        if (err instanceof multer.MulterError) {
          if (err.code === 'LIMIT_FILE_SIZE')       return next(AppError.badRequest('Fichier trop volumineux (10 Mo max).'));
          if (err.code === 'LIMIT_UNEXPECTED_FILE') return next(AppError.badRequest(`Champ de fichier inattendu : ${err.field}.`));
          return next(AppError.badRequest(err.message));
        }
        return next(AppError.badRequest(err instanceof Error ? err.message : 'Échec du téléversement.'));
      });
    };
  },
};

export const uploadProductBanner = (req: Request, res: Response, next: NextFunction): void => {
  if (!req.file) { next(AppError.badRequest('Aucun fichier reçu')); return; }
  sendSuccess(res, { url: `/uploads/products/${req.file.filename}` }, 'Image uploadée');
};

// ── Dossier documents souscriptions ──────────────────────────────────────────

const SUBSCRIPTIONS_DIR = path.join(process.cwd(), 'uploads', 'subscriptions');
if (!fs.existsSync(SUBSCRIPTIONS_DIR)) fs.mkdirSync(SUBSCRIPTIONS_DIR, { recursive: true });

const subDocStorage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, SUBSCRIPTIONS_DIR),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase() || '.bin';
    cb(null, `${Date.now()}-${Math.random().toString(36).slice(2, 8)}${ext}`);
  },
});

const subDocFilter = (_req: Request, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  const allowed = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'application/pdf'];
  if (allowed.includes(file.mimetype)) cb(null, true);
  else cb(new Error('Format non accepté. Images (JPG, PNG, WebP) ou PDF uniquement.'));
};

export const subDocUpload = multer({
  storage: subDocStorage,
  fileFilter: subDocFilter,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 Mo max
});

/**
 * POST /api/subscriptions/upload-doc
 * Endpoint public — téléverse un document de souscription (CNI, photo, extrait de naissance…)
 * et retourne l'URL de stockage.
 */
export const uploadSubscriptionDoc = (req: Request, res: Response, next: NextFunction): void => {
  if (!req.file) { next(AppError.badRequest('Aucun fichier reçu')); return; }
  sendSuccess(res, { url: `/uploads/subscriptions/${req.file.filename}` }, 'Document téléversé');
};
