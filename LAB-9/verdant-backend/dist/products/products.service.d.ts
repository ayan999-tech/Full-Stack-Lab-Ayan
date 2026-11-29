import { Product } from './product.entity.js';
import { CreateProductDto } from './dto/create-product.dto.js';
import { UpdateProductDto } from './dto/update-product.dto.js';
export declare class ProductsService {
    private readonly validCategories;
    private products;
    private nextId;
    findAll(): Product[];
    findOne(id: number): Product;
    findByCategory(category: string): Product[];
    findFeatured(): Product[];
    create(dto: CreateProductDto): Product;
    update(id: number, dto: UpdateProductDto): Product;
    remove(id: number): {
        message: string;
    };
    setStock(id: number, stock: number): Product;
    addCategory(name: string): void;
    removeCategory(name: string): void;
    private assertCategory;
    private assertProductFields;
    private copy;
}
