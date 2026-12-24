// One app for everything: the built web app, the API and SQLite (docs/DEPLOY-V1.md).
import Fastify from 'fastify';
import fastifyStatic from '@fastify/static';
import { existsSync } from 'node:fs';
import path from 'node:path';
import type { DB } from './db.js';
import { registerAuth } from './auth.js';

export interface AppOptions { db: DB; dataDir: string; password: string; webDir?: string; logger?: boolean }

export async function buildApp(o: AppOptions) {
  const app = Fastify({ logger: o.logger ?? false });
  registerAuth(app, o.db, o.password);

  const web = o.webDir && existsSync(path.join(o.webDir, 'index.html')) ? o.webDir : undefined;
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
