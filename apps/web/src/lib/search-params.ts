import { z } from 'zod';

export const productListSearchSchema = z.object({
  page: z.coerce.number().int().positive().catch(1).default(1),
  sort: z
    .enum(['newest', 'price_asc', 'price_desc', 'name_asc', 'name_desc'])
    .catch('newest')
    .default('newest'),
  minPrice: z.coerce.number().int().nonnegative().optional(),
  maxPrice: z.coerce.number().int().nonnegative().optional(),
});

export type ProductListSearch = z.infer<typeof productListSearchSchema>;

export const searchPageSearchSchema = productListSearchSchema.extend({
  q: z.string().catch('').default(''),
});

export type SearchPageSearch = z.infer<typeof searchPageSearchSchema>;
