import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { bootstrap, isMainModule } from './main.js';
import { databaseOptions } from './database/database.config.js';

describe('application bootstrap', () => {
  it('identifies an executable module and safely handles absent or different paths', () => {
    const mainPath = resolve('app-main.js');
    expect(isMainModule('file:///app/main.js')).toBe(false);
    expect(
      isMainModule(pathToFileURL(mainPath).href, resolve('other-main.js')),
    ).toBe(false);
    expect(isMainModule(pathToFileURL(mainPath).href, mainPath)).toBe(true);
    expect(
      isMainModule(pathToFileURL(mainPath).href, mainPath.slice(0, -3)),
    ).toBe(true);
  });

  it('rejects invalid configuration before creating the Nest application', async () => {
    const original = process.env.PORT;
    process.env.PORT = '70000';
    try {
      await expect(bootstrap()).rejects.toThrow('PORT');
    } finally {
      if (original === undefined) delete process.env.PORT;
      else process.env.PORT = original;
    }
  });

  it('fails closed when test PostgreSQL identity is not configured', async () => {
    const keys = [
      'NODE_ENV',
      'TEST_DB_NAME',
      'TEST_DB_USER',
      'TEST_DB_PASSWORD',
    ];
    const saved = Object.fromEntries(
      keys.map((key) => [key, process.env[key]]),
    );
    process.env.NODE_ENV = 'test';
    for (const key of keys.slice(1)) delete process.env[key];
    try {
      expect(() => databaseOptions()).toThrow('DB_NAME');
    } finally {
      for (const [key, value] of Object.entries(saved)) {
        if (value === undefined) delete process.env[key];
        else process.env[key] = value;
      }
    }
  });
});
