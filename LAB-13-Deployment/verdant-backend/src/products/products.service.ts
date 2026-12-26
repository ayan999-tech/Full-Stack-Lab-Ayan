import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, IsNull, Repository } from 'typeorm';
import { CategoryEntity, ProductEntity } from '../database/entities.js';
import { MAX_PRODUCT_STOCK, Product } from './product.entity.js';
import { CreateProductDto } from './dto/create-product.dto.js';
import { UpdateProductDto } from './dto/update-product.dto.js';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(ProductEntity)
    private readonly products: Repository<ProductEntity>,
    @InjectRepository(CategoryEntity)
    private readonly categories: Repository<CategoryEntity>,
    private readonly dataSource: DataSource,
  ) {}

  async findAll(): Promise<Product[]> {
    return (
      await this.products.find({
        where: { deletedAt: IsNull() },
        relations: { category: true },
        order: { id: 'ASC' },
      })
    ).map((row) => this.map(row));
  }
  async findOne(id: number): Promise<Product> {
    const row = await this.products.findOne({
      where: { id, deletedAt: IsNull() },
      relations: { category: true },
    });
    if (!row) throw new NotFoundException(`Product with id ${id} not found`);
    return this.map(row);
  }
  async findByCategory(category: string): Promise<Product[]> {
    return (
      await this.products
        .createQueryBuilder('product')
        .innerJoinAndSelect('product.category', 'category')
        .where('product.deleted_at IS NULL')
        .andWhere('lower(trim(category.name)) = lower(trim(:category))', {
          category,
        })
        .orderBy('product.id', 'ASC')
        .getMany()
    ).map((row) => this.map(row));
  }
  async findFeatured(): Promise<Product[]> {
    return (
      await this.products.find({
        where: { isFeatured: true, deletedAt: IsNull() },
        relations: { category: true },
        order: { id: 'ASC' },
      })
    ).map((row) => this.map(row));
  }
  async create(dto: CreateProductDto): Promise<Product> {
    this.assertProductFields(dto);
    const category = await this.categories
      .createQueryBuilder('category')
      .setLock('pessimistic_read')
      .where('lower(trim(category.name)) = lower(trim(:name))', {
        name: dto.category,
      })
      .getOne();
    if (!category) throw new BadRequestException('Category does not exist');
    const row = this.products.create({
      categoryId: category.id,
      name: dto.name.trim(),
      price: dto.price.toFixed(2),
      stock: dto.stock,
      description: dto.description.trim(),
      imageUrl: dto.imageUrl,
      isFeatured: dto.isFeatured,
      deletedAt: null,
    });
    return this.map(
      await this.products.save(row, { reload: true }).then(async (saved) =>
        this.products.findOneOrFail({
          where: { id: saved.id },
          relations: { category: true },
        }),
      ),
    );
  }
  async update(id: number, dto: UpdateProductDto): Promise<Product> {
    this.assertProductFields(dto);
    await this.dataSource.transaction(async (manager) => {
      const repo = manager.getRepository(ProductEntity);
      const row = await repo
        .createQueryBuilder('product')
        .setLock('pessimistic_write')
        .where('product.id = :id AND product.deleted_at IS NULL', { id })
        .getOne();
      if (!row) throw new NotFoundException(`Product with id ${id} not found`);
      if (dto.category !== undefined) {
        const category = await manager
          .getRepository(CategoryEntity)
          .createQueryBuilder('category')
          .setLock('pessimistic_read')
          .where('lower(trim(category.name)) = lower(trim(:name))', {
            name: dto.category,
          })
          .getOne();
        if (!category) throw new BadRequestException('Category does not exist');
        row.categoryId = category.id;
      }
      if (dto.name !== undefined) row.name = dto.name.trim();
      if (dto.price !== undefined) row.price = dto.price.toFixed(2);
      if (dto.stock !== undefined) row.stock = dto.stock;
      if (dto.description !== undefined)
        row.description = dto.description.trim();
      if (dto.imageUrl !== undefined) row.imageUrl = dto.imageUrl;
      if (dto.isFeatured !== undefined) row.isFeatured = dto.isFeatured;
      await repo.save(row);
    });
    return this.findOne(id);
  }
  async remove(id: number): Promise<{ message: string }> {
    const result = await this.products
      .createQueryBuilder()
      .update()
      .set({ deletedAt: new Date() })
      .where('id = :id AND deleted_at IS NULL', { id })
      .execute();
    if (!result.affected)
      throw new NotFoundException(`Product with id ${id} not found`);
    return { message: `Product ${id} deleted successfully` };
  }
  async setStock(id: number, stock: number): Promise<Product> {
    if (!Number.isSafeInteger(stock) || stock < 0 || stock > MAX_PRODUCT_STOCK)
      throw new BadRequestException(
        'Stock must be an integer from 0 to 1000000',
      );
    return this.update(id, { stock });
  }
  private assertProductFields(dto: CreateProductDto | UpdateProductDto): void {
    if (
      dto.name !== undefined &&
      (!dto.name.trim() || dto.name.trim().length > 120)
    )
      throw new BadRequestException('Invalid product name');
    if (
      dto.category !== undefined &&
      (!dto.category.trim() || dto.category.trim().length > 60)
    )
      throw new BadRequestException('Invalid product category');
    if (
      dto.price !== undefined &&
      (!Number.isFinite(dto.price) ||
        dto.price < 0 ||
        dto.price > 1_000_000_000 ||
        Math.round(dto.price * 100) !== dto.price * 100)
    )
      throw new BadRequestException('Invalid product price');
    if (
      dto.stock !== undefined &&
      (!Number.isSafeInteger(dto.stock) ||
        dto.stock < 0 ||
        dto.stock > MAX_PRODUCT_STOCK)
    )
      throw new BadRequestException('Invalid product stock');
    if (
      dto.description !== undefined &&
      (!dto.description.trim() || dto.description.length > 2000)
    )
      throw new BadRequestException('Invalid product description');
    if (dto.imageUrl !== undefined && !/^https?:\/\//i.test(dto.imageUrl))
      throw new BadRequestException('Invalid product image URL');
    if (dto.isFeatured !== undefined && typeof dto.isFeatured !== 'boolean')
      throw new BadRequestException('Invalid featured flag');
  }
  private map(row: ProductEntity): Product {
    return {
      id: row.id,
      name: row.name,
      category: row.category.name,
      price: Number(row.price),
      stock: row.stock,
      description: row.description,
      imageUrl: row.imageUrl,
      isFeatured: row.isFeatured,
      createdAt: row.createdAt,
    };
  }
}
