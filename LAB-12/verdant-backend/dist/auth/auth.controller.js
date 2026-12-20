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
import { Body, Controller, Patch, Post, Req } from '@nestjs/common';
import { AuthService } from './auth.service.js';
import { Public } from '../common/auth.decorators.js';
import { ChangePasswordDto, LoginDto, RegisterDto, } from '../common/request-validation.pipe.js';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { CurrentUser } from '../common/auth.decorators.js';
let AuthController = class AuthController {
    auth;
    constructor(auth) {
        this.auth = auth;
    }
    register(body, request) {
        return this.auth.register(body.name, body.email, body.password, request.ip ?? 'unknown');
    }
    login(body, request) {
        const source = request.ip ?? 'unknown';
        return this.auth.login(body.email, body.password, source);
    }
    async logout(request) {
        await this.auth.logout(request.headers.authorization?.slice(7) ?? '');
        return { message: 'Logged out' };
    }
};
__decorate([
    Public(),
    Post('register'),
    __param(0, Body()),
    __param(1, Req()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [RegisterDto, Object]),
    __metadata("design:returntype", void 0)
], AuthController.prototype, "register", null);
__decorate([
    Public(),
    Post('login'),
    __param(0, Body()),
    __param(1, Req()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [LoginDto, Object]),
    __metadata("design:returntype", void 0)
], AuthController.prototype, "login", null);
__decorate([
    Post('logout'),
    ApiBearerAuth(),
    __param(0, Req()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "logout", null);
AuthController = __decorate([
    Controller('auth'),
    ApiTags('Authentication'),
    __metadata("design:paramtypes", [AuthService])
], AuthController);
export { AuthController };
let UserCredentialsController = class UserCredentialsController {
    auth;
    constructor(auth) {
        this.auth = auth;
    }
    changePassword(user, body) {
        return this.auth.changePassword(user.id, body.currentPassword, body.newPassword);
    }
};
__decorate([
    Patch('password'),
    ApiBearerAuth(),
    __param(0, CurrentUser()),
    __param(1, Body()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, ChangePasswordDto]),
    __metadata("design:returntype", void 0)
], UserCredentialsController.prototype, "changePassword", null);
UserCredentialsController = __decorate([
    Controller('users/me'),
    ApiTags('Users'),
    __metadata("design:paramtypes", [AuthService])
], UserCredentialsController);
export { UserCredentialsController };
//# sourceMappingURL=auth.controller.js.map