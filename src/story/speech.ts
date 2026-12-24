// Narration via the device's own voices (Web Speech API): free and offline on iPad.
// One call = one sentence; the promise resolves when it has been read.
// If speech is unavailable or fails, we fall back to a timer of the estimated length,
// so the animation never gets stuck.

import { clipUrl } from './clips';

let voices: SpeechSynthesisVoice[] = [];
let audioEl: HTMLAudioElement | null = null;
const synth: SpeechSynthesis | undefined = typeof window !== 'undefined' ? window.speechSynthesis : undefined;
if (synth) {
  const load = () => { voices = synth.getVoices(); };
  load();
  synth.addEventListener?.('voiceschanged', load);
}
/** Chrome fills the voice list a moment after the page loads. Speaking before that lets the
 *  browser fall back to its default (English) voice, which reads Chinese as pinyin-like noise.
 *  So the first sentence waits for the list (at most ~3 s). */
let waitedOnce = false;
function voicesReady(): Promise<void> {
  if (!synth || waitedOnce) return Promise.resolve();
  if (!voices.length) voices = synth.getVoices();
  if (voices.length) return Promise.resolve();
  return new Promise((res) => {
    const t0 = Date.now();
    const poll = () => {
      voices = synth.getVoices();
      if (voices.length || Date.now() - t0 > 3000) { waitedOnce = true; res(); } else setTimeout(poll, 100);
    };
    poll();
  });
}

export let muted = false;
export function setMuted(m: boolean) { muted = m; if (m) stopSpeaking(); }

// Voice quality: Apple names downloaded voices "… (Premium)" / "… (Enhanced)" and puts
// premium/enhanced in the voiceURI (com.apple.voice.premium.zh-CN.Yue). Rank those first,
// so a Premium voice the parent downloaded wins over the compact default. Novelty voices
// (Eloquence, Grandma, Bubbles …) go last. A parent can also pick one on the parent page.
const NOVELTY = /eloquence|speech\.synthesis|grandma|grandpa|bubbles|bahh|bells|boing|jester|organ|superstar|trinoids|whisper|wobble|zarvox|bad news|good news|cellos|albert|fred|junior|ralph|kathy|eddy|flo|reed|rocko|sandy|shelley/i;
// Browsers don't say whether a voice is female, so we go by known names. The broom is a
// girl's voice (family wish 12/24): known female voices first, then unknown, known male last.
const FEMALE = /tingting|ting-ting|lili|yu-?shu|lanlan|tiantian|tian-tian|meijia|xiaoxiao|xiaoyi|yunxia|huihui|yaoyao|google 普通话|anna|petra|helena|marlene|vicki|katja|amala|seraphina|google deutsch/i;
const MALE = /\b(han|haohao|taotao|kangkang|yunxi|yunjian|yunyang|markus|yannick|martin|hans|conrad|killian|florian|stefan)\b/i;
const DIALECT = /sichuan|shaanxi|panpan|cantonese|粤|shanghai/i;
export function isFemale(v: SpeechSynthesisVoice) { return FEMALE.test(`${v.name} ${v.voiceURI}`); }
function score(v: SpeechSynthesisVoice) {
  const id = `${v.name} ${v.voiceURI}`;
  if (NOVELTY.test(id) || DIALECT.test(id)) return -100;
  let q = 0;
  if (/premium/i.test(id)) q = 30;
  else if (/enhanced|neural|natural/i.test(id)) q = 20;
  else if (/google|microsoft/i.test(id)) q = 15;     // Chrome / Edge online voices on a Mac or PC
  else if (v.localService === false) q = 5;
  const g = FEMALE.test(id) ? 50 : MALE.test(id) ? -50 : 0;   // gender outranks quality
  return g + q;
}
export function voicesFor(lang: 'zh' | 'de'): SpeechSynthesisVoice[] {
  const want = lang === 'zh' ? /^(zh[-_]CN|cmn|zh$)/i : /^de([-_]|$)/i;
  let pool = voices.filter((v) => want.test(v.lang));
  if (!pool.length && lang === 'zh') pool = voices.filter((v) => /^zh[-_]TW/i.test(v.lang));   // Mandarin from Taiwan, never Cantonese
  return pool.sort((a, b) => score(b) - score(a));
}
const PREF_KEY = (lang: string) => `voice:${lang}`;
export function preferredVoice(lang: 'zh' | 'de') {
  try { return localStorage.getItem(PREF_KEY(lang)) ?? ''; } catch { return ''; }
}
export function setPreferredVoice(lang: 'zh' | 'de', uri: string) {
  try { uri ? localStorage.setItem(PREF_KEY(lang), uri) : localStorage.removeItem(PREF_KEY(lang)); } catch { /* private mode */ }
}
/** Parent choice "system": leave the voice to the device. Safari on iPad does not list every
 *  downloaded voice (e.g. Premium "Yue"), but an utterance with only a language may still be
 *  read with the voice picked in Settings → Accessibility → Spoken Content → Voices. */
