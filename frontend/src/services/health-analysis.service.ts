import api from './api';
import type { EligibilityResult } from '@/types/index';

export interface HealthAnalysisRequest {
  conditions: string[];
  age: number;
  gender: string;
  hasOtherConditions: boolean;
  eligibilityStatus: string;
  surchargeRate?: number;
}

export interface HealthAnalysis {
  summary: string;
  recommendations: string[];
  risks: string[];
  preventiveMeasures: string[];
  disclaimers: string;
}

class HealthAnalysisService {
  /**
   * Analyze health questionnaire responses with AI
   */
  async analyzeResponse(request: HealthAnalysisRequest): Promise<HealthAnalysis> {
    const response = await api.post<HealthAnalysis>('/health/analyze', request);
    return response.data || response;
  }
}

export const healthAnalysisService = new HealthAnalysisService();
