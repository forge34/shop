# ADR 0002: Prices are integer cents

Status: accepted (2026-12-17)

## Context

The SRS uses `DECIMAL(10,2)` for price. The developer requested a plain integer price field instead.

## Decision

`Product.price` is an `Int` storing minor currency units (cents), constrained `> 0` by Zod validation and tests (e.g. `1999` = $19.99). All API payloads, cart line totals, and cart totals use integer cents. Dollars appear only at the edges: the admin form converts with `dollarsToCents`, and display uses `Intl.NumberFormat` via `formatPrice` in `@shop/shared`.

## Consequences

- No floating-point money anywhere; totals are exact integer arithmetic.
- `DECIMAL(10,2)` from the SRS ER diagram is intentionally not used; `.99` pricing still works because cents keep two decimal places of precision.
- Multi-currency support (out of scope) would need a currency field later.
