# ADR 0005: One Zod contract shared by API and web

Status: accepted (2026-12-17)

## Context

The SRS requires validated inputs (price > 0, quantities within bounds, required category, image URLs) and a consistent HTTP interface. The web client must never drift from the API shape.

## Decision

`@shop/shared` exports hand-written request/response Zod schemas, inferred DTO types, error codes, pagination meta, and route constants. The API validates every request with these schemas (400 `VALIDATION_ERROR` with details) and tests parse every response through them. The web client's `apiFetch` parses responses through the same schemas and throws a typed `ApiClientError`. `@shop/shared` also re-exports the Prisma-generated model schemas from `@shop/db/schemas` (reference-repo style), but never the Prisma client. Envelopes: success `{ data }`, failure `{ error: { code, message, details? } }`.

## Consequences

- A contract change fails typecheck/tests on both sides instead of failing silently at runtime.
- DTO schema names use a `DTOSchema` suffix where a generated Prisma schema would collide.
- Runtime response parsing on the client costs a little performance for guaranteed shape safety.
