import { demoRepository } from "../../data/localRepository.js";

export const categoriesService = {
  list: async () => demoRepository.getCategories(),
  get: async (id) => demoRepository.getCategory(id),
  create: (name) => demoRepository.createCategory(name),
  rename: (id, name) => demoRepository.renameCategory(id, name),
  remove: (id) => demoRepository.deleteCategory(id),
};
