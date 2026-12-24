import Database from 'better-sqlite3';
import { mkdtempSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { beforeEach, expect, test } from 'vitest';
import { buildApp } from '../src/app.js';
import Anthropic from '@anthropic-ai/sdk';
import { backup } from '../src/backup.js';
import { openDb, type DB } from '../src/db.js';

const ai = { claude: new Anthropic({ apiKey: 'test' }), dailyUsd: 2 };
let db: DB; let dir: string; let app: Awaited<ReturnType<typeof buildApp>>;
const login = (password: string) => app.inject({ method: 'POST', url: '/api/login', payload: { password } });

beforeEach(async () => {
  dir = mkdtempSync(path.join(tmpdir(), 'trip-'));
  const web = path.join(dir, 'web'); mkdirSync(web); writeFileSync(path.join(web, 'index.html'), '<title>trip</title>');
  db = openDb(dir);
  app = await buildApp({ db, dataDir: dir, password: 'besi-fliegt', webDir: web, ...ai });
  app.get('/api/private', async (r) => ({ device: r.deviceId }));
});

test('health is public', async () => {
  expect((await app.inject('/api/health')).json().ok).toBe(true);
});

test('login gives a token that opens the API; only its hash is stored', async () => {
  const { token } = (await login('besi-fliegt')).json();
  const ok = await app.inject({ url: '/api/private', headers: { authorization: `Bearer ${token}` } });
  expect(ok.statusCode).toBe(200);
  expect(ok.json().device).not.toBe('');
  expect(JSON.stringify(db.prepare('SELECT * FROM devices').all())).not.toContain(token);
});

test('no token, wrong token and revoked token get 401', async () => {
  expect((await app.inject('/api/private')).statusCode).toBe(401);
  expect((await app.inject('/%61pi/private')).statusCode).toBe(401);
  expect((await app.inject({ url: '/api/private', headers: { authorization: 'Bearer nope' } })).statusCode).toBe(401);
  const { token } = (await login('besi-fliegt')).json();
  db.prepare('UPDATE devices SET revoked_at = 1').run();
  expect((await app.inject({ url: '/api/private', headers: { authorization: `Bearer ${token}` } })).statusCode).toBe(401);
});

test('wrong password is refused, and guessing is stopped', async () => {
  for (let i = 0; i < 8; i++) expect((await login('wrong-one')).statusCode).toBe(401);
  expect((await login('besi-fliegt')).statusCode).toBe(429);
});

test('a missing or short password never lets anyone in', async () => {
  const a = await buildApp({ db, dataDir: dir, password: '', ...ai });
  expect((await a.inject({ method: 'POST', url: '/api/login', payload: { password: '' } })).statusCode).toBe(503);
});

test('serves the web app, but unknown API paths stay 404', async () => {
  expect((await app.inject('/anything')).body).toContain('trip');
  expect((await app.inject('/api/nothing')).statusCode).toBe(404);
});

test('a changed schema copies the database first and keeps the rows', async () => {
  await login('besi-fliegt');
  db.close();
  openDb(dir).close();
  expect(readdirSync(path.join(dir, 'backups'))).toHaveLength(0);
  const next = path.join(dir, 'schema.sql');
  writeFileSync(next, readFileSync(new URL('../db/schema.sql', import.meta.url), 'utf8') + '\nCREATE TABLE IF NOT EXISTS extra (id TEXT);');
  db = openDb(dir, next);
  expect(readdirSync(path.join(dir, 'backups'))).toHaveLength(1);
  expect(db.prepare('SELECT count(*) n FROM devices').get()).toEqual({ n: 1 });
});

test('backup needs login, is a complete copy, and only 7 days are kept', async () => {
  expect((await app.inject({ method: 'POST', url: '/api/admin/backup' })).statusCode).toBe(401);
  const { token } = (await login('besi-fliegt')).json();
  const backups = path.join(dir, 'backups');
  writeFileSync(path.join(backups, 'before-schema-x.db'), '');
  for (let d = 1; d <= 9; d++) await backup(db, dir, `2020-01-0${d}`);
  const r = await app.inject({ method: 'POST', url: '/api/admin/backup', headers: { authorization: `Bearer ${token}` } });
  const files = readdirSync(backups);
  expect(files).toHaveLength(8);
  expect(files).toContain('before-schema-x.db');
  expect(files).toContain(r.json().file);
  const copy = new Database(path.join(backups, r.json().file), { readonly: true });
  expect(copy.prepare('SELECT count(*) n FROM devices').get()).toEqual({ n: 1 });
  copy.close();
});
