# @shop/api

Express 5 API (ESM, `nodenext` — relative imports end in `.js`). Port 4000. App factory `createApp({ prisma, jwtSecret, nodeEnv, clientUrl })` in `src/app.ts` is the test seam.

## Commands

| Command | Action |
| --- | --- |
| `pnpm dev` | `tsx watch src/server.ts` |
| `pnpm build` / `pnpm typecheck` / `pnpm lint` | Build/checks |
| `pnpm test` | Vitest + supertest against `shop_test` (global setup runs `prisma migrate deploy`; serial; tables truncated per test) |

## Structure

- `src/routes/` — `products` (list/suggestions/detail), `categories`, `cart`, `admin` (login/logout/me + product/category CRUD)
- `src/lib/` — `errors` (`ApiError`), `validate` (Zod body/query/params middleware), `auth` (JWT cookie + session cookie helpers), `cart`, `serialize`
- Validation happens with `@shop/shared` schemas on every endpoint; invalid input → 400 `VALIDATION_ERROR` with flattened issues in `details`.

## Rules

- Admin auth: JWT (`jsonwebtoken`, HS256, `JWT_SECRET`) in httpOnly `admin_token` cookie, 8h. bcryptjs at 10 rounds. Never return `passwordHash`.
- Cart: DB-backed, keyed by httpOnly `session_id` cookie (UUID, 30d). Server validates quantity (1..stock) and computes totals in integer cents.
- Errors: `{ error: { code, message, details? } }` via the global handler in `app.ts`. Deleting a non-empty category → 409 `CONFLICT`.
