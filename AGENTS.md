## Agent skills

### Issue tracker

Issues and specs live as local markdown files under `.scratch/<feature>/`. See `docs/agents/issue-tracker.md`.

### Domain docs

Single-context layout: root `GLOSSARY.md` and `docs/adr/`. See `docs/agents/domain.md`.

## Project overview

Shopping Website (see `srs.pdf` and `.scratch/shopping-site/spec.md`): a storefront for Visitors to browse, search, and manage a session cart, plus an Admin area for maintaining products and categories. No checkout, payment, customer accounts, reviews, or recommendations in this version.

Monorepo (pnpm workspaces), modeled on the `messaging-app` reference repo:

| Path | Package | Stack |
| --- | --- | --- |
| `packages/db` | `@shop/db` | Prisma 7.10.1, `prisma-zod-generator`, PostgreSQL |
| `packages/shared` | `@shop/shared` | Zod API contract + types, re-exports `@shop/db/schemas` |
| `apps/api` | `@shop/api` | Express 5 + TypeScript (ESM, `nodenext`), port 4000 |
| `apps/web` | `@shop/web` | React 19, Vite, TanStack Router file routes, TanStack Query, Tailwind v4 + shadcn/ui, port 5173 |

## Setup

Requires Node 20+ (developed on Node 26), pnpm, and a local PostgreSQL (default: `localhost:5432`, user `forge`, password `postgres`).

```bash
cp .example.env .env   # adjust if needed; JWT_SECRET is required
pnpm install
pnpm db:migrate        # creates migrations against DATABASE_URL (database `shop` must exist)
pnpm db:seed           # 6 categories x 5 products, local SVG images, seeded admin
pnpm dev               # API on :4000, web on :5173
```

Create databases once:

```bash
createdb -h localhost -U forge shop
createdb -h localhost -U forge shop_test
```

## Commands

| Command | Action |
| --- | --- |
| `pnpm dev` | Run API + web in parallel |
| `pnpm build` | Generate Prisma clients, build db/shared/api/web |
| `pnpm test` | Vitest: API (supertest + real `shop_test` Postgres) and web (jsdom + Testing Library + MSW) |
| `pnpm typecheck` | `tsc` in every package |
| `pnpm lint` | ESLint flat configs in every package |
| `pnpm db:generate` | Regenerate Prisma client + Zod schemas (never edit `src/generated/`) |
| `pnpm db:migrate` | `prisma migrate dev` (prompts for a migration name) |
| `pnpm db:seed` | Idempotent catalog + admin seed |
| `pnpm db:reset` | `prisma migrate reset --force` |

## Environment variables

See `.example.env`. Key ones: `DATABASE_URL`, `DATABASE_URL_TEST`, `JWT_SECRET` (required, session signing), `ADMIN_USERNAME` / `ADMIN_PASSWORD` (seeded admin, defaults `admin` / `admin123`), `PORT` (API, default 4000), `CLIENT_URL` (CORS origin), `VITE_API_URL` (web → API base URL).

## Conventions

- **Money is integer cents** everywhere in the API (`price`, totals). Dollar conversion happens only in admin forms and display formatting (`formatPrice` in `@shop/shared`).
- **Validation with Zod**: shared request/response schemas in `@shop/shared`; the API validates every request and tests assert every response against the shared schemas.
- **Auth**: admin JWT (`jsonwebtoken`, HS256) in an httpOnly `admin_token` cookie (8h); passwords bcryptjs, 10 rounds; never return `passwordHash`.
- **Cart**: server-side in PostgreSQL keyed by an httpOnly `session_id` cookie (UUID, 30d). Quantities validated against stock on the server; totals computed server-side.
- **Prisma**: schema in `packages/db/prisma/schema.prisma` only; camelCase fields mapped to snake_case tables/columns via `@@map`/`@map`; generated code is gitignored.
- **Web**: file routes in `src/routes/`, queries in `src/lib/queries.ts`, mutations in `src/lib/mutations.ts`; forms with TanStack Form + shared Zod; theme tokens are CSS variables in `src/index.css` (emerald accent, zinc neutrals, dark via `next-themes`).
- **Commits**: conventional commits (`feat:`, `fix:`, `docs:`, `refactor:`, `chore:`).
- Per-package guides: `packages/db/AGENTS.md`, `packages/shared/AGENTS.md`, `apps/api/AGENTS.md`, `apps/web/AGENTS.md`.
