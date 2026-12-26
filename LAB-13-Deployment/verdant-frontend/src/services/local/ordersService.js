import { demoRepository } from "../../data/localRepository.js";

export const ordersService = {
  place: (userId) => demoRepository.checkout(userId),
  mine: (userId) => demoRepository.getOrdersForUser(userId),
  all: () => demoRepository.getOrders(),
  get: (id) => demoRepository.getOrder(id),
  cancel: (id, userId, admin = false) =>
    demoRepository.cancelOrder(id, userId, admin),
  setStatus: (id, status) => demoRepository.updateOrderStatus(id, status),
};
