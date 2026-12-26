import type { INestApplication } from '@nestjs/common';
import { RequestValidationPipe } from './request-validation.pipe.js';
import { validateRuntimeConfig } from './runtime-config.js';

export function configureHttpApplication(app: INestApplication): void {
  const config = validateRuntimeConfig();
  app.useGlobalPipes(new RequestValidationPipe());
  app.enableCors({
    origin: config.corsOrigins,
    credentials: false,
  });
  const express = app.getHttpAdapter().getInstance();
  express.disable('x-powered-by');
  express.use(
    (
      _req: unknown,
      res: { setHeader(name: string, value: string): void },
      next: () => void,
    ) => {
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('X-Frame-Options', 'DENY');
      res.setHeader('Referrer-Policy', 'no-referrer');
      next();
    },
  );
}
