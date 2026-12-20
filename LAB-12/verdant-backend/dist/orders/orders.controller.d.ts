import { OrdersService } from './orders.service.js';
import type { AuthenticatedUser } from '../common/auth.types.js';
import { OrderStatusDto } from '../common/request-validation.pipe.js';
export declare class OrdersController {
    private readonly orders;
    constructor(orders: OrdersService);
    create(user: AuthenticatedUser): import("./orders.service.js").Order;
    mine(user: AuthenticatedUser): import("./orders.service.js").Order[];
    all(): import("./orders.service.js").Order[];
    one(user: AuthenticatedUser, id: number): import("./orders.service.js").Order;
    cancel(user: AuthenticatedUser, id: number): import("./orders.service.js").Order;
    updateStatus(id: number, body: OrderStatusDto): import("./orders.service.js").Order;
}
