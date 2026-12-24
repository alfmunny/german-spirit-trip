// "加点自己的内容" for the daily friends tasks (2026-12-23, family wish): after ticking a
// task the child can add photos, record their own words (no reading/writing needed),
// draw with a finger, and a parent can write a note. Everything goes into that day's
// diary / travel book. Stored only on this device for now (IndexedDB); later synced and
// the recordings transcribed on our server (see ARCHITECTURE 1.9).
// These are memories, not progress: a parent rollback never deletes them.
import * as store from '../store';
import type { Moment } from '../content/moments';
import { speak, stopSpeaking } from '../story/speech';
import { confirmDelete, announceDeleted, trashBtn } from './confirmDelete';

export interface MomentNote { text?: string; voices: { blob: Blob; at: number }[]; drawings: { blob: Blob; at: number }[] }
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));
const keyOf = (date: string, id: string) => `${date}|${id}`;
export const getNotes = async () => (await store.kvGet<Record<string, MomentNote>>('momentNotes')) ?? {};
async function saveNote(date: string, id: string, f: (n: MomentNote) => void) {
  const all = await getNotes();
  const n = (all[keyOf(date, id)] ??= { voices: [], drawings: [] });
  f(n);
  await store.kvSet('momentNotes', all);
}
export const getCustom = async () => (await store.kvGet<Record<string, Moment[]>>('customMoments')) ?? {};

