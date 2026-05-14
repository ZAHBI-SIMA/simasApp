import api from './api';

export type SubscriptionStatus =
  | 'DRAFT' | 'PENDING_PAYMENT' | 'NOT_ELIGIBLE'
  | 'PENDING_PARTNER_VALIDATION'
  | 'ACTIVE' | 'SUSPENDED' | 'EXPIRED' | 'CANCELLED';

export interface DistributeurStats {
  contratsTotal:   number;
  contratsMonth:   number;
  clientsTotal:    number;
  commissionTotal: number;
  commissionMonth: number;
  commissionRate:  number;
}

export interface DashboardCharts {
  byFormula:       { name: string; count: number; total: number }[];
  byMonth:         { label: string; count: number; commission: number }[];
  byCoverage:      { individuelle: number; duo: number; famille: number };
  byAgeGroup:      { label: string; individuelle: number; groupe: number }[];
  totalPremium:    number;
  totalCommission: number;
}

export interface FormulaRef { id: string; name: string }

export interface ProductAccess {
  productId:      string;
  name:           string;
  slug:           string;
  category:       string;
  accentColor:    string;
  description:    string;
  commissionRate: number;
  formulas:       FormulaRef[];
}

export interface SouscriptionDistributeur {
  id:               string;
  contractNumber:   string | null;
  status:           SubscriptionStatus;
  subscriberName:   string;
  subscriberPhone:  string;
  coverageType:     string | null;
  paymentMode:      string | null;
  premiumPaid:      string | null;
  effectivePremium: string | null;  // Prime nette annuelle (base de calcul commission)
  commissionRate:   string | null;
  commissionAmount: string | null;
  startDate:        string | null;
  endDate:          string | null;
  createdAt:        string;
  product: { id: string; name: string; category: string; accentColor: string };
  formula: { id: string; name: string };
}

export interface ContratDistributeur {
  id:               string;
  contractNumber:   string | null;
  status:           SubscriptionStatus;
  subscriberName:   string;
  subscriberPhone:  string;
  paymentMode:      string | null;
  premiumPaid:      string | null;
  effectivePremium: string | null;  // Prime nette annuelle (base de calcul commission)
  commissionRate:   string | null;
  commissionAmount: string | null;
  startDate:        string | null;
  endDate:          string | null;
  createdAt:        string;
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

export interface CreateSouscriptionPayload {
  formulaId:           string;
  subscriberName:      string;
  subscriberPhone:     string;
  coverageType?:       string;
  activityType?:       string;
  activityClass?:      string;
  healthInsuredPersons?: unknown[];
}

export const distributeurService = {
  // Stats & charts
  getStats(): Promise<ApiResponse<DistributeurStats>> {
    return api.get('/distributeur/stats');
  },

  getCharts(): Promise<ApiResponse<DashboardCharts>> {
    return api.get('/distributeur/charts');
  },

  // Produits accessibles
  listProducts(): Promise<ApiResponse<ProductAccess[]>> {
    return api.get('/distributeur/products');
  },

  // Souscriptions
  listSouscriptions(params?: { page?: number; limit?: number; search?: string; status?: string }): Promise<PaginatedResponse<SouscriptionDistributeur>> {
    return api.get('/distributeur/souscriptions', { params });
  },

  createSouscription(payload: CreateSouscriptionPayload): Promise<ApiResponse<SouscriptionDistributeur>> {
    return api.post('/distributeur/souscriptions', payload);
  },

  // Contrats actifs
  listContrats(params?: { page?: number; limit?: number; search?: string }): Promise<PaginatedResponse<ContratDistributeur>> {
    return api.get('/distributeur/contrats', { params });
  },

  // Clients
  listClients(params?: { page?: number; limit?: number; search?: string }): Promise<PaginatedResponse<ClientDistributeur>> {
    return api.get('/distributeur/clients', { params });
  },
};
