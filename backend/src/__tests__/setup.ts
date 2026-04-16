import { prisma } from '../config/database';

// Nettoyer les connexions Prisma après tous les tests
afterAll(async () => {
  await prisma.$disconnect();
});

// Variables d'env pour les tests
process.env.NODE_ENV = 'test';
process.env.DATABASE_URL = process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/simasapp_test';
process.env.JWT_SECRET = 'test_secret_key_minimum_32_chars_required';
process.env.JWT_EXPIRES_IN = '1h';
process.env.JWT_ADMIN_EXPIRES_IN = '1h';
process.env.BCRYPT_ROUNDS = '4'; // Rapide pour les tests
