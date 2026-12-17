import { z } from 'zod';

// ---- Money (integer cents) -------------------------------------------------

export const formatPrice = (cents: number): string =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(
    cents / 100,
  );

export const dollarsToCents = (dollars: number): number =>
  Math.round(dollars * 100);

// ---- Errors / envelopes -----------------------------------------------------

export const ErrorCode = z.enum([
  'VALIDATION_ERROR',
  'UNAUTHENTICATED',
  'INVALID_CREDENTIALS',
  'NOT_FOUND',
  'CONFLICT',
  'OUT_OF_STOCK',
  'INTERNAL_ERROR',
]);
export type ErrorCode = z.infer<typeof ErrorCode>;

export const ApiErrorSchema = z.object({
  error: z.object({
    code: ErrorCode,
    message: z.string(),
    details: z.unknown().optional(),
  }),
});
export type ApiErrorBody = z.infer<typeof ApiErrorSchema>;

export const successEnvelope = <T extends z.ZodTypeAny>(data: T) =>
  z.object({ data });

export const PaginationMetaSchema = z.object({
  page: z.number().int().positive(),
  pageSize: z.number().int().positive(),
  total: z.number().int().nonnegative(),
  totalPages: z.number().int().nonnegative(),
});
export type PaginationMeta = z.infer<typeof PaginationMetaSchema>;

export const paginatedData = <T extends z.ZodTypeAny>(item: T) =>
  z.object({ items: z.array(item), meta: PaginationMetaSchema });

// ---- Common fields ----------------------------------------------------------

const idParam = z.coerce.number().int().positive();

export const IdParamsSchema = z.object({ id: idParam });
export const ProductIdParamsSchema = z.object({ productId: idParam });
export const CategoryIdParamsSchema = z.object({ categoryId: idParam });
export const CartItemIdParamsSchema = z.object({ cartItemId: idParam });

export const PaginationQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  pageSize: z.coerce.number().int().min(1).max(48).default(12),
});

export const ProductSortSchema = z.enum([
  'newest',
  'price_asc',
  'price_desc',
  'name_asc',
  'name_desc',
]);

export const ProductQuerySchema = PaginationQuerySchema.extend({
  q: z.string().trim().max(100).optional(),
  categoryId: z.coerce.number().int().positive().optional(),
  minPrice: z.coerce.number().int().nonnegative().optional(),
  maxPrice: z.coerce.number().int().nonnegative().optional(),
  featured: z
    .union([z.literal('true'), z.literal('false')])
    .transform((v) => v === 'true')
    .optional(),
  sort: ProductSortSchema.default('newest'),
}).refine(
  (v) =>
    v.minPrice === undefined ||
    v.maxPrice === undefined ||
    v.minPrice <= v.maxPrice,
  { message: 'minPrice must be <= maxPrice', path: ['maxPrice'] },
);
export type ProductQuery = z.infer<typeof ProductQuerySchema>;

export const SuggestionsQuerySchema = z.object({
  q: z.string().trim().max(100).default(''),
});

// ---- DTOs -------------------------------------------------------------------

export const CategoryDTOSchema = z.object({
  categoryId: z.number().int(),
  name: z.string(),
  description: z.string().nullable(),
  productCount: z.number().int().nonnegative(),
});
export type CategoryDTO = z.infer<typeof CategoryDTOSchema>;

export const ProductImageDTOSchema = z.object({
  imageId: z.number().int(),
  imageUrl: z.string(),
  isPrimary: z.boolean(),
});
export type ProductImageDTO = z.infer<typeof ProductImageDTOSchema>;

export const ProductSummarySchema = z.object({
  productId: z.number().int(),
  name: z.string(),
  description: z.string().nullable(),
  price: z.number().int(), // cents
  stockQuantity: z.number().int(),
  inStock: z.boolean(),
  isFeatured: z.boolean(),
  categoryId: z.number().int(),
  categoryName: z.string(),
  primaryImageUrl: z.string().nullable(),
  createdAt: z.coerce.date(),
});
export type ProductSummaryDTO = z.infer<typeof ProductSummarySchema>;

export const ProductDetailSchema = ProductSummarySchema.extend({
  images: z.array(ProductImageDTOSchema),
  relatedProducts: z.array(ProductSummarySchema),
});
export type ProductDetailDTO = z.infer<typeof ProductDetailSchema>;

export const SuggestionSchema = z.object({
  productId: z.number().int(),
  name: z.string(),
  primaryImageUrl: z.string().nullable(),
});
export type SuggestionDTO = z.infer<typeof SuggestionSchema>;

export const CartItemDTOSchema = z.object({
  cartItemId: z.number().int(),
  productId: z.number().int(),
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

export const AdminPublicSchema = z.object({
  adminId: z.number().int(),
  username: z.string(),
});
export type AdminPublicDTO = z.infer<typeof AdminPublicSchema>;

// ---- Request bodies ---------------------------------------------------------

export const LoginBodySchema = z.object({
  username: z.string().trim().min(1).max(50),
  password: z.string().min(1).max(200),
});
export type LoginBody = z.infer<typeof LoginBodySchema>;

export const AddToCartBodySchema = z.object({
  productId: z.number().int().positive(),
  quantity: z.number().int().min(1).default(1),
});
export type AddToCartBody = z.infer<typeof AddToCartBodySchema>;

export const UpdateCartItemBodySchema = z.object({
  quantity: z.number().int().min(1),
});
export type UpdateCartItemBody = z.infer<typeof UpdateCartItemBodySchema>;

const imageUrlSchema = z
  .string()
  .trim()
  .min(1)
  .max(500)
  .refine(
    (v) => v.startsWith('/') || /^https?:\/\//.test(v),
    'Image must be a URL or site-relative path',
  );

export const CreateProductBodySchema = z.object({
  name: z.string().trim().min(1).max(150),
  description: z.string().trim().max(5000).nullable().optional(),
  price: z.number().int().positive(), // cents
  stockQuantity: z.number().int().nonnegative(),
  isFeatured: z.boolean().default(false),
  categoryId: z.number().int().positive(),
  images: z.array(imageUrlSchema).min(1).max(6),
});
export type CreateProductBody = z.infer<typeof CreateProductBodySchema>;

export const UpdateProductBodySchema = CreateProductBodySchema.partial();
export type UpdateProductBody = z.infer<typeof UpdateProductBodySchema>;

export const CreateCategoryBodySchema = z.object({
  name: z.string().trim().min(1).max(100),
  description: z.string().trim().max(2000).nullable().optional(),
});
export type CreateCategoryBody = z.infer<typeof CreateCategoryBodySchema>;

export const UpdateCategoryBodySchema = CreateCategoryBodySchema.partial();
export type UpdateCategoryBody = z.infer<typeof UpdateCategoryBodySchema>;
