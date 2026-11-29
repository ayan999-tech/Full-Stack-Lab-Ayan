import { ProductsService } from '../products/products.service.js';
export interface Category {
    id: number;
    name: string;
}
export declare class CategoriesService {
    private readonly products;
    private readonly categories;
    private nextId;
    constructor(products: ProductsService);
    findAll(): Category[];
    findOne(id: number): Category;
    create(name: string): Category;
    update(id: number, name: string): Category;
    remove(id: number): {
        message: string;
    };
    private assertName;
}
