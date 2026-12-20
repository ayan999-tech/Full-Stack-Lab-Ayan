import { UsersService } from './users.service.js';
import type { AuthenticatedUser } from '../common/auth.types.js';
import { ProfileDto } from '../common/request-validation.pipe.js';
export declare class UsersController {
    private readonly users;
    constructor(users: UsersService);
    me(user: AuthenticatedUser): Promise<import("./users.service.js").PublicUser>;
    update(user: AuthenticatedUser, body: ProfileDto): Promise<import("./users.service.js").PublicUser>;
    list(): Promise<import("./users.service.js").PublicUser[]>;
    findOne(id: number): Promise<import("./users.service.js").PublicUser>;
}
