var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
import { BadRequestException, Injectable, NotFoundException, } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, IsNull, Repository } from 'typeorm';
import { CategoryEntity, ProductEntity } from '../database/entities.js';
import { MAX_PRODUCT_STOCK } from './product.entity.js';
let ProductsService = class ProductsService {
    products;
    categories;
    dataSource;
    constructor(products, categories, dataSource) {
        this.products = products;
        this.categories = categories;
        this.dataSource = dataSource;
    }
    async findAll() {
        return (await this.products.find({
            where: { deletedAt: IsNull() },
            relations: { category: true },
            order: { id: 'ASC' },
        })).map((row) => this.map(row));
    }
    async findOne(id) {
        const row = await this.products.findOne({
            where: { id, deletedAt: IsNull() },
            relations: { category: true },
        });
        if (!row)
            throw new NotFoundException(`Product with id ${id} not found`);
        return this.map(row);
    }
    async findByCategory(category) {
        return (await this.products
            .createQueryBuilder('product')
            .innerJoinAndSelect('product.category', 'category')
            .where('product.deleted_at IS NULL')
            .andWhere('lower(trim(category.name)) = lower(trim(:category))', {
            category,
        })
            .orderBy('product.id', 'ASC')
            .getMany()).map((row) => this.map(row));
    }
    async findFeatured() {
        return (await this.products.find({
            where: { isFeatured: true, deletedAt: IsNull() },
            relations: { category: true },
            order: { id: 'ASC' },
        })).map((row) => this.map(row));
    }
    async create(dto) {
        this.assertProductFields(dto);
        const category = await this.categories
            .createQueryBuilder('category')
            .setLock('pessimistic_read')
            .where('lower(trim(category.name)) = lower(trim(:name))', {
            name: dto.category,
        })
            .getOne();
        if (!category)
            throw new BadRequestException('Category does not exist');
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
        return this.map(await this.products.save(row, { reload: true }).then(async (saved) => this.products.findOneOrFail({
            where: { id: saved.id },
            relations: { category: true },
        })));
    }
    async update(id, dto) {
        this.assertProductFields(dto);
        await this.dataSource.transaction(async (manager) => {
            const repo = manager.getRepository(ProductEntity);
            const row = await repo
                .createQueryBuilder('product')
                .setLock('pessimistic_write')
                .where('product.id = :id AND product.deleted_at IS NULL', { id })
                .getOne();
            if (!row)
                throw new NotFoundException(`Product with id ${id} not found`);
            if (dto.category !== undefined) {
                const category = await manager
                    .getRepository(CategoryEntity)
                    .createQueryBuilder('category')
                    .setLock('pessimistic_read')
                    .where('lower(trim(category.name)) = lower(trim(:name))', {
                    name: dto.category,
                })
                    .getOne();
                if (!category)
                    throw new BadRequestException('Category does not exist');
                row.categoryId = category.id;
            }
            if (dto.name !== undefined)
                row.name = dto.name.trim();
            if (dto.price !== undefined)
                row.price = dto.price.toFixed(2);
            if (dto.stock !== undefined)
                row.stock = dto.stock;
            if (dto.description !== undefined)
                row.description = dto.description.trim();
            if (dto.imageUrl !== undefined)
                row.imageUrl = dto.imageUrl;
            if (dto.isFeatured !== undefined)
                row.isFeatured = dto.isFeatured;
            await repo.save(row);
        });
        return this.findOne(id);
    }
    async remove(id) {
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
    async setStock(id, stock) {
        if (!Number.isSafeInteger(stock) || stock < 0 || stock > MAX_PRODUCT_STOCK)
            throw new BadRequestException('Stock must be an integer from 0 to 1000000');
        return this.update(id, { stock });
    }
    assertProductFields(dto) {
        if (dto.name !== undefined &&
            (!dto.name.trim() || dto.name.trim().length > 120))
            throw new BadRequestException('Invalid product name');
        if (dto.category !== undefined &&
            (!dto.category.trim() || dto.category.trim().length > 60))
            throw new BadRequestException('Invalid product category');
        if (dto.price !== undefined &&
            (!Number.isFinite(dto.price) ||
                dto.price < 0 ||
                dto.price > 1_000_000_000 ||
                Math.round(dto.price * 100) !== dto.price * 100))
            throw new BadRequestException('Invalid product price');
        if (dto.stock !== undefined &&
            (!Number.isSafeInteger(dto.stock) ||
                dto.stock < 0 ||
                dto.stock > MAX_PRODUCT_STOCK))
            throw new BadRequestException('Invalid product stock');
        if (dto.description !== undefined &&
            (!dto.description.trim() || dto.description.length > 2000))
            throw new BadRequestException('Invalid product description');
        if (dto.imageUrl !== undefined && !/^https?:\/\//i.test(dto.imageUrl))
            throw new BadRequestException('Invalid product image URL');
        if (dto.isFeatured !== undefined && typeof dto.isFeatured !== 'boolean')
            throw new BadRequestException('Invalid featured flag');
    }
    map(row) {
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
};
ProductsService = __decorate([
    Injectable(),
    __param(0, InjectRepository(ProductEntity)),
    __param(1, InjectRepository(CategoryEntity)),
    __metadata("design:paramtypes", [Repository,
        Repository,
        DataSource])
], ProductsService);
export { ProductsService };
//# sourceMappingURL=products.service.js.map