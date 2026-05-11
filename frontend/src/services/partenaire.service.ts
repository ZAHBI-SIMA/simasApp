import api from './api';

// ── Enums & types status ──────────────────────────────────────────────────────

export type ProspectStatus  = 'DRAFT' | 'PENDING_MEDICAL_REVIEW' | 'PENDING_PAYMENT' | 'NOT_ELIGIBLE';
export type ClaimStatusType =
  'DECLARED' | 'UNDER_REVIEW' | 'MISSING_DOCUMENTS' | 'VALIDATED' | 'REJECTED' | 'COMPENSATED';

// ── Dashboard Charts ─────────────────────────────────────────────────────────

export interface DashboardCharts {
  byFormula:    { name: string; count: number; total: number }[];
  byMonth:      { label: string; count: number }[];
  byCoverage:   { individuelle: number; duo: number; famille: number };
  byAgeGroup:   { label: string; individuelle: number; groupe: number }[];
  totalPremium: number;
}

// ── Stats ─────────────────────────────────────────────────────────────────────

export interface PartenaireStats {
  // Cotations / Contrats
  pending:                  number;
  pendingPartnerValidation: number;   // contrats distributeur payés, en attente de validation
  issuedTotal:              number;
  issuedToday:              number;
  issuedThisMonth:          number;
  // Prospects
  prospectsTotal:          number;
  prospectsPendingPayment: number;
  prospectsThisMonth:      number;
  // Sinistres
  sinistresTotal:      number;
  sinistresThisMonth:  number;
  // Clients
  clientsTotal: number;
}

// ── Contrat distributeur en attente ──────────────────────────────────────────

export interface DistributeurPendingContract {
  id:             string;
  subscriberName: string;
  subscriberPhone: string;
  coverageType:   string | null;
  premiumPaid:    string | null;
  activityType:   string | null;
  activityClass:  string | null;
  paidAt:         string | null;
  createdAt:      string;
  product: { id: string; name: string; slug: string };
  formula: { id: string; name: string };
  distributeur: { id: string; name: string; code: string } | null;
}

// ── Shared sub-types ──────────────────────────────────────────────────────────

export interface GuaranteeCategory {
  code:                  string;
  category:              string;
  description?:          string;
  coverageRate?:         string;
  items:                 string[];
  requiresQuestionnaire?: boolean;
}

export interface InstallmentRow {
  id:          string;
  monthNumber: number;
  dueDate:     string;
  amount:      string | number;
  status:      'PAID' | 'PENDING' | 'OVERDUE';
  paidAt:      string | null;
  paidAmount:  string | number | null;
}

export interface PersonDocuments {
  cniRecto?:  string | null;
  cniVerso?:  string | null;
  photo?:     string | null;
  birthCert?: string | null;
}

export interface HealthPerson {
  type:        string;
  name:        string;
  profession?: string;
  birthDate?:  string;
  gender?:     string;
  phone?:      string;
  cmuNumber?:  string;
  address?:    string;
  documents?:  PersonDocuments | null;
}

export interface ProductRef { id: string; name: string; slug: string }
export interface FormulaRef  {
  id:            string;
  name:          string;
  coverageRate:  number | null;
  guarantees?:   GuaranteeCategory[];
}

// ── Souscription santé ────────────────────────────────────────────────────────

export interface HealthSubscription {
  id:               string;
  subscriberName:   string;
  subscriberPhone:  string;
  coverageType:     string | null;
  premiumPaid:      string | null;
  contractNumber:   string | null;
  startDate:        string | null;
  endDate:          string | null;
  status:           string;
  createdAt:        string;
  updatedAt:        string;
  healthInsuredPersons: HealthPerson[] | null;
  formula: FormulaRef & { householdPricing?: unknown };
  product: ProductRef;
  client:  { id?: string; fullName: string; phone: string; email?: string } | null;
  // ── Paiement ────────────────────────────────────────────────────────────
  paidAt:               string | null;
  waveTransactionId:    string | null;
  wavePhoneNumber:      string | null;
  // ── Échelonnement ───────────────────────────────────────────────────────
  paymentMode:          'once' | 'installment' | null;
  effectivePremium:     string | null;
  upfrontPercent:       number | null;
  upfrontAmount:        string | null;
  installmentCount:     number | null;
  monthlyInstallment:   string | null;
  installmentLastDate:  string | null;
  installments?:        InstallmentRow[];
  // ── Cycle de vie ────────────────────────────────────────────────────────
  suspensionReason:     string | null;
  suspendedAt:          string | null;
  cancellationReason:   string | null;
  cancelledAt:          string | null;
  // ── Informations client complémentaires ─────────────────────────────────
  signatureData:        string | null;
  activityClass:        string | null;
  activityType:         string | null;
  selectedOptions:      { option1?: boolean; option2?: { selected: boolean; dailyAmount: number } | null } | null;
  declaredPathologies:  string[];
  assessedRiskLevel:    number | null;
}

