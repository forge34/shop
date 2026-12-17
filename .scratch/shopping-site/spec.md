# Spec: Shopping Website

Status: ready-for-agent

## Problem Statement

Visitors to an online shop struggle to find products without clear categories, search, and product information, and they cannot trust cart contents, quantities, or totals while they shop. Products are hard to discover, product details (images, price, description, availability) are not presented clearly, and cart state drifts whenever items are added, changed, or removed. At the same time, the shop owner cannot maintain the product catalog and categories without developer involvement.

This project addresses those problems with a simple, easy-to-use web-based shopping interface centered on browsing, searching, and cart management, and a basic administration area for maintaining the catalog.

## Solution

A responsive, accessible shopping website with two surfaces backed by one Express API and a PostgreSQL database:

- **Storefront** for Visitors: Home (featured and latest products), Category/Product List (category name, product count, price filter, sorting, pagination), Search Results (name matching, autocomplete suggestions, clear "no results found" state), Product Details (image gallery, price, description, availability, quantity selector, related products), and Cart (line items with image, name, unit price, quantity, line total, cart total, quantity updates, removal, empty state).
- **Admin** for the Administrator: log in, then add/edit/delete products (with multiple images and stock) and add/edit/delete categories.
- **Shared contract**: one Zod-based contract shared by the API and the web client so requests and responses are validated and typed end to end.

Visitors browse and manage a server-side cart tied to their browser session, with stock and quantity validated on the server. No customer accounts, checkout, payment, shipping, reviews, or recommendations are included in this version.

## User Stories

### Catalog browsing

1. As a Visitor, I want to see featured and latest products on the home page, so that I can immediately find interesting products without searching.
2. As a Visitor, I want products displayed in a responsive grid showing an image, name, and price, so that I can compare products at a glance.
3. As a Visitor, I want product lists broken into pages with next/previous controls, so that large catalogs stay fast and readable.
4. As a Visitor, I want to sort products by price (low-to-high, high-to-low) and by name (A–Z, Z–A), so that I can order results to match my intent.
5. As a Visitor, I want to see which products are in stock or out of stock, so that I do not try to buy unavailable items.
6. As a Visitor, I want out-of-stock products to have their "Add to cart" action disabled, so that I cannot add unavailable products from a list.
7. As a Visitor, I want a consistent header and footer on every page (logo, search box, category menu, cart icon, theme toggle), so that I can navigate without learning a new layout.
8. As a Visitor, I want clear loading and error states when catalog data fails to load, so that I know whether to wait or retry.
9. As a Visitor, I want an empty product list to show a helpful message rather than a blank page, so that I understand why nothing is displayed.

### Categories

10. As a Visitor, I want to see all categories in a visible navigation menu, so that I can explore the catalog by category.
11. As a Visitor, I want selecting a category to show that category's name, its product count, and all of its products, so that I know where I am and what is available.
12. As a Visitor, I want to filter products within a category by a minimum and maximum price, so that I can narrow results to my budget.
13. As a Visitor, I want to clear my price filter, so that I can return to the full category list.
14. As a Visitor, I want category navigation in a mobile-friendly menu, so that I can browse categories on a phone.
15. As a Visitor, I want an empty category to show a clear message, so that I know it simply has no products yet.

### Search

16. As a Visitor, I want a search box available on every page, so that I can search from wherever I am.
17. As a Visitor, I want autocomplete suggestions as I type, so that I can find matching product names faster.
18. As a Visitor, I want to submit a search by pressing Enter or choosing a suggestion, so that I can see matching products.
19. As a Visitor, I want search results to match product names case-insensitively, so that casing does not affect discovery.
20. As a Visitor, I want a clear "no results found" message when nothing matches, so that I know the search worked but found nothing.
21. As a Visitor, I want the current search term reflected in the page URL, so that I can share or refresh the search.
22. As a Visitor, I want search results to support sorting and pagination, so that large result sets remain usable.

### Product details

23. As a Visitor, I want a product details page showing the product name, price, and description, so that I can make an informed decision.
24. As a Visitor, I want to view one or more product images, switch between them, and enlarge the selected image, so that I can inspect the product.
25. As a Visitor, I want to see whether the product is in stock or out of stock, so that I know if it can be purchased.
26. As a Visitor, I want a quantity selector that defaults to 1 and cannot go below 1 or above available stock, so that I select a valid quantity.
27. As a Visitor, I want an "Add to Cart" button that adds the selected quantity and confirms the action, so that I know the item was added.
28. As a Visitor, I want related products from the same category shown on the details page, so that I can explore similar items.
29. As a Visitor, I want image alt text and keyboard-accessible controls, so that the page works with assistive technology.
30. As a Visitor, I want a "not found" state for unknown product URLs, so that broken links are handled gracefully.

