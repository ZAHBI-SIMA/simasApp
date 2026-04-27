import api from './api';

export interface PartenaireStats {
  pending: number;
  issuedTotal: number;
  issuedToday: number;
  issuedThisMonth: number;
}

export interface HealthPerson {
  type: string;
  name: string;
  profession?: string;
  birthDate?: string;
  gender?: string;
  phone?: string;
  cmuNumber?: string;
}

export interface HealthSubscription {
  id: string;
  subscriberName: string;
  subscriberPhone: string;
  coverageType: string | null;
  premiumPaid: string | null;
  contractNumber: string | null;
  startDate: string | null;
  endDate: string | null;
  status: string;
  createdAt: string;
  updatedAt: string;
  healthInsuredPersons: HealthPerson[] | null;
  formula: { id: string; name: string; coverageRate: number | null };
  product: { id: string; name: string; slug: string };
  client: { fullName: string; phone: string; email?: string } | null;
}

export interface IssueContractPayload {
  startDate: string;
  endDate: string;
  policeNumber?: string;
}

export const partenaireService = {
  getStats: () => api.get('/partenaire/stats'),

  listSubscriptions: (params: { page?: number; limit?: number; mode?: 'pending' | 'issued' }) =>
    api.get('/partenaire/subscriptions', { params }),

  listProspects: (params: { page?: number; limit?: number; search?: string }) =>
    api.get('/partenaire/prospects', { params }),

  getSubscription: (id: string) => api.get(`/partenaire/subscriptions/${id}`),

  issueContract: (id: string, payload: IssueContractPayload) =>
    api.post(`/partenaire/subscriptions/${id}/issue-contract`, payload),
};
