import { CartDTOSchema } from '@shop/shared';
import { makeContext, seedCatalog, type TestContext } from './support.js';

describe('shopping cart', () => {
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

  it('adds an item, sets a session cookie, and persists across requests', async () => {
    const agent = ctx.agent();
    const added = await agent
      .post('/api/cart/items')
      .send({ productId: catalog.headphones.productId, quantity: 2 })
      .expect(201);
    const cart = CartDTOSchema.parse(added.body.data);
    expect(cart.itemCount).toBe(2);
    expect(cart.total).toBe(39998);
    expect(cart.items[0]).toMatchObject({
      name: 'Aurora Headphones',
      unitPrice: 19999,
      quantity: 2,
      lineTotal: 39998,
    });

    const fetched = await agent.get('/api/cart').expect(200);
    expect(CartDTOSchema.parse(fetched.body.data).total).toBe(39998);
  });

  it('merges quantities when the same product is added twice', async () => {
    const agent = ctx.agent();
    await agent
      .post('/api/cart/items')
      .send({ productId: catalog.cheapCable.productId, quantity: 1 })
      .expect(201);
    const res = await agent
      .post('/api/cart/items')
      .send({ productId: catalog.cheapCable.productId, quantity: 2 })
      .expect(201);
    const cart = CartDTOSchema.parse(res.body.data);
    expect(cart.items).toHaveLength(1);
    expect(cart.items[0].quantity).toBe(3);
    expect(cart.total).toBe(2997);
  });

  it('rejects quantities above available stock and leaves the cart unchanged', async () => {
    const agent = ctx.agent();
    const tooMany = await agent
      .post('/api/cart/items')
      .send({ productId: catalog.headphones.productId, quantity: 6 })
      .expect(409);
    expect(tooMany.body.error.code).toBe('OUT_OF_STOCK');

    await agent
      .post('/api/cart/items')
      .send({ productId: catalog.headphones.productId, quantity: 4 })
      .expect(201);
    const overMerge = await agent
      .post('/api/cart/items')
      .send({ productId: catalog.headphones.productId, quantity: 2 })
      .expect(409);
    expect(overMerge.body.error.code).toBe('OUT_OF_STOCK');

    const cart = CartDTOSchema.parse((await agent.get('/api/cart').expect(200)).body.data);
    expect(cart.items[0].quantity).toBe(4);
  });

  it('rejects adding an out-of-stock product', async () => {
    const agent = ctx.agent();
    const res = await agent
      .post('/api/cart/items')
      .send({ productId: catalog.speaker.productId, quantity: 1 })
      .expect(409);
    expect(res.body.error.code).toBe('OUT_OF_STOCK');
  });

  it('404s when adding an unknown product', async () => {
    const agent = ctx.agent();
    const res = await agent
      .post('/api/cart/items')
      .send({ productId: 99999, quantity: 1 })
      .expect(404);
    expect(res.body.error.code).toBe('NOT_FOUND');
  });

  it('updates quantity, recalculates totals, and rejects invalid quantities keeping the old value', async () => {
    const agent = ctx.agent();
    const added = await agent
      .post('/api/cart/items')
      .send({ productId: catalog.headphones.productId, quantity: 1 })
      .expect(201);
    const itemId = added.body.data.items[0].cartItemId as number;

    const updated = await agent
      .patch(`/api/cart/items/${itemId}`)
      .send({ quantity: 3 })
      .expect(200);
    expect(CartDTOSchema.parse(updated.body.data).total).toBe(59997);

    const invalid = await agent
      .patch(`/api/cart/items/${itemId}`)
      .send({ quantity: 99 })
      .expect(409);
    expect(invalid.body.error.code).toBe('OUT_OF_STOCK');

    const zero = await agent
      .patch(`/api/cart/items/${itemId}`)
      .send({ quantity: 0 })
      .expect(400);
    expect(zero.body.error.code).toBe('VALIDATION_ERROR');

    const cart = CartDTOSchema.parse((await agent.get('/api/cart').expect(200)).body.data);
    expect(cart.items[0].quantity).toBe(3);
  });

  it('removes items and returns an empty cart', async () => {
    const agent = ctx.agent();
    const added = await agent
      .post('/api/cart/items')
      .send({ productId: catalog.cheapCable.productId, quantity: 1 })
      .expect(201);
    const itemId = added.body.data.items[0].cartItemId as number;

    const removed = await agent.delete(`/api/cart/items/${itemId}`).expect(200);
    const cart = CartDTOSchema.parse(removed.body.data);
    expect(cart.items).toEqual([]);
    expect(cart.total).toBe(0);
  });

  it('keeps carts separate between sessions', async () => {
    const alice = ctx.agent();
    const bob = ctx.agent();
    await alice
      .post('/api/cart/items')
      .send({ productId: catalog.cheapCable.productId, quantity: 2 })
      .expect(201);
    const bobCart = CartDTOSchema.parse((await bob.get('/api/cart').expect(200)).body.data);
    expect(bobCart.items).toEqual([]);
    const aliceCart = CartDTOSchema.parse(
      (await alice.get('/api/cart').expect(200)).body.data,
    );
    expect(aliceCart.itemCount).toBe(2);
  });
});
