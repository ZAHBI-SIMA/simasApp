import api from './api';

// ── Types ─────────────────────────────────────────────────────────────────────

export interface GestionnaireStats {
  pending: number;
  issuedTotal: number;
  issuedToday: number;
  issuedThisMonth: number;
  suspended: number;
  cancelled: number;
  pendingMedical: number;
  claimsTotal: number;
  claimsDeclared: number;
  claimsValidated: number;
}

export interface GuaranteeCategory {
  code: string;
  category: string;
  description?: string;
  coverageRate?: string;
  items: string[];
  requiresQuestionnaire?: boolean;
}

export interface PersonDocuments {
  cniRecto?: string | null;
  cniVerso?: string | null;
  photo?: string | null;
  birthCert?: string | null;
}

export interface HealthPerson {
  type: string;
  name: string;
  profession?: string;
  phone?: string;
  gender?: string;
  birthDate?: string;
  cmuNumber?: string;
  address?: string;
  documents?: PersonDocuments | null;
}

export interface InstallmentRow {
  id: string;
  monthNumber: number;
  dueDate: string;
  amount: string | number;
  status: 'PAID' | 'PENDING' | 'OVERDUE';
  paidAt: string | null;
  paidAmount: string | number | null;
}

export interface HealthSubscription {
  id: string;
  status: 'DRAFT' | 'PENDING_PAYMENT' | 'NOT_ELIGIBLE' | 'ACTIVE' | 'SUSPENDED' | 'EXPIRED' | 'CANCELLED' | 'PENDING_MEDICAL_REVIEW';
  subscriberName: string;
  subscriberPhone: string;
  coverageType: string | null;
  healthInsuredPersons: HealthPerson[] | null;
  contractNumber: string | null;
  startDate: string | null;
  endDate: string | null;
  premiumPaid: string | null;
  premiumFrequency: string | null;
  paidAt: string | null;
  createdAt: string;
  updatedAt: string;
  // ── Échelonnement ────────────────────────────────────────────────────
  paymentMode: 'once' | 'installment' | null;
  effectivePremium: string | null;
  upfrontPercent: number | null;
  upfrontAmount: string | null;
  installmentCount: number | null;
  monthlyInstallment: string | null;
  installmentLastDate: string | null;
  installments?: InstallmentRow[];
  // ── Cycle de vie ─────────────────────────────────────────────────────
  suspensionReason: string | null;
  suspendedAt: string | null;
  cancellationReason: string | null;
  cancelledAt: string | null;
  // ── Informations complémentaires client ──────────────────────────────
  signatureData: string | null;
  activityClass: string | null;
  activityType: string | null;
  selectedOptions: { option1?: boolean; option2?: { selected: boolean; dailyAmount: number } | null } | null;
  declaredPathologies: string[];
  assessedRiskLevel: number | null;
  waveTransactionId: string | null;
  wavePhoneNumber: string | null;
  // ── Relations ────────────────────────────────────────────────────────
  product: { id: string; name: string; slug: string; accentColor?: string };
  formula: {
    id: string; name: string; coverageRate: number | null; householdPricing: any;
    guarantees: GuaranteeCategory[];
  };
  client:  { id?: string; fullName: string; phone: string; email: string | null } | null;
}

export type ListMode = 'pending' | 'issued' | 'suspended' | 'cancelled' | 'medical_review';

export interface IssueContractPayload {
  startDate?: string;
  endDate?: string;
  policeNumber?: string;
}

// ── Types sinistres ───────────────────────────────────────────────────────────
export interface ClaimNote {
  id: string;
  claimId: string;
  authorId: string;
  authorRole: string;
  content: string;
  isInternal: boolean;
  createdAt: string;
}

export type ClaimStatus =
  | 'DECLARED' | 'UNDER_REVIEW' | 'MISSING_DOCUMENTS'
  | 'VALIDATED' | 'REJECTED' | 'COMPENSATED';

export interface Claim {
  id: string;
  claimNumber: string;
  clientId: string;
  contractNumber: string;
  productId: string;
  status: ClaimStatus;
  nature: string;
  description: string;
  incidentDate: string;
  documents: Record<string, any>;
  assignedTo: string | null;
  createdAt: string;
  updatedAt: string;
  client: { id: string; fullName: string; phone: string; email: string | null };
  notes: ClaimNote[];
}

// ── Type profil ───────────────────────────────────────────────────────────────
export interface GestionnaireProfile {
  id: string;
  fullName: string;
  email: string;
  role: string;
  createdAt: string;
  lastLoginAt: string | null;
}

// ── Service ───────────────────────────────────────────────────────────────────

export const gestionnaireService = {
  getStats(): Promise<{ data: GestionnaireStats }> {
    return api.get('/gestionnaire/stats');
  },

  listSubscriptions(params: { page?: number; limit?: number; mode?: ListMode }): Promise<any> {
    return api.get('/gestionnaire/subscriptions', { params });
  },

  getSubscription(id: string): Promise<{ data: HealthSubscription }> {
    return api.get(`/gestionnaire/subscriptions/${id}`);
  },

  issueContract(id: string, payload: IssueContractPayload = {}): Promise<{ data: HealthSubscription }> {
    return api.post(`/gestionnaire/subscriptions/${id}/issue-contract`, payload);
  },

  suspendCard(id: string, reason: string): Promise<{ data: HealthSubscription }> {
    return api.post(`/gestionnaire/subscriptions/${id}/suspend`, { reason });
  },

  reactivateCard(id: string): Promise<{ data: HealthSubscription }> {
    return api.post(`/gestionnaire/subscriptions/${id}/reactivate`);
  },

  terminateContract(id: string, reason: string): Promise<{ data: HealthSubscription }> {
    return api.post(`/gestionnaire/subscriptions/${id}/terminate`, { reason });
  },

  medicalReview(id: string, decision: 'approve' | 'reject', note?: string): Promise<{ data: HealthSubscription }> {
    return api.post(`/gestionnaire/subscriptions/${id}/medical-review`, { decision, note });
  },

  exportSubscriptions(mode = 'issued'): Promise<{ data: any[] }> {
    return api.get('/gestionnaire/subscriptions/export', { params: { mode } });
  },

  // ── Sinistres ───────────────────────────────────────────────────────────────
  listClaims(params?: { page?: number; limit?: number; status?: string; search?: string }): Promise<any> {
    return api.get('/gestionnaire/claims', { params });
  },

  getClaim(id: string): Promise<{ data: Claim }> {
    return api.get(`/gestionnaire/claims/${id}`);
  },

  updateClaimStatus(id: string, status: ClaimStatus): Promise<{ data: Claim }> {
    return api.patch(`/gestionnaire/claims/${id}/status`, { status });
  },

  addClaimNote(id: string, content: string, isInternal = true): Promise<{ data: ClaimNote }> {
    return api.post(`/gestionnaire/claims/${id}/notes`, { content, isInternal });
  },

  // ── Profil ──────────────────────────────────────────────────────────────────
  getProfile(): Promise<{ data: GestionnaireProfile }> {
    return api.get('/gestionnaire/profil');
  },

  updateProfile(fullName: string): Promise<{ data: GestionnaireProfile }> {
    return api.patch('/gestionnaire/profil', { fullName });
  },

  changePassword(currentPassword: string, newPassword: string): Promise<void> {
    return api.post('/gestionnaire/profil/change-password', { currentPassword, newPassword });
  },
};
