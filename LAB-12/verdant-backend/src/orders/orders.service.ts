import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { CartService } from '../cart/cart.service.js';
import {
  CartEntity,
  CartItemEntity,
  OrderEntity,
  OrderItemEntity,
  ProductEntity,
} from '../database/entities.js';
import { MAX_PRODUCT_STOCK } from '../products/product.entity.js';

export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'processing'
  | 'shipped'
  | 'delivered'
  | 'cancelled';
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

@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(OrderEntity)
    private readonly orders: Repository<OrderEntity>,
    private readonly dataSource: DataSource,
    private readonly cart: CartService,
  ) {}

  async create(userId: number): Promise<Order> {
    const id = await this.dataSource.transaction(async (manager) => {
      const { cart, items } = await this.cart.lockForCheckout(manager, userId);
      if (!items.length)
        throw new BadRequestException(
          'Cannot place an order with an empty cart',
        );
      const productIds = items
        .map((item) => item.productId)
        .sort((a, b) => a - b);
      const products = await manager
        .getRepository(ProductEntity)
        .createQueryBuilder('product')
        .innerJoinAndSelect('product.category', 'category')
        .setLock('pessimistic_write')
        .where('product.id IN (:...ids)', { ids: productIds })
        .andWhere('product.deleted_at IS NULL')
        .orderBy('product.id', 'ASC')
        .getMany();
      const productMap = new Map(
        products.map((product) => [product.id, product]),
      );
      const snapshots = items.map((item) => {
        const product = productMap.get(item.productId);
        if (!product)
          throw new BadRequestException(
            'A cart product is no longer available',
          );
        if (item.quantity < 1 || item.quantity > 100)
          throw new BadRequestException('Invalid cart quantity');
        if (product.stock < item.quantity)
          throw new BadRequestException(
            `Insufficient stock for ${product.name}`,
          );
        const unitCents = this.toCents(product.price);
        const lineCents = unitCents * item.quantity;
        if (!Number.isSafeInteger(lineCents))
          throw new BadRequestException(
            'Order total is outside the supported range',
          );
        return {
          productId: product.id,
          productName: product.name,
          unitCents,
          quantity: item.quantity,
          lineCents,
        };
      });
      const totalCents = snapshots.reduce(
        (sum, item) => sum + item.lineCents,
        0,
      );
      if (!Number.isSafeInteger(totalCents))
        throw new BadRequestException(
          'Order total is outside the supported range',
        );
      const orderRepo = manager.getRepository(OrderEntity);
      const order = await orderRepo.save(
        orderRepo.create({
          userId,
          total: this.decimal(totalCents),
          status: 'pending',
          cancelledAt: null,
        }),
      );
      await manager.getRepository(OrderItemEntity).insert(
        snapshots.map((item) => ({
          orderId: order.id,
          productId: item.productId,
          productName: item.productName,
          unitPrice: this.decimal(item.unitCents),
          quantity: item.quantity,
          lineTotal: this.decimal(item.lineCents),
        })),
      );
      for (const item of items) {
        const product = productMap.get(item.productId)!;
        const result = await manager.query(
          'UPDATE products SET stock = stock - $1, updated_at = now() WHERE id = $2 AND stock >= $1 AND deleted_at IS NULL RETURNING id',
          [item.quantity, product.id],
        );
        if (!result.length)
          throw new BadRequestException(
            `Insufficient stock for ${product.name}`,
          );
      }
      await manager
        .getRepository(CartEntity)
        .update(cart.id, { updatedAt: new Date() });
      await manager.getRepository(CartItemEntity).delete({ cartId: cart.id });
      return order.id;
    });
    return this.findOne(id, userId);
  }

  async findAll(): Promise<Order[]> {
    return (
      await this.orders.find({
        relations: { items: true },
        order: { createdAt: 'DESC', id: 'DESC' },
      })
    ).map((row) => this.map(row));
  }
  async findMine(userId: number): Promise<Order[]> {
    return (
      await this.orders.find({
        where: { userId },
        relations: { items: true },
        order: { createdAt: 'DESC', id: 'DESC' },
      })
    ).map((row) => this.map(row));
  }
  async findOne(
    id: number,
    requesterId: number,
    admin = false,
  ): Promise<Order> {
    const row = await this.orders.findOne({
      where: { id },
      relations: { items: true },
    });
    if (!row) throw new NotFoundException('Order not found');
    if (!admin && row.userId !== requesterId)
      throw new ForbiddenException('You cannot access this order');
    return this.map(row);
  }
  async cancel(id: number, requesterId: number, admin = false): Promise<Order> {
    await this.dataSource.transaction(async (manager) => {
      const repo = manager.getRepository(OrderEntity);
      const order = await repo
        .createQueryBuilder('order')
        .setLock('pessimistic_write')
        .where('order.id = :id', { id })
        .getOne();
      if (!order) throw new NotFoundException('Order not found');
      if (!admin && order.userId !== requesterId)
        throw new ForbiddenException('You cannot cancel this order');
      if (!['pending', 'confirmed'].includes(order.status))
        throw new BadRequestException('This order can no longer be cancelled');
      const items = await manager
        .getRepository(OrderItemEntity)
        .find({ where: { orderId: id }, order: { productId: 'ASC' } });
      const ids = [...new Set(items.map((item) => item.productId))].sort(
        (a, b) => a - b,
      );
      const products = ids.length
        ? await manager
            .getRepository(ProductEntity)
            .createQueryBuilder('product')
            .setLock('pessimistic_write')
            .where('product.id IN (:...ids)', { ids })
            .orderBy('product.id', 'ASC')
            .getMany()
        : [];
      const byId = new Map(products.map((product) => [product.id, product]));
      for (const item of items) {
        const product = byId.get(item.productId);
        if (!product) continue;
        if (product.stock + item.quantity > MAX_PRODUCT_STOCK)
          throw new ConflictException(
            'Inventory capacity must be lowered before cancelling this order',
          );
      }
      for (const item of items) {
        const product = byId.get(item.productId);
        if (product)
          await manager
            .getRepository(ProductEntity)
            .update(product.id, { stock: product.stock + item.quantity });
      }
      order.status = 'cancelled';
      order.cancelledAt = new Date();
      await repo.save(order);
    });
    return this.findOne(id, requesterId, admin);
  }
  async updateStatus(id: number, status: OrderStatus): Promise<Order> {
    await this.dataSource.transaction(async (manager) => {
      const repo = manager.getRepository(OrderEntity);
      const order = await repo
        .createQueryBuilder('order')
        .setLock('pessimistic_write')
        .where('order.id = :id', { id })
        .getOne();
      if (!order) throw new NotFoundException('Order not found');
      const transitions: Record<OrderStatus, OrderStatus[]> = {
        pending: ['confirmed'],
        confirmed: ['processing'],
        processing: ['shipped'],
        shipped: ['delivered'],
        delivered: [],
        cancelled: [],
      };
      if (!transitions[order.status as OrderStatus]?.includes(status))
        throw new BadRequestException('Invalid order status transition');
      order.status = status;
      await repo.save(order);
    });
    return this.findOne(id, 0, true);
  }
  private toCents(value: string): number {
    const match = /^(\d+)\.(\d{2})$/.exec(value);
    if (!match) throw new BadRequestException('Invalid stored monetary value');
    const cents = Number(match[1]) * 100 + Number(match[2]);
    if (!Number.isSafeInteger(cents))
      throw new BadRequestException('Invalid stored monetary value');
    return cents;
  }
  private decimal(cents: number): string {
    return `${Math.floor(cents / 100)}.${String(cents % 100).padStart(2, '0')}`;
  }
  private map(row: OrderEntity): Order {
    return {
      id: row.id,
      userId: row.userId,
      total: Number(row.total),
      status: row.status as OrderStatus,
      createdAt: row.createdAt,
      items: (row.items ?? []).map((item) => ({
        productId: item.productId,
        name: item.productName,
        unitPrice: Number(item.unitPrice),
        quantity: item.quantity,
        lineTotal: Number(item.lineTotal),
      })),
    };
  }
}
