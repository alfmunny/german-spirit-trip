import { randomUUID } from 'node:crypto';
import { mkdtempSync, readdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, expect, test } from 'vitest';
import { buildApp } from '../src/app.js';
import { openDb, type DB } from '../src/db.js';
import { fakeClaude, type Fake } from './fakeClaude.js';

let db: DB; let dir: string; let fake: Fake; let app: Awaited<ReturnType<typeof buildApp>>; let headers: Record<string, string>;
beforeEach(async () => {
  dir = mkdtempSync(path.join(tmpdir(), 'trip-'));
  fake = await fakeClaude(); db = openDb(dir);
  app = await buildApp({ db, dataDir: dir, password: 'besi-fliegt', claude: fake.claude, dailyUsd: 2 });
  headers = { authorization: `Bearer ${(await app.inject({ method: 'POST', url: '/api/login', payload: { password: 'besi-fliegt' } })).json().token}` };
});
afterEach(() => fake.close());
const n = (table: string) => (db.prepare(`SELECT count(*) n FROM ${table}`).get() as { n: number }).n;
const files = () => [...readdirSync(path.join(dir, 'photos')), ...readdirSync(path.join(dir, 'audio'))];
const del = (url: string, h: Record<string, string> = headers) => app.inject({ method: 'DELETE', url, headers: h });
async function upload(id: string, kind: string, qaId?: string) {
  const form = new FormData();
  form.set('id', id); form.set('kind', kind); form.set('takenAt', '1000'); if (qaId) form.set('qaId', qaId);
  form.set('file', new Blob(['data'], { type: 'audio/mp4' }), 'file');
  const r = new Response(form);
  return app.inject({ method: 'POST', url: '/api/photos', headers: { ...headers, 'content-type': r.headers.get('content-type')! }, payload: Buffer.from(await r.arrayBuffer()) });
}
const ask = (id: string, question: string, recent: object[] = []) => app.inject({ method: 'POST', url: '/api/ask', headers, payload: { id, intent: 'free', question, context: { recent } } });

test('a deleted photo is gone with its files, its star stays, and a late upload does not bring it back', async () => {
  const id = randomUUID(), keep = randomUUID();
  await upload(id, 'photo'); await upload(keep, 'audio');
  db.prepare("INSERT INTO clue_finds (id, clue_id, chapter, photo_id, method, found_at, created_at, updated_at) VALUES ('c', 'clue:x', 1, ?, 'parent', 1, 1, 1)").run(id);
  expect((await del(`/api/photos/${id}`, {})).statusCode).toBe(401);
  expect((await del('/api/photos/..%2Fapp.db')).statusCode).toBe(400);
  expect(n('photos')).toBe(2);
  for (let i = 0; i < 2; i++) expect((await del(`/api/photos/${id}`)).statusCode).toBe(200);
  expect(files()).toEqual([`${keep}.m4a`]);
  expect(db.prepare('SELECT photo_id FROM clue_finds').all()).toEqual([{ photo_id: null }]);
  expect((await upload(id, 'photo')).statusCode).toBe(200);
  expect(n('photos')).toBe(1);
  expect(files()).toHaveLength(1);
});

test('a deleted question takes its answer and recording along and is not answered again', async () => {
  const q = randomUUID(), later = randomUUID(), a = randomUUID();
  fake.next = { text: '雪。\n===\nSchnee.' };
  await ask(q, '为什么下雪？'); await upload(a, 'audio', q);
  await ask(later, '然后呢？', [{ q: '为什么下雪？', a: '雪。' }]);
  expect([n('qa'), n('photos')]).toEqual([2, 1]);
  expect((await del(`/api/questions/${q}`)).statusCode).toBe(200);
  expect([n('qa'), n('photos'), files().length]).toEqual([1, 0, 0]);
  expect(JSON.stringify(db.prepare('SELECT * FROM qa').all())).not.toContain('为什么下雪');
  const calls = fake.requests.length;
  expect((await ask(q, '为什么下雪？')).statusCode).toBe(410);
  await upload(randomUUID(), 'audio', q);
  expect([n('qa'), n('photos'), fake.requests.length]).toEqual([1, 0, calls]);
});

test('an older database keeps everything and is copied before the change', () => {
  const id = randomUUID();
  writeFileSync(path.join(dir, 'photos', `${id}.jpg`), 'x');
  db.prepare("INSERT INTO photos (id, kind, file_path, uploaded, created_at, updated_at) VALUES (?, 'photo', ?, 1, 1, 1)").run(id, `photos/${id}.jpg`);
  db.exec("DROP TABLE deleted_items; UPDATE meta SET value = 'old' WHERE key = 'schema_hash'");
  const again = openDb(dir);
  expect(again.prepare('SELECT id FROM photos').all()).toEqual([{ id }]);
  expect(again.prepare('SELECT count(*) n FROM deleted_items').get()).toEqual({ n: 0 });
  expect(readdirSync(path.join(dir, 'backups')).some((f) => f.startsWith('before-schema-'))).toBe(true);
});
