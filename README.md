# Shop — Shopping Website

A responsive shopping site built from `srs.pdf`: Visitors browse products by
category, search with autocomplete, view product details, and manage a
session cart; an Administrator maintains the catalog behind a login.
Checkout, payment, customer accounts, reviews, and recommendations are out
of scope for this version.

## Stack

- **Monorepo**: pnpm workspaces (`packages/db`, `packages/shared`, `apps/api`, `apps/web`)
- **Frontend**: React 19, Vite, TanStack Router (file routes) + TanStack Query, Tailwind CSS v4, shadcn/ui, next-themes (light/dark)
- **Backend**: Express 5 + TypeScript (ESM)
- **Validation**: Zod — one shared contract (`@shop/shared`) plus Prisma-generated model schemas (`prisma-zod-generator`)
- **Database**: PostgreSQL via Prisma 7 (`@prisma/adapter-pg`)
- **Auth**: admin JWT in an httpOnly cookie, bcryptjs password hashing
- **Tests**: Vitest everywhere — supertest against a real test database (API), Testing Library + MSW (web)

## Prerequisites

- Node 20+ (developed on Node 26) and pnpm
- Local PostgreSQL on port 5432 (defaults below use user `forge` / password `postgres`)

## Quick start

```bash
cp .example.env .env        # point DATABASE_URL at your Postgres; set JWT_SECRET
createdb -h localhost -U forge shop
createdb -h localhost -U forge shop_test
pnpm install
pnpm db:migrate             # apply/create migrations (prompts for a name)
pnpm db:seed                # demo catalog: 6 categories × 5 products + admin
pnpm dev                    # API http://localhost:4000 · web http://localhost:5173
```

Log in at `http://localhost:5173/admin/login` with `admin` / `admin123`
(or the `ADMIN_USERNAME` / `ADMIN_PASSWORD` from `.env`).

## Scripts

| Script | Description |
| --- | --- |
| `pnpm dev` | Run API and web together |
| `pnpm build` | Build db, shared, api, web |
| `pnpm test` | Run all Vitest suites |
| `pnpm typecheck` | Typecheck every package |
| `pnpm lint` | ESLint every package |
| `pnpm db:generate` | Regenerate Prisma client + Zod schemas |
| `pnpm db:migrate` | Create/apply a dev migration |
| `pnpm db:seed` | Reset and reseed the catalog + admin |
| `pnpm db:reset` | Reset the dev database |
| `pnpm db:studio` | Open Prisma Studio |

API tests run against `DATABASE_URL_TEST` (migrations applied automatically,
tables truncated between tests). Web tests mock the API with MSW using the
same shared Zod schemas as production code.

## Layout

```
packages/db       Prisma schema, migrations, seed, generated client/Zod schemas
packages/shared   Zod request/response contract, types, route constants, money helpers
apps/api          Express API (public catalog + cart, cookie-secured admin)
apps/web          React storefront + admin UI
.scratch/shopping-site/spec.md   Feature spec (user stories, decisions)
docs/adr          Architecture decision records
GLOSSARY.md       Domain vocabulary
```

## Notes

- Prices are **integer cents** in the API and database; the admin form takes
  dollars and converts.
- The cart lives in PostgreSQL, keyed by an httpOnly `session_id` cookie, so
  it survives reloads within the visitor's browser session. Stock is
  validated server-side; there is no checkout, so stock is never decremented.
- Product images are URL-based; the seed catalog uses locally bundled SVGs
  under `apps/web/public/images/products/`, so the demo works offline.
- Theme colors are CSS variables in `apps/web/src/index.css` — edit them to
  retheme the shop.
