/**
 * IMPORT DES DONNÉES — Restauration depuis un dump JSON.
 *
 * Utilisation :
 *   npm run db:import                   → lit dump.json à la racine du backend
 *   npm run db:import -- ./mydump.json  → chemin personnalisé
 *
 * Toutes les insertions sont des `upsert` sur l'ID primaire : le script est
 * idempotent (rejouable plusieurs fois sans dupliquer). L'ordre topologique
 * respecte les contraintes FK : Product → Formula → … → Subscription → Claim.
 *
 * ⚠️ Ce script préserve les IDs d'origine. Si la DB cible contient déjà des
 * lignes avec les mêmes IDs, leurs colonnes seront mises à jour avec le contenu
 * du dump.
 */

import fs from 'fs';
import path from 'path';
import { Prisma } from '@prisma/client';
import { prisma } from '../src/config/database';

interface DataDump {
  meta: { exportedAt: string; version: number };
  products: any[];
  formulas: any[];
  healthRiskPathologies: any[];
  healthRiskCombinations: any[];
  adminUsers: any[];
  healthPartners: any[];
  partners: any[];
  clients: any[];
  subscriptions: any[];
  claims: any[];
  claimNotes: any[];
  clientNotifications: any[];
  adminNotifications: any[];
  partnerNotifications: any[];
  auditLogs: any[];
}

const jsonNullable = (v: unknown): unknown =>
  v === null || v === undefined ? Prisma.JsonNull : v;

async function upsertMany<T extends { id: string }>(
  label: string,
  items: T[],
  upsert: (item: T) => Promise<unknown>,
) {
  if (items.length === 0) {
    console.log(`  ${label}: 0 (vide)`);
    return;
  }
  let ok = 0;
  let ko = 0;
  for (const item of items) {
    try {
      await upsert(item);
      ok += 1;
    } catch (err) {
      ko += 1;
      console.warn(`  ⚠️  ${label} ${item.id} : ${(err as Error).message}`);
    }
  }
  console.log(`  ${label}: ${ok} OK${ko > 0 ? `, ${ko} échec` : ''}`);
}

