import bcrypt from 'bcryptjs';
import { Prisma } from '@prisma/client';
import { prisma } from './database';

const ADMIN_EMAIL = 'admin@simassurance.com';
const ADMIN_PASSWORD = 'Admin@2026';

const GESTIONNAIRE_EMAIL = 'gestionnaire@gmail.com';
const GESTIONNAIRE_PASSWORD = 'gest@123';

const PARTENAIRE_EMAIL = 'partenaire@sante.ci';
const PARTENAIRE_PASSWORD = 'partenaire@123';

// ── Produits ──────────────────────────────────────────────────────────────────
const products = [
  {
    slug: 'individuel-accident',
    name: 'Assurance Individuelle Accidents',
    description: 'Assurance individuelle accident conçue pour protéger les travailleurs, artisans et indépendants contre les risques du quotidien.',
    accentColor: '#F97316',
    sortOrder: 1,
    category: 'accident',
  },
  {
    slug: 'deces',
    name: 'Assurance Décès',
    description: 'Protection financière pour votre famille en cas de décès. Garantissez leur avenir sereinement.',
    accentColor: '#6366F1',
    sortOrder: 2,
    category: 'life',
  },
  {
    slug: 'secupro',
    name: 'Assurance multi-professions',
    description: 'Solution complète de protection pour les professionnels et entrepreneurs avec couverture responsabilité civile.',
    accentColor: '#10B981',
    sortOrder: 3,
    category: 'professional',
  },
  {
    slug: 'home',
    name: 'Assurance Habitation',
    description: 'Protégez votre maison et vos biens contre les risques du quotidien : incendie, vol, dégâts des eaux.',
    accentColor: '#EC4899',
    sortOrder: 4,
    category: 'property',
  },
  {
    slug: 'relax-sante',
    name: 'Assurance Maladie',
    description:
      "Couverture santé familiale complète en Côte d'Ivoire : consultations, pharmacie, hospitalisation, maternité, dentaire et optique. 4 formules au choix (Essentiel, Équilibre, Confort, VIP) pour s'adapter à chaque budget. Âge limite de souscription : 60 ans.",
    accentColor: '#14B8A6',
    sortOrder: 5,
    category: 'health',
  },
  {
    slug: 'voyage',
    name: 'Assurance Voyage',
    description:
      "Protection essentielle pour vos déplacements : décès/IPT, frais de santé et bagages. 4 formules au choix (2Togos50, 4Togos, 6Togos, Bâ) avec prime par voyage dès 250 FCFA.",
    accentColor: '#0EA5E9',
    sortOrder: 6,
    category: 'travel',
  },
];

// ── Données partagées santé (affections chroniques, remises groupe, carences) ──
const RELAX_SANTE_CHRONIC_CONDITIONS = [
  { name: 'Adénome de la prostate', rate: 100, requiresHospOption: true },
  { name: 'Asthme', rate: 30, requiresHospOption: true },
  { name: 'Diabète', rate: 100, requiresHospOption: true },
  { name: 'Drépanocytose', rate: 50, requiresHospOption: true },
  { name: 'Dysthyroïdie (hyper/hypothyroïdie/goître)', rate: 100, requiresHospOption: true },
  { name: 'Épilepsie', excluded: true, note: 'Non garanti' },
  { name: 'Glaucome', rate: 50, requiresHospOption: true },
  { name: 'Goutte', rate: 50, requiresHospOption: true },
  { name: 'Hépatite virale', excluded: true },
  { name: 'Hernie discale', excluded: true },
  { name: 'Hypertension artérielle (HTA)', rate: 100, requiresHospOption: true },
  { name: 'Fibrome utérin', rate: 100, requiresHospOption: true },
  { name: 'Kyste ovarien', rate: 100, requiresHospOption: true },
  { name: 'Hypercholestérolémie', rate: 50, requiresHospOption: true },
  { name: 'HTA + Diabète', excluded: true },
  { name: 'HTA + Diabète + Hypercholestérolémie', excluded: true },
  { name: 'Cancer', excluded: true },
  { name: 'VIH', excluded: true, note: 'Non garanti (PEC de l\'État)' },
  { name: 'Insuffisance rénale', excluded: true },
  { name: 'Fibrome utérin + Kyste ovarien', rate: 100, requiresHospOption: true },
];

const RELAX_SANTE_GROUP_DISCOUNTS = [
  { minCount: 50, maxCount: 99, rate: 1.5, unit: 'individuals' },
  { minCount: 100, maxCount: 149, rate: 2.5, unit: 'individuals' },
  { minCount: 150, maxCount: 299, rate: 3, unit: 'individuals' },
  { minCount: 300, maxCount: null, rate: 5, unit: 'individuals' },
  { minCount: 11, maxCount: 20, rate: 1.5, unit: 'families' },
  { minCount: 21, maxCount: 30, rate: 2.5, unit: 'families' },
  { minCount: 31, maxCount: 60, rate: 3, unit: 'families' },
  { minCount: 61, maxCount: null, rate: 5, unit: 'families' },
];

const RELAX_SANTE_WAITING_PERIODS = { maternity: 270, hospitalization: 4 }; // jours
const RELAX_SANTE_MAX_AGE = 60;
const RELAX_SANTE_TERRITORIALITY = 'CI';

