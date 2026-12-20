import {
  ConflictException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import {
  randomBytes,
  scrypt as scryptCallback,
  timingSafeEqual,
} from 'node:crypto';
import { promisify } from 'node:util';
import type { UserRole } from '../common/auth.types.js';

const scrypt = promisify(scryptCallback);
export interface UserRecord {
  id: number;
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  active: boolean;
  createdAt: Date;
}

@Injectable()
export class UsersService {
  private readonly users = new Map<number, UserRecord>();
  private nextId = 1;

  async create(
    name: string,
    email: string,
    password: string,
  ): Promise<Omit<UserRecord, 'passwordHash'>> {
    if (this.users.size >= 100_000)
      throw new ConflictException('In-memory user capacity reached');
    const normalizedEmail = email.trim().toLowerCase();
    if (
      [...this.users.values()].some((user) => user.email === normalizedEmail)
    ) {
      throw new ConflictException('An account with this email already exists');
    }
    if (this.users.size >= 100_000)
      throw new ConflictException('In-memory user capacity reached');
    const salt = randomBytes(16);
    const derived = (await scrypt(password, salt, 64)) as Buffer;
    if (
      [...this.users.values()].some((user) => user.email === normalizedEmail)
    ) {
      throw new ConflictException('An account with this email already exists');
    }
    if (this.users.size >= 100_000)
      throw new ConflictException('In-memory user capacity reached');
    const user: UserRecord = {
      id: this.nextId++,
      name: name.trim(),
      email: normalizedEmail,
      passwordHash: `scrypt$${salt.toString('hex')}$${derived.toString('hex')}`,
      role: 'customer',
      active: true,
      createdAt: new Date(),
    };
    this.users.set(user.id, user);
    return this.toPublic(user);
  }

  async createDevelopmentAdmin(
    name: string,
    email: string,
    password: string,
  ): Promise<void> {
    if (this.users.size >= 100_000)
      throw new ConflictException('In-memory user capacity reached');
    const normalizedEmail = email.trim().toLowerCase();
    if (this.findByEmail(normalizedEmail)) return;
    const salt = randomBytes(16);
    const derived = (await scrypt(password, salt, 64)) as Buffer;
    if (this.findByEmail(normalizedEmail)) return;
    if (this.users.size >= 100_000)
      throw new ConflictException('In-memory user capacity reached');
    const user: UserRecord = {
      id: this.nextId++,
      name: name.trim(),
      email: normalizedEmail,
      passwordHash: `scrypt$${salt.toString('hex')}$${derived.toString('hex')}`,
      role: 'admin',
      active: true,
      createdAt: new Date(),
    };
    this.users.set(user.id, user);
  }

  updateName(id: number, name: string): Omit<UserRecord, 'passwordHash'> {
    const user = this.findById(id);
    user.name = name.trim();
    return this.toPublic(user);
  }

  async changePassword(
    id: number,
    currentPassword: string,
    newPassword: string,
  ): Promise<void> {
    const user = this.findById(id);
    if (!(await this.verifyPassword(user, currentPassword))) {
      throw new UnauthorizedException('Current password is incorrect');
    }
    if (
      newPassword.length < 10 ||
      newPassword.length > 128 ||
      newPassword === currentPassword
    ) {
      throw new ConflictException(
        'New password must be 10–128 characters and differ from the current password',
      );
    }
    const salt = randomBytes(16);
    const derived = (await scrypt(newPassword, salt, 64)) as Buffer;
    user.passwordHash = `scrypt$${salt.toString('hex')}$${derived.toString('hex')}`;
  }

  findByEmail(email: string): UserRecord | undefined {
    return [...this.users.values()].find(
      (user) => user.email === email.trim().toLowerCase(),
    );
  }
  findById(id: number): UserRecord {
    const user = this.users.get(id);
    if (!user) throw new NotFoundException('User not found');
    return user;
  }
  verifyPassword(user: UserRecord, password: string): Promise<boolean> {
    return this.checkPassword(user.passwordHash, password);
  }
  async checkPassword(encoded: string, password: string): Promise<boolean> {
    const [, saltHex, hashHex] = encoded.split('$');
    if (!saltHex || !hashHex) return false;
    const expected = Buffer.from(hashHex, 'hex');
    const actual = (await scrypt(
      password,
      Buffer.from(saltHex, 'hex'),
      expected.length,
    )) as Buffer;
    return (
      expected.length === actual.length && timingSafeEqual(expected, actual)
    );
  }
  toPublic(user: UserRecord): Omit<UserRecord, 'passwordHash'> {
    const { passwordHash: _secret, ...safe } = user;
    return { ...safe, createdAt: new Date(safe.createdAt) };
  }
  listPublic(): Omit<UserRecord, 'passwordHash'>[] {
    return [...this.users.values()].map((user) => this.toPublic(user));
  }
}