### Cart

31. As a Visitor, I want to add a product to the cart from a product list with one click (quantity 1), so that shopping is fast.
32. As a Visitor, I want to add a product from its details page with a chosen quantity, so that I can buy multiple units at once.
33. As a Visitor, I want adding a product already in my cart to merge quantities instead of creating a duplicate line, so that my cart stays tidy.
34. As a Visitor, I want adding more than available stock to be rejected with a clear message, so that my cart reflects what can actually be bought.
35. As a Visitor, I want the cart to show each item's image, name, unit price, quantity, and line total, so that I can review my order.
36. As a Visitor, I want to increase or decrease an item's quantity, so that I can adjust my purchase.
37. As a Visitor, I want quantities below 1 or above available stock to be prevented, so that invalid quantities never enter my cart.
38. As a Visitor, I want a server rejection of a quantity change to keep the previous valid value visible with an error message, so that what I see matches the saved cart.
39. As a Visitor, I want to remove an item from my cart, so that I can drop products I no longer want.
40. As a Visitor, I want line totals and the cart total to recalculate automatically after any change, so that totals are always correct.
41. As a Visitor, I want a cart item count indicator in the page header that updates immediately, so that I can see my cart size from any page.
42. As a Visitor, I want my cart preserved across page reloads and navigation within my browser session, so that I do not lose my selections.
43. As a Visitor, I want an empty-cart message with a link back to products, so that I know how to continue shopping.
44. As a Visitor, I want the cart page to be reachable from the header cart icon on every page, so that I can review my cart at any time.

### Admin authentication

45. As an Administrator, I want to log in with a username and password, so that only I can maintain the catalog.
46. As an Administrator, I want invalid credentials to show an error without revealing whether the username or password was wrong, so that account details stay protected.
47. As an Administrator, I want my login to persist across page reloads until it expires or I log out, so that I do not re-authenticate on every action.
48. As an Administrator, I want to log out, so that my access ends on shared devices.
49. As an Administrator, I want admin pages and admin API endpoints to reject unauthenticated access, so that catalog changes cannot be made without logging in.
50. As an Administrator, I want passwords never returned by the API, so that credentials cannot leak.

### Admin products

51. As an Administrator, I want to list all products with name, category, price, stock, and featured status, so that I can find items to manage.
52. As an Administrator, I want to create a product with name, description, price, stock quantity, category, featured flag, and one or more image URLs, so that new catalog items appear in the storefront.
53. As an Administrator, I want the first image in a product's image list to be its primary image, so that listings show the intended image.
54. As an Administrator, I want to add, remove, and reorder a product's images while editing, so that I can correct its presentation.
55. As an Administrator, I want to edit an existing product with its current values prefilled, so that I can make corrections quickly.
56. As an Administrator, I want validation errors on the product form (such as missing name, non-positive price, negative stock, or missing category), so that invalid products are never saved.
57. As an Administrator, I want to delete a product after a confirmation step, so that I do not remove items accidentally.
58. As an Administrator, I want a deleted product removed from the catalog and from visitors' carts, so that shoppers never see deleted items.
59. As an Administrator, I want a freshly created or edited product to be visible in the storefront immediately, so that the catalog stays in sync.

### Admin categories

60. As an Administrator, I want to see all categories with their product counts, so that I know which categories exist and how full they are.
61. As an Administrator, I want to create a category with a name and description, so that products can be grouped.
62. As an Administrator, I want to edit a category's name and description, so that I can keep labels accurate.
63. As an Administrator, I want to delete an empty category after confirmation, so that unused categories can be removed.
64. As an Administrator, I want deleting a category that still has products to be refused with a clear message, so that products are never orphaned.
65. As an Administrator, I want duplicate category names to be rejected, so that categories stay unambiguous.

### Experience, accessibility, and quality

66. As a Visitor, I want the layout to adapt to desktop, tablet, and mobile screens, so that the shop is usable on any device.
67. As a Visitor, I want a light/dark theme toggle that remembers my choice, so that I can read the site comfortably.
68. As a Visitor, I want all images to have meaningful alt text and sufficient color contrast, so that the site is accessible.
69. As a Visitor, I want keyboard navigation and visible focus for menus, gallery, quantity controls, and dialogs, so that I can shop without a mouse.
70. As a Visitor, I want toast confirmations for add-to-cart and admin save/delete actions, so that I receive feedback on every action.
71. As a Developer, I want a seeded demo catalog and documented scripts, so that I can run, demonstrate, and test the shop quickly.

