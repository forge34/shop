# 05 — Admin API and authentication

Status: resolved

## Outcome

JWT (jsonwebtoken HS256) in httpOnly `admin_token` cookie (8h), bcryptjs passwords, generic invalid-credentials errors, `/api/admin/me`, logout, product CRUD with transactional image replacement, category CRUD (duplicate name and non-empty delete → 409). See ADR 0003; covered by `apps/api/test/admin.spec.ts`.
