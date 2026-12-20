import {
  BadRequestException,
  Injectable,
  type ArgumentMetadata,
  type PipeTransform,
} from '@nestjs/common';
import { CreateProductDto } from '../products/dto/create-product.dto.js';
import { UpdateProductDto } from '../products/dto/update-product.dto.js';
import { ApiProperty } from '@nestjs/swagger';

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);
const text = (value: unknown, min: number, max: number) =>
  typeof value === 'string' &&
  value.trim().length >= min &&
  value.trim().length <= max;
const positiveId = (value: unknown) =>
  Number.isSafeInteger(value) && Number(value) > 0;
const safeHttpUrl = (value: unknown) => {
  if (typeof value !== 'string' || value.length > 2048) return false;
  try {
    const parsed = new URL(value);
    return (
      ['http:', 'https:'].includes(parsed.protocol) &&
      !parsed.username &&
      !parsed.password
    );
  } catch {
    return false;
  }
};

@Injectable()
export class RequestValidationPipe implements PipeTransform {
  transform(value: unknown, metadata: ArgumentMetadata): unknown {
    const type = metadata.metatype;
    if (
      type === Object ||
      type === Array ||
      type === String ||
      type === Number ||
      type === Boolean ||
      !type
    )
      return value;
    if (!isRecord(value))
      throw new BadRequestException('Request body must be an object');
    const allowed = (fields: string[]) => {
      const unknown = Object.keys(value).filter((key) => !fields.includes(key));
      if (unknown.length)
        throw new BadRequestException(
          `Unknown properties: ${unknown.join(', ')}`,
        );
    };
    if (type === CreateProductDto || type === UpdateProductDto) {
      const fields = [
        'name',
        'category',
        'price',
        'stock',
        'description',
        'imageUrl',
        'isFeatured',
      ];
      allowed(fields);
      if (
        type === CreateProductDto &&
        fields.some((field) => !(field in value))
      )
        throw new BadRequestException('All product fields are required');
      if (!Object.keys(value).length)
        throw new BadRequestException('At least one field is required');
      if ('name' in value && !text(value.name, 1, 120))
        throw new BadRequestException(
          'name must be a non-empty string of at most 120 characters',
        );
      if ('category' in value && !text(value.category, 1, 60))
        throw new BadRequestException(
          'category must be a non-empty string of at most 60 characters',
        );
      if (
        'price' in value &&
        (typeof value.price !== 'number' ||
          !Number.isFinite(value.price) ||
          value.price < 0 ||
          value.price > 1_000_000_000 ||
          Math.round(value.price * 100) !== value.price * 100)
      )
        throw new BadRequestException(
          'price must be from 0 to 1000000000 with at most two decimal places',
        );
      if (
        'stock' in value &&
        (!Number.isSafeInteger(value.stock) ||
          Number(value.stock) < 0 ||
          Number(value.stock) > 1000000)
      )
        throw new BadRequestException('stock must be a non-negative integer');
      if ('description' in value && !text(value.description, 1, 2000))
        throw new BadRequestException(
          'description must be a non-empty string of at most 2000 characters',
        );
      if ('imageUrl' in value && !safeHttpUrl(value.imageUrl))
        throw new BadRequestException(
          'imageUrl must be a valid HTTP or HTTPS URL without credentials',
        );
      if ('isFeatured' in value && typeof value.isFeatured !== 'boolean')
        throw new BadRequestException('isFeatured must be a boolean');
      return Object.assign(new type(), value);
    }
    if (type.name === 'RegisterDto') {
      allowed(['name', 'email', 'password']);
      if (
        !text(value.name, 1, 100) ||
        typeof value.email !== 'string' ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.email) ||
        typeof value.password !== 'string' ||
        value.password.length < 10 ||
        value.password.length > 128
      )
        throw new BadRequestException(
          'Provide a valid name, email, and password of at least 10 characters',
        );
    } else if (type.name === 'LoginDto') {
      allowed(['email', 'password']);
      if (
        typeof value.email !== 'string' ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.email) ||
        typeof value.password !== 'string' ||
        !value.password.length
      )
        throw new BadRequestException('Provide a valid email and password');
    } else if (type.name === 'CategoryDto') {
      allowed(['name']);
      if (!text(value.name, 1, 60))
        throw new BadRequestException(
          'name must be a non-empty string of at most 60 characters',
        );
    } else if (type.name === 'CartItemDto') {
      allowed(['productId', 'quantity']);
      if (
        !positiveId(value.productId) ||
        !Number.isSafeInteger(value.quantity) ||
        Number(value.quantity) < 1 ||
        Number(value.quantity) > 100
      )
        throw new BadRequestException(
          'productId must be a positive integer and quantity an integer from 1 to 100',
        );
    } else if (type.name === 'QuantityDto') {
      allowed(['quantity']);
      if (
        !Number.isSafeInteger(value.quantity) ||
        Number(value.quantity) < 1 ||
        Number(value.quantity) > 100
      )
        throw new BadRequestException(
          'quantity must be an integer from 1 to 100',
        );
    } else if (type.name === 'OrderStatusDto') {
      allowed(['status']);
      if (
        !['confirmed', 'processing', 'shipped', 'delivered'].includes(
          String(value.status),
        )
      )
        throw new BadRequestException('Invalid order status');
    } else if (type.name === 'ProfileDto') {
      allowed(['name']);
      if (!text(value.name, 1, 100))
        throw new BadRequestException(
          'name must be a non-empty string of at most 100 characters',
        );
    } else if (type.name === 'ChangePasswordDto') {
      allowed(['currentPassword', 'newPassword']);
      if (
        typeof value.currentPassword !== 'string' ||
        !value.currentPassword.length ||
        typeof value.newPassword !== 'string' ||
        value.newPassword.length < 10 ||
        value.newPassword.length > 128
      ) {
        throw new BadRequestException(
          'Provide the current password and a new password of 10–128 characters',
        );
      }
    } else {
      return value;
    }
    return value;
  }
}

export class RegisterDto {
  @ApiProperty({ minLength: 1, maxLength: 100 }) name!: string;
  @ApiProperty({ format: 'email' }) email!: string;
  @ApiProperty({ minLength: 10, maxLength: 128, writeOnly: true })
  password!: string;
}
export class LoginDto {
  @ApiProperty({ format: 'email' }) email!: string;
  @ApiProperty({ writeOnly: true }) password!: string;
}
export class CategoryDto {
  @ApiProperty({ minLength: 1, maxLength: 60 }) name!: string;
}
export class CartItemDto {
  @ApiProperty({ minimum: 1 }) productId!: number;
  @ApiProperty({ minimum: 1, maximum: 100 }) quantity!: number;
}
export class QuantityDto {
  @ApiProperty({ minimum: 1, maximum: 100 }) quantity!: number;
}
export class OrderStatusDto {
  @ApiProperty({ enum: ['confirmed', 'processing', 'shipped', 'delivered'] })
  status!: string;
}
export class ProfileDto {
  @ApiProperty({ minLength: 1, maxLength: 100 }) name!: string;
}
export class ChangePasswordDto {
  @ApiProperty({ writeOnly: true }) currentPassword!: string;
  @ApiProperty({ minLength: 10, maxLength: 128, writeOnly: true })
  newPassword!: string;
}
