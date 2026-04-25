import * as SQLite from 'expo-sqlite';
import * as Crypto from 'expo-crypto';
import { CREATE_TABLES } from './schema';

let db: SQLite.SQLiteDatabase | null = null;

const DB_VERSION = 1;

export async function getDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (db) return db;
  db = await SQLite.openDatabaseAsync('grower_labores.db');
  await runMigrations(db);
  return db;
}

async function runMigrations(database: SQLite.SQLiteDatabase): Promise<void> {
  const result = await database.getFirstAsync<{ user_version: number }>(
    'PRAGMA user_version'
  );
  const currentVersion = result?.user_version ?? 0;

  if (currentVersion < DB_VERSION) {
    await database.execAsync(CREATE_TABLES);
    await seedAdminUser(database);
    await database.execAsync(`PRAGMA user_version = ${DB_VERSION}`);
  }
}

async function seedAdminUser(database: SQLite.SQLiteDatabase): Promise<void> {
  const existing = await database.getFirstAsync(
    'SELECT id FROM usuarios WHERE username = ?',
    ['admin']
  );
  if (existing) return;

  const hash = await Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    'admin'
  );
  await database.runAsync(
    'INSERT INTO usuarios (username, password_hash, nombre) VALUES (?, ?, ?)',
    ['admin', hash, 'Administrador']
  );
}
