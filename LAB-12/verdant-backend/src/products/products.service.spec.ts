import { BadRequestException, NotFoundException } from '@nestjs/common';
import { ProductsService } from './products.service.js';
import type { CreateProductDto } from './dto/create-product.dto.js';

describe('ProductsService in-memory state', () => {
  let service: ProductsService;
  beforeEach(() => {
    service = new ProductsService();
  });

  it('returns detached records and lists', () => {
    const item = service.findOne(1);
    item.name = 'mutated response';
    service.findAll().pop();
    expect(service.findOne(1).name).toBe('Studio Loop Headphones');
    expect(service.findAll()).toHaveLength(8);
  });

  it('persists only explicitly allowed update fields', () => {
    const malicious = {
      price: 92,
      id: 200,
      createdAt: new Date(0),
    } as unknown as import('./dto/update-product.dto.js').UpdateProductDto;
    const updated = service.update(1, malicious);
    expect(updated.price).toBe(92);
    expect(updated.id).toBe(1);
    expect(updated.createdAt.getTime()).not.toBe(0);
    expect(service.findOne(1).price).toBe(92);
  });

  const validCreate = (category = '  Audio  '): CreateProductDto => ({
    name: '  New product  ',
    category,
    price: 4.25,
    stock: 10,
    description: '  Useful description  ',
    imageUrl: 'https://example.test/product.png',
    isFeatured: false,
  });

  it('covers product creation, category-aware filtering, and missing lookups', () => {
    const created = service.create(validCreate());
    expect(created).toMatchObject({
      id: 9,
      name: 'New product',
      category: 'Audio',
      description: 'Useful description',
      price: 4.25,
      stock: 10,
      isFeatured: false,
    });
    expect(created.createdAt).toBeInstanceOf(Date);
    expect(service.findByCategory('aUdIo').map((item) => item.id)).toContain(9);
    expect(service.findByCategory('missing')).toEqual([]);
    expect(() => service.findOne(999)).toThrow(NotFoundException);
  });

  it('validates every product field and category relationship before creation or update', () => {
    const invalidUpdates: Array<Record<string, unknown>> = [
      { name: ' ' },
      { name: 'n'.repeat(121) },
      { category: ' ' },
      { category: 'c'.repeat(61) },
      { category: 'Unknown' },
      { price: Number.NaN },
      { price: -1 },
      { price: 1_000_000_001 },
      { price: 1.001 },
      { stock: -1 },
      { stock: 1.2 },
      { stock: 1_000_001 },
      { description: ' ' },
      { description: 'd'.repeat(2001) },
      { imageUrl: 'file:///unsafe.png' },
      { isFeatured: 'false' },
    ];
    for (const update of invalidUpdates) {
      expect(() => service.update(1, update as never)).toThrow(
        BadRequestException,
      );
    }
    expect(() => service.create(validCreate('Missing'))).toThrow(
      BadRequestException,
    );
    expect(() => service.update(999, {})).toThrow(NotFoundException);
    expect(() => service.remove(999)).toThrow(NotFoundException);
    expect(() => service.setStock(1, -1)).toThrow(BadRequestException);
    expect(() => service.setStock(1, 1.5)).toThrow(BadRequestException);
    expect(() => service.setStock(1, 1_000_001)).toThrow(BadRequestException);
    expect(() => service.setStock(999, 1)).toThrow(NotFoundException);
    expect(service.setStock(1, 0).stock).toBe(0);
    expect(() => service.remove(1)).not.toThrow();
    expect(() => service.findOne(1)).toThrow(NotFoundException);
  });

  it('applies every supported update and synchronizes added/removed categories', () => {
    const updated = service.update(1, {
      name: '  Better name ',
      category: 'travel',
      price: 123.45,
      stock: 0,
      description: ' Better description ',
      imageUrl: 'https://example.test/new.png',
      isFeatured: false,
    });
    expect(updated).toMatchObject({
      id: 1,
      name: 'Better name',
      category: 'travel',
      price: 123.45,
      stock: 0,
      description: 'Better description',
      imageUrl: 'https://example.test/new.png',
      isFeatured: false,
    });
    service.addCategory('garden');
    expect(() => service.create(validCreate('Garden'))).not.toThrow();
    service.removeCategory('garden');
    expect(() => service.create(validCreate('Garden'))).toThrow(
      BadRequestException,
    );
  });
});
