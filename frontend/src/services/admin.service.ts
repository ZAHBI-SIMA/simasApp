import api from './api';

// ─────────────────────────────────────────────
// TYPES
// ─────────────────────────────────────────────

export interface AdminStats {
  netPremiums: number;
  accessories: number;
  taxes: number;
  premiumTtc: number;   // Prime TTC = total collecté (netPremiums + accessories + taxes)
  contracts: number;
  totalContracts: number;
  claims: number;
  clients: number;
  products: number;
  productList: ProductSummary[];
}

export interface DashboardData {
  monthly: { label: string; premiums: number; taxes: number; claims: number }[];
  quarterly: { label: string; active: number; expired: number }[];
  claimsPaid: number;
  churnRate: number;
  compensatedClaims: number;
}

export type SubscriptionStatus =
  | 'DRAFT'
  | 'PENDING_PAYMENT'
  | 'NOT_ELIGIBLE'
  | 'ACTIVE'
  | 'SUSPENDED'
  | 'EXPIRED'
  | 'CANCELLED';

export type ClaimStatus =
  | 'DECLARED'
  | 'UNDER_REVIEW'
  | 'MISSING_DOCUMENTS'
  | 'VALIDATED'
  | 'REJECTED'
  | 'COMPENSATED';

export type AdminRole =
  | 'SUPER_ADMIN'
  | 'ADMIN_COMPAGNIE'
  | 'GESTIONNAIRE_SINISTRES'
  | 'GESTIONNAIRE_COMMERCIAL';

export interface ProductSummary {
  id: string;
  slug: string;
  name: string;
  accentColor: string;
}

export interface FormulaSummary {
  id: string;
  name: string;
}

export interface ClientSummary {
  id: string;
  username: string;
  fullName: string;
  phone: string;
}

export interface ClientAdmin {
  id: string;
  username: string;
  fullName: string;
  phone: string;
  email: string | null;
  activityType: string;
  createdAt: string;
  _count: { subscriptions: number; claims: number };
}

export interface ClientDetail extends ClientAdmin {
  mustChangePassword: boolean;
  temporaryPassword: string | null;
  subscriptions: Array<{
    id: string;
    contractNumber: string | null;
    status: SubscriptionStatus;
    premiumPaid: string | null;
    startDate: string | null;
    endDate: string | null;
    product: { name: string; accentColor: string };
    formula: { name: string };
    createdAt: string;
  }>;
}

export interface Subscription {
  id: string;
  status: SubscriptionStatus;
  subscriberName: string;
  subscriberPhone: string;
  insuredName: string;
  insuredPhone: string;
  insuredBirthDate: string;
  insuredCniNumber: string;
  activityType: string;
  activityClass: string | null;
  beneficiaryName: string;
  beneficiaryPhone: string;
  contractNumber: string | null;
  contractPdfUrl: string | null;
  startDate: string | null;
  endDate: string | null;
  premiumPaid: string | null;
  premiumFrequency: string | null;
  paymentMode: string | null;
  formulaVersion: number;
  waveTransactionId: string | null;
  waveStatus: string | null;
  paidAt: string | null;
  isEligible: boolean | null;
  eligibilityReason: string | null;
  selectedOptions: unknown;
  product: ProductSummary;
  formula: FormulaSummary;
  client: ClientSummary | null;
  createdAt: string;
  updatedAt: string;
}

export interface AdminInstallmentLine {
  id:          string;
  monthNumber: number;
  dueDate:     string;
  amount:      string | number;
  status:      'PENDING' | 'PAID' | 'OVERDUE';
  paidAt:      string | null;
}

export interface InstallmentStats {
  total:                number;
  paid:                 number;
  overdue:              number;
  pending:              number;
  totalAmountPaid:      number;
  totalAmountRemaining: number;
}

