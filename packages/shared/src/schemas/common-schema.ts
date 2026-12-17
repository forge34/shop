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

export const PaginationMetaSchema = z.object({
  page: z.number().int().positive(),
  pageSize: z.number().int().positive(),
  total: z.number().int().nonnegative(),
  totalPages: z.number().int().nonnegative(),
});
export type PaginationMeta = z.infer<typeof PaginationMetaSchema>;

export const paginatedData = <T extends z.ZodTypeAny>(item: T) =>
  z.object({ items: z.array(item), meta: PaginationMetaSchema });

// ---- Shared query schemas ---------------------------------------------------

export const idParam = z.coerce.number().int().positive();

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
