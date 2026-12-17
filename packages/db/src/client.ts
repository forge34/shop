import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from './generated/prisma/client.js';

export const createAdapter = (databaseUrl: string | undefined) =>
  new PrismaPg({ connectionString: databaseUrl });

export const createAdapterWithPool = (options: {
  databaseUrl?: string;
  maxPoolSize?: number;
}) =>
  new PrismaPg({
    connectionString: options.databaseUrl,
    max: options.maxPoolSize ?? 10,
  });

export const createPrismaClient = (databaseUrl?: string) =>
  new PrismaClient({ adapter: createAdapter(databaseUrl) });

export { PrismaClient };
export * from './generated/prisma/client.js';
export type * from './generated/prisma/client.js';
