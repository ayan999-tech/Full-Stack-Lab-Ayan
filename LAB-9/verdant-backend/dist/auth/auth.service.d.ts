import { OnModuleInit } from '@nestjs/common';
import type { AuthenticatedUser } from '../common/auth.types.js';
import { UsersService } from '../users/users.service.js';
export declare class AuthService implements OnModuleInit {
    private readonly users;
    private readonly sessions;
    private readonly loginAttempts;
    private readonly ttlMs;
    constructor(users: UsersService);
    onModuleInit(): Promise<void>;
    register(name: string, email: string, password: string, source: string): Promise<Omit<import("../users/users.service.js").UserRecord, "passwordHash">>;
    login(email: string, password: string, source: string): Promise<{
        accessToken: string;
        tokenType: 'Bearer';
        expiresIn: number;
    }>;
    authenticate(token: string): Promise<AuthenticatedUser | null>;
    logout(token: string): void;
    changePassword(userId: number, currentPassword: string, newPassword: string): Promise<{
        message: string;
    }>;
    private consumeAttempt;
    private pruneExpired;
}
