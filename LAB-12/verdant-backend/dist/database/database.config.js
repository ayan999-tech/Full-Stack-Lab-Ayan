import { AuthSessionEntity, CartEntity, CartItemEntity, CategoryEntity, OrderEntity, OrderItemEntity, ProductEntity, UserEntity, } from './entities.js';
import { CreateVerdantSchema1766000000000 } from './migrations/1766000000000-CreateVerdantSchema.js';
function integerSetting(name, fallback, min, max) {
    const raw = process.env[name] ?? String(fallback);
    const value = Number(raw);
    if (!/^\d+$/.test(raw) ||
        !Number.isSafeInteger(value) ||
        value < min ||
        value > max) {
        throw new Error(`${name} must be an integer from ${min} to ${max}`);
    }
    return value;
}
function booleanSetting(name, fallback) {
    const raw = process.env[name] ?? String(fallback);
    if (raw !== 'true' && raw !== 'false')
        throw new Error(`${name} must be true or false`);
    return raw === 'true';
}
export function databaseOptions() {
    const isTest = process.env.NODE_ENV === 'test';
    const prefix = isTest ? 'TEST_DB_' : 'DB_';
    const get = (name) => process.env[`${prefix}${name}`];
    const database = get('NAME') ?? (isTest ? '' : 'verdant_market');
    if (!/^[a-z][a-z0-9_]{0,62}$/.test(database))
        throw new Error('DB_NAME must be a valid PostgreSQL database name');
    if (isTest && !database.endsWith('_test'))
        throw new Error('TEST_DB_NAME must end with _test');
    const host = get('HOST') ?? 'localhost';
    const username = get('USER') ?? (isTest ? '' : 'verdant_app');
    const password = get('PASSWORD');
    if (!host.trim())
        throw new Error('DB_HOST must not be empty');
    if (!username.trim())
        throw new Error('DB_USER must not be empty');
    if (!password)
        throw new Error('DB_PASSWORD must be configured');
    const ssl = booleanSetting(`${prefix}SSL`, false);
    return {
        type: 'postgres',
        host,
        port: integerSetting(`${prefix}PORT`, 5432, 1, 65535),
        database,
        username,
        password,
        ssl: ssl ? { rejectUnauthorized: true } : false,
        entities: [
            UserEntity,
            AuthSessionEntity,
            CategoryEntity,
            ProductEntity,
            CartEntity,
            CartItemEntity,
            OrderEntity,
            OrderItemEntity,
        ],
        migrations: [CreateVerdantSchema1766000000000],
        synchronize: false,
        dropSchema: false,
        migrationsRun: false,
        extra: {
            max: integerSetting(`${prefix}POOL_MAX`, 10, 1, 50),
            connectionTimeoutMillis: integerSetting(`${prefix}CONNECT_TIMEOUT_MS`, 5000, 100, 60000),
            statement_timeout: integerSetting(`${prefix}STATEMENT_TIMEOUT_MS`, 10000, 100, 120000),
        },
    };
}
//# sourceMappingURL=database.config.js.map