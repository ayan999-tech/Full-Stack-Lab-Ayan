import type { NextFunction, Request, Response } from 'express';
import { type NestMiddleware } from '@nestjs/common';
export declare class RequestIdMiddleware implements NestMiddleware {
    private readonly logger;
    use(request: Request & {
        requestId?: string;
    }, response: Response, next: NextFunction): void;
}
