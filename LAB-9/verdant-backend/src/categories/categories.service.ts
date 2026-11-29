import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ProductsService } from '../products/products.service.js';
export interface Category {
  id: number;
  name: string;
}

@Injectable()
export class CategoriesService {
  private readonly categories: Category[] = [
    'Audio',
    'Travel',
    'Home',
    'Workspace',
    'Apparel',
    'Wellness',
  ].map((name, index) => ({ id: index + 1, name }));
  private nextId = this.categories.length + 1;
  constructor(private readonly products: ProductsService) {}

  findAll(): Category[] {
    return this.categories.map((category) => ({ ...category }));
  }
  findOne(id: number): Category {
    const category = this.categories.find((item) => item.id === id);
    if (!category) throw new NotFoundException('Category not found');
    return { ...category };
  }
  create(name: string): Category {
    if (this.categories.length >= 1000)
      throw new ConflictException('In-memory category capacity reached');
    const normalized = name.trim();
    this.assertName(normalized);
    if (
      this.categories.some(
        (item) => item.name.toLowerCase() === normalized.toLowerCase(),
      )
    )
      throw new ConflictException('Category already exists');
    const category = { id: this.nextId++, name: normalized };
    this.categories.push(category);
    this.products.addCategory(normalized);
    return { ...category };
  }
  update(id: number, name: string): Category {
    const category = this.categories.find((item) => item.id === id);
    if (!category) throw new NotFoundException('Category not found');
    const normalized = name.trim();
    this.assertName(normalized);
    if (
      this.categories.some(
        (item) =>
          item.id !== id &&
          item.name.toLowerCase() === normalized.toLowerCase(),
      )
    )
      throw new ConflictException('Category already exists');
    if (
      this.products
        .findAll()
        .some(
          (product) =>
            product.category.toLowerCase() === category.name.toLowerCase(),
        )
    )
      throw new ConflictException(
        'A category used by products cannot be renamed',
      );
    this.products.removeCategory(category.name);
    category.name = normalized;
    this.products.addCategory(normalized);
    return { ...category };
  }
  remove(id: number): { message: string } {
    const index = this.categories.findIndex((item) => item.id === id);
    if (index < 0) throw new NotFoundException('Category not found');
    if (
      this.products
        .findAll()
        .some(
          (product) =>
            product.category.toLowerCase() ===
            this.categories[index].name.toLowerCase(),
        )
    )
      throw new ConflictException(
        'A category used by products cannot be deleted',
      );
    this.products.removeCategory(this.categories[index].name);
    this.categories.splice(index, 1);
    return { message: `Category ${id} deleted` };
  }

  private assertName(name: string): void {
    if (!name || name.length > 60)
      throw new BadRequestException(
        'Category name must contain 1–60 characters',
      );
  }
}
