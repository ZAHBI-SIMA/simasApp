import api from './api';

// ── Types ─────────────────────────────────────────────────────────────────────

export interface GestionnaireStats {
  pending: number;
  issuedTotal: number;
  issuedToday: number;
  issuedThisMonth: number;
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
}

export interface HealthSubscription {
  id: string;
  status: string;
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
  product: { id: string; name: string; slug: string };
  formula: { id: string; name: string; coverageRate: number | null; householdPricing: any };
  client: { fullName: string; phone: string; email: string | null } | null;
}

export interface IssueContractPayload {
  startDate: string;
  endDate: string;
  policeNumber?: string;
}

// ── Service ───────────────────────────────────────────────────────────────────

export const gestionnaireService = {
  getStats(): Promise<{ data: GestionnaireStats }> {
    return api.get('/gestionnaire/stats');
  },

  listSubscriptions(params: { page?: number; limit?: number; mode?: 'pending' | 'issued' }): Promise<any> {
    return api.get('/gestionnaire/subscriptions', { params });
  },

  getSubscription(id: string): Promise<{ data: HealthSubscription }> {
    return api.get(`/gestionnaire/subscriptions/${id}`);
  },

  issueContract(id: string, payload: IssueContractPayload): Promise<{ data: HealthSubscription }> {
    return api.post(`/gestionnaire/subscriptions/${id}/issue-contract`, payload);
  },
};
