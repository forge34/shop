# @shop/shared

The single API contract shared by the API and the web app: Zod request/response schemas, inferred types (`*DTO`), error codes, pagination meta, route constants (`API_ROUTES`), and money helpers (`formatPrice`, `dollarsToCents`). Re-exports `@shop/db/schemas` (Prisma-generated model Zod) — pure Zod only, never the Prisma client, so it is browser-safe.

## Commands

| Command | Action |
| --- | --- |
| `pnpm build` | `tsc` to `dist/` |
| `pnpm typecheck` / `pnpm lint` | Checks |

## Rules

- Money is **integer cents** in every schema. `price` must be a positive int.
- Success envelope `{ data }`; failures `{ error: { code, message, details? } }` with `code` in `ErrorCode`.
- DTO schema names end in `DTOSchema` where a generated Prisma schema would collide (e.g. `CategoryDTOSchema` vs generated `CategorySchema`).
- Changing a schema breaks both `apps/api` and `apps/web` at typecheck — that is intentional.
