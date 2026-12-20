var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { HttpException, Injectable, UnauthorizedException, } from '@nestjs/common';
import { randomBytes } from 'node:crypto';
import { UsersService } from '../users/users.service.js';
const DUMMY_PASSWORD_HASH = 'scrypt$76657264616e742d6d61726b65742d64756d6d792d73616c74$8c3d254158ed899a37b593ce7e4eeb7209c7d408bd47b44bde371e12f01772ffee72c55817e36db57f0338dfa5a7132968d1d2afaa7334c263de2be8c90844a9';
let AuthService = class AuthService {
    users;
    sessions = new Map();
    loginAttempts = new Map();
    ttlMs = 60 * 60 * 1000;
    constructor(users) {
        this.users = users;
    }
    async onModuleInit() {
        const email = process.env.DEV_ADMIN_EMAIL;
        const password = process.env.DEV_ADMIN_PASSWORD;
        if (process.env.NODE_ENV === 'production' || !email || !password)
            return;
        if (password.length < 16)
            throw new Error('DEV_ADMIN_PASSWORD must contain at least 16 characters');
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
            throw new Error('DEV_ADMIN_EMAIL must be a valid email');
        await this.users.createDevelopmentAdmin(process.env.DEV_ADMIN_NAME ?? 'Development Administrator', email, password);
    }
    async register(name, email, password, source) {
        this.consumeAttempt(`register:${source}`);
        return this.users.create(name, email, password);
    }
    async login(email, password, source) {
        this.consumeAttempt(`login:${source}`);
        const user = this.users.findByEmail(email);
        const valid = user
            ? await this.users.verifyPassword(user, password)
            : await this.users.checkPassword(DUMMY_PASSWORD_HASH, password);
        if (!user || !user.active || !valid) {
            throw new UnauthorizedException('Invalid email or password');
        }
        this.loginAttempts.delete(`login:${source}`);
        this.pruneExpired();
        if (this.sessions.size >= 10_000)
            throw new HttpException('Too many active sessions; retry later', 429);
        const accessToken = randomBytes(32).toString('base64url');
        this.sessions.set(accessToken, {
            userId: user.id,
            expiresAt: Date.now() + this.ttlMs,
        });
        return { accessToken, tokenType: 'Bearer', expiresIn: this.ttlMs / 1000 };
    }
    async authenticate(token) {
        const session = this.sessions.get(token);
        if (!session)
            return null;
        if (session.expiresAt <= Date.now()) {
            this.sessions.delete(token);
            return null;
        }
        try {
            const user = this.users.findById(session.userId);
            if (!user.active) {
                this.sessions.delete(token);
                return null;
            }
            return {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role,
            };
        }
        catch {
            this.sessions.delete(token);
            return null;
        }
    }
    logout(token) {
        this.sessions.delete(token);
    }
    async changePassword(userId, currentPassword, newPassword) {
        await this.users.changePassword(userId, currentPassword, newPassword);
        for (const [token, session] of this.sessions) {
            if (session.userId === userId)
                this.sessions.delete(token);
        }
        return { message: 'Password changed; sign in again' };
    }
    consumeAttempt(key) {
        const now = Date.now();
        for (const [entry, value] of this.loginAttempts)
            if (value.resetsAt <= now)
                this.loginAttempts.delete(entry);
        const attempt = this.loginAttempts.get(key);
        if (attempt && attempt.resetsAt > now && attempt.count >= 10)
            throw new HttpException('Too many attempts; retry later', 429);
        if (!attempt || attempt.resetsAt <= now) {
            if (this.loginAttempts.size >= 10_000)
                throw new HttpException('Authentication is temporarily unavailable; retry later', 429);
            this.loginAttempts.set(key, { count: 1, resetsAt: now + 60_000 });
        }
        else
            attempt.count += 1;
    }
    pruneExpired() {
        for (const [token, session] of this.sessions) {
            if (session.expiresAt <= Date.now())
                this.sessions.delete(token);
        }
    }
};
AuthService = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [UsersService])
], AuthService);
export { AuthService };
//# sourceMappingURL=auth.service.js.map