export function openMoment(date: string, mo: Moment, opts: { onUntick: () => Promise<void>; custom?: boolean }): Promise<void> {
  return new Promise((resolve) => {
    const layer = document.createElement('div');
    layer.className = 'pin-layer';
    layer.innerHTML = `<div class="mo-panel">
      <button class="card-close" aria-label="关闭">✕</button>
      <div class="mo-title"><span>${mo.icon}</span><b>${esc(mo.label.zh)}</b><small>${esc(mo.label.de)}</small></div>
      <div class="mo-tools">
        <label class="mo-tool"><span>📷</span>拍照<input type="file" accept="image/*" capture="environment" hidden></label>
        <button class="mo-tool rec"><span>🎙️</span>按住说话</button>
        <button class="mo-tool draw"><span>✏️</span>画一画</button>
      </div>
      <div class="mo-canvas" hidden><canvas width="900" height="560"></canvas>
        <div class="row"><button class="btn" data-c="clear">🧽 擦掉</button><button class="btn go" data-c="save">💾 放进书里</button></div></div>
      <div class="mo-items"></div>
      <label class="mo-note">👪 家长写几句（可选）<textarea rows="2" placeholder="比如：和 L 打了 UNO，笑得停不下来"></textarea></label>
      <div class="row mo-foot">
        <button class="btn go" data-a="ok">✅ 好了</button>
        <button class="btn" data-a="untick">取消勾选</button>
        ${opts.custom ? '<button class="btn" data-a="del">🗑️ 删除这个任务</button>' : ''}
      </div></div>`;
    document.body.appendChild(layer);
    const $ = <T extends HTMLElement>(q: string) => layer.querySelector<T>(q)!;
    const close = () => { stopSpeaking(); layer.remove(); resolve(); };
    $('.card-close').onclick = close;
    $<HTMLButtonElement>('[data-a=ok]').onclick = close;
    $<HTMLButtonElement>('[data-a=untick]').onclick = async () => { await opts.onUntick(); close(); };
    if (opts.custom) $<HTMLButtonElement>('[data-a=del]').onclick = async () => {
      const all = await getCustom();
      all[date] = (all[date] ?? []).filter((x) => x.id !== mo.id);
      await store.kvSet('customMoments', all);
      await opts.onUntick();
      close();
    };
    layer.querySelector('.mo-title')!.addEventListener('click', () => speak(mo.label.zh, 'zh', 3));

    // ---- items list (photos, recordings, drawings) ----
    const photoKey = `moment:${date}:${mo.id}`;
    const urls: string[] = [];
    const renderItems = async () => {
      urls.forEach((u) => URL.revokeObjectURL(u)); urls.length = 0;
      const n = (await getNotes())[keyOf(date, mo.id)];
      const photos = await store.photosFor(photoKey);
      const u = (b: Blob) => { const x = URL.createObjectURL(b); urls.push(x); return x; };
      $('.mo-items').innerHTML = [
        ...photos.map((p) => `<span class="del-tile"><img src="${u(p.blob)}" alt="照片">${trashBtn(`data-dp="${p.id}"`)}</span>`),
        ...(n?.drawings ?? []).map((d, i) => `<span class="del-tile"><img class="drawing" src="${u(d.blob)}" alt="画">${trashBtn(`data-dd="${i}"`)}</span>`),
        ...(n?.voices ?? []).map((v, i) => `<span class="del-tile voice-tile"><button class="mo-voice" data-v="${i}">▶️ 录音 ${i + 1}</button>${trashBtn(`data-dv="${i}"`, 'inline')}</span>`),
      ].join('');
      // Delete, always after a confirmation (photos, drawings, recordings).
      layer.querySelectorAll<HTMLButtonElement>('[data-dp]').forEach((b) => b.onclick = async () => {
        const id = Number(b.dataset.dp);
        if (!(await confirmDelete({ zh: '这张照片', de: 'Dieses Foto' }, b.previousElementSibling?.outerHTML))) return;
        await store.deletePhoto(id); announceDeleted('photo', { id, featureId: photoKey }); renderItems();
      });
      layer.querySelectorAll<HTMLButtonElement>('[data-dd]').forEach((b) => b.onclick = async () => {
        const i = Number(b.dataset.dd);
        if (!(await confirmDelete({ zh: '这张画', de: 'Dieses Bild' }, b.previousElementSibling?.outerHTML))) return;
        const at = n!.drawings[i].at;
        await saveNote(date, mo.id, (x) => { x.drawings = x.drawings.filter((d) => d.at !== at); });
        announceDeleted('drawing', { key: keyOf(date, mo.id), at }); renderItems();
      });
      layer.querySelectorAll<HTMLButtonElement>('[data-dv]').forEach((b) => b.onclick = async () => {
        const i = Number(b.dataset.dv);
        if (!(await confirmDelete({ zh: `录音 ${i + 1}`, de: `Aufnahme ${i + 1}` }))) return;
        const at = n!.voices[i].at;
        await saveNote(date, mo.id, (x) => { x.voices = x.voices.filter((v) => v.at !== at); });
        announceDeleted('voice', { key: keyOf(date, mo.id), at }); renderItems();
      });
      layer.querySelectorAll<HTMLButtonElement>('.mo-voice').forEach((b) => b.onclick = () => {
        const v = n!.voices[Number(b.dataset.v)];
        stopSpeaking();
        new Audio(u(v.blob)).play();
      });
      $<HTMLTextAreaElement>('textarea').value = n?.text ?? '';
    };
    renderItems();

    // ---- photo ----
    const file = $<HTMLInputElement>('input[type=file]');
    file.onchange = async () => { const f = file.files?.[0]; if (!f) return; await store.addPhoto(photoKey, f); renderItems(); };

    // ---- voice: hold to record ----
    const rec = $<HTMLButtonElement>('.rec');
    let mr: MediaRecorder | null = null; let chunks: Blob[] = []; let stream: MediaStream | null = null;
    const startRec = async (e: Event) => {
      e.preventDefault();
      if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') { rec.lastElementChild; rec.innerHTML = '<span>🎙️</span>这台设备不能录音'; return; }
      try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch { rec.innerHTML = '<span>🎙️</span>需要允许麦克风'; return; }
      stopSpeaking();
      chunks = [];
      mr = new MediaRecorder(stream);
      mr.ondataavailable = (ev) => ev.data.size && chunks.push(ev.data);
      mr.onstop = async () => {
        stream?.getTracks().forEach((t) => t.stop());
        if (!chunks.length) return;
        const blob = new Blob(chunks, { type: mr?.mimeType || 'audio/mp4' });
        await saveNote(date, mo.id, (n) => n.voices.push({ blob, at: Date.now() }));
        renderItems();
      };
      mr.start();
      rec.classList.add('recording'); rec.innerHTML = '<span>🔴</span>在录……松开就好';
    };
    const stopRec = () => { if (mr && mr.state === 'recording') mr.stop(); rec.classList.remove('recording'); rec.innerHTML = '<span>🎙️</span>按住说话'; };
    rec.addEventListener('pointerdown', startRec);
    ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => rec.addEventListener(ev, stopRec));

    // ---- drawing with a finger / Pencil ----
    const box = $<HTMLElement>('.mo-canvas');
    const cv = $<HTMLCanvasElement>('canvas');
    const ctx = cv.getContext('2d')!;
    const blank = () => { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, cv.width, cv.height); };
    blank();
    $<HTMLButtonElement>('.draw').onclick = () => { box.hidden = !box.hidden; };
    let drawing = false;
    const pos = (e: PointerEvent) => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * cv.width / r.width, (e.clientY - r.top) * cv.height / r.height]; };
    cv.style.touchAction = 'none';
    cv.onpointerdown = (e) => { drawing = true; cv.setPointerCapture(e.pointerId); const [x, y] = pos(e); ctx.beginPath(); ctx.moveTo(x, y); };
    cv.onpointermove = (e) => {
      if (!drawing) return;
      const [x, y] = pos(e);
      ctx.lineWidth = e.pointerType === 'pen' ? 3 + e.pressure * 8 : 9;
      ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#2a4b8d';
      ctx.lineTo(x, y); ctx.stroke();
    };
    cv.onpointerup = () => { drawing = false; };
    layer.querySelector<HTMLButtonElement>('[data-c=clear]')!.onclick = blank;
    layer.querySelector<HTMLButtonElement>('[data-c=save]')!.onclick = () => cv.toBlob(async (b) => {
      if (!b) return;
      await saveNote(date, mo.id, (n) => n.drawings.push({ blob: b, at: Date.now() }));
      blank(); box.hidden = true; renderItems();
    }, 'image/png');

    // ---- parent note ----
    const ta = $<HTMLTextAreaElement>('textarea');
    ta.onchange = () => saveNote(date, mo.id, (n) => { n.text = ta.value.trim() || undefined; });
  });
}

