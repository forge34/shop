# 02 — Shared Zod API contract

Status: resolved

## Outcome

`@shop/shared` exports request/response Zod schemas, DTO types, error codes (`VALIDATION_ERROR`, `UNAUTHENTICATED`, `INVALID_CREDENTIALS`, `NOT_FOUND`, `CONFLICT`, `OUT_OF_STOCK`, `INTERNAL_ERROR`), pagination meta, money helpers, and the legacy-express `Routes` registry. DTOs are derived from the prisma-zod-generator pure schemas via `.pick()`/`.omit()`/`.extend()` (revised after initial implementation; see ADR 0005). Prices are integer cents (ADR 0002, ADR 0005).