## Implementation Decisions

### Workspace and tooling

- A pnpm workspace monorepo modeled on the `messaging-app` reference: two packages (`@shop/db`, `@shop/shared`) and two apps (API and web).
- TypeScript strict ESM throughout; flat ESLint configs per package/app; Prettier; root scripts for dev, build, test, typecheck, lint, database migrate/generate/seed/reset, and formatting.
- The API runs on port 4000; the web app runs on port 5173 and targets the API via a `VITE_API_URL` environment variable with credentialed requests enabled. CORS allows the web origin with credentials in development.
- Conventional commits in git. Environment files: `.env` is gitignored; `.example.env` is committed.
- Local PostgreSQL on port 5432 with user `forge` (password `postgres`); two databases are created: `shop` for development and `shop_test` for tests. No Docker Compose file.

### Persistence and Prisma

- Prisma 7.10.1 with the ESM `prisma-client` generator, a Prisma config file that loads the root environment and supplies the datasource URL (the schema itself has no URL), and the `@prisma/adapter-pg` adapter. The `@shop/db` package exports a Prisma client factory rather than a singleton, plus generated model Zod schemas via a `./schemas` subpath.
- Zod model generation uses `prisma-zod-generator` v2.9 in reference configuration: single-file full output, non-strict mode, coerced date-times, and `pure`, `input`, and `result` variants enabled. Generated code is never edited or committed.
- Models use camelCase fields mapped to snake_case columns and tables: `Category` (`category`), `Product` (`product`), `ProductImage` (`product_image`), `Admin` (`admin`), `Cart` (`cart`), and `CartItem` (`cart_item`).
- Identifiers are auto-increment integers: `categoryId`, `productId`, `imageId`, `adminId`, `cartId`, `cartItemId`.
- `Category`: `name` required and unique, `description` text.
- `Product`: `name` required, `description` text, `price` integer representing minor currency units (cents) and required to be greater than zero, `stockQuantity` non-negative integer, `isFeatured` boolean defaulting to false, `createdAt` defaulting to now, `updatedAt` auto-updating, and a required `categoryId` foreign key.
- `ProductImage`: `imageUrl` string, `isPrimary` boolean, `productId` foreign key; rows are cascade-deleted with their product.
- `Admin`: unique `username` and `passwordHash`; no relations to other tables.
- `Cart`: unique `sessionId` string and `createdAt`.
- `CartItem`: `cartId` and `productId` foreign keys, `quantity` integer, and a unique constraint on (`cartId`, `productId`) so re-adding merges quantities. Cart items cascade-delete with their cart or product.
- Category deletion is restricted at the database and API levels while products reference it.
- Database constraints mirror the domain rules: `price > 0`, `stockQuantity >= 0`, `quantity >= 1`, and non-null `categoryId`.

### Shared contract

