export interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  created_at: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
  errors?: string[];
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
}

// ─────────────────────────────────────────────
// HEALTH PRODUCT (RELAX SANTÉ)
// ─────────────────────────────────────────────

export type HealthCondition =
  | 'adenome_prostate'
  | 'asthme'
  | 'diabete'
  | 'drepanocytose'
  | 'dysthyroidie'
  | 'epilepsie'
  | 'glaucome'
  | 'goutte'
  | 'hepatite_virale'
  | 'hernie_discale'
  | 'hypertension'
  | 'fibrome_uterin'
  | 'kyste_ovarien'
  | 'hypercholesterolemie'
  | 'cancer'
  | 'vih'
  | 'insuffisance_renale';

export type EligibilityStatus =
  | 'eligible'
  | 'eligible_with_surcharge'
  | 'not_guaranteed'
  | 'excluded';

export interface HealthConditionInfo {
  id: HealthCondition;
  name: string;
  label: string;
  category?: 'cardiovascular' | 'endocrine' | 'infection' | 'other';
}

export interface EligibilityResult {
  status: EligibilityStatus;
  surchargeRate?: number; // Percentage (e.g., 30, 50, 100)
  message: string;
  requiresHospitalization?: boolean;
  selectedConditions: HealthCondition[];
  conflictingCondition?: string;
  age?: number;
  gender?: string;
  hasOtherConditions?: boolean;
}

export interface HealthQuestionnaire {
  conditions: HealthCondition[];
  age: number;
  gender: 'M' | 'F' | 'Other';
  hasOtherConditions: boolean;
}
