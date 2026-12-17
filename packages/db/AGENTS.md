# @shop/db

Prisma schema, migrations, seed, and generated client/Zod schemas. Exported subpaths: `./client` (PrismaClient factory + adapter), `./schemas` (generated Zod), `./browser`.

## Commands

| Command | Action |
| --- | --- |
| `pnpm build` | `prisma generate` + `tsc` |
| `pnpm db:generate` | Regenerate client + Zod schemas into `src/generated/` |
| `pnpm db:migrate` | `prisma migrate dev` (prompts for a name) |
| `pnpm db:seed` | Reset catalog/cart tables, insert demo catalog + admin |
| `pnpm db:reset` | `prisma migrate reset --force` |
| `pnpm typecheck` / `pnpm lint` | Checks |

## Rules

- Edit only `prisma/schema.prisma` and config; **never edit `src/generated/`** (gitignored, regenerated on build).
- After schema changes: `pnpm db:migrate`, then `pnpm db:generate`, commit the migration SQL.
- The datasource URL lives in `prisma.config.ts` (loaded from the root `.env`), not in the schema.
- Models use camelCase fields mapped to snake_case via `@map`/`@@map`. `price` is integer cents; `Cart.sessionId` is unique; `CartItem` is unique on `(cartId, productId)`.
- Seed is idempotent and reads `ADMIN_USERNAME`/`ADMIN_PASSWORD` from the root `.env`.
