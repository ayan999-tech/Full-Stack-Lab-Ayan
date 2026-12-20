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
import { DataSource, IsNull } from 'typeorm';
import { CartEntity, CartItemEntity, ProductEntity, } from '../database/entities.js';
let CartService = class CartService {
    dataSource;
    constructor(dataSource) {
        this.dataSource = dataSource;
    }
    async get(userId) {
        const cart = await this.dataSource.getRepository(CartEntity).findOne({
            where: { userId },
            relations: { items: { product: { category: true } } },
        });
        const entries = cart?.items ?? [];
        const items = entries.map((entry) => {
            const product = entry.product.deletedAt
                ? null
                : this.mapProduct(entry.product);
            return {
                productId: entry.productId,
                quantity: entry.quantity,
                product,
                lineTotal: product
                    ? (this.cents(product.price) * entry.quantity) / 100
                    : 0,
            };
        });
        return {
            items,
            itemCount: entries.reduce((sum, item) => sum + item.quantity, 0),
            subtotal: items.reduce((sum, item) => sum + Math.round(item.lineTotal * 100), 0) /
                100,
        };
    }
    async add(userId, productId, quantity) {
        this.assertQuantity(quantity);
        await this.dataSource.transaction(async (manager) => {
            const cart = await this.lockOrCreateCart(manager, userId);
            const product = await manager
                .getRepository(ProductEntity)
                .findOne({ where: { id: productId, deletedAt: IsNull() } });
            if (!product)
                throw new NotFoundException('Product not found');
            const items = manager.getRepository(CartItemEntity);
            const existing = await items.findOne({
                where: { cartId: cart.id, productId },
            });
            const next = (existing?.quantity ?? 0) + quantity;
            if (next > 100)
                throw new BadRequestException('Quantity must be an integer from 1 to 100');
            if (next > product.stock)
                throw new BadRequestException('Requested quantity exceeds available stock');
            if (!existing &&
                (await items.count({ where: { cartId: cart.id } })) >= 50)
                throw new BadRequestException('Cart item limit reached');
            if (existing) {
                existing.quantity = next;
                await items.save(existing);
            }
            else
                await items.insert({ cartId: cart.id, productId, quantity });
            await manager
                .getRepository(CartEntity)
                .update(cart.id, { updatedAt: new Date() });
        });
        return this.get(userId);
    }
    async update(userId, productId, quantity) {
        this.assertQuantity(quantity);
        await this.dataSource.transaction(async (manager) => {
            const cart = await this.lockExistingCart(manager, userId);
            const items = manager.getRepository(CartItemEntity);
            const item = await items.findOne({
                where: { cartId: cart.id, productId },
            });
            if (!item)
                throw new NotFoundException('Cart item not found');
            const product = await manager
                .getRepository(ProductEntity)
                .findOne({ where: { id: productId, deletedAt: IsNull() } });
            if (!product)
                throw new BadRequestException('Product is no longer available');
            if (quantity > product.stock)
                throw new BadRequestException('Requested quantity exceeds available stock');
            item.quantity = quantity;
            await items.save(item);
        });
        return this.get(userId);
    }
    async remove(userId, productId) {
        await this.dataSource.transaction(async (manager) => {
            const cart = await this.lockExistingCart(manager, userId);
            const result = await manager
                .getRepository(CartItemEntity)
                .delete({ cartId: cart.id, productId });
            if (!result.affected)
                throw new NotFoundException('Cart item not found');
        });
        return this.get(userId);
    }
    async clear(userId) {
        await this.dataSource.transaction(async (manager) => {
            const cart = await this.lockExistingCart(manager, userId, false);
            if (cart)
                await manager.getRepository(CartItemEntity).delete({ cartId: cart.id });
        });
    }
    async entries(userId) {
        const cart = await this.dataSource
            .getRepository(CartEntity)
            .findOne({ where: { userId }, relations: { items: true } });
        return (cart?.items ?? []).map(({ productId, quantity }) => ({
            productId,
            quantity,
        }));
    }
    async lockForCheckout(manager, userId) {
        const cart = await this.lockExistingCart(manager, userId);
        const items = await manager
            .getRepository(CartItemEntity)
            .find({ where: { cartId: cart.id }, order: { productId: 'ASC' } });
        return { cart, items };
    }
    async lockOrCreateCart(manager, userId) {
        await manager.query('INSERT INTO carts(user_id) VALUES($1) ON CONFLICT(user_id) DO NOTHING', [userId]);
        return this.lockExistingCart(manager, userId);
    }
    async lockExistingCart(manager, userId, required = true) {
        const cart = await manager
            .getRepository(CartEntity)
            .createQueryBuilder('cart')
            .setLock('pessimistic_write')
            .where('cart.user_id = :userId', { userId })
            .getOne();
        if (!cart && required)
            throw new NotFoundException('Cart not found');
        return cart;
    }
    assertQuantity(quantity) {
        if (!Number.isSafeInteger(quantity) || quantity < 1 || quantity > 100)
            throw new BadRequestException('Quantity must be an integer from 1 to 100');
    }
    cents(value) {
        const cents = Math.round(value * 100);
        if (!Number.isSafeInteger(cents))
            throw new BadRequestException('Invalid monetary value');
        return cents;
    }
    mapProduct(row) {
        return {
            id: row.id,
            name: row.name,
            category: row.category?.name ?? '',
            price: Number(row.price),
            stock: row.stock,
            description: row.description,
            imageUrl: row.imageUrl,
            isFeatured: row.isFeatured,
            createdAt: row.createdAt,
        };
    }
};
CartService = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [DataSource])
], CartService);
export { CartService };
//# sourceMappingURL=cart.service.js.map