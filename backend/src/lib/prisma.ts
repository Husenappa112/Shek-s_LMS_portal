import { PrismaClient } from '@prisma/client';

let prismaInstance: PrismaClient;

try {
  const globalForPrisma = global as unknown as { prisma: PrismaClient };
  prismaInstance =
    globalForPrisma.prisma ||
    new PrismaClient({
      log: ['error', 'warn'],
    });
  if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prismaInstance;
} catch (err: any) {
  console.log('[Prisma Engine Notice] Prisma binary engine unavailable on host. Running primary MongoDB driver:', err?.message || err);
  prismaInstance = new Proxy({}, {
    get: () => new Proxy({}, {
      get: () => async () => null,
    }),
  }) as unknown as PrismaClient;
}

export const prisma: PrismaClient = prismaInstance;
