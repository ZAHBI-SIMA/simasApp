import type {
  HealthCondition,
  EligibilityResult,
  EligibilityStatus,
  HealthConditionInfo,
} from '@/types/index';

/**
 * Database of health conditions with their properties
 */
export const HEALTH_CONDITIONS: Record<HealthCondition, HealthConditionInfo> = {
  adenome_prostate: {
    id: 'adenome_prostate',
    name: 'Adénome de la prostate',
    label: 'Adénome de la prostate',
    category: 'other',
  },
  asthme: {
    id: 'asthme',
    name: 'Asthme',
    label: 'Asthme',
    category: 'other',
  },
  diabete: {
    id: 'diabete',
    name: 'Diabète',
    label: 'Diabète',
    category: 'endocrine',
  },
  drepanocytose: {
    id: 'drepanocytose',
    name: 'Drépanocytose',
    label: 'Drépanocytose',
    category: 'other',
  },
  dysthyroidie: {
    id: 'dysthyroidie',
    name: 'Dysthyroïdie (hyper et hypothyroïdie / goître)',
    label: 'Dysthyroïdie',
    category: 'endocrine',
  },
  epilepsie: {
    id: 'epilepsie',
    name: 'Épilepsie',
    label: 'Épilepsie',
    category: 'other',
  },
  glaucome: {
    id: 'glaucome',
    name: 'Glaucome',
    label: 'Glaucome',
    category: 'other',
  },
  goutte: {
    id: 'goutte',
    name: 'Goutte',
    label: 'Goutte',
    category: 'other',
  },
  hepatite_virale: {
    id: 'hepatite_virale',
    name: 'Hépatite virale',
    label: 'Hépatite virale',
    category: 'infection',
  },
  hernie_discale: {
    id: 'hernie_discale',
    name: 'Hernie discale',
    label: 'Hernie discale',
    category: 'other',
  },
  hypertension: {
    id: 'hypertension',
    name: 'Hypertension artérielle (HTA)',
    label: 'Hypertension',
    category: 'cardiovascular',
  },
  fibrome_uterin: {
    id: 'fibrome_uterin',
    name: 'Fibrome utérin',
    label: 'Fibrome utérin',
    category: 'other',
  },
  kyste_ovarien: {
    id: 'kyste_ovarien',
    name: 'Kyste ovarien',
    label: 'Kyste ovarien',
    category: 'other',
  },
  hypercholesterolemie: {
    id: 'hypercholesterolemie',
    name: 'Hypercholestérolémie',
    label: 'Hypercholestérolémie',
    category: 'cardiovascular',
  },
  cancer: {
    id: 'cancer',
    name: 'Cancer',
    label: 'Cancer',
    category: 'other',
  },
  vih: {
    id: 'vih',
    name: 'VIH',
    label: 'VIH',
    category: 'infection',
  },
  insuffisance_renale: {
    id: 'insuffisance_renale',
    name: 'Insuffisance rénale',
    label: 'Insuffisance rénale',
    category: 'other',
  },
};

/**
 * Eligibility rules for health conditions
 * Based on the provided coverage table
 */
interface ConditionRule {
  surcharge?: number; // 0-100 (percentage)
  status: EligibilityStatus;
  requiresHospitalization: boolean;
  message: string;
}

const CONDITION_RULES: Record<HealthCondition, ConditionRule> = {
  // 100% with mandatory hospitalization
  adenome_prostate: {
    surcharge: 100,
    status: 'eligible_with_surcharge',
    requiresHospitalization: true,
    message: '100% Prime Package avec Hospitalisation obligatoire',
  },
  // 30% with mandatory hospitalization
  asthme: {
    surcharge: 30,
    status: 'eligible_with_surcharge',
    requiresHospitalization: true,
    message: '30% Prime Package avec Hospitalisation obligatoire',
  },
  // 100% with mandatory hospitalization
  diabete: {
    surcharge: 100,
    status: 'eligible_with_surcharge',
    requiresHospitalization: true,
    message: '100% Prime Package avec Hospitalisation obligatoire',
  },
  // 50% with mandatory hospitalization
  drepanocytose: {
    surcharge: 50,
    status: 'eligible_with_surcharge',
    requiresHospitalization: true,
    message: '50% Prime Package avec Hospitalisation obligatoire',
  },
  // 100% with mandatory hospitalization
  dysthyroidie: {
    surcharge: 100,
    status: 'eligible_with_surcharge',
    requiresHospitalization: true,
    message: '100% Prime Package avec Hospitalisation obligatoire',
  },
  // Not guaranteed
  epilepsie: {
    status: 'not_guaranteed',
    requiresHospitalization: false,
    message: 'Non garanti',
  },
  // 50% with mandatory hospitalization
  glaucome: {
    surcharge: 50,
    status: 'eligible_with_surcharge',
    requiresHospitalization: true,
    message: '50% Prime Package avec Hospitalisation obligatoire',
  },
  // 50% with mandatory hospitalization
  goutte: {
    surcharge: 50,
    status: 'eligible_with_surcharge',
    requiresHospitalization: true,
    message: '50% Prime Package avec Hospitalisation obligatoire',
  },
  // Excluded
  hepatite_virale: {
    status: 'excluded',
    requiresHospitalization: false,
    message: 'Exclu',
  },
  // Excluded
  hernie_discale: {
    status: 'excluded',
    requiresHospitalization: false,
    message: 'Exclu',
  },
  // 100% with mandatory hospitalization
  hypertension: {
    surcharge: 100,
    status: 'eligible_with_surcharge',
    requiresHospitalization: true,
    message: '100% Prime Package avec Hospitalisation obligatoire',
  },
  // 100% with mandatory hospitalization
  fibrome_uterin: {
    surcharge: 100,
    status: 'eligible_with_surcharge',
    requiresHospitalization: true,
    message: '100% Prime Package avec Hospitalisation obligatoire',
  },
  // 100% with mandatory hospitalization
  kyste_ovarien: {
    surcharge: 100,
    status: 'eligible_with_surcharge',
    requiresHospitalization: true,
    message: '100% Prime Package avec Hospitalisation obligatoire',
  },
  // 50% with mandatory hospitalization
  hypercholesterolemie: {
    surcharge: 50,
    status: 'eligible_with_surcharge',
    requiresHospitalization: true,
    message: '50% Prime Package avec Hospitalisation obligatoire',
  },
  // Excluded
  cancer: {
    status: 'excluded',
    requiresHospitalization: false,
    message: 'Exclu',
  },
  // Not guaranteed (handled by state)
  vih: {
    status: 'not_guaranteed',
    requiresHospitalization: false,
    message: 'Non garanti (PEC de l\'État)',
  },
  // Excluded
  insuffisance_renale: {
    status: 'excluded',
    requiresHospitalization: false,
    message: 'Exclu',
  },
};

