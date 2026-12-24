// Downloads public-domain portraits from Wikimedia Commons into public/portraits/
// (bundled with the app so they work offline). Run: node scripts/fetch-portraits.mjs
// Each file is a painting whose painter died more than 70 years ago (public domain);
// the source page is kept in public/portraits/CREDITS.md.
import { mkdir, writeFile } from 'node:fs/promises';

const FILES = {
  'goethe-stieler-1828.jpg': 'Goethe (Stieler 1828).jpg',
  'schiller-graff-1786.jpg': 'Anton Graff Schiller (1).jpg',
};
const UA = { 'User-Agent': 'german-spirit-trip-portraits/1.0 (family app)' };
await mkdir('public/portraits', { recursive: true });
let credits = '# Portrait credits\n\nAll images are public-domain paintings from Wikimedia Commons.\n\n';
for (const [out, title] of Object.entries(FILES)) {
  const api = `https://commons.wikimedia.org/w/api.php?action=query&format=json&prop=imageinfo&iiprop=url|extmetadata&iiurlwidth=480&titles=${encodeURIComponent('File:' + title)}`;
  const j = await (await fetch(api, { headers: UA })).json();
  const info = Object.values(j.query.pages)[0].imageinfo[0];
  const lic = info.extmetadata?.LicenseShortName?.value ?? '?';
  if (!/public domain|PD/i.test(lic)) { console.warn(`skip ${title}: license ${lic}`); continue; }
  const img = await fetch(info.thumburl, { headers: UA });
  await writeFile(`public/portraits/${out}`, Buffer.from(await img.arrayBuffer()));
  credits += `- ${out}: ${info.descriptionurl} (${lic})\n`;
  console.log('ok', out, lic);
}
await writeFile('public/portraits/CREDITS.md', credits);
