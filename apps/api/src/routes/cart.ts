import { Router, type Response } from 'express';
import { Routes } from '@shop/shared';
import type { PrismaClient } from '@shop/db/client';
import { CART_COOKIE, cartCookieOptions } from '../lib/auth.js';
import { findCartBySession, getOrCreateCart } from '../lib/cart.js';
import { createHandler } from '../lib/create-handler.js';
import { notFound, outOfStock } from '../lib/errors.js';
import { toCart } from '../lib/serialize.js';

export function cartRouter(prisma: PrismaClient, nodeEnv: string): Router {
  const router = Router();

  const setSessionCookie = (res: Response, sessionId: string) => {
    res.cookie(CART_COOKIE, sessionId, cartCookieOptions(nodeEnv));
  };

  router.get(
    Routes.getCart.path,
    createHandler(Routes.getCart, async (req) => {
      const cart = await findCartBySession(prisma, req.cookies?.[CART_COOKIE]);
      return { data: toCart(cart) };
    }),
  );

  router.post(
    Routes.addCartItem.path,
    createHandler(
      Routes.addCartItem,
      async (req, res) => {
        const { productId, quantity } = req.body;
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

        if (created || !cookieSessionId) setSessionCookie(res, sessionId);
        const updated = await findCartBySession(prisma, sessionId);
        return { data: toCart(updated), message: 'Added to cart' };
      },
      { successStatus: 201 },
    ),
  );

  router.patch(
    Routes.updateCartItem.path,
    createHandler(Routes.updateCartItem, async (req) => {
      const { cartItemId } = req.params;
      const { quantity } = req.body;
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
      return { data: toCart(updated) };
    }),
  );

  router.delete(
    Routes.removeCartItem.path,
    createHandler(Routes.removeCartItem, async (req) => {
      const { cartItemId } = req.params;
      const sessionId = req.cookies?.[CART_COOKIE] as string | undefined;
      const cart = await findCartBySession(prisma, sessionId);
      const item = cart?.items.find((i) => i.cartItemId === cartItemId);
      if (!cart || !item) throw notFound('Cart item');
      await prisma.cartItem.delete({ where: { cartItemId } });
      const updated = await findCartBySession(prisma, sessionId);
      return { data: toCart(updated) };
    }),
  );

  return router;
}
