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
import { ConflictException, Injectable, NotFoundException, UnauthorizedException, } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { randomBytes, scrypt as scryptCallback, timingSafeEqual, } from 'node:crypto';
import { promisify } from 'node:util';
import { DataSource, Repository } from 'typeorm';
import { AuthSessionEntity, UserEntity } from '../database/entities.js';
const scrypt = promisify(scryptCallback);
let UsersService = class UsersService {
    users;
    dataSource;
    constructor(users, dataSource) {
        this.users = users;
        this.dataSource = dataSource;
    }
    async create(name, email, password) {
        const normalizedEmail = email.trim().toLowerCase();
        const passwordHash = await this.hashPassword(password);
        try {
            const user = this.users.create({
                name: name.trim(),
                email: normalizedEmail,
                passwordHash,
                role: 'customer',
                active: true,
            });
            return this.toPublic(await this.users.save(user));
        }
        catch (error) {
            if (this.isUniqueViolation(error))
                throw new ConflictException('An account with this email already exists');
            throw error;
        }
    }
    async createDevelopmentAdmin(name, email, password) {
        const normalizedEmail = email.trim().toLowerCase();
        const existing = await this.findByEmail(normalizedEmail);
        if (existing) {
            if (existing.role !== 'admin')
                throw new ConflictException('Configured administrator email belongs to a customer account');
            return;
        }
        const passwordHash = await this.hashPassword(password);
        try {
            await this.users.save(this.users.create({
                name: name.trim(),
                email: normalizedEmail,
                passwordHash,
                role: 'admin',
                active: true,
            }));
        }
        catch (error) {
            if (!this.isUniqueViolation(error))
                throw error;
            const raced = await this.findByEmail(normalizedEmail);
            if (!raced || raced.role !== 'admin')
                throw new ConflictException('Configured administrator email belongs to a customer account');
        }
    }
    async updateName(id, name) {
        const result = await this.users.update({ id }, { name: name.trim() });
        if (!result.affected)
            throw new NotFoundException('User not found');
        return this.toPublic(await this.findById(id));
    }
    async findByEmail(email) {
        return ((await this.users.findOne({
            where: { email: email.trim().toLowerCase() },
        })) ?? undefined);
    }
    async findForAuthentication(email) {
        return ((await this.users
            .createQueryBuilder('user')
            .addSelect('user.passwordHash')
            .where('user.email = :email', { email: email.trim().toLowerCase() })
            .getOne()) ?? undefined);
    }
    async findById(id) {
        const user = await this.users.findOne({ where: { id } });
        if (!user)
            throw new NotFoundException('User not found');
        return user;
    }
    async verifyPassword(user, password) {
        const selected = user.passwordHash
            ? user
            : await this.findForAuthentication(user.email);
        return (!!selected?.passwordHash &&
            this.checkPassword(selected.passwordHash, password));
    }
    async checkPassword(encoded, password) {
        const [, saltHex, hashHex] = encoded.split('$');
        if (!saltHex || !hashHex)
            return false;
        try {
            const expected = Buffer.from(hashHex, 'hex');
            const actual = (await scrypt(password, Buffer.from(saltHex, 'hex'), expected.length));
            return (expected.length === actual.length && timingSafeEqual(expected, actual));
        }
        catch {
            return false;
        }
    }
    async changePassword(id, currentPassword, newPassword) {
        const initial = await this.findForAuthenticationById(id);
        if (!initial ||
            !(await this.checkPassword(initial.passwordHash, currentPassword)))
            throw new UnauthorizedException('Current password is incorrect');
        if (newPassword.length < 10 ||
            newPassword.length > 128 ||
            newPassword === currentPassword)
            throw new ConflictException('New password must be 10–128 characters and differ from the current password');
        const newHash = await this.hashPassword(newPassword);
        await this.dataSource.transaction(async (manager) => {
            const repo = manager.getRepository(UserEntity);
            const locked = await repo
                .createQueryBuilder('user')
                .setLock('pessimistic_write')
                .addSelect('user.passwordHash')
                .where('user.id = :id', { id })
                .getOne();
            if (!locked)
                throw new NotFoundException('User not found');
            if (locked.credentialVersion !== initial.credentialVersion ||
                locked.passwordHash !== initial.passwordHash)
                throw new UnauthorizedException('Current password is incorrect');
            locked.passwordHash = newHash;
            locked.credentialVersion += 1;
            await repo.save(locked);
            await manager
                .getRepository(AuthSessionEntity)
                .createQueryBuilder()
                .update()
                .set({ revokedAt: new Date() })
                .where('user_id = :id AND revoked_at IS NULL', { id })
                .execute();
        });
    }
    async listPublic() {
        return (await this.users.find({ order: { id: 'ASC' } })).map((user) => this.toPublic(user));
    }
    toPublic(user) {
        return {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
            active: user.active,
            createdAt: user.createdAt,
        };
    }
    async findForAuthenticationById(id) {
        return this.users
            .createQueryBuilder('user')
            .addSelect('user.passwordHash')
            .where('user.id = :id', { id })
            .getOne();
    }
    async hashPassword(password) {
        const salt = randomBytes(16);
        const derived = (await scrypt(password, salt, 64));
        return `scrypt$${salt.toString('hex')}$${derived.toString('hex')}`;
    }
    isUniqueViolation(error) {
        return (!!error &&
            typeof error === 'object' &&
            'code' in error &&
            error.code === '23505');
    }
};
UsersService = __decorate([
    Injectable(),
    __param(0, InjectRepository(UserEntity)),
    __metadata("design:paramtypes", [Repository,
        DataSource])
], UsersService);
export { UsersService };
//# sourceMappingURL=users.service.js.map