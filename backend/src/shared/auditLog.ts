import { Request } from 'express';
import { prisma } from '../config/database';

export type ActorType = 'client' | 'admin' | 'gestionnaire' | 'partenaire' | 'anonymous';

export interface AuditLogInput {
  actorId: string;
  actorType: ActorType;
  actorRole?: string | null;
  action: string;
  resource: string;
  resourceId?: string | null;
  metadata?: Record<string, unknown> | null;
  ipAddress?: string | null;
  userAgent?: string | null;
}

/**
 * Extrait l'adresse IP réelle d'une requête, en tenant compte des reverse-proxies.
 */
export const getClientIp = (req: Request): string => {
  const xff = req.headers['x-forwarded-for'];
  if (typeof xff === 'string' && xff.length > 0) {
    return xff.split(',')[0]!.trim();
  }
  return req.ip || req.socket?.remoteAddress || '';
};

export const getUserAgent = (req: Request): string => {
  return (req.headers['user-agent'] as string) || '';
};

/**
 * Enregistre un évènement dans la table audit_logs.
 * Fire-and-forget : ne propage jamais d'erreur (le cycle métier ne doit jamais
 * casser à cause d'un échec d'écriture du log).
 */
export const logAudit = async (input: AuditLogInput): Promise<void> => {
  try {
    await prisma.auditLog.create({
      data: {
        actorId: input.actorId,
        actorType: input.actorType,
        actorRole: input.actorRole ?? null,
        action: input.action,
        resource: input.resource,
        resourceId: input.resourceId ?? null,
        metadata: (input.metadata as never) ?? undefined,
        ipAddress: input.ipAddress ?? null,
        userAgent: input.userAgent ?? null,
      },
    });
  } catch (err) {
    // On log en console mais on n'interrompt pas le flux métier
    // eslint-disable-next-line no-console
    console.error('[audit] Échec enregistrement audit log :', err);
  }
};

/**
 * Helper qui combine extraction IP/UA + écriture en base à partir d'une requête.
 */
export const logAuditFromRequest = (
  req: Request,
  input: Omit<AuditLogInput, 'ipAddress' | 'userAgent'>,
): Promise<void> => {
  return logAudit({
    ...input,
    ipAddress: getClientIp(req),
    userAgent: getUserAgent(req),
  });
};
