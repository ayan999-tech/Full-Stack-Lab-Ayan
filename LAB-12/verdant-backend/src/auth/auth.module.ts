import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { UsersModule } from '../users/users.module.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthSessionEntity } from '../database/entities.js';
import {
  AuthController,
  UserCredentialsController,
} from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { jwtRuntimeConfig } from './jwt.config.js';

@Module({
  imports: [
    UsersModule,
    TypeOrmModule.forFeature([AuthSessionEntity]),
    JwtModule.registerAsync({
      useFactory: () => {
        const config = jwtRuntimeConfig();
        return {
          secret: config.secret,
          signOptions: {
            algorithm: 'HS256' as const,
            expiresIn: config.accessTtlSeconds,
            issuer: config.issuer,
            audience: config.audience,
          },
          verifyOptions: {
            algorithms: ['HS256'],
            issuer: config.issuer,
            audience: config.audience,
          },
        };
      },
    }),
  ],
  controllers: [AuthController, UserCredentialsController],
  providers: [AuthService],
  exports: [AuthService],
})
export class AuthModule {}
