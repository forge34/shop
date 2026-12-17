import { z } from 'zod';
import { AdminSchema } from '@shop/db/schemas';

// Public admin shape: passwordHash excluded by construction via pick.
export const AdminPublicSchema = AdminSchema.pick({
  adminId: true,
  username: true,
});
export type AdminPublicDTO = z.infer<typeof AdminPublicSchema>;

export const LoginBodySchema = AdminSchema.pick({
  username: true,
}).extend({
  username: z.string().trim().min(1).max(50),
  password: z.string().min(1).max(200),
});
export type LoginBody = z.infer<typeof LoginBodySchema>;
