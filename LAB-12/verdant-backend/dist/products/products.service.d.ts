import { DataSource, Repository } from 'typeorm';
import { CategoryEntity, ProductEntity } from '../database/entities.js';
import { Product } from './product.entity.js';
import { CreateProductDto } from './dto/create-product.dto.js';
import { UpdateProductDto } from './dto/update-product.dto.js';
export declare class ProductsService {
    private readonly products;
    private readonly categories;
    private readonly dataSource;
    constructor(products: Repository<ProductEntity>, categories: Repository<CategoryEntity>, dataSource: DataSource);
    findAll(): Promise<Product[]>;
    findOne(id: number): Promise<Product>;
    findByCategory(category: string): Promise<Product[]>;
    findFeatured(): Promise<Product[]>;
    create(dto: CreateProductDto): Promise<Product>;
    update(id: number, dto: UpdateProductDto): Promise<Product>;
    remove(id: number): Promise<{
        message: string;
    }>;
    setStock(id: number, stock: number): Promise<Product>;
    private assertProductFields;
    private map;
}
