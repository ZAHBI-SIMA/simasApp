import { Response, NextFunction } from 'express';
import { AuthRequest } from '../types';
import { logAuditFromRequest, type ActorType } from '../shared/auditLog';

/**
 * Middleware qui enregistre automatiquement chaque action mutante (POST/PUT/PATCH/DELETE)
 * effectuée par un utilisateur authentifié.
 *
 * À placer APRÈS le middleware `authenticate` afin que `req.user` soit défini.
 *
 * Le log est écrit après l'envoi de la réponse, uniquement si le status est 2xx.
 * On loggue aussi les 4xx pour garder une trace des tentatives.
 */
const MUTATING_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

// Routes à exclure du log (bruit / données sensibles dans la métadonnée)
const EXCLUDED_PATHS = [
  '/notifications/read', // marquage notif lu = trop bruyant
];

const isExcluded = (path: string): boolean =>
  EXCLUDED_PATHS.some((p) => path.includes(p));

/**
 * Devine la ressource à partir du path :
 * /api/admin/products/abc/toggle  -> resource="products", resourceId="abc"
 * /api/admin/claims/x/notes       -> resource="claims",   resourceId="x"
 */
const parseResource = (path: string): { resource: string; resourceId: string | null } => {
  const cleaned = path.replace(/^\/api\/?/, '').replace(/^admin\/?/, '');
  const segments = cleaned.split('/').filter(Boolean);
  const resource = segments[0] ?? 'unknown';
  // ID = 2e segment s'il ressemble à un id (cuid/uuid/numérique)
  const candidate = segments[1];
  const looksLikeId =
    candidate &&
    (candidate.length >= 16 || /^[0-9]+$/.test(candidate));
  return {
    resource,
    resourceId: looksLikeId ? candidate! : null,
  };
};

/**
 * Construit un libellé d'action à partir de la méthode HTTP et du path.
 * Exemples :
 *   POST   /api/admin/products             -> CREATE_PRODUCTS
 *   PATCH  /api/admin/claims/:id/status    -> UPDATE_CLAIMS_STATUS
 *   PATCH  /api/admin/products/:id/toggle  -> TOGGLE_PRODUCTS
 *   DELETE /api/admin/users/:id            -> DELETE_USERS
 */
const buildAction = (method: string, path: string): string => {
  const cleaned = path.replace(/^\/api\/?/, '').replace(/^admin\/?/, '');
  const segments = cleaned.split('/').filter(Boolean);

  // Action verbale issue de la méthode HTTP
  let verb: string;
  switch (method) {
    case 'POST':   verb = 'CREATE'; break;
    case 'PUT':    verb = 'UPDATE'; break;
    case 'PATCH':  verb = 'UPDATE'; break;
    case 'DELETE': verb = 'DELETE'; break;
    default:       verb = method;
  }

  // Cas particulier : segment final = mot d'action (toggle, status, assign, notes)
  const last = segments[segments.length - 1];
  const ACTION_KEYWORDS = ['toggle', 'status', 'assign', 'notes', 'login', 'logout', 'reset'];
  if (last && ACTION_KEYWORDS.includes(last.toLowerCase())) {
    if (last.toLowerCase() === 'toggle') verb = 'TOGGLE';
    return `${verb}_${(segments[0] ?? 'unknown').toUpperCase()}_${last.toUpperCase()}`;
  }

  return `${verb}_${(segments[0] ?? 'unknown').toUpperCase()}`;
};

export const auditAction = (req: AuthRequest, res: Response, next: NextFunction): void => {
  // Pas de log sur les méthodes en lecture seule
  if (!MUTATING_METHODS.has(req.method)) return next();

  // Pas de log si pas authentifié (rare car ce middleware est monté après authenticate)
  if (!req.user) return next();

  // Exclusions (bruit)
  if (isExcluded(req.originalUrl || req.url)) return next();

  // On capture les infos qui peuvent être modifiées au cours du traitement
  const path = req.originalUrl || req.url;
  const method = req.method;
  const userId = req.user.id;
  const userType = req.user.type as ActorType;
  const userRole = req.user.role;

  res.on('finish', () => {
    // On ne logge que les requêtes terminées (statut < 500)
    if (res.statusCode >= 500) return;

    const { resource, resourceId } = parseResource(path);
    const action = buildAction(method, path);

    void logAuditFromRequest(req, {
      actorId: userId,
      actorType: userType,
      actorRole: userRole,
      action,
      resource,
      resourceId,
      metadata: {
        method,
        path,
        statusCode: res.statusCode,
      },
    });
  });

  next();
};
