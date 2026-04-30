/**
 * EXPORT DES DONNÉES — Dump JSON complet de la base courante.
 *
 * Utilisation :
 *   npm run db:export                  → écrit dump.json à la racine du backend
 *   npm run db:export -- ./mydump.json → chemin personnalisé
 *
 * Le dump est ordonné topologiquement : les tables parentes apparaissent avant
 * leurs enfants (FK), pour qu'un import puisse se rejouer sans violer les
 * contraintes.
 */

import fs from 'fs';
import path from 'path';
import { prisma } from '../src/config/database';

interface DataDump {
  meta: {
    exportedAt: string;
    version: 1;
  };
  // Ordre topologique respecté lors de l'export (insertions dans cet ordre).
  products: unknown[];
  formulas: unknown[];
  healthRiskPathologies: unknown[];
  healthRiskCombinations: unknown[];
  adminUsers: unknown[];
  healthPartners: unknown[];
  partners: unknown[];
  clients: unknown[];
  subscriptions: unknown[];
  claims: unknown[];
  claimNotes: unknown[];
  clientNotifications: unknown[];
  adminNotifications: unknown[];
  partnerNotifications: unknown[];
  auditLogs: unknown[];
}

async function main() {
  const outPath = path.resolve(process.argv[2] ?? './dump.json');
  console.log(`Export en cours vers ${outPath}…`);

  const dump: DataDump = {
    meta: { exportedAt: new Date().toISOString(), version: 1 },
    products: await prisma.product.findMany(),
    formulas: await prisma.formula.findMany(),
    healthRiskPathologies: await prisma.healthRiskPathology.findMany(),
    healthRiskCombinations: await prisma.healthRiskCombination.findMany(),
    adminUsers: await prisma.adminUser.findMany(),
    healthPartners: await prisma.healthPartner.findMany(),
    partners: await prisma.partner.findMany(),
    clients: await prisma.client.findMany(),
    subscriptions: await prisma.subscription.findMany(),
    claims: await prisma.claim.findMany(),
    claimNotes: await prisma.claimNote.findMany(),
    clientNotifications: await prisma.clientNotification.findMany(),
    adminNotifications: await prisma.adminNotification.findMany(),
    partnerNotifications: await prisma.partnerNotification.findMany(),
    auditLogs: await prisma.auditLog.findMany(),
  };

  fs.writeFileSync(outPath, JSON.stringify(dump, null, 2), 'utf-8');

  const counts = Object.entries(dump)
    .filter(([k]) => k !== 'meta')
    .map(([k, v]) => `${k}: ${(v as unknown[]).length}`)
    .join(', ');

  console.log(`✅ Export terminé. ${counts}`);
  process.exit(0);
}

main().catch((err) => {
  console.error('❌ Échec de l\'export :', err);
  process.exit(1);
});
