import { ProductsService } from '../products/products.service.js';
export interface CartEntry {
    productId: number;
    quantity: number;
}
export declare class CartService {
    private readonly products;
    private readonly carts;
    constructor(products: ProductsService);
    get(userId: number): {
        items: ({
            productId: number;
            quantity: number;
            product: import("../products/product.entity.js").Product;
            lineTotal: number;
        } | {
            productId: number;
            quantity: number;
            product: null;
            lineTotal: number;
        })[];
        itemCount: number;
        subtotal: number;
    };
    add(userId: number, productId: number, quantity: number): {
        items: ({
            productId: number;
            quantity: number;
            product: import("../products/product.entity.js").Product;
            lineTotal: number;
        } | {
            productId: number;
            quantity: number;
            product: null;
            lineTotal: number;
        })[];
        itemCount: number;
        subtotal: number;
    };
    update(userId: number, productId: number, quantity: number): {
        items: ({
            productId: number;
            quantity: number;
            product: import("../products/product.entity.js").Product;
            lineTotal: number;
        } | {
            productId: number;
            quantity: number;
            product: null;
            lineTotal: number;
        })[];
        itemCount: number;
        subtotal: number;
    };
    remove(userId: number, productId: number): {
        items: ({
            productId: number;
            quantity: number;
            product: import("../products/product.entity.js").Product;
            lineTotal: number;
        } | {
            productId: number;
            quantity: number;
            product: null;
            lineTotal: number;
        })[];
        itemCount: number;
        subtotal: number;
    };
    clear(userId: number): void;
    entries(userId: number): CartEntry[];
}
