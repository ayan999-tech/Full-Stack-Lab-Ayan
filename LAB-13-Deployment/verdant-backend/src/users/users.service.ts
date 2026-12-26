import {
  ConflictException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
  randomBytes,
  scrypt as scryptCallback,
  timingSafeEqual,
} from 'node:crypto';
import { promisify } from 'node:util';
import { DataSource, Repository } from 'typeorm';
import { AuthSessionEntity, UserEntity } from '../database/entities.js';
import type { UserRole } from '../common/auth.types.js';

const scrypt = promisify(scryptCallback);
export type UserRecord = UserEntity;
export interface PublicUser {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  active: boolean;
  createdAt: Date;
}

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(UserEntity)
    private readonly users: Repository<UserEntity>,
    private readonly dataSource: DataSource,
  ) {}

  async create(
    name: string,
    email: string,
    password: string,
  ): Promise<PublicUser> {
    const normalizedEmail = email.trim().toLowerCase();
    const passwordHash = await this.hashPassword(password);
    try {
      const user = this.users.create({
        name: name.trim(),
        email: normalizedEmail,
        passwordHash,
        role: 'customer',
        active: true,
      });
      return this.toPublic(await this.users.save(user));
    } catch (error) {
      if (this.isUniqueViolation(error))
        throw new ConflictException(
          'An account with this email already exists',
        );
      throw error;
    }
  }

  async createDevelopmentAdmin(
    name: string,
    email: string,
    password: string,
  ): Promise<void> {
    const normalizedEmail = email.trim().toLowerCase();
    const existing = await this.findByEmail(normalizedEmail);
    if (existing) {
      if (existing.role !== 'admin')
        throw new ConflictException(
          'Configured administrator email belongs to a customer account',
        );
      return;
    }
    const passwordHash = await this.hashPassword(password);
    try {
      await this.users.save(
        this.users.create({
          name: name.trim(),
          email: normalizedEmail,
          passwordHash,
          role: 'admin',
          active: true,
        }),
      );
    } catch (error) {
      if (!this.isUniqueViolation(error)) throw error;
      const raced = await this.findByEmail(normalizedEmail);
      if (!raced || raced.role !== 'admin')
        throw new ConflictException(
          'Configured administrator email belongs to a customer account',
        );
    }
  }

  async updateName(id: number, name: string): Promise<PublicUser> {
    const result = await this.users.update({ id }, { name: name.trim() });
    if (!result.affected) throw new NotFoundException('User not found');
    return this.toPublic(await this.findById(id));
  }

  async findByEmail(email: string): Promise<UserEntity | undefined> {
    return (
      (await this.users.findOne({
        where: { email: email.trim().toLowerCase() },
      })) ?? undefined
    );
  }

  async findForAuthentication(email: string): Promise<UserEntity | undefined> {
    return (
      (await this.users
        .createQueryBuilder('user')
        .addSelect('user.passwordHash')
        .where('user.email = :email', { email: email.trim().toLowerCase() })
        .getOne()) ?? undefined
    );
  }

  async findById(id: number): Promise<UserEntity> {
    const user = await this.users.findOne({ where: { id } });
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  async verifyPassword(user: UserEntity, password: string): Promise<boolean> {
    const selected = user.passwordHash
      ? user
      : await this.findForAuthentication(user.email);
    return (
      !!selected?.passwordHash &&
      this.checkPassword(selected.passwordHash, password)
    );
  }

  async checkPassword(encoded: string, password: string): Promise<boolean> {
    const [, saltHex, hashHex] = encoded.split('$');
    if (!saltHex || !hashHex) return false;
    try {
      const expected = Buffer.from(hashHex, 'hex');
      const actual = (await scrypt(
        password,
        Buffer.from(saltHex, 'hex'),
        expected.length,
      )) as Buffer;
      return (
        expected.length === actual.length && timingSafeEqual(expected, actual)
      );
    } catch {
      return false;
    }
  }

  async changePassword(
    id: number,
    currentPassword: string,
    newPassword: string,
  ): Promise<void> {
    const initial = await this.findForAuthenticationById(id);
    if (
      !initial ||
      !(await this.checkPassword(initial.passwordHash, currentPassword))
    )
      throw new UnauthorizedException('Current password is incorrect');
    if (
      newPassword.length < 10 ||
      newPassword.length > 128 ||
      newPassword === currentPassword
    )
      throw new ConflictException(
        'New password must be 10–128 characters and differ from the current password',
      );
    const newHash = await this.hashPassword(newPassword);
    await this.dataSource.transaction(async (manager) => {
      const repo = manager.getRepository(UserEntity);
      const locked = await repo
        .createQueryBuilder('user')
        .setLock('pessimistic_write')
        .addSelect('user.passwordHash')
        .where('user.id = :id', { id })
        .getOne();
      if (!locked) throw new NotFoundException('User not found');
      if (
        locked.credentialVersion !== initial.credentialVersion ||
        locked.passwordHash !== initial.passwordHash
      )
        throw new UnauthorizedException('Current password is incorrect');
      locked.passwordHash = newHash;
      locked.credentialVersion += 1;
      await repo.save(locked);
      await manager
        .getRepository(AuthSessionEntity)
        .createQueryBuilder()
        .update()
        .set({ revokedAt: new Date() })
        .where('user_id = :id AND revoked_at IS NULL', { id })
        .execute();
    });
  }

  async listPublic(): Promise<PublicUser[]> {
    return (await this.users.find({ order: { id: 'ASC' } })).map((user) =>
      this.toPublic(user),
    );
  }

  toPublic(user: UserEntity): PublicUser {
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      active: user.active,
      createdAt: user.createdAt,
    };
  }

  private async findForAuthenticationById(
    id: number,
  ): Promise<UserEntity | null> {
    return this.users
      .createQueryBuilder('user')
      .addSelect('user.passwordHash')
      .where('user.id = :id', { id })
      .getOne();
  }
  private async hashPassword(password: string): Promise<string> {
    const salt = randomBytes(16);
    const derived = (await scrypt(password, salt, 64)) as Buffer;
    return `scrypt$${salt.toString('hex')}$${derived.toString('hex')}`;
  }
  private isUniqueViolation(error: unknown): boolean {
    return (
      !!error &&
      typeof error === 'object' &&
      'code' in error &&
      (error as { code?: string }).code === '23505'
    );
  }
}
