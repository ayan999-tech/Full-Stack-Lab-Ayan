import { randomUUID } from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';
import { Injectable, Logger, type NestMiddleware } from '@nestjs/common';

@Injectable()
export class RequestIdMiddleware implements NestMiddleware {
  private readonly logger = new Logger('HTTP');

  use(
    request: Request & { requestId?: string },
    response: Response,
    next: NextFunction,
  ): void {
    const supplied = request.header('x-request-id');
    const requestId =
      supplied && /^[A-Za-z0-9_-]{1,64}$/.test(supplied)
        ? supplied
        : randomUUID();
    request.requestId = requestId;
    response.setHeader('X-Request-Id', requestId);
    const started = Date.now();
    let logged = false;
    const log = (event: string) => {
      if (logged) return;
      logged = true;
      const path = request.path.replace(/[\r\n]/g, '').slice(0, 200);
      this.logger.log(
        `${requestId} ${request.method} ${path} ${response.statusCode} ${Date.now() - started}ms ${event}`,
      );
    };
    response.once('finish', () => log('finished'));
    response.once('close', () => {
      if (!response.writableFinished) log('closed');
    });
    next();
  }
}
