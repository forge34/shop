import request from 'supertest';
import { AdminPublicSchema } from '@shop/shared';
import { makeContext, seedCatalog, type TestContext } from './support.js';

describe('admin', () => {
  let ctx: TestContext;
  let catalog: Awaited<ReturnType<typeof seedCatalog>>;

  beforeAll(() => {
    ctx = makeContext();
  });
  beforeEach(async () => {
    await ctx.reset();
    catalog = await seedCatalog(ctx.prisma);
    await ctx.seedAdmin('admin', 'admin123');
  });
  afterAll(async () => {
    await ctx.prisma.$disconnect();
  });

  const login = async (password = 'admin123') => {
    const agent = ctx.agent();
    await agent
      .post('/api/admin/login')
      .send({ username: 'admin', password })
      .expect(200);
    return agent;
  };

  it('rejects wrong passwords with a generic invalid-credentials error', async () => {
    const res = await request(ctx.app)
      .post('/api/admin/login')
      .send({ username: 'admin', password: 'wrong' })
      .expect(401);
    expect(res.body.error.code).toBe('INVALID_CREDENTIALS');

    const unknownUser = await request(ctx.app)
      .post('/api/admin/login')
      .send({ username: 'ghost', password: 'wrong' })
      .expect(401);
    expect(unknownUser.body.error.code).toBe('INVALID_CREDENTIALS');
    expect(unknownUser.body.error.message).toBe(res.body.error.message);
  });

  it('logs in, returns the admin without a password hash, and supports /me and logout', async () => {
    const agent = ctx.agent();
    const res = await agent
      .post('/api/admin/login')
      .send({ username: 'admin', password: 'admin123' })
      .expect(200);
    const admin = AdminPublicSchema.parse(res.body.data);
    expect(admin.username).toBe('admin');
    expect(JSON.stringify(res.body)).not.toContain('password');

    const me = await agent.get('/api/admin/me').expect(200);
    expect(AdminPublicSchema.parse(me.body.data).username).toBe('admin');

    await agent.post('/api/admin/logout').expect(200);
    await agent.get('/api/admin/me').expect(401);
  });

  it('rejects unauthenticated admin API access', async () => {
    const me = await request(ctx.app).get('/api/admin/me').expect(401);
    expect(me.body.error.code).toBe('UNAUTHENTICATED');
    await request(ctx.app).get('/api/admin/products').expect(401);
    await request(ctx.app)
      .post('/api/admin/products')
      .send({
        name: 'X',
        price: 100,
        stockQuantity: 1,
        categoryId: catalog.books.categoryId,
        images: ['/x.svg'],
      })
      .expect(401);
  });

  it('creates a product with images and shows it in the storefront', async () => {
    const agent = await login();
    const created = await agent
      .post('/api/admin/products')
      .send({
        name: 'New Gadget',
        description: 'Shiny',
        price: 12345,
        stockQuantity: 7,
        isFeatured: true,
        categoryId: catalog.electronics.categoryId,
        images: ['/images/a.svg', '/images/b.svg'],
      })
      .expect(201);
    expect(created.body.data.name).toBe('New Gadget');
    expect(created.body.data.images[0].isPrimary).toBe(true);
    expect(created.body.data.images).toHaveLength(2);

    const detail = await request(ctx.app)
      .get(`/api/products/${created.body.data.productId}`)
      .expect(200);
    expect(detail.body.data.name).toBe('New Gadget');
  });

  it('validates product payloads (price > 0, category exists, images required)', async () => {
    const agent = await login();
    const badPrice = await agent
      .post('/api/admin/products')
      .send({
        name: 'Bad',
        price: 0,
        stockQuantity: 1,
        categoryId: catalog.books.categoryId,
        images: ['/x.svg'],
      })
      .expect(400);
    expect(badPrice.body.error.code).toBe('VALIDATION_ERROR');

    const badCategory = await agent
      .post('/api/admin/products')
      .send({
        name: 'Bad',
        price: 100,
        stockQuantity: 1,
        categoryId: 99999,
        images: ['/x.svg'],
      })
      .expect(400);
    expect(badCategory.body.error.code).toBe('VALIDATION_ERROR');

    await agent
      .post('/api/admin/products')
      .send({
        name: 'Bad',
        price: 100,
        stockQuantity: 1,
        categoryId: catalog.books.categoryId,
        images: [],
      })
      .expect(400);
  });

  it('edits a product, replaces images transactionally, and deletes it', async () => {
    const agent = await login();
    const productId = catalog.headphones.productId;

    const updated = await agent
      .patch(`/api/admin/products/${productId}`)
      .send({ price: 15000, images: ['/only.svg'] })
      .expect(200);
    expect(updated.body.data.price).toBe(15000);
    expect(updated.body.data.images).toHaveLength(1);
    expect(updated.body.data.images[0].imageUrl).toBe('/only.svg');

    // Other fields stay intact.
    expect(updated.body.data.name).toBe('Aurora Headphones');

    await agent.delete(`/api/admin/products/${productId}`).expect(200);
    await request(ctx.app).get(`/api/products/${productId}`).expect(404);
  });

  it('creates, edits, and deletes categories; blocks deleting non-empty ones', async () => {
    const agent = await login();

    const created = await agent
      .post('/api/admin/categories')
      .send({ name: 'Toys', description: 'Fun' })
      .expect(201);
    const categoryId = created.body.data.categoryId as number;

    const duplicate = await agent
      .post('/api/admin/categories')
      .send({ name: 'Electronics' })
      .expect(409);
    expect(duplicate.body.error.code).toBe('CONFLICT');

    const updated = await agent
      .patch(`/api/admin/categories/${categoryId}`)
      .send({ name: 'Games' })
      .expect(200);
    expect(updated.body.data.name).toBe('Games');

    const blocked = await agent
      .delete(`/api/admin/categories/${catalog.books.categoryId}`)
      .expect(409);
    expect(blocked.body.error.code).toBe('CONFLICT');

    await agent.delete(`/api/admin/categories/${categoryId}`).expect(200);
    const list = await agent.get('/api/admin/categories').expect(200);
    expect(list.body.data.map((c: { name: string }) => c.name)).not.toContain('Games');
  });

  it('lists admin products with pagination', async () => {
    const agent = await login();
    const res = await agent.get('/api/admin/products?page=1&pageSize=2').expect(200);
    expect(res.body.data.meta.total).toBe(4);
    expect(res.body.data.items).toHaveLength(2);
  });
});