export interface ContractDetail extends Subscription {
  effectivePremium:    string | null;
  upfrontAmount:       string | null;
  upfrontPercent:      number | null;
  installmentCount:    number | null;
  monthlyInstallment:  string | null;
  installmentLastDate: string | null;
  coverageType:        string | null;
  healthInsuredPersons: Array<{
    type: string; name: string; birthDate?: string;
    gender?: string; phone?: string; profession?: string;
    cmuNumber?: string; address?: string; subPoliceNumber?: string;
  }> | null;
  wavePhoneNumber:     string | null;
  medicalReviewNote:   string | null;
  medicalReviewedAt:   string | null;
  suspensionReason:    string | null;
  cancellationReason:  string | null;
  installments:        AdminInstallmentLine[];
  installmentStats:    InstallmentStats | null;
  formula: FormulaSummary & { guarantees: unknown };
  client: (ClientSummary & { email: string | null; createdAt: string; mustChangePassword: boolean }) | null;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  description: string;
  accentColor: string;
  bannerImage: string | null;
  isActive: boolean;
  sortOrder: number;
  formulas: Array<{
    id: string;
    name: string;
    isActive: boolean;
    isPrivate: boolean;
    version: number;
  }>;
  _count: { subscriptions: number };
  createdAt: string;
  updatedAt: string;
}

export interface Formula {
  id: string;
  productId: string;
  name: string;
  description: string | null;
  guarantees: unknown;
  pricingGrid: unknown;
  option1Surcharge: string | null;
  option2Surcharges: unknown;
  isActive: boolean;
  isPrivate: boolean;
  version: number;
  product: ProductSummary;
  _count: { subscriptions: number };
  createdAt: string;
  updatedAt: string;
}

export interface ClaimNote {
  id: string;
  authorId: string;
  authorRole: string;
  content: string;
  isInternal: boolean;
  createdAt: string;
}

export interface Claim {
  id: string;
  claimNumber: string;
  status: ClaimStatus;
  nature: string;
  description: string;
  incidentDate: string;
  documents: unknown;
  contractNumber: string;
  productId: string;
  assignedTo: string | null;
  client: { id: string; fullName: string; phone: string; email: string | null; username: string };
  notes?: ClaimNote[];
  _count?: { notes: number };
  createdAt: string;
  updatedAt: string;
}

export interface AdminUser {
  id: string;
  email: string;
  fullName: string;
  role: AdminRole;
  isActive: boolean;
  lastLoginAt: string | null;
  createdAt: string;
}

export type AuditActorType = 'client' | 'admin' | 'gestionnaire' | 'partenaire' | 'anonymous';

export interface AuditLog {
  id: string;
  actorId: string;
  actorType: AuditActorType;
  actorRole: string | null;
  action: string;
  resource: string;
  resourceId: string | null;
  metadata: Record<string, unknown> | null;
  ipAddress: string | null;
  userAgent: string | null;
  createdAt: string;
  // Champs enrichis côté backend
  actorName: string | null;
  actorIdentifier: string | null;
}

export interface AuditLogFacets {
  actions: string[];
  resources: string[];
  actorTypes: string[];
}

export type PartnerType   = 'DISTRIBUTOR' | 'PROVIDER';
export type PartnerStatus = 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';

export interface ProductAccess {
  id:             string;
  partnerId:      string;
  productId:      string;
  commissionRate: string | null;
  createdAt:      string;
  product: { id: string; name: string; slug: string; category: string; isActive: boolean };
}

export interface HealthPartner {
  id:          string;
  companyName: string;
  email:       string;
  phone:       string | null;
  address:     string | null;
  contactName: string | null;
  isActive:    boolean;
  lastLoginAt: string | null;
  createdAt:   string;
  _count?: { subscriptions: number };
}

