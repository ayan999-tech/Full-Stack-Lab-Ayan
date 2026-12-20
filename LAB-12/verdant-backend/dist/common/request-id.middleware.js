var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
import { randomUUID } from 'node:crypto';
import { Injectable, Logger } from '@nestjs/common';
let RequestIdMiddleware = class RequestIdMiddleware {
    logger = new Logger('HTTP');
    use(request, response, next) {
        const supplied = request.header('x-request-id');
        const requestId = supplied && /^[A-Za-z0-9_-]{1,64}$/.test(supplied)
            ? supplied
            : randomUUID();
        request.requestId = requestId;
        response.setHeader('X-Request-Id', requestId);
        const started = Date.now();
        let logged = false;
        const log = (event) => {
            if (logged)
                return;
            logged = true;
            const path = request.path.replace(/[\r\n]/g, '').slice(0, 200);
            this.logger.log(`${requestId} ${request.method} ${path} ${response.statusCode} ${Date.now() - started}ms ${event}`);
        };
        response.once('finish', () => log('finished'));
        response.once('close', () => {
            if (!response.writableFinished)
                log('closed');
        });
        next();
    }
};
RequestIdMiddleware = __decorate([
    Injectable()
], RequestIdMiddleware);
export { RequestIdMiddleware };
//# sourceMappingURL=request-id.middleware.js.map