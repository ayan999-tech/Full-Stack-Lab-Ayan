import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { CategoriesService } from './categories.service.js';
import { ProductsService } from '../products/products.service.js';

describe('CategoriesService', () => {
  let products: ProductsService;
  let categories: CategoriesService;
  beforeEach(() => {
    products = new ProductsService();
    categories = new CategoriesService(products);
  });

  it('normalizes duplicate checks and protects categories used by products', () => {
    expect(() => categories.create(' audio ')).toThrow(ConflictException);
    expect(() => categories.remove(1)).toThrow(ConflictException);
    expect(() => categories.update(1, 'Sound')).toThrow(ConflictException);
  });

  it('keeps the product category catalog synchronized with new categories', () => {
    categories.create('Garden');
    const product = products.create({
      name: 'Seed Set',
      category: 'garden',
      price: 3.25,
      stock: 5,
      description: 'Test seeds',
      imageUrl: 'https://example.test/seeds.png',
      isFeatured: false,
    });
    expect(product.category).toBe('garden');
  });

  it('returns detached category values and rejects missing identifiers', () => {
    const list = categories.findAll();
    list[0].name = 'changed externally';
    const one = categories.findOne(1);
    one.name = 'also changed externally';
    expect(categories.findOne(1).name).toBe('Audio');
    expect(() => categories.findOne(99)).toThrow(NotFoundException);
    expect(() => categories.update(99, 'New name')).toThrow(NotFoundException);
    expect(() => categories.remove(99)).toThrow(NotFoundException);
  });

  it('validates names and rejects normalized duplicate creation and updates', () => {
    expect(() => categories.create('')).toThrow(BadRequestException);
    expect(() => categories.create(' '.repeat(5))).toThrow(BadRequestException);
    expect(() => categories.create('c'.repeat(61))).toThrow(
      BadRequestException,
    );
    expect(() => categories.create(' AUDIO ')).toThrow(ConflictException);
    const created = categories.create('Garden');
    expect(created).toEqual({ id: 7, name: 'Garden' });
    expect(() => categories.update(created.id, ' audio ')).toThrow(
      ConflictException,
    );
    expect(() => categories.update(created.id, 'x'.repeat(61))).toThrow(
      BadRequestException,
    );
  });

  it('renames and deletes unused categories while keeping product validation synchronized', () => {
    const garden = categories.create('Garden');
    const renamed = categories.update(garden.id, '  Outdoors  ');
    expect(renamed).toEqual({ id: garden.id, name: 'Outdoors' });
    expect(
      () => (categories.findOne(garden.id).name = 'modified'),
    ).not.toThrow();
    expect(() =>
      products.create({
        name: 'Invalid old category',
        category: 'Garden',
        price: 1,
        stock: 1,
        description: 'Valid description',
        imageUrl: 'https://example.test/item.png',
        isFeatured: false,
      }),
    ).toThrow(BadRequestException);
    expect(() =>
      products.create({
        name: 'Valid new category',
        category: 'Outdoors',
        price: 1,
        stock: 1,
        description: 'Valid description',
        imageUrl: 'https://example.test/item.png',
        isFeatured: false,
      }),
    ).not.toThrow();
    products.remove(9);
    expect(categories.remove(garden.id)).toEqual({
      message: `Category ${garden.id} deleted`,
    });
    expect(() =>
      products.create({
        name: 'Deleted category',
        category: 'Outdoors',
        price: 1,
        stock: 1,
        description: 'Valid description',
        imageUrl: 'https://example.test/item.png',
        isFeatured: false,
      }),
    ).toThrow(BadRequestException);
  });

  it('blocks renaming and deleting a category while products still reference it', () => {
    const garden = categories.create('Garden');
    products.create({
      name: 'Garden item',
      category: 'Garden',
      price: 1,
      stock: 1,
      description: 'Valid description',
      imageUrl: 'https://example.test/item.png',
      isFeatured: false,
    });
    expect(() => categories.update(garden.id, 'Outdoor')).toThrow(
      ConflictException,
    );
    expect(() => categories.remove(garden.id)).toThrow(ConflictException);
    expect(categories.findOne(garden.id).name).toBe('Garden');
  });
});
