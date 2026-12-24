import { randomUUID } from 'node:crypto';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, expect, test } from 'vitest';
import { buildApp } from '../src/app.js';
import { splitAnswer } from '../src/ask.js';
import { berlinDay, openDb, type DB } from '../src/db.js';
import { fakeClaude, type Fake } from './fakeClaude.js';

let db: DB; let fake: Fake; let app: Awaited<ReturnType<typeof buildApp>>; let auth: Record<string, string>;
beforeEach(async () => {
  const dir = mkdtempSync(path.join(tmpdir(), 'trip-'));
  fake = await fakeClaude();
  db = openDb(dir);
  app = await buildApp({ db, dataDir: dir, password: 'besi-fliegt', claude: fake.claude, dailyUsd: 2 });
  const r = await app.inject({ method: 'POST', url: '/api/login', payload: { password: 'besi-fliegt' } });
  auth = { authorization: `Bearer ${r.json().token}` };
});
afterEach(() => fake.close());

const ask = (o: object = {}) => app.inject({ method: 'POST', url: '/api/ask', headers: auth, payload: { id: randomUUID(), intent: 'free', question: '为什么下雪？', ...o } });
const events = (body: string) => body.trim().split('\n\n').map((l) => JSON.parse(l.replace(/^data: /, '')));
const count = (t: string) => (db.prepare(`SELECT count(*) n FROM ${t}`).get() as { n: number }).n;

test('streams a bilingual answer, stores it and the cost', async () => {
  fake.next = { text: '因为云里很冷。水变成了雪花。\n===\nIn der Wolke ist es kalt.' };
  const ev = events((await ask({ context: { featureId: 'city:ulm', label: { zh: '乌尔姆', de: 'Ulm' }, recent: [{ q: '一', a: '二' }] } })).body);
  expect(ev.length).toBeGreaterThan(3);
  expect(ev.at(-1)).toEqual({ zh: '因为云里很冷。水变成了雪花。', de: 'In der Wolke ist es kalt.', done: true, status: 'answered' });
  for (const e of ev) expect(e.zh).not.toContain('=');
  expect(db.prepare('SELECT feature_id, question, answer_de, status FROM qa').get()).toEqual({ feature_id: 'city:ulm', question: '为什么下雪？', answer_de: 'In der Wolke ist es kalt.', status: 'answered' });
  expect((db.prepare('SELECT usd, day FROM ai_usage').get() as any).usd).toBeCloseTo(0.008);
  const r = fake.requests[0];
  expect(r).toMatchObject({ model: 'claude-opus-5-6', stream: true, fallbacks: 'default', output_config: { effort: 'low' } });
  expect(r.beta).toContain('server-side-fallback-2026-07-01');
  expect(r.messages[0].content).toContain('乌尔姆');
});

test('buttons need no typed question', async () => {
  await ask({ question: undefined, intent: 'what', context: { label: { zh: '多瑙河', de: 'Donau' } } });
  expect(fake.requests[0].messages[0].content).toContain('“多瑙河”是什么？');
  expect((await ask({ question: undefined })).statusCode).toBe(400);
});

test('the same id is answered once and paid once', async () => {
  const id = randomUUID();
  await ask({ id }); const again = await ask({ id });
  expect(again.json()).toMatchObject({ zh: '你好。', de: 'Hallo.', done: true });
  expect(fake.requests).toHaveLength(1);
});

test('refusal sends the child to the parents', async () => {
  fake.next = { text: '', stop: 'refusal' };
  expect(events((await ask()).body).at(-1)).toMatchObject({ status: 'refused', zh: expect.stringContaining('爸爸妈妈') });
});

test('every fallback attempt is counted', async () => {
  fake.next = { text: '好。\n===\nGut.', usage: { iterations: [
    { type: 'message', model: 'claude-opus-5-6', input_tokens: 1000, output_tokens: 0 },
    { type: 'fallback_message', model: 'claude-opus-4-8', input_tokens: 1000, output_tokens: 100 }] } };
  await ask();
  expect(count('ai_usage')).toBe(2);
  expect((db.prepare('SELECT sum(usd) s FROM ai_usage').get() as any).s).toBeCloseTo(0.004 + 0.0075);
});

test('over the daily budget Claude is not called', async () => {
  db.prepare("INSERT INTO ai_usage (day, route, model, input_tokens, output_tokens, usd, at) VALUES (?, 'ask', 'x', 1, 1, 2.0, 1)").run(berlinDay());
  expect((await ask()).json()).toMatchObject({ status: 'budget', done: true });
  expect(fake.requests).toHaveLength(0);
});

test('at most 10 questions a minute', async () => {
  for (let i = 0; i < 10; i++) await ask();
  expect((await ask()).statusCode).toBe(429);
  expect(fake.requests).toHaveLength(10);
});

test('an AI error keeps the question, and asking again works', async () => {
  const id = randomUUID();
  fake.next = { text: '', status: 500 };
  expect(events((await ask({ id })).body).at(-1)).toMatchObject({ status: 'failed' });
  fake.next = { text: '好。\n===\nGut.' };
  expect(events((await ask({ id })).body).at(-1)).toMatchObject({ status: 'answered' });
  expect(count('qa')).toBe(1);
});

test('no question without login', async () => {
  expect((await app.inject({ method: 'POST', url: '/api/ask', payload: {} })).statusCode).toBe(401);
});

test('splitAnswer hides a half-written separator', () => {
  expect(splitAnswer('你好。\n==')).toEqual({ zh: '你好。', de: '' });
  expect(splitAnswer('你好。\n===\nHal')).toEqual({ zh: '你好。', de: 'Hal' });
});
