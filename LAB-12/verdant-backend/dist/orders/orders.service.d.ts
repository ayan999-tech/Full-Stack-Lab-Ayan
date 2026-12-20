import { DataSource, Repository } from 'typeorm';
import { CartService } from '../cart/cart.service.js';
import { OrderEntity } from '../database/entities.js';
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
    private readonly orders;
    private readonly dataSource;
    private readonly cart;
    constructor(orders: Repository<OrderEntity>, dataSource: DataSource, cart: CartService);
    create(userId: number): Promise<Order>;
    findAll(): Promise<Order[]>;
    findMine(userId: number): Promise<Order[]>;
    findOne(id: number, requesterId: number, admin?: boolean): Promise<Order>;
    cancel(id: number, requesterId: number, admin?: boolean): Promise<Order>;
    updateStatus(id: number, status: OrderStatus): Promise<Order>;
    private toCents;
    private decimal;
    private map;
}
