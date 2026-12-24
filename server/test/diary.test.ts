import { randomUUID } from 'node:crypto';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, expect, test } from 'vitest';
import yauzl from 'yauzl';
import { buildApp } from '../src/app.js';
import { openDb, type DB } from '../src/db.js';
import { fakeClaude, type Fake } from './fakeClaude.js';

let db: DB; let dir: string; let fake: Fake; let app: Awaited<ReturnType<typeof buildApp>>; let headers: Record<string, string>;
const page = (t: string) => JSON.stringify({ title_zh: t, title_de: 'Tag', body_zh: '我们<b>出发</b>了。', body_de: 'Wir fahren.' });
beforeEach(async () => {
  dir = mkdtempSync(path.join(tmpdir(), 'trip-'));
  fake = await fakeClaude(); db = openDb(dir);
  app = await buildApp({ db, dataDir: dir, password: 'besi-fliegt', claude: fake.claude, dailyUsd: 2 });
  headers = { authorization: `Bearer ${(await app.inject({ method: 'POST', url: '/api/login', payload: { password: 'besi-fliegt' } })).json().token}` };
});
afterEach(() => fake.close());
const gen = (o: object = {}, date = '2026-12-24') => app.inject({ method: 'POST', url: `/api/diary/${date}/generate`, headers, payload: { plan: '试玩', facts: ['问小扫：为什么下雪'], ...o } });
const photo = () => {
  const id = randomUUID();
  for (const f of [`${id}.jpg`, `${id}.thumb.jpg`]) writeFileSync(path.join(dir, 'photos', f), 'jpeg');
  db.prepare("INSERT INTO photos (id, kind, taken_at, file_path, thumb_path, uploaded, created_at, updated_at) VALUES (?, 'photo', ?, ?, ?, 1, 1, 1)").run(id, Date.UTC(2026, 11, 24, 12), `photos/${id}.jpg`, `photos/${id}.thumb.jpg`);
  return id;
};

test('writes a page from facts and photos; writing again keeps the old one', async () => {
  const id = photo();
  fake.next = { text: page('一') };
  expect((await gen({ photoIds: [id, randomUUID()] })).json()).toMatchObject({ date: '2026-12-24', title_zh: '一' });
  const r = fake.requests[0];
  expect(r.output_config).toMatchObject({ effort: 'medium', format: { type: 'json_schema' } });
  expect(r.messages[0].content.map((c: any) => c.type)).toEqual(['image', 'text']);
  fake.next = { text: page('二') };
  await gen();
  expect((await app.inject({ url: '/api/diary', headers })).json().map((x: any) => x.title_zh)).toEqual(['二']);
  expect(db.prepare('SELECT count(*) n FROM diary_entries').get()).toEqual({ n: 2 });
  expect(db.prepare("SELECT count(*) n FROM ai_usage WHERE route = 'diary'").get()).toEqual({ n: 2 });
});

test('a failed attempt leaves the existing page alone', async () => {
  fake.next = { text: page('一') }; await gen();
  fake.next = { text: '{"title_zh": "半', stop: 'schema_enforcement_failed' };
  expect((await gen()).json().error).toBe('ai_unavailable');
  fake.next = { text: '', stop: 'refusal' };
  expect((await gen()).json().error).toBe('refused');
  expect((await app.inject({ url: '/api/diary', headers })).json()[0].title_zh).toBe('一');
  expect((await gen({}, 'gestern')).statusCode).toBe(400);
});

test('export needs a fresh link and holds the book, the photos and the database', async () => {
  expect((await app.inject('/api/export')).statusCode).toBe(401);
  expect((await app.inject({ method: 'POST', url: '/api/export/link' })).statusCode).toBe(401);
  const id = photo(); fake.next = { text: page('一') }; await gen();
  const { url } = (await app.inject({ method: 'POST', url: '/api/export/link', headers, payload: { names: { x: '乌尔姆' }, outline: 'M1 2L3 4Z' } })).json();
  const res = await app.inject(url);
  expect(res.statusCode).toBe(200);
  const files: Record<string, string> = {};
  await new Promise<void>((ok, no) => yauzl.fromBuffer(res.rawPayload, { lazyEntries: true }, (err, zip) => {
    if (err) return no(err);
    zip.on('end', () => ok()).on('error', no).on('entry', (e) => zip.openReadStream(e, (er, s) => {
      if (er) return no(er);
      const c: Buffer[] = []; s.on('data', (d) => c.push(d)).on('end', () => { files[e.fileName] = Buffer.concat(c).toString(); zip.readEntry(); });
    }));
    zip.readEntry();
  }));
  expect(Object.keys(files).sort()).toEqual(['Praesentation.html', 'Reisebuch.html', 'app.db', `photos/${id}.jpg`]);
  expect(files['Reisebuch.html']).toContain('我们&lt;b&gt;出发');
  expect(files['Reisebuch.html']).toContain(`photos/${id}.jpg`);
});

