import Database from 'better-sqlite3';
import { mkdtempSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { beforeEach, expect, test, vi } from 'vitest';
import { buildApp } from '../src/app.js';
import { network } from '../src/auth.js';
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

test('every API route except login and health answers 401 without a valid token', async () => {
  const src = new URL('../src/', import.meta.url);
  const routes = readdirSync(src).flatMap((f) => [...readFileSync(new URL(f, src), 'utf8').matchAll(/app\.(get|post|put|patch|delete)(?:<[^(]*>)?\(\s*['"`](\/api\/[^'"`]*)/g)]
    .map((m) => ({ method: m[1].toUpperCase() as 'GET', url: m[2].replace(/:\w+/g, 'x') })));
  const all = readdirSync(src).map((f) => readFileSync(new URL(f, src), 'utf8').match(/['"`]\/api\/[^'"`]*['"`]\s*,\s*(\{|async)/g)?.length ?? 0).reduce((a, b) => a + b, 0);
  expect(routes.length).toBe(all);   // the search above missed no route
  expect(routes.map((r) => r.url)).toEqual(expect.arrayContaining(['/api/photos', '/api/ask', '/api/diary', '/api/export']));
  for (const { method, url } of routes.filter((r) => !['/api/login', '/api/health'].includes(r.url)))
    for (const headers of [{}, { authorization: 'Bearer nope' }])
      expect([method, url, (await app.inject({ method, url, headers })).statusCode]).toEqual([method, url, 401]);
});

test('guessing from many connections is stopped too; a device with a token keeps working', async () => {
  const from = (ip: string, password: string) => app.inject({ method: 'POST', url: '/api/login', headers: { 'fly-client-ip': ip }, payload: { password } });
  const { token } = (await from('9.9.9.9', 'besi-fliegt')).json();
  for (let i = 0; i < 8; i++) expect((await from(`2001:db8:1:2::${i + 1}`, 'wrong-one')).statusCode).toBe(401);
  expect((await from('2001:db8:1:2:ffff::9', 'besi-fliegt')).statusCode).toBe(429);   // same /64
  expect((await from('2001:db8:1:3::1', 'besi-fliegt')).statusCode).toBe(200);
  for (let i = 0; i < 52; i++) expect((await from(`10.0.0.${i}`, 'wrong-one')).statusCode).toBe(401);
  expect((await from('10.0.1.1', 'besi-fliegt')).statusCode).toBe(429);
  expect((await app.inject({ url: '/api/session', headers: { authorization: `Bearer ${token}` } })).statusCode).toBe(200);
});

test('the pause after wrong guesses ends after 10 minutes', async () => {
  vi.useFakeTimers({ toFake: ['Date'] });
  try {
    for (let i = 0; i < 8; i++) await login('wrong-one');
    expect((await login('besi-fliegt')).statusCode).toBe(429);
    vi.setSystemTime(Date.now() + 10 * 60_000 + 1);
    expect((await login('besi-fliegt')).statusCode).toBe(200);
  } finally { vi.useRealTimers(); }
});

test('IPv6 addresses are counted per /64', () => {
  expect(network('2001:db8::1')).toBe('2001:db8:0:0::/64');
  expect(network('2001:0db8:0:0:1:2:3:4')).toBe('2001:db8:0:0::/64');
  expect(network('::1')).toBe('0:0:0:0::/64');
  expect(network('::ffff:1.2.3.4')).toBe('::ffff:1.2.3.4');
  expect(network('1.2.3.4')).toBe('1.2.3.4');
});

test('serves the web app; unknown API paths are 401 without a token and 404 with one', async () => {
  expect((await app.inject('/anything')).body).toContain('trip');
  for (const url of ['/api/nothing', '/%61pi/nothing', '/api', '/API/photos/x/thumb']) expect([url, (await app.inject(url)).statusCode]).toEqual([url, 401]);
  const { token } = (await login('besi-fliegt')).json();
  expect((await app.inject({ url: '/api/nothing', headers: { authorization: `Bearer ${token}` } })).statusCode).toBe(404);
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
