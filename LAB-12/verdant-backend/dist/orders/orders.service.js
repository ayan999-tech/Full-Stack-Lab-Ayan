var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { BadRequestException, ConflictException, ForbiddenException, Injectable, NotFoundException, } from '@nestjs/common';
import { CartService } from '../cart/cart.service.js';
import { ProductsService } from '../products/products.service.js';
import { MAX_PRODUCT_STOCK } from '../products/product.entity.js';
let OrdersService = class OrdersService {
    cart;
    products;
    orders = [];
    nextId = 1;
    constructor(cart, products) {
        this.cart = cart;
        this.products = products;
    }
    create(userId) {
        if (this.orders.length >= 100_000)
            throw new BadRequestException('In-memory order capacity reached');
        const entries = this.cart.entries(userId);
        if (!entries.length)
            throw new BadRequestException('Cannot place an order with an empty cart');
        const snapshots = entries.map((entry) => {
            const product = this.products.findOne(entry.productId);
            if (product.stock < entry.quantity)
                throw new BadRequestException(`Insufficient stock for ${product.name}`);
            const cents = Math.round(product.price * 100);
            return {
                productId: product.id,
                name: product.name,
                unitPrice: cents / 100,
                quantity: entry.quantity,
                lineTotal: (cents * entry.quantity) / 100,
            };
        });
        for (const entry of entries) {
            const product = this.products.findOne(entry.productId);
            this.products.setStock(product.id, product.stock - entry.quantity);
        }
        const order = {
            id: this.nextId++,
            userId,
            items: snapshots.map((item) => ({ ...item })),
            total: snapshots.reduce((sum, item) => sum + Math.round(item.lineTotal * 100), 0) / 100,
            status: 'pending',
            createdAt: new Date(),
        };
        this.orders.push(order);
        this.cart.clear(userId);
        return this.copy(order);
    }
    findAll() {
        return this.orders.map((order) => this.copy(order));
    }
    findMine(userId) {
        return this.orders
            .filter((order) => order.userId === userId)
            .map((order) => this.copy(order));
    }
    findOne(id, requesterId, admin = false) {
        const order = this.orders.find((item) => item.id === id);
        if (!order)
            throw new NotFoundException('Order not found');
        if (!admin && order.userId !== requesterId)
            throw new ForbiddenException('You cannot access this order');
        return this.copy(order);
    }
    cancel(id, requesterId, admin = false) {
        const order = this.orders.find((item) => item.id === id);
        if (!order)
            throw new NotFoundException('Order not found');
        if (!admin && order.userId !== requesterId)
            throw new ForbiddenException('You cannot cancel this order');
        if (!['pending', 'confirmed'].includes(order.status))
            throw new BadRequestException('This order can no longer be cancelled');
        const restorations = order.items.flatMap((item) => {
            const product = this.findProductOrUndefined(item.productId);
            if (!product)
                return [];
            const restoredStock = product.stock + item.quantity;
            if (restoredStock > MAX_PRODUCT_STOCK) {
                throw new ConflictException('Inventory capacity must be lowered before cancelling this order');
            }
            return [{ productId: product.id, stock: restoredStock }];
        });
        for (const restoration of restorations) {
            this.products.setStock(restoration.productId, restoration.stock);
        }
        order.status = 'cancelled';
        return this.copy(order);
    }
    updateStatus(id, status) {
        const order = this.orders.find((item) => item.id === id);
        if (!order)
            throw new NotFoundException('Order not found');
        const transitions = {
            pending: ['confirmed'],
            confirmed: ['processing'],
            processing: ['shipped'],
            shipped: ['delivered'],
            delivered: [],
            cancelled: [],
        };
        if (!transitions[order.status].includes(status))
            throw new BadRequestException('Invalid order status transition');
        order.status = status;
        return this.copy(order);
    }
    findProductOrUndefined(id) {
        try {
            return this.products.findOne(id);
        }
        catch (error) {
            if (error instanceof NotFoundException)
                return undefined;
            throw error;
        }
    }
    copy(order) {
        return {
            ...order,
            items: order.items.map((item) => ({ ...item })),
            createdAt: new Date(order.createdAt),
        };
    }
};
OrdersService = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [CartService,
        ProductsService])
], OrdersService);
export { OrdersService };
//# sourceMappingURL=orders.service.js.map