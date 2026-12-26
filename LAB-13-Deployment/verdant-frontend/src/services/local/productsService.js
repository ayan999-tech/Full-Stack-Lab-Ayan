import { demoRepository } from "../../data/localRepository.js";

export const productsService = {
  list: async () => demoRepository.getProducts(),
  featured: async () =>
    demoRepository.getProducts().filter((product) => product.isFeatured),
  byCategory: async (category) =>
    demoRepository
      .getProducts()
      .filter(
        (product) =>
          product.category.toLowerCase() === String(category).toLowerCase(),
      ),
  get: async (id) => demoRepository.getProduct(id),
  create: (product) => demoRepository.createProduct(product),
  update: (id, changes) => demoRepository.updateProduct(id, changes),
  remove: (id) => demoRepository.deleteProduct(id),
};
