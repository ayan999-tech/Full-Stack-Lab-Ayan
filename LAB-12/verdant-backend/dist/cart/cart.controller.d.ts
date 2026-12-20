import { CartService } from './cart.service.js';
import type { AuthenticatedUser } from '../common/auth.types.js';
import { CartItemDto, QuantityDto } from '../common/request-validation.pipe.js';
export declare class CartController {
    private readonly cart;
    constructor(cart: CartService);
    get(user: AuthenticatedUser): Promise<{
        items: {
            productId: number;
            quantity: number;
            product: import("../products/product.entity.js").Product | null;
            lineTotal: number;
        }[];
        itemCount: number;
        subtotal: number;
    }>;
    add(user: AuthenticatedUser, body: CartItemDto): Promise<{
        items: {
            productId: number;
            quantity: number;
            product: import("../products/product.entity.js").Product | null;
            lineTotal: number;
        }[];
        itemCount: number;
        subtotal: number;
    }>;
    update(user: AuthenticatedUser, id: number, body: QuantityDto): Promise<{
        items: {
            productId: number;
            quantity: number;
            product: import("../products/product.entity.js").Product | null;
            lineTotal: number;
        }[];
        itemCount: number;
        subtotal: number;
    }>;
    remove(user: AuthenticatedUser, id: number): Promise<{
        items: {
            productId: number;
            quantity: number;
            product: import("../products/product.entity.js").Product | null;
            lineTotal: number;
        }[];
        itemCount: number;
        subtotal: number;
    }>;
    clear(user: AuthenticatedUser): Promise<{
        message: string;
    }>;
}
