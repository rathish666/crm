import * as SQLite from 'expo-sqlite';

import { SCHEMA_STATEMENTS, SCHEMA_VERSION } from './schema';

const DATABASE_NAME = 'shopcrm.db';

let databasePromise: Promise<SQLite.SQLiteDatabase> | null = null;

/**
 * Opens the database once and reuses the connection.
 * Foreign keys are enabled per connection, as required.
 */
export function getDb(): Promise<SQLite.SQLiteDatabase> {
  if (!databasePromise) {
    databasePromise = openAndMigrate().catch((error) => {
      // Reset so a later attempt can retry instead of caching a failure forever.
      databasePromise = null;
      throw error;
    });
  }
  return databasePromise;
}

async function openAndMigrate(): Promise<SQLite.SQLiteDatabase> {
  const db = await SQLite.openDatabaseAsync(DATABASE_NAME);

  await db.execAsync('PRAGMA foreign_keys = ON;');
  // WAL improves write durability; some web builds reject it, so never block on it.
  try {
    await db.execAsync('PRAGMA journal_mode = WAL;');
  } catch {
    // Non-fatal: the default journal mode still works.
  }

  await migrate(db);
  return db;
}

async function migrate(db: SQLite.SQLiteDatabase): Promise<void> {
  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version;');
  const currentVersion = row?.user_version ?? 0;
  if (currentVersion >= SCHEMA_VERSION) {
    return;
  }

  await db.withTransactionAsync(async () => {
    for (const statement of SCHEMA_STATEMENTS) {
      await db.execAsync(statement);
    }
    // user_version does not accept bound parameters, and the value is a constant.
    await db.execAsync(`PRAGMA user_version = ${SCHEMA_VERSION};`);
  });
}
