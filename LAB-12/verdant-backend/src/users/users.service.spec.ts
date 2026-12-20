import {
  ConflictException,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { UsersService } from './users.service.js';
import { UserEntity } from '../database/entities.js';

describe('UsersService repository behavior', () => {
  const createdAt = new Date('2026-01-01T00:00:00Z');
  let repository: Record<string, ReturnType<typeof vi.fn>>;
  let dataSource: { transaction: ReturnType<typeof vi.fn> };
  let service: UsersService;
  beforeEach(() => {
    repository = {
      create: vi.fn((value) => ({
        id: 1,
        createdAt,
        credentialVersion: 0,
        ...value,
      })),
      save: vi.fn(async (value) => ({
        ...value,
        id: value.id ?? 1,
        createdAt,
      })),
      findOne: vi.fn(async () => null),
      update: vi.fn(async () => ({ affected: 1 })),
      find: vi.fn(async () => []),
      createQueryBuilder: vi.fn(),
    };
    dataSource = { transaction: vi.fn() };
    service = new UsersService(repository as never, dataSource as never);
  });
  it('normalizes registration email and returns only public fields', async () => {
    const result = await service.create(
      ' Sample ',
      ' USER@Example.test ',
      'secure-password-123',
    );
    expect(repository.create).toHaveBeenCalledWith(
      expect.objectContaining({
        name: 'Sample',
        email: 'user@example.test',
        role: 'customer',
      }),
    );
    expect(result).toMatchObject({
      id: 1,
      email: 'user@example.test',
      role: 'customer',
    });
    expect(result).not.toHaveProperty('passwordHash');
    expect(result).not.toHaveProperty('credentialVersion');
  });
  it('maps database unique conflicts to the established conflict response', async () => {
    repository.save.mockRejectedValueOnce({ code: '23505' });
    await expect(
      service.create('Other', 'same@example.test', 'secure-password-123'),
    ).rejects.toBeInstanceOf(ConflictException);
  });
  it('rejects missing profile targets and preserves scrypt password verification', async () => {
    repository.update.mockResolvedValueOnce({ affected: 0 });
    await expect(service.updateName(999, 'Name')).rejects.toBeInstanceOf(
      NotFoundException,
    );
    const hash = (
      repository.create.mock.calls[0]?.[0] as UserEntity | undefined
    )?.passwordHash;
    const record = await service.create(
      'Hash',
      'hash@example.test',
      'secure-password-123',
    );
    const stored = repository.save.mock.calls[0][0].passwordHash as string;
    expect(await service.checkPassword(stored, 'secure-password-123')).toBe(
      true,
    );
    expect(await service.checkPassword(stored, 'wrong-password')).toBe(false);
    expect(await service.checkPassword('invalid', 'x')).toBe(false);
    expect(hash).toBeUndefined();
    expect(record.name).toBe('Hash');
  });
  it('rejects configured administrator promotion of an existing customer', async () => {
    repository.findOne.mockResolvedValue({ id: 5, role: 'customer' });
    await expect(
      service.createDevelopmentAdmin(
        'Admin',
        'user@example.test',
        'long-admin-password',
      ),
    ).rejects.toBeInstanceOf(ConflictException);
  });
  it('requires the current password before updating credentials', async () => {
    repository.createQueryBuilder.mockReturnValue({
      addSelect: vi.fn().mockReturnThis(),
      where: vi.fn().mockReturnThis(),
      getOne: vi.fn().mockResolvedValue({
        id: 1,
        passwordHash: 'bad',
        credentialVersion: 0,
      }),
    });
    await expect(
      service.changePassword(1, 'wrong', 'new-secure-password'),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });
});
