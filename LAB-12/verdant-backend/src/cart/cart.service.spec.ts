import { BadRequestException } from '@nestjs/common';
import { CartService } from './cart.service.js';

describe('CartService', () => {
  it('maps persistent cart records into the established response and exact cent totals', async () => {
    const db = {
      getRepository: vi.fn(() => ({
        findOne: vi.fn(async () => ({
          items: [
            {
              productId: 1,
              quantity: 3,
              product: {
                deletedAt: null,
                id: 1,
                name: 'Mug',
                category: { name: 'Home' },
                price: '0.10',
                stock: 4,
                description: 'Mug',
                imageUrl: 'https://example.test/mug.png',
                isFeatured: false,
                createdAt: new Date(),
              },
            },
          ],
        })),
      })),
    };
    const cart = new CartService(db as never);
    await expect(cart.get(1)).resolves.toMatchObject({
      itemCount: 3,
      subtotal: 0.3,
      items: [{ lineTotal: 0.3, product: { category: 'Home', price: 0.1 } }],
    });
  });
  it('rejects invalid cart quantities before opening a transaction', async () => {
    const transaction = vi.fn();
    const cart = new CartService({ transaction } as never);
    await expect(cart.add(1, 1, 0)).rejects.toBeInstanceOf(BadRequestException);
    await expect(cart.update(1, 1, 101)).rejects.toBeInstanceOf(
      BadRequestException,
    );
    expect(transaction).not.toHaveBeenCalled();
  });
});
