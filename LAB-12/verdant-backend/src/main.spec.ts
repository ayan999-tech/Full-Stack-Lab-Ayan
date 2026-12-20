import { createServer } from 'node:net';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { bootstrap, isMainModule } from './main.js';

async function availablePort(): Promise<number> {
  const server = createServer();
  await new Promise<void>((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', () => resolve());
  });
  const address = server.address();
  if (!address || typeof address === 'string') {
    server.close();
    throw new Error('Could not allocate a local test port');
  }
  await new Promise<void>((resolve, reject) =>
    server.close((error) => (error ? reject(error) : resolve())),
  );
  return address.port;
}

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

  it('starts the production bootstrap on a local port and serves health before shutdown', async () => {
    const keys = [
      'NODE_ENV',
      'HOST',
      'PORT',
      'DEV_ADMIN_EMAIL',
      'DEV_ADMIN_PASSWORD',
      'DEV_ADMIN_NAME',
      'OBSERVE_APP_KEY',
      'OBSERVE_APP_SECRET',
    ];
    const saved = Object.fromEntries(
      keys.map((key) => [key, process.env[key]]),
    );
    const port = await availablePort();
    process.env.NODE_ENV = 'test';
    process.env.HOST = '127.0.0.1';
    process.env.PORT = String(port);
    for (const key of keys.slice(3)) delete process.env[key];
    let app: Awaited<ReturnType<typeof bootstrap>> | undefined;
    try {
      app = await bootstrap();
      const response = await fetch(`http://127.0.0.1:${port}/health`);
      expect(response.status).toBe(200);
      expect(await response.json()).toMatchObject({
        status: 'ok',
        service: 'verdant-backend',
      });
    } finally {
      await app?.close();
      for (const [key, value] of Object.entries(saved)) {
        if (value === undefined) delete process.env[key];
        else process.env[key] = value;
      }
    }
  });
});
