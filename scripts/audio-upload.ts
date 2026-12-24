// Copies the narration clips in public/audio to the server's volume (/data/audio), where the
// server reads them from. Only missing or changed files are sent; nothing there is deleted.
//   export FLY_APP=<name>      # the app name is not written in this public repo
//   npm run audio:upload       # add  -- --dry  to only see what would be sent
import { execFile } from 'node:child_process';
import { mkdtempSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';

const run = promisify(execFile);
const LOCAL = join(process.cwd(), 'public', 'audio'), REMOTE = '/data/audio', TMP = '/data/audio-upload';
const CLIP = /^(zh|de)-([0-9a-f]{16})\.(m4a|mp3)$/;
const MB = 1024 * 1024, BATCH = 30 * MB, KEEP_FREE = 250 * MB;   // room for photos on the way
const dry = process.argv.includes('--dry');
if (!process.env.FLY_APP) { console.error('First: export FLY_APP=<app name>'); process.exit(1); }

/** Runs a shell command on the server. Tries again when the connection fails. */
async function remote(cmd: string): Promise<string> {
  for (let k = 1; ; k++) {
    try { return (await run('fly', ['ssh', 'console', '-C', `sh -c '${cmd}'`], { maxBuffer: 64 * MB })).stdout; }
    catch (e) { if (k >= 4) throw e; await new Promise((r) => setTimeout(r, 3000 * k)); }
  }
}

async function main() {
  // A file touched a moment ago may still be being written by the recorder.
  const local = readdirSync(LOCAL).filter((f) => CLIP.test(f)).map((f) => ({ f, s: statSync(join(LOCAL, f)) }))
    .filter(({ s }) => s.size > 500 && Date.now() - s.mtimeMs > 20_000).map(({ f, s }) => ({ f, size: s.size }));
  const out = await remote(`mkdir -p ${REMOTE}; df -Pk /data | tail -1; echo ---; cd ${REMOTE} && find . -maxdepth 1 -type f -printf "%f %s\\n"`);
  const [disk, list = ''] = out.split('---');
  const free = Number(disk.trim().split('\n').at(-1)!.trim().split(/\s+/)[3]) * 1024;
  if (!Number.isFinite(free)) throw new Error('Could not read the free space on the volume.');
  const there = new Map(list.trim().split('\n').map((l) => l.trim().split(' ') as [string, string]));
  const todo = local.filter(({ f, size }) => Number(there.get(f)) !== size);
  const bytes = todo.reduce((n, x) => n + x.size, 0);
  console.log(`${local.length} clips here, ${todo.length} to send (${(bytes / MB).toFixed(1)} MB). Free on the volume: ${(free / MB).toFixed(0)} MB.`);
  if (bytes * 1.1 + 2 * BATCH > free - KEEP_FREE) { console.error('STOP: not enough space on the volume. Nothing was sent.'); process.exit(2); }
  if (dry) return;

  const dir = mkdtempSync(join(tmpdir(), 'audio-'));
  const send = async (names: string[], from: string) => {
    const tar = join(dir, 'batch.tar');
    writeFileSync(join(dir, 'names'), names.join('\n'));
    await run('tar', ['--no-xattrs', '--no-mac-metadata', '-cf', tar, '-C', from, '-T', join(dir, 'names')], { env: { ...process.env, COPYFILE_DISABLE: '1' } });
    for (let k = 1; ; k++) {
      try {
        await remote(`rm -rf ${TMP}; mkdir -p ${TMP}/new`);
        await run('fly', ['ssh', 'sftp', 'put', tar, `${TMP}/batch.tar`], { maxBuffer: MB });
        // Unpacked next to the target first, then moved: a broken connection never leaves half a clip.
        const ok = await remote(`cd ${TMP} && test $(stat -c %s batch.tar) = ${statSync(tar).size} && tar xf batch.tar --no-same-owner -C new && find new -type f -exec mv -t ${REMOTE} {} + && cd / && rm -rf ${TMP} && echo SENT`);
        if (!ok.includes('SENT')) throw new Error('the server did not confirm');
        return;
      } catch (e) { if (k >= 4) throw e; await new Promise((r) => setTimeout(r, 3000 * k)); }
    }
  };
  try {
    let batch: string[] = [], size = 0, done = 0;
    for (const [i, x] of todo.entries()) {
      batch.push(x.f); size += x.size;
      if (size >= BATCH || i === todo.length - 1) { await send(batch, LOCAL); done += batch.length; console.log(`${done}/${todo.length}`); batch = []; size = 0; }
    }
    // The list goes last and names everything that is on the volume now.
    const all = [...new Set([...there.keys(), ...local.map((x) => x.f)])].filter((f) => CLIP.test(f)).sort();
    const files = Object.fromEntries(all.map((f) => [CLIP.exec(f)![2], f]));
    writeFileSync(join(dir, 'manifest.json'), JSON.stringify({ files }));
    await send(['manifest.json'], dir);
    console.log(`Done. ${all.length} clips are on the server.`);
  } finally { rmSync(dir, { recursive: true, force: true }); }
}
main().catch((e) => { console.error(e.stderr || e.message); process.exit(1); });
