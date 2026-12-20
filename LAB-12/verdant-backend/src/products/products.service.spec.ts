import { BadRequestException, NotFoundException } from '@nestjs/common';
import { ProductsService } from './products.service.js';
import type { ProductEntity } from '../database/entities.js';

describe('ProductsService repository behavior', () => {
  let products: {
    findOne: ReturnType<typeof vi.fn>;
    find: ReturnType<typeof vi.fn>;
  };
  let categories: { createQueryBuilder: ReturnType<typeof vi.fn> };
  let service: ProductsService;
  beforeEach(() => {
    products = {
      findOne: vi.fn(async () => null),
      find: vi.fn(async () => []),
    };
    categories = { createQueryBuilder: vi.fn() };
    service = new ProductsService(
      products as never,
      categories as never,
      {} as never,
    );
  });
  it('maps relational category and NUMERIC price to the established API shape', async () => {
    products.findOne.mockResolvedValue({
      id: 1,
      name: 'Mug',
      category: { name: 'Home' },
      price: '28.00',
      stock: 4,
      description: 'Stoneware',
      imageUrl: 'https://example.test/mug.png',
      isFeatured: true,
      createdAt: new Date(),
    } as ProductEntity);
    await expect(service.findOne(1)).resolves.toMatchObject({
      category: 'Home',
      price: 28,
      stock: 4,
    });
  });
  it('returns not found for missing active products', async () => {
    await expect(service.findOne(999)).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });
  it('rejects invalid money, stock and image input before persistence', async () => {
    await expect(
      service.create({
        name: 'Lamp',
        category: 'Home',
        price: 1.001,
        stock: 1,
        description: 'Lamp',
        imageUrl: 'https://example.test/lamp.png',
        isFeatured: false,
      }),
    ).rejects.toBeInstanceOf(BadRequestException);
    await expect(
      service.create({
        name: 'Lamp',
        category: 'Home',
        price: 12,
        stock: 1000001,
        description: 'Lamp',
        imageUrl: 'https://example.test/lamp.png',
        isFeatured: false,
      }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });
});
