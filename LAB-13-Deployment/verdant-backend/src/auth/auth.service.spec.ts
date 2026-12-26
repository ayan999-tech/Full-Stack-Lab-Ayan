import { createHash } from 'node:crypto';
import { UnauthorizedException } from '@nestjs/common';
import { AuthService } from './auth.service.js';
import { AuthSessionEntity, UserEntity } from '../database/entities.js';

describe('AuthService persistent session boundary', () => {
  function fixture() {
    const user = {
      id: 9,
      name: 'Customer',
      email: 'customer@example.test',
      role: 'customer',
      active: true,
      credentialVersion: 0,
      passwordHash: 'hash',
    };
    const inserted: unknown[] = [];
    const userBuilder = {
      setLock: vi.fn().mockReturnThis(),
      where: vi.fn().mockReturnThis(),
      getOne: vi.fn(async () => user),
    };
    const userRepo = { createQueryBuilder: vi.fn(() => userBuilder) };
    const sessionBuilder = {
      innerJoinAndSelect: vi.fn().mockReturnThis(),
      where: vi.fn().mockReturnThis(),
      andWhere: vi.fn().mockReturnThis(),
      getOne: vi.fn(async () => ({
        revokedAt: null,
        expiresAt: new Date(Date.now() + 1000),
        user,
      })),
    };
    const sessionRepo = {
      createQueryBuilder: vi.fn(() => sessionBuilder),
      insert: vi.fn(async (value) => {
        inserted.push(value);
      }),
    };
    const manager = {
      getRepository: vi.fn((entity: unknown) =>
        entity === AuthSessionEntity
          ? sessionRepo
          : entity === UserEntity
            ? userRepo
            : userRepo,
      ),
    };
    const dataSource = {
      query: vi.fn(async () => []),
      getRepository: vi.fn(() => sessionRepo),
      transaction: vi.fn(
        async (work: (transactionManager: typeof manager) => unknown) =>
          work(manager),
      ),
    };
    const users = {
      findForAuthentication: vi.fn(async () => user),
      verifyPassword: vi.fn(async () => true),
      checkPassword: vi.fn(async () => false),
      create: vi.fn(async () => ({ id: 10 })),
      createDevelopmentAdmin: vi.fn(async () => undefined),
      changePassword: vi.fn(async () => undefined),
    };
    const jwt = {
      signAsync: vi.fn(
        async (payload: { sid: string }) => `jwt.${payload.sid}.signed`,
      ),
      verifyAsync: vi.fn(async (token: string) => ({
        sub: '9',
        sid: token.split('.')[1],
        jti: '12345678-1234-1234-1234-123456789abc',
        exp: Math.floor(Date.now() / 1000) + 900,
      })),
    };
    return {
      auth: new AuthService(users as never, dataSource as never, jwt as never),
      users,
      dataSource,
      user,
      inserted,
      sessionBuilder,
      jwt,
    };
  }
  it('signs a JWT, hashes its persistent binding, and resolves the current identity', async () => {
    const { auth, inserted, jwt } = fixture();
    const session = await auth.login(
      'customer@example.test',
      'password',
      'unit',
    );
    const token = session.accessToken;
    expect(session).toMatchObject({ tokenType: 'Bearer', expiresIn: 900 });
    expect(inserted[0]).toMatchObject({
      userId: 9,
      tokenHash: createHash('sha256').update(token).digest('hex'),
    });
    expect(inserted[0]).not.toHaveProperty('token', token);
    expect(jwt.signAsync).toHaveBeenCalledWith(
      expect.objectContaining({
        sid: expect.any(String),
        jti: expect.any(String),
      }),
      expect.objectContaining({
        algorithm: 'HS256',
        issuer: 'verdant-market',
        audience: 'verdant-market-web',
      }),
    );
    await expect(auth.authenticate(token)).resolves.toMatchObject({
      id: 9,
      role: 'customer',
    });
  });
  it('rejects invalid credentials and does not query sessions', async () => {
    const { auth, users } = fixture();
    users.verifyPassword.mockResolvedValue(false);
    await expect(
      auth.login('customer@example.test', 'bad', 'unit'),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });
  it('rejects malformed tokens and persists logout revocation', async () => {
    const { auth, sessionBuilder, jwt } = fixture();
    await expect(auth.authenticate('not-a-token')).resolves.toBeNull();
    await auth.logout('not-a-token');
    expect(jwt.verifyAsync).toHaveBeenCalledTimes(2);
    expect(sessionBuilder.getOne).not.toHaveBeenCalled();
  });
  it('preserves registration throttling as bounded process-local operational state', async () => {
    const { auth, users } = fixture();
    for (let i = 0; i < 10; i += 1)
      await auth.register(
        `User ${i}`,
        `user${i}@example.test`,
        'long-password-123',
        'source',
      );
    await expect(
      auth.register(
        'Blocked',
        'blocked@example.test',
        'long-password-123',
        'source',
      ),
    ).rejects.toMatchObject({ status: 429 });
    expect(users.create).toHaveBeenCalledTimes(10);
  });
});
