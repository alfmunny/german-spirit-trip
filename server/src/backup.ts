// Daily copy of the database: DATA_DIR/backups/YYYY-MM-DD.db, the newest 7 are kept.
// Copies made before a schema change (before-schema-*.db) are never deleted here.
import type { FastifyInstance } from 'fastify';
import { existsSync, readdirSync, renameSync, unlinkSync } from 'node:fs';
import path from 'node:path';
import { berlinDay, type DB } from './db.js';

export async function backup(db: DB, dataDir: string, day = berlinDay()): Promise<string> {
  const dir = path.join(dataDir, 'backups');
  const file = `${day}.db`;
  const tmp = path.join(dir, `${file}.part`);
  await db.backup(tmp);
  renameSync(tmp, path.join(dir, file));       // a half-written copy never replaces a good one
  const daily = readdirSync(dir).filter((f) => /^\d{4}-\d\d-\d\d\.db$/.test(f)).sort();
  for (const old of daily.slice(0, -7)) unlinkSync(path.join(dir, old));
  return file;
}

const berlinHour = () => Number(new Date().toLocaleString('en-GB', { timeZone: 'Europe/Berlin', hour: '2-digit', hour12: false }));

export function registerBackup(app: FastifyInstance, db: DB, dataDir: string) {
  let running: Promise<string> | null = null;
  const once = () => (running ??= backup(db, dataDir).finally(() => { running = null; }));
  app.post('/api/admin/backup', async () => ({ ok: true, file: await once() }));

  // From 03:00 on, if today's copy is missing. Also catches up after a restart.
  const check = () => {
    if (berlinHour() < 3 || existsSync(path.join(dataDir, 'backups', `${berlinDay()}.db`))) return;
    once().then((f) => app.log.info(`backup ${f}`), (err) => app.log.error({ err }, 'backup failed'));
  };
  let timer: NodeJS.Timeout | undefined;
  app.addHook('onListen', async () => { check(); timer = setInterval(check, 10 * 60_000); });
  app.addHook('onClose', async () => { clearInterval(timer); await running?.catch(() => {}); });
}
