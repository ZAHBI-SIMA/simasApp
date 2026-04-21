import { PrismaClient } from '@prisma/client';
import logger from '../shared/logger';

// Singleton Prisma — une seule instance dans tout le process
const globalForPrisma = global as unknown as { prisma: PrismaClient };

export const prisma =
  globalForPrisma.prisma ||
  new PrismaClient({
    log:
      process.env.NODE_ENV === 'development'
        ? ['query', 'error', 'warn']
        : ['error'],
  });

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}

export const connectDB = async (): Promise<void> => {
  try {
    await prisma.$connect();
    logger.info('PostgreSQL connecté via Prisma');
  } catch (error) {
    logger.warn(
      { err: error },
      'PostgreSQL injoignable — démarrage en mode dégradé (fallback superadmin actif)'
    );
  }
};

export const disconnectDB = async (): Promise<void> => {
  await prisma.$disconnect();
};
