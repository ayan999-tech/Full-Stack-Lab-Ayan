import { OnModuleInit } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import type { AuthenticatedUser } from '../common/auth.types.js';
import { UsersService } from '../users/users.service.js';
export declare class AuthService implements OnModuleInit {
    private readonly users;
    private readonly dataSource;
    private readonly jwt;
    private readonly loginAttempts;
    constructor(users: UsersService, dataSource: DataSource, jwt: JwtService);
    onModuleInit(): Promise<void>;
    register(name: string, email: string, password: string, source: string): Promise<import("../users/users.service.js").PublicUser>;
    login(email: string, password: string, source: string): Promise<{
        accessToken: string;
        tokenType: 'Bearer';
        expiresIn: number;
    }>;
    authenticate(token: string): Promise<AuthenticatedUser | null>;
    logout(token: string): Promise<void>;
    changePassword(userId: number, currentPassword: string, newPassword: string): Promise<{
        message: string;
    }>;
    private consumeAttempt;
    private verifiedSessionIdentity;
}
