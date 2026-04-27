import { Request } from 'express';

// ── JWT Payload ──────────────────────────────────────────────────────────────

export interface JwtPayload {
  id: string;
  type: 'client' | 'admin' | 'gestionnaire' | 'partenaire';
  role: string;
  iat?: number;
  exp?: number;
}

// ── Express Request étendu ───────────────────────────────────────────────────

export interface AuthRequest extends Request {
  user?: JwtPayload;
}

// ── Réponse API standard ─────────────────────────────────────────────────────

export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
  errors?: string[];
  code?: string;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

// ── Pagination query ─────────────────────────────────────────────────────────

export interface PaginationQuery {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export const parsePagination = (query: Record<string, unknown>): { skip: number; take: number } => {
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(query.limit) || 20));
  return { skip: (page - 1) * limit, take: limit };
};
