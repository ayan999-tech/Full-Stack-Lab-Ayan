import 'reflect-metadata';
import { ForbiddenException, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AuthenticationGuard, RolesGuard } from './auth.guards.js';
import { IS_PUBLIC_KEY, ROLES_KEY } from './auth.decorators.js';
import type { AuthenticatedRequest } from './auth.types.js';
import type { AuthService } from '../auth/auth.service.js';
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
  it('permits public routes and rejects missing/invalid persistent sessions', async () => {
    const reflector = new Reflector();
    const publicHandler = () => {};
    Reflect.defineMetadata(IS_PUBLIC_KEY, true, publicHandler);
    const auth = {
      authenticate: vi.fn(async () => null),
    } as unknown as AuthService;
    const guard = new AuthenticationGuard(reflector, auth);
    await expect(guard.canActivate(context({}, publicHandler))).resolves.toBe(
      true,
    );
    await expect(
      guard.canActivate(context({ headers: {} })),
    ).rejects.toBeInstanceOf(UnauthorizedException);
    await expect(
      guard.canActivate(context({ headers: { authorization: 'Bearer bad' } })),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });
  it('attaches the database-resolved identity', async () => {
    const user = {
      id: 2,
      name: 'Customer',
      email: 'customer@example.test',
      role: 'customer' as const,
    };
    const auth = {
      authenticate: vi.fn(async () => user),
    } as unknown as AuthService;
    const request: Partial<AuthenticatedRequest> = {
      headers: { authorization: 'Bearer token' },
    };
    await expect(
      new AuthenticationGuard(new Reflector(), auth).canActivate(
        context(request),
      ),
    ).resolves.toBe(true);
    expect(request.user).toEqual(user);
  });
  it('enforces roles from attached identity', () => {
    const handler = () => {};
    Reflect.defineMetadata(ROLES_KEY, ['admin'], handler);
    const guard = new RolesGuard(new Reflector());
    expect(
      guard.canActivate(
        context(
          {
            user: {
              id: 1,
              name: 'Admin',
              email: 'a@example.test',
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
              email: 'c@example.test',
              role: 'customer',
            },
          },
          handler,
        ),
      ),
    ).toThrow(ForbiddenException);
  });
});
