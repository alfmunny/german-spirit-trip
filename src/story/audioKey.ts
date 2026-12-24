// Shared by the app and scripts/tts: one fixed sentence → one MP3, named by a hash of
// language + text. Change a sentence and it simply gets a new file.
export type Lang = 'zh' | 'de';
export function audioKey(lang: Lang, text: string): string {
  // FNV-1a 64-bit, as hex. Deterministic in Node and the browser, no crypto needed.
  let h = 0xcbf29ce484222325n;
  const s = `${lang}|${text.trim()}`;
  for (let i = 0; i < s.length; i++) {
    h ^= BigInt(s.charCodeAt(i));
    h = (h * 0x100000001b3n) & 0xffffffffffffffffn;
  }
  return h.toString(16).padStart(16, '0');
}
