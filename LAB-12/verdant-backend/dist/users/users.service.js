var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
import { ConflictException, Injectable, NotFoundException, UnauthorizedException, } from '@nestjs/common';
import { randomBytes, scrypt as scryptCallback, timingSafeEqual, } from 'node:crypto';
import { promisify } from 'node:util';
const scrypt = promisify(scryptCallback);
let UsersService = class UsersService {
    users = new Map();
    nextId = 1;
    async create(name, email, password) {
        if (this.users.size >= 100_000)
            throw new ConflictException('In-memory user capacity reached');
        const normalizedEmail = email.trim().toLowerCase();
        if ([...this.users.values()].some((user) => user.email === normalizedEmail)) {
            throw new ConflictException('An account with this email already exists');
        }
        if (this.users.size >= 100_000)
            throw new ConflictException('In-memory user capacity reached');
        const salt = randomBytes(16);
        const derived = (await scrypt(password, salt, 64));
        if ([...this.users.values()].some((user) => user.email === normalizedEmail)) {
            throw new ConflictException('An account with this email already exists');
        }
        if (this.users.size >= 100_000)
            throw new ConflictException('In-memory user capacity reached');
        const user = {
            id: this.nextId++,
            name: name.trim(),
            email: normalizedEmail,
            passwordHash: `scrypt$${salt.toString('hex')}$${derived.toString('hex')}`,
            role: 'customer',
            active: true,
            createdAt: new Date(),
        };
        this.users.set(user.id, user);
        return this.toPublic(user);
    }
    async createDevelopmentAdmin(name, email, password) {
        if (this.users.size >= 100_000)
            throw new ConflictException('In-memory user capacity reached');
        const normalizedEmail = email.trim().toLowerCase();
        if (this.findByEmail(normalizedEmail))
            return;
        const salt = randomBytes(16);
        const derived = (await scrypt(password, salt, 64));
        if (this.findByEmail(normalizedEmail))
            return;
        if (this.users.size >= 100_000)
            throw new ConflictException('In-memory user capacity reached');
        const user = {
            id: this.nextId++,
            name: name.trim(),
            email: normalizedEmail,
            passwordHash: `scrypt$${salt.toString('hex')}$${derived.toString('hex')}`,
            role: 'admin',
            active: true,
            createdAt: new Date(),
        };
        this.users.set(user.id, user);
    }
    updateName(id, name) {
        const user = this.findById(id);
        user.name = name.trim();
        return this.toPublic(user);
    }
    async changePassword(id, currentPassword, newPassword) {
        const user = this.findById(id);
        if (!(await this.verifyPassword(user, currentPassword))) {
            throw new UnauthorizedException('Current password is incorrect');
        }
        if (newPassword.length < 10 ||
            newPassword.length > 128 ||
            newPassword === currentPassword) {
            throw new ConflictException('New password must be 10–128 characters and differ from the current password');
        }
        const salt = randomBytes(16);
        const derived = (await scrypt(newPassword, salt, 64));
        user.passwordHash = `scrypt$${salt.toString('hex')}$${derived.toString('hex')}`;
    }
    findByEmail(email) {
        return [...this.users.values()].find((user) => user.email === email.trim().toLowerCase());
    }
    findById(id) {
        const user = this.users.get(id);
        if (!user)
            throw new NotFoundException('User not found');
        return user;
    }
    verifyPassword(user, password) {
        return this.checkPassword(user.passwordHash, password);
    }
    async checkPassword(encoded, password) {
        const [, saltHex, hashHex] = encoded.split('$');
        if (!saltHex || !hashHex)
            return false;
        const expected = Buffer.from(hashHex, 'hex');
        const actual = (await scrypt(password, Buffer.from(saltHex, 'hex'), expected.length));
        return (expected.length === actual.length && timingSafeEqual(expected, actual));
    }
    toPublic(user) {
        const { passwordHash: _secret, ...safe } = user;
        return { ...safe, createdAt: new Date(safe.createdAt) };
    }
    listPublic() {
        return [...this.users.values()].map((user) => this.toPublic(user));
    }
};
UsersService = __decorate([
    Injectable()
], UsersService);
export { UsersService };
//# sourceMappingURL=users.service.js.map