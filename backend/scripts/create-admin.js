/**
 * Script de création du compte super admin
 * Utilisation : node scripts/create-admin.js
 */
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  const email    = 'admin@simassurance.com';
  const password = 'Admin@2026';
  const fullName = 'Super Administrateur';

  const hash = bcrypt.hashSync(password, 12);

  const admin = await prisma.adminUser.upsert({
    where:  { email },
    update: { passwordHash: hash, isActive: true },
    create: {
      email,
      fullName,
      passwordHash: hash,
      role:     'SUPER_ADMIN',
      isActive: true,
    },
  });

  console.log('✅ Compte admin créé/mis à jour :');
  console.log('   Email    :', admin.email);
  console.log('   Rôle     :', admin.role);
  console.log('   Mot de passe : Admin@2026');
}

main()
  .catch(e => { console.error('❌ Erreur :', e.message); process.exit(1); })
  .finally(() => prisma.$disconnect());
