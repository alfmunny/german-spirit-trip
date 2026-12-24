import { randomUUID } from 'node:crypto';
import { mkdtempSync, readdirSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import Anthropic from '@anthropic-ai/sdk';
import sharp from 'sharp';
import { beforeEach, expect, test } from 'vitest';
import { buildApp } from '../src/app.js';
import { openDb, type DB } from '../src/db.js';

let db: DB; let dir: string; let app: Awaited<ReturnType<typeof buildApp>>; let token: string;
beforeEach(async () => {
  dir = mkdtempSync(path.join(tmpdir(), 'trip-'));
  db = openDb(dir);
  app = await buildApp({ db, dataDir: dir, password: 'besi-fliegt', claude: new Anthropic({ apiKey: 'x' }), dailyUsd: 2 });
  token = (await app.inject({ method: 'POST', url: '/api/login', payload: { password: 'besi-fliegt' } })).json().token;
});
async function send(fields: Record<string, string>, data: Buffer, type: string, auth = token) {
  const form = new FormData();
  for (const [k, v] of Object.entries(fields)) form.set(k, v);
  form.set('file', new Blob([new Uint8Array(data)], { type }), 'file');
  const r = new Response(form);
  return app.inject({ method: 'POST', url: '/api/photos', headers: { authorization: `Bearer ${auth}`, 'content-type': r.headers.get('content-type')! }, payload: Buffer.from(await r.arrayBuffer()) });
}
const rows = () => db.prepare('SELECT * FROM photos').all() as any[];

test('a photo becomes a JPEG without GPS plus a thumbnail; sending twice keeps one', async () => {
  const id = randomUUID();
  const jpg = await sharp({ create: { width: 3000, height: 1500, channels: 3, background: 'red' } }).withExif({ IFD3: { GPSLatitudeRef: 'N' } }).jpeg().toBuffer();
  const f = { id, kind: 'photo', featureId: 'city:ulm', takenAt: '1000' };
  expect((await send(f, jpg, 'image/jpeg')).statusCode).toBe(200);
  expect((await send(f, jpg, 'image/jpeg')).statusCode).toBe(200);
  expect(rows()).toHaveLength(1);
  expect(rows()[0]).toMatchObject({ width: 2000, height: 1000, feature_id: 'city:ulm', taken_at: 1000, uploaded: 1 });
  expect(readdirSync(path.join(dir, 'photos')).sort()).toEqual([`${id}.jpg`, `${id}.thumb.jpg`]);
  expect((await sharp(path.join(dir, 'photos', `${id}.jpg`)).metadata()).exif).toBeUndefined();
});

test('recordings and unreadable pictures are kept byte for byte', async () => {
  const a = randomUUID(), b = randomUUID(), qa = randomUUID();
  await send({ id: a, kind: 'audio', takenAt: '1', qaId: qa }, Buffer.from('voice'), 'audio/mp4;codecs=mp4a.40.2');
  await send({ id: b, kind: 'photo', takenAt: '1' }, Buffer.from('odd'), 'image/heic');
  expect(readFileSync(path.join(dir, 'audio', `${a}.m4a`), 'utf8')).toBe('voice');
  expect(readFileSync(path.join(dir, 'photos', `${b}.heic`), 'utf8')).toBe('odd');
  expect(rows().find((r) => r.id === a).qa_id).toBe(qa);
});

test('needs login and a proper id', async () => {
  expect((await send({ id: randomUUID(), kind: 'photo', takenAt: '1' }, Buffer.from('x'), 'image/png', 'no')).statusCode).toBe(401);
  expect((await send({ id: '../../evil', kind: 'photo', takenAt: '1' }, Buffer.from('x'), 'image/png')).statusCode).toBe(400);
  expect(rows()).toHaveLength(0);
});
