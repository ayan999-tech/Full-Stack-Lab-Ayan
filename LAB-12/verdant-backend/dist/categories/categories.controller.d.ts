import { CategoriesService } from './categories.service.js';
import { CategoryDto } from '../common/request-validation.pipe.js';
export declare class CategoriesController {
    private readonly categories;
    constructor(categories: CategoriesService);
    findAll(): import("./categories.service.js").Category[];
    findOne(id: number): import("./categories.service.js").Category;
    create(body: CategoryDto): import("./categories.service.js").Category;
    update(id: number, body: CategoryDto): import("./categories.service.js").Category;
    remove(id: number): {
        message: string;
    };
}