// ── Grille d'assurabilité RELAXSANTE (source: RELAXSANTE_Classement_Risques.xlsx) ──
// Niveaux : 1=standard, 2=à surveiller, 3=analyse inf., 4=analyse sup., 5=non assurable
const HEALTH_PATHOLOGIES = [
  // Niveau 1
  { code: 'CV02', label: 'Cholestérol élevé', category: '1-Cardiovasculaires', level: 1, commentary: 'Facteur de risque isolé mineur, traitement courant.', action: 'Accepter sans réserve' },
  // Niveau 2
  { code: 'CV01', label: 'Hypertension artérielle', category: '1-Cardiovasculaires', level: 2, commentary: 'Fréquente, traitable. Surprime possible si HTA sévère (stade 3).', action: 'Accepter + clause de suivi médical annuel' },
  { code: 'PU01', label: 'Asthme', category: '2-Pulmonaires', level: 2, commentary: 'Fréquent, contrôlable. Surveiller fréquence des crises.', action: 'Accepter + clause de suivi médical annuel' },
  { code: 'OC01', label: 'Glaucome', category: '3-Oculaires', level: 2, commentary: 'Pathologie chronique, coût prévisible. Surveiller évolution.', action: 'Accepter + clause de suivi médical annuel' },
  { code: 'UR01', label: 'Maladie de la prostate (hors cancer)', category: '4-Urinaires', level: 2, commentary: 'HBP courante chez >50 ans, traitement standard.', action: 'Accepter + clause de suivi médical annuel' },
  { code: 'GY01', label: 'Grossesse en cours', category: '6-Gynéco-obstétrique', level: 2, commentary: 'Assurable avec délai de carence maternité. Exclure >7 mois.', action: 'Accepter + clause de suivi médical annuel' },
  { code: 'GY02', label: 'Fibrome utérin', category: '6-Gynéco-obstétrique', level: 2, commentary: "Fréquent en Afrique de l'Ouest. Surveiller taille et symptômes.", action: 'Accepter + clause de suivi médical annuel' },
  { code: 'ME02', label: 'Hyper/hypothyroïdie ou goître', category: '7-Métaboliques', level: 2, commentary: 'Traitement substitutif standard. Surveillance biologique.', action: 'Accepter + clause de suivi médical annuel' },
  { code: 'NR02', label: 'Goutte', category: '9-Neuro-rhumatologiques', level: 2, commentary: 'Fréquente, traitement connu. Surveillance alimentation/uricémie.', action: 'Accepter + clause de suivi médical annuel' },
  { code: 'NR03', label: 'Hernie discale', category: '9-Neuro-rhumatologiques', level: 2, commentary: 'Risque chirurgical modéré. Surveillance posturale.', action: 'Accepter + clause de suivi médical annuel' },
  // Niveau 3
  { code: 'UR03', label: 'Autres maladies urinaires/rénales', category: '4-Urinaires', level: 3, commentary: 'Infections récurrentes, calculs. Analyse au cas par cas.', action: 'Soumettre au médecin-conseil pour avis' },
  { code: 'DI03', label: 'Autres maladies digestives', category: '5-Digestifs', level: 3, commentary: 'Ulcères, RGO, etc. Selon sévérité.', action: 'Soumettre au médecin-conseil pour avis' },
  { code: 'GY03', label: 'Kyste ovarien', category: '6-Gynéco-obstétrique', level: 3, commentary: 'Risque chirurgical. Analyse selon taille et type.', action: 'Soumettre au médecin-conseil pour avis' },
  { code: 'ME03', label: 'Autres maladies métab./endocr.', category: '7-Métaboliques', level: 3, commentary: 'Obésité morbide, Cushing, etc. Au cas par cas.', action: 'Soumettre au médecin-conseil pour avis' },
  { code: 'HE02', label: 'Autres maladies hématologiques', category: '8-Hématologiques', level: 3, commentary: 'Anémie chronique, thrombocytopénie, etc.', action: 'Soumettre au médecin-conseil pour avis' },
  { code: 'NR04', label: 'Autres maladies neuro-rhumato.', category: '9-Neuro-rhumatologiques', level: 3, commentary: 'SEP, Parkinson, polyarthrite, etc. Selon sévérité.', action: 'Soumettre au médecin-conseil pour avis' },
  { code: 'TU01', label: 'Tumeur bénigne', category: '10-Tumeurs', level: 3, commentary: 'Localisation et évolution déterminent le risque.', action: 'Soumettre au médecin-conseil pour avis' },
  { code: 'AU01', label: 'Autres maladies non citées', category: '11-Autres', level: 3, commentary: 'VIH, maladies auto-immunes, etc. Analyse médicale requise.', action: 'Soumettre au médecin-conseil pour avis' },
  // Niveau 4
  { code: 'CV03', label: 'Autres maladies cardiovasculaires', category: '1-Cardiovasculaires', level: 4, commentary: 'Insuffisance cardiaque, AVC, etc. Exige bilan médical complet.', action: 'Analyse approfondie + certificat médical détaillé requis' },
  { code: 'PU02', label: 'Autres maladies pulmonaires', category: '2-Pulmonaires', level: 4, commentary: 'BPCO, fibrose, etc. Risque élevé de sinistralité.', action: 'Analyse approfondie + certificat médical détaillé requis' },
  { code: 'DI01', label: 'Hépatite virale', category: '5-Digestifs', level: 4, commentary: 'Hépatite B/C chronique : risque de cirrhose. Bilan hépatique requis.', action: 'Analyse approfondie + certificat médical détaillé requis' },
  { code: 'ME01', label: 'Diabète', category: '7-Métaboliques', level: 4, commentary: 'Type 1 ou 2 non contrôlé : risque élevé. Contrôlé : analyse inf.', action: 'Analyse approfondie + certificat médical détaillé requis' },
  { code: 'HE01', label: 'Drépanocytose', category: '8-Hématologiques', level: 4, commentary: 'Forme SS : non assurable. Forme AS (trait) : assurable à surveiller.', action: 'Analyse approfondie + certificat médical détaillé requis' },
  { code: 'NR01', label: 'Épilepsie', category: '9-Neuro-rhumatologiques', level: 4, commentary: 'Fréquence des crises déterminante. Analyse supérieure si non contrôlée.', action: 'Analyse approfondie + certificat médical détaillé requis' },
  // Niveau 5
  { code: 'UR02', label: 'Insuffisance rénale chronique', category: '4-Urinaires', level: 5, commentary: 'Dialyse coûteuse, risque de sinistre majeur. Non assurable.', action: "Refuser ou exclure la pathologie du contrat" },
  { code: 'DI02', label: 'Cirrhose du foie', category: '5-Digestifs', level: 5, commentary: 'Pronostic réservé, coûts élevés. Non assurable.', action: "Refuser ou exclure la pathologie du contrat" },
  { code: 'TU02', label: 'Cancer', category: '10-Tumeurs', level: 5, commentary: 'Cancer actif : non assurable. En rémission >5 ans : analyse sup.', action: "Refuser ou exclure la pathologie du contrat" },
];

