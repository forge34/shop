import { Router } from 'express';
import {
  PaginationQuerySchema,
  ProductIdParamsSchema,
  ProductQuerySchema,
  SuggestionsQuerySchema,
  type ProductQuery,
} from '@shop/shared';
import type { Prisma, PrismaClient } from '@shop/db/client';
import { notFound } from '../lib/errors.js';
import {
  paginateMeta,
  productInclude,
  toProductDetail,
  toProductSummary,
  type ProductWithRelations,
} from '../lib/serialize.js';
import { paramsOf, queryOf, validateParams, validateQuery } from '../lib/validate.js';

const sortOrder: Record<
  ProductQuery['sort'],
  Prisma.ProductOrderByWithRelationInput
> = {
  newest: { createdAt: 'desc' },
  price_asc: { price: 'asc' },
  price_desc: { price: 'desc' },
  name_asc: { name: 'asc' },
  name_desc: { name: 'desc' },
};

export function buildProductWhere(q: ProductQuery): Prisma.ProductWhereInput {
  const where: Prisma.ProductWhereInput = {};
  if (q.q) where.name = { contains: q.q, mode: 'insensitive' };
  if (q.categoryId !== undefined) where.categoryId = q.categoryId;
  if (q.featured !== undefined) where.isFeatured = q.featured;
  if (q.minPrice !== undefined || q.maxPrice !== undefined) {
    where.price = {
      ...(q.minPrice !== undefined ? { gte: q.minPrice } : {}),
      ...(q.maxPrice !== undefined ? { lte: q.maxPrice } : {}),
    };
  }
  return where;
}

export function productsRouter(prisma: PrismaClient): Router {
  const router = Router();

  router.get(
    '/suggestions',
    validateQuery(SuggestionsQuerySchema),
    async (req, res) => {
      const { q } = queryOf<{ q: string }>(req);
      if (!q.trim()) {
        res.json({ data: [] });
        return;
      }
      const products = await prisma.product.findMany({
        where: { name: { contains: q, mode: 'insensitive' } },
        orderBy: { name: 'asc' },
        take: 8,
        include: { images: { where: { isPrimary: true }, take: 1 } },
      });
      res.json({
        data: products.map((p) => ({
          productId: p.productId,
          name: p.name,
          primaryImageUrl: p.images[0]?.imageUrl ?? null,
        })),
      });
    },
  );

  router.get('/', validateQuery(ProductQuerySchema), async (req, res) => {
    const q = queryOf<ProductQuery>(req);
    const where = buildProductWhere(q);
    const [total, products] = await prisma.$transaction([
      prisma.product.count({ where }),
      prisma.product.findMany({
        where,
        orderBy: sortOrder[q.sort],
        skip: (q.page - 1) * q.pageSize,
        take: q.pageSize,
        include: productInclude,
      }),
    ]);
    res.json({
      data: {
        items: (products as unknown as ProductWithRelations[]).map(
          toProductSummary,
        ),
        meta: paginateMeta(q.page, q.pageSize, total),
      },
    });
  });

  router.get(
    '/:productId',
    validateParams(ProductIdParamsSchema),
    async (req, res, next) => {
      try {
        const { productId } = paramsOf<{ productId: number }>(req);
        const product = await prisma.product.findUnique({
          where: { productId },
          include: productInclude,
        });
        if (!product) throw notFound('Product');
        const related = await prisma.product.findMany({
          where: { categoryId: product.categoryId, productId: { not: productId } },
          orderBy: { createdAt: 'desc' },
          take: 4,
          include: productInclude,
        });
        res.json({
          data: toProductDetail(
            product as unknown as ProductWithRelations,
            related as unknown as ProductWithRelations[],
          ),
        });
      } catch (error) {
        next(error);
      }
    },
  );

  return router;
}

export { PaginationQuerySchema };
