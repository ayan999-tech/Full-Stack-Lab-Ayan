import { demoRepository } from "../../data/localRepository.js";

export const cartService = {
  get: async (userId) => demoRepository.getCart(userId),
  add: (userId, productId, quantity = 1) =>
    demoRepository.addCartItem(userId, productId, quantity),
  update: (userId, productId, quantity) =>
    demoRepository.updateCartQuantity(userId, productId, quantity),
  remove: (userId, productId) =>
    demoRepository.removeCartItem(userId, productId),
  clear: (userId) => demoRepository.clearCart(userId),
};
