// One app for everything: the built web app, the API and SQLite (docs/DEPLOY-V1.md).
import Fastify from 'fastify';
import fastifyStatic from '@fastify/static';
import { existsSync } from 'node:fs';
import path from 'node:path';
import type { DB } from './db.js';
import type Anthropic from '@anthropic-ai/sdk';
import { Budget } from './ai.js';
import { registerAsk } from './ask.js';
import { registerAuth } from './auth.js';
import { registerBackup } from './backup.js';
import { registerDiary } from './diary.js';
import { registerPhotos } from './photos.js';
import { registerNarration } from './narration.js';
import { registerRemove } from './remove.js';

export interface AppOptions { db: DB; dataDir: string; password: string; webDir?: string; logger?: boolean; claude: Anthropic; dailyUsd: number }

export async function buildApp(o: AppOptions) {
  const app = Fastify({ logger: o.logger ?? false });
  registerAuth(app, o.db, o.password);
  const budget = new Budget(o.db, o.dailyUsd);
  registerAsk(app, o.db, o.claude, budget);
  registerDiary(app, o.db, o.dataDir, o.claude, budget);
  registerBackup(app, o.db, o.dataDir);
  await registerPhotos(app, o.db, o.dataDir);
  registerRemove(app, o.db, o.dataDir);
  registerNarration(app, o.dataDir);

  const web = o.webDir && existsSync(path.join(o.webDir, 'index.html')) ? o.webDir : undefined;
  if (!web) await app.register(fastifyStatic, { root: path.resolve(o.dataDir), serve: false });   // only for sendFile
  if (web) {
    await app.register(fastifyStatic, {
      root: path.resolve(web),
      cacheControl: false,
      setHeaders: (res, file) => {
        // Hashed files never change; index.html and sw.js must always be fresh so updates arrive.
        res.header('Cache-Control', /[\\/]assets[\\/]/.test(file) ? 'public, max-age=31536000, immutable' : 'no-cache');
      },
    });
  }
  app.setNotFoundHandler((req, reply) => {
    if (web && req.method === 'GET' && !/^\/(api|audio|assets)(\/|\?|$)/.test(req.url)) return reply.sendFile('index.html');
    return reply.code(404).send({ error: 'not_found' });
  });
  return app;
}
