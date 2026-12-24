// Generate natural-voice MP3s for every fixed sentence (ElevenLabs), one file per sentence.
// Only missing or changed sentences are generated; the iPad voice covers anything missing.
//
//   export ELEVENLABS_API_KEY=...            # never commit it, never paste it in chat
//   npx tsx scripts/tts/build.ts --voices                  # list the voices on your account
//   npx tsx scripts/tts/build.ts --sample VOICE1,VOICE2,VOICE3   # short samples to choose from
//   npx tsx scripts/tts/build.ts --dry                     # count characters / credits only
//   npx tsx scripts/tts/build.ts --zh VOICE --de VOICE --groups intro,tour,leg
//   npx tsx scripts/tts/build.ts --zh VOICE --de VOICE     # everything that is missing
//   add --prune to delete files no sentence uses any more
//
// Output: public/audio/<key>.mp3 + public/audio/manifest.json (public/audio is git-ignored:
// it is shipped by `fly deploy`, not stored in the public repo).
import { mkdir, readFile, writeFile, readdir, unlink } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { collect, GROUPS, type Line } from './lines';
import { audioKey } from '../../src/story/audioKey';

const OUT = join(process.cwd(), 'public', 'audio');
const API = 'https://api.elevenlabs.io/v1';
const args = process.argv.slice(2);
const opt = (name: string) => { const i = args.indexOf('--' + name); return i >= 0 ? (args[i + 1] ?? '') : undefined; };
const flag = (name: string) => args.includes('--' + name);
const MODEL = opt('model') ?? 'eleven_multilingual_v2';
const FORMAT = 'mp3_44100_64';      // small files, plenty for speech
const key = process.env.ELEVENLABS_API_KEY;

interface Manifest { model: string; voices: Record<string, string>; files: Record<string, string> }

async function tts(text: string, voice: string, lang: 'zh' | 'de'): Promise<Buffer> {
  for (let attempt = 1; ; attempt++) {
    const r = await fetch(`${API}/text-to-speech/${voice}?output_format=${FORMAT}`, {
      method: 'POST',
      headers: { 'xi-api-key': key!, 'content-type': 'application/json', accept: 'audio/mpeg' },
      body: JSON.stringify({ text, model_id: MODEL, language_code: lang, voice_settings: { stability: 0.55, similarity_boost: 0.75, style: 0.2, speed: lang === 'zh' ? 0.92 : 0.9 } }),
    });
    if (r.ok) return Buffer.from(await r.arrayBuffer());
    const body = await r.text();
    if ((r.status === 429 || r.status >= 500) && attempt < 5) { await new Promise((s) => setTimeout(s, 2000 * attempt)); continue; }
    throw new Error(`ElevenLabs ${r.status}: ${body.slice(0, 300)}`);
  }
}

async function main() {
  const all = collect();
  if (flag('dry') || !key) {
    const by: Record<string, { zh: number; de: number }> = {};
    for (const l of all) { (by[l.group] ??= { zh: 0, de: 0 })[l.lang] += l.text.length; }
    const total = all.reduce((n, l) => n + l.text.length, 0);
    console.table(by);
    console.log(`${all.length} sentences, ${total} characters (zh ${all.filter((l) => l.lang === 'zh').reduce((n, l) => n + l.text.length, 0)}).`);
    console.log('multilingual_v2 ≈ 1 credit per character; flash/turbo ≈ 0.5. Check https://elevenlabs.io/pricing');
    if (!key) console.log('\nSet ELEVENLABS_API_KEY to generate.');
    return;
  }
  if (flag('voices')) {
    const r = await fetch(`${API}/voices`, { headers: { 'xi-api-key': key } });
    const j = (await r.json()) as { voices: { voice_id: string; name: string; labels?: Record<string, string> }[] };
    for (const v of j.voices) console.log(v.voice_id, '\t', v.name, '\t', JSON.stringify(v.labels ?? {}));
    return;
  }
  await mkdir(OUT, { recursive: true });

  if (opt('sample') !== undefined) {
    const voices = opt('sample')!.split(',').filter(Boolean);
    const lines: Line[] = [all.find((l) => l.group === 'intro' && l.lang === 'zh')!, all.filter((l) => l.group === 'tales' && l.lang === 'zh')[3], all.find((l) => l.group === 'intro' && l.lang === 'de')!];
    await mkdir(join(OUT, 'samples'), { recursive: true });
    let html = '<meta charset="utf-8"><h1>选一个声音</h1>';
    for (const v of voices) {
      html += `<h2>${v}</h2>`;
      for (const [i, l] of lines.entries()) {
        const f = `${v}-${i}.mp3`;
        await writeFile(join(OUT, 'samples', f), await tts(l.text, v, l.lang));
        html += `<p>${l.text}<br><audio controls src="${f}"></audio></p>`;
      }
    }
    await writeFile(join(OUT, 'samples', 'index.html'), html);
    console.log(`Open public/audio/samples/index.html (or npm run dev → /audio/samples/) and pick a voice.`);
    return;
  }

  const voice = { zh: opt('zh') ?? '', de: opt('de') ?? opt('zh') ?? '' };
  if (!voice.zh) throw new Error('Pass --zh VOICE_ID (and optionally --de VOICE_ID). See --voices / --sample.');
  const groups = opt('groups')?.split(',') ?? [...GROUPS];
  const langs = (opt('langs')?.split(',') ?? ['zh', 'de']) as ('zh' | 'de')[];
  const mPath = join(OUT, 'manifest.json');
  const m: Manifest = existsSync(mPath) ? JSON.parse(await readFile(mPath, 'utf8')) : { model: MODEL, voices: {}, files: {} };
  // A different voice for a language means its files must be made again.
  for (const l of langs) if (m.voices[l] && m.voices[l] !== voice[l]) for (const [k, f] of Object.entries(m.files)) if (f.startsWith(l + '-')) delete m.files[k];
  m.voices = { ...m.voices, ...Object.fromEntries(langs.map((l) => [l, voice[l]])) };
  m.model = MODEL;

  const todo = all.filter((l) => groups.includes(l.group) && langs.includes(l.lang) && !m.files[audioKey(l.lang, l.text)]);
  const chars = todo.reduce((n, l) => n + l.text.length, 0);
  console.log(`${todo.length} sentences to generate, ${chars} characters.`);
  let n = 0;
  for (const l of todo) {
    const k = audioKey(l.lang, l.text);
    const f = `${l.lang}-${k}.mp3`;
    await writeFile(join(OUT, f), await tts(l.text, voice[l.lang], l.lang));
    m.files[k] = f;
    if (++n % 10 === 0) { await writeFile(mPath, JSON.stringify(m)); process.stdout.write(`\r${n}/${todo.length}`); }
  }
  await writeFile(mPath, JSON.stringify(m));
  console.log(`\nDone. ${Object.keys(m.files).length} clips in public/audio.`);

  if (flag('prune')) {
    const used = new Set(all.map((l) => audioKey(l.lang, l.text)));
    for (const [k, f] of Object.entries(m.files)) if (!used.has(k)) { delete m.files[k]; await unlink(join(OUT, f)).catch(() => {}); }
    for (const f of await readdir(OUT)) if (f.endsWith('.mp3') && !Object.values(m.files).includes(f)) await unlink(join(OUT, f));
    await writeFile(mPath, JSON.stringify(m));
    console.log('Pruned unused clips.');
  }
}
main().catch((e) => { console.error(e.message ?? e); process.exit(1); });
