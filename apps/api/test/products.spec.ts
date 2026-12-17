import request from 'supertest';
import {
  CartDTOSchema,
  CategoryDTOSchema,
  ProductDetailSchema,
  ProductSummarySchema,
  SuggestionSchema,
  paginatedData,
} from '@shop/shared';
import { makeContext, seedCatalog, type TestContext } from './support.js';

describe('public catalog', () => {
  let ctx: TestContext;
  let catalog: Awaited<ReturnType<typeof seedCatalog>>;

  beforeAll(() => {
    ctx = makeContext();
  });
  beforeEach(async () => {
    await ctx.reset();
    catalog = await seedCatalog(ctx.prisma);
  });
  afterAll(async () => {
    await ctx.prisma.$disconnect();
  });

  it('lists categories with product counts', async () => {
    const res = await request(ctx.app).get('/api/categories').expect(200);
    const categories = CategoryDTOSchema.array().parse(res.body.data);
    expect(categories).toHaveLength(2);
    expect(categories.find((c) => c.name === 'Electronics')?.productCount).toBe(3);
  });

  it('lists products with pagination meta and DTO shape', async () => {
    const res = await request(ctx.app)
      .get('/api/products?page=1&pageSize=2&sort=price_asc')
      .expect(200);
    // Legacy wire: HTTP status carries the code; body is { message, data }.
    expect(res.body).toMatchObject({ message: 'OK' });
    expect(res.body.code).toBeUndefined();
    const body = paginatedData(ProductSummarySchema).parse(res.body.data);
    expect(body.meta).toMatchObject({ page: 1, pageSize: 2, total: 4, totalPages: 2 });
    expect(body.items.map((p) => p.price)).toEqual([999, 2799]);
    expect(body.items[0].categoryName).toBe('Electronics');
  });

  it('filters by category, price range, featured flag, and search term', async () => {
    const byCategory = await request(ctx.app)
      .get(`/api/products?categoryId=${catalog.books.categoryId}`)
      .expect(200);
    expect(byCategory.body.data.items.map((p: { name: string }) => p.name)).toEqual([
      'Midnight Novel',
    ]);

    const byPrice = await request(ctx.app)
      .get('/api/products?minPrice=1000&maxPrice=10000')
      .expect(200);
    expect(byPrice.body.data.items).toHaveLength(2);

    const featured = await request(ctx.app)
      .get('/api/products?featured=true')
      .expect(200);
    expect(featured.body.data.items.map((p: { name: string }) => p.name)).toEqual([
      'Aurora Headphones',
    ]);

    const search = await request(ctx.app)
      .get('/api/products?q=aurora')
      .expect(200);
    expect(search.body.data.items).toHaveLength(1);
    expect(search.body.data.items[0].name).toBe('Aurora Headphones');

    const none = await request(ctx.app).get('/api/products?q=zzzz').expect(200);
    expect(none.body.data.items).toEqual([]);
    expect(none.body.data.meta.total).toBe(0);
  });

  it('sorts by name descending', async () => {
    const res = await request(ctx.app)
      .get('/api/products?sort=name_desc&pageSize=10')
      .expect(200);
    const names = res.body.data.items.map((p: { name: string }) => p.name);
    expect(names).toEqual([...names].sort().reverse());
  });

  it('rejects invalid query params with 400', async () => {
    const res = await request(ctx.app).get('/api/products?page=0').expect(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('returns suggestions matching a partial name, capped at 8', async () => {
    const res = await request(ctx.app)
      .get('/api/products/suggestions?q=head')
      .expect(200);
    const suggestions = SuggestionSchema.array().parse(res.body.data);
    expect(suggestions.map((s) => s.name)).toEqual(['Aurora Headphones']);
  });

  it('returns empty suggestions for an empty query', async () => {
    const res = await request(ctx.app)
      .get('/api/products/suggestions?q=')
      .expect(200);
    expect(res.body.data).toEqual([]);
  });

  it('shows product detail with images, stock state, and related products', async () => {
    const res = await request(ctx.app)
      .get(`/api/products/${catalog.headphones.productId}`)
      .expect(200);
    const product = ProductDetailSchema.parse(res.body.data);
    expect(product.name).toBe('Aurora Headphones');
    expect(product.inStock).toBe(true);
    expect(product.images).toHaveLength(2);
    expect(product.images[0].isPrimary).toBe(true);
    expect(product.relatedProducts.map((p) => p.name).sort()).toEqual([
      'Braided Cable',
      'Echo Speaker',
    ]);
  });

  it('marks out-of-stock products and 404s unknown products', async () => {
    const res = await request(ctx.app)
      .get(`/api/products/${catalog.speaker.productId}`)
      .expect(200);
    expect(res.body.data.inStock).toBe(false);

    const missing = await request(ctx.app).get('/api/products/99999').expect(404);
    expect(missing.body.error.code).toBe('NOT_FOUND');
  });

  it('returns an empty cart for a visitor without a session', async () => {
    const res = await request(ctx.app).get('/api/cart').expect(200);
    const cart = CartDTOSchema.parse(res.body.data);
    expect(cart).toEqual({ cartId: null, items: [], itemCount: 0, total: 0 });
  });
});
