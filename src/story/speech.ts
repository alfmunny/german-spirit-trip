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

export let muted = false;
export function setMuted(m: boolean) { muted = m; if (m) stopSpeaking(); }

function pickVoice(lang: 'zh' | 'de') {
  const want = lang === 'zh' ? ['zh-CN', 'zh_CN', 'zh'] : ['de-DE', 'de_DE', 'de'];
  // Prefer higher-quality voices when present (names vary by OS).
  const pool = voices.filter((v) => want.some((w) => v.lang.startsWith(w)));
  return pool.find((v) => /premium|enhanced|natural|Tingting|Anna|Petra/i.test(v.name)) ?? pool[0];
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

    const webSpeech = () => {
      if (done) return;
      // Guard: never wait much longer than the text should take.
      guard = setTimeout(finish, (estimateSec * 1.8 + 2) * 1000);
      if (!synth || muted) { timerFinish(); return; }
      try {
        const u = new SpeechSynthesisUtterance(text);
        u.lang = lang === 'zh' ? 'zh-CN' : 'de-DE';
        const v = pickVoice(lang);
        if (v) u.voice = v;
        u.rate = lang === 'zh' ? 0.95 : 0.9;
        u.pitch = 1.1;
        u.onend = finish;
        u.onerror = (e) => {
          if (e.error === 'interrupted' || e.error === 'canceled') return end(false);
          timerFinish();
        };
        synth.cancel();
        synth.speak(u);
      } catch {
        timerFinish();
      }
    };

    // 1) A pre-generated natural voice clip for exactly this sentence; 2) the iPad voice.
    const url = !muted ? clipUrl(lang, text) : null;
    if (!url) { webSpeech(); return; }
    synth?.cancel();
    audioEl ??= new Audio();
    const a = audioEl;
    a.onended = () => { if (interruptCurrent === interrupt) finish(); };
    a.onerror = () => { if (interruptCurrent === interrupt) webSpeech(); };   // missing file → iPad voice
    a.src = url;
    a.play().catch(() => { if (interruptCurrent === interrupt) webSpeech(); });
  });
}

export function stopSpeaking() { interruptCurrent?.(); try { synth?.cancel(); audioEl?.pause(); } catch { /* ignore */ } }
