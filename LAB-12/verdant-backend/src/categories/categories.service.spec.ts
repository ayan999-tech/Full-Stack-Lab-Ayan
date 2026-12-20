import { BadRequestException, ConflictException } from '@nestjs/common';
import { CategoriesService } from './categories.service.js';

describe('CategoriesService repository behavior', () => {
  let categories: {
    save: ReturnType<typeof vi.fn>;
    create: ReturnType<typeof vi.fn>;
    find: ReturnType<typeof vi.fn>;
    findOne: ReturnType<typeof vi.fn>;
  };
  let service: CategoriesService;
  beforeEach(() => {
    categories = {
      save: vi.fn(async (v) => ({ id: 7, ...v })),
      create: vi.fn((v) => v),
      find: vi.fn(async () => []),
      findOne: vi.fn(async () => null),
    };
    service = new CategoriesService(
      categories as never,
      {} as never,
      {} as never,
    );
  });
  it('trims and persists names and maps duplicate database conflicts', async () => {
    expect(await service.create('  Home  ')).toEqual({ id: 7, name: 'Home' });
    categories.save.mockRejectedValueOnce({ code: '23505' });
    await expect(service.create('home')).rejects.toBeInstanceOf(
      ConflictException,
    );
  });
  it('preserves DTO name bounds', async () => {
    await expect(service.create('  ')).rejects.toBeInstanceOf(
      BadRequestException,
    );
    await expect(service.create('x'.repeat(61))).rejects.toBeInstanceOf(
      BadRequestException,
    );
  });
  it('returns detached public category mappings', async () => {
    categories.find.mockResolvedValue([{ id: 2, name: 'Travel' }]);
    expect(await service.findAll()).toEqual([{ id: 2, name: 'Travel' }]);
  });
});
