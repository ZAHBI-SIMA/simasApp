import { GoogleGenerativeAI } from '@google/generative-ai';
import { logger } from '../../shared/logger';

interface AnalysisRequest {
  conditions: string[];
  age: number;
  gender: string;
  hasOtherConditions: boolean;
  eligibilityStatus: string;
  surchargeRate?: number;
}

interface AIAnalysis {
  summary: string;
  recommendations: string[];
  risks: string[];
  preventiveMeasures: string[];
  disclaimers: string;
}

class HealthAIService {
  private client: GoogleGenerativeAI | null = null;
  private model: any = null;

  private ensureInitialized(): void {
    if (this.client) return;

    const apiKey = process.env.GOOGLE_AI_API_KEY;
    if (!apiKey) {
      throw new Error('GOOGLE_AI_API_KEY is not defined in environment variables');
    }
    
    this.client = new GoogleGenerativeAI(apiKey);
    this.model = this.client.getGenerativeModel({ model: 'gemini-pro' });
  }

  /**
   * Analyze health questionnaire responses using AI
   */
  async analyzeHealthResponse(request: AnalysisRequest): Promise<AIAnalysis> {
    try {
      this.ensureInitialized();

      const prompt = this.buildPrompt(request);
      
      logger.info('Calling Google AI for health analysis', {
        conditions: request.conditions.length,
        age: request.age,
        status: request.eligibilityStatus,
      });

      const result = await this.model!.generateContent(prompt);
      const text = result.response.text();

      return this.parseAnalysisResponse(text);
    } catch (error: any) {
      logger.error('Error calling Google AI', { error: error.message });
      throw new Error(`AI analysis failed: ${error.message}`);
    }
  }

  /**
   * Build the prompt for AI analysis
   */
  private buildPrompt(request: AnalysisRequest): string {
    const conditionsText = request.conditions.length > 0 
      ? request.conditions.join(', ')
      : 'Aucune condition chronique déclarée';

    const statusText = {
      'eligible': 'Éligible sans surcharge',
      'eligible_with_surcharge': `Éligible avec ${request.surchargeRate}% de surcharge`,
      'not_guaranteed': 'Couverture partielle (non garantie)',
      'excluded': 'Inéligible pour cette couverture',
    }[request.eligibilityStatus] || 'Statut inconnu';

    return `Tu es un expert en assurance santé et en conseils médicaux. Analyse les informations de santé suivantes et fournis des conseils spécifiques et personnalisés.

DONNÉES PERSONNELLES:
- Âge: ${request.age} ans
- Genre: ${request.gender}
- Conditions chroniques: ${conditionsText}
- Autres conditions à investiguer: ${request.hasOtherConditions ? 'Oui' : 'Non'}
- Statut d'éligibilité: ${statusText}

Fournis une analyse complète au format suivant (sur une seule ligne, avec des séparateurs |):
RÉSUMÉ: [Un résumé en 1-2 phrases court et direct]|RECOMMANDATIONS: [3-4 recommandations de santé générales, séparées par des virgules]|RISQUES: [2-3 risques potentiels identifiés, séparés par des virgules]|MESURES_PRÉVENTIVES: [3-4 mesures préventives, séparées par des virgules]|AVERTISSEMENTS: [Clause légale: Cette analyse est informative et ne remplace pas un avis médical professionnel. Consultez toujours un professionnel de santé.]

Sois concis, pratique et en français.`;
  }

  /**
   * Parse the AI response into structured data
   */
  private parseAnalysisResponse(text: string): AIAnalysis {
    try {
      // Parse the pipe-separated format
      const sections = text.split('|').reduce((acc: any, section: string) => {
        const [key, ...valueParts] = section.split(':');
        const cleanKey = key.trim().toLowerCase();
        const value = valueParts.join(':').trim();

        if (cleanKey.includes('résumé')) acc.summary = value;
        else if (cleanKey.includes('recommandations')) {
          acc.recommendations = value.split(',').map((r: string) => r.trim()).filter((r: string) => r);
        }
        else if (cleanKey.includes('risques')) {
          acc.risks = value.split(',').map((r: string) => r.trim()).filter((r: string) => r);
        }
        else if (cleanKey.includes('mesures')) {
          acc.preventiveMeasures = value.split(',').map((r: string) => r.trim()).filter((r: string) => r);
        }
        else if (cleanKey.includes('avertissement')) acc.disclaimers = value;

        return acc;
      }, {});

      return {
        summary: sections.summary || 'Analyse complétée',
        recommendations: sections.recommendations || [],
        risks: sections.risks || [],
        preventiveMeasures: sections.preventiveMeasures || [],
        disclaimers: sections.disclaimers || 'Consultez un professionnel de santé.',
      };
    } catch (error) {
      logger.warn('Error parsing AI response, returning default', { error });
      return {
        summary: 'Analyse santé disponible',
        recommendations: [
          'Consultez régulièrement votre médecin',
          'Maintenez une bonne hygiène de vie',
          'Respectez vos traitements prescrits',
        ],
        risks: ['Complications non détectées', 'Aggravation des conditions existantes'],
        preventiveMeasures: ['Suivi médical régulier', 'Exercice physique modéré', 'Alimentation équilibrée'],
        disclaimers: 'Cette analyse est informative. Consultez un professionnel de santé pour des conseils personnalisés.',
      };
    }
  }
}

export const healthAIService = new HealthAIService();
