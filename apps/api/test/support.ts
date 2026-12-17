import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { config as loadEnv } from 'dotenv';
import bcrypt from 'bcryptjs';
import request from 'supertest';
import { createPrismaClient, type PrismaClient } from '@shop/db/client';
import { createApp } from '../src/app.js';

const repoRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '../../..',
);
loadEnv({ path: path.join(repoRoot, '.env') });

export const TEST_JWT_SECRET = 'test-secret-at-least-8-chars';

export interface TestContext {
  prisma: PrismaClient;
  app: ReturnType<typeof createApp>;
  agent: () => ReturnType<typeof request.agent>;
  reset: () => Promise<void>;
  seedAdmin: (username?: string, password?: string) => Promise<void>;
}

export function makeContext(): TestContext {
  const databaseUrl = process.env.DATABASE_URL_TEST;
  if (!databaseUrl) throw new Error('DATABASE_URL_TEST is not set');
  const prisma = createPrismaClient(databaseUrl);
  const app = createApp({
    prisma,
    jwtSecret: TEST_JWT_SECRET,
    nodeEnv: 'test',
    clientUrl: 'http://localhost:5173',
  });

  const reset = async () => {
    await prisma.$executeRawUnsafe(`
      TRUNCATE TABLE cart_item, cart, product_image, product, category, admin
      RESTART IDENTITY CASCADE
    `);
  };

  const seedAdmin = async (username = 'admin', password = 'admin123') => {
    await prisma.admin.create({
      data: { username, passwordHash: await bcrypt.hash(password, 10) },
    });
  };

  return { prisma, app, agent: () => request.agent(app), reset, seedAdmin };
}

export async function seedCatalog(prisma: PrismaClient) {
  const electronics = await prisma.category.create({
    data: { name: 'Electronics', description: 'Gadgets' },
  });
  const books = await prisma.category.create({
    data: { name: 'Books', description: 'Reading' },
  });

  const makeProduct = async (
    data: {
      name: string;
      price: number;
      stockQuantity: number;
      isFeatured?: boolean;
    },
    categoryId: number,
  ) => {
    const product = await prisma.product.create({
      data: { description: `${data.name} description`, categoryId, ...data },
    });
    await prisma.productImage.createMany({
      data: [
        { productId: product.productId, imageUrl: `/images/${product.productId}.svg`, isPrimary: true },
        { productId: product.productId, imageUrl: `/images/${product.productId}-alt.svg`, isPrimary: false },
      ],
    });
    return product;
  };

  const headphones = await makeProduct(
    { name: 'Aurora Headphones', price: 19999, stockQuantity: 5, isFeatured: true },
    electronics.categoryId,
  );
  const speaker = await makeProduct(
    { name: 'Echo Speaker', price: 8999, stockQuantity: 0 },
    electronics.categoryId,
  );
  const novel = await makeProduct(
    { name: 'Midnight Novel', price: 2799, stockQuantity: 10 },
    books.categoryId,
  );
  const cheapCable = await makeProduct(
    { name: 'Braided Cable', price: 999, stockQuantity: 100 },
    electronics.categoryId,
  );

  return { electronics, books, headphones, speaker, novel, cheapCable };
}
