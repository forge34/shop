import { z } from 'zod';
import { CartItemSchema } from '@shop/db/schemas';

// Derived from the generated CartItem pure schema; joined/computed fields
// (name, prices, totals) are extended in. The cart aggregate itself has no
// generated equivalent and stays hand-composed.
export const CartItemDTOSchema = CartItemSchema.pick({
  cartItemId: true,
  productId: true,
  quantity: true,
}).extend({
  name: z.string(),
  primaryImageUrl: z.string().nullable(),
  unitPrice: z.number().int(), // cents
  quantity: z.number().int(),
  lineTotal: z.number().int(), // cents
  availableStock: z.number().int(),
});
export type CartItemDTO = z.infer<typeof CartItemDTOSchema>;

export const CartDTOSchema = z.object({
  cartId: z.number().int().nullable(),
  items: z.array(CartItemDTOSchema),
  itemCount: z.number().int().nonnegative(),
  total: z.number().int().nonnegative(), // cents
});
export type CartDTO = z.infer<typeof CartDTOSchema>;

export const AddToCartBodySchema = CartItemSchema.pick({
  productId: true,
  quantity: true,
}).extend({
  quantity: z.number().int().min(1).default(1),
});
export type AddToCartBody = z.infer<typeof AddToCartBodySchema>;

export const UpdateCartItemBodySchema = CartItemSchema.pick({
  quantity: true,
}).extend({
  quantity: z.number().int().min(1),
});
export type UpdateCartItemBody = z.infer<typeof UpdateCartItemBodySchema>;
