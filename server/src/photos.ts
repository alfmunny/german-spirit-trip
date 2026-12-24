// POST /api/photos (multipart): photos, drawings and voice recordings as files under DATA_DIR;
// SQLite only keeps names and data. The id comes from the iPad, so sending twice is harmless.
import type { FastifyInstance } from 'fastify';
import multipart from '@fastify/multipart';
import { createHash, randomUUID } from 'node:crypto';
import { rename, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { z } from 'zod';
import type { DB } from './db.js';
import { isDeleted } from './remove.js';

const Fields = z.object({
  id: z.uuid(),
  kind: z.enum(['photo', 'audio', 'drawing']),
  featureId: z.string().max(120).optional(),
  qaId: z.uuid().optional(),
  takenAt: z.coerce.number().int().positive(),
});
const EXT: Record<string, string> = {
  'audio/mp4': 'm4a', 'audio/x-m4a': 'm4a', 'audio/aac': 'aac', 'audio/webm': 'webm', 'audio/ogg': 'ogg', 'audio/mpeg': 'mp3', 'audio/wav': 'wav',
  'video/mp4': 'm4a', 'video/webm': 'webm', 'image/heic': 'heic', 'image/heif': 'heif', 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp',
};

export async function registerPhotos(app: FastifyInstance, db: DB, dataDir: string) {
  await app.register(multipart, { limits: { files: 1, fields: 10, fileSize: 30 * 1024 * 1024 } });
  const have = db.prepare('SELECT 1 FROM photos WHERE id = ? AND uploaded = 1');
  const add = db.prepare(`INSERT INTO photos (id, device_id, kind, feature_id, qa_id, taken_at, file_path, thumb_path, sha256, width, height, uploaded, created_at, updated_at)
    VALUES (@id, @device, @kind, @featureId, @qaId, @takenAt, @file, @thumb, @sha, @width, @height, 1, @now, @now) ON CONFLICT(id) DO NOTHING`);
  // Written under another name first, so a broken upload never looks like a finished file.
  const put = async (rel: string, buf: Buffer) => {
    const full = path.join(dataDir, rel), tmp = `${full}.${randomUUID()}.part`;
    await writeFile(tmp, buf);
    await rename(tmp, full);
  };

  app.post('/api/photos', async (req, reply) => {
    if (!req.isMultipart()) return reply.code(400).send({ error: 'bad_request' });
    const raw: Record<string, string> = {};
    let buf: Buffer | undefined, mime = '';
    for await (const part of req.parts()) {
      if (part.type === 'file') { buf = await part.toBuffer(); mime = part.mimetype.split(';')[0].toLowerCase(); }
      else raw[part.fieldname] = String(part.value);
    }
    const f = Fields.safeParse(raw);
    if (!f.success || !buf?.length) return reply.code(400).send({ error: 'bad_request' });
    const { id, kind } = f.data;
    const gone = () => isDeleted(db, id) || (!!f.data.qaId && isDeleted(db, f.data.qaId));
    if (have.get(id) || gone()) return { ok: true, id };

    const ext = EXT[mime] ?? 'bin';
    let file: string, thumb: string | null = null, width: number | null = null, height: number | null = null;
    if (kind === 'audio') {
      file = `audio/${id}.${ext}`;
      await put(file, buf);
    } else {
      try {
        // rotate() applies the camera's orientation; re-encoding also drops GPS data.
        const img = sharp(buf).rotate().flatten({ background: '#fff' });
        const big = await img.clone().resize(2000, 2000, { fit: 'inside', withoutEnlargement: true }).jpeg({ quality: 85 }).toBuffer({ resolveWithObject: true });
        const small = await img.clone().resize(400, 400, { fit: 'inside', withoutEnlargement: true }).jpeg({ quality: 78 }).toBuffer();
        file = `photos/${id}.jpg`; thumb = `photos/${id}.thumb.jpg`;
        ({ width, height } = big.info);
        await put(file, big.data); await put(thumb, small);
      } catch (err) {
        if ((err as NodeJS.ErrnoException).code) throw err;   // disk trouble: the iPad tries again later
        // A format sharp can't read: keep the original rather than lose a memory.
        file = `photos/${id}.${ext}`;
        await put(file, buf);
      }
    }
    if (gone()) {      // deleted while the picture was being saved
      for (const x of [file, thumb]) if (x) await rm(path.join(dataDir, x), { force: true });
      return { ok: true, id };
    }
    add.run({
      id, device: req.deviceId, kind, featureId: f.data.featureId ?? null, qaId: f.data.qaId ?? null, takenAt: f.data.takenAt,
      file, thumb, sha: createHash('sha256').update(buf).digest('hex'), width, height, now: Date.now(),
    });
    return { ok: true, id };
  });
}
