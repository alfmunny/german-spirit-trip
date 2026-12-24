// Pre-record every fixed sentence with the Mac's own voices (macOS `say`), free and offline.
// Use this when the iPad's browser won't offer the voice you like (Safari hides some downloaded
// Premium voices from web pages). The app plays these clips first and uses the iPad voice
// only for what has no clip (live AI answers, new sentences).
//
// On the Mac (System Settings → Accessibility → Spoken Content → System Voice → Manage Voices:
// download "Yue (Premium)" for Chinese and a German voice, e.g. "Anna (Premium)"):
//   say -v '?' | grep -Ei 'zh_CN|de_DE'                               # which voices are installed
//   npx tsx scripts/tts/say.ts --zh "Yue (Premium)" --de "Anna (Premium)" --sample   # 3 test files
//   npx tsx scripts/tts/say.ts --zh "Yue (Premium)" --de "Anna (Premium)"            # everything missing
//   options: --groups intro,tour,leg   --langs zh   --rate 180   --jobs 4   --bitrate 32000   --prune
// All of it is about 5,000 sentences (several hours of speech, a few hundred MB): start with
// --langs zh --groups intro,tour,leg,cards,tales,legends and add the rest later.
//
// Output: public/audio/<lang>-<key>.m4a + public/audio/manifest.json, the same format the
// ElevenLabs script writes (public/audio is git-ignored; `fly deploy` ships it).
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { mkdir, readFile, writeFile, readdir, unlink } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { collect, GROUPS, type Line } from './lines';
import { audioKey } from '../../src/story/audioKey';

const run = promisify(execFile);
const OUT = join(process.cwd(), 'public', 'audio');
const args = process.argv.slice(2);
const opt = (name: string) => { const i = args.indexOf('--' + name); return i >= 0 ? (args[i + 1] ?? '') : undefined; };
const flag = (name: string) => args.includes('--' + name);
interface Manifest { model: string; voices: Record<string, string>; files: Record<string, string> }

async function record(text: string, voice: string, file: string, rate?: string) {
  const aiff = join(tmpdir(), `besi-${process.pid}-${Math.random().toString(36).slice(2)}.aiff`);
  await run('say', ['-v', voice, ...(rate ? ['-r', rate] : []), '-o', aiff, '--', text]);
  // AAC in .m4a: small, and Safari, Chrome and Firefox all play it.
  await run('afconvert', ['-f', 'm4af', '-d', 'aac', '-b', opt('bitrate') ?? '32000', aiff, file]);
  await unlink(aiff).catch(() => {});
}

async function main() {
  if (process.platform !== 'darwin') throw new Error('This script needs macOS (`say` and `afconvert`).');
  const voice = { zh: opt('zh') ?? 'Yue (Premium)', de: opt('de') ?? 'Anna (Premium)' };
  const installed = (await run('say', ['-v', '?'])).stdout;
  const langs = (opt('langs')?.split(',') ?? ['zh', 'de']) as ('zh' | 'de')[];
  for (const l of langs) if (!installed.includes(voice[l])) throw new Error(`Voice "${voice[l]}" (${l}) is not installed. Run: say -v '?' | grep -Ei 'zh_CN|de_DE'`);
  const all = collect();
  await mkdir(OUT, { recursive: true });

  if (flag('sample')) {
    const picks: Line[] = [all.find((l) => l.group === 'intro' && l.lang === 'zh')!, all.filter((l) => l.group === 'tales' && l.lang === 'zh')[3], all.find((l) => l.group === 'intro' && l.lang === 'de')!];
    for (const [i, l] of picks.entries()) if (langs.includes(l.lang)) await record(l.text, voice[l.lang], join(OUT, `sample-${i}.m4a`), opt('rate'));
    console.log('Listen: open public/audio/sample-0.m4a sample-1.m4a sample-2.m4a');
    return;
  }

  const groups = opt('groups')?.split(',') ?? [...GROUPS];
  const mPath = join(OUT, 'manifest.json');
  const m: Manifest = existsSync(mPath) ? JSON.parse(await readFile(mPath, 'utf8')) : { model: 'macos-say', voices: {}, files: {} };
  const tag = (l: 'zh' | 'de') => `say:${voice[l]}${opt('rate') ? '@' + opt('rate') : ''}`;
  // A different voice for a language means its files must be made again.
  for (const l of langs) if (m.voices[l] && m.voices[l] !== tag(l)) for (const [k, f] of Object.entries(m.files)) if (f.startsWith(l + '-')) delete m.files[k];
  m.voices = { ...m.voices, ...Object.fromEntries(langs.map((l) => [l, tag(l)])) };
  m.model = 'macos-say';

  const seen = new Set<string>();
  const todo = all.filter((l) => {
    const k = audioKey(l.lang, l.text);
    if (!groups.includes(l.group) || !langs.includes(l.lang) || m.files[k] || seen.has(k)) return false;
    seen.add(k); return true;
  });
  console.log(`${todo.length} sentences to record.`);
  let n = 0, next = 0;
  const jobs = Number(opt('jobs') ?? 4);
  await Promise.all(Array.from({ length: jobs }, async () => {
    while (next < todo.length) {
      const l = todo[next++];
      const k = audioKey(l.lang, l.text);
      const f = `${l.lang}-${k}.m4a`;
      try { await record(l.text, voice[l.lang], join(OUT, f), opt('rate')); m.files[k] = f; }
      catch (e) { console.error(`\n${l.lang}: ${l.text.slice(0, 40)}…`, (e as Error).message); }
      if (++n % 20 === 0) { await writeFile(mPath, JSON.stringify(m)); process.stdout.write(`\r${n}/${todo.length}`); }
    }
  }));
  await writeFile(mPath, JSON.stringify(m));
  console.log(`\nDone. ${Object.keys(m.files).length} clips in public/audio.`);

  if (flag('prune')) {
    const used = new Set(all.map((l) => audioKey(l.lang, l.text)));
    for (const [k, f] of Object.entries(m.files)) if (!used.has(k)) { delete m.files[k]; await unlink(join(OUT, f)).catch(() => {}); }
    for (const f of await readdir(OUT)) if (/\.(mp3|m4a)$/.test(f) && !f.startsWith('sample-') && !Object.values(m.files).includes(f)) await unlink(join(OUT, f));
    await writeFile(mPath, JSON.stringify(m));
    console.log('Pruned unused clips.');
  }
}
main().catch((e) => { console.error(e.message ?? e); process.exit(1); });
