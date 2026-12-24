import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
import { tmpdir } from 'node:os';
import path from 'node:path';
import Anthropic from '@anthropic-ai/sdk';
import { beforeEach, expect, test } from 'vitest';
import { buildApp } from '../src/app.js';
import { openDb } from '../src/db.js';

let dir: string; let app: Awaited<ReturnType<typeof buildApp>>;
const put = (name: string, body: string) => writeFileSync(path.join(dir, 'audio', name), body);
beforeEach(async () => {
  dir = mkdtempSync(path.join(tmpdir(), 'trip-'));
  const web = path.join(dir, 'web'); mkdirSync(web); writeFileSync(path.join(web, 'index.html'), 'app');
  app = await buildApp({ db: openDb(dir), dataDir: dir, password: 'besi-fliegt', webDir: web, claude: new Anthropic({ apiKey: 'test' }), dailyUsd: 2 });
});

test('clips and their list come from the volume, also in pieces as Safari asks', async () => {
  put('zh-0123456789abcdef.m4a', 'narration'); put('manifest.json', '{"files":{}}');
  const r = await app.inject('/audio/zh-0123456789abcdef.m4a');
  expect([r.statusCode, r.body, r.headers['content-type']]).toEqual([200, 'narration', 'audio/mp4']);
  const part = await app.inject({ url: '/audio/zh-0123456789abcdef.m4a', headers: { range: 'bytes=0-1' } });
  expect([part.statusCode, part.body]).toEqual([206, 'na']);
  expect((await app.inject('/audio/manifest.json')).json()).toEqual({ files: {} });
});

test('without clips the answer is 404, so the app uses the device voice', async () => {
  expect((await app.inject('/audio/manifest.json')).statusCode).toBe(404);
  expect((await app.inject('/audio/de-0123456789abcdef.m4a')).statusCode).toBe(404);
});

test("the children's recordings in the same folder are never served", async () => {
  const id = randomUUID();
  put(`${id}.m4a`, 'child'); put('app.db', 'secret'); writeFileSync(path.join(dir, 'x.m4a'), 'secret');
  for (const u of [`/audio/${id}.m4a`, `/audio/%2e/${id}.m4a`, `/audio//${id}.m4a`, `/audio/zh-0123456789abcdef.m4a%2f..%2f${id}.m4a`, '/audio/app.db', '/audio/..%2fx.m4a', '/audio/..%2fapp.db', '/audio/', '/audio'])
    expect([u, (await app.inject(u)).body.match(/child|secret/)]).toEqual([u, null]);
  expect((await app.inject(`/audio/${id}.m4a`)).statusCode).toBe(404);
});
