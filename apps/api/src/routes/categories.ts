import { Router } from 'express';
import { Routes } from '@shop/shared';
import type { PrismaClient } from '@shop/db/client';
import { createHandler } from '../lib/create-handler.js';
import { toCategory } from '../lib/serialize.js';

export function categoriesRouter(prisma: PrismaClient): Router {
  const router = Router();
  router.get(
    Routes.listCategories.path,
    createHandler(Routes.listCategories, async () => {
      const categories = await prisma.category.findMany({
        orderBy: { name: 'asc' },
        include: { _count: { select: { products: true } } },
      });
      return { data: categories.map(toCategory) };
    }),
  );
  return router;
}
