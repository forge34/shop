# ADR 0004: Server-side cart keyed by session cookie

Status: accepted (2026-12-17)

## Context

The SRS requires a per-visitor-session cart (`Cart.sessionId`, `CartItem`) with server-enforced quantity/stock rules and recalculated totals, preserved during the session. Visitors have no accounts.

## Decision

Carts live in PostgreSQL. On the first cart mutation the API sets an httpOnly `session_id` cookie (UUID, 30 days) and creates a `Cart` row; `CartItem` is unique on `(cartId, productId)` so re-adding merges quantities. Every cart read/mutation validates quantity against current stock server-side (409 `OUT_OF_STOCK`, cart unchanged on rejection) and computes line/cart totals in integer cents. `GET /api/cart` without a cookie returns an empty cart and sets no cookie. Stock is never decremented — there is no checkout in this version.

## Consequences

- Cart state survives reloads and is consistent across tabs in the same browser; different browsers/sessions never share a cart.
- Deleting a product cascades its cart items out of all carts.
- Moving to accounts later would mean re-keying `Cart` from session to user.
