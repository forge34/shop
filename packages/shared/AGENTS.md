# @shop/shared

The single API contract shared by the API and the web app, following the legacy-express service-layer pattern: a typed `Routes` registry (`src/route/routes.ts`) built with `createRoute()` (`src/route/routeConfig.ts`: method, path, requestBody, params, queries, responseData), type helpers in `src/helpers.ts`, and money helpers (`formatPrice`, `dollarsToCents`).

**DTOs are derived from the prisma-zod-generator pure model schemas** (`ProductSchema`, `CategorySchema`, `ProductImageSchema`, `CartItemSchema`, `AdminSchema` from `@shop/db/schemas`) via `.pick()`/`.omit()`/`.extend()` in `src/schemas/*-schema.ts` — never hand-written field-by-field. Only joined/computed fields (e.g. `categoryName`, `inStock`, cart totals) are added by hand. Do not re-export `*` from `@shop/db/schemas` (name collisions with DTOs).

## Commands

| Command | Action |
| --- | --- |
| `pnpm build` | `tsc` to `dist/` (requires `@shop/db` built for schema types) |
| `pnpm typecheck` / `pnpm lint` | Checks |

## Rules

- Money is **integer cents** in every schema. `price` positivity is an `.extend()` override on the create body.
- Success wire body `{ message, data }` with HTTP status carrying the code (legacy style; `responseSchema` still models `{code,message,data}` internally); failures `{ error: { code, message, details? } }` with `code` in `ErrorCode`.
- Bodiless routes use `z.object({}).strict()` for the body (Express yields `{}` for empty JSON bodies).
- Adding a model field: regenerate (`pnpm db:generate`), then review the derived picks/omits in `src/schemas/`.
- Changing a schema breaks both `apps/api` and `apps/web` at typecheck — that is intentional.
