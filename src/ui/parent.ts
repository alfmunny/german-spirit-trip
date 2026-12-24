// Parent page (2026-12-23, family wish): the kids will tap everything, so a parent can
// put the broom at any stop, replay any chapter without changing progress, undo the
// latest taps one by one, or go back to how a day started. Behind the parent code.
// Rollbacks only touch progress (store.PROGRESS_KEYS); photos, recordings, drawings and
// notes are never deleted.
import * as store from '../store';
import { LEGS } from '../content/legs';
import { PAGES } from '../content/quests';
import { questionsFor } from '../content/questions';
import { speak, stopSpeaking, voicesFor, preferredVoice, setPreferredVoice, isFemale, SYSTEM_VOICE } from '../story/speech';
import { parentOk } from './extras';
import { uploadAll, uploadStatus } from '../sync/upload';
import { clipCount, downloadAllClips } from '../story/clips';

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));
const modal = () => document.getElementById('modal')!;
const hm = (t: number) => new Date(t).toLocaleString('zh-CN', { timeZone: 'Europe/Berlin', month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' });

export interface ParentCtx {
  cue: () => number;                     // current broom cue (-1 = start)
  legIdx: () => number;                  // which leg (chapter) is on the map
  setLeg: (k: number) => Promise<void>;  // put another leg on the map (broom at its start)
  quiz: (chapter: number) => void;       // open a chapter's quiz
  placeAt: (i: number) => void;          // move broom without playing
  replay: (chapter: number) => void;     // play a chapter again, progress unchanged
  refresh: () => Promise<void>;          // re-read progress after a rollback
}

export async function openParent(ctx: ParentCtx) {
  if (!(await parentOk())) return;
  render(ctx);
}

async function render(ctx: ParentCtx) {
  const m = modal();
  m.hidden = false;
  const leg = LEGS[ctx.legIdx()];
  const hist = await store.getHistory();
  const snaps = await store.getDaySnaps();
  const cur = ctx.cue();
  const stops = [
    { i: -1, t: `🏠 出发点：${leg.title.zh.split('：')[1]?.split('→')[0]?.trim() ?? '起点'}` },
    ...leg.cues.map((c, i) => ({ i, t: `${i + 1}. ${c.text.zh.slice(0, 22)}${c.text.zh.length > 22 ? '…' : ''}` })),
    { i: leg.cues.length, t: `🏁 终点：${leg.title.zh.split('→')[1]?.trim() ?? '终点'}` },
  ];
  m.innerHTML = `<div class="sheet parent-sheet">
    <button class="card-close" aria-label="关闭">✕</button>
    <h2>👪 家长 · Eltern</h2>
    <div class="sub">这里的操作只改进度。照片、录音、画和笔记永远不会被删。</div>

    <h3>🗺️ 哪一段路</h3>
    <div class="p-chips">${LEGS.map((l, k) => `<button class="p-chip ${k === ctx.legIdx() ? 'on' : ''}" data-leg="${k}">${esc(l.title.zh.split('：')[1] ?? l.title.zh)}</button>`).join('')}</div>

    <h3>🧹 把小扫放到……</h3>
    <div class="p-list">${stops.map((s) => `<button class="p-row ${s.i === cur ? 'here' : ''}" data-place="${s.i}">${esc(s.t)}${s.i === cur ? ' <em>现在在这里</em>' : ''}</button>`).join('')}</div>

    <h3>🔁 重播一章（不改变进度）</h3>
    <div class="p-chips">${Object.entries(PAGES).map(([ch, p]) => {
      const has = LEGS.some((l) => l.chapter === Number(ch));
      return `<button class="p-chip" data-replay="${ch}" ${has ? '' : 'disabled'}>第${ch}章 ${esc(p.zh)}${has ? '' : '（旅行时加）'}</button>`;
    }).join('')}</div>

    <h3>🎯 打开某一章的闯关题</h3>
    <div class="p-chips">${[1, 2, 3, 4, 5, 6].filter((c) => questionsFor(c).length).map((c) => `<button class="p-chip" data-quiz="${c}">第${c}章（${questionsFor(c).length} 题）</button>`).join('')}</div>

    <h3>↩️ 撤销最近的操作</h3>
    ${hist.length ? `<div class="p-list">${hist.slice().reverse().slice(0, 25).map((h, k) => {
      const idx = hist.length - 1 - k;
      return `<button class="p-row" data-undo="${idx}"><b>${hm(h.at)}</b> ${esc(h.label)} <em>撤销到这一步之前</em></button>`;
    }).join('')}</div>` : '<div class="sub">还没有操作记录。</div>'}

    <h3>☁️ 照片和录音备份</h3>
    <button class="p-chip" data-up>……</button>

    <h3>🔊 好听的声音</h3>
    <div class="sub">${clipCount() ? `已有 ${clipCount()} 句预先生成的声音。出发前连着 Wi-Fi 点一下，路上没网也能听。` : '还没有预先生成的声音，现在用 iPad 自带的声音（见 docs/DEPLOY-V1.md 第 7 节）。'}</div>
    ${clipCount() ? '<button class="p-chip" data-dl>⬇️ 下载全部声音（离线用）</button>' : ''}
    <div class="sub">没有预先生成的句子用这台设备的声音念。在系统设置里下载了“高级 Premium”或“增强 Enhanced”的声音后，会自动优先用它。小扫默认用女孩子的声音（👧）；浏览器不告诉我们声音是男是女，选错了就在这里自己选，点 ▶︎ 试听。</div>
    ${(['zh', 'de'] as const).map((l) => voiceRow(l)).join('')}

    <h3>📅 回到某一天开始时的样子</h3>
    ${Object.keys(snaps).length ? `<div class="p-chips">${Object.keys(snaps).sort().reverse().map((d) => `<button class="p-chip" data-day="${d}">${Number(d.slice(5, 7))}/${Number(d.slice(8, 10))} 早上</button>`).join('')}</div>` : '<div class="sub">每天第一次打开时自动记一份。</div>'}
  </div>`;
  const close = () => { m.hidden = true; stopSpeaking(); };
  m.querySelector<HTMLButtonElement>('.card-close')!.onclick = close;
  m.onclick = (e) => { if (e.target === m) close(); };
  m.querySelectorAll<HTMLButtonElement>('[data-place]').forEach((b) => b.onclick = async () => {
    const i = Number(b.dataset.place);
    ctx.placeAt(i);
    await store.kvSet('broomCue', i);
    close();
  });
  m.querySelectorAll<HTMLButtonElement>('[data-leg]').forEach((b) => b.onclick = async () => { await ctx.setLeg(Number(b.dataset.leg)); render(ctx); });
  m.querySelectorAll<HTMLButtonElement>('[data-quiz]').forEach((b) => b.onclick = () => { close(); ctx.quiz(Number(b.dataset.quiz)); });
  m.querySelectorAll<HTMLButtonElement>('[data-replay]').forEach((b) => b.onclick = () => { close(); ctx.replay(Number(b.dataset.replay)); });
  m.querySelectorAll<HTMLButtonElement>('[data-undo]').forEach((b) => b.onclick = async () => {
    await store.undoTo(Number(b.dataset.undo));
    await ctx.refresh();
    render(ctx);
  });
  m.querySelectorAll<HTMLSelectElement>('select[data-voice]').forEach((sel) => sel.onchange = () => {
    setPreferredVoice(sel.dataset.voice as 'zh' | 'de', sel.value);
  });
  m.querySelectorAll<HTMLButtonElement>('[data-try]').forEach((b) => b.onclick = () => {
    const l = b.dataset.try as 'zh' | 'de';
    speak(l === 'zh' ? '你好，我是小扫。我们一起去旅行吧！' : 'Hallo, ich bin Besi. Komm, wir reisen zusammen!', l, 4);
  });
  const up = m.querySelector<HTMLButtonElement>('[data-up]')!;
  const showUp = async () => { const s = await uploadStatus(); up.textContent = s.done < s.total ? `☁️ 已备份 ${s.done} / ${s.total}，点一下现在传` : `✅ 都备份好了（${s.total}）`; if (s.deleting) up.textContent += ` · 还有 ${s.deleting} 个等有网再删`; };
  up.onclick = async () => { up.textContent = '☁️ 正在传……'; await uploadAll().catch(() => {}); await showUp(); };
  void showUp();
  const dl = m.querySelector<HTMLButtonElement>('[data-dl]');
  if (dl) dl.onclick = async () => {
    dl.disabled = true;
    const missing = await downloadAllClips((d, t) => { dl.textContent = `⬇️ ${d} / ${t}`; }).catch(() => -1);
    dl.disabled = false;
    dl.textContent = missing === 0 ? '✅ 都下载好了' : `⚠️ ${missing > 0 ? `还差 ${missing} 个，` : ''}连上网再点一次`;
  };
  m.querySelectorAll<HTMLButtonElement>('[data-day]').forEach((b) => b.onclick = async () => {
    const snap = (await store.getDaySnaps())[b.dataset.day!];
    if (!snap) return;
    await store.restoreSnapshot(snap);
    await ctx.refresh();
    render(ctx);
  });
}

/** "要出发去下一站吗？" with pictures, so a stray tap doesn't start a leg. */
export function confirmDepart(fromName: string, toName: string, toDe: string): Promise<boolean> {
  return new Promise((resolve) => {
    const layer = document.createElement('div');
    layer.className = 'pin-layer';
    layer.innerHTML = `<div class="depart">
      <div class="depart-pics">🏠 <span>🧹💨</span> 🏙️</div>
      <b>要出发去${esc(toName)}吗？</b><small>Fahren wir los nach ${esc(toDe)}?</small>
      <div class="depart-btns"><button class="btn go">✅ 出发！</button><button class="btn no">✋ 还不要</button></div></div>`;
    document.body.appendChild(layer);
    speak(`要从${fromName}出发，去${toName}吗？`, 'zh', 3);
    const done = (v: boolean) => { stopSpeaking(); layer.remove(); resolve(v); };
    layer.querySelector<HTMLButtonElement>('.go')!.onclick = () => done(true);
    layer.querySelector<HTMLButtonElement>('.no')!.onclick = () => done(false);
  });
}

function voiceRow(lang: 'zh' | 'de') {
  const list = voicesFor(lang);
  const pref = preferredVoice(lang);
  const esc = (t: string) => t.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
  const opts = [`<option value="">自动（最好的那个${list[0] ? '：' + esc(list[0].name) : ''}）</option>`,
    `<option value="${SYSTEM_VOICE}"${pref === SYSTEM_VOICE ? ' selected' : ''}>📱 用 iPad 系统设置里选的声音（比如“月”）</option>`]
    .concat(list.map((v) => `<option value="${esc(v.voiceURI)}"${v.voiceURI === pref ? ' selected' : ''}>${isFemale(v) ? '👧 ' : ''}${esc(v.name)}</option>`));
  return `<div class="p-voice"><span>${lang === 'zh' ? '中文' : 'Deutsch'}</span>
    <select data-voice="${lang}">${opts.join('')}</select>
    <button class="p-chip" data-try="${lang}" aria-label="试听">▶︎</button></div>`;
}
