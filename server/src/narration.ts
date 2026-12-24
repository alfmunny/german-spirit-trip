// Recorded narration (/audio/*), public like the rest of the web app. The files live on the
// volume (npm run audio:upload). The same folder also holds the children's own recordings
// (<uuid>.m4a), so only names made by scripts/tts are ever served from here.
import type { FastifyInstance } from 'fastify';
import { existsSync } from 'node:fs';
import path from 'node:path';

const CLIP = /^(zh|de)-[0-9a-f]{16}\.(m4a|mp3)$/;
const MANIFEST = 'manifest.json';

export function registerNarration(app: FastifyInstance, dataDir: string) {
  const root = path.resolve(dataDir, 'audio');
  app.get('/audio/:file', async (req, reply) => {
    const { file } = req.params as { file: string };
    if ((file !== MANIFEST && !CLIP.test(file)) || !existsSync(path.join(root, file))) return reply.code(404).send({ error: 'not_found' });
    // A clip is named after its sentence; "no-cache" only means: ask whether it changed (new voice).
    return reply.header('Cache-Control', 'no-cache').sendFile(file, root, { cacheControl: false });
  });
}
