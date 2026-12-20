import { Module } from '@nestjs/common';
import { UsersModule } from '../users/users.module.js';
import {
  AuthController,
  UserCredentialsController,
} from './auth.controller.js';
import { AuthService } from './auth.service.js';

@Module({
  imports: [UsersModule],
  controllers: [AuthController, UserCredentialsController],
  providers: [AuthService],
  exports: [AuthService],
})
export class AuthModule {}
