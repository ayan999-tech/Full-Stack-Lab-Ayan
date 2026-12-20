import { validateRuntimeConfig } from './runtime-config.js';

describe('validateRuntimeConfig', () => {
  const keys = [
    'NODE_ENV',
    'HOST',
    'PORT',
    'CORS_ORIGINS',
    'DEV_ADMIN_EMAIL',
    'DEV_ADMIN_PASSWORD',
    'DEV_ADMIN_NAME',
    'OBSERVE_APP_KEY',
    'OBSERVE_APP_SECRET',
  ];
  let saved: Record<string, string | undefined>;

  beforeEach(() => {
    saved = Object.fromEntries(keys.map((key) => [key, process.env[key]]));
    for (const key of keys) delete process.env[key];
  });
  afterEach(() => {
    for (const [key, value] of Object.entries(saved)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  });

  it('uses safe local defaults', () => {
    expect(validateRuntimeConfig()).toEqual({
      nodeEnv: 'development',
      host: '127.0.0.1',
      port: 3000,
      corsOrigins: ['http://localhost:3000', 'http://127.0.0.1:3000'],
    });
  });

  it('rejects invalid environment, port, and CORS configuration', () => {
    process.env.NODE_ENV = 'prod';
    expect(() => validateRuntimeConfig()).toThrow('NODE_ENV');
    process.env.NODE_ENV = 'development';
    process.env.PORT = '70000';
    expect(() => validateRuntimeConfig()).toThrow('PORT');
    delete process.env.PORT;
    process.env.CORS_ORIGINS = 'javascript:alert(1)';
    expect(() => validateRuntimeConfig()).toThrow('CORS_ORIGINS');
    delete process.env.CORS_ORIGINS;
    process.env.HOST = 'invalid host';
    expect(() => validateRuntimeConfig()).toThrow('HOST');
  });

  it('rejects incomplete or production development-admin and Observe credentials', () => {
    process.env.DEV_ADMIN_EMAIL = 'admin@example.test';
    expect(() => validateRuntimeConfig()).toThrow('configured together');
    process.env.DEV_ADMIN_PASSWORD = 'test-only-admin-password-2026';
    process.env.NODE_ENV = 'production';
    expect(() => validateRuntimeConfig()).toThrow('not allowed in production');
    delete process.env.DEV_ADMIN_EMAIL;
    delete process.env.DEV_ADMIN_PASSWORD;
    process.env.NODE_ENV = 'development';
    process.env.OBSERVE_APP_KEY = 'key';
    expect(() => validateRuntimeConfig()).toThrow('OBSERVE_APP_KEY');
  });

  it.each(['development', 'test', 'production'] as const)(
    'accepts the supported %s runtime mode and boundary port values',
    (nodeEnv) => {
      process.env.NODE_ENV = nodeEnv;
      process.env.PORT = '1';
      process.env.HOST = 'localhost';
      expect(validateRuntimeConfig()).toMatchObject({
        nodeEnv,
        port: 1,
        host: 'localhost',
      });
      process.env.PORT = '65535';
      expect(validateRuntimeConfig().port).toBe(65535);
    },
  );

  it('rejects empty, malformed, and out-of-range host or port values', () => {
    for (const port of ['', '0', '-1', '1.5', ' 3000', '65536', '1e3']) {
      process.env.PORT = port;
      expect(() => validateRuntimeConfig()).toThrow('PORT');
    }
    delete process.env.PORT;
    for (const host of [
      '',
      'bad host',
      '-bad.example',
      'bad..example',
      'x'.repeat(256),
    ]) {
      process.env.HOST = host;
      expect(() => validateRuntimeConfig()).toThrow('HOST');
    }
  });

  it('accepts valid optional administrator and Observe pairs and parses CORS origins', () => {
    process.env.NODE_ENV = 'development';
    process.env.DEV_ADMIN_EMAIL = 'admin@example.test';
    process.env.DEV_ADMIN_PASSWORD = 'test-only-admin-password-2026';
    process.env.DEV_ADMIN_NAME = 'Local Admin';
    process.env.OBSERVE_APP_KEY = 'synthetic-key';
    process.env.OBSERVE_APP_SECRET = 'synthetic-secret';
    process.env.CORS_ORIGINS =
      ' https://store.example.test ,http://localhost:4200 ';
    expect(validateRuntimeConfig()).toMatchObject({
      corsOrigins: ['https://store.example.test', 'http://localhost:4200'],
    });
  });

  it('rejects invalid administrator, Observe, and CORS values', () => {
    process.env.DEV_ADMIN_EMAIL = 'admin@example.test';
    process.env.DEV_ADMIN_PASSWORD = 'short';
    expect(() => validateRuntimeConfig()).toThrow('at least 16 characters');
    process.env.DEV_ADMIN_PASSWORD = 'test-only-admin-password-2026';
    process.env.DEV_ADMIN_EMAIL = 'invalid';
    expect(() => validateRuntimeConfig()).toThrow('valid email');
    delete process.env.DEV_ADMIN_EMAIL;
    delete process.env.DEV_ADMIN_PASSWORD;
    process.env.OBSERVE_APP_SECRET = 'only-one-side';
    expect(() => validateRuntimeConfig()).toThrow('configured together');
    process.env.OBSERVE_APP_KEY = 'synthetic-key';
    process.env.CORS_ORIGINS = 'https://user:pass@example.test';
    expect(() => validateRuntimeConfig()).toThrow('CORS_ORIGINS');
    process.env.CORS_ORIGINS = 'https://example.test/path';
    expect(() => validateRuntimeConfig()).toThrow('CORS_ORIGINS');
  });
});
