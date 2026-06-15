import { rakeDb } from 'orchid-orm/migrations/postgres-js';
import { BaseTable } from './base-table';
import { dbConfig } from './config';

export const change = rakeDb.run(dbConfig.database, {
  baseTable: BaseTable,
  migrationsPath: './migrations',
  snakeCase: true,
  import: (path) => import(path),
});
