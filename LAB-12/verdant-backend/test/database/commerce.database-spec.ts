import { randomUUID } from 'node:crypto';
import { DataSource } from 'typeorm';
import { databaseOptions } from '../../src/database/database.config.js';
import { assertAuthorizedTestDatabase } from '../../src/database/test-database-safety.js';
import { CartService } from '../../src/cart/cart.service.js';
import { OrdersService } from '../../src/orders/orders.service.js';
import { OrderEntity } from '../../src/database/entities.js';

describe('PostgreSQL commerce integration', () => {
  let db: DataSource;
  let cart: CartService;
  let orders: OrdersService;
  const userIds: number[] = [];
  const productIds: number[] = [];
  const categoryIds: number[] = [];
  const orderIds: number[] = [];

  beforeAll(async () => {
    if (process.env.NODE_ENV !== 'test')
      throw new Error('Run database integration tests with NODE_ENV=test');
    db = new DataSource(databaseOptions());
    await db.initialize();
    await assertAuthorizedTestDatabase(db);
    cart = new CartService(db);
    orders = new OrdersService(db.getRepository(OrderEntity), db, cart);
    const tables = await db.query(
      "SELECT table_name FROM information_schema.tables WHERE table_schema='public' AND table_type='BASE TABLE'",
    );
    const names = new Set(
      tables.map((row: { table_name: string }) => row.table_name),
    );
    for (const table of [
      'users',
      'auth_sessions',
      'categories',
      'products',
      'carts',
      'cart_items',
      'orders',
      'order_items',
      'application_seed_state',
    ]) {
      if (!names.has(table))
        throw new Error(`Database schema is not migrated: missing ${table}`);
    }
  });

  afterAll(async () => {
    if (db?.isInitialized) await db.destroy();
  });

  async function fixture(stock: number, price = '19.99') {
    const suffix = randomUUID();
    const category = (
      await db.query('INSERT INTO categories(name) VALUES($1) RETURNING id', [
        `Test ${suffix}`,
      ])
    )[0];
    categoryIds.push(category.id);
    const product = (
      await db.query(
        'INSERT INTO products(category_id,name,price,stock,description,image_url) VALUES($1,$2,$3,$4,$5,$6) RETURNING id',
        [
          category.id,
          `Test product ${suffix}`,
          price,
          stock,
          'Integration fixture',
          'https://example.test/item.png',
        ],
      )
    )[0];
    productIds.push(product.id);
    const users: number[] = [];
    for (let i = 0; i < 2; i += 1) {
      const user = (
        await db.query(
          "INSERT INTO users(name,email,password_hash,role) VALUES($1,$2,$3,'customer') RETURNING id",
          [
            `Test user ${suffix}-${i}`,
            `db-${suffix}-${i}@example.test`,
            'test-only-hash',
          ],
        )
      )[0];
      userIds.push(user.id);
      users.push(user.id);
    }
    return { productId: product.id as number, users };
  }

  afterEach(async () => {
    if (!db?.isInitialized) return;
    if (orderIds.length)
      await db.query('DELETE FROM orders WHERE id = ANY($1::int[])', [
        orderIds.splice(0),
      ]);
    if (userIds.length) {
      const ids = userIds.splice(0);
      await db.query('DELETE FROM carts WHERE user_id = ANY($1::int[])', [ids]);
      await db.query('DELETE FROM users WHERE id = ANY($1::int[])', [ids]);
    }
    if (productIds.length)
      await db.query('DELETE FROM products WHERE id = ANY($1::int[])', [
        productIds.splice(0),
      ]);
    if (categoryIds.length)
      await db.query('DELETE FROM categories WHERE id = ANY($1::int[])', [
        categoryIds.splice(0),
      ]);
  });

  it('stores exact snapshot totals and cancellation restores inventory once', async () => {
    const { productId, users } = await fixture(10);
    await cart.add(users[0], productId, 3);
    const order = await orders.create(users[0]);
    orderIds.push(order.id);
    expect(order.total).toBe(59.97);
    expect(order.items[0]).toMatchObject({
      unitPrice: 19.99,
      quantity: 3,
      lineTotal: 59.97,
    });
    expect(
      Number(
        (
          await db.query('SELECT stock FROM products WHERE id=$1', [productId])
        )[0].stock,
      ),
    ).toBe(7);
    await orders.cancel(order.id, users[0]);
    await expect(orders.cancel(order.id, users[0])).rejects.toThrow();
    expect(
      Number(
        (
          await db.query('SELECT stock FROM products WHERE id=$1', [productId])
        )[0].stock,
      ),
    ).toBe(10);
  });

  it('serializes concurrent purchases of the final unit without partial orders', async () => {
    const { productId, users } = await fixture(1, '0.10');
    await cart.add(users[0], productId, 1);
    await cart.add(users[1], productId, 1);
    const results = await Promise.allSettled([
      orders.create(users[0]),
      orders.create(users[1]),
    ]);
    const fulfilled = results.filter((result) => result.status === 'fulfilled');
    const rejected = results.filter((result) => result.status === 'rejected');
    expect(fulfilled).toHaveLength(1);
    expect(rejected).toHaveLength(1);
    if (fulfilled[0]?.status === 'fulfilled')
      orderIds.push(fulfilled[0].value.id);
    expect(
      Number(
        (
          await db.query('SELECT stock FROM products WHERE id=$1', [productId])
        )[0].stock,
      ),
    ).toBe(0);
    const count = await db.query(
      'SELECT count(*)::int AS count FROM orders WHERE user_id = ANY($1::int[])',
      [users],
    );
    expect(count[0].count).toBe(1);
    const remaining = await db.query(
      'SELECT count(*)::int AS count FROM cart_items ci JOIN carts c ON c.id=ci.cart_id WHERE c.user_id = ANY($1::int[])',
      [users],
    );
    expect(remaining[0].count).toBe(1);
  });

  it('rolls back order, inventory and cart when a failure occurs after order insertion', async () => {
    const { productId, users } = await fixture(5);
    await cart.add(users[0], productId, 2);
    await db.query(
      `CREATE OR REPLACE FUNCTION public.verdant_test_reject_order_item() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN RAISE EXCEPTION 'forced integration rollback'; END $$`,
    );
    await db.query(
      'CREATE TRIGGER verdant_test_reject_order_item BEFORE INSERT ON order_items FOR EACH ROW EXECUTE FUNCTION public.verdant_test_reject_order_item()',
    );
    try {
      await expect(orders.create(users[0])).rejects.toThrow(
        'forced integration rollback',
      );
      expect(
        Number(
          (
            await db.query('SELECT stock FROM products WHERE id=$1', [
              productId,
            ])
          )[0].stock,
        ),
      ).toBe(5);
      expect(
        (
          await db.query(
            'SELECT count(*)::int AS count FROM orders WHERE user_id=$1',
            [users[0]],
          )
        )[0].count,
      ).toBe(0);
      expect(
        (
          await db.query(
            'SELECT count(*)::int AS count FROM cart_items ci JOIN carts c ON c.id=ci.cart_id WHERE c.user_id=$1',
            [users[0]],
          )
        )[0].count,
      ).toBe(1);
    } finally {
      await db.query(
        'DROP TRIGGER IF EXISTS verdant_test_reject_order_item ON order_items',
      );
      await db.query(
        'DROP FUNCTION IF EXISTS public.verdant_test_reject_order_item()',
      );
    }
  });

  it('enforces PostgreSQL constraints directly', async () => {
    const { productId, users } = await fixture(1);
    await cart.get(users[0]);
    const cartRow = (
      await db.query('SELECT id FROM carts WHERE user_id=$1', [users[0]])
    )[0];
    await expect(
      db.query(
        'INSERT INTO cart_items(cart_id,product_id,quantity) VALUES($1,$2,0)',
        [cartRow.id, productId],
      ),
    ).rejects.toThrow();
    const email = (
      await db.query('SELECT email FROM users WHERE id=$1', [users[0]])
    )[0].email;
    await expect(
      db.query(
        "INSERT INTO users(name,email,password_hash,role) VALUES('Duplicate',$1,'hash','customer')",
        [email.toUpperCase()],
      ),
    ).rejects.toThrow();
  });
});
