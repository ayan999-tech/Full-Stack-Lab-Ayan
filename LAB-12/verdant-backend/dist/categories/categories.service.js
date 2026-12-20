var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { BadRequestException, ConflictException, Injectable, NotFoundException, } from '@nestjs/common';
import { ProductsService } from '../products/products.service.js';
let CategoriesService = class CategoriesService {
    products;
    categories = [
        'Audio',
        'Travel',
        'Home',
        'Workspace',
        'Apparel',
        'Wellness',
    ].map((name, index) => ({ id: index + 1, name }));
    nextId = this.categories.length + 1;
    constructor(products) {
        this.products = products;
    }
    findAll() {
        return this.categories.map((category) => ({ ...category }));
    }
    findOne(id) {
        const category = this.categories.find((item) => item.id === id);
        if (!category)
            throw new NotFoundException('Category not found');
        return { ...category };
    }
    create(name) {
        if (this.categories.length >= 1000)
            throw new ConflictException('In-memory category capacity reached');
        const normalized = name.trim();
        this.assertName(normalized);
        if (this.categories.some((item) => item.name.toLowerCase() === normalized.toLowerCase()))
            throw new ConflictException('Category already exists');
        const category = { id: this.nextId++, name: normalized };
        this.categories.push(category);
        this.products.addCategory(normalized);
        return { ...category };
    }
    update(id, name) {
        const category = this.categories.find((item) => item.id === id);
        if (!category)
            throw new NotFoundException('Category not found');
        const normalized = name.trim();
        this.assertName(normalized);
        if (this.categories.some((item) => item.id !== id &&
            item.name.toLowerCase() === normalized.toLowerCase()))
            throw new ConflictException('Category already exists');
        if (this.products
            .findAll()
            .some((product) => product.category.toLowerCase() === category.name.toLowerCase()))
            throw new ConflictException('A category used by products cannot be renamed');
        this.products.removeCategory(category.name);
        category.name = normalized;
        this.products.addCategory(normalized);
        return { ...category };
    }
    remove(id) {
        const index = this.categories.findIndex((item) => item.id === id);
        if (index < 0)
            throw new NotFoundException('Category not found');
        if (this.products
            .findAll()
            .some((product) => product.category.toLowerCase() ===
            this.categories[index].name.toLowerCase()))
            throw new ConflictException('A category used by products cannot be deleted');
        this.products.removeCategory(this.categories[index].name);
        this.categories.splice(index, 1);
        return { message: `Category ${id} deleted` };
    }
    assertName(name) {
        if (!name || name.length > 60)
            throw new BadRequestException('Category name must contain 1–60 characters');
    }
};
CategoriesService = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [ProductsService])
], CategoriesService);
export { CategoriesService };
//# sourceMappingURL=categories.service.js.map