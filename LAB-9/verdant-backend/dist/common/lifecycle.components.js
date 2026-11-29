var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
import { Catch, Injectable, Logger, } from '@nestjs/common';
import { performance } from 'node:perf_hooks';
import { finalize, tap } from 'rxjs';
let RequestTimingInterceptor = class RequestTimingInterceptor {
    logger = new Logger('RequestTiming');
    intercept(context, next) {
        const request = context.switchToHttp().getRequest();
        const start = performance.now();
        let failed = false;
        return next.handle().pipe(tap({
            error: () => {
                failed = true;
            },
        }), finalize(() => {
            const duration = (performance.now() - start).toFixed(2);
            context
                .switchToHttp()
                .getResponse()
                .setHeader('X-Handler-Duration-Ms', duration);
            this.logger.log(`${request.requestId ?? 'unknown'} ${context.getClass().name}.${context.getHandler().name} ${duration}ms ${failed ? 'failed' : 'completed'}`);
        }));
    }
};
RequestTimingInterceptor = __decorate([
    Injectable()
], RequestTimingInterceptor);
export { RequestTimingInterceptor };
let ApiExceptionFilter = class ApiExceptionFilter {
    logger = new Logger('ApiException');
    catch(exception, host) {
        const http = host.switchToHttp();
        const response = http.getResponse();
        const request = http.getRequest();
        const status = exception?.getStatus?.() ?? 500;
        const raw = exception?.getResponse?.();
        const message = status < 500
            ? typeof raw === 'string'
                ? raw
                : typeof raw === 'object' && raw && 'message' in raw
                    ? raw.message
                    : 'Request failed'
            : 'Internal server error';
        if (status >= 500)
            this.logger.error(`${request.requestId ?? 'unknown'} Unexpected internal error (${exception instanceof Error ? exception.name : 'unknown error type'})`);
        response.status(status).json({
            statusCode: status,
            code: status >= 500 ? 'INTERNAL_ERROR' : `HTTP_${status}`,
            message,
            requestId: request.requestId,
            path: request.path,
            timestamp: new Date().toISOString(),
        });
    }
};
ApiExceptionFilter = __decorate([
    Catch()
], ApiExceptionFilter);
export { ApiExceptionFilter };
//# sourceMappingURL=lifecycle.components.js.map