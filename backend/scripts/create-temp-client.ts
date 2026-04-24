import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function createTempClient() {
  try {
    // Données du compte temporaire
    const tempPassword = 'TempClient@2024';
    const timestamp = Date.now().toString();
    const phone = '+2250123456789'; // Téléphone fixe et lisible
    const email = `temp-client-${timestamp}@simasapp.local`;
    const cniNumber = `TEMP${timestamp}`;

    // Hasher le mot de passe
    const passwordHash = await bcrypt.hash(tempPassword, 12);

    // Créer le client
    const client = await prisma.client.create({
      data: {
        username: `temp-client-${timestamp}`,
        fullName: 'Client Temporaire Test',
        phone,
        cniNumber,
        cniFileUrl: 'https://placeholder.local/cni.pdf',
        activityType: 'testing',
        email,
        passwordHash,
        mustChangePassword: false,
      },
    });

    // Calculer la date d'expiration (4 semaines)
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 28);

    console.log('\n✅ COMPTE CLIENT TEMPORAIRE CRÉÉ\n');
    console.log('═══════════════════════════════════════════════════════');
    console.log('📋 IDENTIFIANTS DE CONNEXION:');
    console.log('───────────────────────────────────────────────────────');
    console.log(`📱 Téléphone:      ${client.phone}`);
    console.log(`🔐 Mot de passe:   ${tempPassword}`);
    console.log('───────────────────────────────────────────────────────');
    console.log('\n📊 INFORMATIONS DU COMPTE:');
    console.log('───────────────────────────────────────────────────────');
    console.log(`👤 Username:       ${client.username}`);
    console.log(`📧 Email:          ${client.email}`);
    console.log(`⏰ Expiration:      ${expiresAt.toLocaleDateString('fr-FR')}`);
    console.log(`🎯 Rôle:           Client (accès produits & commandes)`);
    console.log('═══════════════════════════════════════════════════════');
    console.log('\n🔗 Lien de connexion: http://localhost:5173/auth/login');
    console.log('\n⚠️  IMPORTANT:');
    console.log('   - Utiliser le TÉLÉPHONE (+2250123456789) pour se connecter');
    console.log(`   - Le compte expire le ${expiresAt.toLocaleDateString('fr-FR')}`);
    console.log('   - Sauvegardez ces identifiants!\n');
  } catch (error) {
    console.error('❌ Erreur lors de la création du compte:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

createTempClient();
