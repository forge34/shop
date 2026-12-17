# 04 — Session cart API

Status: resolved

## Outcome

Server-side cart keyed by httpOnly `session_id` cookie: add (merge), update quantity, remove, server-side stock validation (409 `OUT_OF_STOCK`, cart unchanged on rejection), computed line/cart totals, per-session isolation. See ADR 0004; covered by `apps/api/test/cart.spec.ts`.