// Combinaisons explicites (R01-R13 hors R10/R14/R15/R16/R17/R18 qui sont algorithmiques)
const HEALTH_COMBINATIONS = [
  { code: 'R01', label: 'HTA + Diabète', pathologyCodes: ['CV01', 'ME01'], level: 5, commentary: 'Syndrome métabolique majeur. Risque cardiovasculaire multiplié par 3-4. Coûts prévisibles très élevés.', action: 'Refuser ou exclusion CV+métab.', cimaRef: 'Art. 62 Code CIMA' },
  { code: 'R02', label: 'HTA + Cholestérol élevé', pathologyCodes: ['CV01', 'CV02'], level: 3, commentary: 'Facteurs de risque CV cumulés mais traitables. Surveillance renforcée requise.', action: 'Analyse inf. + bilan lipidique', cimaRef: 'Art. 62 Code CIMA' },
  { code: 'R03', label: 'Diabète + Insuffisance rénale', pathologyCodes: ['ME01', 'UR02'], level: 5, commentary: 'Néphropathie diabétique. Dialyse quasi certaine. Sinistralité maximale.', action: 'Refus formel', cimaRef: 'Art. 62 Code CIMA' },
  { code: 'R04', label: 'Diabète + Drépanocytose SS', pathologyCodes: ['ME01', 'HE01'], level: 5, commentary: 'Double pathologie lourde, complications croisées majeures.', action: 'Refus formel', cimaRef: 'Art. 62 Code CIMA' },
  { code: 'R05', label: 'HTA + Insuffisance rénale', pathologyCodes: ['CV01', 'UR02'], level: 5, commentary: 'HTA accélère la dégradation rénale. Pronostic réservé.', action: 'Refus formel', cimaRef: 'Art. 62 Code CIMA' },
  { code: 'R06', label: 'Hépatite virale + Cirrhose', pathologyCodes: ['DI01', 'DI02'], level: 5, commentary: 'Évolution hépatique terminale probable. Non assurable.', action: 'Refus formel', cimaRef: 'Art. 62 Code CIMA' },
  { code: 'R07', label: 'Asthme + Autres maladies pulmonaires', pathologyCodes: ['PU01', 'PU02'], level: 4, commentary: "Comorbidité respiratoire. Risque d'hospitalisation fréquent.", action: 'Analyse supérieure', cimaRef: 'Art. 62 Code CIMA' },
  { code: 'R08', label: 'Diabète + HTA + Cholestérol (triade)', pathologyCodes: ['ME01', 'CV01', 'CV02'], level: 5, commentary: 'Syndrome métabolique complet. Risque AVC/IDM très élevé.', action: 'Refus formel', cimaRef: 'Art. 62 Code CIMA' },
  { code: 'R09', label: 'Épilepsie + Diabète', pathologyCodes: ['NR01', 'ME01'], level: 4, commentary: 'Interactions médicamenteuses et risque de complications croisées.', action: 'Analyse supérieure + avis neuro', cimaRef: 'Art. 62 Code CIMA' },
  { code: 'R11', label: 'Grossesse + Fibrome utérin', pathologyCodes: ['GY01', 'GY02'], level: 3, commentary: 'Risque de complications obstétricales (hémorragie, césarienne).', action: 'Analyse inf. + suivi gynéco', cimaRef: 'Art. 62 Code CIMA' },
  { code: 'R12', label: 'Grossesse + Drépanocytose', pathologyCodes: ['GY01', 'HE01'], level: 5, commentary: 'Grossesse à très haut risque, hospitalisation prolongée fréquente.', action: 'Refus ou exclusion maternité', cimaRef: 'Art. 62 Code CIMA' },
  { code: 'R13', label: 'Goutte + Insuffisance rénale', pathologyCodes: ['NR02', 'UR02'], level: 4, commentary: 'Aggravation mutuelle des deux pathologies.', action: 'Analyse supérieure', cimaRef: 'Art. 62 Code CIMA' },
];

