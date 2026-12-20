import { ArgumentsHost, ExceptionFilter, NestInterceptor, type CallHandler, type ExecutionContext } from '@nestjs/common';
import { Observable } from 'rxjs';
export declare class RequestTimingInterceptor implements NestInterceptor {
    private readonly logger;
    intercept(context: ExecutionContext, next: CallHandler): Observable<unknown>;
}
export declare class ApiExceptionFilter implements ExceptionFilter {
    private readonly logger;
    catch(exception: unknown, host: ArgumentsHost): void;
}
