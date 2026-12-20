import { BadRequestException, ConflictException } from '@nestjs/common';
import { CartService } from '../cart/cart.service.js';
import { ProductsService } from '../products/products.service.js';
import { OrdersService } from './orders.service.js';

describe('OrdersService', () => {
  let products: ProductsService;
  let carts: CartService;
  let orders: OrdersService;
  beforeEach(() => {
    products = new ProductsService();
    carts = new CartService(products);
    orders = new OrdersService(carts, products);
  });

  it('snapshots price, deducts stock, and restores it only once on cancellation', () => {
    carts.add(4, 1, 2);
    const order = orders.create(4);
    expect(order.total).toBe(178);
    expect(products.findOne(1).stock).toBe(48);
    products.update(1, { price: 99 });
    expect(orders.findOne(order.id, 4).items[0].unitPrice).toBe(89);
    orders.cancel(order.id, 4);
    expect(products.findOne(1).stock).toBe(50);
    expect(() => orders.cancel(order.id, 4)).toThrow(BadRequestException);
  });

  it('leaves the cart intact when checkout stock validation fails', () => {
    carts.add(4, 1, 1);
    products.setStock(1, 0);
    expect(() => orders.create(4)).toThrow(BadRequestException);
    expect(carts.entries(4)).toEqual([{ productId: 1, quantity: 1 }]);
  });

  it('does not let cancellation push replenished inventory above its limit', () => {
    carts.add(4, 1, 1);
    carts.add(4, 3, 1);
    const order = orders.create(4);
    products.update(1, { stock: 999_999 });
    products.update(3, { stock: 1_000_000 });

    expect(() => orders.cancel(order.id, 4)).toThrow(ConflictException);
    expect(products.findOne(1).stock).toBe(999_999);
    expect(products.findOne(3).stock).toBe(1_000_000);
    expect(orders.findOne(order.id, 4).status).toBe('pending');

    products.update(3, { stock: 999_999 });
    expect(orders.cancel(order.id, 4).status).toBe('cancelled');
    expect(products.findOne(1).stock).toBe(1_000_000);
    expect(products.findOne(3).stock).toBe(1_000_000);
  });

  it('does not deduct an earlier line when a later cart item fails stock checks', () => {
    carts.add(4, 1, 1);
    carts.add(4, 3, 1);
    products.setStock(3, 0);

    expect(() => orders.create(4)).toThrow(BadRequestException);
    expect(products.findOne(1).stock).toBe(50);
    expect(carts.entries(4)).toEqual([
      { productId: 1, quantity: 1 },
      { productId: 3, quantity: 1 },
    ]);
    expect(orders.findAll()).toHaveLength(0);
  });

  it('enforces every legal fulfillment transition and rejects skipped states', () => {
    carts.add(4, 1, 1);
    const order = orders.create(4);
    expect(() => orders.updateStatus(order.id, 'shipped')).toThrow(
      BadRequestException,
    );
    expect(orders.updateStatus(order.id, 'confirmed').status).toBe('confirmed');
    expect(orders.updateStatus(order.id, 'processing').status).toBe(
      'processing',
    );
    expect(orders.updateStatus(order.id, 'shipped').status).toBe('shipped');
    expect(orders.updateStatus(order.id, 'delivered').status).toBe('delivered');
    expect(() => orders.cancel(order.id, 4)).toThrow(BadRequestException);
  });
});
