import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CartService } from '../cart/cart.service.js';
import { ProductsService } from '../products/products.service.js';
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
  private readonly orders: Order[] = [];
  private nextId = 1;
  constructor(
    private readonly cart: CartService,
    private readonly products: ProductsService,
  ) {}
  create(userId: number): Order {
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
    // All lookups and stock checks happen before any mutation. Mutations below are synchronous.
    for (const entry of entries) {
      const product = this.products.findOne(entry.productId);
      this.products.setStock(product.id, product.stock - entry.quantity);
    }
    const order: Order = {
      id: this.nextId++,
      userId,
      items: snapshots.map((item) => ({ ...item })),
      total:
        snapshots.reduce(
          (sum, item) => sum + Math.round(item.lineTotal * 100),
          0,
        ) / 100,
      status: 'pending',
      createdAt: new Date(),
    };
    this.orders.push(order);
    this.cart.clear(userId);
    return this.copy(order);
  }
  findAll(): Order[] {
    return this.orders.map((order) => this.copy(order));
  }
  findMine(userId: number): Order[] {
    return this.orders
      .filter((order) => order.userId === userId)
      .map((order) => this.copy(order));
  }
  findOne(id: number, requesterId: number, admin = false): Order {
    const order = this.orders.find((item) => item.id === id);
    if (!order) throw new NotFoundException('Order not found');
    if (!admin && order.userId !== requesterId)
      throw new ForbiddenException('You cannot access this order');
    return this.copy(order);
  }
  cancel(id: number, requesterId: number, admin = false): Order {
    const order = this.orders.find((item) => item.id === id);
    if (!order) throw new NotFoundException('Order not found');
    if (!admin && order.userId !== requesterId)
      throw new ForbiddenException('You cannot cancel this order');
    if (!['pending', 'confirmed'].includes(order.status))
      throw new BadRequestException('This order can no longer be cancelled');
    const restorations = order.items.flatMap((item) => {
      const product = this.findProductOrUndefined(item.productId);
      if (!product) return [];
      const restoredStock = product.stock + item.quantity;
      if (restoredStock > MAX_PRODUCT_STOCK) {
        throw new ConflictException(
          'Inventory capacity must be lowered before cancelling this order',
        );
      }
      return [{ productId: product.id, stock: restoredStock }];
    });
    // Validate every restoration before mutating any product so multi-item cancellation is atomic.
    for (const restoration of restorations) {
      this.products.setStock(restoration.productId, restoration.stock);
    }
    order.status = 'cancelled';
    return this.copy(order);
  }
  updateStatus(id: number, status: OrderStatus): Order {
    const order = this.orders.find((item) => item.id === id);
    if (!order) throw new NotFoundException('Order not found');
    const transitions: Record<OrderStatus, OrderStatus[]> = {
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
  private findProductOrUndefined(id: number) {
    try {
      return this.products.findOne(id);
    } catch (error) {
      if (error instanceof NotFoundException) return undefined;
      throw error;
    }
  }
  private copy(order: Order): Order {
    return {
      ...order,
      items: order.items.map((item) => ({ ...item })),
      createdAt: new Date(order.createdAt),
    };
  }
}