export const SYSTEM_VOICE = 'system';
function pickVoice(lang: 'zh' | 'de') {
  const pool = voicesFor(lang);
  const pref = preferredVoice(lang);
  return (pref && pool.find((v) => v.voiceURI === pref)) || pool[0];
}

// Only one reading at a time, app-wide. Starting a new one (or stopSpeaking) ends the
// current one at once and its promise resolves `false`, so whatever chain was reading
// (chapter, story, tour, card) knows it was interrupted and must not go on to its next
// sentence. That stops two readings from weaving into each other.
let interruptCurrent: (() => void) | null = null;

/** Resolves true when the sentence was read to the end, false when it was interrupted. */
export function speak(text: string, lang: 'zh' | 'de', estimateSec: number): Promise<boolean> {
  interruptCurrent?.();
  audioEl?.pause();
  return new Promise((resolve) => {
    let done = false;
    let guard: ReturnType<typeof setTimeout> | undefined;
    const end = (ok: boolean) => {
      if (done) return;
      done = true;
      clearTimeout(guard);
      if (interruptCurrent === interrupt) interruptCurrent = null;
      resolve(ok);
    };
    const finish = () => end(true);
    const interrupt = () => end(false);
    interruptCurrent = interrupt;
    const timerFinish = () => { clearTimeout(guard); guard = setTimeout(finish, estimateSec * 1000); };

    const webSpeech = async () => {
      if (done) return;
      if (synth && !muted) await voicesReady();
      if (done) return;
      // Guard: never wait much longer than the text should take.
      guard = setTimeout(finish, (estimateSec * 1.8 + 2) * 1000);
      if (!synth || muted) { timerFinish(); return; }
      const system = preferredVoice(lang) === SYSTEM_VOICE;
      const v = system ? undefined : pickVoice(lang);
      // Never hand Chinese (or German) text to a voice of another language: if the device
      // has no voice for it, stay silent and let the subtitles carry the sentence.
      if (!system && !v && voices.length) { console.warn(`[speech] no ${lang} voice on this device`); timerFinish(); return; }
      try {
        const u = new SpeechSynthesisUtterance(text);
        u.lang = lang === 'zh' ? 'zh-CN' : 'de-DE';
        if (v) u.voice = v;
        u.rate = lang === 'zh' ? 0.95 : 0.9;
        u.pitch = 1.1;
        u.onend = finish;
        u.onerror = (e) => {
          if (e.error === 'interrupted' || e.error === 'canceled') return end(false);
          timerFinish();
        };
        // Safari/iPad: speak() right after cancel() can let the old sentence go on or replay it,
        // so give the cancel a moment to land before the new sentence starts.
        if (synth.speaking || synth.pending) {
          synth.cancel();
          await new Promise((r) => setTimeout(r, 120));
          if (done) return;
          synth.cancel();
        }
        synth.speak(u);
      } catch {
        timerFinish();
      }
    };

    // 1) A pre-generated natural voice clip for exactly this sentence; 2) the iPad voice.
    const url = !muted ? clipUrl(lang, text) : null;
    if (!url) { void webSpeech(); return; }
    synth?.cancel();
    audioEl ??= new Audio();
    const a = audioEl;
    let gaveUp = false;
    const mine = () => !gaveUp && interruptCurrent === interrupt;
    const other = () => { if (!mine()) return; gaveUp = true; clearTimeout(guard); a.pause(); void webSpeech(); };   // the iPad voice
    a.onended = () => { if (mine()) finish(); };
    a.onerror = other;                                      // missing file
    guard = setTimeout(other, 5000);                        // weak network: don't let a story wait for its clip
    a.onplaying = () => {
      if (!mine()) return;
      clearTimeout(guard);
      // Something stopped the sound (a call, Siri): go on after the time the clip should take.
      guard = setTimeout(() => { if (mine()) finish(); }, ((Number.isFinite(a.duration) ? a.duration : estimateSec * 1.8) + 3) * 1000);
    };
    a.src = url;
    a.play().catch(other);
  });
}

/** A greeting in another language, if the device has a voice for it (iPads have most of them). */
export async function sayHello(word: string, tag: string) {
  stopSpeaking();
  if (!synth || muted) return;
  await voicesReady();
  const base = tag.slice(0, 2);
  const v = voices.find((x) => x.lang.replace('_', '-') === tag) ?? voices.find((x) => x.lang.startsWith(base) && !NOVELTY.test(`${x.name} ${x.voiceURI}`));
  if (!v) { console.warn(`[speech] no ${tag} voice on this device`); return; }
  await new Promise((r) => setTimeout(r, 120));
  const u = new SpeechSynthesisUtterance(word);
  u.lang = v.lang; u.voice = v; u.rate = 0.85;
  synth.speak(u);
}

export function stopSpeaking() { interruptCurrent?.(); try { synth?.cancel(); audioEl?.pause(); } catch { /* ignore */ } }
