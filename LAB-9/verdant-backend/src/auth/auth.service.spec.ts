import { AuthService } from './auth.service.js';
import { UsersService } from '../users/users.service.js';

describe('AuthService', () => {
  let users: UsersService;
  let auth: AuthService;
  beforeEach(() => {
    users = new UsersService();
    auth = new AuthService(users);
  });

  it('hashes passwords, issues an opaque session, resolves identity, and logs out', async () => {
    const created = await auth.register(
      'A Customer',
      'A@Example.com',
      'secure-example-password',
      'unit',
    );
    expect(created.email).toBe('a@example.com');
    expect(created).not.toHaveProperty('passwordHash');
    const session = await auth.login(
      'a@example.com',
      'secure-example-password',
      'unit',
    );
    expect(await auth.authenticate(session.accessToken)).toMatchObject({
      email: 'a@example.com',
      role: 'customer',
    });
    auth.logout(session.accessToken);
    expect(await auth.authenticate(session.accessToken)).toBeNull();
  });

  it('rejects duplicate registration and generic invalid credentials', async () => {
    await auth.register(
      'First',
      'same@example.com',
      'secure-example-password',
      'unit',
    );
    await expect(
      auth.register(
        'Second',
        'SAME@example.com',
        'secure-example-password',
        'unit',
      ),
    ).rejects.toMatchObject({
      status: 409,
    });
    await expect(
      auth.login('same@example.com', 'wrong-password', 'unit'),
    ).rejects.toMatchObject({
      status: 401,
    });
  });

  it('preserves email uniqueness under overlapping password hashing', async () => {
    const results = await Promise.allSettled([
      auth.register(
        'First',
        'race@example.com',
        'secure-example-password',
        'race-a',
      ),
      auth.register(
        'Second',
        'RACE@example.com',
        'secure-example-password',
        'race-b',
      ),
    ]);
    expect(
      results.filter((result) => result.status === 'fulfilled'),
    ).toHaveLength(1);
    expect(
      results.filter((result) => result.status === 'rejected'),
    ).toHaveLength(1);
    expect(users.listPublic()).toHaveLength(1);
  });

  it('expires sessions immediately at the configured boundary and removes them', async () => {
    const issuedAt = Date.now();
    const clock = vi.spyOn(Date, 'now').mockReturnValue(issuedAt);
    try {
      await auth.register(
        'Expiry User',
        'expiry@example.com',
        'secure-example-password',
        'expiry',
      );
      const session = await auth.login(
        'expiry@example.com',
        'secure-example-password',
        'expiry',
      );
      clock.mockReturnValue(issuedAt + session.expiresIn * 1000 - 1);
      expect(await auth.authenticate(session.accessToken)).not.toBeNull();
      clock.mockReturnValue(issuedAt + session.expiresIn * 1000);
      expect(await auth.authenticate(session.accessToken)).toBeNull();
      expect(await auth.authenticate(session.accessToken)).toBeNull();
    } finally {
      clock.mockRestore();
    }
  });

  it('does not accept a previous process session from a new AuthService', async () => {
    await auth.register(
      'Restart User',
      'restart@example.com',
      'secure-example-password',
      'restart',
    );
    const session = await auth.login(
      'restart@example.com',
      'secure-example-password',
      'restart',
    );
    const restarted = new AuthService(users);
    expect(await restarted.authenticate(session.accessToken)).toBeNull();
  });

  it('limits failures per identity and resets the window at its exact boundary', async () => {
    const startedAt = Date.now();
    const clock = vi.spyOn(Date, 'now').mockReturnValue(startedAt);
    const passwordCheck = vi
      .spyOn(users, 'checkPassword')
      .mockResolvedValue(false);
    try {
      for (let attempt = 0; attempt < 10; attempt += 1) {
        await expect(
          auth.login('absent@example.test', 'incorrect', 'client-a'),
        ).rejects.toMatchObject({ status: 401 });
      }
      await expect(
        auth.login('absent@example.test', 'incorrect', 'client-a'),
      ).rejects.toMatchObject({ status: 429 });
      await expect(
        auth.login('absent@example.test', 'incorrect', 'client-b'),
      ).rejects.toMatchObject({ status: 401 });

      clock.mockReturnValue(startedAt + 59_999);
      await expect(
        auth.login('absent@example.test', 'incorrect', 'client-a'),
      ).rejects.toMatchObject({ status: 429 });
      clock.mockReturnValue(startedAt + 60_000);
      await expect(
        auth.login('absent@example.test', 'incorrect', 'client-a'),
      ).rejects.toMatchObject({ status: 401 });
      const attempts = (
        auth as unknown as {
          loginAttempts: Map<string, { count: number; resetsAt: number }>;
        }
      ).loginAttempts;
      expect(attempts.get('login:client-a')).toMatchObject({
        count: 1,
        resetsAt: startedAt + 120_000,
      });
      expect(attempts.has('login:client-b')).toBe(false);
    } finally {
      passwordCheck.mockRestore();
      clock.mockRestore();
    }
  });

  it('clears login failures after success and rate limits registration independently', async () => {
    await auth.register(
      'Limit User',
      'limit@example.test',
      'secure-example-password',
      'register-client',
    );
    const verify = vi
      .spyOn(users, 'verifyPassword')
      .mockImplementation(
        async (_user, password) => password === 'correct-password',
      );
    try {
      for (let attempt = 0; attempt < 9; attempt += 1) {
        await expect(
          auth.login('limit@example.test', 'wrong-password', 'login-client'),
        ).rejects.toMatchObject({ status: 401 });
      }
      const login = await auth.login(
        'limit@example.test',
        'correct-password',
        'login-client',
      );
      expect(login.accessToken).toBeTruthy();
      for (let attempt = 0; attempt < 10; attempt += 1) {
        await expect(
          auth.login('limit@example.test', 'wrong-password', 'login-client'),
        ).rejects.toMatchObject({ status: 401 });
      }
      await expect(
        auth.login('limit@example.test', 'wrong-password', 'login-client'),
      ).rejects.toMatchObject({ status: 429 });
    } finally {
      verify.mockRestore();
    }

    const create = vi.spyOn(users, 'create').mockResolvedValue({
      id: 55,
      name: 'Synthetic',
      email: 'synthetic@example.test',
      role: 'customer',
      active: true,
      createdAt: new Date(),
    });
    try {
      for (let attempt = 0; attempt < 10; attempt += 1) {
        await auth.register(
          `Synthetic ${attempt}`,
          `synthetic${attempt}@example.test`,
          'long-enough-password',
          'register-rate-client',
        );
      }
      await expect(
        auth.register(
          'Blocked',
          'blocked@example.test',
          'long-enough-password',
          'register-rate-client',
        ),
      ).rejects.toMatchObject({ status: 429 });
      expect(create).toHaveBeenCalledTimes(10);
    } finally {
      create.mockRestore();
    }
  });

  it('rejects disabled accounts for login and invalidates their existing session', async () => {
    await auth.register(
      'Disabled',
      'disabled@example.test',
      'secure-example-password',
      'disabled',
    );
    const session = await auth.login(
      'disabled@example.test',
      'secure-example-password',
      'disabled',
    );
    users.findByEmail('disabled@example.test')!.active = false;
    await expect(
      auth.login('disabled@example.test', 'secure-example-password', 'again'),
    ).rejects.toMatchObject({ status: 401 });
    expect(await auth.authenticate(session.accessToken)).toBeNull();
    expect(await auth.authenticate(session.accessToken)).toBeNull();
  });

  it('initializes development administrators only with valid non-production settings', async () => {
    const keys = [
      'NODE_ENV',
      'DEV_ADMIN_EMAIL',
      'DEV_ADMIN_PASSWORD',
      'DEV_ADMIN_NAME',
    ];
    const saved = Object.fromEntries(
      keys.map((key) => [key, process.env[key]]),
    );
    try {
      process.env.NODE_ENV = 'production';
      process.env.DEV_ADMIN_EMAIL = 'admin@example.test';
      process.env.DEV_ADMIN_PASSWORD = 'test-only-admin-password';
      await auth.onModuleInit();
      expect(users.findByEmail('admin@example.test')).toBeUndefined();

      process.env.NODE_ENV = 'test';
      process.env.DEV_ADMIN_PASSWORD = 'short';
      await expect(auth.onModuleInit()).rejects.toThrow(
        'at least 16 characters',
      );
      process.env.DEV_ADMIN_PASSWORD = 'test-only-admin-password';
      process.env.DEV_ADMIN_EMAIL = 'bad email';
      await expect(auth.onModuleInit()).rejects.toThrow('valid email');

      process.env.DEV_ADMIN_EMAIL = 'admin@example.test';
      process.env.DEV_ADMIN_NAME = 'Configured Admin';
      await auth.onModuleInit();
      expect(users.findByEmail('admin@example.test')).toMatchObject({
        name: 'Configured Admin',
        role: 'admin',
      });
      await auth.onModuleInit();
      expect(users.listPublic()).toHaveLength(1);
    } finally {
      for (const [key, value] of Object.entries(saved)) {
        if (value === undefined) delete process.env[key];
        else process.env[key] = value;
      }
    }
  });

  it('keeps authentication tracking bounded and prunes expired attempts and sessions', async () => {
    const now = Date.now();
    const clock = vi.spyOn(Date, 'now').mockReturnValue(now);
    const attempts = (
      auth as unknown as {
        loginAttempts: Map<string, { count: number; resetsAt: number }>;
      }
    ).loginAttempts;
    const passwordCheck = vi
      .spyOn(users, 'checkPassword')
      .mockResolvedValue(false);
    try {
      for (let index = 0; index < 10_000; index += 1) {
        attempts.set(`expired-${index}`, { count: 1, resetsAt: now });
      }
      await expect(
        auth.login('absent@example.test', 'irrelevant', 'new-identity'),
      ).rejects.toMatchObject({ status: 401 });
      expect([...attempts.keys()]).toEqual(['login:new-identity']);

      attempts.clear();
      for (let index = 0; index < 10_000; index += 1) {
        attempts.set(`active-${index}`, { count: 1, resetsAt: now + 60_000 });
      }
      await expect(
        auth.login('absent@example.test', 'irrelevant', 'new-identity'),
      ).rejects.toMatchObject({ status: 429 });
      expect(attempts.size).toBe(10_000);
    } finally {
      passwordCheck.mockRestore();
      clock.mockRestore();
    }
  });

  it('prunes expired sessions before admitting a new session and enforces the session bound', async () => {
    await auth.register(
      'Session Bound',
      'session-bound@example.test',
      'secure-example-password',
      'register-session-bound',
    );
    const sessions = (
      auth as unknown as {
        sessions: Map<string, { userId: number; expiresAt: number }>;
      }
    ).sessions;
    const userId = users.findByEmail('session-bound@example.test')!.id;
    const now = Date.now();
    const clock = vi.spyOn(Date, 'now').mockReturnValue(now);
    const verify = vi.spyOn(users, 'verifyPassword').mockResolvedValue(true);
    try {
      sessions.set('expired-session', { userId, expiresAt: now });
      const admitted = await auth.login(
        'session-bound@example.test',
        'unused-by-mock',
        'session-client',
      );
      expect(sessions.has('expired-session')).toBe(false);
      expect(await auth.authenticate(admitted.accessToken)).not.toBeNull();

      sessions.clear();
      for (let index = 0; index < 10_000; index += 1) {
        sessions.set(`active-${index}`, {
          userId,
          expiresAt: now + 60_000,
        });
      }
      await expect(
        auth.login(
          'session-bound@example.test',
          'unused-by-mock',
          'session-client',
        ),
      ).rejects.toMatchObject({ status: 429 });
      expect(sessions.size).toBe(10_000);
    } finally {
      verify.mockRestore();
      clock.mockRestore();
    }
  });
});
