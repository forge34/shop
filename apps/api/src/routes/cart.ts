import { Router } from 'express';
import type { Response } from 'express';
import {
  AddToCartBodySchema,
  CartItemIdParamsSchema,
  UpdateCartItemBodySchema,
  type AddToCartBody,
  type UpdateCartItemBody,
} from '@shop/shared';
import type { PrismaClient } from '@shop/db/client';
import { CART_COOKIE, cartCookieOptions } from '../lib/auth.js';
import { findCartBySession, getOrCreateCart } from '../lib/cart.js';
import { ApiError, notFound, outOfStock } from '../lib/errors.js';
import { toCart } from '../lib/serialize.js';
import { bodyOf, paramsOf, validateBody, validateParams } from '../lib/validate.js';

export function cartRouter(prisma: PrismaClient, nodeEnv: string): Router {
  const router = Router();

  const setSessionCookie = (res: Response, sessionId: string) => {
    res.cookie(CART_COOKIE, sessionId, cartCookieOptions(nodeEnv));
  };

  router.get('/', async (req, res) => {
    const cart = await findCartBySession(prisma, req.cookies?.[CART_COOKIE]);
    res.json({ data: toCart(cart) });
  });

  router.post('/items', validateBody(AddToCartBodySchema), async (req, res, next) => {
    try {
      const { productId, quantity } = bodyOf<AddToCartBody>(req);
      const product = await prisma.product.findUnique({ where: { productId } });
      if (!product) throw notFound('Product');

      const cookieSessionId = req.cookies?.[CART_COOKIE] as string | undefined;
      const existingCart = await findCartBySession(prisma, cookieSessionId);
      const existing = existingCart?.items.find((i) => i.productId === productId);
      const nextQuantity = (existing?.quantity ?? 0) + quantity;
      if (nextQuantity > product.stockQuantity) {
        throw outOfStock(
          existing
            ? 'Adding this quantity would exceed available stock'
            : 'Not enough stock available',
        );
      }
      const { cart, sessionId, created } = existingCart
        ? { cart: existingCart, sessionId: cookieSessionId as string, created: false }
        : await getOrCreateCart(prisma, cookieSessionId);

      await prisma.cartItem.upsert({
        where: { cartId_productId: { cartId: cart.cartId, productId } },
        create: { cartId: cart.cartId, productId, quantity },
        update: { quantity: nextQuantity },
      });

      if (created || !req.cookies?.[CART_COOKIE]) setSessionCookie(res, sessionId);
      const updated = await findCartBySession(prisma, sessionId);
      res.status(201).json({ data: toCart(updated) });
    } catch (error) {
      next(error);
    }
  });

  router.patch(
    '/items/:cartItemId',
    validateParams(CartItemIdParamsSchema),
    validateBody(UpdateCartItemBodySchema),
    async (req, res, next) => {
      try {
        const { cartItemId } = paramsOf<{ cartItemId: number }>(req);
        const { quantity } = bodyOf<UpdateCartItemBody>(req);
        const sessionId = req.cookies?.[CART_COOKIE] as string | undefined;
        const cart = await findCartBySession(prisma, sessionId);
        const item = cart?.items.find((i) => i.cartItemId === cartItemId);
        if (!cart || !item) throw notFound('Cart item');
        if (quantity > item.product.stockQuantity) {
          throw outOfStock('Quantity exceeds available stock');
        }
        await prisma.cartItem.update({
          where: { cartItemId },
          data: { quantity },
        });
        const updated = await findCartBySession(prisma, sessionId);
        res.json({ data: toCart(updated) });
      } catch (error) {
        next(error);
      }
    },
  );

  router.delete(
    '/items/:cartItemId',
    validateParams(CartItemIdParamsSchema),
    async (req, res, next) => {
      try {
        const { cartItemId } = paramsOf<{ cartItemId: number }>(req);
        const sessionId = req.cookies?.[CART_COOKIE] as string | undefined;
        const cart = await findCartBySession(prisma, sessionId);
        const item = cart?.items.find((i) => i.cartItemId === cartItemId);
        if (!cart || !item) throw notFound('Cart item');
        await prisma.cartItem.delete({ where: { cartItemId } });
        const updated = await findCartBySession(prisma, sessionId);
        res.json({ data: toCart(updated) });
      } catch (error) {
        next(error);
      }
    },
  );

  return router;
}

export { ApiError };
