// Works with qwen.py (German voice "Serena" from the open model Qwen3-TTS, runs on this Mac).
//   npx tsx scripts/tts/qwen-lines.ts lines.json     # sentences to read, most important first
//   npx tsx scripts/tts/qwen-lines.ts --manifest     # afterwards: list the finished files for the app
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { collect, GROUPS } from './lines';
import { audioKey } from '../../src/story/audioKey';

const OUT = join(process.cwd(), 'public', 'audio');
const lines = collect().filter((l) => l.lang === 'de').sort((a, b) => GROUPS.indexOf(a.group as never) - GROUPS.indexOf(b.group as never))
  .map((l) => ({ key: audioKey('de', l.text), group: l.group, text: l.text }));
if (process.argv[2] === '--manifest') {
  const p = join(OUT, 'manifest.json');
  const m = existsSync(p) ? JSON.parse(readFileSync(p, 'utf8')) : { model: 'local', voices: {}, files: {} };
  for (const [k, f] of Object.entries(m.files as Record<string, string>)) if (f.startsWith('de-')) delete m.files[k];
  const there = new Set(readdirSync(OUT).filter((f) => /^de-.*\.m4a$/.test(f) && statSync(join(OUT, f)).size > 500));
  let n = 0;
  for (const l of lines) if (there.has(`de-${l.key}.m4a`)) { m.files[l.key] = `de-${l.key}.m4a`; n++; }
  m.voices.de = 'qwen3-tts:serena';
  writeFileSync(p, JSON.stringify(m));
  console.log(`${n} of ${lines.length} German sentences are ready.`);
} else {
  writeFileSync(process.argv[2], JSON.stringify(lines));
  console.log(`${lines.length} German sentences`);
}
