import {
  Body,
  CanActivate,
  Controller,
  ExecutionContext,
  Injectable,
  MiddlewareConsumer,
  Module,
  NestInterceptor,
  NestMiddleware,
  NestModule,
  PipeTransform,
  Post,
  RequestMethod,
} from '@nestjs/common';
import type { CallHandler } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import type { NextFunction, Request, Response } from 'express';
import request from 'supertest';
import { tap } from 'rxjs';

const events: string[] = [];

@Injectable()
class TraceMiddleware implements NestMiddleware {
  use(_req: Request, _res: Response, next: NextFunction) {
    events.push('middleware');
    next();
  }
}
@Injectable()
class TraceGuard implements CanActivate {
  canActivate(_context: ExecutionContext) {
    events.push('guard');
    return true;
  }
}
@Injectable()
class TraceInterceptor implements NestInterceptor {
  intercept(_context: ExecutionContext, next: CallHandler) {
    events.push('interceptor:pre');
    return next.handle().pipe(tap(() => events.push('interceptor:post')));
  }
}
@Injectable()
class TracePipe implements PipeTransform {
  transform(value: { value: string }) {
    events.push('pipe');
    return value;
  }
}
@Injectable()
class TraceService {
  run(value: string) {
    events.push('service');
    return { value };
  }
}
@Controller('probe')
class TraceController {
  constructor(private readonly service: TraceService) {}
  @Post()
  handle(@Body(TracePipe) body: { value: string }) {
    events.push('controller');
    return this.service.run(body.value);
  }
}
@Module({
  controllers: [TraceController],
  providers: [
    TraceService,
    TraceMiddleware,
    TraceGuard,
    TraceInterceptor,
    TracePipe,
  ],
})
class TraceModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(TraceMiddleware)
      .forRoutes({ path: 'probe', method: RequestMethod.POST });
  }
}

describe('Nest request lifecycle order (e2e)', () => {
  let app: INestApplication;
  beforeEach(async () => {
    events.length = 0;
    const module = await Test.createTestingModule({
      imports: [TraceModule],
    }).compile();
    app = module.createNestApplication();
    app.useGlobalGuards(new TraceGuard());
    app.useGlobalInterceptors(new TraceInterceptor());
    await app.init();
  });
  afterEach(async () => app.close());

  it('executes middleware, guard, pre-interceptor, pipe, controller, service, post-interceptor', async () => {
    await request(app.getHttpServer())
      .post('/probe')
      .send({ value: 'ok' })
      .expect(201, { value: 'ok' });
    expect(events).toEqual([
      'middleware',
      'guard',
      'interceptor:pre',
      'pipe',
      'controller',
      'service',
      'interceptor:post',
    ]);
  });
});
