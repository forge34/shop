import { randomUUID } from 'node:crypto';
import type { PrismaClient } from '@shop/db/client';
import type { CartWithItems } from './serialize.js';

export const cartWithItemsInclude = {
  items: {
    include: {
      product: { include: { images: true, category: true } },
    },
    orderBy: { cartItemId: 'asc' },
  },
} as const;

export async function findCartBySession(
  prisma: PrismaClient,
  sessionId: string | undefined,
): Promise<CartWithItems | null> {
  if (!sessionId) return null;
  return prisma.cart.findUnique({
    where: { sessionId },
    include: cartWithItemsInclude,
  }) as Promise<CartWithItems | null>;
}

/** Returns the cart for the session, creating one (and a new session id) if needed. */
export async function getOrCreateCart(
  prisma: PrismaClient,
  sessionId: string | undefined,
): Promise<{ cart: CartWithItems; sessionId: string; created: boolean }> {
  if (sessionId) {
    const existing = await findCartBySession(prisma, sessionId);
    if (existing) return { cart: existing, sessionId, created: false };
  }
  const newSessionId = sessionId ?? randomUUID();
  const cart = await prisma.cart.create({
    data: { sessionId: newSessionId },
    include: cartWithItemsInclude,
  });
  return { cart: cart as unknown as CartWithItems, sessionId: newSessionId, created: true };
}
