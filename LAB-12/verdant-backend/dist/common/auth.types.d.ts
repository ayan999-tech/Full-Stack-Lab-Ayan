import type { Request } from 'express';
export type UserRole = 'customer' | 'admin';
export interface AuthenticatedUser {
    id: number;
    name: string;
    email: string;
    role: UserRole;
}
export interface AuthenticatedRequest extends Request {
    user?: AuthenticatedUser;
    requestId?: string;
}
