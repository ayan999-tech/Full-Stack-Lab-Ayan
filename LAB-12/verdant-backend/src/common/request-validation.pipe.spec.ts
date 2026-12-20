import { BadRequestException } from '@nestjs/common';
import type { ArgumentMetadata, Type } from '@nestjs/common';
import { CreateProductDto } from '../products/dto/create-product.dto.js';
import { UpdateProductDto } from '../products/dto/update-product.dto.js';
import { RequestValidationPipe } from './request-validation.pipe.js';
import { PositiveIntPipe } from './positive-int.pipe.js';
import {
  CartItemDto,
  CategoryDto,
  ChangePasswordDto,
  LoginDto,
  OrderStatusDto,
  ProfileDto,
  QuantityDto,
  RegisterDto,
} from './request-validation.pipe.js';

describe('request validation and identifier pipes', () => {
  const validation = new RequestValidationPipe();
  const metadata: ArgumentMetadata = {
    type: 'body',
    metatype: CreateProductDto,
    data: undefined,
  };
  const valid = {
    name: 'Test product',
    category: 'Audio',
    price: 12.5,
    stock: 4,
    description: 'A test product',
    imageUrl: 'https://example.test/item.png',
    isFeatured: false,
  };

  it('transforms valid product data and rejects mass-assigned fields', () => {
    expect(validation.transform(valid, metadata)).toBeInstanceOf(
      CreateProductDto,
    );
    expect(() => validation.transform({ ...valid, id: 900 }, metadata)).toThrow(
      BadRequestException,
    );
  });

  it('rejects invalid prices and unsupported URL schemes', () => {
    expect(() =>
      validation.transform({ ...valid, price: '12.50' }, metadata),
    ).toThrow(BadRequestException);
    expect(() =>
      validation.transform(
        { ...valid, imageUrl: 'javascript:alert(1)' },
        metadata,
      ),
    ).toThrow(BadRequestException);
  });

  it('parses only positive safe integer route identifiers', () => {
    const pipe = new PositiveIntPipe();
    expect(pipe.transform('42')).toBe(42);
    expect(() => pipe.transform('1.5')).toThrow(BadRequestException);
    expect(() => pipe.transform('9007199254740992')).toThrow(
      BadRequestException,
    );
  });

  const metadataFor = (metatype: Type): ArgumentMetadata => ({
    type: 'body',
    metatype,
    data: undefined,
  });
  const register = {
    name: 'Customer',
    email: 'customer@example.test',
    password: 'long-enough-password',
  };
  const login = { email: register.email, password: 'x' };

  it('rejects non-object bodies and passes through explicit primitive metadata', () => {
    for (const value of [null, undefined, [], 'text', 1]) {
      expect(() =>
        validation.transform(value, metadataFor(RegisterDto)),
      ).toThrow(BadRequestException);
    }
    expect(validation.transform(null, metadataFor(Object))).toBeNull();
    expect(validation.transform([], metadataFor(Array))).toEqual([]);
    expect(validation.transform('x', metadataFor(String))).toBe('x');
    expect(validation.transform(1, metadataFor(Number))).toBe(1);
    expect(validation.transform(false, metadataFor(Boolean))).toBe(false);
    expect(validation.transform({ any: true }, { type: 'body' })).toEqual({
      any: true,
    });
  });

  it('validates product create completeness, update omission, nulls, lengths, and every writable value', () => {
    const createMeta = metadataFor(CreateProductDto);
    const updateMeta = metadataFor(UpdateProductDto);
    const { stock: _omittedStock, ...incompleteProduct } = valid;
    expect(() => validation.transform(incompleteProduct, createMeta)).toThrow(
      'All product fields are required',
    );
    expect(() => validation.transform({}, updateMeta)).toThrow(
      'At least one field is required',
    );
    expect(validation.transform({ price: 0 }, updateMeta)).toBeInstanceOf(
      UpdateProductDto,
    );
    expect(
      validation.transform({ stock: 1_000_000 }, updateMeta),
    ).toBeInstanceOf(UpdateProductDto);
    expect(
      validation.transform({ name: 'n'.repeat(120) }, updateMeta),
    ).toBeInstanceOf(UpdateProductDto);
    expect(
      validation.transform({ description: 'd'.repeat(2000) }, updateMeta),
    ).toBeInstanceOf(UpdateProductDto);

    const invalidFields: Array<[string, unknown]> = [
      ['name', null],
      ['name', '  '],
      ['name', 'n'.repeat(121)],
      ['category', ''],
      ['category', 'c'.repeat(61)],
      ['price', -0.01],
      ['price', Number.POSITIVE_INFINITY],
      ['price', 1.001],
      ['price', 1_000_000_000.01],
      ['stock', -1],
      ['stock', 1.2],
      ['stock', 1_000_001],
      ['stock', Number.MAX_SAFE_INTEGER + 1],
      ['description', null],
      ['description', ' '.repeat(2)],
      ['description', 'd'.repeat(2001)],
      ['imageUrl', 'ftp://example.test/item.png'],
      ['imageUrl', 'https://user:pass@example.test/item.png'],
      ['imageUrl', 'https://' + 'x'.repeat(2048)],
      ['isFeatured', 'false'],
    ];
    for (const [field, value] of invalidFields) {
      expect(() =>
        validation.transform({ [field]: value }, updateMeta),
      ).toThrow(BadRequestException);
    }
    expect(() => validation.transform({ ...valid, id: 1 }, createMeta)).toThrow(
      'Unknown properties',
    );
  });

  it('validates registration and login required fields, types, bounds, and allow-lists', () => {
    const registerMeta = metadataFor(RegisterDto);
    const loginMeta = metadataFor(LoginDto);
    expect(validation.transform(register, registerMeta)).toEqual(register);
    expect(
      validation.transform(
        { ...register, name: 'n'.repeat(100), password: 'p'.repeat(128) },
        registerMeta,
      ),
    ).toBeTruthy();
    const invalidRegistrations = [
      {},
      { ...register, name: null },
      { ...register, name: '   ' },
      { ...register, name: 'n'.repeat(101) },
      { ...register, email: 'bad-email' },
      { ...register, email: 'a@b.c d' },
      { ...register, password: 'short' },
      { ...register, password: 'p'.repeat(129) },
      { ...register, role: 'admin' },
    ];
    for (const body of invalidRegistrations) {
      expect(() => validation.transform(body, registerMeta)).toThrow(
        BadRequestException,
      );
    }
    expect(validation.transform(login, loginMeta)).toEqual(login);
    for (const body of [
      {},
      { email: 'bad', password: 'x' },
      { email: register.email, password: '' },
      { email: register.email, password: 1 },
      { ...login, extra: true },
    ]) {
      expect(() => validation.transform(body, loginMeta)).toThrow(
        BadRequestException,
      );
    }
  });

  it('validates category, cart quantity, order status, profile, and password DTOs', () => {
    expect(
      validation.transform({ name: 'c'.repeat(60) }, metadataFor(CategoryDto)),
    ).toEqual({ name: 'c'.repeat(60) });
    for (const body of [
      {},
      { name: ' ' },
      { name: 'c'.repeat(61) },
      { name: 'ok', id: 1 },
    ]) {
      expect(() =>
        validation.transform(body, metadataFor(CategoryDto)),
      ).toThrow(BadRequestException);
    }

    expect(
      validation.transform(
        { productId: Number.MAX_SAFE_INTEGER, quantity: 100 },
        metadataFor(CartItemDto),
      ),
    ).toMatchObject({ productId: Number.MAX_SAFE_INTEGER, quantity: 100 });
    for (const body of [
      {},
      { productId: 0, quantity: 1 },
      { productId: 1.5, quantity: 1 },
      { productId: Number.MAX_SAFE_INTEGER + 1, quantity: 1 },
      { productId: 1, quantity: 0 },
      { productId: 1, quantity: 1.2 },
      { productId: 1, quantity: 101 },
      { productId: 1, quantity: 1, price: 1 },
    ]) {
      expect(() =>
        validation.transform(body, metadataFor(CartItemDto)),
      ).toThrow(BadRequestException);
    }
    expect(
      validation.transform({ quantity: 1 }, metadataFor(QuantityDto)),
    ).toEqual({
      quantity: 1,
    });
    expect(() =>
      validation.transform({ quantity: null }, metadataFor(QuantityDto)),
    ).toThrow(BadRequestException);

    for (const status of ['confirmed', 'processing', 'shipped', 'delivered']) {
      expect(
        validation.transform({ status }, metadataFor(OrderStatusDto)),
      ).toEqual({ status });
    }
    for (const status of ['pending', 'cancelled', null, 4]) {
      expect(() =>
        validation.transform({ status }, metadataFor(OrderStatusDto)),
      ).toThrow(BadRequestException);
    }

    expect(
      validation.transform({ name: 'A name' }, metadataFor(ProfileDto)),
    ).toEqual({ name: 'A name' });
    expect(() =>
      validation.transform({ name: ' '.repeat(2) }, metadataFor(ProfileDto)),
    ).toThrow(BadRequestException);
    expect(
      validation.transform(
        { currentPassword: 'old', newPassword: 'n'.repeat(128) },
        metadataFor(ChangePasswordDto),
      ),
    ).toBeTruthy();
    for (const body of [
      {},
      { currentPassword: '', newPassword: 'long-enough-password' },
      { currentPassword: 'old', newPassword: 'short' },
      { currentPassword: 'old', newPassword: 'p'.repeat(129) },
      {
        currentPassword: 'old',
        newPassword: 'long-enough-password',
        role: 'admin',
      },
    ]) {
      expect(() =>
        validation.transform(body, metadataFor(ChangePasswordDto)),
      ).toThrow(BadRequestException);
    }
  });

  it('passes unknown DTO classes through as objects after the object boundary check', () => {
    class UnrecognizedDto {}
    const body = { value: 'kept' };
    expect(validation.transform(body, metadataFor(UnrecognizedDto))).toBe(body);
  });
});
