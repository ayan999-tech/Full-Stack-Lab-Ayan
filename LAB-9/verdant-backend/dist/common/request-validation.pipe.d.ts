import { type ArgumentMetadata, type PipeTransform } from '@nestjs/common';
export declare class RequestValidationPipe implements PipeTransform {
    transform(value: unknown, metadata: ArgumentMetadata): unknown;
}
export declare class RegisterDto {
    name: string;
    email: string;
    password: string;
}
export declare class LoginDto {
    email: string;
    password: string;
}
export declare class CategoryDto {
    name: string;
}
export declare class CartItemDto {
    productId: number;
    quantity: number;
}
export declare class QuantityDto {
    quantity: number;
}
export declare class OrderStatusDto {
    status: string;
}
export declare class ProfileDto {
    name: string;
}
export declare class ChangePasswordDto {
    currentPassword: string;
    newPassword: string;
}
