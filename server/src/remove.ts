// DELETE /api/photos/:id (photos, recordings, drawings) and /api/questions/:id: really gone,
// row and files. Safe to repeat, so the iPad can try again after a lost connection.
import type { FastifyInstance } from 'fastify';
import { rm } from 'node:fs/promises';
import path from 'node:path';
import { z } from 'zod';
import type { DB } from './db.js';

export const isDeleted = (db: DB, id: string) => !!db.prepare('SELECT 1 FROM deleted_items WHERE id = ?').get(id);

export function registerRemove(app: FastifyInstance, db: DB, dataDir: string) {
  interface File { id: string; file_path: string | null; thumb_path: string | null }
  const mark = (id: string) => db.prepare('INSERT INTO deleted_items (id, deleted_at) VALUES (?, ?) ON CONFLICT(id) DO NOTHING').run(id, Date.now());
  const dropFiles = (rows: File[]) => {
    for (const r of rows) {
      mark(r.id);
      // Stars and tasks stay; they only forget the picture.
      db.prepare('UPDATE clue_finds SET photo_id = NULL WHERE photo_id = ?').run(r.id);
      db.prepare('UPDATE moments SET photo_id = NULL WHERE photo_id = ?').run(r.id);
      db.prepare('DELETE FROM photos WHERE id = ?').run(r.id);
    }
    return rows;
  };
  const erase = (rows: File[]) => Promise.all(rows.flatMap((r) => [r.file_path, r.thumb_path]).filter((f) => !!f).map((f) => rm(path.join(dataDir, f!), { force: true })));

  app.delete('/api/photos/:id', async (req, reply) => {
    const id = z.uuid().safeParse((req.params as { id: string }).id);
    if (!id.success) return reply.code(400).send({ error: 'bad_request' });
    const rows = db.prepare('SELECT id, file_path, thumb_path FROM photos WHERE id = ?').all(id.data) as File[];
    await erase(rows);      // files first: if that fails, the row is still there for the next try
    db.transaction(() => { mark(id.data); dropFiles(rows); })();
    return { ok: true };
  });

  app.delete('/api/questions/:id', async (req, reply) => {
    const id = z.uuid().safeParse((req.params as { id: string }).id);
    if (!id.success) return reply.code(400).send({ error: 'bad_request' });
    const rows = db.prepare('SELECT id, file_path, thumb_path FROM photos WHERE qa_id = ?').all(id.data) as File[];
    await erase(rows);
    db.transaction(() => {
      mark(id.data); dropFiles(rows);
      const q = (db.prepare('SELECT question FROM qa WHERE id = ?').get(id.data) as { question: string } | undefined)?.question;
      db.prepare('DELETE FROM qa WHERE id = ?').run(id.data);
      // Later questions were stored with the ones before them as background: take it out there too.
      if (q) for (const r of db.prepare('SELECT id, context_json FROM qa WHERE context_json IS NOT NULL').all() as { id: string; context_json: string }[]) {
        const c = JSON.parse(r.context_json) as { recent?: { q: string }[] };
        if (!c.recent?.some((x) => x.q === q)) continue;
        c.recent = c.recent.filter((x) => x.q !== q);
        db.prepare('UPDATE qa SET context_json = ? WHERE id = ?').run(JSON.stringify(c), r.id);
      }
    })();
    return { ok: true };
  });
}
