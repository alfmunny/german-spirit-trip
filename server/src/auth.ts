// Family password → random bearer token. Only the token's sha256 is stored.
import type { FastifyInstance, FastifyRequest } from 'fastify';
import { createHash, randomBytes, randomUUID, timingSafeEqual } from 'node:crypto';
import { z } from 'zod';
import type { DB } from './db.js';
import { Limiter } from './limit.js';

declare module 'fastify' { interface FastifyRequest { deviceId: string } }

const sha = (s: string) => createHash('sha256').update(s).digest();
export const MIN_PASSWORD = 8;
const PUBLIC = new Set(['/api/login', '/api/health', '/api/export', '/api/book/:t/', '/api/book/:t/:dir/:file']);   // these check their own short-lived ticket
const Login = z.object({ password: z.string().min(1).max(200), device: z.string().max(60).optional() });

// Fly sets this header itself, so a client cannot fake it there.
const clientIp = (req: FastifyRequest) => String(req.headers['fly-client-ip'] ?? req.ip);

export function registerAuth(app: FastifyInstance, db: DB, password: string) {
  const fails = new Limiter(8, 10 * 60_000);
  const find = db.prepare('SELECT id FROM devices WHERE token_hash = ? AND revoked_at IS NULL');
  const seen = db.prepare('UPDATE devices SET last_seen_at = ? WHERE id = ?');

  app.decorateRequest('deviceId', '');
  app.addHook('onRequest', async (req, reply) => {
    // The matched route decides, not the raw URL, so odd spellings can't slip past.
    const route = req.routeOptions.url;
    if (!route?.startsWith('/api/') || PUBLIC.has(route)) return;
    const token = /^Bearer (\S+)$/.exec(req.headers.authorization ?? '')?.[1];
    const row = token ? (find.get(sha(token).toString('hex')) as { id: string } | undefined) : undefined;
    if (!row) return reply.code(401).send({ error: 'login_required' });
    req.deviceId = row.id;
    seen.run(Date.now(), row.id);
  });

  app.get('/api/health', async () => ({ ok: true, app: 'german-spirit-trip' }));

  app.post('/api/login', async (req, reply) => {
    if (password.length < MIN_PASSWORD) return reply.code(503).send({ error: 'password_not_configured' });
    const ip = clientIp(req);
    if (fails.blocked(ip)) return reply.code(429).send({ error: 'too_many_tries' });
    const body = Login.safeParse(req.body);
    if (!body.success) return reply.code(400).send({ error: 'bad_request' });
    if (!timingSafeEqual(sha(body.data.password), sha(password))) {
      fails.add(ip);
      return reply.code(401).send({ error: 'wrong_password' });
    }
    const token = randomBytes(32).toString('base64url');
    db.prepare('INSERT INTO devices (id, name, token_hash, created_at, last_seen_at) VALUES (?, ?, ?, ?, ?)')
      .run(randomUUID(), body.data.device ?? 'iPad', sha(token).toString('hex'), Date.now(), Date.now());
    return { token };
  });
}
