import { DataSource, EntityManager } from 'typeorm';
import { CartEntity, CartItemEntity } from '../database/entities.js';
import type { Product } from '../products/product.entity.js';
export interface CartEntry {
    productId: number;
    quantity: number;
}
export declare class CartService {
    private readonly dataSource;
    constructor(dataSource: DataSource);
    get(userId: number): Promise<{
        items: {
            productId: number;
            quantity: number;
            product: Product | null;
            lineTotal: number;
        }[];
        itemCount: number;
        subtotal: number;
    }>;
    add(userId: number, productId: number, quantity: number): Promise<{
        items: {
            productId: number;
            quantity: number;
            product: Product | null;
            lineTotal: number;
        }[];
        itemCount: number;
        subtotal: number;
    }>;
    update(userId: number, productId: number, quantity: number): Promise<{
        items: {
            productId: number;
            quantity: number;
            product: Product | null;
            lineTotal: number;
        }[];
        itemCount: number;
        subtotal: number;
    }>;
    remove(userId: number, productId: number): Promise<{
        items: {
            productId: number;
            quantity: number;
            product: Product | null;
            lineTotal: number;
        }[];
        itemCount: number;
        subtotal: number;
    }>;
    clear(userId: number): Promise<void>;
    entries(userId: number): Promise<CartEntry[]>;
    lockForCheckout(manager: EntityManager, userId: number): Promise<{
        cart: CartEntity;
        items: CartItemEntity[];
    }>;
    private lockOrCreateCart;
    private lockExistingCart;
    private assertQuantity;
    private cents;
    private mapProduct;
}
