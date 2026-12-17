import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { Routes } from '@shop/shared';
import type { PrismaClient } from '@shop/db/client';
import {
  ADMIN_COOKIE,
  cookieOptions,
  makeRequireAdmin,
  signAdminToken,
} from '../lib/auth.js';
import { createHandler } from '../lib/create-handler.js';
import { ApiError, conflict, notFound } from '../lib/errors.js';
import {
  paginateMeta,
  productInclude,
  toCategory,
  toProductDetail,
  toProductSummary,
  type ProductWithRelations,
} from '../lib/serialize.js';

interface AdminDeps {
  jwtSecret: string;
  nodeEnv: string;
}

export function adminRouter(prisma: PrismaClient, deps: AdminDeps): Router {
  const router = Router();
  const requireAdmin = makeRequireAdmin(deps.jwtSecret);
  const authMaxAge = 8 * 60 * 60 * 1000;

  router.post(
    Routes.adminLogin.path,
    createHandler(Routes.adminLogin, async (req, res) => {
      const { username, password } = req.body;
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
      return {
        data: { adminId: admin.adminId, username: admin.username },
        message: 'Logged in',
      };
    }),
  );

  router.post(
    Routes.adminLogout.path,
    createHandler(Routes.adminLogout, async (_req, res) => {
      res.cookie(ADMIN_COOKIE, '', { ...cookieOptions(deps.nodeEnv, 0), maxAge: 0 });
      return { data: { loggedOut: true }, message: 'Logged out' };
    }),
  );

  router.get(
    Routes.adminMe.path,
    requireAdmin,
    createHandler(Routes.adminMe, async (req) => ({ data: req.admin })),
  );

  // ---- Products -------------------------------------------------------------

  router.get(
    Routes.adminListProducts.path,
    requireAdmin,
    createHandler(Routes.adminListProducts, async (req) => {
      const { page, pageSize } = req.query;
      const [total, products] = await prisma.$transaction([
        prisma.product.count(),
        prisma.product.findMany({
          orderBy: { createdAt: 'desc' },
          skip: (page - 1) * pageSize,
          take: pageSize,
          include: productInclude,
        }),
      ]);
      return {
        data: {
          items: (products as unknown as ProductWithRelations[]).map(toProductSummary),
          meta: paginateMeta(page, pageSize, total),
        },
      };
    }),
  );

  router.post(
    Routes.adminCreateProduct.path,
    requireAdmin,
    createHandler(
      Routes.adminCreateProduct,
      async (req) => {
        const body = req.body;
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
        return {
          data: toProductDetail(product as unknown as ProductWithRelations, []),
          message: 'Product created',
        };
      },
      { successStatus: 201 },
    ),
  );

  router.patch(
    Routes.adminUpdateProduct.path,
    requireAdmin,
    createHandler(Routes.adminUpdateProduct, async (req) => {
      const { productId } = req.params;
      const body = req.body;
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
      return {
        data: toProductDetail(product as unknown as ProductWithRelations, []),
        message: 'Product updated',
      };
    }),
  );

  router.delete(
    Routes.adminDeleteProduct.path,
    requireAdmin,
    createHandler(Routes.adminDeleteProduct, async (req) => {
      const { productId } = req.params;
      const existing = await prisma.product.findUnique({ where: { productId } });
      if (!existing) throw notFound('Product');
      await prisma.product.delete({ where: { productId } });
      return { data: { productId, deleted: true }, message: 'Product deleted' };
    }),
  );

  // ---- Categories -----------------------------------------------------------

  router.get(
    Routes.adminListCategories.path,
    requireAdmin,
    createHandler(Routes.adminListCategories, async () => {
      const categories = await prisma.category.findMany({
        orderBy: { name: 'asc' },
        include: { _count: { select: { products: true } } },
      });
      return { data: categories.map(toCategory) };
    }),
  );

  router.post(
    Routes.adminCreateCategory.path,
    requireAdmin,
    createHandler(
      Routes.adminCreateCategory,
      async (req) => {
        const body = req.body;
        const existing = await prisma.category.findUnique({ where: { name: body.name } });
        if (existing) throw conflict('A category with this name already exists');
        const created = await prisma.category.create({
          data: { name: body.name, description: body.description ?? null },
          include: { _count: { select: { products: true } } },
        });
        return { data: toCategory(created), message: 'Category created' };
      },
      { successStatus: 201 },
    ),
  );

  router.patch(
    Routes.adminUpdateCategory.path,
    requireAdmin,
    createHandler(Routes.adminUpdateCategory, async (req) => {
      const { categoryId } = req.params;
      const body = req.body;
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
      return { data: toCategory(updated), message: 'Category updated' };
    }),
  );

  router.delete(
    Routes.adminDeleteCategory.path,
    requireAdmin,
    createHandler(Routes.adminDeleteCategory, async (req) => {
      const { categoryId } = req.params;
      const existing = await prisma.category.findUnique({ where: { categoryId } });
      if (!existing) throw notFound('Category');
      const count = await prisma.product.count({ where: { categoryId } });
      if (count > 0) {
        throw conflict('Category still has products; move or delete them first');
      }
      await prisma.category.delete({ where: { categoryId } });
      return { data: { categoryId, deleted: true }, message: 'Category deleted' };
    }),
  );

  return router;
}
