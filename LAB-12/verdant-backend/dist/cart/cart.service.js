var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { BadRequestException, Injectable, NotFoundException, } from '@nestjs/common';
import { ProductsService } from '../products/products.service.js';
let CartService = class CartService {
    products;
    carts = new Map();
    constructor(products) {
        this.products = products;
    }
    get(userId) {
        const entries = this.carts.get(userId) ?? [];
        const items = entries.map((entry) => {
            try {
                const product = this.products.findOne(entry.productId);
                return {
                    productId: entry.productId,
                    quantity: entry.quantity,
                    product,
                    lineTotal: (Math.round(product.price * 100) * entry.quantity) / 100,
                };
            }
            catch {
                return {
                    productId: entry.productId,
                    quantity: entry.quantity,
                    product: null,
                    lineTotal: 0,
                };
            }
        });
        return {
            items,
            itemCount: entries.reduce((sum, item) => sum + item.quantity, 0),
            subtotal: items.reduce((sum, item) => sum + Math.round(item.lineTotal * 100), 0) /
                100,
        };
    }
    add(userId, productId, quantity) {
        if (!Number.isSafeInteger(quantity) || quantity < 1 || quantity > 100)
            throw new BadRequestException('Quantity must be an integer from 1 to 100');
        const product = this.products.findOne(productId);
        const entries = this.carts.get(userId) ?? [];
        const existing = entries.find((item) => item.productId === productId);
        const next = (existing?.quantity ?? 0) + quantity;
        if (next > product.stock)
            throw new BadRequestException('Requested quantity exceeds available stock');
        if (existing)
            existing.quantity = next;
        else {
            if (entries.length >= 50)
                throw new BadRequestException('Cart item limit reached');
            entries.push({ productId, quantity });
        }
        this.carts.set(userId, entries);
        return this.get(userId);
    }
    update(userId, productId, quantity) {
        const entries = this.carts.get(userId) ?? [];
        const item = entries.find((entry) => entry.productId === productId);
        if (!item)
            throw new NotFoundException('Cart item not found');
        if (!Number.isSafeInteger(quantity) || quantity < 1 || quantity > 100)
            throw new BadRequestException('Quantity must be an integer from 1 to 100');
        const product = this.products.findOne(productId);
        if (quantity > product.stock)
            throw new BadRequestException('Requested quantity exceeds available stock');
        item.quantity = quantity;
        return this.get(userId);
    }
    remove(userId, productId) {
        const entries = this.carts.get(userId) ?? [];
        const index = entries.findIndex((entry) => entry.productId === productId);
        if (index < 0)
            throw new NotFoundException('Cart item not found');
        entries.splice(index, 1);
        return this.get(userId);
    }
    clear(userId) {
        this.carts.delete(userId);
    }
    entries(userId) {
        return (this.carts.get(userId) ?? []).map((entry) => ({ ...entry }));
    }
};
CartService = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [ProductsService])
], CartService);
export { CartService };
//# sourceMappingURL=cart.service.js.map