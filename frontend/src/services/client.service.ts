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

export interface ContractGuaranteeCategory {
  code: string;
  category: string;
  description?: string;
  coverageRate?: string;
  items: string[];
}

export interface HealthPersonClient {
  type: string;
  name: string;
  birthDate?: string;
  gender?: string;
  phone?: string;
  profession?: string;
  cmuNumber?: string;
  address?: string;
  subPoliceNumber?: string;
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
  healthInsuredPersons: HealthPersonClient[] | null;
  coverageType: string | null;
  product: { id: string; name: string; slug: string; accentColor: string; description: string };
  formula: { id: string; name: string; guarantees: ContractGuaranteeCategory[] | ContractGuarantee[] };
  // Paiement échelonné
  paymentMode:        string | null;
  effectivePremium:   number;
  upfrontAmount:      number;
  upfrontPercent:     number;
  installmentCount:   number | null;
  monthlyInstallment: number;
  installments:       InstallmentLine[];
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
  type: 'subscription' | 'installment';
  label: string;
  contractNumber: string | null;
  amount: number;
  paidAt: string;
  waveTransactionId: string | null;
  waveStatus: string | null;
  product: { name: string; slug: string; accentColor: string };
  formula: { name: string };
}

export interface UpcomingInstallment {
  id:             string;
  monthNumber:    number;
  dueDate:        string;
  amount:         number;
  contractNumber: string;
  productName:    string;
  accentColor:    string;
  daysUntilDue:   number;
}

export interface NextInstallment extends UpcomingInstallment {
  status:    'PENDING' | 'OVERDUE';
  isOverdue: boolean;
  isUrgent:  boolean;
}

export interface InstallmentLine {
  id:          string;
  monthNumber: number;   // 0 = versement initial, 1..N = mensualités
  dueDate:     string;
  amount:      number;
  status:      'PENDING' | 'PAID' | 'OVERDUE';
}

export interface ContractInstallments {
  id:                 string;
  contractNumber:     string | null;
  status:             string;
  paymentMode:        string;
  premiumPaid:        number;
  effectivePremium:   number;
  upfrontAmount:      number;
  upfrontPercent:     number;
  installmentCount:   number;
  monthlyInstallment: number;
  paidAt:             string | null;
  startDate:          string | null;
  endDate:            string | null;
  productName:        string;
  accentColor:        string;
  formulaName:        string;
  installments:       InstallmentLine[];
}

export interface PaymentSummary {
  totalPaid: number;
  totalPremiums: number;
  totalInstallments: number;
  transactionCount: number;
  subscriptionCount: number;
  installmentCount: number;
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

export interface ClientProfile {
  id: string;
  username: string;
  fullName: string;
  phone: string;
  email: string | null;
  cniNumber: string;
  activityType: string;
  notifSms: boolean;
  notifWhatsapp: boolean;
  notifEmail: boolean;
  mustChangePassword: boolean;
  createdAt: string;
}

// ── Service ──────────────────────────────────────────────────────────────────

export const clientService = {
  getDashboard: (): Promise<{ success: boolean; data: DashboardData }> =>
    api.get('/client/dashboard'),

  getContracts: (params?: { page?: number; limit?: number; status?: string }): Promise<PaginatedResult<ClientContract>> =>
    api.get('/client/contracts', { params }),

  getContractDetail: (id: string): Promise<{ success: boolean; data: ClientContractDetail }> =>
    api.get(`/client/contracts/${id}`),

  getContractInstallments: (id: string): Promise<{ success: boolean; data: ContractInstallments }> =>
    api.get(`/client/contracts/${id}/installments`),

  payInstallment: (id: string): Promise<{ success: boolean; data: { checkoutUrl: string; amount: number; label: string } }> =>
    api.post(`/client/installments/${id}/pay`),

  getUpcomingInstallments: (): Promise<{ success: boolean; data: UpcomingInstallment[] }> =>
    api.get('/client/installments/upcoming'),

  getNextInstallment: (): Promise<{ success: boolean; data: NextInstallment | null }> =>
    api.get('/client/installments/next'),

  getClaims: (params?: { page?: number; limit?: number; status?: string }): Promise<PaginatedResult<ClientClaim>> =>
    api.get('/client/claims', { params }),

  getPayments: (params?: { page?: number; limit?: number; type?: 'all' | 'subscription' | 'installment' }): Promise<PaymentsResult> =>
    api.get('/client/payments', { params }),

  getProfile: (): Promise<{ success: boolean; data: ClientProfile }> =>
    api.get('/client/profile'),

  updateProfile: (data: { email?: string; notifSms?: boolean; notifWhatsapp?: boolean; notifEmail?: boolean }): Promise<{ success: boolean; data: ClientProfile; message: string }> =>
    api.put('/client/profile', data),

  changePassword: (data: { currentPassword: string; newPassword: string }): Promise<{ success: boolean; message: string }> =>
    api.put('/client/profile/password', data),
};
