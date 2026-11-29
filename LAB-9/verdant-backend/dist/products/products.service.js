var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
import { BadRequestException, Injectable, NotFoundException, } from '@nestjs/common';
import { MAX_PRODUCT_STOCK } from './product.entity.js';
let ProductsService = class ProductsService {
    validCategories = new Set(['Audio', 'Travel', 'Home', 'Workspace', 'Apparel', 'Wellness'].map((category) => category.toLowerCase()));
    products = [
        {
            id: 1,
            name: 'Studio Loop Headphones',
            category: 'Audio',
            price: 89,
            stock: 50,
            description: 'Calm, immersive sound in a soft-touch finish.',
            imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e',
            isFeatured: true,
            createdAt: new Date(),
        },
        {
            id: 2,
            name: 'Olive Daypack',
            category: 'Travel',
            price: 74,
            stock: 30,
            description: 'A durable everyday carry with room to breathe.',
            imageUrl: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62',
            isFeatured: false,
            createdAt: new Date(),
        },
        {
            id: 3,
            name: 'Morning Mug',
            category: 'Home',
            price: 28,
            stock: 100,
            description: 'Hand-finished stoneware for slower first sips.',
            imageUrl: 'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d',
            isFeatured: true,
            createdAt: new Date(),
        },
        {
            id: 4,
            name: 'Arc Desk Lamp',
            category: 'Workspace',
            price: 54,
            stock: 40,
            description: 'Soft directional light for focused work.',
            imageUrl: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c',
            isFeatured: false,
            createdAt: new Date(),
        },
        {
            id: 5,
            name: 'Daily Overshirt',
            category: 'Apparel',
            price: 62,
            stock: 60,
            description: 'Easy layers in breathable brushed cotton.',
            imageUrl: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab',
            isFeatured: false,
            createdAt: new Date(),
        },
        {
            id: 6,
            name: 'Clear Flow Bottle',
            category: 'Wellness',
            price: 27,
            stock: 80,
            description: 'Clean hydration with a satisfying glass weight.',
            imageUrl: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8',
            isFeatured: false,
            createdAt: new Date(),
        },
        {
            id: 7,
            name: 'Field Notes No. 04',
            category: 'Workspace',
            price: 19,
            stock: 120,
            description: 'Paper that invites the next good idea to land.',
            imageUrl: 'https://images.unsplash.com/photo-1544816155-12df9643f363',
            isFeatured: true,
            createdAt: new Date(),
        },
        {
            id: 8,
            name: 'Pack Smart Organizer',
            category: 'Travel',
            price: 39,
            stock: 55,
            description: 'Small compartments for a calmer departure.',
            imageUrl: 'https://images.unsplash.com/photo-1553531384-cc64ac80f931',
            isFeatured: false,
            createdAt: new Date(),
        },
    ];
    nextId = 9;
    findAll() {
        return this.products.map((product) => this.copy(product));
    }
    findOne(id) {
        const product = this.products.find((p) => p.id === id);
        if (!product)
            throw new NotFoundException(`Product with id ${id} not found`);
        return this.copy(product);
    }
    findByCategory(category) {
        return this.products
            .filter((p) => p.category.toLowerCase() === category.toLowerCase())
            .map((product) => this.copy(product));
    }
    findFeatured() {
        return this.products
            .filter((p) => p.isFeatured)
            .map((product) => this.copy(product));
    }
    create(dto) {
        if (this.products.length >= 10_000)
            throw new BadRequestException('In-memory product capacity reached');
        this.assertProductFields(dto);
        this.assertCategory(dto.category);
        const product = {
            id: this.nextId++,
            name: dto.name.trim(),
            category: dto.category.trim(),
            price: dto.price,
            stock: dto.stock,
            description: dto.description.trim(),
            imageUrl: dto.imageUrl,
            isFeatured: dto.isFeatured,
            createdAt: new Date(),
        };
        this.products.push(product);
        return this.copy(product);
    }
    update(id, dto) {
        const product = this.products.find((entry) => entry.id === id);
        if (!product)
            throw new NotFoundException(`Product with id ${id} not found`);
        this.assertProductFields(dto);
        if (dto.name !== undefined)
            product.name = dto.name.trim();
        if (dto.category !== undefined) {
            this.assertCategory(dto.category);
            product.category = dto.category.trim();
        }
        if (dto.price !== undefined)
            product.price = dto.price;
        if (dto.stock !== undefined)
            product.stock = dto.stock;
        if (dto.description !== undefined)
            product.description = dto.description.trim();
        if (dto.imageUrl !== undefined)
            product.imageUrl = dto.imageUrl;
        if (dto.isFeatured !== undefined)
            product.isFeatured = dto.isFeatured;
        return this.copy(product);
    }
    remove(id) {
        const index = this.products.findIndex((p) => p.id === id);
        if (index === -1)
            throw new NotFoundException(`Product with id ${id} not found`);
        this.products.splice(index, 1);
        return { message: `Product ${id} deleted successfully` };
    }
    setStock(id, stock) {
        if (!Number.isSafeInteger(stock) || stock < 0 || stock > MAX_PRODUCT_STOCK)
            throw new BadRequestException('Stock must be an integer from 0 to 1000000');
        const product = this.products.find((entry) => entry.id === id);
        if (!product)
            throw new NotFoundException(`Product with id ${id} not found`);
        product.stock = stock;
        return this.copy(product);
    }
    addCategory(name) {
        this.validCategories.add(name.toLowerCase());
    }
    removeCategory(name) {
        this.validCategories.delete(name.toLowerCase());
    }
    assertCategory(name) {
        if (!this.validCategories.has(name.trim().toLowerCase()))
            throw new BadRequestException('Category does not exist');
    }
    assertProductFields(dto) {
        if (dto.name !== undefined &&
            (!dto.name.trim() || dto.name.trim().length > 120))
            throw new BadRequestException('Invalid product name');
        if (dto.category !== undefined &&
            (!dto.category.trim() || dto.category.trim().length > 60))
            throw new BadRequestException('Invalid product category');
        if (dto.price !== undefined &&
            (!Number.isFinite(dto.price) ||
                dto.price < 0 ||
                dto.price > 1_000_000_000 ||
                Math.round(dto.price * 100) !== dto.price * 100))
            throw new BadRequestException('Invalid product price');
        if (dto.stock !== undefined &&
            (!Number.isSafeInteger(dto.stock) ||
                dto.stock < 0 ||
                dto.stock > MAX_PRODUCT_STOCK))
            throw new BadRequestException('Invalid product stock');
        if (dto.description !== undefined &&
            (!dto.description.trim() || dto.description.length > 2000))
            throw new BadRequestException('Invalid product description');
        if (dto.imageUrl !== undefined && !/^https?:\/\//i.test(dto.imageUrl))
            throw new BadRequestException('Invalid product image URL');
        if (dto.isFeatured !== undefined && typeof dto.isFeatured !== 'boolean')
            throw new BadRequestException('Invalid featured flag');
    }
    copy(product) {
        return {
            id: product.id,
            name: product.name,
            category: product.category,
            price: product.price,
            stock: product.stock,
            description: product.description,
            imageUrl: product.imageUrl,
            isFeatured: product.isFeatured,
            createdAt: new Date(product.createdAt),
        };
    }
};
ProductsService = __decorate([
    Injectable()
], ProductsService);
export { ProductsService };
//# sourceMappingURL=products.service.js.map