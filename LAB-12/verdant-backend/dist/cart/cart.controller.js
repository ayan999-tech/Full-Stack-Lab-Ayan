var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
import { Body, Controller, Delete, Get, Param, Patch, Post, } from '@nestjs/common';
import { CartService } from './cart.service.js';
import { CurrentUser } from '../common/auth.decorators.js';
import { CartItemDto, QuantityDto } from '../common/request-validation.pipe.js';
import { PositiveIntPipe } from '../common/positive-int.pipe.js';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
let CartController = class CartController {
    cart;
    constructor(cart) {
        this.cart = cart;
    }
    get(user) {
        return this.cart.get(user.id);
    }
    add(user, body) {
        return this.cart.add(user.id, body.productId, body.quantity);
    }
    update(user, id, body) {
        return this.cart.update(user.id, id, body.quantity);
    }
    remove(user, id) {
        return this.cart.remove(user.id, id);
    }
    async clear(user) {
        await this.cart.clear(user.id);
        return { message: 'Cart cleared' };
    }
};
__decorate([
    Get(),
    __param(0, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], CartController.prototype, "get", null);
__decorate([
    Post('items'),
    __param(0, CurrentUser()),
    __param(1, Body()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, CartItemDto]),
    __metadata("design:returntype", void 0)
], CartController.prototype, "add", null);
__decorate([
    Patch('items/:productId'),
    __param(0, CurrentUser()),
    __param(1, Param('productId', PositiveIntPipe)),
    __param(2, Body()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number, QuantityDto]),
    __metadata("design:returntype", void 0)
], CartController.prototype, "update", null);
__decorate([
    Delete('items/:productId'),
    __param(0, CurrentUser()),
    __param(1, Param('productId', PositiveIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number]),
    __metadata("design:returntype", void 0)
], CartController.prototype, "remove", null);
__decorate([
    Delete(),
    __param(0, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], CartController.prototype, "clear", null);
CartController = __decorate([
    Controller('cart'),
    ApiTags('Cart'),
    ApiBearerAuth(),
    __metadata("design:paramtypes", [CartService])
], CartController);
export { CartController };
//# sourceMappingURL=cart.controller.js.map