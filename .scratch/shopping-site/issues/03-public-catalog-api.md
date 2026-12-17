# 03 — Public catalog API

Status: resolved

## Outcome

`GET /api/categories` (with product counts), `GET /api/products` (search, category, price range, featured filters; newest/price/name sorts; pagination), `GET /api/products/suggestions` (max 8), `GET /api/products/:id` (images + related products). Covered by `apps/api/test/products.spec.ts` at the HTTP seam with real Postgres.
