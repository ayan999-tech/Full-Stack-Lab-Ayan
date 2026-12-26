import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, Logger } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';
import { configureHttpApplication } from './../src/common/configure-http.js';
import { ProductsService } from './../src/products/products.service.js';
import { configureOpenApi } from './../src/common/configure-openapi.js';
import { vi } from 'vitest';
import type { ExecutionContext, CallHandler } from '@nestjs/common';
import { AuthenticationGuard, RolesGuard } from '../src/common/auth.guards.js';
import { RequestIdMiddleware } from '../src/common/request-id.middleware.js';
import { RequestTimingInterceptor } from '../src/common/lifecycle.components.js';
import {
  RequestValidationPipe,
  RegisterDto,
} from '../src/common/request-validation.pipe.js';
import { AuthService } from '../src/auth/auth.service.js';
import { OrdersService } from '../src/orders/orders.service.js';
import { finalize } from 'rxjs';
import { DataSource } from 'typeorm';
import { assertAuthorizedTestDatabase } from '../src/database/test-database-safety.js';
import { seedCatalog } from '../src/database/seed.js';

describe('AppController (e2e)', () => {
  let app: INestApplication<App>;
  let savedEnvironment: Record<string, string | undefined>;

  beforeEach(async () => {
    savedEnvironment = {
      NODE_ENV: process.env.NODE_ENV,
      DEV_ADMIN_EMAIL: process.env.DEV_ADMIN_EMAIL,
      DEV_ADMIN_PASSWORD: process.env.DEV_ADMIN_PASSWORD,
      DEV_ADMIN_NAME: process.env.DEV_ADMIN_NAME,
    };
    process.env.NODE_ENV = 'test';
    process.env.DEV_ADMIN_EMAIL = 'admin@example.test';
    process.env.DEV_ADMIN_PASSWORD = 'test-only-admin-password-2026';
    process.env.DEV_ADMIN_NAME = 'Test Administrator';
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    const database = moduleFixture.get(DataSource);
    await assertAuthorizedTestDatabase(database);
    await database.query(
      'TRUNCATE users, auth_sessions, categories, products, carts, cart_items, orders, order_items, application_seed_state RESTART IDENTITY CASCADE',
    );
    await seedCatalog(database);

    app = moduleFixture.createNestApplication();
    configureHttpApplication(app);
    configureOpenApi(app);
    await app.init();
  });

  it('serves the public root and attaches a request identifier', async () => {
    const response = await request(app.getHttpServer())
      .get('/')
      .expect(200, 'Hello World!');
    expect(response.headers['x-request-id']).toMatch(/^[A-Za-z0-9_-]{1,64}$/);
  });

  it('replaces unsafe request IDs and applies the configured HTTP headers', async () => {
    const accepted = await request(app.getHttpServer())
      .get('/health')
      .set('X-Request-Id', 'safe_request-42')
      .set('Origin', 'http://localhost:3000')
      .expect(200);
    expect(accepted.headers['x-request-id']).toBe('safe_request-42');
    expect(accepted.headers['access-control-allow-origin']).toBe(
      'http://localhost:3000',
    );
    expect(accepted.headers['x-content-type-options']).toBe('nosniff');
    expect(accepted.headers['x-frame-options']).toBe('DENY');
    expect(accepted.headers['referrer-policy']).toBe('no-referrer');
    expect(accepted.headers['x-powered-by']).toBeUndefined();

    const rejected = await request(app.getHttpServer())
      .get('/health')
      .set('X-Request-Id', 'bad!id')
      .set('Origin', 'https://untrusted.example')
      .expect(200);
    expect(rejected.headers['x-request-id']).not.toBe('bad!id');
    expect(rejected.headers['access-control-allow-origin']).toBeUndefined();
  });

  it('rejects a protected route before handler timing and rejects invalid DTO input before service execution', async () => {
    const missingAuth = await request(app.getHttpServer())
      .get('/users/me')
      .expect(401);
    expect(missingAuth.headers['x-request-id']).toBeTruthy();
    expect(missingAuth.headers['x-handler-duration-ms']).toBeUndefined();

    const auth = app.get(AuthService);
    const register = vi.spyOn(auth, 'register');
    try {
      await request(app.getHttpServer())
        .post('/auth/register')
        .send({ name: 'Invalid', email: 'invalid', password: 'too-short' })
        .expect(400);
      expect(register).not.toHaveBeenCalled();
    } finally {
      register.mockRestore();
    }
  });

  it('handles unmatched routes, malformed JSON, and request body size boundaries', async () => {
    const missing = await request(app.getHttpServer())
      .get('/does-not-exist')
      .expect(404);
    expect(missing.body.requestId).toBeTruthy();
    expect(missing.body.path).toBe('/does-not-exist');

    await request(app.getHttpServer())
      .post('/auth/register')
      .set('Content-Type', 'application/json')
      .send('{"broken":')
      .expect(400);

    const belowLimit = JSON.stringify({ name: 'n'.repeat(90 * 1024) });
    await request(app.getHttpServer())
      .post('/auth/register')
      .set('Content-Type', 'application/json')
      .send(belowLimit)
      .expect(400);

    const aboveLimit = JSON.stringify({ name: 'n'.repeat(110 * 1024) });
    await request(app.getHttpServer())
      .post('/auth/register')
      .set('Content-Type', 'application/json')
      .send(aboveLimit)
      .expect(413);
  });

  it('observes the actual application lifecycle on a successful validated request', async () => {
    await app.close();
    const events: string[] = [];
    const middlewareOriginal = Reflect.get(
      RequestIdMiddleware.prototype,
      'use',
    ) as typeof RequestIdMiddleware.prototype.use;
    const middleware = vi.spyOn(RequestIdMiddleware.prototype, 'use');
    middleware.mockImplementation(function (
      this: RequestIdMiddleware,
      req,
      res,
      next,
    ) {
      events.push('middleware');
      return middlewareOriginal!.call(this, req, res, next);
    });
    const authGuardOriginal = Reflect.get(
      AuthenticationGuard.prototype,
      'canActivate',
    ) as typeof AuthenticationGuard.prototype.canActivate;
    const authGuard = vi.spyOn(AuthenticationGuard.prototype, 'canActivate');
    authGuard.mockImplementation(async function (
      this: AuthenticationGuard,
      context: ExecutionContext,
    ) {
      events.push('authentication-guard');
      return authGuardOriginal!.call(this, context);
    });
    const rolesGuardOriginal = Reflect.get(
      RolesGuard.prototype,
      'canActivate',
    ) as typeof RolesGuard.prototype.canActivate;
    const rolesGuard = vi.spyOn(RolesGuard.prototype, 'canActivate');
    rolesGuard.mockImplementation(function (
      this: RolesGuard,
      context: ExecutionContext,
    ) {
      events.push('authorization-guard');
      return rolesGuardOriginal!.call(this, context);
    });
    const interceptorOriginal = Reflect.get(
      RequestTimingInterceptor.prototype,
      'intercept',
    ) as typeof RequestTimingInterceptor.prototype.intercept;
    const interceptor = vi.spyOn(
      RequestTimingInterceptor.prototype,
      'intercept',
    );
    interceptor.mockImplementation(function (
      this: RequestTimingInterceptor,
      context,
      next: CallHandler,
    ) {
      events.push('interceptor:pre');
      return interceptorOriginal!
        .call(this, context, next)
        .pipe(finalize(() => events.push('interceptor:post')));
    });
    const pipeOriginal = Reflect.get(
      RequestValidationPipe.prototype,
      'transform',
    ) as typeof RequestValidationPipe.prototype.transform;
    const pipe = vi.spyOn(RequestValidationPipe.prototype, 'transform');
    pipe.mockImplementation(function (
      this: RequestValidationPipe,
      value,
      metadata,
    ) {
      if (metadata.metatype === RegisterDto) events.push('validation-pipe');
      return pipeOriginal!.call(this, value, metadata);
    });
    const moduleFixture = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleFixture.createNestApplication();
    configureHttpApplication(app);
    configureOpenApi(app);
    await app.init();
    const authService = app.get(AuthService);
    const serviceOriginal = authService.register.bind(authService);
    const service = vi.spyOn(authService, 'register');
    service.mockImplementation((...args) => {
      events.push('service');
      return serviceOriginal(...args);
    });

    try {
      const response = await request(app.getHttpServer())
        .post('/auth/register')
        .send({
          name: 'Lifecycle Test',
          email: 'lifecycle@example.com',
          password: 'lifecycle-test-password-123',
        })
        .expect(201);
      expect(response.headers['x-handler-duration-ms']).toMatch(
        /^\d+(\.\d+)?$/,
      );
      expect(events).toEqual([
        'middleware',
        'authentication-guard',
        'authorization-guard',
        'interceptor:pre',
        'validation-pipe',
        'service',
        'interceptor:post',
      ]);
    } finally {
      vi.restoreAllMocks();
    }
  });

  it('serves generated OpenAPI documentation outside production', async () => {
    const response = await request(app.getHttpServer())
      .get('/api-json')
      .expect(200);
    expect(response.body.openapi).toBe('3.0.0');
    expect(response.body.paths).toHaveProperty('/products');
    expect(response.body.components.securitySchemes).toHaveProperty('bearer');
    expect(
      response.body.paths['/auth/register'].post.requestBody,
    ).toBeDefined();
    await request(app.getHttpServer()).get('/api/').expect(200);
  });

  it('keeps product reads public and rejects malformed identifiers before lookup', async () => {
    await request(app.getHttpServer())
      .get('/products')
      .expect(200)
      .expect((response) => expect(response.body).toHaveLength(8));
    await request(app.getHttpServer())
      .get('/products/featured')
      .expect(200)
      .expect((response) => expect(response.body).toHaveLength(3));
    await request(app.getHttpServer())
      .get('/products/category/Audio')
      .expect(200)
      .expect((response) => expect(response.body).toHaveLength(1));
    await request(app.getHttpServer())
      .get('/categories')
      .expect(200)
      .expect((response) => expect(response.body).toHaveLength(6));
    await request(app.getHttpServer())
      .get('/health')
      .expect(200)
      .expect((response) => expect(response.body.status).toBe('ok'));
    const response = await request(app.getHttpServer())
      .get('/products/1.2')
      .expect(400);
    expect(response.body.requestId).toBeTruthy();
  });

  it('registers and logs in a customer without exposing password material', async () => {
    const registration = await request(app.getHttpServer())
      .post('/auth/register')
      .send({
        name: 'Test Customer',
        email: 'test@example.com',
        password: 'safe-test-password-24',
      })
      .expect(201);
    expect(registration.body).not.toHaveProperty('passwordHash');
    const login = await request(app.getHttpServer())
      .post('/auth/login')
      .send({
        email: 'test@example.com',
        password: 'safe-test-password-24',
      })
      .expect(201);
    const profile = await request(app.getHttpServer())
      .get('/users/me')
      .set('Authorization', `Bearer ${login.body.accessToken}`)
      .expect(200);
    expect(profile.body.email).toBe('test@example.com');
    expect(profile.body).not.toHaveProperty('passwordHash');
    const updated = await request(app.getHttpServer())
      .patch('/users/me')
      .set('Authorization', `Bearer ${login.body.accessToken}`)
      .send({ name: 'Updated Customer' })
      .expect(200);
    expect(updated.body.name).toBe('Updated Customer');
    await request(app.getHttpServer())
      .post('/auth/logout')
      .set('Authorization', `Bearer ${login.body.accessToken}`)
      .expect(201);
    await request(app.getHttpServer())
      .get('/users/me')
      .set('Authorization', `Bearer ${login.body.accessToken}`)
      .expect(401);
  });

  it('changes the customer password and invalidates existing sessions', async () => {
    await request(app.getHttpServer())
      .post('/auth/register')
      .send({
        name: 'Password Test',
        email: 'password-test@example.com',
        password: 'old-safe-password-123',
      })
      .expect(201);
    const login = await request(app.getHttpServer())
      .post('/auth/login')
      .send({
        email: 'password-test@example.com',
        password: 'old-safe-password-123',
      })
      .expect(201);
    await request(app.getHttpServer())
      .patch('/users/me/password')
      .set('Authorization', `Bearer ${login.body.accessToken}`)
      .send({
        currentPassword: 'old-safe-password-123',
        newPassword: 'new-safe-password-456',
      })
      .expect(200);
    await request(app.getHttpServer())
      .get('/users/me')
      .set('Authorization', `Bearer ${login.body.accessToken}`)
      .expect(401);
    await request(app.getHttpServer())
      .post('/auth/login')
      .send({
        email: 'password-test@example.com',
        password: 'old-safe-password-123',
      })
      .expect(401);
    await request(app.getHttpServer())
      .post('/auth/login')
      .send({
        email: 'password-test@example.com',
        password: 'new-safe-password-456',
      })
      .expect(201);
  });

  it('rejects missing authentication, customer admin actions, and unknown registration fields', async () => {
    await request(app.getHttpServer()).get('/users/me').expect(401);
    const invalid = await request(app.getHttpServer())
      .post('/auth/register')
      .send({
        name: 'Unsafe',
        email: 'unsafe@example.com',
        password: 'safe-test-password-24',
        role: 'admin',
      })
      .expect(400);
    expect(invalid.body.requestId).toBeTruthy();
    const login = await request(app.getHttpServer())
      .post('/auth/register')
      .send({
        name: 'Customer',
        email: 'customer@example.com',
        password: 'safe-test-password-24',
      })
      .expect(201)
      .then(() =>
        request(app.getHttpServer()).post('/auth/login').send({
          email: 'customer@example.com',
          password: 'safe-test-password-24',
        }),
      );
    await request(app.getHttpServer())
      .post('/products')
      .set('Authorization', `Bearer ${login.body.accessToken}`)
      .send({})
      .expect(403);
  });

  it('checks out with a price snapshot, isolates ownership, and restores stock once on cancellation', async () => {
    const registerLogin = async (email: string) => {
      await request(app.getHttpServer())
        .post('/auth/register')
        .send({
          name: 'Customer',
          email,
          password: 'safe-test-password-24',
        })
        .expect(201);
      const response = await request(app.getHttpServer())
        .post('/auth/login')
        .send({
          email,
          password: 'safe-test-password-24',
        })
        .expect(201);
      return `Bearer ${response.body.accessToken}`;
    };
    const owner = await registerLogin('order-owner@example.com');
    const other = await registerLogin('other-owner@example.com');
    const stockBefore = (await app.get(ProductsService).findOne(1)).stock;
    await request(app.getHttpServer())
      .post('/cart/items')
      .set('Authorization', owner)
      .send({ productId: 1, quantity: 1 })
      .expect(201);
    const created = await request(app.getHttpServer())
      .post('/orders')
      .set('Authorization', owner)
      .expect(201);
    expect(created.body.items[0].unitPrice).toBe(89);
    const mine = await request(app.getHttpServer())
      .get('/orders/my-orders')
      .set('Authorization', owner)
      .expect(200);
    expect(mine.body).toHaveLength(1);
    expect((await app.get(ProductsService).findOne(1)).stock).toBe(
      stockBefore - 1,
    );
    await request(app.getHttpServer())
      .get(`/orders/${created.body.id}`)
      .set('Authorization', other)
      .expect(403);
    await request(app.getHttpServer())
      .patch(`/orders/${created.body.id}/cancel`)
      .set('Authorization', owner)
      .expect(200);
    await request(app.getHttpServer())
      .patch(`/orders/${created.body.id}/cancel`)
      .set('Authorization', owner)
      .expect(400);
    expect((await app.get(ProductsService).findOne(1)).stock).toBe(stockBefore);
  });

  it('supports the complete cart route lifecycle and accurate current-price summaries', async () => {
    await request(app.getHttpServer())
      .post('/auth/register')
      .send({
        name: 'Cart Customer',
        email: 'cart-routes@example.test',
        password: 'safe-test-password-24',
      })
      .expect(201);
    const login = await request(app.getHttpServer())
      .post('/auth/login')
      .send({
        email: 'cart-routes@example.test',
        password: 'safe-test-password-24',
      })
      .expect(201);
    const bearer = `Bearer ${login.body.accessToken}`;
    await request(app.getHttpServer())
      .get('/cart')
      .set('Authorization', bearer)
      .expect(200)
      .expect(({ body }) =>
        expect(body).toMatchObject({ items: [], itemCount: 0, subtotal: 0 }),
      );
    await request(app.getHttpServer())
      .patch('/cart/items/1')
      .set('Authorization', bearer)
      .send({ quantity: 1 })
      .expect(404);
    await request(app.getHttpServer())
      .post('/cart/items')
      .set('Authorization', bearer)
      .send({ productId: 1, quantity: 2 })
      .expect(201);
    await request(app.getHttpServer())
      .patch('/cart/items/1')
      .set('Authorization', bearer)
      .send({ quantity: 3 })
      .expect(200)
      .expect(({ body }) => {
        expect(body.items[0].quantity).toBe(3);
        expect(body.items[0].lineTotal).toBe(267);
        expect(body.subtotal).toBe(267);
      });
    await app.get(ProductsService).update(1, { price: 12.34 });
    await request(app.getHttpServer())
      .get('/cart')
      .set('Authorization', bearer)
      .expect(200)
      .expect(({ body }) => expect(body.subtotal).toBe(37.02));
    await request(app.getHttpServer())
      .delete('/cart/items/2')
      .set('Authorization', bearer)
      .expect(404);
    await request(app.getHttpServer())
      .delete('/cart/items/1')
      .set('Authorization', bearer)
      .expect(200)
      .expect(({ body }) => expect(body.items).toEqual([]));
    await request(app.getHttpServer())
      .delete('/cart/items/1')
      .set('Authorization', bearer)
      .expect(404);
    await request(app.getHttpServer())
      .post('/cart/items')
      .set('Authorization', bearer)
      .send({ productId: 3, quantity: 1 })
      .expect(201);
    await request(app.getHttpServer())
      .delete('/cart')
      .set('Authorization', bearer)
      .expect(200);
    await request(app.getHttpServer())
      .delete('/cart')
      .set('Authorization', bearer)
      .expect(200);
    await request(app.getHttpServer())
      .get('/cart')
      .set('Authorization', bearer)
      .expect(200)
      .expect(({ body }) =>
        expect(body).toMatchObject({ items: [], itemCount: 0, subtotal: 0 }),
      );
  });

  it('keeps the cart intact when checkout revalidation finds insufficient stock', async () => {
    await request(app.getHttpServer())
      .post('/auth/register')
      .send({
        name: 'Customer',
        email: 'stock-check@example.com',
        password: 'safe-test-password-24',
      })
      .expect(201);
    const login = await request(app.getHttpServer())
      .post('/auth/login')
      .send({
        email: 'stock-check@example.com',
        password: 'safe-test-password-24',
      })
      .expect(201);
    const bearer = `Bearer ${login.body.accessToken}`;
    await request(app.getHttpServer())
      .post('/cart/items')
      .set('Authorization', bearer)
      .send({ productId: 1, quantity: 1 })
      .expect(201);
    await app.get(ProductsService).setStock(1, 0);
    await request(app.getHttpServer())
      .post('/orders')
      .set('Authorization', bearer)
      .expect(400);
    const cart = await request(app.getHttpServer())
      .get('/cart')
      .set('Authorization', bearer)
      .expect(200);
    expect(cart.body.items).toHaveLength(1);
    expect((await app.get(ProductsService).findOne(1)).stock).toBe(0);
  });

  it('does not oversell when two users check out the final unit concurrently', async () => {
    const registerLogin = async (email: string) => {
      await request(app.getHttpServer())
        .post('/auth/register')
        .send({
          name: 'Race Customer',
          email,
          password: 'safe-test-password-24',
        })
        .expect(201);
      const login = await request(app.getHttpServer())
        .post('/auth/login')
        .send({ email, password: 'safe-test-password-24' })
        .expect(201);
      return `Bearer ${login.body.accessToken}`;
    };
    const first = await registerLogin('race-first@example.com');
    const second = await registerLogin('race-second@example.com');
    await app.get(ProductsService).setStock(1, 1);
    await Promise.all(
      [first, second].map((authorization) =>
        request(app.getHttpServer())
          .post('/cart/items')
          .set('Authorization', authorization)
          .send({ productId: 1, quantity: 1 })
          .expect(201),
      ),
    );

    const results = await Promise.all(
      [first, second].map((authorization) =>
        request(app.getHttpServer())
          .post('/orders')
          .set('Authorization', authorization),
      ),
    );
    expect(
      results.map((result) => result.status).sort((a, b) => a - b),
    ).toEqual([201, 400]);
    expect((await app.get(ProductsService).findOne(1)).stock).toBe(0);
    expect(await app.get(OrdersService).findAll()).toHaveLength(1);
    const carts = await Promise.all(
      [first, second].map((authorization) =>
        request(app.getHttpServer())
          .get('/cart')
          .set('Authorization', authorization)
          .expect(200),
      ),
    );
    expect(
      carts
        .map((result) => result.body.items.length)
        .sort((a: number, b: number) => a - b),
    ).toEqual([0, 1]);
  });

  it('restores inventory only once when cancellation requests overlap', async () => {
    await request(app.getHttpServer())
      .post('/auth/register')
      .send({
        name: 'Cancel Race',
        email: 'cancel-race@example.com',
        password: 'safe-test-password-24',
      })
      .expect(201);
    const login = await request(app.getHttpServer())
      .post('/auth/login')
      .send({
        email: 'cancel-race@example.com',
        password: 'safe-test-password-24',
      })
      .expect(201);
    const bearer = `Bearer ${login.body.accessToken}`;
    const products = app.get(ProductsService);
    const originalStock = (await products.findOne(1)).stock;
    await request(app.getHttpServer())
      .post('/cart/items')
      .set('Authorization', bearer)
      .send({ productId: 1, quantity: 1 })
      .expect(201);
    const order = await request(app.getHttpServer())
      .post('/orders')
      .set('Authorization', bearer)
      .expect(201);

    const results = await Promise.all(
      Array.from({ length: 2 }, () =>
        request(app.getHttpServer())
          .patch(`/orders/${order.body.id}/cancel`)
          .set('Authorization', bearer),
      ),
    );
    expect(
      results.map((result) => result.status).sort((a, b) => a - b),
    ).toEqual([200, 400]);
    expect((await products.findOne(1)).stock).toBe(originalStock);
    expect(
      (await app.get(OrdersService).findOne(order.body.id, order.body.userId))
        .status,
    ).toBe('cancelled');
  });

  it('sanitizes unexpected service errors and keeps the request identifier', async () => {
    const products = app.get(ProductsService);
    const errorLogs = vi.spyOn(Logger.prototype, 'error');
    const findAll = vi
      .spyOn(products, 'findAll')
      .mockRejectedValue(new Error('internal-test-secret-marker'));
    try {
      const response = await request(app.getHttpServer())
        .get('/products')
        .expect(500);
      expect(response.headers['x-request-id']).toBeTruthy();
      expect(response.body).toMatchObject({
        statusCode: 500,
        code: 'INTERNAL_ERROR',
        message: 'Internal server error',
      });
      expect(JSON.stringify(response.body)).not.toContain(
        'internal-test-secret-marker',
      );
      expect(response.body.requestId).toBe(response.headers['x-request-id']);
      expect(JSON.stringify(errorLogs.mock.calls)).not.toContain(
        'internal-test-secret-marker',
      );
    } finally {
      findAll.mockRestore();
      errorLogs.mockRestore();
    }
  });

  it('limits repeated failed login attempts from the same source', async () => {
    for (let attempt = 0; attempt < 10; attempt += 1) {
      await request(app.getHttpServer())
        .post('/auth/login')
        .send({
          email: 'missing@example.com',
          password: 'not-the-password',
        })
        .expect(401);
    }
    await request(app.getHttpServer())
      .post('/auth/login')
      .send({
        email: 'missing@example.com',
        password: 'not-the-password',
      })
      .expect(429);
  });

  it('allows the configured test administrator to manage categories and products', async () => {
    const login = await request(app.getHttpServer())
      .post('/auth/login')
      .send({
        email: 'admin@example.test',
        password: 'test-only-admin-password-2026',
      })
      .expect(201);
    const bearer = `Bearer ${login.body.accessToken}`;
    const category = await request(app.getHttpServer())
      .post('/categories')
      .set('Authorization', bearer)
      .send({ name: 'Garden' })
      .expect(201);
    expect(category.body.id).toBe(7);
    await request(app.getHttpServer())
      .get('/categories/7')
      .expect(200)
      .expect(({ body }) => expect(body.name).toBe('Garden'));
    const product = await request(app.getHttpServer())
      .post('/products')
      .set('Authorization', bearer)
      .send({
        name: 'Seed Set',
        category: 'Garden',
        price: 3.25,
        stock: 5,
        description: 'Test seeds',
        imageUrl: 'https://example.test/seeds.png',
        isFeatured: false,
      })
      .expect(201);
    await request(app.getHttpServer())
      .put(`/products/${product.body.id}`)
      .set('Authorization', bearer)
      .send({ price: 4.5 })
      .expect(200)
      .expect((response) => expect(response.body.price).toBe(4.5));
    await request(app.getHttpServer())
      .delete(`/products/${product.body.id}`)
      .set('Authorization', bearer)
      .expect(200);
    await request(app.getHttpServer())
      .patch('/categories/7')
      .set('Authorization', bearer)
      .send({ name: 'Gardenia' })
      .expect(200)
      .expect(({ body }) => expect(body.name).toBe('Gardenia'));
    await request(app.getHttpServer())
      .delete('/categories/7')
      .set('Authorization', bearer)
      .expect(200);
    const users = await request(app.getHttpServer())
      .get('/users')
      .set('Authorization', bearer)
      .expect(200);
    expect(users.body[0]).not.toHaveProperty('passwordHash');
    await request(app.getHttpServer())
      .get('/users/1')
      .set('Authorization', bearer)
      .expect(200);
  });

  afterEach(async () => {
    if (app) await app.close();
    for (const [key, value] of Object.entries(savedEnvironment)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  });
});
