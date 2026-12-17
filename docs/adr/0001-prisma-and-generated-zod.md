# ADR 0001: Prisma 7 with generated Zod schemas

Status: accepted (2026-12-17)

## Context

The SRS defines six relational entities with constraints (price > 0, quantity within stock, non-null category). A database layer was needed for PostgreSQL with colocated validation schemas, matching the reference repo (`messaging-app`) patterns.

## Decision

Use Prisma 7.10.1 in `@shop/db`: ESM `prisma-client` generator, `@prisma/adapter-pg`, datasource URL supplied by `prisma.config.ts` from the root `.env`, and a client factory (no singleton). Enable `prisma-zod-generator` (2.9) with `pure`/`input`/`result` variants in a single file; generated code is gitignored and re-exported as `@shop/db/schemas`. Hand-written API DTOs live in `@shop/shared` on top of the generated model schemas.

## Consequences

- Model/query Zod schemas stay in sync with the Prisma schema automatically; schema changes require `db:migrate` + regenerate.
- Generated schema names can collide with hand-written DTO schemas — shared DTO schemas use the `DTOSchema` suffix where needed.
- `@shop/shared` depends on `@shop/db/schemas` only (pure Zod), keeping Prisma out of the browser bundle.
