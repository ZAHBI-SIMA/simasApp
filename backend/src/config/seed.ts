import bcrypt from 'bcryptjs';
import { Prisma } from '@prisma/client';
import { prisma } from './database';

const PRODUCT_SLUG = 'individuel-accident';
const ADMIN_EMAIL = 'admin@simas.ci';
const ADMIN_PASSWORD = 'Admin123!';

const productData = {
  name: 'Individuel Accident',
  slug: PRODUCT_SLUG,
  description:
    'Assurance individuelle accident conçue pour protéger les travailleurs, artisans et indépendants contre les risques du quotidien.',
  accentColor: '#F97316',
  isActive: true,
  sortOrder: 1,
};

const formulaEntries = [
  {
    id: 'individuel-accident-essentiel',
    name: 'Formule Essentielle',
    description: 'Couverture de base incluant indemnités journalières et invalidité partielle.',
    guarantees: [
      { label: 'Indemnité journalière', included: true, amount: '10 000 FCFA/j' },
      { label: 'Invalidité partielle', included: true, amount: '100 % de la prime' },
      { label: 'Décès toutes causes', included: false },
      { label: 'Assistance rapatriement', included: false },
    ],
    pricingGrid: { '1': 85000, '2': 95000, '3': 110000, '4': 130000 },
    option1Surcharge: new Prisma.Decimal(25000),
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
    id: 'individuel-accident-premium',
    name: 'Formule Premium',
    description: 'Protection renforcée avec assistance et indemnités plus élevées.',
    guarantees: [
      { label: 'Indemnité journalière', included: true, amount: '18 000 FCFA/j' },
      { label: 'Invalidité partielle', included: true, amount: '120 % de la prime' },
      { label: 'Décès toutes causes', included: true, amount: '25 000 FCFA' },
      { label: 'Assistance rapatriement', included: true, amount: 'incluse' },
    ],
    pricingGrid: { '1': 120000, '2': 140000, '3': 165000, '4': 190000 },
    option1Surcharge: new Prisma.Decimal(32000),
    option2Surcharges: [
      {
        dailyAmount: 2000,
        byClass: { '1': 17000, '2': 23000, '3': 29000, '4': 35000 },
      },
    ],
    version: 1,
  },
];

const createAdminUser = async () => {
  const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 12);

  await prisma.adminUser.upsert({
    where: { email: ADMIN_EMAIL },
    update: {
      fullName: 'Super Admin SIM Assurances',
      passwordHash,
      role: 'SUPER_ADMIN',
      isActive: true,
    },
    create: {
      email: ADMIN_EMAIL,
      fullName: 'Super Admin SIM Assurances',
      passwordHash,
      role: 'SUPER_ADMIN',
      isActive: true,
    },
  });
};

const createProductData = async () => {
  await prisma.product.upsert({
    where: { slug: PRODUCT_SLUG },
    update: {
      name: productData.name,
      description: productData.description,
      accentColor: productData.accentColor,
      isActive: productData.isActive,
      sortOrder: productData.sortOrder,
    },
    create: {
      ...productData,
      formulas: {
        create: formulaEntries.map((formula) => ({
          id: formula.id,
          name: formula.name,
          description: formula.description,
          guarantees: formula.guarantees,
          pricingGrid: formula.pricingGrid,
          option1Surcharge: formula.option1Surcharge,
          option2Surcharges: formula.option2Surcharges,
          isActive: true,
          isPrivate: false,
          version: formula.version,
        })),
      },
    },
  });

  for (const formula of formulaEntries) {
    await prisma.formula.upsert({
      where: { id: formula.id },
      update: {
        name: formula.name,
        description: formula.description,
        guarantees: formula.guarantees,
        pricingGrid: formula.pricingGrid,
        option1Surcharge: formula.option1Surcharge,
        option2Surcharges: formula.option2Surcharges,
        isActive: true,
        isPrivate: false,
        version: formula.version,
      },
      create: {
        id: formula.id,
        name: formula.name,
        description: formula.description,
        guarantees: formula.guarantees,
        pricingGrid: formula.pricingGrid,
        option1Surcharge: formula.option1Surcharge,
        option2Surcharges: formula.option2Surcharges,
        isActive: true,
        isPrivate: false,
        version: formula.version,
        product: { connect: { slug: PRODUCT_SLUG } },
      },
    });
  }
};

const main = async () => {
  console.log('Séeding de la base de données...');
  await createAdminUser();
  await createProductData();

  console.log(`Produit '${productData.name}' et utilisateur admin '${ADMIN_EMAIL}' ajoutés.`);
  process.exit(0);
};

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
