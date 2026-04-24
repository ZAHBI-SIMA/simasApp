import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function createTestClient() {
  const email = 'client@gmail.com';
  const password = 'client@123';
  const phone = '+2250700000001';

  try {
    const passwordHash = await bcrypt.hash(password, 12);

    const client = await prisma.client.upsert({
      where: { phone },
      update: { email, passwordHash, mustChangePassword: false },
      create: {
        username: 'client-test-01',
        fullName: 'Client Test',
        phone,
        cniNumber: 'CNI-TEST-001',
        cniFileUrl: 'https://placeholder.local/cni.pdf',
        activityType: 'testing',
        email,
        passwordHash,
        mustChangePassword: false,
      },
    });

    console.log('\n✅ COMPTE CLIENT DE TEST CRÉÉ\n');
    console.log('═══════════════════════════════════════════════════════');
    console.log(`📱 Téléphone:    ${client.phone}`);
    console.log(`📧 Email:        ${client.email}`);
    console.log(`🔐 Mot de passe: ${password}`);
    console.log('═══════════════════════════════════════════════════════\n');
  } catch (error) {
    console.error('❌ Erreur:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

createTestClient();
