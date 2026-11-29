import { CartService } from '../cart/cart.service.js';
import { ProductsService } from '../products/products.service.js';
export type OrderStatus = 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
export interface OrderItem {
    productId: number;
    name: string;
    unitPrice: number;
    quantity: number;
    lineTotal: number;
}
export interface Order {
    id: number;
    userId: number;
    items: OrderItem[];
    total: number;
    status: OrderStatus;
    createdAt: Date;
}
export declare class OrdersService {
    private readonly cart;
    private readonly products;
    private readonly orders;
    private nextId;
    constructor(cart: CartService, products: ProductsService);
    create(userId: number): Order;
    findAll(): Order[];
    findMine(userId: number): Order[];
    findOne(id: number, requesterId: number, admin?: boolean): Order;
    cancel(id: number, requesterId: number, admin?: boolean): Order;
    updateStatus(id: number, status: OrderStatus): Order;
    private findProductOrUndefined;
    private copy;
}
