import { UsersService } from './users.service.js';
import type { AuthenticatedUser } from '../common/auth.types.js';
import { ProfileDto } from '../common/request-validation.pipe.js';
export declare class UsersController {
    private readonly users;
    constructor(users: UsersService);
    me(user: AuthenticatedUser): Omit<import("./users.service.js").UserRecord, "passwordHash">;
    update(user: AuthenticatedUser, body: ProfileDto): Omit<import("./users.service.js").UserRecord, "passwordHash">;
    list(): Omit<import("./users.service.js").UserRecord, "passwordHash">[];
    findOne(id: number): Omit<import("./users.service.js").UserRecord, "passwordHash">;
}