const formulasByProduct = {
  'individuel-accident': [
  {
    id: 'individuel-accident-confort',
    name: 'Confort',
    description: 'Couverture de base incluant indemnités journalières et invalidité partielle.',
    guarantees: [
      { label: 'Décès Accidentel', included: true, amount: '250 000 FCFA' },
      { label: 'Invalidité Permanente Totale', included: true, amount: '250 000 FCFA' },
      { label: 'Frais Médicaux et Pharmaceutiques', included: true, amount: '150 000 FCFA' },
    ],
    pricingGrid: {
      '1': 10000,
      '2': 12000,
      '3': 14000,
      '4': 14000,
    },
    option1Surcharge: new Prisma.Decimal(1000),
    option2Surcharges: [
      {
        dailyAmount: 1200,
        byClass: { '1': 1200, '2': 1500, '3': 2000, '4': 2500 },
      },
      {
        dailyAmount: 2000,
        byClass: { '1': 2000, '2': 2700, '3': 3500, '4': 4500 },
      },
      {
        dailyAmount: 4100,
        byClass: { '1': 4100, '2': 5600, '3': 7000, '4': 9000 },
      },
      {
        dailyAmount: 5000,
        byClass: { '1': 5000, '2': 6400, '3': 8000, '4': 10000 },
      },
    ],
    version: 1,
  },
  {
    id: 'individuel-accident-premium',
    name: 'Premium',
    description: 'Protection renforcée avec assistance et indemnités plus élevées.',
    guarantees: [
      { label: 'Décès Accidentel', included: true, amount: '1 000 000 FCFA' },
      { label: 'Invalidité Permanente Totale', included: true, amount: '1 000 000 FCFA' },
      { label: 'Frais Médicaux et Pharmaceutiques', included: true, amount: '250 000 FCFA' },
    ],
    pricingGrid: {
      '1': 12000,
      '2': 15000,
      '3': 18000,
      '4': 22500,
    },
    option1Surcharge: new Prisma.Decimal(2000),
    option2Surcharges: [
      {
        dailyAmount: 2000,
        byClass: { '1': 17000, '2': 23000, '3': 29000, '4': 35000 },
      },
    ],
    version: 1,
  },
  {
    id: 'individuel-accident-prestige',
    name: 'Prestige',
    description: 'Couverture étendue avec garanties avancées et indemnités majorées.',
    guarantees: [
      { label: 'Décès Accidentel', included: true, amount: '2 000 000 FCFA' },
      { label: 'Invalidité Permanente Totale', included: true, amount: '2 000 000 FCFA' },
      { label: 'Frais Médicaux et Pharmaceutiques', included: true, amount: '300 000 FCFA' },
    ],
    pricingGrid: {
      '1': 14000,
      '2': 17000,
      '3': 20500,
      '4': 26500,
    },
    option1Surcharge: new Prisma.Decimal(1500),
    option2Surcharges: [
      {
        dailyAmount: 1500,
        byClass: { '1': 12000, '2': 16000, '3': 20000, '4': 25000 },
      },
      {
        dailyAmount: 2500,
        byClass: { '1': 21000, '2': 28000, '3': 35000, '4': 43000 },
      },
    ],
    version: 1,
  },
  {
    id: 'individuel-accident-integrale',
    name: 'Intégrale',
    description: 'Protection maximale avec couverture complète et assistance premium.',
    guarantees: [
      { label: 'Décès Accidentel', included: true, amount: '500 000 FCFA' },
      { label: 'Invalidité Permanente Totale', included: true, amount: '500 000 FCFA' },
      { label: 'Frais Médicaux et Pharmaceutiques', included: true, amount: '200 000 FCFA' },
    ],
    pricingGrid: {
      '1': 10000,
      '2': 12000,
      '3': 14500,
      '4': 17500,
    },
    option1Surcharge: new Prisma.Decimal(3000),
    option2Surcharges: [
      {
        dailyAmount: 3000,
        byClass: { '1': 25000, '2': 32000, '3': 40000, '4': 50000 },
      },
      {
        dailyAmount: 5000,
        byClass: { '1': 40000, '2': 52000, '3': 64000, '4': 80000 },
      },
    ],
    version: 1,
  },
  ],
  deces: [
    {
      id: 'deces-confort',
      name: 'Confort',
      description: 'Protection de base pour garantir le bien-être de votre famille.',
      guarantees: [
        { label: 'Capital décès', included: true, amount: '2 000 000 FCFA' },
        { label: 'Dispense de prime en cas d\'invalidité', included: false },
        { label: 'Rachat partiellement garanti', included: false },
      ],
      pricingGrid: { '1': 8500, '2': 9500, '3': 11000, '4': 13000 },
      option1Surcharge: null,
      option2Surcharges: null,
      version: 1,
    },
    {
      id: 'deces-premium',
      name: 'Premium',
      description: 'Protection renforcée avec capital décès augmenté.',
      guarantees: [
        { label: 'Capital décès', included: true, amount: '5 000 000 FCFA' },
        { label: 'Dispense de prime en cas d\'invalidité', included: true },
        { label: 'Rachat partiellement garanti', included: false },
      ],
      pricingGrid: { '1': 18500, '2': 21000, '3': 24500, '4': 28000 },
      option1Surcharge: null,
      option2Surcharges: null,
      version: 1,
    },
    {
      id: 'deces-prestige',
      name: 'Prestige',
      description: 'Couverture étendue avec capital décès majoré et avantages supplémentaires.',
      guarantees: [
        { label: 'Capital décès', included: true, amount: '8 000 000 FCFA' },
        { label: 'Dispense de prime en cas d\'invalidité', included: true },
        { label: 'Rachat partiellement garanti', included: true },
      ],
      pricingGrid: { '1': 28000, '2': 32000, '3': 37000, '4': 42000 },
      option1Surcharge: null,
      option2Surcharges: null,
      version: 1,
    },
    {
      id: 'deces-integrale',
      name: 'Intégrale',
      description: 'Protection maximale avec capital décès maximal et assistance complète.',
      guarantees: [
        { label: 'Capital décès', included: true, amount: '15 000 000 FCFA' },
        { label: 'Dispense de prime en cas d\'invalidité', included: true },
        { label: 'Rachat garanti à 100%', included: true },
      ],
      pricingGrid: { '1': 45000, '2': 52000, '3': 60000, '4': 68000 },
      option1Surcharge: null,
      option2Surcharges: null,
      version: 1,
    },
  ],
  secupro: [
    {
      id: 'secupro-confort',
      name: 'Confort',
      description: 'Protection responsabilité civile pour indépendants et TPE.',
      guarantees: [
        { label: 'Responsabilité civile professionnelle', included: true, amount: '100 M FCFA' },
        { label: 'Dommages aux biens', included: true, amount: '20 M FCFA' },
        { label: 'Couverture défense juridique', included: false },
      ],
      pricingGrid: { '1': 35000, '2': 42000, '3': 48000, '4': 55000 },
      option1Surcharge: new Prisma.Decimal(8000),
      option2Surcharges: null,
      version: 1,
    },
    {
      id: 'secupro-premium',
      name: 'Premium',
      description: 'Couverture intermédiaire pour PME avec assistance juridique basique.',
      guarantees: [
        { label: 'Responsabilité civile professionnelle', included: true, amount: '150 M FCFA' },
        { label: 'Dommages aux biens', included: true, amount: '50 M FCFA' },
        { label: 'Couverture défense juridique', included: true, amount: '8/5' },
      ],
      pricingGrid: { '1': 50000, '2': 60000, '3': 70000, '4': 82000 },
      option1Surcharge: new Prisma.Decimal(10000),
      option2Surcharges: null,
      version: 1,
    },
    {
      id: 'secupro-prestige',
      name: 'Prestige',
      description: 'Couverture étendue pour PME avec assistance juridique 24/7.',
      guarantees: [
        { label: 'Responsabilité civile professionnelle', included: true, amount: '200 M FCFA' },
        { label: 'Dommages aux biens', included: true, amount: '75 M FCFA' },
        { label: 'Couverture défense juridique', included: true, amount: '24/7' },
      ],
      pricingGrid: { '1': 58000, '2': 70000, '3': 82000, '4': 95000 },
      option1Surcharge: new Prisma.Decimal(11000),
      option2Surcharges: null,
      version: 1,
    },
    {
      id: 'secupro-integrale',
      name: 'Intégrale',
      description: 'Couverture complète pour PME avec assistance juridique premium.',
      guarantees: [
        { label: 'Responsabilité civile professionnelle', included: true, amount: '250 M FCFA' },
        { label: 'Dommages aux biens', included: true, amount: '100 M FCFA' },
        { label: 'Couverture défense juridique', included: true, amount: '24/7 Premium' },
      ],
      pricingGrid: { '1': 65000, '2': 78000, '3': 92000, '4': 105000 },
      option1Surcharge: new Prisma.Decimal(12000),
      option2Surcharges: null,
      version: 1,
    },
  ],
  home: [
    {
      id: 'home-confort',
      name: 'Confort',
      description: 'Protection basique de votre logement et mobilier.',
      guarantees: [
        { label: 'Incendie et explosion', included: true },
        { label: 'Vol et cambriolage', included: true },
        { label: 'Dégâts des eaux', included: true },
        { label: 'Responsabilité civile', included: false },
      ],
      pricingGrid: { '1': 25000, '2': 28000, '3': 32000, '4': 36000 },
      option1Surcharge: new Prisma.Decimal(5000),
      option2Surcharges: null,
      version: 1,
    },
    {
      id: 'home-premium',
      name: 'Premium',
      description: 'Couverture renforcée avec assistance 24/7 et garanties élargies.',
      guarantees: [
        { label: 'Incendie et explosion', included: true },
        { label: 'Vol et cambriolage', included: true },
        { label: 'Dégâts des eaux', included: true },
        { label: 'Responsabilité civile', included: true },
      ],
      pricingGrid: { '1': 42000, '2': 48000, '3': 56000, '4': 64000 },
      option1Surcharge: new Prisma.Decimal(8000),
      option2Surcharges: null,
      version: 1,
    },
    {
      id: 'home-prestige',
      name: 'Prestige',
      description: 'Protection étendue avec garanties premium et couverture renforcée.',
      guarantees: [
        { label: 'Incendie et explosion', included: true },
        { label: 'Vol et cambriolage', included: true },
        { label: 'Dégâts des eaux', included: true },
        { label: 'Responsabilité civile', included: true },
      ],
      pricingGrid: { '1': 56000, '2': 64000, '3': 75000, '4': 86000 },
      option1Surcharge: new Prisma.Decimal(10000),
      option2Surcharges: null,
      version: 1,
    },
    {
      id: 'home-integrale',
      name: 'Intégrale',
      description: 'Protection maximale avec couverture complète et assistance premium 24/7.',
      guarantees: [
        { label: 'Incendie et explosion', included: true },
        { label: 'Vol et cambriolage', included: true },
        { label: 'Dégâts des eaux', included: true },
        { label: 'Responsabilité civile', included: true },
      ],
      pricingGrid: { '1': 72000, '2': 82000, '3': 96000, '4': 110000 },
      option1Surcharge: new Prisma.Decimal(12000),
      option2Surcharges: null,
      version: 1,
    },
  ],
  voyage: [
    {
      id: 'voyage-2togos50',
      name: '2Togos50',
      description: 'Formule essentielle à prime minimale pour un voyage couvert en décès/IPT et frais de santé.',
      guarantees: [
        { label: 'Prime par voyage', included: true, amount: '250 FCFA' },
        { label: 'Décès / IPT', included: true, amount: '100 000 FCFA' },
        { label: 'Frais de Santé', included: true, amount: '50 000 FCFA' },
        { label: 'Bagages', included: false, amount: 'Pas de garantie' },
      ],
      pricingGrid: { '1': 250, '2': 250, '3': 250, '4': 250 },
      option1Surcharge: null,
      option2Surcharges: null,
      version: 1,
    },
    {
      id: 'voyage-4togos',
      name: '4Togos',
      description: 'Protection renforcée avec capitaux doublés et frais de santé majorés.',
      guarantees: [
        { label: 'Prime par voyage', included: true, amount: '400 FCFA' },
        { label: 'Décès / IPT', included: true, amount: '250 000 FCFA' },
        { label: 'Frais de Santé', included: true, amount: '100 000 FCFA' },
        { label: 'Bagages', included: false, amount: 'Pas de garantie' },
      ],
      pricingGrid: { '1': 400, '2': 400, '3': 400, '4': 400 },
      option1Surcharge: null,
      option2Surcharges: null,
      version: 1,
    },
    {
      id: 'voyage-6togos',
      name: '6Togos',
      description: 'Couverture étendue avec capital décès/IPT de 500 000 FCFA et frais de santé élevés.',
      guarantees: [
        { label: 'Prime par voyage', included: true, amount: '600 FCFA' },
        { label: 'Décès / IPT', included: true, amount: '500 000 FCFA' },
        { label: 'Frais de Santé', included: true, amount: '150 000 FCFA' },
        { label: 'Bagages', included: false, amount: 'Pas de garantie' },
      ],
      pricingGrid: { '1': 600, '2': 600, '3': 600, '4': 600 },
      option1Surcharge: null,
      option2Surcharges: null,
      version: 1,
    },
    {
      id: 'voyage-ba',
      name: 'Bâ',
      description: 'Formule premium avec capital maximal, frais de santé renforcés et couverture bagages par kilo.',
      guarantees: [
        { label: 'Prime par voyage', included: true, amount: '1 000 FCFA' },
        { label: 'Décès / IPT', included: true, amount: '1 000 000 FCFA' },
        { label: 'Frais de Santé', included: true, amount: '250 000 FCFA' },
        { label: 'Bagages', included: true, amount: '2 500 FCFA / Kg' },
      ],
      pricingGrid: { '1': 1000, '2': 1000, '3': 1000, '4': 1000 },
      option1Surcharge: null,
      option2Surcharges: null,
      version: 1,
    },
  ],
  'relax-sante': [
    {
      id: 'relax-sante-essentiel',
      name: 'Essentiel',
      description: '',
      guarantees: [
        { label: 'Consultation Généraliste & Spécialiste (70%)', included: true, amount: '120 000 / AN (dont 75 000 spécialistes)' },
        { label: 'Frais Pharmaceutiques & Produits (70%)', included: true, amount: '100 000 / AN' },
        { label: 'Radiologie & Imagerie (70%)', included: true, amount: '100 000 / AN' },
        { label: 'Analyses Biologiques (70%)', included: true, amount: '100 000 / AN' },
        { label: 'Accouchement Simple — Centres privés (70%)', included: true, amount: '80 000 / AN' },
        { label: 'Accouchement Multiple — Centres privés (70%)', included: true, amount: '100 000 / AN' },
        { label: 'Accouchement Chirurgical — Centres privés (70%)', included: true, amount: '120 000 / AN' },
        { label: 'Forfait accouchement — Centres publics', included: true, amount: '50 000 / CAS' },
        { label: 'Soins dentaires (70%)', included: true, amount: '50 000 / AN' },
        { label: 'Hospitalisation médicale (70%)', included: true, amount: '100 000 / AN — Chambre 5 000 public / 15 000 privé' },
        { label: 'Hospitalisation chirurgicale (70%)', included: true, amount: '150 000 / AN — Chambre 5 000 public / 15 000 privé' },
        { label: 'AMI, Petite Chirurgie / Soins (70%)', included: true, amount: '50 000 / AN' },
        { label: 'Optique — Verres et Montures hors commodités (70%)', included: true, amount: '50 000 tous les 2 ans' },
        { label: 'Ambulance (70%)', included: true, amount: '10 000 / CAS' },
      ],
      pricingGrid: { '1': 101000, '2': 146000, '3': 260000, '4': 52000 },
      option1Surcharge: null,
      option2Surcharges: null,
      coverageRate: 70,
      annualCapPerPerson: new Prisma.Decimal(500000),
      annualCapPerFamily: new Prisma.Decimal(1000000),
      territoriality: RELAX_SANTE_TERRITORIALITY,
      householdPricing: { individual: 101000, duo: 146000, family: 260000, extraChild: 52000 },
      waitingPeriods: RELAX_SANTE_WAITING_PERIODS,
      maxSubscriptionAge: RELAX_SANTE_MAX_AGE,
      chronicConditions: RELAX_SANTE_CHRONIC_CONDITIONS,
      groupDiscounts: RELAX_SANTE_GROUP_DISCOUNTS,
      version: 1,
    },
    {
      id: 'relax-sante-equilibre',
      name: 'Équilibre',
      description: '',
      guarantees: [
        { label: 'Consultation Généraliste & Spécialiste (80%)', included: true, amount: '120 000 / AN (dont 75 000 spécialistes)' },
        { label: 'Frais Pharmaceutiques & Produits (80%)', included: true, amount: '100 000 / AN' },
        { label: 'Radiologie & Imagerie (80%)', included: true, amount: '100 000 / AN' },
        { label: 'Analyses Biologiques (80%)', included: true, amount: '100 000 / AN' },
        { label: 'Accouchement Simple — Centres privés (80%)', included: true, amount: '80 000 / AN' },
        { label: 'Accouchement Multiple — Centres privés (80%)', included: true, amount: '100 000 / AN' },
        { label: 'Accouchement Chirurgical — Centres privés (80%)', included: true, amount: '120 000 / AN' },
        { label: 'Forfait accouchement — Centres publics', included: true, amount: '50 000 / CAS' },
        { label: 'Soins dentaires (80%)', included: true, amount: '50 000 / AN' },
        { label: 'Hospitalisation médicale (80%)', included: true, amount: '100 000 / AN — Chambre 5 000 public / 15 000 privé' },
        { label: 'Hospitalisation chirurgicale (80%)', included: true, amount: '150 000 / AN — Chambre 5 000 public / 15 000 privé' },
        { label: 'AMI, Petite Chirurgie / Soins (80%)', included: true, amount: '50 000 / AN' },
        { label: 'Optique — Verres et Montures hors commodités (80%)', included: true, amount: '50 000 tous les 2 ans' },
        { label: 'Ambulance (80%)', included: true, amount: '10 000 / CAS' },
      ],
      pricingGrid: { '1': 101000, '2': 199000, '3': 354000, '4': 70000 },
      option1Surcharge: null,
      option2Surcharges: null,
      coverageRate: 80,
      annualCapPerPerson: new Prisma.Decimal(500000),
      annualCapPerFamily: new Prisma.Decimal(1000000),
      territoriality: RELAX_SANTE_TERRITORIALITY,
      householdPricing: { individual: 101000, duo: 199000, family: 354000, extraChild: 70000 },
      waitingPeriods: RELAX_SANTE_WAITING_PERIODS,
      maxSubscriptionAge: RELAX_SANTE_MAX_AGE,
      chronicConditions: RELAX_SANTE_CHRONIC_CONDITIONS,
      groupDiscounts: RELAX_SANTE_GROUP_DISCOUNTS,
      version: 1,
    },
    {
      id: 'relax-sante-confort',
      name: 'Confort',
      description: '',
      guarantees: [
        { label: 'Consultation Généraliste & Spécialiste (80%)', included: true, amount: '150 000 / AN (dont 100 000 spécialistes)' },
        { label: 'Consultation Urgence / Garde (80%)', included: true },
        { label: 'Frais Pharmaceutiques & Produits hors hospit (80%)', included: true, amount: '200 000 / AN' },
        { label: 'Radiologie & Imagerie (80%)', included: true, amount: '150 000 / AN — sans limite hôpitaux publics' },
        { label: 'Analyses Biologiques (80%)', included: true, amount: '150 000 / AN — sans limite hôpitaux publics' },
        { label: 'Accouchement Simple (80%)', included: true, amount: '100 000 / AN' },
        { label: 'Accouchement Multiple (80%)', included: true, amount: '150 000 / AN' },
        { label: 'Accouchement Chirurgical (80%)', included: true, amount: '175 000 / AN' },
        { label: 'Forfait accouchement — Centres publics', included: true, amount: '50 000 / CAS' },
        { label: 'Soins dentaires (80%)', included: true, amount: '80 000 / AN' },
        { label: 'Chambre / Jour', included: true, amount: 'Forfait 7 500 public / 20 000 privé' },
        { label: 'Hospitalisation médicale & chirurgicale (80%)', included: true, amount: '250 000 / AN' },
        { label: 'AMI, Petite Chirurgie / Soins (80%)', included: true, amount: '50 000 / AN' },
        { label: 'Optique — Verres et Montures hors commodités (80%)', included: true, amount: '50 000 / 2 ans' },
        { label: 'Ambulance (80%)', included: true, amount: '15 000 / CAS' },
      ],
      pricingGrid: { '1': 0, '2': 0, '3': 470116, '4': 91633 },
      option1Surcharge: null,
      option2Surcharges: null,
      coverageRate: 80,
      annualCapPerPerson: new Prisma.Decimal(750000),
      annualCapPerFamily: new Prisma.Decimal(1500000),
      territoriality: RELAX_SANTE_TERRITORIALITY,
      householdPricing: { individual: null, duo: null, family: 470116, extraChild: 91633 },
      waitingPeriods: RELAX_SANTE_WAITING_PERIODS,
      maxSubscriptionAge: RELAX_SANTE_MAX_AGE,
      chronicConditions: RELAX_SANTE_CHRONIC_CONDITIONS,
      groupDiscounts: RELAX_SANTE_GROUP_DISCOUNTS,
      version: 1,
    },
    {
      id: 'relax-sante-vip',
      name: 'VIP',
      description: '',
      guarantees: [
        { label: 'Consultation Généraliste & Spécialiste (80%)', included: true, amount: '250 000 / AN (dont 150 000 spécialistes)' },
        { label: 'Consultation Urgence / Garde (80%)', included: true },
        { label: 'Frais Pharmaceutiques & Produits hors hospit (80%)', included: true, amount: '200 000 / AN' },
        { label: 'Radiologie & Imagerie (80%)', included: true, amount: '300 000 / AN — sans limite hôpitaux publics' },
        { label: 'Analyses Biologiques (80%)', included: true, amount: '300 000 / AN — sans limite hôpitaux publics' },
        { label: 'Accouchement Simple (80%)', included: true, amount: '100 000 / AN' },
        { label: 'Accouchement Multiple (80%)', included: true, amount: '150 000 / AN' },
        { label: 'Accouchement Chirurgical (80%)', included: true, amount: '200 000 / AN' },
        { label: 'Forfait accouchement — Centres publics', included: true, amount: '50 000 / CAS' },
        { label: 'Accouchement Chirurgical — Centres publics (80%)', included: true, amount: '100 000 / AN' },
        { label: 'Soins dentaires (80%)', included: true, amount: '100 000 / AN' },
        { label: 'Chambre / Jour', included: true, amount: 'Forfait 10 000 public / 30 000 privé' },
        { label: 'Hospitalisation médicale & chirurgicale (80%)', included: true, amount: '300 000 / AN' },
        { label: 'AMI, Petite Chirurgie / Soins (80%)', included: true, amount: '50 000 / AN' },
        { label: 'Optique — Verres et Montures hors commodités (80%)', included: true, amount: '75 000 / 2 ans' },
        { label: 'Ambulance (80%)', included: true, amount: '15 000 / CAS' },
      ],
      pricingGrid: { '1': 0, '2': 0, '3': 612282, '4': 118133 },
      option1Surcharge: null,
      option2Surcharges: null,
      coverageRate: 80,
      annualCapPerPerson: new Prisma.Decimal(1000000),
      annualCapPerFamily: new Prisma.Decimal(2500000),
      territoriality: RELAX_SANTE_TERRITORIALITY,
      householdPricing: { individual: null, duo: null, family: 612282, extraChild: 118133 },
      waitingPeriods: RELAX_SANTE_WAITING_PERIODS,
      maxSubscriptionAge: RELAX_SANTE_MAX_AGE,
      chronicConditions: RELAX_SANTE_CHRONIC_CONDITIONS,
      groupDiscounts: RELAX_SANTE_GROUP_DISCOUNTS,
      version: 1,
    },
  ],
};

