import api from './api';

// ── Types ────────────────────────────────────────────────────────────────────

export interface NextExpiry {
  date: string;
  productName: string;
  contractNumber: string;
}

export interface ClientKPIs {
  activeContracts: number;
  totalContracts: number;
  openClaims: number;
  totalClaims: number;
  totalPremiums: number;
  nextExpiry: NextExpiry | null;
}

export interface ClientContract {
  id: string;
  contractNumber: string;
  status: string;
  premiumPaid: number | null;
  premiumFrequency: string | null;
  startDate: string | null;
  endDate: string | null;
  subscriberName: string;
  insuredName: string | null;
  product: { id: string; name: string; slug: string; accentColor: string };
  formula: { id: string; name: string };
}

export interface ContractGuarantee {
  label: string;
  included: boolean;
  amount?: string;
}

export interface ClientContractDetail extends ClientContract {
  activityType: string | null;
  activityClass: string | null;
  beneficiaryName: string | null;
  beneficiaryPhone: string | null;
  waveTransactionId: string | null;
  waveStatus: string | null;
  paidAt: string | null;
  contractPdfUrl: string | null;
  product: { id: string; name: string; slug: string; accentColor: string; description: string };
  formula: { id: string; name: string; guarantees: ContractGuarantee[] };
}

export interface ClaimNote {
  id: string;
  content: string;
  authorRole: string;
  createdAt: string;
}

export interface ClientClaim {
  id: string;
  claimNumber: string;
  status: string;
  nature: string;
  description?: string;
  incidentDate: string;
  contractNumber: string;
  productId?: string;
  createdAt: string;
  updatedAt?: string;
  notes?: ClaimNote[];
}

export interface ClientPayment {
  id: string;
  contractNumber: string;
  premiumPaid: number;
  premiumFrequency: string | null;
  paidAt: string;
  waveTransactionId: string | null;
  wavePhoneNumber: string | null;
  waveStatus: string | null;
  status: string;
  product: { name: string; slug: string; accentColor: string };
  formula: { name: string };
}

export interface PaymentSummary {
  totalPaid: number;
  transactionCount: number;
}

export interface DashboardData {
  kpis: ClientKPIs;
  recentContracts: ClientContract[];
  recentClaims: ClientClaim[];
}

export interface PaginatedResult<T> {
  success: boolean;
  data: T[];
  meta: { total: number; page: number; limit: number; totalPages: number };
}

export interface PaymentsResult {
  success: boolean;
  data: ClientPayment[];
  meta: { total: number; page: number; limit: number; totalPages: number };
  summary: PaymentSummary;
}

// ── Service ──────────────────────────────────────────────────────────────────

export const clientService = {
  getDashboard: (): Promise<{ success: boolean; data: DashboardData }> =>
    api.get('/client/dashboard'),

  getContracts: (params?: { page?: number; limit?: number; status?: string }): Promise<PaginatedResult<ClientContract>> =>
    api.get('/client/contracts', { params }),

  getContractDetail: (id: string): Promise<{ success: boolean; data: ClientContractDetail }> =>
    api.get(`/client/contracts/${id}`),

  getClaims: (params?: { page?: number; limit?: number; status?: string }): Promise<PaginatedResult<ClientClaim>> =>
    api.get('/client/claims', { params }),

  getPayments: (params?: { page?: number; limit?: number }): Promise<PaymentsResult> =>
    api.get('/client/payments', { params }),
};
