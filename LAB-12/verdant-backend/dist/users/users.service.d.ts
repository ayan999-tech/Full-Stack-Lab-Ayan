import { DataSource, Repository } from 'typeorm';
import { UserEntity } from '../database/entities.js';
import type { UserRole } from '../common/auth.types.js';
export type UserRecord = UserEntity;
export interface PublicUser {
    id: number;
    name: string;
    email: string;
    role: UserRole;
    active: boolean;
    createdAt: Date;
}
export declare class UsersService {
    private readonly users;
    private readonly dataSource;
    constructor(users: Repository<UserEntity>, dataSource: DataSource);
    create(name: string, email: string, password: string): Promise<PublicUser>;
    createDevelopmentAdmin(name: string, email: string, password: string): Promise<void>;
    updateName(id: number, name: string): Promise<PublicUser>;
    findByEmail(email: string): Promise<UserEntity | undefined>;
    findForAuthentication(email: string): Promise<UserEntity | undefined>;
    findById(id: number): Promise<UserEntity>;
    verifyPassword(user: UserEntity, password: string): Promise<boolean>;
    checkPassword(encoded: string, password: string): Promise<boolean>;
    changePassword(id: number, currentPassword: string, newPassword: string): Promise<void>;
    listPublic(): Promise<PublicUser[]>;
    toPublic(user: UserEntity): PublicUser;
    private findForAuthenticationById;
    private hashPassword;
    private isUniqueViolation;
}
