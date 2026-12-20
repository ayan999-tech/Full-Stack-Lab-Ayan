import { ProductsService } from './products.service.js';
import { CreateProductDto } from './dto/create-product.dto.js';
import { UpdateProductDto } from './dto/update-product.dto.js';
export declare class ProductsController {
    private readonly productsService;
    constructor(productsService: ProductsService);
    findAll(): import("./product.entity.js").Product[];
    findFeatured(): import("./product.entity.js").Product[];
    findByCategory(category: string): import("./product.entity.js").Product[];
    findOne(id: number): import("./product.entity.js").Product;
    create(createProductDto: CreateProductDto): import("./product.entity.js").Product;
    update(id: number, updateProductDto: UpdateProductDto): import("./product.entity.js").Product;
    remove(id: number): {
        message: string;
    };
}
