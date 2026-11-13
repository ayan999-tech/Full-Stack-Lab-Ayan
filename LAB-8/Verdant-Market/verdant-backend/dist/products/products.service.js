var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
import { Injectable, NotFoundException } from '@nestjs/common';
let ProductsService = class ProductsService {
    products = [
        { id: 1, name: 'Studio Loop Headphones', category: 'Audio', price: 89, stock: 50, description: 'Calm, immersive sound in a soft-touch finish.', imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e', isFeatured: true, createdAt: new Date() },
        { id: 2, name: 'Olive Daypack', category: 'Travel', price: 74, stock: 30, description: 'A durable everyday carry with room to breathe.', imageUrl: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62', isFeatured: false, createdAt: new Date() },
        { id: 3, name: 'Morning Mug', category: 'Home', price: 28, stock: 100, description: 'Hand-finished stoneware for slower first sips.', imageUrl: 'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d', isFeatured: true, createdAt: new Date() },
        { id: 4, name: 'Arc Desk Lamp', category: 'Workspace', price: 54, stock: 40, description: 'Soft directional light for focused work.', imageUrl: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c', isFeatured: false, createdAt: new Date() },
        { id: 5, name: 'Daily Overshirt', category: 'Apparel', price: 62, stock: 60, description: 'Easy layers in breathable brushed cotton.', imageUrl: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab', isFeatured: false, createdAt: new Date() },
        { id: 6, name: 'Clear Flow Bottle', category: 'Wellness', price: 27, stock: 80, description: 'Clean hydration with a satisfying glass weight.', imageUrl: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8', isFeatured: false, createdAt: new Date() },
        { id: 7, name: 'Field Notes No. 04', category: 'Workspace', price: 19, stock: 120, description: 'Paper that invites the next good idea to land.', imageUrl: 'https://images.unsplash.com/photo-1544816155-12df9643f363', isFeatured: true, createdAt: new Date() },
        { id: 8, name: 'Pack Smart Organizer', category: 'Travel', price: 39, stock: 55, description: 'Small compartments for a calmer departure.', imageUrl: 'https://images.unsplash.com/photo-1553531384-cc64ac80f931', isFeatured: false, createdAt: new Date() },
    ];
    nextId = 9;
    findAll() { return this.products; }
    findOne(id) {
        const product = this.products.find(p => p.id === id);
        if (!product)
            throw new NotFoundException(`Product with id ${id} not found`);
        return product;
    }
    findByCategory(category) {
        return this.products.filter(p => p.category.toLowerCase() === category.toLowerCase());
    }
    findFeatured() { return this.products.filter(p => p.isFeatured); }
    create(dto) {
        const product = { id: this.nextId++, ...dto, createdAt: new Date() };
        this.products.push(product);
        return product;
    }
    update(id, dto) {
        const product = this.findOne(id);
        Object.assign(product, dto);
        return product;
    }
    remove(id) {
        const index = this.products.findIndex(p => p.id === id);
        if (index === -1)
            throw new NotFoundException(`Product with id ${id} not found`);
        this.products.splice(index, 1);
        return { message: `Product ${id} deleted successfully` };
    }
};
ProductsService = __decorate([
    Injectable()
], ProductsService);
export { ProductsService };
//# sourceMappingURL=products.service.js.map