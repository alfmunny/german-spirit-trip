// Narration via the device's own voices (Web Speech API): free and offline on iPad.
// One call = one sentence; the promise resolves when it has been read.
// If speech is unavailable or fails, we fall back to a timer of the estimated length,
// so the animation never gets stuck.

let voices: SpeechSynthesisVoice[] = [];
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

export function speak(text: string, lang: 'zh' | 'de', estimateSec: number): Promise<void> {
  return new Promise((resolve) => {
    let done = false;
    const finish = () => { if (!done) { done = true; clearTimeout(guard); resolve(); } };
    // Guard: never wait much longer than the text should take.
    const guard = setTimeout(finish, (estimateSec * 1.8 + 2) * 1000);
    if (!synth || muted) { clearTimeout(guard); setTimeout(finish, estimateSec * 1000); return; }
    try {
      const u = new SpeechSynthesisUtterance(text);
      u.lang = lang === 'zh' ? 'zh-CN' : 'de-DE';
      const v = pickVoice(lang);
      if (v) u.voice = v;
      u.rate = lang === 'zh' ? 0.95 : 0.9;
      u.pitch = 1.1;
      u.onend = finish;
      u.onerror = () => { clearTimeout(guard); setTimeout(finish, estimateSec * 1000); };
      synth.cancel();
      synth.speak(u);
    } catch {
      clearTimeout(guard);
      setTimeout(finish, estimateSec * 1000);
    }
  });
}

export function stopSpeaking() { try { synth?.cancel(); } catch { /* ignore */ } }
