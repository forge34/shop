import { Router } from 'express';
import bcrypt from 'bcryptjs';
import {
  CategoryIdParamsSchema,
  CreateCategoryBodySchema,
  CreateProductBodySchema,
  LoginBodySchema,
  PaginationQuerySchema,
  ProductIdParamsSchema,
  UpdateCategoryBodySchema,
  UpdateProductBodySchema,
  type CreateCategoryBody,
  type CreateProductBody,
  type LoginBody,
  type UpdateCategoryBody,
  type UpdateProductBody,
} from '@shop/shared';
import type { PrismaClient } from '@shop/db/client';
import {
  ADMIN_COOKIE,
  cookieOptions,
  makeRequireAdmin,
  signAdminToken,
} from '../lib/auth.js';
import { ApiError, conflict, notFound } from '../lib/errors.js';
import {
  paginateMeta,
  productInclude,
  toCategory,
  toProductDetail,
  toProductSummary,
  type ProductWithRelations,
} from '../lib/serialize.js';
import { bodyOf, paramsOf, queryOf, validateBody, validateParams, validateQuery } from '../lib/validate.js';

interface AdminDeps {
  jwtSecret: string;
  nodeEnv: string;
}

export function adminRouter(prisma: PrismaClient, deps: AdminDeps): Router {
  const router = Router();
  const requireAdmin = makeRequireAdmin(deps.jwtSecret);
  const authMaxAge = 8 * 60 * 60 * 1000;

  router.post('/login', validateBody(LoginBodySchema), async (req, res, next) => {
    try {
      const { username, password } = bodyOf<LoginBody>(req);
      const admin = await prisma.admin.findUnique({ where: { username } });
      const ok = admin
        ? await bcrypt.compare(password, admin.passwordHash)
        : false;
      if (!admin || !ok) {
        throw new ApiError(401, 'INVALID_CREDENTIALS', 'Invalid username or password');
      }
      const token = signAdminToken(deps.jwtSecret, {
        adminId: admin.adminId,
        username: admin.username,
      });
      res.cookie(ADMIN_COOKIE, token, cookieOptions(deps.nodeEnv, authMaxAge));
      res.json({
        data: { adminId: admin.adminId, username: admin.username },
      });
    } catch (error) {
      next(error);
    }
  });

  router.post('/logout', (_req, res) => {
    res.cookie(ADMIN_COOKIE, '', { ...cookieOptions(deps.nodeEnv, 0), maxAge: 0 });
    res.json({ data: { loggedOut: true } });
  });

  router.get('/me', requireAdmin, (req, res) => {
    res.json({ data: req.admin });
  });

  // ---- Products -------------------------------------------------------------

  router.get(
    '/products',
    requireAdmin,
    validateQuery(PaginationQuerySchema),
    async (req, res) => {
      const { page, pageSize } = queryOf<{ page: number; pageSize: number }>(req);
      const [total, products] = await prisma.$transaction([
        prisma.product.count(),
        prisma.product.findMany({
          orderBy: { createdAt: 'desc' },
          skip: (page - 1) * pageSize,
          take: pageSize,
          include: productInclude,
        }),
      ]);
      res.json({
        data: {
          items: (products as unknown as ProductWithRelations[]).map(toProductSummary),
          meta: paginateMeta(page, pageSize, total),
        },
      });
    },
  );

  router.post('/products', requireAdmin, validateBody(CreateProductBodySchema), async (req, res, next) => {
    try {
      const body = bodyOf<CreateProductBody>(req);
      const category = await prisma.category.findUnique({
        where: { categoryId: body.categoryId },
      });
      if (!category) {
        throw new ApiError(400, 'VALIDATION_ERROR', 'Category not found', [
          { path: 'body.categoryId', message: 'Category not found' },
        ]);
      }
      const product = await prisma.$transaction(async (tx) => {
        const created = await tx.product.create({
          data: {
            name: body.name,
            description: body.description ?? null,
            price: body.price,
            stockQuantity: body.stockQuantity,
            isFeatured: body.isFeatured,
            categoryId: body.categoryId,
          },
        });
        await tx.productImage.createMany({
          data: body.images.map((imageUrl, index) => ({
            productId: created.productId,
            imageUrl,
            isPrimary: index === 0,
          })),
        });
        return tx.product.findUniqueOrThrow({
          where: { productId: created.productId },
          include: productInclude,
        });
      });
      res.status(201).json({
        data: toProductDetail(product as unknown as ProductWithRelations, []),
      });
    } catch (error) {
      next(error);
    }
  });

  router.patch(
    '/products/:productId',
    requireAdmin,
    validateParams(ProductIdParamsSchema),
    validateBody(UpdateProductBodySchema),
    async (req, res, next) => {
      try {
        const { productId } = paramsOf<{ productId: number }>(req);
        const body = bodyOf<UpdateProductBody>(req);
        const existing = await prisma.product.findUnique({ where: { productId } });
        if (!existing) throw notFound('Product');
        if (body.categoryId !== undefined) {
          const category = await prisma.category.findUnique({
            where: { categoryId: body.categoryId },
          });
          if (!category) {
            throw new ApiError(400, 'VALIDATION_ERROR', 'Category not found', [
              { path: 'body.categoryId', message: 'Category not found' },
            ]);
          }
        }
        const product = await prisma.$transaction(async (tx) => {
          await tx.product.update({
            where: { productId },
            data: {
              ...(body.name !== undefined ? { name: body.name } : {}),
              ...(body.description !== undefined ? { description: body.description } : {}),
              ...(body.price !== undefined ? { price: body.price } : {}),
              ...(body.stockQuantity !== undefined ? { stockQuantity: body.stockQuantity } : {}),
              ...(body.isFeatured !== undefined ? { isFeatured: body.isFeatured } : {}),
              ...(body.categoryId !== undefined ? { categoryId: body.categoryId } : {}),
            },
          });
          if (body.images !== undefined) {
            await tx.productImage.deleteMany({ where: { productId } });
            await tx.productImage.createMany({
              data: body.images.map((imageUrl, index) => ({
                productId,
                imageUrl,
                isPrimary: index === 0,
              })),
            });
          }
          return tx.product.findUniqueOrThrow({
            where: { productId },
            include: productInclude,
          });
        });
        res.json({
          data: toProductDetail(product as unknown as ProductWithRelations, []),
        });
      } catch (error) {
        next(error);
      }
    },
  );

  router.delete(
    '/products/:productId',
    requireAdmin,
    validateParams(ProductIdParamsSchema),
    async (req, res, next) => {
      try {
        const { productId } = paramsOf<{ productId: number }>(req);
        const existing = await prisma.product.findUnique({ where: { productId } });
        if (!existing) throw notFound('Product');
        await prisma.product.delete({ where: { productId } });
        res.json({ data: { productId, deleted: true } });
      } catch (error) {
        next(error);
      }
    },
  );

  // ---- Categories -----------------------------------------------------------

  router.get('/categories', requireAdmin, async (_req, res) => {
    const categories = await prisma.category.findMany({
      orderBy: { name: 'asc' },
      include: { _count: { select: { products: true } } },
    });
    res.json({ data: categories.map(toCategory) });
  });

  router.post('/categories', requireAdmin, validateBody(CreateCategoryBodySchema), async (req, res, next) => {
    try {
      const body = bodyOf<CreateCategoryBody>(req);
      const existing = await prisma.category.findUnique({ where: { name: body.name } });
      if (existing) throw conflict('A category with this name already exists');
      const created = await prisma.category.create({
        data: { name: body.name, description: body.description ?? null },
        include: { _count: { select: { products: true } } },
      });
      res.status(201).json({ data: toCategory(created) });
    } catch (error) {
      next(error);
    }
  });

  router.patch(
    '/categories/:categoryId',
    requireAdmin,
    validateParams(CategoryIdParamsSchema),
    validateBody(UpdateCategoryBodySchema),
    async (req, res, next) => {
      try {
        const { categoryId } = paramsOf<{ categoryId: number }>(req);
        const body = bodyOf<UpdateCategoryBody>(req);
        const existing = await prisma.category.findUnique({ where: { categoryId } });
        if (!existing) throw notFound('Category');
        if (body.name !== undefined && body.name !== existing.name) {
          const clash = await prisma.category.findUnique({ where: { name: body.name } });
          if (clash) throw conflict('A category with this name already exists');
        }
        const updated = await prisma.category.update({
          where: { categoryId },
          data: {
            ...(body.name !== undefined ? { name: body.name } : {}),
            ...(body.description !== undefined ? { description: body.description } : {}),
          },
          include: { _count: { select: { products: true } } },
        });
        res.json({ data: toCategory(updated) });
      } catch (error) {
        next(error);
      }
    },
  );

  router.delete(
    '/categories/:categoryId',
    requireAdmin,
    validateParams(CategoryIdParamsSchema),
    async (req, res, next) => {
      try {
        const { categoryId } = paramsOf<{ categoryId: number }>(req);
        const existing = await prisma.category.findUnique({ where: { categoryId } });
        if (!existing) throw notFound('Category');
        const count = await prisma.product.count({ where: { categoryId } });
        if (count > 0) {
          throw conflict('Category still has products; move or delete them first');
        }
        await prisma.category.delete({ where: { categoryId } });
        res.json({ data: { categoryId, deleted: true } });
      } catch (error) {
        next(error);
      }
    },
  );

  return router;
}
