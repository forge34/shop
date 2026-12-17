import { config as loadEnv } from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { z } from 'zod';

const rootEnv = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '../../../.env',
);
loadEnv({ path: rootEnv });

const envSchema = z.object({
  NODE_ENV: z
    .enum(['development', 'test', 'production'])
    .default('development'),
  PORT: z.coerce.number().int().positive().default(4000),
  DATABASE_URL: z.string().min(1),
  JWT_SECRET: z.string().min(8),
  CLIENT_URL: z.url().optional(),
});

export type AppConfig = z.infer<typeof envSchema>;

export function loadConfig(
  overrides: Partial<z.input<typeof envSchema>> = {},
): AppConfig {
  const merged = { ...process.env, ...overrides };
  const result = envSchema.safeParse(merged);
  if (!result.success) {
    throw new Error(
      `Invalid environment variables:\n${z.prettifyError(result.error)}`,
    );
  }
  return result.data;
}
