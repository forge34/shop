# ADR 0005: Legacy-express service layer with generated DTO schemas

Status: accepted (2026-12-17, revised)

## Context

The shop initially used hand-written DTO schemas and ad-hoc validation middleware. The reference repo's `legacy-express` branch shows the preferred service-layer pattern: a typed route registry in shared, a `createHandler` seam on the server, and a registry-based client fetch wrapper. DTO field definitions should also track the Prisma schema automatically instead of being maintained by hand.

## Decision

Mirror the legacy-express service layer:

- **`@shop/shared`**: `route/routeConfig.ts` (`createRoute` with `PATCH` added to the method union) builds typed routes `{ method, path, requestBody, params, queries, responseData }` plus a generated `responseSchema`. `route/routes.ts` is a single `Routes` registry for every endpoint; paths carry the full `/api/...` prefix. `helpers.ts` exports `RequestBody/RequestParams/RequestQueries/ResponseData/ResponseSchema` type utilities.
- **DTOs are derived, not hand-written**: shared imports the prisma-zod-generator pure model schemas (`ProductSchema`, `CategorySchema`, `ProductImageSchema`, `CartItemSchema`, `AdminSchema`) from `@shop/db/schemas` and derives DTOs and request bodies with `.pick()`/`.omit()`/`.extend()` (e.g. `AdminSchema.pick({adminId, username})`, `ProductSchema.omit({updatedAt}).extend({inStock, categoryName, primaryImageUrl})`). Only joined/computed fields and the cart aggregate are composed by hand. Shared does not re-export `*` from `@shop/db/schemas` (name collisions); it depends on `@shop/db` for the generated schemas only.
- **Server**: `createHandler(route, handler, { successStatus })` parses body/params/query through the route schemas, runs the typed handler, validates the result through `responseSchema` + `responseData`, and replies legacy-style: HTTP status from `code`, wire body `{ message, data }` (the `code` itself is not sent, exactly as in legacy `createHandler`). Handlers are dependency-injected factories (not legacy controller classes) and may return only `{ data }` — defaults fill `code`/`message`.
- **Errors stay typed** (documented deviation from legacy's ad-hoc shapes): `{ error: { code, message, details? } }` with the closed `ErrorCode` enum, produced by the global handler; `ApiError` thrown from handlers maps to it, Zod parse failures become 400 `VALIDATION_ERROR`.
- **Client**: `apiFetch(route, { body, params, query })` in `fetch-wrapper.ts` generates the path from `route.path`, parses the body through `route.requestBody`, sends `credentials: 'include'`, validates `responseSchema`/`responseData`, returns `{ message, status, data }`, and throws the typed `ApiError` from `lib/error.ts` on failure. Bodiless routes use `z.object({}).strict()` instead of legacy's `z.undefined()` because Express yields `{}` for empty JSON bodies.

## Consequences

- A contract change fails typecheck/tests on both sides instead of failing silently at runtime; adding a model field flows into DTOs via the generator (review the derived picks when fields change).
- Runtime response parsing on both ends costs a little performance for guaranteed shape safety.
- The web bundle includes the generated Zod schemas module (runtime-safe: Prisma is a type-only import there).
- Success and error envelopes intentionally differ in shape; each is internally consistent and documented here.