- `@shop/shared` follows the legacy-express service-layer pattern: a typed `Routes` registry built with `createRoute()` (method, path, requestBody, params, queries, responseData) plus inferred types. DTOs and request bodies are derived from the prisma-zod-generator pure model schemas (`@shop/db/schemas`) via `.pick()`/`.omit()`/`.extend()` — never hand-written field-by-field; shared depends on `@shop/db` for schemas only (no database client in the browser) and does not re-export the generated module wholesale.
- Success responses use the legacy wire shape `{ message, data }` with the HTTP status carrying the code (validated server-side through each route's response schema); failures use `{ error: { code, message, details? } }`. Validation failures return HTTP 400 with flattened Zod issues in `details`. The API validates requests inside a `createHandler(route, handler)` seam, and the web client calls endpoints through a registry-based `apiFetch(route, { body, params, query })`.
- Error codes are a closed set shared by both sides: `VALIDATION_ERROR`, `UNAUTHENTICATED`, `INVALID_CREDENTIALS`, `NOT_FOUND`, `CONFLICT`, `OUT_OF_STOCK`, `INTERNAL_ERROR`.
- Paginated responses carry `meta` with `page`, `pageSize`, `total`, and `totalPages`.
- Request schemas enforce the domain rules (positive integer price, quantity within stock where applicable, 1–6 non-empty image URLs for product create/update, etc.). Money is represented as integer cents in all API payloads and converted to/from dollars only at the admin form boundary.

### API surface

Public endpoints:

- `GET /api/categories` — categories ordered by name, each with `productCount`.
- `GET /api/products` — filters `q`, `categoryId`, `minPrice`, `maxPrice`, `featured`; sorts `newest` (default), `price_asc`, `price_desc`, `name_asc`, `name_desc`; pagination `page` (default 1) and `pageSize` (default 12, max 48). Product summaries include primary image, price, stock status, category, and featured flag.
- `GET /api/products/suggestions` — trimmed query, max 8 matching product names.
- `GET /api/products/:productId` — product with ordered images (primary first) and up to 4 related products from the same category (excluding itself).
- `GET /api/cart` — current session cart with resolved items and computed totals; an unknown or missing session returns an empty cart.
- `POST /api/cart/items` — adds `{ productId, quantity }`; rejects unknown products (404) and quantities that would exceed stock (409 `OUT_OF_STOCK`); merges with an existing line.
- `PATCH /api/cart/items/:cartItemId` — sets `{ quantity }`; enforces integer 1 through available stock, keeping the previous value on failure.
- `DELETE /api/cart/items/:cartItemId` — removes an item from the current session's cart.

Admin endpoints (all except login require authentication):

- `POST /api/admin/login` — validates credentials, sets the auth cookie; wrong username or password both yield 401 `INVALID_CREDENTIALS`.
- `POST /api/admin/logout` — clears the auth cookie.
- `GET /api/admin/me` — returns the authenticated admin's id and username (never the hash).
- `GET /api/admin/products` — admin listing with pagination.
- `POST /api/admin/products`, `PATCH /api/admin/products/:productId`, `DELETE /api/admin/products/:productId` — create, update (including transactionally replacing images with the first marked primary), and delete products. Validation requires an existing category.
- `GET /api/admin/categories`, `POST /api/admin/categories`, `PATCH /api/admin/categories/:categoryId`, `DELETE /api/admin/categories/:categoryId` — category management; duplicate names yield 409 `CONFLICT`, and deleting a non-empty category yields 409 `CONFLICT`.

### Authentication

- JWT (HS256) signed with `jsonwebtoken` using a required `JWT_SECRET`; payload carries the admin id as subject and username; expiry and cookie max-age are 8 hours.
- Auth token is stored in an httpOnly cookie named `admin_token`, path `/`, `sameSite=lax` in development and `none` with `secure` in production. No refresh tokens and no token access from browser JavaScript.
- Passwords hashed with `bcryptjs` at 10 salt rounds. One admin is upserted during seeding from `ADMIN_USERNAME` and `ADMIN_PASSWORD` (development defaults `admin` / `admin123` documented in `.example.env`).
- Auth middleware verifies the cookie on every admin endpoint and returns 401 `UNAUTHENTICATED` on failure. The web app guards admin routes by checking the current-admin endpoint through the query client and redirecting to the login page.

### Cart behavior

- Cart identity is an httpOnly `session_id` cookie containing a UUID, valid 30 days, set on the first cart mutation. `GET /api/cart` without a cookie returns an empty cart without setting one.
- Cart state lives in PostgreSQL; totals are computed server-side in integer cents on every read and mutation.
- Quantity must be an integer from 1 through the product's current stock. Adding to an existing line sums quantities and rejects the whole request if the result exceeds stock. Stock is not decremented because there is no checkout.
- Cart responses include line items (product id, name, primary image, unit price, quantity, line total, available stock) and aggregate item count and total.

### Web application

- React 19, Vite, Tailwind CSS v4, shadcn/ui in `new-york` style with neutral base and an emerald accent, Lucide icons, Sonner toasts, and a `cn` class-merge helper.
- File-based TanStack Router routes: home, category (`/category/$categoryId`), search (`/search` reading `?q=`), product details (`/product/$productId`), cart, admin login, admin dashboard, admin product create, and admin product edit. A client-side not-found route handles unknown URLs.
- TanStack Query owns server state, with query options under a queries folder and mutation hooks under a mutations folder. Cart mutations invalidate the cart query so the header badge and cart page update without reload.
- Forms use `@tanstack/react-form` with the shared Zod schemas; the admin product form converts dollar input to integer cents and edits an ordered image URL list.
- Header contains the logo, a search combobox (debounced 250 ms, keyboard accessible, shows up to 8 suggestions, Enter navigates to search results), category navigation on desktop with a mobile sheet menu, the cart icon with item-count badge, and a theme toggle. Footer is consistent on all pages.
- Product cards include the primary image, name, price, stock state, and a quick "Add to cart" button (quantity 1, disabled when out of stock). The details page has a gallery with thumbnail switching and an enlarged view, stock state, quantity stepper bounded by stock, add-to-cart, and related products.
- The category page shows category name, product count, price-range filter with clear action, sort select, and pagination. Product and search lists share the same listing components.
- Theme uses `next-themes` with system default and persisted preference; all color tokens are defined as CSS variables so the theme can be edited later. Dark mode styles cover every screen.
- Empty, loading, and error states exist for catalog, search, category, product detail, cart, and admin lists.

### Seed data and assets

- An idempotent seed script resets catalog and cart tables, then inserts 6 categories (Electronics, Clothing, Home & Kitchen, Books, Sports & Outdoors, Beauty) with 5 products each (30 total), 4 featured products, 2–3 out-of-stock products, prices spanning roughly $5–$400, descriptions, and 2–3 images per product.
- Product images are locally bundled SVG placeholders under the web app's public images directory, referenced by root-relative paths, so the demo needs no external network access.
- The seed upserts the admin account from environment variables.

### Testing decisions

- A good test exercises external behavior through the highest available seam, asserts user-observable outcomes, and avoids mocking internal modules or asserting implementation details.
- Two seams cover the system:
  1. **API over HTTP with real PostgreSQL**: the API exposes an app factory with injected dependencies; tests drive it with supertest and cookie-preserving agents against `shop_test`. A global setup runs Prisma migrations against the test database; tests run serially and truncate tables between cases. Every response body is parsed through the shared response Zod schemas in assertions to catch contract drift.
  2. **Web routes with Testing Library and MSW**: the full TanStack Router tree is rendered with memory history and a fresh query client; MSW intercepts `/api/*` using fixtures typed and validated by the shared schemas. Tests cover catalog browsing/sorting/pagination, category filtering, search suggestions/results/no-results, product details and add-to-cart, header cart badge, cart quantity/remove/totals/empty state, and admin login guard and CRUD flows.
- Backend scope at the HTTP seam: categories with counts, product list filtering/sorting/pagination, suggestions, product detail with images and related products, cart add/merge/update/remove/validation/totals/persistence via cookie, admin login/logout/me, auth rejection, product CRUD and image replacement, category CRUD with conflict and non-empty delete rules.
- Frontend scope at the route seam: user-visible flows listed above, plus validation error display on admin forms and disabled states for out-of-stock products.
- Pure helpers (cent formatting, line-total arithmetic, price-range parsing) receive small unit tests only where the seams do not reach them cheaply.
- Prior art: the reference repo has supertest-based API specs and Vitest configs, but no DOM testing setup; the web test stack (jsdom, Testing Library, MSW v2) is new for this project.

## Out of Scope

- Online payment, checkout, orders, shipping, and delivery tracking.
- Customer accounts, login for Visitors, and sharing carts across devices.
- Product reviews, ratings, and recommendation engines.
- Native mobile applications.
- Product image upload/storage; images are managed as URLs.
- Stock decrement or reservations (no checkout exists, so inventory stays static).
- Docker Compose and containerized deployment.
- Playwright or other browser E2E suites.
- Email notifications, analytics, multi-currency, and multi-language support.
- Additional admin roles or permissions beyond the single Administrator account.

## Further Notes

- Repository process docs (`docs/agents/issue-tracker.md`, `docs/agents/domain.md`) define local markdown issues and specs under `.scratch/<feature>/`, a single-context glossary at the repo root, and ADRs under `docs/adr/`. Key decisions from this spec (Prisma 7 with generated Zod, integer-cent pricing, JWT cookie auth, session cart, shared contract) should be captured as ADRs when implementation begins; a glossary should be created when domain terms are recorded.
- The local database URL pattern is `postgresql://forge:postgres@localhost:5432/shop` with `shop_test` for tests; `DATABASE_URL`, `DATABASE_URL_TEST`, `JWT_SECRET`, `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `VITE_API_URL`, and `PORT` are documented in `.example.env`.
- The API must run schema validation for requests on every endpoint and should validate its own responses during development and tests.
- Money values in API payloads are always integer cents; only admin form inputs and display formatting use dollars.
- The existing `srs.pdf` remains the requirements source; this spec and the resulting implementation issues break it into an actionable plan.
