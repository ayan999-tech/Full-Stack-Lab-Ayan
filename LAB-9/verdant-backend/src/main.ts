import { NestFactory } from '@nestjs/core';
import { AppModule, ObserveInstrument } from './app.module.js';
import { configureHttpApplication } from './common/configure-http.js';
import { configureOpenApi } from './common/configure-openapi.js';
import { validateRuntimeConfig } from './common/runtime-config.js';
import type { INestApplication } from '@nestjs/common';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export function isMainModule(
  moduleUrl: string,
  executablePath?: string,
): boolean {
  if (!executablePath) return false;
  const modulePath = resolve(fileURLToPath(moduleUrl));
  const executable = resolve(executablePath);
  return modulePath === executable || modulePath === `${executable}.js`;
}

export async function bootstrap(): Promise<INestApplication> {
  const config = validateRuntimeConfig();
  const app = await NestFactory.create(AppModule, {
    instrument: ObserveInstrument,
    bodyParser: true,
  });
  configureHttpApplication(app);
  configureOpenApi(app);
  app.enableShutdownHooks();
  await app.listen(config.port, config.host);
  return app;
}

if (isMainModule(import.meta.url, process.argv[1])) await bootstrap();