const PICK = ['⛄', '🏰', '🍦', '🧩', '⚽', '🎶', '🛝', '🐶', '🎂', '🎁', '🚂', '🌟'];
/** "＋ 自己加": the family adds its own small task for that day. */
export function addCustomMoment(date: string): Promise<boolean> {
  return new Promise((resolve) => {
    const layer = document.createElement('div');
    layer.className = 'pin-layer';
    let icon = PICK[0];
    layer.innerHTML = `<div class="mo-panel">
      <div class="mo-title"><b>自己加一个小任务</b><small>Eine eigene Aufgabe</small></div>
      <div class="mo-pick">${PICK.map((p, i) => `<button class="${i ? '' : 'on'}" data-p="${p}">${p}</button>`).join('')}</div>
      <input class="mo-input" placeholder="比如：和朋友堆雪人" maxlength="30">
      <div class="row mo-foot"><button class="btn go" data-a="add">＋ 加上</button><button class="btn" data-a="no">算了</button></div></div>`;
    document.body.appendChild(layer);
    layer.querySelectorAll<HTMLButtonElement>('[data-p]').forEach((b) => b.onclick = () => {
      icon = b.dataset.p!;
      layer.querySelectorAll('[data-p]').forEach((x) => x.classList.toggle('on', x === b));
    });
    const input = layer.querySelector<HTMLInputElement>('.mo-input')!;
    layer.querySelector<HTMLButtonElement>('[data-a=no]')!.onclick = () => { layer.remove(); resolve(false); };
    layer.querySelector<HTMLButtonElement>('[data-a=add]')!.onclick = async () => {
      const t = input.value.trim();
      if (!t) { input.focus(); return; }
      const all = await getCustom();
      (all[date] ??= []).push({ id: `c:${Date.now()}`, icon, label: { zh: t, de: t } });
      await store.kvSet('customMoments', all);
      layer.remove();
      resolve(true);
    };
    setTimeout(() => input.focus(), 50);
  });
}
