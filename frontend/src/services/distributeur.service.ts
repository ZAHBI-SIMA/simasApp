import api from './api';

export type SubscriptionStatus =
  | 'DRAFT' | 'PENDING_PAYMENT' | 'NOT_ELIGIBLE'
  | 'ACTIVE' | 'SUSPENDED' | 'EXPIRED' | 'CANCELLED';

export interface DistributeurStats {
  contratsTotal: number;
  contratsMonth: number;
  clientsTotal: number;
}

export interface ContratDistributeur {
  id: string;
  contractNumber: string | null;
  status: SubscriptionStatus;
  subscriberName: string;
  subscriberPhone: string;
  premiumPaid: string | null;
  startDate: string | null;
  endDate: string | null;
  createdAt: string;
  product: { id: string; name: string; accentColor: string };
  formula: { id: string; name: string };
}

export interface ClientDistributeur {
  id: string;
  fullName: string;
  phone: string;
  email: string | null;
  activityType: string;
  createdAt: string;
  _count: { subscriptions: number };
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  meta: { total: number; page: number; limit: number; totalPages: number };
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
}

export const distributeurService = {
  getStats(): Promise<ApiResponse<DistributeurStats>> {
    return api.get('/distributeur/stats');
  },

  listContrats(params?: {
    page?: number;
    limit?: number;
    search?: string;
  }): Promise<PaginatedResponse<ContratDistributeur>> {
    return api.get('/distributeur/contrats', { params });
  },

  listClients(params?: {
    page?: number;
    limit?: number;
    search?: string;
  }): Promise<PaginatedResponse<ClientDistributeur>> {
    return api.get('/distributeur/clients', { params });
  },
};
