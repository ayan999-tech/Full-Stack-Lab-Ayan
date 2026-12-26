import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { CategoryEntity, ProductEntity } from '../database/entities.js';

export interface Category {
  id: number;
  name: string;
}

@Injectable()
export class CategoriesService {
  constructor(
    @InjectRepository(CategoryEntity)
    private readonly categories: Repository<CategoryEntity>,
    @InjectRepository(ProductEntity)
    private readonly products: Repository<ProductEntity>,
    private readonly dataSource: DataSource,
  ) {}
  async findAll(): Promise<Category[]> {
    return (await this.categories.find({ order: { id: 'ASC' } })).map(this.map);
  }
  async findOne(id: number): Promise<Category> {
    const row = await this.categories.findOne({ where: { id } });
    if (!row) throw new NotFoundException('Category not found');
    return this.map(row);
  }
  async create(name: string): Promise<Category> {
    const normalized = name.trim();
    this.assertName(normalized);
    try {
      return this.map(
        await this.categories.save(
          this.categories.create({ name: normalized }),
        ),
      );
    } catch (error) {
      if (this.uniqueViolation(error))
        throw new ConflictException('Category already exists');
      throw error;
    }
  }
  async update(id: number, name: string): Promise<Category> {
    const normalized = name.trim();
    this.assertName(normalized);
    try {
      return await this.dataSource.transaction(async (manager) => {
        const repo = manager.getRepository(CategoryEntity);
        const category = await repo
          .createQueryBuilder('category')
          .setLock('pessimistic_write')
          .where('category.id = :id', { id })
          .getOne();
        if (!category) throw new NotFoundException('Category not found');
        const used = await manager
          .getRepository(ProductEntity)
          .createQueryBuilder('product')
          .where('product.category_id = :id', { id })
          .getExists();
        if (used)
          throw new ConflictException(
            'A category used by products cannot be renamed',
          );
        category.name = normalized;
        return this.map(await repo.save(category));
      });
    } catch (error) {
      if (this.uniqueViolation(error))
        throw new ConflictException('Category already exists');
      throw error;
    }
  }
  async remove(id: number): Promise<{ message: string }> {
    return this.dataSource
      .transaction(async (manager) => {
        const repo = manager.getRepository(CategoryEntity);
        const category = await repo
          .createQueryBuilder('category')
          .setLock('pessimistic_write')
          .where('category.id = :id', { id })
          .getOne();
        if (!category) throw new NotFoundException('Category not found');
        const result = await repo.delete(id);
        if (!result.affected) throw new NotFoundException('Category not found');
        return { message: `Category ${id} deleted` };
      })
      .catch((error: unknown) => {
        if (
          error &&
          typeof error === 'object' &&
          'code' in error &&
          (error as { code?: string }).code === '23503'
        )
          throw new ConflictException(
            'A category used by products cannot be deleted',
          );
        throw error;
      });
  }
  private assertName(name: string): void {
    if (!name || name.length > 60)
      throw new BadRequestException(
        'Category name must contain 1–60 characters',
      );
  }
  private map = (row: CategoryEntity): Category => ({
    id: row.id,
    name: row.name,
  });
  private uniqueViolation(error: unknown): boolean {
    return (
      !!error &&
      typeof error === 'object' &&
      'code' in error &&
      (error as { code?: string }).code === '23505'
    );
  }
}
