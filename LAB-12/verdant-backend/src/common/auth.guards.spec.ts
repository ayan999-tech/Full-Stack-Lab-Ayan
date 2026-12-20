import 'reflect-metadata';
import { UnauthorizedException, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AuthService } from '../auth/auth.service.js';
import { UsersService } from '../users/users.service.js';
import { AuthenticationGuard, RolesGuard } from './auth.guards.js';
import { IS_PUBLIC_KEY, ROLES_KEY } from './auth.decorators.js';
import type { AuthenticatedRequest } from './auth.types.js';
import type { ExecutionContext } from '@nestjs/common';

function context(
  request: Partial<AuthenticatedRequest>,
  handler = () => {},
  controller = class {},
) {
  return {
    getHandler: () => handler,
    getClass: () => controller,
    switchToHttp: () => ({ getRequest: () => request }),
  } as unknown as ExecutionContext;
}

describe('authentication and role guards', () => {
  let reflector: Reflector;
  let auth: AuthService;
  let token: string;
  beforeEach(async () => {
    reflector = new Reflector();
    const users = new UsersService();
    auth = new AuthService(users);
    await auth.register(
      'Guard User',
      'guard@example.test',
      'guard-test-password-2026',
      'guard-test',
    );
    token = (
      await auth.login(
        'guard@example.test',
        'guard-test-password-2026',
        'guard-test',
      )
    ).accessToken;
  });

  it('permits public metadata and protects missing or invalid credentials', async () => {
    const publicHandler = () => {};
    Reflect.defineMetadata(IS_PUBLIC_KEY, true, publicHandler);
    const guard = new AuthenticationGuard(reflector, auth);
    expect(await guard.canActivate(context({}, publicHandler))).toBe(true);
    await expect(
      guard.canActivate(context({ headers: {} })),
    ).rejects.toBeInstanceOf(UnauthorizedException);
    await expect(
      guard.canActivate(
        context({ headers: { authorization: 'Bearer invalid' } }),
      ),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('attaches the identity resolved from a valid session', async () => {
    const request: Partial<AuthenticatedRequest> = {
      headers: { authorization: `Bearer ${token}` },
    };
    const guard = new AuthenticationGuard(reflector, auth);
    expect(await guard.canActivate(context(request))).toBe(true);
    expect(request.user).toMatchObject({
      email: 'guard@example.test',
      role: 'customer',
    });
  });

  it('allows required roles and rejects missing identity or insufficient roles', () => {
    const handler = () => {};
    Reflect.defineMetadata(ROLES_KEY, ['admin'], handler);
    const guard = new RolesGuard(reflector);
    expect(
      guard.canActivate(
        context(
          {
            user: {
              id: 1,
              name: 'Admin',
              email: 'admin@example.test',
              role: 'admin',
            },
          },
          handler,
        ),
      ),
    ).toBe(true);
    expect(() => guard.canActivate(context({}, handler))).toThrow(
      UnauthorizedException,
    );
    expect(() =>
      guard.canActivate(
        context(
          {
            user: {
              id: 2,
              name: 'Customer',
              email: 'customer@example.test',
              role: 'customer',
            },
          },
          handler,
        ),
      ),
    ).toThrow(ForbiddenException);
  });
});
