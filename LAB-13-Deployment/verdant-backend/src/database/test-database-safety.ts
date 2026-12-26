import type { DataSource } from 'typeorm';

/** Refuses test cleanup unless runtime and connected database identity both match. */
export async function assertAuthorizedTestDatabase(
  dataSource: DataSource,
): Promise<string> {
  if (process.env.NODE_ENV !== 'test')
    throw new Error('Database cleanup is allowed only when NODE_ENV=test');
  const expected = process.env.TEST_DB_NAME;
  if (!expected || !/^[a-z][a-z0-9_]*_test$/.test(expected))
    throw new Error(
      'TEST_DB_NAME must be explicitly configured and end in _test',
    );
  const rows = await dataSource.query('SELECT current_database() AS name');
  const actual = rows[0]?.name;
  if (actual !== expected || !String(actual).endsWith('_test'))
    throw new Error(
      'Connected database does not match the authorized test database',
    );
  return actual;
}
