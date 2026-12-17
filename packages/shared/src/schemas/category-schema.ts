import { z } from 'zod';
import { CategorySchema } from '@shop/db/schemas';

// DTOs are derived from the prisma-zod-generator pure model schemas via
// pick/omit/extend — never hand-written field-by-field.
export const CategoryDTOSchema = CategorySchema.pick({
  categoryId: true,
  name: true,
  description: true,
}).extend({
  description: z.string().nullable(),
  productCount: z.number().int().nonnegative(),
});
export type CategoryDTO = z.infer<typeof CategoryDTOSchema>;

export const CreateCategoryBodySchema = CategorySchema.pick({
  name: true,
  description: true,
}).extend({
  name: z.string().trim().min(1).max(100),
  description: z.string().trim().max(2000).nullable().optional(),
});
export type CreateCategoryBody = z.infer<typeof CreateCategoryBodySchema>;

export const UpdateCategoryBodySchema = CreateCategoryBodySchema.partial();
export type UpdateCategoryBody = z.infer<typeof UpdateCategoryBodySchema>;
