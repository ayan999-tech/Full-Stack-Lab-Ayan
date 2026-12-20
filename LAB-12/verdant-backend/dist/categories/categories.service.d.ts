import { DataSource, Repository } from 'typeorm';
import { CategoryEntity, ProductEntity } from '../database/entities.js';
export interface Category {
    id: number;
    name: string;
}
export declare class CategoriesService {
    private readonly categories;
    private readonly products;
    private readonly dataSource;
    constructor(categories: Repository<CategoryEntity>, products: Repository<ProductEntity>, dataSource: DataSource);
    findAll(): Promise<Category[]>;
    findOne(id: number): Promise<Category>;
    create(name: string): Promise<Category>;
    update(id: number, name: string): Promise<Category>;
    remove(id: number): Promise<{
        message: string;
    }>;
    private assertName;
    private map;
    private uniqueViolation;
}
