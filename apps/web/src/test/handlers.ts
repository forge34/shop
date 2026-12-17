import { http, HttpResponse } from 'msw';
import type { ProductSummaryDTO } from '@shop/shared';

const BASE = 'http://localhost:4000/api';

interface FakeProduct extends ProductSummaryDTO {
  images: { imageId: number; imageUrl: string; isPrimary: boolean }[];
}

const makeProduct = (
  productId: number,
  name: string,
  price: number,
  stockQuantity: number,
  categoryId: number,
  categoryName: string,
  isFeatured = false,
): FakeProduct => ({
  productId,
  name,
  description: `${name} description`,
  price,
  stockQuantity,
  inStock: stockQuantity > 0,
  isFeatured,
  categoryId,
  categoryName,
  primaryImageUrl: `/images/products/${productId}.svg`,
  createdAt: new Date(`2026-01-0${productId}T00:00:00.000Z`),
  images: [
    { imageId: productId * 10 + 1, imageUrl: `/images/products/${productId}.svg`, isPrimary: true },
    { imageId: productId * 10 + 2, imageUrl: `/images/products/${productId}-alt.svg`, isPrimary: false },
  ],
});

interface FakeCategory {
  categoryId: number;
  name: string;
  description: string | null;
}

interface CartLine {
  cartItemId: number;
  productId: number;
  quantity: number;
}

interface FakeDb {
  categories: FakeCategory[];
  products: FakeProduct[];
  cartItems: CartLine[];
  loggedIn: boolean;
  nextProductId: number;
  nextCategoryId: number;
  nextCartItemId: number;
}

let db: FakeDb;

export function resetFakeDb() {
  db = {
    categories: [
      { categoryId: 1, name: 'Electronics', description: 'Gadgets' },
      { categoryId: 2, name: 'Books', description: 'Reading' },
    ],
    products: [
      makeProduct(1, 'Aurora Headphones', 19999, 5, 1, 'Electronics', true),
      makeProduct(2, 'Echo Speaker', 8999, 0, 1, 'Electronics'),
      makeProduct(3, 'Midnight Novel', 2799, 10, 2, 'Books'),
      makeProduct(4, 'Braided Cable', 999, 100, 1, 'Electronics'),
    ],
    cartItems: db?.cartItems ?? [],
    loggedIn: false,
    nextProductId: 5,
    nextCategoryId: 3,
    nextCartItemId: 100,
  };
  // Fresh item ids per reset while keeping the cart empty by default.
  db.cartItems = [];
}

resetFakeDb();

export function seedCartItem(productId: number, quantity: number) {
  db.cartItems.push({ cartItemId: db.nextCartItemId++, productId, quantity });
}

// Legacy wire shape: status carries the code; body is { message, data }.
const ok = (data: unknown, status = 200) =>
  HttpResponse.json({ message: 'OK', data }, { status });
const err = (status: number, code: string, message: string) =>
  HttpResponse.json({ error: { code, message } }, { status });

function productSummary(p: FakeProduct): ProductSummaryDTO {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars -- omit images from summary
  const { images: _images, ...rest } = p;
  return rest;
}

function listProducts(url: URL) {
  let items = [...db.products];
  const q = url.searchParams.get('q');
  if (q) items = items.filter((p) => p.name.toLowerCase().includes(q.toLowerCase()));
  const categoryId = url.searchParams.get('categoryId');
  if (categoryId) items = items.filter((p) => p.categoryId === Number(categoryId));
  const featured = url.searchParams.get('featured');
  if (featured !== null) items = items.filter((p) => p.isFeatured === (featured === 'true'));
  const min = url.searchParams.get('minPrice');
  if (min) items = items.filter((p) => p.price >= Number(min));
  const max = url.searchParams.get('maxPrice');
  if (max) items = items.filter((p) => p.price <= Number(max));
  const sort = url.searchParams.get('sort') ?? 'newest';
  if (sort === 'price_asc') items.sort((a, b) => a.price - b.price);
  if (sort === 'price_desc') items.sort((a, b) => b.price - a.price);
  if (sort === 'name_asc') items.sort((a, b) => a.name.localeCompare(b.name));
  if (sort === 'name_desc') items.sort((a, b) => b.name.localeCompare(a.name));
  if (sort === 'newest') items.sort((a, b) => +b.createdAt - +a.createdAt);

  const page = Number(url.searchParams.get('page') ?? 1);
  const pageSize = Number(url.searchParams.get('pageSize') ?? 12);
  const total = items.length;
  const pageItems = items.slice((page - 1) * pageSize, page * pageSize);
  return {
    items: pageItems.map(productSummary),
    meta: { page, pageSize, total, totalPages: Math.ceil(total / pageSize) },
  };
}