// ── Sinistre ─────────────────────────────────────────────────────────────────

export interface ClaimNote {
  id:         string;
  authorRole: string;
  content:    string;
  isInternal: boolean;
  createdAt:  string;
}

export interface Claim {
  id:             string;
  claimNumber:    string;
  clientId:       string;
  contractNumber: string;
  productId:      string;
  status:         ClaimStatusType;
  nature:         string;
  description:    string;
  incidentDate:   string;
  documents:      { url: string; name: string; type: string }[];
  assignedTo:     string | null;
  createdAt:      string;
  updatedAt:      string;
  client: { id: string; fullName: string; phone: string; email?: string; cniNumber?: string };
  notes?: ClaimNote[];
}

// ── Client santé ──────────────────────────────────────────────────────────────

export interface ClientContract {
  id:             string;
  contractNumber: string;
  startDate:      string | null;
  endDate:        string | null;
  coverageType:   string | null;
  premiumPaid:    string | null;
  product: ProductRef;
  formula: FormulaRef;
}

export interface ClientClaim {
  id:          string;
  claimNumber: string;
  status:      ClaimStatusType;
}

export interface PartenaireClient {
  id:                 string;
  fullName:           string;
  phone:              string;
  email:              string | null;
  cniNumber:          string;
  cniFileUrl:         string;
  mustChangePassword: boolean;
  createdAt:          string;
  subscriptions: ClientContract[];
  claims:        ClientClaim[];
}

// ── Payloads ──────────────────────────────────────────────────────────────────

export interface IssueContractPayload {
  startDate:    string;
  endDate:      string;
  policeNumber?: string;
}

// ── Service ───────────────────────────────────────────────────────────────────

export const partenaireService = {
  // Stats
  getStats: () => api.get('/partenaire/stats'),

  // Prospects
  listProspects: (params: { page?: number; limit?: number; search?: string; status?: string }) =>
    api.get('/partenaire/prospects', { params }),

  // Cotations (ACTIVE, sans contrat)
  listCotations: (params: { page?: number; limit?: number; search?: string }) =>
    api.get('/partenaire/cotations', { params }),

  // Contrats (ACTIVE, avec contrat émis)
  listContrats: (params: { page?: number; limit?: number; search?: string }) =>
    api.get('/partenaire/contrats', { params }),

  // Sinistres
  listClaims: (params: { page?: number; limit?: number; search?: string; status?: string }) =>
    api.get('/partenaire/sinistres', { params }),
  getClaim: (id: string) => api.get(`/partenaire/sinistres/${id}`),

  // Clients
  listClients: (params: { page?: number; limit?: number; search?: string }) =>
    api.get('/partenaire/clients', { params }),
  getClient: (id: string) => api.get(`/partenaire/clients/${id}`),

  // Souscriptions (endpoint générique)
  listSubscriptions: (params: { page?: number; limit?: number; mode?: 'pending' | 'issued' }) =>
    api.get('/partenaire/subscriptions', { params }),
  getSubscription: (id: string) => api.get(`/partenaire/subscriptions/${id}`),
  issueContract: (id: string, payload: IssueContractPayload) =>
    api.post(`/partenaire/subscriptions/${id}/issue-contract`, payload),

  // Contrats distributeur en attente de validation
  listDistributeurPending: (params?: { page?: number; limit?: number; search?: string }) =>
    api.get('/partenaire/distributeur-pending', { params }),
  validateDistributeurContract: (id: string, payload?: { contractNumber?: string; startDate?: string; endDate?: string }) =>
    api.post(`/partenaire/distributeur-pending/${id}/validate`, payload ?? {}),
  rejectDistributeurContract: (id: string, reason?: string) =>
    api.post(`/partenaire/distributeur-pending/${id}/reject`, { reason }),

  // Données graphiques dashboard
  getCharts: () => api.get('/partenaire/charts'),

  // ── Profil ──────────────────────────────────────────────────────────────────
  getProfile: () => api.get('/partenaire/profil'),
  updateProfile: (data: { contactName?: string; phone?: string; address?: string }) =>
    api.patch('/partenaire/profil', data),
  changePassword: (currentPassword: string, newPassword: string) =>
    api.post('/partenaire/profil/change-password', { currentPassword, newPassword }),
};
