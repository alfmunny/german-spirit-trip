// Hold-to-talk: the iPad's own speech recognition, plus a recording of the child's voice.
// In a home-screen app recognition may not work (docs/DEPLOY-V1.md §6); then `canListen`
// turns false and the ask panel switches to the keyboard's own 🎤 dictation.
interface Alt { transcript: string }
interface RecEvent { results: ArrayLike<ArrayLike<Alt>> }
interface Recognition {
  lang: string; continuous: boolean; interimResults: boolean;
  onstart: (() => void) | null; onresult: ((e: RecEvent) => void) | null;
  onerror: ((e: { error: string }) => void) | null; onend: (() => void) | null;
  start(): void; stop(): void; abort(): void;
}
const w = window as unknown as { SpeechRecognition?: new () => Recognition; webkitSpeechRecognition?: new () => Recognition };
const Rec = w.SpeechRecognition ?? w.webkitSpeechRecognition;

const flag = (k: string) => { try { return localStorage.getItem(k) === '1'; } catch { return false; } };
const setFlag = (k: string, on: boolean) => { try { on ? localStorage.setItem(k, '1') : localStorage.removeItem(k); } catch { /* private mode */ } };

// Switched off only after two failures in a row, and tried again after half a day: the first
// failure is often just the "allow?" question, or a setting that a parent changes afterwards.
const OFF = 'talk:offAt', HALF_DAY = 12 * 3600_000;
const offAt = () => { try { return Number(localStorage.getItem(OFF)) || 0; } catch { return 0; } };
let misses = 0, refusals = 0;
let gaveUp = Date.now() - offAt() < HALF_DAY;
export const hasRecognition = !!Rec;
export const canListen = () => !!Rec && !gaveUp;
/** A parent can try recognition again after it was switched off. */
export function retryListening() { misses = refusals = 0; gaveUp = false; try { localStorage.removeItem(OFF); } catch { /* private mode */ } }

export interface Heard { text: string; audio?: Blob; error?: string }
export interface Listening { readonly ready: boolean; stop(): Promise<Heard>; cancel(): void }

/** onReady: it listens now (after the "allow?" question, if there is one). onEnd: it stopped by itself or failed. */
export function listen(lang: 'zh' | 'de', onText: (t: string) => void, onReady: () => void, onEnd: () => void): Listening {
  const r = new Rec!();
  let text = '', error: string | undefined, started = false, over = false;
  let stream: MediaStream | null = null, mr: MediaRecorder | null = null, recorded = false;
  const chunks: Blob[] = [];
  let ended!: () => void;
  const end = new Promise<void>((res) => { ended = res; });

  r.lang = lang === 'zh' ? 'zh-CN' : 'de-DE';
  r.continuous = true;
  r.interimResults = true;
  r.onstart = () => { started = true; onReady(); if (!flag('talk:noRecord')) record(); };
  r.onresult = (e) => { text = Array.from(e.results, (x) => x[0].transcript).join('').trim(); onText(text); };
  r.onerror = (e) => { error = e.error; };
  r.onend = () => { ended(); if (!over) onEnd(); };

  async function record() {
    try {
      const s = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (over) { s.getTracks().forEach((t) => t.stop()); return; }
      stream = s;
      mr = new MediaRecorder(s);
      mr.ondataavailable = (ev) => { if (ev.data.size) chunks.push(ev.data); };
      mr.start();
      recorded = true;
    } catch { /* no recording: the question still works */ }
  }
  async function finishRecording(): Promise<Blob | undefined> {
    const m = mr;
    if (m && m.state !== 'inactive') await new Promise<void>((res) => { m.onstop = () => res(); setTimeout(res, 1000); m.stop(); });
    stream?.getTracks().forEach((t) => t.stop());
    return chunks.length ? new Blob(chunks, { type: m?.mimeType || 'audio/mp4' }) : undefined;
  }

  try { r.start(); } catch { error = 'start-failed'; ended(); setTimeout(() => { if (!over) onEnd(); }); }

  return {
    get ready() { return started; },
    async stop() {
      over = true;
      try { r.stop(); } catch { /* not running */ }
      await Promise.race([end, new Promise((res) => setTimeout(res, 2500))]);
      const audio = await finishRecording();
      if (text) { misses = refusals = 0; return { text, audio }; }
      if (recorded) {
        // Some iPads can't record and recognise at once: understanding the child matters more.
        setFlag('talk:noRecord', true);
      } else if (error === 'service-not-allowed' || error === 'language-not-supported' || error === 'start-failed') {
        if (++refusals >= 2) { gaveUp = true; try { localStorage.setItem(OFF, String(Date.now())); } catch { /* private mode */ } }
      } else if (error === 'not-allowed' ? ++refusals >= 2 : ++misses >= 3) {
        gaveUp = true;   // only until the next start
      }
      return { text: '', audio, error: error ?? 'nothing' };
    },
    cancel() { over = true; try { r.abort(); } catch { /* not running */ } void finishRecording(); },
  };
}