export interface Partner {
  id:          string;
  type:        PartnerType;
  name:        string;
  code:        string;
  contactName: string | null;
  phone:       string | null;
  email:       string | null;
  city:        string | null;
  address:     string | null;
  description: string | null;
  specialty:   string | null;
  commission:  string | null;
  status:      PartnerStatus;
  createdAt:   string;
  updatedAt:   string;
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

// ─────────────────────────────────────────────
// SERVICE
// ─────────────────────────────────────────────

export const adminService = {
  // Stats
  getStats(params?: { dateFrom?: string; dateTo?: string; productIds?: string }): Promise<ApiResponse<AdminStats>> {
    return api.get('/admin/stats', { params });
  },

  getDashboard(params?: { dateFrom?: string; dateTo?: string; productIds?: string }): Promise<ApiResponse<DashboardData>> {
    return api.get('/admin/dashboard', { params });
  },

  // Contrats
  listContracts(params?: {
    page?: number;
    limit?: number;
    search?: string;
    productId?: string;
    status?: string;
    dateFrom?: string;
    dateTo?: string;
    view?: 'active' | 'pending';
  }): Promise<PaginatedResponse<Subscription>> {
    return api.get('/admin/contracts', { params });
  },

  getContractDetail(id: string): Promise<ApiResponse<ContractDetail>> {
    return api.get(`/admin/contracts/${id}`);
  },

  // Clients
  listClients(params?: {
    page?: number;
    limit?: number;
    search?: string;
    productId?: string;
    dateFrom?: string;
    dateTo?: string;
  }): Promise<PaginatedResponse<ClientAdmin>> {
    return api.get('/admin/clients', { params });
  },

  getClient(id: string): Promise<ApiResponse<ClientDetail>> {
    return api.get(`/admin/clients/${id}`);
  },

  // Souscriptions
  listSubscriptions(params?: {
    page?: number;
    limit?: number;
    status?: SubscriptionStatus | '';
    productId?: string;
    search?: string;
  }): Promise<PaginatedResponse<Subscription>> {
    return api.get('/admin/subscriptions', { params });
  },

  getSubscription(id: string): Promise<ApiResponse<Subscription>> {
    return api.get(`/admin/subscriptions/${id}`);
  },

  updateSubscriptionStatus(id: string, status: SubscriptionStatus): Promise<ApiResponse<Subscription>> {
    return api.patch(`/admin/subscriptions/${id}/status`, { status });
  },

  // Produits
  listProducts(): Promise<ApiResponse<Product[]>> {
    return api.get('/admin/products');
  },

  uploadProductBanner(file: File): Promise<ApiResponse<{ url: string }>> {
    const form = new FormData();
    form.append('image', file);
    return api.post('/admin/products/upload-banner', form, {
      transformRequest: (data, headers) => {
        if (headers) delete (headers as Record<string, unknown>)['Content-Type'];
        return data;
      },
    });
  },

  createProduct(data: {
    slug: string;
    name: string;
    description: string;
    accentColor: string;
    bannerImage?: string;
    sortOrder?: number;
  }): Promise<ApiResponse<Product>> {
    return api.post('/admin/products', data);
  },

  updateProduct(
    id: string,
    data: Partial<{ name: string; description: string; accentColor: string; bannerImage: string | null; sortOrder: number; isActive: boolean }>,
  ): Promise<ApiResponse<Product>> {
    return api.put(`/admin/products/${id}`, data);
  },

  toggleProduct(id: string): Promise<ApiResponse<Product>> {
    return api.patch(`/admin/products/${id}/toggle`);
  },

  // Formules
  listFormulas(productId?: string): Promise<ApiResponse<Formula[]>> {
    return api.get('/admin/formulas', { params: productId ? { productId } : undefined });
  },

  createFormula(data: {
    productId: string;
    name: string;
    description?: string;
    guarantees: unknown;
    pricingGrid: unknown;
    isActive?: boolean;
    isPrivate?: boolean;
  }): Promise<ApiResponse<Formula>> {
    return api.post('/admin/formulas', data);
  },

  updateFormula(
    id: string,
    data: Partial<{
      name: string;
      description: string;
      guarantees: unknown;
      pricingGrid: unknown;
      isActive: boolean;
      isPrivate: boolean;
    }>,
  ): Promise<ApiResponse<Formula>> {
    return api.put(`/admin/formulas/${id}`, data);
  },

  toggleFormula(id: string): Promise<ApiResponse<Formula>> {
    return api.patch(`/admin/formulas/${id}/toggle`);
  },

  // Sinistres
  listClaims(params?: {
    page?: number;
    limit?: number;
    status?: ClaimStatus | '';
    assignedTo?: string;
    search?: string;
  }): Promise<PaginatedResponse<Claim>> {
    return api.get('/admin/claims', { params });
  },

  getClaim(id: string): Promise<ApiResponse<Claim>> {
    return api.get(`/admin/claims/${id}`);
  },

  updateClaimStatus(id: string, status: ClaimStatus): Promise<ApiResponse<Claim>> {
    return api.patch(`/admin/claims/${id}/status`, { status });
  },

  assignClaim(id: string, adminId: string | null): Promise<ApiResponse<Claim>> {
    return api.patch(`/admin/claims/${id}/assign`, { adminId });
  },

  addClaimNote(
    id: string,
    data: { content: string; isInternal?: boolean },
  ): Promise<ApiResponse<ClaimNote>> {
    return api.post(`/admin/claims/${id}/notes`, data);
  },

  // Partenaires
  listPartners(params?: {
    type?: PartnerType | '';
    status?: PartnerStatus | '';
    search?: string;
    page?: number;
    limit?: number;
  }): Promise<PaginatedResponse<Partner>> {
    return api.get('/admin/partners', { params });
  },

  getPartner(id: string): Promise<ApiResponse<Partner>> {
    return api.get(`/admin/partners/${id}`);
  },

  createPartner(data: {
    type: PartnerType;
    name: string;
    code: string;
    contactName?: string;
    phone?: string;
    email?: string;
    city?: string;
    address?: string;
    description?: string;
    specialty?: string;
    commission?: number;
    temporaryPassword?: string;
  }): Promise<ApiResponse<Partner>> {
    return api.post('/admin/partners', data);
  },

  updatePartner(id: string, data: Partial<{
    name: string;
    contactName: string;
    phone: string;
    email: string;
    city: string;
    address: string;
    description: string;
    specialty: string;
    commission: number;
    status: PartnerStatus;
  }>): Promise<ApiResponse<Partner>> {
    return api.put(`/admin/partners/${id}`, data);
  },

  togglePartner(id: string): Promise<ApiResponse<Partner>> {
    return api.patch(`/admin/partners/${id}/toggle`);
  },

  deletePartner(id: string): Promise<ApiResponse<null>> {
    return api.delete(`/admin/partners/${id}`);
  },

  setPartnerPassword(id: string, password: string): Promise<ApiResponse<{ id: string; name: string; email: string; type: string; isActive: boolean }>> {
    return api.post(`/admin/partners/${id}/set-password`, { password });
  },

  // Accès produits (distributeur)
  listPartnerProductAccesses(partnerId: string): Promise<ApiResponse<ProductAccess[]>> {
    return api.get(`/admin/partners/${partnerId}/product-accesses`);
  },

  addPartnerProductAccess(partnerId: string, data: { productId: string; commissionRate?: number }): Promise<ApiResponse<ProductAccess>> {
    return api.post(`/admin/partners/${partnerId}/product-accesses`, data);
  },

  updatePartnerProductAccess(partnerId: string, productId: string, data: { commissionRate: number | null }): Promise<ApiResponse<ProductAccess>> {
    return api.patch(`/admin/partners/${partnerId}/product-accesses/${productId}`, data);
  },

  removePartnerProductAccess(partnerId: string, productId: string): Promise<ApiResponse<null>> {
    return api.delete(`/admin/partners/${partnerId}/product-accesses/${productId}`);
  },

  // Gestionnaires santé (HealthPartner)
  listHealthPartners(params?: { page?: number; limit?: number; search?: string }): Promise<PaginatedResponse<HealthPartner>> {
    return api.get('/admin/health-partners', { params });
  },

  getHealthPartner(id: string): Promise<ApiResponse<HealthPartner>> {
    return api.get(`/admin/health-partners/${id}`);
  },

  // Rapports
  getReportsOverview(): Promise<ApiResponse<unknown>> {
    return api.get('/admin/reports/overview');
  },

  // Utilisateurs admin
  listAdminUsers(): Promise<ApiResponse<AdminUser[]>> {
    return api.get('/admin/users');
  },

  createAdminUser(data: {
    email: string;
    fullName: string;
    password: string;
    role: AdminRole;
  }): Promise<ApiResponse<AdminUser>> {
    return api.post('/admin/users', data);
  },

  updateAdminUser(
    id: string,
    data: Partial<{ fullName: string; role: AdminRole; isActive: boolean; password: string }>,
  ): Promise<ApiResponse<AdminUser>> {
    return api.patch(`/admin/users/${id}`, data);
  },

  // Journal d'activité
  listAuditLogs(params?: {
    page?: number;
    limit?: number;
    actorType?: AuditActorType | '';
    action?: string;
    resource?: string;
    search?: string;
    dateFrom?: string;
    dateTo?: string;
  }): Promise<PaginatedResponse<AuditLog>> {
    return api.get('/admin/audit-logs', { params });
  },

  getAuditLogFacets(): Promise<ApiResponse<AuditLogFacets>> {
    return api.get('/admin/audit-logs/facets');
  },
};
