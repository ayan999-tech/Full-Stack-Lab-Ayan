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
import { BadRequestException, ConflictException, Injectable, NotFoundException, } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { CategoryEntity, ProductEntity } from '../database/entities.js';
let CategoriesService = class CategoriesService {
    categories;
    products;
    dataSource;
    constructor(categories, products, dataSource) {
        this.categories = categories;
        this.products = products;
        this.dataSource = dataSource;
    }
    async findAll() {
        return (await this.categories.find({ order: { id: 'ASC' } })).map(this.map);
    }
    async findOne(id) {
        const row = await this.categories.findOne({ where: { id } });
        if (!row)
            throw new NotFoundException('Category not found');
        return this.map(row);
    }
    async create(name) {
        const normalized = name.trim();
        this.assertName(normalized);
        try {
            return this.map(await this.categories.save(this.categories.create({ name: normalized })));
        }
        catch (error) {
            if (this.uniqueViolation(error))
                throw new ConflictException('Category already exists');
            throw error;
        }
    }
    async update(id, name) {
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
                if (!category)
                    throw new NotFoundException('Category not found');
                const used = await manager
                    .getRepository(ProductEntity)
                    .createQueryBuilder('product')
                    .where('product.category_id = :id', { id })
                    .getExists();
                if (used)
                    throw new ConflictException('A category used by products cannot be renamed');
                category.name = normalized;
                return this.map(await repo.save(category));
            });
        }
        catch (error) {
            if (this.uniqueViolation(error))
                throw new ConflictException('Category already exists');
            throw error;
        }
    }
    async remove(id) {
        return this.dataSource
            .transaction(async (manager) => {
            const repo = manager.getRepository(CategoryEntity);
            const category = await repo
                .createQueryBuilder('category')
                .setLock('pessimistic_write')
                .where('category.id = :id', { id })
                .getOne();
            if (!category)
                throw new NotFoundException('Category not found');
            const result = await repo.delete(id);
            if (!result.affected)
                throw new NotFoundException('Category not found');
            return { message: `Category ${id} deleted` };
        })
            .catch((error) => {
            if (error &&
                typeof error === 'object' &&
                'code' in error &&
                error.code === '23503')
                throw new ConflictException('A category used by products cannot be deleted');
            throw error;
        });
    }
    assertName(name) {
        if (!name || name.length > 60)
            throw new BadRequestException('Category name must contain 1–60 characters');
    }
    map = (row) => ({
        id: row.id,
        name: row.name,
    });
    uniqueViolation(error) {
        return (!!error &&
            typeof error === 'object' &&
            'code' in error &&
            error.code === '23505');
    }
};
CategoriesService = __decorate([
    Injectable(),
    __param(0, InjectRepository(CategoryEntity)),
    __param(1, InjectRepository(ProductEntity)),
    __metadata("design:paramtypes", [Repository,
        Repository,
        DataSource])
], CategoriesService);
export { CategoriesService };
//# sourceMappingURL=categories.service.js.map