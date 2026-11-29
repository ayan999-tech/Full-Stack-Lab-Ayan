import {
  HttpException,
  Injectable,
  UnauthorizedException,
  OnModuleInit,
} from '@nestjs/common';
import { randomBytes } from 'node:crypto';
import type { AuthenticatedUser } from '../common/auth.types.js';
import { UsersService } from '../users/users.service.js';

const DUMMY_PASSWORD_HASH =
  'scrypt$76657264616e742d6d61726b65742d64756d6d792d73616c74$8c3d254158ed899a37b593ce7e4eeb7209c7d408bd47b44bde371e12f01772ffee72c55817e36db57f0338dfa5a7132968d1d2afaa7334c263de2be8c90844a9';

@Injectable()
export class AuthService implements OnModuleInit {
  private readonly sessions = new Map<
    string,
    { userId: number; expiresAt: number }
  >();
  private readonly loginAttempts = new Map<
    string,
    { count: number; resetsAt: number }
  >();
  private readonly ttlMs = 60 * 60 * 1000;
  constructor(private readonly users: UsersService) {}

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
    const user = this.users.findByEmail(email);
    const valid = user
      ? await this.users.verifyPassword(user, password)
      : await this.users.checkPassword(DUMMY_PASSWORD_HASH, password);
    if (!user || !user.active || !valid) {
      throw new UnauthorizedException('Invalid email or password');
    }
    this.loginAttempts.delete(`login:${source}`);
    this.pruneExpired();
    if (this.sessions.size >= 10_000)
      throw new HttpException('Too many active sessions; retry later', 429);
    const accessToken = randomBytes(32).toString('base64url');
    this.sessions.set(accessToken, {
      userId: user.id,
      expiresAt: Date.now() + this.ttlMs,
    });
    return { accessToken, tokenType: 'Bearer', expiresIn: this.ttlMs / 1000 };
  }

  async authenticate(token: string): Promise<AuthenticatedUser | null> {
    const session = this.sessions.get(token);
    if (!session) return null;
    if (session.expiresAt <= Date.now()) {
      this.sessions.delete(token);
      return null;
    }
    try {
      const user = this.users.findById(session.userId);
      if (!user.active) {
        this.sessions.delete(token);
        return null;
      }
      return {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      };
    } catch {
      this.sessions.delete(token);
      return null;
    }
  }

  logout(token: string): void {
    this.sessions.delete(token);
  }

  async changePassword(
    userId: number,
    currentPassword: string,
    newPassword: string,
  ): Promise<{ message: string }> {
    await this.users.changePassword(userId, currentPassword, newPassword);
    for (const [token, session] of this.sessions) {
      if (session.userId === userId) this.sessions.delete(token);
    }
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

  private pruneExpired(): void {
    for (const [token, session] of this.sessions) {
      if (session.expiresAt <= Date.now()) this.sessions.delete(token);
    }
  }
}