const createTestPartenaire = async () => {
  const passwordHash = await bcrypt.hash(PARTENAIRE_PASSWORD, 12);
  await prisma.healthPartner.upsert({
    where: { email: PARTENAIRE_EMAIL },
    update: { companyName: 'Gestionnaire Santé Test', passwordHash, isActive: true },
    create: {
      email: PARTENAIRE_EMAIL,
      companyName: 'Gestionnaire Santé Test',
      passwordHash,
      contactName: 'Contact Test',
      phone: '+225 00 00 00 00 00',
      isActive: true,
    },
  });
};

const createGestionnaireUser = async () => {
  const passwordHash = await bcrypt.hash(GESTIONNAIRE_PASSWORD, 12);
  await prisma.adminUser.upsert({
    where: { email: GESTIONNAIRE_EMAIL },
    update: {
      fullName: 'Gestionnaire RelaxSanté',
      passwordHash,
      role: 'GESTIONNAIRE_SANTE',
      isActive: true,
    },
    create: {
      email: GESTIONNAIRE_EMAIL,
      fullName: 'Gestionnaire RelaxSanté',
      passwordHash,
      role: 'GESTIONNAIRE_SANTE',
      isActive: true,
    },
  });
};

const createAdminUser = async () => {
  const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 12);

  await prisma.adminUser.upsert({
    where: { email: ADMIN_EMAIL },
    update: {
      fullName: 'Super Administrateur',
      passwordHash,
      role: 'SUPER_ADMIN',
      isActive: true,
    },
    create: {
      email: ADMIN_EMAIL,
      fullName: 'Super Administrateur',
      passwordHash,
      role: 'SUPER_ADMIN',
      isActive: true,
    },
  });
};

