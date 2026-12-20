import { BadRequestException } from '@nestjs/common';
import { OrdersService } from './orders.service.js';

describe('OrdersService transactional status policy', () => {
  function setup(initial: string) {
    const row = {
      id: 3,
      userId: 7,
      status: initial,
      total: '1.00',
      createdAt: new Date(),
      items: [],
    };
    const builder = {
      setLock: vi.fn().mockReturnThis(),
      where: vi.fn().mockReturnThis(),
      getOne: vi.fn(async () => row),
    };
    const repo = {
      createQueryBuilder: vi.fn(() => builder),
      save: vi.fn(async (value) => value),
      findOne: vi.fn(async () => row),
    };
    const manager = { getRepository: vi.fn(() => repo) };
    const dataSource = { transaction: vi.fn(async (work) => work(manager)) };
    const service = new OrdersService(
      repo as never,
      dataSource as never,
      {} as never,
    );
    return { service, row };
  }
  it('advances only one step and maps the established order response', async () => {
    const { service } = setup('pending');
    await expect(service.updateStatus(3, 'confirmed')).resolves.toMatchObject({
      id: 3,
      status: 'confirmed',
      userId: 7,
    });
  });
  it('rejects skipped, backward and terminal transitions', async () => {
    const { service } = setup('pending');
    await expect(service.updateStatus(3, 'shipped')).rejects.toBeInstanceOf(
      BadRequestException,
    );
    const delivered = setup('delivered').service;
    await expect(delivered.updateStatus(3, 'cancelled')).rejects.toBeInstanceOf(
      BadRequestException,
    );
  });
});
