import { z } from 'zod';
import { ProductImageSchema, ProductSchema } from '@shop/db/schemas';

// DTOs are derived from the prisma-zod-generator pure model schemas via
// pick/omit/extend — never hand-written field-by-field. Only joined or
// computed fields (categoryName, inStock, primaryImageUrl) are added.
export const ProductImageDTOSchema = ProductImageSchema.pick({
  imageId: true,
  imageUrl: true,
  isPrimary: true,
});
export type ProductImageDTO = z.infer<typeof ProductImageDTOSchema>;

export const ProductSummarySchema = ProductSchema.omit({
  updatedAt: true,
}).extend({
  description: z.string().nullable(),
  inStock: z.boolean(),
  categoryName: z.string(),
  primaryImageUrl: z.string().nullable(),
});
export type ProductSummaryDTO = z.infer<typeof ProductSummarySchema>;

export const ProductDetailSchema = ProductSummarySchema.extend({
  images: z.array(ProductImageDTOSchema),
  relatedProducts: z.array(ProductSummarySchema),
});
export type ProductDetailDTO = z.infer<typeof ProductDetailSchema>;

export const SuggestionSchema = ProductSchema.pick({
  productId: true,
  name: true,
}).extend({
  primaryImageUrl: z.string().nullable(),
});
export type SuggestionDTO = z.infer<typeof SuggestionSchema>;

const imageUrlSchema = z
  .string()
  .trim()
  .min(1)
  .max(500)
  .refine(
    (v) => v.startsWith('/') || /^https?:\/\//.test(v),
    'Image must be a URL or site-relative path',
  );

export const CreateProductBodySchema = ProductSchema.pick({
  name: true,
  description: true,
  price: true,
  stockQuantity: true,
  isFeatured: true,
  categoryId: true,
}).extend({
  name: z.string().trim().min(1).max(150),
  description: z.string().trim().max(5000).nullable().optional(),
  price: z.number().int().positive(), // cents
  stockQuantity: z.number().int().nonnegative(),
  images: z.array(imageUrlSchema).min(1).max(6),
});
export type CreateProductBody = z.infer<typeof CreateProductBodySchema>;

export const UpdateProductBodySchema = CreateProductBodySchema.partial();
export type UpdateProductBody = z.infer<typeof UpdateProductBodySchema>;
