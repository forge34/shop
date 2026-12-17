# ADR 0003: Admin authentication via JWT httpOnly cookie

Status: accepted (2026-12-17)

## Context

The SRS defines an `Admin` entity (username, password hash) but no login flow. A single Administrator must be able to maintain the catalog; Visitors have no accounts.

## Decision

`POST /api/admin/login` verifies bcryptjs (10 rounds) credentials and sets an HS256 JWT (`jsonwebtoken`, `JWT_SECRET`, 8h expiry, payload `{ sub: adminId, username }`) in an httpOnly `admin_token` cookie (`lax` in dev, `none`+`secure` in production). Admin endpoints are guarded by middleware returning 401 `UNAUTHENTICATED`; wrong username and wrong password both return the same generic 401 `INVALID_CREDENTIALS`. No refresh tokens. One admin is seeded from `ADMIN_USERNAME`/`ADMIN_PASSWORD`.

## Consequences

- Tokens are invisible to browser JS (no XSS exfiltration path); the web app detects auth state via `GET /api/admin/me`.
- Logout clears the cookie; previously issued tokens remain valid until expiry (acceptable for a single-admin tool).
- `JWT_SECRET` is required configuration with no production fallback.
