import { CategoriesService } from './categories.service.js';
import { CategoryDto } from '../common/request-validation.pipe.js';
export declare class CategoriesController {
    private readonly categories;
    constructor(categories: CategoriesService);
    findAll(): Promise<import("./categories.service.js").Category[]>;
    findOne(id: number): Promise<import("./categories.service.js").Category>;
    create(body: CategoryDto): Promise<import("./categories.service.js").Category>;
    update(id: number, body: CategoryDto): Promise<import("./categories.service.js").Category>;
    remove(id: number): Promise<{
        message: string;
    }>;
}
