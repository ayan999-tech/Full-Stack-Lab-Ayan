import {
  ConflictException,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { UsersService, type UserRecord } from './users.service.js';

describe('UsersService in-memory account state', () => {
  let users: UsersService;

  beforeEach(() => {
    users = new UsersService();
  });

  it('normalizes unique emails and returns detached public records', async () => {
    const created = await users.create(
      '  Sample User  ',
      ' User@Example.test ',
      'secure-user-password',
    );
    expect(created).toMatchObject({
      id: 1,
      name: 'Sample User',
      email: 'user@example.test',
      role: 'customer',
      active: true,
    });
    expect(created).not.toHaveProperty('passwordHash');
    expect(users.findByEmail('USER@example.test')?.id).toBe(1);
    await expect(
      users.create('Other', 'USER@example.test', 'another-password'),
    ).rejects.toThrow(ConflictException);

    const publicUser = users.toPublic(users.findById(created.id));
    publicUser.name = 'mutated copy';
    publicUser.createdAt.setTime(0);
    expect(users.findById(created.id).name).toBe('Sample User');
    expect(users.listPublic()).toHaveLength(1);
    expect(users.listPublic()[0]).not.toHaveProperty('passwordHash');
    expect(() => users.findById(999)).toThrow(NotFoundException);
    expect(users.findByEmail('missing@example.test')).toBeUndefined();
  });

  it('supports controlled administrator initialization and does not duplicate an email', async () => {
    await users.createDevelopmentAdmin(
      'Local Admin',
      'Admin@Example.test',
      'local-admin-password-123',
    );
    expect(users.findByEmail('admin@example.test')?.role).toBe('admin');
    await users.createDevelopmentAdmin(
      'Ignored Duplicate',
      'ADMIN@example.test',
      'unused-admin-password',
    );
    expect(users.listPublic()).toHaveLength(1);
    expect(users.findById(1).name).toBe('Local Admin');
  });

  it('updates profile names without exposing password material', async () => {
    const user = await users.create(
      'Before',
      'profile@example.test',
      'secure-user-password',
    );
    const updated = users.updateName(user.id, '  Updated Name  ');
    expect(updated.name).toBe('Updated Name');
    expect(updated).not.toHaveProperty('passwordHash');
    expect(users.findById(user.id).name).toBe('Updated Name');
    expect(() => users.updateName(999, 'No User')).toThrow(NotFoundException);
  });

  it('verifies password hashes and safely rejects malformed encodings', async () => {
    const user = await users.create(
      'Password User',
      'hash@example.test',
      'secure-user-password',
    );
    const record = users.findById(user.id);
    expect(record.passwordHash).not.toBe('secure-user-password');
    expect(await users.verifyPassword(record, 'secure-user-password')).toBe(
      true,
    );
    expect(await users.verifyPassword(record, 'incorrect-password')).toBe(
      false,
    );
    expect(await users.checkPassword('invalid-hash', 'anything')).toBe(false);
  });

  it('requires the current password and a distinct bounded replacement', async () => {
    const user = await users.create(
      'Password User',
      'change@example.test',
      'old-secure-password',
    );
    await expect(
      users.changePassword(user.id, 'wrong-password', 'new-secure-password'),
    ).rejects.toThrow(UnauthorizedException);
    await expect(
      users.changePassword(
        user.id,
        'old-secure-password',
        'old-secure-password',
      ),
    ).rejects.toThrow(ConflictException);
    await expect(
      users.changePassword(user.id, 'old-secure-password', 'short'),
    ).rejects.toThrow(ConflictException);
    await expect(
      users.changePassword(user.id, 'old-secure-password', 'n'.repeat(129)),
    ).rejects.toThrow(ConflictException);

    await users.changePassword(
      user.id,
      'old-secure-password',
      'new-secure-password',
    );
    expect(
      await users.verifyPassword(
        users.findById(user.id),
        'old-secure-password',
      ),
    ).toBe(false);
    expect(
      await users.verifyPassword(
        users.findById(user.id),
        'new-secure-password',
      ),
    ).toBe(true);
    await expect(
      users.changePassword(999, 'x', 'new-secure-password'),
    ).rejects.toThrow(NotFoundException);
  });

  it('enforces the account ceiling again after asynchronous password hashing', async () => {
    const records = (
      users as unknown as { users: Map<number, UserRecord>; nextId: number }
    ).users;
    const createdAt = new Date();
    for (let id = 1; id < 100_000; id += 1) {
      records.set(id, {
        id,
        name: `Synthetic ${id}`,
        email: `synthetic${id}@example.test`,
        passwordHash: 'not-used-in-capacity-test',
        role: 'customer',
        active: true,
        createdAt,
      });
    }
    const pending = users.create(
      'Final slot',
      'final-slot@example.test',
      'secure-user-password',
    );
    records.set(100_000, {
      id: 100_000,
      name: 'Concurrent account',
      email: 'concurrent@example.test',
      passwordHash: 'not-used-in-capacity-test',
      role: 'customer',
      active: true,
      createdAt,
    });
    await expect(pending).rejects.toThrow(ConflictException);
    await expect(
      users.createDevelopmentAdmin(
        'Over limit',
        'over-limit@example.test',
        'secure-user-password',
      ),
    ).rejects.toThrow(ConflictException);
    expect(records.size).toBe(100_000);
  });
});
