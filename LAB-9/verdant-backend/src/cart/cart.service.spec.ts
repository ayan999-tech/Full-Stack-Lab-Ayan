import { BadRequestException, NotFoundException } from '@nestjs/common';
import { CartService } from './cart.service.js';
import { ProductsService } from '../products/products.service.js';

describe('CartService', () => {
  let products: ProductsService;
  let carts: CartService;
  beforeEach(() => {
    products = new ProductsService();
    carts = new CartService(products);
  });

  it('merges duplicate additions, calculates totals, and isolates users', () => {
    carts.add(1, 1, 1);
    const summary = carts.add(1, 1, 2);
    expect(summary.items[0].quantity).toBe(3);
    expect(summary.subtotal).toBe(267);
    expect(carts.get(2).items).toHaveLength(0);
  });

  it('rejects quantities beyond available stock', () => {
    expect(() => carts.add(1, 1, 51)).toThrow(
      'Requested quantity exceeds available stock',
    );
  });

  it('returns an empty summary and safely clears empty or populated carts', () => {
    expect(carts.get(7)).toEqual({ items: [], itemCount: 0, subtotal: 0 });
    carts.clear(7);
    carts.add(7, 1, 2);
    carts.clear(7);
    expect(carts.get(7)).toEqual({ items: [], itemCount: 0, subtotal: 0 });
    expect(carts.entries(7)).toEqual([]);
  });

  it('updates quantities using current stock and rejects invalid or missing items', () => {
    carts.add(1, 1, 1);
    const updated = carts.update(1, 1, 4);
    expect(updated.items[0].quantity).toBe(4);
    expect(updated.items[0].lineTotal).toBe(356);
    expect(updated.subtotal).toBe(356);
    for (const quantity of [0, -1, 1.5, 101, Number.MAX_SAFE_INTEGER + 1]) {
      expect(() => carts.update(1, 1, quantity)).toThrow(BadRequestException);
    }
    expect(() => carts.update(1, 2, 1)).toThrow(NotFoundException);
    products.setStock(1, 2);
    expect(() => carts.update(1, 1, 3)).toThrow(BadRequestException);
    expect(carts.entries(1)).toEqual([{ productId: 1, quantity: 4 }]);
  });

  it('removes only existing items and clears only the owner cart', () => {
    carts.add(1, 1, 1);
    carts.add(2, 3, 2);
    const afterRemoval = carts.remove(1, 1);
    expect(afterRemoval.items).toEqual([]);
    expect(() => carts.remove(1, 1)).toThrow(NotFoundException);
    carts.clear(1);
    expect(carts.entries(2)).toEqual([{ productId: 3, quantity: 2 }]);
  });

  it('uses current product name and price after additions and retains removed products as unavailable', () => {
    carts.add(1, 1, 2);
    products.update(1, { name: 'Updated name', price: 12.34 });
    const changed = carts.get(1);
    expect(changed.items[0].product?.name).toBe('Updated name');
    expect(changed.items[0].lineTotal).toBe(24.68);
    expect(changed.subtotal).toBe(24.68);

    products.remove(1);
    expect(carts.get(1)).toMatchObject({
      items: [{ productId: 1, quantity: 2, product: null, lineTotal: 0 }],
      itemCount: 2,
      subtotal: 0,
    });
    expect(carts.remove(1, 1).items).toEqual([]);
  });

  it('enforces the per-cart distinct-item limit while allowing existing item merges', () => {
    for (let index = 0; index < 50; index += 1) {
      const product = products.create({
        name: `Product ${index}`,
        category: 'Audio',
        price: 1,
        stock: 100,
        description: 'A bounded test product',
        imageUrl: 'https://example.test/item.png',
        isFeatured: false,
      });
      carts.add(1, product.id, 1);
    }
    const firstId = carts.entries(1)[0].productId;
    expect(() => carts.add(1, firstId, 1)).not.toThrow();
    const overflow = products.create({
      name: 'Overflow product',
      category: 'Audio',
      price: 1,
      stock: 100,
      description: 'A bounded test product',
      imageUrl: 'https://example.test/item.png',
      isFeatured: false,
    });
    expect(() => carts.add(1, overflow.id, 1)).toThrow(BadRequestException);
    expect(carts.entries(1)).toHaveLength(50);
    expect(carts.entries(1)[0].quantity).toBe(2);
  });

  it('rejects invalid additions before changing cart state', () => {
    for (const quantity of [0, -1, 1.5, 101, Number.NaN]) {
      expect(() => carts.add(1, 1, quantity)).toThrow(BadRequestException);
    }
    expect(() => carts.add(1, 999, 1)).toThrow(NotFoundException);
    expect(carts.entries(1)).toEqual([]);
  });
});