const createProductData = async () => {
  for (const product of products) {
    const formulas = formulasByProduct[product.slug as keyof typeof formulasByProduct] || [];

    await prisma.product.upsert({
      where: { slug: product.slug },
      update: {
        name: product.name,
        description: product.description,
        accentColor: product.accentColor,
        isActive: true,
        sortOrder: product.sortOrder,
        category: product.category,
      },
      create: {
        slug: product.slug,
        name: product.name,
        description: product.description,
        accentColor: product.accentColor,
        isActive: true,
        sortOrder: product.sortOrder,
        category: product.category,
      },
    });

    for (const formula of formulas) {
      // Champs santé optionnels (présents uniquement sur les formules RelaxSanté)
      const healthFields = {
        coverageRate: (formula as any).coverageRate ?? null,
        annualCapPerPerson: (formula as any).annualCapPerPerson ?? null,
        annualCapPerFamily: (formula as any).annualCapPerFamily ?? null,
        territoriality: (formula as any).territoriality ?? null,
        householdPricing: (formula as any).householdPricing ?? Prisma.JsonNull,
        waitingPeriods: (formula as any).waitingPeriods ?? Prisma.JsonNull,
        maxSubscriptionAge: (formula as any).maxSubscriptionAge ?? null,
        chronicConditions: (formula as any).chronicConditions ?? Prisma.JsonNull,
        groupDiscounts: (formula as any).groupDiscounts ?? Prisma.JsonNull,
      };

      await prisma.formula.upsert({
        where: { id: formula.id },
        update: {
          name: formula.name,
          description: formula.description,
          guarantees: formula.guarantees,
          pricingGrid: formula.pricingGrid,
          option1Surcharge: formula.option1Surcharge ?? null,
          option2Surcharges: formula.option2Surcharges ?? Prisma.JsonNull,
          isActive: true,
          isPrivate: false,
          version: formula.version,
          ...healthFields,
        },
        create: {
          id: formula.id,
          name: formula.name,
          description: formula.description,
          guarantees: formula.guarantees,
          pricingGrid: formula.pricingGrid,
          option1Surcharge: formula.option1Surcharge ?? null,
          option2Surcharges: formula.option2Surcharges ?? Prisma.JsonNull,
          isActive: true,
          isPrivate: false,
          version: formula.version,
          product: { connect: { slug: product.slug } },
          ...healthFields,
        },
      });
    }
  }
};