async function main() {
  const inPath = path.resolve(process.argv[2] ?? './dump.json');
  if (!fs.existsSync(inPath)) {
    console.error(`❌ Fichier introuvable : ${inPath}`);
    process.exit(1);
  }

  console.log(`Import depuis ${inPath}…`);
  const dump: DataDump = JSON.parse(fs.readFileSync(inPath, 'utf-8'));
  console.log(`  Source exportée le ${dump.meta?.exportedAt ?? '?'}\n`);

  // 1. Produits
  await upsertMany('products', dump.products, (p) =>
    prisma.product.upsert({
      where: { id: p.id },
      update: {
        slug: p.slug,
        name: p.name,
        description: p.description,
        accentColor: p.accentColor,
        bannerImage: p.bannerImage ?? null,
        isActive: p.isActive,
        sortOrder: p.sortOrder,
        category: p.category,
      },
      create: { ...p },
    }),
  );

  // 2. Formules
  await upsertMany('formulas', dump.formulas, (f) =>
    prisma.formula.upsert({
      where: { id: f.id },
      update: {
        productId: f.productId,
        name: f.name,
        description: f.description,
        guarantees: f.guarantees,
        pricingGrid: f.pricingGrid,
        option1Surcharge: f.option1Surcharge,
        option2Surcharges: jsonNullable(f.option2Surcharges) as Prisma.InputJsonValue,
        coverageRate: f.coverageRate,
        annualCapPerPerson: f.annualCapPerPerson,
        annualCapPerFamily: f.annualCapPerFamily,
        territoriality: f.territoriality,
        householdPricing: jsonNullable(f.householdPricing) as Prisma.InputJsonValue,
        waitingPeriods: jsonNullable(f.waitingPeriods) as Prisma.InputJsonValue,
        maxSubscriptionAge: f.maxSubscriptionAge,
        chronicConditions: jsonNullable(f.chronicConditions) as Prisma.InputJsonValue,
        groupDiscounts: jsonNullable(f.groupDiscounts) as Prisma.InputJsonValue,
        isActive: f.isActive,
        isPrivate: f.isPrivate,
        privateToken: f.privateToken,
        tokenExpiresAt: f.tokenExpiresAt ? new Date(f.tokenExpiresAt) : null,
        version: f.version,
      },
      create: { ...f },
    }),
  );

  // 3. Référentiel santé
  await upsertMany('healthRiskPathologies', dump.healthRiskPathologies, (p) =>
    prisma.healthRiskPathology.upsert({
      where: { id: p.id },
      update: { ...p },
      create: { ...p },
    }),
  );

  await upsertMany('healthRiskCombinations', dump.healthRiskCombinations, (c) =>
    prisma.healthRiskCombination.upsert({
      where: { id: c.id },
      update: { ...c },
      create: { ...c },
    }),
  );

  // 4. Utilisateurs admin
  await upsertMany('adminUsers', dump.adminUsers, (u) =>
    prisma.adminUser.upsert({
      where: { id: u.id },
      update: { ...u },
      create: { ...u },
    }),
  );

  // 5. Partenaires
  await upsertMany('healthPartners', dump.healthPartners, (p) =>
    prisma.healthPartner.upsert({
      where: { id: p.id },
      update: { ...p },
      create: { ...p },
    }),
  );

  await upsertMany('partners', dump.partners, (p) =>
    prisma.partner.upsert({
      where: { id: p.id },
      update: { ...p },
      create: { ...p },
    }),
  );

  // 6. Clients
  await upsertMany('clients', dump.clients, (c) =>
    prisma.client.upsert({
      where: { id: c.id },
      update: { ...c },
      create: { ...c },
    }),
  );

  // 7. Souscriptions
  await upsertMany('subscriptions', dump.subscriptions, (s) =>
    prisma.subscription.upsert({
      where: { id: s.id },
      update: {
        ...s,
        insuredBirthDate: s.insuredBirthDate ? new Date(s.insuredBirthDate) : null,
        startDate: s.startDate ? new Date(s.startDate) : null,
        endDate: s.endDate ? new Date(s.endDate) : null,
        paidAt: s.paidAt ? new Date(s.paidAt) : null,
        lastPaymentAttemptAt: s.lastPaymentAttemptAt
          ? new Date(s.lastPaymentAttemptAt)
          : null,
        medicalReviewedAt: s.medicalReviewedAt ? new Date(s.medicalReviewedAt) : null,
      },
      create: {
        ...s,
        insuredBirthDate: s.insuredBirthDate ? new Date(s.insuredBirthDate) : null,
        startDate: s.startDate ? new Date(s.startDate) : null,
        endDate: s.endDate ? new Date(s.endDate) : null,
        paidAt: s.paidAt ? new Date(s.paidAt) : null,
        lastPaymentAttemptAt: s.lastPaymentAttemptAt
          ? new Date(s.lastPaymentAttemptAt)
          : null,
        medicalReviewedAt: s.medicalReviewedAt ? new Date(s.medicalReviewedAt) : null,
      },
    }),
  );

  // 8. Sinistres
  await upsertMany('claims', dump.claims, (c) =>
    prisma.claim.upsert({
      where: { id: c.id },
      update: { ...c, incidentDate: new Date(c.incidentDate) },
      create: { ...c, incidentDate: new Date(c.incidentDate) },
    }),
  );

  await upsertMany('claimNotes', dump.claimNotes, (n) =>
    prisma.claimNote.upsert({
      where: { id: n.id },
      update: { ...n },
      create: { ...n },
    }),
  );

  // 9. Notifications
  await upsertMany('clientNotifications', dump.clientNotifications, (n) =>
    prisma.clientNotification.upsert({
      where: { id: n.id },
      update: { ...n, sentAt: n.sentAt ? new Date(n.sentAt) : null },
      create: { ...n, sentAt: n.sentAt ? new Date(n.sentAt) : null },
    }),
  );

  await upsertMany('adminNotifications', dump.adminNotifications, (n) =>
    prisma.adminNotification.upsert({
      where: { id: n.id },
      update: { ...n, readAt: n.readAt ? new Date(n.readAt) : null },
      create: { ...n, readAt: n.readAt ? new Date(n.readAt) : null },
    }),
  );

  await upsertMany('partnerNotifications', dump.partnerNotifications, (n) =>
    prisma.partnerNotification.upsert({
      where: { id: n.id },
      update: { ...n, readAt: n.readAt ? new Date(n.readAt) : null },
      create: { ...n, readAt: n.readAt ? new Date(n.readAt) : null },
    }),
  );

  // 10. Audit
  await upsertMany('auditLogs', dump.auditLogs, (a) =>
    prisma.auditLog.upsert({
      where: { id: a.id },
      update: { ...a },
      create: { ...a },
    }),
  );

  console.log('\n✅ Import terminé.');
  process.exit(0);
}

main().catch((err) => {
  console.error('❌ Échec de l\'import :', err);
  process.exit(1);
});
