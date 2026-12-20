import type { Request } from 'express';
import { AuthService } from './auth.service.js';
import { ChangePasswordDto, LoginDto, RegisterDto } from '../common/request-validation.pipe.js';
import type { AuthenticatedUser } from '../common/auth.types.js';
export declare class AuthController {
    private readonly auth;
    constructor(auth: AuthService);
    register(body: RegisterDto, request: Request): Promise<Omit<import("../users/users.service.js").UserRecord, "passwordHash">>;
    login(body: LoginDto, request: Request): Promise<{
        accessToken: string;
        tokenType: "Bearer";
        expiresIn: number;
    }>;
    logout(request: Request): {
        message: string;
    };
}
export declare class UserCredentialsController {
    private readonly auth;
    constructor(auth: AuthService);
    changePassword(user: AuthenticatedUser, body: ChangePasswordDto): Promise<{
        message: string;
    }>;
}
