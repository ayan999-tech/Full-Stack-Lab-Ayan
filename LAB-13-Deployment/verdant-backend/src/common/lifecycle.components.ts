import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  Injectable,
  Logger,
  NestInterceptor,
  type CallHandler,
  type ExecutionContext,
  type HttpException,
} from '@nestjs/common';
import { performance } from 'node:perf_hooks';
import { Observable, finalize, tap } from 'rxjs';
import type { Response } from 'express';
import type { AuthenticatedRequest } from './auth.types.js';

@Injectable()
export class RequestTimingInterceptor implements NestInterceptor {
  private readonly logger = new Logger('RequestTiming');
  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const start = performance.now();
    let failed = false;
    return next.handle().pipe(
      tap({
        error: () => {
          failed = true;
        },
      }),
      finalize(() => {
        const duration = (performance.now() - start).toFixed(2);
        context
          .switchToHttp()
          .getResponse<Response>()
          .setHeader('X-Handler-Duration-Ms', duration);
        this.logger.log(
          `${request.requestId ?? 'unknown'} ${context.getClass().name}.${context.getHandler().name} ${duration}ms ${failed ? 'failed' : 'completed'}`,
        );
      }),
    );
  }
}

@Catch()
export class ApiExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger('ApiException');
  catch(exception: unknown, host: ArgumentsHost): void {
    const http = host.switchToHttp();
    const response = http.getResponse<Response>();
    const request = http.getRequest<AuthenticatedRequest>();
    const status = (exception as HttpException)?.getStatus?.() ?? 500;
    const raw = (exception as HttpException)?.getResponse?.();
    const message =
      status < 500
        ? typeof raw === 'string'
          ? raw
          : typeof raw === 'object' && raw && 'message' in raw
            ? (raw as { message: string | string[] }).message
            : 'Request failed'
        : 'Internal server error';
    if (status >= 500)
      this.logger.error(
        `${request.requestId ?? 'unknown'} Unexpected internal error (${exception instanceof Error ? exception.name : 'unknown error type'})`,
      );
    response.status(status).json({
      statusCode: status,
      code: status >= 500 ? 'INTERNAL_ERROR' : `HTTP_${status}`,
      message,
      requestId: request.requestId,
      path: request.path,
      timestamp: new Date().toISOString(),
    });
  }
}
