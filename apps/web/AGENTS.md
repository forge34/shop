# @shop/web

React 19 + Vite storefront and admin UI. TanStack Router **file routes** in `src/routes/` (`routeTree.gen.ts` is generated — do not edit), TanStack Query for server state, Tailwind v4 + shadcn/ui (`new-york`, neutral), `next-themes` light/dark.

## Commands

| Command | Action |
| --- | --- |
| `pnpm dev` | Vite dev server (:5173) |
| `pnpm build` | `tsc -b && vite build` |
| `pnpm test` | Vitest + jsdom + Testing Library + MSW (routes rendered with memory history) |
| `pnpm typecheck` / `pnpm lint` | Checks |

## Rules

- API calls go through the registry-based `apiFetch(route, { body, params, query })` (`src/lib/fetch-wrapper.ts`, legacy-express style): `VITE_API_URL` base, `credentials: 'include'`, request body parsed through `route.requestBody`, responses validated through `route.responseSchema`/`responseData`; failures throw the typed `ApiError` (`src/lib/error.ts`).
- Reads live in `src/lib/queries.ts` (`queryOptions`), writes in `src/lib/mutations.ts` (invalidate cart/admin/products keys; toasts via sonner).
- Forms use TanStack Form with shared Zod schemas (`src/components/product-form.tsx`, login). Admin product price input is dollars; convert with `dollarsToCents`.
- Theme tokens are CSS variables in `src/index.css` (emerald accent). All images need `alt` text; controls must be keyboard reachable with visible focus.
- Route map: `/` home, `/category/$categoryId`, `/search?q=`, `/product/$productId`, `/cart`, `/admin/login`, `/admin` dashboard, `/admin/products/new`, `/admin/products/$productId/edit`. The admin layout guard redirects to `/admin/login` when `/api/admin/me` fails.
- Seed product images live in `public/images/products/*.svg` (URL-based; no upload endpoint).
