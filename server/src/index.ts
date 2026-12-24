import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildApp } from './app.js';
import { MIN_PASSWORD } from './auth.js';
import { openDb } from './db.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const dataDir = process.env.DATA_DIR ?? path.join(here, '..', 'data');
const webDir = process.env.WEB_DIR ?? path.join(here, '..', '..', 'dist');
const password = process.env.FAMILY_PASSWORD ?? '';

const db = openDb(dataDir);
const app = await buildApp({ db, dataDir, password, webDir, logger: true });
if (password.length < MIN_PASSWORD) app.log.warn(`FAMILY_PASSWORD is missing or shorter than ${MIN_PASSWORD} characters: nobody can log in`);

await app.listen({ port: Number(process.env.PORT ?? 8787), host: '0.0.0.0' });
for (const sig of ['SIGINT', 'SIGTERM'] as const) {
  process.on(sig, async () => { await app.close(); db.close(); process.exit(0); });
}
