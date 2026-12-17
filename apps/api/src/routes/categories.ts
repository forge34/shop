import { Router } from 'express';
import type { PrismaClient } from '@shop/db/client';
import { toCategory } from '../lib/serialize.js';

export function categoriesRouter(prisma: PrismaClient): Router {
  const router = Router();
  router.get('/', async (_req, res) => {
    const categories = await prisma.category.findMany({
      orderBy: { name: 'asc' },
      include: { _count: { select: { products: true } } },
    });
    res.json({ data: categories.map(toCategory) });
  });
  return router;
}