function categoryList() {
  return db.categories.map((c) => ({
    ...c,
    productCount: db.products.filter((p) => p.categoryId === c.categoryId).length,
  })).sort((a, b) => a.name.localeCompare(b.name));
}

function cartResponse() {
  const items = db.cartItems.map((line) => {
    const product = db.products.find((p) => p.productId === line.productId)!;
    return {
      cartItemId: line.cartItemId,
      productId: product.productId,
      name: product.name,
      primaryImageUrl: product.primaryImageUrl,
      unitPrice: product.price,
      quantity: line.quantity,
      lineTotal: product.price * line.quantity,
      availableStock: product.stockQuantity,
    };
  });
  return {
    cartId: items.length ? 1 : null,
    items,
    itemCount: items.reduce((s, i) => s + i.quantity, 0),
    total: items.reduce((s, i) => s + i.lineTotal, 0),
  };
}

function productDetail(p: FakeProduct) {
  return {
    ...productSummary(p),
    images: p.images,
    relatedProducts: db.products
      .filter((x) => x.categoryId === p.categoryId && x.productId !== p.productId)
      .slice(0, 4)
      .map(productSummary),
  };
}

export const handlers = [
  http.get(`${BASE}/health`, () => ok({ status: 'ok' })),
  http.get(`${BASE}/categories`, () => ok(categoryList())),
  http.get(`${BASE}/products/suggestions`, ({ request }) => {
    const q = new URL(request.url).searchParams.get('q') ?? '';
    if (!q.trim()) return ok([]);
    return ok(
      db.products
        .filter((p) => p.name.toLowerCase().includes(q.toLowerCase()))
        .slice(0, 8)
        .map((p) => ({ productId: p.productId, name: p.name, primaryImageUrl: p.primaryImageUrl })),
    );
  }),
  http.get(`${BASE}/products`, ({ request }) => ok(listProducts(new URL(request.url)))),
  http.get(`${BASE}/products/:id`, ({ params }) => {
    const p = db.products.find((x) => x.productId === Number(params.id));
    if (!p) return err(404, 'NOT_FOUND', 'Product not found');
    return ok(productDetail(p));
  }),

  http.get(`${BASE}/cart`, () => ok(cartResponse())),
  http.post(`${BASE}/cart/items`, async ({ request }) => {
    const body = (await request.json()) as { productId: number; quantity: number };
    const product = db.products.find((p) => p.productId === body.productId);
    if (!product) return err(404, 'NOT_FOUND', 'Product not found');
    const existing = db.cartItems.find((i) => i.productId === body.productId);
    const nextQty = (existing?.quantity ?? 0) + body.quantity;
    if (nextQty > product.stockQuantity) return err(409, 'OUT_OF_STOCK', 'Not enough stock available');
    if (existing) existing.quantity = nextQty;
    else db.cartItems.push({ cartItemId: db.nextCartItemId++, productId: body.productId, quantity: body.quantity });
    return ok(cartResponse(), 201);
  }),
  http.patch(`${BASE}/cart/items/:id`, async ({ params, request }) => {
    const item = db.cartItems.find((i) => i.cartItemId === Number(params.id));
    if (!item) return err(404, 'NOT_FOUND', 'Cart item not found');
    const body = (await request.json()) as { quantity: number };
    const product = db.products.find((p) => p.productId === item.productId)!;
    if (body.quantity > product.stockQuantity) return err(409, 'OUT_OF_STOCK', 'Quantity exceeds available stock');
    item.quantity = body.quantity;
    return ok(cartResponse());
  }),
  http.delete(`${BASE}/cart/items/:id`, ({ params }) => {
    db.cartItems = db.cartItems.filter((i) => i.cartItemId !== Number(params.id));
    return ok(cartResponse());
  }),

  http.post(`${BASE}/admin/login`, async ({ request }) => {
    const body = (await request.json()) as { username: string; password: string };
    if (body.username === 'admin' && body.password === 'admin123') {
      db.loggedIn = true;
      return ok({ adminId: 1, username: 'admin' });
    }
    return err(401, 'INVALID_CREDENTIALS', 'Invalid username or password');
  }),
  http.post(`${BASE}/admin/logout`, () => {
    db.loggedIn = false;
    return ok({ loggedOut: true });
  }),
  http.get(`${BASE}/admin/me`, () =>
    db.loggedIn
      ? ok({ adminId: 1, username: 'admin' })
      : err(401, 'UNAUTHENTICATED', 'Authentication required'),
  ),
  http.get(`${BASE}/admin/products`, ({ request }) =>
    db.loggedIn ? ok(listProducts(new URL(request.url))) : err(401, 'UNAUTHENTICATED', 'Authentication required'),
  ),
  http.post(`${BASE}/admin/products`, async ({ request }) => {
    if (!db.loggedIn) return err(401, 'UNAUTHENTICATED', 'Authentication required');
    const body = (await request.json()) as {
      name: string; description?: string | null; price: number; stockQuantity: number;
      isFeatured?: boolean; categoryId: number; images: string[];
    };
    const category = db.categories.find((c) => c.categoryId === body.categoryId);
    if (!category) return err(400, 'VALIDATION_ERROR', 'Category not found');
    const id = db.nextProductId++;
    const product: FakeProduct = {
      ...makeProduct(id, body.name, body.price, body.stockQuantity, body.categoryId, category.name, body.isFeatured ?? false),
      description: body.description ?? null,
      images: body.images.map((imageUrl, i) => ({ imageId: id * 10 + i + 1, imageUrl, isPrimary: i === 0 })),
      primaryImageUrl: body.images[0] ?? null,
    };
    db.products.push(product);
    return ok(productDetail(product), 201);
  }),
  http.delete(`${BASE}/admin/products/:id`, ({ params }) => {
    if (!db.loggedIn) return err(401, 'UNAUTHENTICATED', 'Authentication required');
    db.products = db.products.filter((p) => p.productId !== Number(params.id));
    db.cartItems = db.cartItems.filter((i) => i.productId !== Number(params.id));
    return ok({ productId: Number(params.id), deleted: true });
  }),
  http.get(`${BASE}/admin/categories`, () =>
    db.loggedIn ? ok(categoryList()) : err(401, 'UNAUTHENTICATED', 'Authentication required'),
  ),
  http.post(`${BASE}/admin/categories`, async ({ request }) => {
    if (!db.loggedIn) return err(401, 'UNAUTHENTICATED', 'Authentication required');
    const body = (await request.json()) as { name: string; description?: string | null };
    if (db.categories.some((c) => c.name === body.name)) {
      return err(409, 'CONFLICT', 'A category with this name already exists');
    }
    const category = {
      categoryId: db.nextCategoryId++,
      name: body.name,
      description: body.description ?? null,
    };
    db.categories.push(category);
    return ok({ ...category, productCount: 0 }, 201);
  }),
  http.delete(`${BASE}/admin/categories/:id`, ({ params }) => {
    if (!db.loggedIn) return err(401, 'UNAUTHENTICATED', 'Authentication required');
    const id = Number(params.id);
    if (db.products.some((p) => p.categoryId === id)) {
      return err(409, 'CONFLICT', 'Category still has products; move or delete them first');
    }
    db.categories = db.categories.filter((c) => c.categoryId !== id);
    return ok({ categoryId: id, deleted: true });
  }),
];