test('the presentation opens with its link only, and serves only known files', async () => {
  const id = photo(); fake.next = { text: page('一') }; await gen();
  const { book } = (await app.inject({ method: 'POST', url: '/api/export/link', headers })).json();
  const html = (await app.inject(book)).body;
  expect(html).toContain('我们&lt;b&gt;出发');
  expect(html).toContain(`src="photos/${id}.jpg"`);
  expect((await app.inject(`${book}photos/${id}.jpg`)).body).toBe('jpeg');
  expect((await app.inject(`${book}photos/..%2Fapp.db`)).statusCode).toBe(404);
  expect((await app.inject(`/api/book/nope/photos/${id}.jpg`)).statusCode).toBe(401);
  expect((await app.inject('/api/book/nope/')).statusCode).toBe(401);
  const collection = { pages: [{ icon: '💡', zh: '发明<之页', de: 'Seite', got: true }], crests: [{ zh: '巴伐利亚', colors: ['#ffffff', '#2f7fd1'], symbol: '🔷', lit: true }], trophies: [{ icon: '🎧', zh: '第一个故事', de: 'Erste' }] };
  const full = await app.inject({ method: 'POST', url: '/api/export/link', headers, payload: { collection, voices: { zh: '</script><b>' } } });
  const page2 = (await app.inject(full.json().book)).body;
  expect(page2).toContain('发明&lt;之页');
  expect(page2).toContain('找回了1页魔法书，点亮了1枚州徽');
  expect(page2).not.toContain('</script><b>');
  collection.crests[0].colors[0] = 'red;}';
  expect((await app.inject({ method: 'POST', url: '/api/export/link', headers, payload: { collection } })).statusCode).toBe(400);
  const bad = await app.inject({ method: 'POST', url: '/api/export/link', headers, payload: { outline: '"><script>' } });
  expect(bad.statusCode).toBe(400);
});

test('a parent can change a page, take it away, and leave things out of the book', async () => {
  const id = photo(), q = randomUUID();
  db.prepare("INSERT INTO qa (id, intent, question, answer_zh, answer_de, status, created_at, updated_at) VALUES (?, 'free', '测试问题', '答', 'A', 'answered', ?, 1)").run(q, Date.UTC(2026, 11, 24, 13));
  fake.next = { text: page('一') }; await gen();
  const url = '/api/diary/2026-12-24';
  const mine = { title_zh: '改过', title_de: 'Neu', body_zh: '新的。', body_de: 'Neu.' };
  expect((await app.inject({ method: 'PUT', url, payload: mine })).statusCode).toBe(401);
  expect((await app.inject({ method: 'DELETE', url })).statusCode).toBe(401);
  expect((await app.inject({ method: 'PUT', url, headers, payload: { ...mine, body_de: ' ' } })).statusCode).toBe(400);
  expect((await app.inject({ method: 'PUT', url, headers, payload: mine })).json()).toMatchObject(mine);
  expect((await app.inject({ method: 'DELETE', url, headers })).statusCode).toBe(200);
  expect((await app.inject({ url: '/api/diary', headers })).json()).toEqual([]);
  expect(db.prepare('SELECT count(*) n FROM diary_entries').get()).toEqual({ n: 2 });   // nothing erased

  const items = async () => (await app.inject({ url: '/api/day/2026-12-24/items', headers })).json().map((i: any) => [i.id, i.hidden]);
  const show = async () => (await app.inject((await app.inject({ method: 'POST', url: '/api/export/link', headers })).json().book)).body;
  const hide = (hidden: boolean) => app.inject({ method: 'POST', url: '/api/items/hidden', headers, payload: { ids: [id, q], hidden } });
  expect(await items()).toEqual([[id, 0], [q, 0]]);
  expect((await app.inject({ url: `/api/photos/${id}/thumb`, headers })).body).toBe('jpeg');
  expect((await app.inject(`/api/photos/${id}/thumb`)).statusCode).toBe(401);
  await hide(true);
  expect(await items()).toEqual([[id, 1], [q, 1]]);
  expect(await show()).not.toMatch(new RegExp(`${id}|测试问题`));
  await hide(false);
  expect(await show()).toMatch(/测试问题/);
  expect(await show()).toContain(id);
});
