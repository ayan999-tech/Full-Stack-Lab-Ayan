import type { DataSource } from 'typeorm';
export declare function assertAuthorizedTestDatabase(dataSource: DataSource): Promise<string>;
