import { OrdersService } from './orders.service.js';
import type { AuthenticatedUser } from '../common/auth.types.js';
import { OrderStatusDto } from '../common/request-validation.pipe.js';
export declare class OrdersController {
    private readonly orders;
    constructor(orders: OrdersService);
    create(user: AuthenticatedUser): Promise<import("./orders.service.js").Order>;
    mine(user: AuthenticatedUser): Promise<import("./orders.service.js").Order[]>;
    all(): Promise<import("./orders.service.js").Order[]>;
    one(user: AuthenticatedUser, id: number): Promise<import("./orders.service.js").Order>;
    cancel(user: AuthenticatedUser, id: number): Promise<import("./orders.service.js").Order>;
    updateStatus(id: number, body: OrderStatusDto): Promise<import("./orders.service.js").Order>;
}
