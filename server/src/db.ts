// SQLite: opened once at start. db/schema.sql is the source of truth (CREATE IF NOT EXISTS).
// When schema.sql changed since the last start, the old database is copied first.
import Database from 'better-sqlite3';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export type DB = Database.Database;
const SCHEMA = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'db', 'schema.sql');

export function openDb(dataDir: string, schemaFile = SCHEMA): DB {
  for (const d of ['photos', 'audio', 'backups']) mkdirSync(path.join(dataDir, d), { recursive: true });
  const file = path.join(dataDir, 'app.db');
  const existed = existsSync(file);
  const db = new Database(file);
  db.pragma('busy_timeout = 5000');
  const sql = readFileSync(schemaFile, 'utf8');
  const hash = createHash('sha256').update(sql).digest('hex');
  if (existed && schemaHash(db) !== hash) {
    // VACUUM INTO makes a complete, consistent copy, including anything still in the WAL.
    const stamp = new Date().toISOString().replace(/[:.]/g, '-');
    db.prepare('VACUUM INTO ?').run(path.join(dataDir, 'backups', `before-schema-${stamp}.db`));
  }
  db.exec(sql);
  db.pragma('foreign_keys = ON');
  db.prepare('INSERT INTO meta (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value').run('schema_hash', hash);
  return db;
}

function schemaHash(db: DB): string | undefined {
  const has = db.prepare("SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = 'meta'").get();
  if (!has) return undefined;
  return (db.prepare("SELECT value FROM meta WHERE key = 'schema_hash'").get() as { value: string } | undefined)?.value;
}

/** 'YYYY-MM-DD' in Europe/Berlin. */
export const berlinDay = (t = Date.now()) => new Date(t).toLocaleDateString('sv-SE', { timeZone: 'Europe/Berlin' });
