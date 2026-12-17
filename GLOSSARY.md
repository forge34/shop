# Glossary

Shared domain vocabulary for the Shopping Website. Use these terms in code,
tests, issues, and docs; avoid the listed synonyms.

| Term | Meaning | Avoid |
| --- | --- | --- |
| **Visitor** | Anonymous storefront user. Browses, searches, and keeps a session cart. No account. | customer account, guest user (ok in prose), shopper |
| **Administrator** | The single privileged user ("Admin") who maintains the catalog behind a login. | superuser, merchant, seller |
| **Category** | A named grouping of products (e.g. Electronics). Every product belongs to exactly one category. | department, tag, collection |
| **Product** | A catalog item with name, description, price, stock, category, and images. | item, SKU (in UI copy), listing |
| **ProductImage** | An image URL belonging to a product. Exactly one may be **primary** (shown in lists). | photo record, media asset |
| **Primary image** | The first image of a product, used in grids/lists and the cart. | thumbnail (thumbnail = smaller rendering) |
| **Price** | Integer amount in **minor currency units (cents)** in the database and API. Displayed as dollars. | cost in dollars (in API payloads), float price |
| **Stock** | `stockQuantity`: units available. Zero means **out of stock**. Never decremented (no checkout). | inventory for the cart quantity, availability as a stored field (derived) |
| **In stock** | Derived state: `stockQuantity > 0`. | available flag |
| **Featured** | `isFeatured`: products highlighted in the home page "Featured" section. | promoted, spotlight |
| **Cart** | A visitor's server-side selection, keyed by session id. Holds zero or more cart items. | basket, order (no orders exist) |
| **CartItem** | One line in a cart: a product plus a quantity (1 through available stock). Re-adding a product merges into the same line. | cart line (ok in prose), order line |
| **Session** | A visitor's browser identity for cart purposes: the `session_id` httpOnly cookie (UUID, 30 days), mapped to one `Cart` row. | login session (admin auth is separate) |
| **Admin session** | The authenticated Administrator's JWT cookie (`admin_token`, 8 hours). Distinct from the cart session. | cart session |
| **Line total** | `unitPrice * quantity` for one cart item, in cents. | subtotal |
| **Cart total** | Sum of all line totals, in cents. | grand total |
| **Suggestion** | A search autocomplete entry (product name + primary image), max 8. | autocomplete result (same thing in prose) |
| **Related products** | Up to 4 other products from the same category shown on a product page. | recommendations (out of scope as an engine) |
