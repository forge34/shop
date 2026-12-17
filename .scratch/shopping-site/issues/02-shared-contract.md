# 02 — Shared Zod API contract

Status: resolved

## Outcome

`@shop/shared` exports request/response Zod schemas, DTO types, error codes (`VALIDATION_ERROR`, `UNAUTHENTICATED`, `INVALID_CREDENTIALS`, `NOT_FOUND`, `CONFLICT`, `OUT_OF_STOCK`, `INTERNAL_ERROR`), pagination meta, `API_ROUTES`, and money helpers. Prices are integer cents (ADR 0002, ADR 0005).
