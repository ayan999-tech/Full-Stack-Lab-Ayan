import { ProductsService } from './products.service.js';
import { CreateProductDto } from './dto/create-product.dto.js';
import { UpdateProductDto } from './dto/update-product.dto.js';
export declare class ProductsController {
    private readonly productsService;
    constructor(productsService: ProductsService);
    findAll(): Promise<import("./product.entity.js").Product[]>;
    findFeatured(): Promise<import("./product.entity.js").Product[]>;
    findByCategory(category: string): Promise<import("./product.entity.js").Product[]>;
    findOne(id: number): Promise<import("./product.entity.js").Product>;
    create(createProductDto: CreateProductDto): Promise<import("./product.entity.js").Product>;
    update(id: number, updateProductDto: UpdateProductDto): Promise<import("./product.entity.js").Product>;
    remove(id: number): Promise<{
        message: string;
    }>;
}