/**
 * Combinations that have special rules (exclusions)
 */
interface CombinationRule {
  conditions: HealthCondition[];
  status: EligibilityStatus;
  message: string;
}

const COMBINATION_RULES: CombinationRule[] = [
  {
    conditions: ['hypertension', 'diabete'],
    status: 'excluded',
    message: 'Combinaison HTA + Diabète : Exclu',
  },
  {
    conditions: ['hypertension', 'diabete', 'hypercholesterolemie'],
    status: 'excluded',
    message: 'Combinaison HTA + Diabète + Hypercholestérolémie : Exclu',
  },
  {
    conditions: ['fibrome_uterin', 'kyste_ovarien'],
    status: 'eligible_with_surcharge',
    surcharge: 100,
    requiresHospitalization: true,
    message: '100% Prime Package avec Hospitalisation obligatoire',
  },
];

/**
 * Check eligibility based on selected health conditions
 * @param conditions - Selected health conditions
 * @returns Eligibility result
 */
export function checkEligibility(conditions: HealthCondition[]): EligibilityResult {
  // Remove duplicates
  const uniqueConditions = Array.from(new Set(conditions));

  // Check for excluded conditions first
  const excludedCondition = uniqueConditions.find(
    (c) => CONDITION_RULES[c].status === 'excluded'
  );

  if (excludedCondition) {
    return {
      status: 'excluded',
      selectedConditions: uniqueConditions,
      conflictingCondition: HEALTH_CONDITIONS[excludedCondition].name,
      message: `La condition "${HEALTH_CONDITIONS[excludedCondition].name}" est exclue de la couverture.`,
    };
  }

  // Check for combination rules (they must be checked before individual rules)
  for (const rule of COMBINATION_RULES) {
    const ruleConditions = new Set(rule.conditions);
    const selectedSet = new Set(uniqueConditions);

    // Check if all rule conditions are selected
    const hasAllConditions = rule.conditions.every((c) => selectedSet.has(c));

    if (hasAllConditions && rule.conditions.length > 1) {
      return {
        status: rule.status,
        surchargeRate: 'surcharge' in rule ? rule.surcharge : undefined,
        selectedConditions: uniqueConditions,
        message: rule.message,
        requiresHospitalization: 'requiresHospitalization' in rule ? rule.requiresHospitalization : false,
      };
    }
  }

  // If no conditions selected, eligible without surcharge
  if (uniqueConditions.length === 0) {
    return {
      status: 'eligible',
      selectedConditions: [],
      message: 'Vous êtes éligible sans surcharge.',
    };
  }

  // Check individual conditions
  let maxSurcharge = 0;
  let hasNotGuaranteed = false;
  let requiresHospitalization = false;

  for (const condition of uniqueConditions) {
    const rule = CONDITION_RULES[condition];

    if (rule.status === 'not_guaranteed') {
      hasNotGuaranteed = true;
    }

    if (rule.surcharge && rule.surcharge > maxSurcharge) {
      maxSurcharge = rule.surcharge;
    }

    if (rule.requiresHospitalization) {
      requiresHospitalization = true;
    }
  }

  // Determine final status
  let finalStatus: EligibilityStatus;
  let message: string;

  if (hasNotGuaranteed) {
    finalStatus = 'not_guaranteed';
    message = 'Une ou plusieurs de vos conditions ne sont pas garanties.';
  } else if (maxSurcharge > 0) {
    finalStatus = 'eligible_with_surcharge';
    message = `Vous êtes éligible avec une surcharge de ${maxSurcharge}%${requiresHospitalization ? ' et l\'hospitalisation est obligatoire' : ''}.`;
  } else {
    finalStatus = 'eligible';
    message = 'Vous êtes éligible sans surcharge.';
  }

  return {
    status: finalStatus,
    surchargeRate: maxSurcharge || undefined,
    selectedConditions: uniqueConditions,
    message,
    requiresHospitalization: requiresHospitalization || undefined,
  };
}

/**
 * Get all available health conditions
 */
export function getAllHealthConditions(): HealthConditionInfo[] {
  return Object.values(HEALTH_CONDITIONS);
}

/**
 * Get condition info by ID
 */
export function getHealthCondition(id: HealthCondition): HealthConditionInfo | null {
  return HEALTH_CONDITIONS[id] || null;
}
