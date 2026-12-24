"""Reads the German sentences with the open model Qwen3-TTS (voice "Serena") on an Apple Silicon Mac.

Free and offline. Setup in a virtual environment:  pip install mlx-audio
  npx tsx scripts/tts/qwen-lines.ts lines.json
  python scripts/tts/qwen.py lines.json public/audio [--limit N]
  npx tsx scripts/tts/qwen-lines.ts --manifest

Each clip is listened to again by a speech recogniser (Whisper) and made anew when words are
missing or wrong; the best try is kept, and doubtful ones are listed in <lines>.doubt.jsonl.
Clips that exist are skipped, so it can be stopped and started again at any time.
"""
import difflib, json, os, re, subprocess, sys, tempfile, time, wave
import mlx.core as mx
import numpy as np
from mlx_audio.stt.utils import load_model as load_stt
from mlx_audio.tts.utils import load_model as load_tts

SPEAKER = "Serena"
STYLE = "Warm, friendly storyteller for small children, slow and clear"
OK, TRIES = 0.90, 4

def norm(s):
    s = s.lower().replace("ß", "ss")
    return re.sub(r"[^a-z0-9äöü]+", "", s)

def same(a, b):
    return difflib.SequenceMatcher(None, norm(a), norm(b), autojunk=False).ratio()

def tidy(a, sr):
    """Cut silence at both ends and bring every clip to the same loudness."""
    n = int(sr * 0.02)
    f = a[: len(a) // n * n].reshape(-1, n)
    e = np.sqrt((f ** 2).mean(1) + 1e-12)
    loud = np.where(e > max(e.max() * 0.03, 1e-3))[0]
    if not len(loud): return None
    a = a[max(0, loud[0] * n - int(sr * .06)): (loud[-1] + 1) * n + int(sr * .18)]
    v = e[e > e.max() * 0.15]
    a = a * (0.09 / np.sqrt((v ** 2).mean()))
    p = np.abs(a).max()
    return a * (0.95 / p) if p > 0.95 else a

def save(a, sr, path):
    with tempfile.TemporaryDirectory() as d:
        w = wave.open(d + "/a.wav", "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr)
        w.writeframes((np.clip(a, -1, 1) * 32767).astype("<i2").tobytes()); w.close()
        subprocess.run(["afconvert", "-f", "m4af", "-d", "aac", "-b", "32000", d + "/a.wav", d + "/a.m4a"], check=True)
        os.replace(d + "/a.m4a", path) if os.stat(d).st_dev == os.stat(os.path.dirname(path)).st_dev else subprocess.run(["cp", d + "/a.m4a", path], check=True)

def main():
    lines = json.load(open(sys.argv[1])); out = os.path.abspath(sys.argv[2])
    if "--limit" in sys.argv: lines = lines[: int(sys.argv[sys.argv.index("--limit") + 1])]
    todo = [l for l in lines if not os.path.exists(f"{out}/de-{l['key']}.m4a")]
    print(len(todo), "to make", flush=True)
    tts = load_tts("mlx-community/Qwen3-TTS-12Hz-1.7B-CustomVoice-bf16")
    stt = load_stt("mlx-community/whisper-large-v3-turbo")
    t0, audio, bad = time.time(), 0.0, 0
    for i, l in enumerate(todo, 1):
        text, best = l["text"], (-1.0, None, "", 0)
        limit = max(6.0, len(text) / 6)                       # seconds; stops endless babbling
        for k in range(TRIES):
            mx.random.seed(int(l["key"][:7], 16) + k)
            r = list(tts.generate_custom_voice(text=text, speaker=SPEAKER, language="German", instruct=STYLE, max_tokens=int(limit * 12.5)))
            sr = r[0].sample_rate
            a = tidy(np.concatenate([np.array(x.audio) for x in r]).astype(np.float32), sr)
            if a is None: continue
            x = np.interp(np.arange(0, len(a), sr / 16000), np.arange(len(a)), a).astype(np.float32)
            heard = stt.generate(x, language="de", temperature=0.0, condition_on_previous_text=False).text.strip()
            q = same(text, heard)
            if q > best[0]: best = (q, a, heard, sr)
            if q >= OK: break
        q, a, heard, sr = best
        if a is None: print("NOTHING", text, flush=True); continue
        save(a, sr, f"{out}/de-{l['key']}.m4a"); audio += len(a) / sr
        if q < OK:
            bad += 1
            open(sys.argv[1] + ".doubt.jsonl", "a").write(json.dumps({**l, "q": round(q, 2), "heard": heard}, ensure_ascii=False) + "\n")
        if i % 10 == 0 or i == len(todo): print(f"{i}/{len(todo)} audio {audio / 60:.1f} min, {time.time() - t0:.0f} s, doubtful {bad}", flush=True)
        mx.clear_cache()
main()
