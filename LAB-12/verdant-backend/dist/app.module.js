var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
import { Module, RequestMethod } from '@nestjs/common';
import { APP_FILTER, APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { createObserveModule } from '@nestjs/observe';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { ProductsModule } from './products/products.module.js';
import { CategoriesModule } from './categories/categories.module.js';
import { CartModule } from './cart/cart.module.js';
import { OrdersModule } from './orders/orders.module.js';
import { UsersModule } from './users/users.module.js';
import { AuthModule } from './auth/auth.module.js';
import { AuthenticationGuard, RolesGuard } from './common/auth.guards.js';
import { RequestIdMiddleware } from './common/request-id.middleware.js';
import { ApiExceptionFilter, RequestTimingInterceptor, } from './common/lifecycle.components.js';
import { HealthController } from './health.controller.js';
import { DatabaseModule } from './database/database.module.js';
export const { ObserveModule, ObserveInstrument } = createObserveModule();
let AppModule = class AppModule {
    configure(consumer) {
        consumer
            .apply(RequestIdMiddleware)
            .forRoutes({ path: '{*path}', method: RequestMethod.ALL });
    }
};
AppModule = __decorate([
    Module({
        imports: [
            ObserveModule.forRoot({
                appKey: process.env.OBSERVE_APP_KEY ?? 'YOUR_APP_KEY',
                appSecret: process.env.OBSERVE_APP_SECRET ?? 'YOUR_APP_SECRET',
                serviceId: 'verdant-backend',
            }),
            DatabaseModule,
            ProductsModule,
            CategoriesModule,
            CartModule,
            OrdersModule,
            UsersModule,
            AuthModule,
        ],
        controllers: [AppController, HealthController],
        providers: [
            AppService,
            { provide: APP_GUARD, useClass: AuthenticationGuard },
            { provide: APP_GUARD, useClass: RolesGuard },
            { provide: APP_INTERCEPTOR, useClass: RequestTimingInterceptor },
            { provide: APP_FILTER, useClass: ApiExceptionFilter },
        ],
    })
], AppModule);
export { AppModule };
//# sourceMappingURL=app.module.js.map