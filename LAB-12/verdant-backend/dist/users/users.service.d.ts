import type { UserRole } from '../common/auth.types.js';
export interface UserRecord {
    id: number;
    name: string;
    email: string;
    passwordHash: string;
    role: UserRole;
    active: boolean;
    createdAt: Date;
}
export declare class UsersService {
    private readonly users;
    private nextId;
    create(name: string, email: string, password: string): Promise<Omit<UserRecord, 'passwordHash'>>;
    createDevelopmentAdmin(name: string, email: string, password: string): Promise<void>;
    updateName(id: number, name: string): Omit<UserRecord, 'passwordHash'>;
    changePassword(id: number, currentPassword: string, newPassword: string): Promise<void>;
    findByEmail(email: string): UserRecord | undefined;
    findById(id: number): UserRecord;
    verifyPassword(user: UserRecord, password: string): Promise<boolean>;
    checkPassword(encoded: string, password: string): Promise<boolean>;
    toPublic(user: UserRecord): Omit<UserRecord, 'passwordHash'>;
    listPublic(): Omit<UserRecord, 'passwordHash'>[];
}