const createHealthRiskData = async () => {
  // Upsert des pathologies (grille d'assurabilité RelaxSanté)
  for (let i = 0; i < HEALTH_PATHOLOGIES.length; i += 1) {
    const pathology = HEALTH_PATHOLOGIES[i];
    await prisma.healthRiskPathology.upsert({
      where: { code: pathology.code },
      update: {
        label: pathology.label,
        category: pathology.category,
        level: pathology.level,
        commentary: pathology.commentary ?? null,
        action: pathology.action ?? null,
        isActive: true,
        sortOrder: i,
      },
      create: {
        code: pathology.code,
        label: pathology.label,
        category: pathology.category,
        level: pathology.level,
        commentary: pathology.commentary ?? null,
        action: pathology.action ?? null,
        isActive: true,
        sortOrder: i,
      },
    });
  }

  // Upsert des combinaisons explicites (R01-R13 hors R10)
  for (const combination of HEALTH_COMBINATIONS) {
    await prisma.healthRiskCombination.upsert({
      where: { code: combination.code },
      update: {
        label: combination.label,
        pathologyCodes: combination.pathologyCodes,
        level: combination.level,
        commentary: combination.commentary ?? null,
        action: combination.action ?? null,
        cimaRef: combination.cimaRef ?? null,
        isActive: true,
      },
      create: {
        code: combination.code,
        label: combination.label,
        pathologyCodes: combination.pathologyCodes,
        level: combination.level,
        commentary: combination.commentary ?? null,
        action: combination.action ?? null,
        cimaRef: combination.cimaRef ?? null,
        isActive: true,
      },
    });
  }
};

const main = async () => {
  console.log('Séeding de la base de données...');
  await createAdminUser();
  await createGestionnaireUser();
  await createTestPartenaire();
  await createProductData();
  await createHealthRiskData();

  console.log(
    `✅ Séeding complété : ${products.length} produits, admin '${ADMIN_EMAIL}', gestionnaire '${GESTIONNAIRE_EMAIL}', partenaire test '${PARTENAIRE_EMAIL}' ajoutés.`,
  );
  process.exit(0);
};

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
