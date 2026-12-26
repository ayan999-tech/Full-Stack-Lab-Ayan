import { createHash, randomUUID } from 'node:crypto';
import {
  HttpException,
  Injectable,
  OnModuleInit,
  UnauthorizedException,
} from '@nestjs/common';
import { DataSource } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import type { AuthenticatedUser } from '../common/auth.types.js';
import { AuthSessionEntity, UserEntity } from '../database/entities.js';
import { UsersService } from '../users/users.service.js';
import { jwtRuntimeConfig } from './jwt.config.js';

const DUMMY_PASSWORD_HASH =
  'scrypt$76657264616e742d6d61726b65742d64756d6d792d73616c74$8c3d254158ed899a37b593ce7e4eeb7209c7d408bd47b44bde371e12f01772ffee72c55817e36db57f0338dfa5a7132968d1d2afaa7334c263de2be8c90844a9';
const tokenHash = (token: string) =>
  createHash('sha256').update(token, 'utf8').digest('hex');

@Injectable()
export class AuthService implements OnModuleInit {
  private readonly loginAttempts = new Map<
    string,
    { count: number; resetsAt: number }
  >();
  constructor(
    private readonly users: UsersService,
    private readonly dataSource: DataSource,
    private readonly jwt: JwtService,
  ) {}

  async onModuleInit(): Promise<void> {
    const email = process.env.DEV_ADMIN_EMAIL;
    const password = process.env.DEV_ADMIN_PASSWORD;
    if (process.env.NODE_ENV === 'production' || !email || !password) return;
    if (password.length < 16)
      throw new Error('DEV_ADMIN_PASSWORD must contain at least 16 characters');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      throw new Error('DEV_ADMIN_EMAIL must be a valid email');
    await this.users.createDevelopmentAdmin(
      process.env.DEV_ADMIN_NAME ?? 'Development Administrator',
      email,
      password,
    );
  }

  async register(
    name: string,
    email: string,
    password: string,
    source: string,
  ) {
    this.consumeAttempt(`register:${source}`);
    return this.users.create(name, email, password);
  }

  async login(
    email: string,
    password: string,
    source: string,
  ): Promise<{ accessToken: string; tokenType: 'Bearer'; expiresIn: number }> {
    this.consumeAttempt(`login:${source}`);
    const user = await this.users.findForAuthentication(email);
    const valid = user
      ? await this.users.verifyPassword(user, password)
      : await this.users.checkPassword(DUMMY_PASSWORD_HASH, password);
    if (!user || !user.active || !valid)
      throw new UnauthorizedException('Invalid email or password');
    this.loginAttempts.delete(`login:${source}`);
    await this.dataSource.query(
      `DELETE FROM auth_sessions WHERE id IN (
      SELECT id FROM auth_sessions WHERE expires_at <= $1 OR revoked_at IS NOT NULL
      ORDER BY expires_at ASC LIMIT 500
    )`,
      [new Date()],
    );
    const config = jwtRuntimeConfig();
    const sessionId = randomUUID();
    const accessToken = await this.jwt.signAsync(
      { sid: sessionId, jti: randomUUID() },
      {
        secret: config.secret,
        algorithm: 'HS256',
        issuer: config.issuer,
        audience: config.audience,
        expiresIn: config.accessTtlSeconds,
        subject: String(user.id),
      },
    );
    const expiresAt = new Date(Date.now() + config.accessTtlSeconds * 1000);
    await this.dataSource.transaction(async (manager) => {
      const current = await manager
        .getRepository(UserEntity)
        .createQueryBuilder('user')
        .setLock('pessimistic_read')
        .where('user.id = :id', { id: user.id })
        .getOne();
      if (
        !current ||
        !current.active ||
        current.credentialVersion !== user.credentialVersion
      )
        throw new UnauthorizedException('Invalid email or password');
      await manager.getRepository(AuthSessionEntity).insert({
        id: sessionId,
        userId: user.id,
        tokenHash: tokenHash(accessToken),
        expiresAt,
        revokedAt: null,
      });
    });
    return {
      accessToken,
      tokenType: 'Bearer',
      expiresIn: config.accessTtlSeconds,
    };
  }

  async authenticate(token: string): Promise<AuthenticatedUser | null> {
    try {
      const config = jwtRuntimeConfig();
      const claims = await this.jwt.verifyAsync<{
        sub: string;
        sid: string;
        jti: string;
        exp: number;
      }>(token, {
        secret: config.secret,
        algorithms: ['HS256'],
        issuer: config.issuer,
        audience: config.audience,
      });
      const userId = Number(claims.sub);
      if (
        !Number.isSafeInteger(userId) ||
        userId < 1 ||
        !/^[0-9a-f-]{36}$/i.test(claims.sid) ||
        !/^[0-9a-f-]{36}$/i.test(claims.jti) ||
        !Number.isSafeInteger(claims.exp)
      )
        return null;
      const session = await this.dataSource
        .getRepository(AuthSessionEntity)
        .createQueryBuilder('session')
        .innerJoinAndSelect('session.user', 'user')
        .where('session.id = :id', { id: claims.sid })
        .andWhere('session.user_id = :userId', { userId })
        .andWhere('session.token_hash = :hash', { hash: tokenHash(token) })
        .andWhere('session.revoked_at IS NULL')
        .andWhere('session.expires_at > :now', { now: new Date() })
        .getOne();
      if (!session?.user.active) return null;
      return {
        id: session.user.id,
        name: session.user.name,
        email: session.user.email,
        role: session.user.role,
      };
    } catch {
      return null;
    }
  }

  async logout(token: string): Promise<void> {
    const identity = await this.verifiedSessionIdentity(token);
    if (!identity) return;
    await this.dataSource
      .getRepository(AuthSessionEntity)
      .createQueryBuilder()
      .update()
      .set({ revokedAt: new Date() })
      .where('id = :id AND token_hash = :hash AND revoked_at IS NULL', {
        id: identity.sid,
        hash: tokenHash(token),
      })
      .execute();
  }

  async changePassword(
    userId: number,
    currentPassword: string,
    newPassword: string,
  ): Promise<{ message: string }> {
    await this.users.changePassword(userId, currentPassword, newPassword);
    return { message: 'Password changed; sign in again' };
  }

  private consumeAttempt(key: string): void {
    const now = Date.now();
    for (const [entry, value] of this.loginAttempts)
      if (value.resetsAt <= now) this.loginAttempts.delete(entry);
    const attempt = this.loginAttempts.get(key);
    if (attempt && attempt.resetsAt > now && attempt.count >= 10)
      throw new HttpException('Too many attempts; retry later', 429);
    if (!attempt || attempt.resetsAt <= now) {
      if (this.loginAttempts.size >= 10_000)
        throw new HttpException(
          'Authentication is temporarily unavailable; retry later',
          429,
        );
      this.loginAttempts.set(key, { count: 1, resetsAt: now + 60_000 });
    } else attempt.count += 1;
  }

  private async verifiedSessionIdentity(
    token: string,
  ): Promise<{ sid: string } | null> {
    try {
      const config = jwtRuntimeConfig();
      const claims = await this.jwt.verifyAsync<{ sid: string; jti: string }>(
        token,
        {
          secret: config.secret,
          algorithms: ['HS256'],
          issuer: config.issuer,
          audience: config.audience,
        },
      );
      if (
        !/^[0-9a-f-]{36}$/i.test(claims.sid) ||
        !/^[0-9a-f-]{36}$/i.test(claims.jti)
      )
        return null;
      return { sid: claims.sid };
    } catch {
      return null;
    }
  }
}
