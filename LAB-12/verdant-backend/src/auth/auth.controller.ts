import { Body, Controller, Patch, Post, Req } from '@nestjs/common';
import type { Request } from 'express';
import { AuthService } from './auth.service.js';
import { Public } from '../common/auth.decorators.js';
import {
  ChangePasswordDto,
  LoginDto,
  RegisterDto,
} from '../common/request-validation.pipe.js';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { CurrentUser } from '../common/auth.decorators.js';
import type { AuthenticatedUser } from '../common/auth.types.js';

@Controller('auth')
@ApiTags('Authentication')
export class AuthController {
  constructor(private readonly auth: AuthService) {}
  @Public()
  @Post('register')
  register(@Body() body: RegisterDto, @Req() request: Request) {
    return this.auth.register(
      body.name,
      body.email,
      body.password,
      request.ip ?? 'unknown',
    );
  }
  @Public()
  @Post('login')
  login(@Body() body: LoginDto, @Req() request: Request) {
    const source = request.ip ?? 'unknown';
    return this.auth.login(body.email, body.password, source);
  }
  @Post('logout')
  @ApiBearerAuth()
  async logout(@Req() request: Request) {
    await this.auth.logout(request.headers.authorization?.slice(7) ?? '');
    return { message: 'Logged out' };
  }
}

@Controller('users/me')
@ApiTags('Users')
export class UserCredentialsController {
  constructor(private readonly auth: AuthService) {}

  @Patch('password')
  @ApiBearerAuth()
  changePassword(
    @CurrentUser() user: AuthenticatedUser,
    @Body() body: ChangePasswordDto,
  ) {
    return this.auth.changePassword(
      user.id,
      body.currentPassword,
      body.newPassword,
    );
  }
}
