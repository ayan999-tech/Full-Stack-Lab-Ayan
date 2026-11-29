var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { BadRequestException, Injectable, } from '@nestjs/common';
import { CreateProductDto } from '../products/dto/create-product.dto.js';
import { UpdateProductDto } from '../products/dto/update-product.dto.js';
import { ApiProperty } from '@nestjs/swagger';
const isRecord = (value) => typeof value === 'object' && value !== null && !Array.isArray(value);
const text = (value, min, max) => typeof value === 'string' &&
    value.trim().length >= min &&
    value.trim().length <= max;
const positiveId = (value) => Number.isSafeInteger(value) && Number(value) > 0;
const safeHttpUrl = (value) => {
    if (typeof value !== 'string' || value.length > 2048)
        return false;
    try {
        const parsed = new URL(value);
        return (['http:', 'https:'].includes(parsed.protocol) &&
            !parsed.username &&
            !parsed.password);
    }
    catch {
        return false;
    }
};
let RequestValidationPipe = class RequestValidationPipe {
    transform(value, metadata) {
        const type = metadata.metatype;
        if (type === Object ||
            type === Array ||
            type === String ||
            type === Number ||
            type === Boolean ||
            !type)
            return value;
        if (!isRecord(value))
            throw new BadRequestException('Request body must be an object');
        const allowed = (fields) => {
            const unknown = Object.keys(value).filter((key) => !fields.includes(key));
            if (unknown.length)
                throw new BadRequestException(`Unknown properties: ${unknown.join(', ')}`);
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
            if (type === CreateProductDto &&
                fields.some((field) => !(field in value)))
                throw new BadRequestException('All product fields are required');
            if (!Object.keys(value).length)
                throw new BadRequestException('At least one field is required');
            if ('name' in value && !text(value.name, 1, 120))
                throw new BadRequestException('name must be a non-empty string of at most 120 characters');
            if ('category' in value && !text(value.category, 1, 60))
                throw new BadRequestException('category must be a non-empty string of at most 60 characters');
            if ('price' in value &&
                (typeof value.price !== 'number' ||
                    !Number.isFinite(value.price) ||
                    value.price < 0 ||
                    value.price > 1_000_000_000 ||
                    Math.round(value.price * 100) !== value.price * 100))
                throw new BadRequestException('price must be from 0 to 1000000000 with at most two decimal places');
            if ('stock' in value &&
                (!Number.isSafeInteger(value.stock) ||
                    Number(value.stock) < 0 ||
                    Number(value.stock) > 1000000))
                throw new BadRequestException('stock must be a non-negative integer');
            if ('description' in value && !text(value.description, 1, 2000))
                throw new BadRequestException('description must be a non-empty string of at most 2000 characters');
            if ('imageUrl' in value && !safeHttpUrl(value.imageUrl))
                throw new BadRequestException('imageUrl must be a valid HTTP or HTTPS URL without credentials');
            if ('isFeatured' in value && typeof value.isFeatured !== 'boolean')
                throw new BadRequestException('isFeatured must be a boolean');
            return Object.assign(new type(), value);
        }
        if (type.name === 'RegisterDto') {
            allowed(['name', 'email', 'password']);
            if (!text(value.name, 1, 100) ||
                typeof value.email !== 'string' ||
                !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.email) ||
                typeof value.password !== 'string' ||
                value.password.length < 10 ||
                value.password.length > 128)
                throw new BadRequestException('Provide a valid name, email, and password of at least 10 characters');
        }
        else if (type.name === 'LoginDto') {
            allowed(['email', 'password']);
            if (typeof value.email !== 'string' ||
                !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.email) ||
                typeof value.password !== 'string' ||
                !value.password.length)
                throw new BadRequestException('Provide a valid email and password');
        }
        else if (type.name === 'CategoryDto') {
            allowed(['name']);
            if (!text(value.name, 1, 60))
                throw new BadRequestException('name must be a non-empty string of at most 60 characters');
        }
        else if (type.name === 'CartItemDto') {
            allowed(['productId', 'quantity']);
            if (!positiveId(value.productId) ||
                !Number.isSafeInteger(value.quantity) ||
                Number(value.quantity) < 1 ||
                Number(value.quantity) > 100)
                throw new BadRequestException('productId must be a positive integer and quantity an integer from 1 to 100');
        }
        else if (type.name === 'QuantityDto') {
            allowed(['quantity']);
            if (!Number.isSafeInteger(value.quantity) ||
                Number(value.quantity) < 1 ||
                Number(value.quantity) > 100)
                throw new BadRequestException('quantity must be an integer from 1 to 100');
        }
        else if (type.name === 'OrderStatusDto') {
            allowed(['status']);
            if (!['confirmed', 'processing', 'shipped', 'delivered'].includes(String(value.status)))
                throw new BadRequestException('Invalid order status');
        }
        else if (type.name === 'ProfileDto') {
            allowed(['name']);
            if (!text(value.name, 1, 100))
                throw new BadRequestException('name must be a non-empty string of at most 100 characters');
        }
        else if (type.name === 'ChangePasswordDto') {
            allowed(['currentPassword', 'newPassword']);
            if (typeof value.currentPassword !== 'string' ||
                !value.currentPassword.length ||
                typeof value.newPassword !== 'string' ||
                value.newPassword.length < 10 ||
                value.newPassword.length > 128) {
                throw new BadRequestException('Provide the current password and a new password of 10–128 characters');
            }
        }
        else {
            return value;
        }
        return value;
    }
};
RequestValidationPipe = __decorate([
    Injectable()
], RequestValidationPipe);
export { RequestValidationPipe };
export class RegisterDto {
    name;
    email;
    password;
}
__decorate([
    ApiProperty({ minLength: 1, maxLength: 100 }),
    __metadata("design:type", String)
], RegisterDto.prototype, "name", void 0);
__decorate([
    ApiProperty({ format: 'email' }),
    __metadata("design:type", String)
], RegisterDto.prototype, "email", void 0);
__decorate([
    ApiProperty({ minLength: 10, maxLength: 128, writeOnly: true }),
    __metadata("design:type", String)
], RegisterDto.prototype, "password", void 0);
export class LoginDto {
    email;
    password;
}
__decorate([
    ApiProperty({ format: 'email' }),
    __metadata("design:type", String)
], LoginDto.prototype, "email", void 0);
__decorate([
    ApiProperty({ writeOnly: true }),
    __metadata("design:type", String)
], LoginDto.prototype, "password", void 0);
export class CategoryDto {
    name;
}
__decorate([
    ApiProperty({ minLength: 1, maxLength: 60 }),
    __metadata("design:type", String)
], CategoryDto.prototype, "name", void 0);
export class CartItemDto {
    productId;
    quantity;
}
__decorate([
    ApiProperty({ minimum: 1 }),
    __metadata("design:type", Number)
], CartItemDto.prototype, "productId", void 0);
__decorate([
    ApiProperty({ minimum: 1, maximum: 100 }),
    __metadata("design:type", Number)
], CartItemDto.prototype, "quantity", void 0);
export class QuantityDto {
    quantity;
}
__decorate([
    ApiProperty({ minimum: 1, maximum: 100 }),
    __metadata("design:type", Number)
], QuantityDto.prototype, "quantity", void 0);
export class OrderStatusDto {
    status;
}
__decorate([
    ApiProperty({ enum: ['confirmed', 'processing', 'shipped', 'delivered'] }),
    __metadata("design:type", String)
], OrderStatusDto.prototype, "status", void 0);
export class ProfileDto {
    name;
}
__decorate([
    ApiProperty({ minLength: 1, maxLength: 100 }),
    __metadata("design:type", String)
], ProfileDto.prototype, "name", void 0);
export class ChangePasswordDto {
    currentPassword;
    newPassword;
}
__decorate([
    ApiProperty({ writeOnly: true }),
    __metadata("design:type", String)
], ChangePasswordDto.prototype, "currentPassword", void 0);
__decorate([
    ApiProperty({ minLength: 10, maxLength: 128, writeOnly: true }),
    __metadata("design:type", String)
], ChangePasswordDto.prototype, "newPassword", void 0);
//# sourceMappingURL=request-validation.pipe.js.map