import { confirmDelete, announceDeleted, trashBtn } from './ui/confirmDelete';
import './style.css';
import { Application } from 'pixi.js';
import { MapView, type MapFeature } from './map/MapView';
import { project } from './map/projection';
import { StoryPlayer } from './story/StoryPlayer';
import { speak, stopSpeaking } from './story/speech';
import { LEGS } from './content/legs';
import { questionsFor } from './content/questions';
import { openQuiz } from './ui/quiz';
import { STATES } from './content/geo';
import type { StateInfo } from './content/types';
import * as store from './store';
import { openCharacters, openPlan, pagesFromClues } from './ui/extras';
import { TALES, talesFor } from './content/tales';
import { openTale } from './ui/talePlayer';
import { openCollection, announceTrophies } from './ui/collection';
import { paperMapLeg, paperMapSticker } from './ui/paperMap';
import { downstream, flowOf, seaOf } from './content/rivers';
import { FAR_RIVERS, RIVER_COUNTRIES, countryById, seaByName, type Country, type Sea } from './content/europe';
import { sayHello } from './story/speech';
import { TOURS } from './content/tours';
import { playTour, activeTour } from './ui/tourPlayer';
import { openParent, confirmDepart } from './ui/parent';
import { onLongPress } from './ui/extras';
import { playIntro, introSeen } from './ui/intro';
import { addLayerAction, mountLayers, showLayer } from './ui/layers';
import type { Animal } from './content/animals';
import { ANIMAL_SVG } from './ui/animalFigures';
import './ui/animals.css';
import { openGames } from './games/hub';
import { setupTopbar } from './ui/topbar';

type Lang = 'zh' | 'de';
const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));

let lang: Lang = 'zh';
let crests: Record<string, store.CrestRec> = {};
const KIND_LABEL: Record<string, [string, string]> = {
  state: ['联邦州', 'Bundesland'], river: ['河流', 'Fluss'], canal: ['运河', 'Kanal'], road: ['高速公路', 'Autobahn'], mountain: ['山脉', 'Gebirge'],
  peak: ['山峰', 'Berg'], city: ['城市', 'Stadt'], poi: ['地点', 'Ort'], confluence: ['两河相遇', 'Mündung'], animal: ['动物', 'Tier'],
  country: ['国家', 'Land'], capital: ['首都', 'Hauptstadt'], sea: ['大海', 'Meer'],
};
const KIND_ICON: Record<string, string> = { state: '🗺️', river: '🌊', canal: '🚢', road: '🛣️', mountain: '⛰️', peak: '🏔️', city: '🏙️', poi: '📍', confluence: '💧', animal: '🐾', country: '🌍', capital: '⭐', sea: '🌊' };

async function boot() {
  const app = new Application();
  await app.init({
    resizeTo: window, background: 0xbfe0ec, antialias: true,
    resolution: Math.min(window.devicePixelRatio || 1, 2), autoDensity: true,
  });
  $('map').appendChild(app.canvas);

  const map = new MapView(app);
  map.build();
  (window as unknown as { __map: MapView }).__map = map;

  await store.saveDaySnapshot();
  map.visited = new Set(Object.keys(await store.getVisits()));
  map.withPhotos = await store.allPhotoFeatureIds();
  crests = await store.getCrests();
  map.refreshPoints();
  map.setTales(new Set(TALES.flatMap((t) => t.places)));
  renderCrestCount();
  const allPages = async () => [...new Set([...((await store.kvGet<number[]>('pages')) ?? []), ...(await pagesFromClues())])];
  (renderPages(await allPages()), void announceTrophies(allPages));

  // ---- story player ----
  // One leg per travel day (chapters ①–⑤ + home). `legIdx` = the leg on the map now;
  // finishing a leg doesn't jump ahead: the next press of ▶ offers the next leg.
  let legIdx = Math.min(LEGS.length - 1, Math.max(0, (await store.kvGet<number>('legIdx')) ?? 0));
  let leg = LEGS[legIdx];
  let replaying = false;   // parent replay: progress stays as it is
  const CH = ['', '①', '②', '③', '④', '⑤'];
  const chName = (c: number) => (c <= 5 ? `第${CH[c]}章` : '尾声');
  const playLabel = () => {
    if (player.isPlaying) return '暂停';
    if (player.cueIndex >= leg.cues.length - 1 && finished) return legIdx + 1 < LEGS.length ? `下一段：${chName(LEGS[legIdx + 1].chapter)}` : '再听一遍';
    return player.cueIndex >= 0 ? '继续' : `播放${chName(leg.chapter)}`;
  };
  let finished = false;
  const setLabel = () => { $('btn-play').querySelector('.lbl')!.textContent = playLabel(); };
  const player = new StoryPlayer(map, leg, {
    onHold: () => openParentPage(),
    onCue: (i) => {
      showSubtitle(leg.cues[i].text);
      if (!replaying) {
        store.kvSet('broomCue', i, { noHistory: true });
        for (const id of leg.cues[i].highlight) if (id.startsWith('state:')) passState(id.slice(6));
      }
    },
    onState: (playing) => {
      $('btn-play').querySelector('.ico')!.textContent = playing ? '⏸' : '▶';
      setLabel();
    },
    onFinish: async () => {
      finished = true;
      if (replaying) { replaying = false; showFinale(leg.finale, leg.chapter); setLabel(); return; }
      await store.kvSet('broomCue', leg.cues.length);
      if (!leg.noPage) {
        const pages = (await store.kvGet<number[]>('pages')) ?? [];
        if (!pages.includes(leg.chapter)) pages.push(leg.chapter);
        await store.kvSet('pages', pages);
      }
      (renderPages(await allPages()), void announceTrophies(allPages));
      showFinale(leg.finale, leg.chapter);
      setLabel();
    },
  });
  const switchLeg = async (k: number) => {
    legIdx = Math.max(0, Math.min(LEGS.length - 1, k));
    leg = LEGS[legIdx];
    finished = false;
    await store.kvSet('legIdx', legIdx);
    await store.kvSet('broomCue', -1, { noHistory: true });
    player.setLeg(leg);
    setLabel();
  };

  $('btn-play').onclick = async () => {
    if (player.isPlaying) return player.pause();
    if (finished && !replaying && legIdx + 1 < LEGS.length) await switchLeg(legIdx + 1);
    if (player.cueIndex < 0 && !replaying) {
      const [fz, tz] = leg.title.zh.split('：')[1].split('→').map((x) => x.trim());
      if (!(await confirmDepart(fz, tz, leg.title.de.split('→')[1].trim()))) return;
      await paperMapLeg(leg.id, fz, tz);
    }
    finished = false;
    player.play();
  };
  // Parent page: long press on the play button or on the broom.
  const openParentPage = () => openParent({
    cue: () => player.cueIndex,
    legIdx: () => legIdx,
    setLeg: async (k) => { replaying = false; await switchLeg(k); },
    placeAt: (i) => { replaying = false; finished = i >= leg.cues.length; player.placeAt(i); if (i >= 0 && i < leg.cues.length) showSubtitle(leg.cues[i].text); setLabel(); },
    replay: async (chapter) => {
      const k = LEGS.findIndex((l) => l.chapter === chapter);
      if (k >= 0 && k !== legIdx) await switchLeg(k);
      replaying = true; player.reset(); player.play();
    },
    quiz: (chapter) => openQuiz(chapter, lang, async () => (renderPages(await allPages()), void announceTrophies(allPages))),
    refresh: async () => {
      map.visited = new Set(Object.keys(await store.getVisits()));
      crests = await store.getCrests();
      map.refreshPoints();
      renderCrestCount();
      (renderPages(await allPages()), void announceTrophies(allPages));
      const k = (await store.kvGet<number>('legIdx')) ?? 0;
      if (k !== legIdx) { legIdx = k; leg = LEGS[k]; player.setLeg(leg); }
      const c = (await store.kvGet<number>('broomCue')) ?? -1;
      finished = c >= leg.cues.length;
      player.placeAt(c);
      setLabel();
    },
  });
  onLongPress($('btn-play'), openParentPage);
  { const c = await store.kvGet<number>('broomCue'); if (c != null && c >= 0) { finished = c >= leg.cues.length; player.placeAt(c); setLabel(); } }
  window.addEventListener('besi:pages', async () => (renderPages(await allPages()), void announceTrophies(allPages)));
  $('btn-intro').onclick = () => playIntro();
  $('btn-tour').onclick = () => { if (player.isPlaying) player.pause(); closeCard(); map.stopLeaf(); playTour(map, TOURS[0]); };
  // The past is a layer on this same map (also opened by the layer panel through this event).
  // detail.actor starts at that person's first moment, detail.back runs after closing (character cards).
  const openPast = (film: 'history' | 'arts') => async (e: Event) => {
    if (player.isPlaying) player.pause();
    activeTour()?.stop(); closeCard(); map.stopLeaf(); map.select(null);
    const d = (e as CustomEvent<{ actor?: string; back?: () => void } | null>).detail ?? {};
    const { openHistoryFilm, FILMS } = await import('./ui/historyFilm');
    openHistoryFilm(map, lang, () => closeCard(), FILMS[film], { actor: d.actor, onClose: d.back });
  };
  window.addEventListener('besi:history', openPast('history'));
  window.addEventListener('besi:arts', openPast('arts'));
  addLayerAction({ icon: '⏳', zh: '德国历史', de: 'Geschichte', run: () => window.dispatchEvent(new Event('besi:history')) });
  addLayerAction({ icon: '🎨', zh: '艺术史', de: 'Künste', run: () => window.dispatchEvent(new Event('besi:arts')) });
  // Animals: a layer of the map, and a film that flies from animal to animal.
  window.addEventListener('besi:animals', async () => {
    if (player.isPlaying) player.pause();
    activeTour()?.stop(); closeCard(); map.stopLeaf(); map.select(null);
    const [{ openHistoryFilm }, { ANIMAL_FILM }] = await Promise.all([import('./ui/historyFilm'), import('./content/animalFilm')]);
    showLayer('animal');
    openHistoryFilm(map, lang, () => closeCard(), ANIMAL_FILM);
  });
  addLayerAction({ icon: '🎬', zh: '动物短片', de: 'Tierfilm', run: () => window.dispatchEvent(new Event('besi:animals')) });
  $('btn-history').onclick = () => window.dispatchEvent(new Event('besi:history'));
  // Top bar: the title is a home button with a small menu; the five pages answer when tapped.
  setupTopbar({
    map, lang: () => lang, pages: allPages, broomAt: () => player.broomAt, playIntro: () => void playIntro(),
    closeAll: () => {
      if (player.isPlaying) player.pause();
      activeTour()?.stop(); map.stopLeaf(); stopSpeaking();
      document.querySelector<HTMLButtonElement>('[data-h=close]')?.click();
      document.querySelectorAll<HTMLButtonElement>('.card-close').forEach((b) => { if (b.offsetParent) b.click(); });
      $('modal').hidden = true; closeCard();
    },
    showEnding: (n) => { const g = LEGS.find((l) => l.chapter === n && !l.noPage); if (g) showFinale(g.finale, n); },
  });
  if (!(await introSeen())) playIntro();
  $('sub-prev').onclick = () => player.jump(player.cueIndex - 1);
  $('sub-next').onclick = () => player.jump(player.cueIndex + 1);
  $('btn-lang').onclick = () => {
    lang = lang === 'zh' ? 'de' : 'zh';
    player.lang = lang; map.lang = lang;
    $('btn-lang').textContent = lang === 'zh' ? '中文' : 'Deutsch';
    if (player.cueIndex >= 0) showSubtitle(leg.cues[player.cueIndex].text);
    if (player.isPlaying) player.jump(player.cueIndex);
  };
  $('btn-home').onclick = () => { map.fit(); map.select(null); closeCard(); };
  /** Opening a book or page pauses the chapter, so two readings never overlap. Returns false. */
  const pauseStory = () => { if (player.isPlaying) player.pause(); return false; };
  $('btn-crests').onclick = () => pauseStory() || openCrestBook();
  $('btn-collection').onclick = () => pauseStory() || openCollection({ pages: allPages, openCrests: openCrestBook, lang: () => lang });
  // Games cover the whole screen, so the map underneath can rest.
  $('btn-games').onclick = () => { if (player.isPlaying) player.pause(); activeTour()?.stop(); map.stopLeaf(); closeCard();
    void openGames({ lang: () => lang, onOpen: () => app.ticker.stop(), onClose: () => app.ticker.start() }); };
  void mountLayers(map, () => lang);
  $('btn-people').onclick = () => pauseStory() || openCharacters();
  $('btn-plan').onclick = () => pauseStory() || openPlan(async () => (renderPages(await allPages()), void announceTrophies(allPages)), (id) => {
    const f = map.features.get(id);
    if (!f) return;
    const [x, y] = map.anchorOf(f);
    map.flyTo(x, y, 2.6);
    map.select(f.id);
    openCard(f);
  });

  // ---- feature card ----
  map.onSelect = (f) => {
    if (f) activeTour()?.pause();   // tapping something pauses the tour
    endTrail();
    if (!f) { map.select(null); closeCard(); return; }
    map.select(f.id);
    openCard(f);
  };

  async function passState(id: string) {
    if (crests[id]?.passedAt) return;
    crests = await store.updateCrest(id, { passedAt: Date.now() });
    const s = STATES.find((x) => x.id === id)!;
    toast(`🛡️ 经过${s.name.zh}！州徽出现了，答对小问题就能点亮。`);
    renderCrestCount();
  }

  /** The river that led to the sea on the card stays lit until something else is opened. */
  let trail: string | null = null;
  const endTrail = () => { if (trail) { map.lit.delete(trail); trail = null; map.refreshPoints(); } };

  async function openCard(f: MapFeature) {
    if (f.kind !== 'sea') endTrail();
    const card = $('card');
    card.hidden = false;
    const [kzh, kde] = f.kind === 'sea' && (f.data as Sea).lake ? ['湖', 'See'] : f.kind === 'country' && (f.data as Country).level === 1 && f.id !== 'country:de' ? ['邻国', 'Nachbarland'] : KIND_LABEL[f.kind];
    const isState = f.kind === 'state';
    const st = isState ? (f.data as StateInfo) : null;
    const visited = map.visited.has(f.id);
    card.innerHTML = `
      <button class="card-close" aria-label="关闭">✕</button>
      <div class="card-head">
        <div class="card-icon">${isState ? crestSvg(st!, 'lit', 48) : esc(f.icon ?? KIND_ICON[f.kind])}</div>
        <div>
          <div class="card-kind">${kzh} · ${kde}</div>
          <div class="card-name" data-say="zh">${esc(f.name.zh)}</div>
          <div class="card-name-de" data-say="de">${esc(f.name.de)}</div>
        </div>
      </div>
      ${talesFor(f.id).map((t) => `<button class="tale-btn" data-tale="${t.id}"><span class="tb-ico">📖</span><span><b>听完整故事</b><br>${esc(t.title.zh)} · ${esc(t.title.de)}</span></button>`).join('')}
      ${f.kind === 'animal' ? animalBlock(f.data as Animal) : ''}
      ${f.kind === 'river' ? riverFlowBlock(f.id.slice(6)) : ''}
      ${f.kind === 'country' ? countryBlock(f.data as Country) : ''}
      ${f.facts ? `<div class="card-facts"><div data-say="zh">${esc(f.facts.zh)}</div><div class="de" data-say="de">${esc(f.facts.de)}</div></div>` : ''}
      ${f.kind === 'sea' ? seaBlock(f.data as Sea) : ''}
      <div class="row">
        <button class="btn" data-act="read">🔊 ${lang === 'zh' ? '朗读' : 'Vorlesen'}</button>
        ${f.kind === 'animal' ? `<button class="btn ${visited ? 'done' : 'go'}" data-act="visit">${visited ? '✅ 看见过啦 · Gesehen' : '👀 我看见它了！'}</button><button class="btn" data-act="film">🎬 动物短片</button>` : ''}
        ${f.kind === 'poi' || f.kind === 'city' || f.kind === 'peak' || f.kind === 'capital'
          ? `<button class="btn ${visited ? 'done' : 'go'}" data-act="visit">${visited ? '✅ 来过啦 · Waren hier' : '📍 我们到了！打卡'}</button>` : ''}
      </div>
      ${isState ? crestBlock(st!) : ''}
      <h4>📷 照片 · Fotos</h4>
      <div class="photos" id="photos"></div>
      <h4>❓ 我的问题 · Meine Fragen</h4>
      <ol class="qlist" id="qlist"></ol>
      <div class="qadd"><input id="qinput" placeholder="${lang === 'zh' ? '写下一个问题…' : 'Eine Frage aufschreiben…'}" /><button class="btn" data-act="addq">＋</button></div>
    `;
    card.querySelector<HTMLButtonElement>('.card-close')!.onclick = () => { endTrail(); map.select(null); closeCard(); };
    card.querySelectorAll<HTMLButtonElement>('[data-tale]').forEach((b) => {
      b.onclick = () => { stopSpeaking(); openTale(TALES.find((t) => t.id === b.dataset.tale)!, lang); };
    });
    // Flags, capitals, rivers and seas on a card lead to that place on the map.
    card.querySelectorAll<HTMLButtonElement>('[data-go]').forEach((b) => b.onclick = () => {
      const to = map.features.get(b.dataset.go!);
      if (!to) return;
      showLayer('europe');
      if (to.kind === 'river') map.flyToSee(map.courseOf(to.id.slice(6)));
      else if (to.kind === 'sea') map.flyToSee(f.kind === 'river' ? [...map.courseOf(f.id.slice(6)), to.at!] : [to.at!, project([10.4, 51])]);
      else { const [x, y] = map.anchorOf(to); map.flyBeside(x, y, to.kind === 'capital' ? 1.6 : 0.8); }
      if (f.kind === 'river' && to.kind === 'sea') { map.highlight(f.id, false); trail = f.id; }
      map.select(to.id);
      void openCard(to);
    });
    const helloBtn = card.querySelector<HTMLButtonElement>('[data-act=hello]');
    if (helloBtn) helloBtn.onclick = () => { const h = (f.data as Country).hello!; void sayHello(h.word, h.tag); };
    const leafBtn = card.querySelector<HTMLButtonElement>('[data-act=leaf]');
    if (leafBtn) leafBtn.onclick = () => {
      const id = f.id.slice(6);
      closeCard(); map.select(null);
      const names = (r: string) => map.features.get('river:' + r)?.name.zh ?? r;
      speak(`小叶子船放进${names(id)}啦，看它漂到哪里！`, 'zh', 3);
      if (RIVER_COUNTRIES[downstream(id).at(-1)!]?.length) showLayer('europe');
      map.leafBoat(id, (r) => { if (r !== id) { toast(`🍃 漂进了${names(r)}！`); speak(`漂进了${names(r)}！`, 'zh', 2); } }, () => {
        const sea = seaOf(id);
        const msg = sea ? `🌊 小叶子船漂进了${sea.zh}！` : '🍃 小叶子船漂到了河的尽头！';
        toast(msg); speak(msg.slice(2), 'zh', 3);
        const s = seaByName(sea);
        if (s) { map.highlight('sea:' + s.id); setTimeout(() => map.lit.delete('sea:' + s.id), 4000); }
      }, (c) => { toast(`${c.flag} 漂到${c.name.zh}啦！`); void speak(`漂到${c.name.zh}啦！`, 'zh', 2); });
    };
    // Read the whole card aloud (names, facts, crest story, river path, status…).
    card.querySelector<HTMLButtonElement>('[data-act=read]')!.onclick = () => {
      const parts = [...card.querySelectorAll<HTMLElement>(lang === 'zh' ? '[data-say=zh]' : '[data-say=de]')].map((e) => e.textContent!.trim()).filter(Boolean);
      // One piece at a time, so each can use its pre-generated natural voice clip.
      (async () => { for (const t of parts) if (!(await speak(t, lang, Math.max(2, t.length / (lang === 'zh' ? 4.2 : 14))))) return; })();
    };
    // Tap any piece of text: it is read on its own (哪里不懂点哪里).
    card.onclick = (e) => {
      const el = (e.target as HTMLElement).closest<HTMLElement>('[data-say]');
      if (!el || (e.target as HTMLElement).closest('button, input')) return;
      const t = el.textContent!.trim();
      if (!t) return;
      const l = el.dataset.say === 'de' ? 'de' : 'zh';
      speak(t, l, Math.max(2, t.length / (l === 'zh' ? 4.2 : 14)));
      el.classList.add('saying'); setTimeout(() => el.classList.remove('saying'), 1500);
    };
    const filmBtn = card.querySelector<HTMLButtonElement>('[data-act=film]');
    if (filmBtn) filmBtn.onclick = () => window.dispatchEvent(new Event('besi:animals'));
    const visitBtn = card.querySelector<HTMLButtonElement>('[data-act=visit]');
    if (visitBtn) visitBtn.onclick = async () => {
      const on = !map.visited.has(f.id);
      await store.setVisit(f.id, on);
      if (on) { map.visited.add(f.id); map.highlight(f.id); toast(f.kind === 'animal' ? `👀 找到${f.name.zh}啦！` : `✨ 打卡成功：${f.name.zh}`); } else map.visited.delete(f.id);
      map.refreshPoints();
      openCard(f);
    };
    card.querySelector<HTMLButtonElement>('[data-act=addq]')!.onclick = async () => {
      const input = $('qinput') as HTMLInputElement;
      const text = input.value.trim();
      if (!text) return;
      await store.addQuestion({ featureId: f.id, text, time: Date.now() });
      input.value = '';
      renderQuestions(f.id);
    };
    if (isState) wireCrestQuiz(st!, () => openCard(f));
    renderPhotos(f.id);
    renderQuestions(f.id);
  }

  async function renderPhotos(fid: string) {
    const box = $('photos');
    const photos = await store.photosFor(fid);
    box.innerHTML = '';
    for (const p of photos) {
      const tile = document.createElement('div');
      tile.className = 'del-tile';
      const url = URL.createObjectURL(p.blob);
      tile.innerHTML = `<img src="${url}" alt="照片">${trashBtn('data-del')}`;
      tile.querySelector<HTMLButtonElement>('[data-del]')!.onclick = async (e) => {
        e.stopPropagation();
        if (!(await confirmDelete({ zh: '这张照片', de: 'Dieses Foto' }, `<img src="${url}" alt="">`))) return;
        await store.deletePhoto(p.id!);
        announceDeleted('photo', { id: p.id, featureId: fid });
        if ((await store.photosFor(fid)).length === 0) { map.withPhotos.delete(fid); map.refreshPoints(); }
        renderPhotos(fid);
      };
      box.appendChild(tile);
    }
    const add = document.createElement('label');
    add.className = 'photo-add';
    add.innerHTML = `＋<input type="file" accept="image/*" multiple />`;
    add.querySelector('input')!.onchange = async (e) => {
      const files = (e.target as HTMLInputElement).files;
      if (!files) return;
      for (const file of Array.from(files)) await store.addPhoto(fid, file);
      map.withPhotos.add(fid);
      map.refreshPoints();
      renderPhotos(fid);
    };
    box.appendChild(add);
  }

  async function renderQuestions(fid: string) {
    const qs = (await store.getQuestions()).filter((q) => q.featureId === fid);
    $('qlist').innerHTML = qs.length ? qs.map((q, i) => `<li class="q-row"><span>${esc(q.text)}</span>${trashBtn(`data-q="${i}"`, 'inline')}</li>`).join('') : `<li style="opacity:.5;list-style:none;margin-left:-20px">还没有问题。看到什么好奇的，就写下来！</li>`;
    document.querySelectorAll<HTMLButtonElement>('#qlist [data-q]').forEach((b) => b.onclick = async () => {
      const q = qs[Number(b.dataset.q)];
      if (!(await confirmDelete({ zh: '这个问题', de: 'Diese Frage' }))) return;
      const all = await store.getQuestions();
      await store.kvSet('myQuestions', all.filter((x) => !(x.time === q.time && x.featureId === q.featureId && x.text === q.text)));
      announceDeleted('question', { featureId: q.featureId, time: q.time });
      renderQuestions(fid);
    });
  }

  function crestBlock(s: StateInfo) {
    const rec = crests[s.id] ?? {};
    const state = rec.litAt ? 'lit' : rec.passedAt ? 'passed' : 'off';
    const status = rec.litAt ? '✨ 已点亮' : rec.passedAt ? '经过了，答对小问题就能点亮' : '还没经过这个州';
    return `
      <div class="crest-box">
        <div class="crest-wrap">${crestSvg(s, 'lit', 74)}${rec.litAt ? '<i class="crest-ok">✨</i>' : '<i class="crest-lock" title="还没点亮">🔒</i>'}</div>
        <div><b><span data-say="zh">州徽</span> · <span data-say="de">Wappen</span></b><p data-say="zh">${esc(s.crest.story.zh)}</p><p style="opacity:.65;font-size:13px" data-say="de">${esc(s.crest.story.de)}</p></div>
      </div>
      <div class="quiz" id="crest-quiz" data-state="${s.id}">
        <div class="quiz-msg" data-say="zh">${status}</div>
        ${rec.litAt ? '' : `<div class="quiz-q">哪一个是${esc(s.name.zh)}的州徽？<br><small style="opacity:.6">Welches ist das Wappen von ${esc(s.name.de)}?</small></div><div class="quiz-opts"></div>`}
      </div>`;
  }

  function wireCrestQuiz(s: StateInfo, refresh: () => void) {
    const box = document.querySelector('#crest-quiz .quiz-opts');
    if (!box) return;
    const others = STATES.filter((x) => x.id !== s.id).sort(() => Math.random() - 0.5).slice(0, 2);
    const opts = [s, ...others].sort(() => Math.random() - 0.5);
    for (const o of opts) {
      const b = document.createElement('button');
      b.innerHTML = crestSvg(o, 'lit', 58);
      b.onclick = async () => {
        const msg = document.querySelector('#crest-quiz .quiz-msg')!;
        if (o.id === s.id) {
          b.classList.add('right');
          crests = await store.updateCrest(s.id, { passedAt: crests[s.id]?.passedAt ?? Date.now(), litAt: Date.now() });
          renderCrestCount();
          map.highlight('state:' + s.id);
          toast(`✨ ${s.name.zh}的州徽点亮了！`);
          setTimeout(() => void paperMapSticker(s.name.zh, s.name.de).then(() => announceTrophies(allPages)), 2800);
          setTimeout(refresh, 900);
        } else {
          b.classList.add('wrong');
          // Learning first: no penalty, just a gentle hint.
          msg.innerHTML = `这个是<b>${esc(o.name.zh)}</b>的州徽哦。${esc(o.crest.story.zh)} 再试试！`;
        }
      };
      box.appendChild(b);
    }
  }

  function openCrestBook() {
    const m = $('modal');
    m.hidden = false;
    const lit = STATES.filter((s) => crests[s.id]?.litAt).length;
    m.innerHTML = `<div class="sheet">
      <button class="card-close" aria-label="关闭">✕</button>
      <h2>🛡️ 州徽册 · Wappenbuch</h2>
      <div class="sub">已点亮 ${lit} / 16。经过一个州，州徽就会出现；答对小问题，它就会亮起来。点一个州徽，地图会飞到那个州。</div>
      <div class="crest-grid">${STATES.map((s) => {
        const r = crests[s.id] ?? {};
        const state = r.litAt ? 'lit' : r.passedAt ? 'passed' : 'off';
        return `<button class="crest-cell" data-id="${s.id}"><div class="crest-wrap">${crestSvg(s, state, 74)}${state === 'lit' ? '' : '<i class="crest-lock">🔒</i>'}</div><b>${esc(s.name.zh)}</b><small>${esc(s.name.de)}</small>
          <span class="st ${state === 'lit' ? 'lit' : ''}">${state === 'lit' ? '已点亮' : state === 'passed' ? '经过了' : '未经过'}</span></button>`;
      }).join('')}</div></div>`;
    m.querySelector<HTMLButtonElement>('.card-close')!.onclick = () => { m.hidden = true; };
    m.onclick = (e) => { if (e.target === m) m.hidden = true; };
    m.querySelectorAll<HTMLButtonElement>('.crest-cell').forEach((b) => {
      b.onclick = () => {
        m.hidden = true;
        const f = map.features.get('state:' + b.dataset.id)!;
        const [x, y] = map.anchorOf(f);
        map.flyTo(x, y, 2.2);
        map.select(f.id);
        openCard(f);
      };
    });
  }

  function renderCrestCount() {
    $('crest-count').textContent = `${STATES.filter((s) => crests[s.id]?.litAt).length}/16`;
  }
}

function closeCard() { $('card').hidden = true; stopSpeaking(); }

function showSubtitle(t: { zh: string; de: string }) {
  $('subtitle').hidden = false;
  $('sub-main').textContent = t[lang];
  $('sub-alt').textContent = t[lang === 'zh' ? 'de' : 'zh'];
}

function showFinale(t: { zh: string; de: string }, chapter?: number) {
  const m = $('modal');
  m.hidden = false;
  m.innerHTML = `<div class="sheet finale"><div class="big">📖✨</div>
    <p><b>${esc(t.zh)}</b></p><p style="opacity:.7">${esc(t.de)}</p>
    ${chapter && questionsFor(chapter).length ? `<button class="btn" id="finale-quiz">🎯 去闯关：守书人的问题</button>` : ''}
    <button class="btn go" id="finale-ok">好的！</button></div>`;
  const qb = document.getElementById('finale-quiz');
  if (qb && chapter) qb.onclick = () => { m.hidden = true; openQuiz(chapter, lang, () => window.dispatchEvent(new Event('besi:pages'))); };
  speak(t[lang], lang, 4);
  $('finale-ok').onclick = () => { m.hidden = true; };
}

function renderPages(got: number[]) {
  const names = ['发明', '力量', '童话', '好奇', '诗乐'];
  $('pages').innerHTML = names.map((n, i) => `<div class="page ${got.includes(i + 1) ? 'got' : ''}" title="${n}之页">${got.includes(i + 1) ? '📜' : i + 1}</div>`).join('');
}

/** An animal's card: big picture, where it lives, its story, and what it does now in winter. */
function animalBlock(a: Animal) {
  const row = (icon: string, t: { zh: string; de: string }) => `<div class="an-row"><span>${icon}</span><div><div data-say="zh">${esc(t.zh)}</div><div class="de" data-say="de">${esc(t.de)}</div></div></div>`;
  return `<div class="an-pic">${ANIMAL_SVG[a.id]}</div>${row(a.tale ? '✨' : '🏠', a.home)}${row('📖', a.story)}${a.winter ? row('❄️', a.winter) : ''}`;
}

let toastTimer = 0;
const flagBtn = (c: Country) => `<button class="flag-btn" data-go="country:${c.id}"><span>${c.flag}</span>${esc(c.name.zh)}</button>`;
const goBtn = (id: string, icon: string, t: { zh: string; de: string }) => `<button class="btn go-btn" data-go="${id}">${icon} ${esc(t.zh)} · ${esc(t.de)}</button>`;
/** A country's card: capital, greeting, what ties it to Germany, one fun fact, highest mountain, rivers. */
function countryBlock(c: Country) {
  const row = (icon: string, t: { zh: string; de: string }) => `<div class="an-row"><span>${icon}</span><div><div data-say="zh">${esc(t.zh)}</div><div class="de" data-say="de">${esc(t.de)}</div></div></div>`;
  const map = (window as unknown as { __map: MapView }).__map;
  const rivers = Object.entries(RIVER_COUNTRIES).filter(([, l]) => l.includes(c.id)).map(([id]) => map.features.get('river:' + id)!).filter(Boolean);
  return `<div class="row">${goBtn(c.id === 'de' ? 'city:berlin' : 'capital:' + c.id, '⭐ 首都', c.capital.name)}
    ${c.hello ? `<button class="btn go-btn" data-act="hello">👋 ${esc(c.hello.word)}<small>${esc(c.hello.lang.zh)}的“你好” · ${esc(c.hello.lang.de)}</small></button>` : ''}</div>
    ${c.link ? row('🔗', c.link) : ''}${row('💡', c.fun)}
    ${c.top ? row('🏔️', { zh: `最高的山：${c.top.name.zh}，${c.top.m} 米`, de: `Höchster Berg: ${c.top.name.de}, ${c.top.m} m` }) : ''}
    ${rivers.length ? `<div class="row">${rivers.map((r) => `<button class="flag-btn" data-go="${r.id}"><span>🌊</span>${esc(r.name.zh)}</button>`).join('')}</div>` : ''}`;
}
/** Which rivers end in this sea. */
function seaBlock(s: Sea) {
  const map = (window as unknown as { __map: MapView }).__map;
  const ids = ['rhein', 'donau', 'elbe', 'weser', 'oder', 'ems', ...FAR_RIVERS.map((r) => r.id)].filter((id) => seaByName(flowOf(id)?.sea)?.id === s.id);
  return ids.length ? `<div class="flow-line" data-say="zh">流进这里的河 · Flüsse</div><div class="row">${ids.map((id) => `<button class="flag-btn" data-go="river:${id}"><span>🌊</span>${esc(map.features.get('river:' + id)?.name.zh ?? id)}</button>`).join('')}</div>` : '';
}

function riverFlowBlock(id: string) {
  const chain = downstream(id);
  const sea = seaOf(id);
  const name = (r: string) => (window as unknown as { __map: MapView }).__map.features.get('river:' + r)?.name.zh ?? r;
  const story = flowOf(id)?.story;
  const lands = (RIVER_COUNTRIES[id] ?? []).map((c) => countryById(c)!);
  const s = seaByName(sea);
  return `<div class="flow-line" data-say="zh">💧 ${chain.map(name).join(' → ')}${sea ? ` → 🌊 ${sea.zh}` : ''}</div>
    ${s ? `<button class="btn leaf-btn sea-btn" data-go="sea:${s.id}">🌊 看看${s.name.zh}在哪里 · Wo ist ${id === 'elbe' || !/Meer|Atlantik|Ärmelkanal/.test(s.name.de) ? 'die' : /Meer/.test(s.name.de) ? 'das' : 'der'} ${s.name.de.replace(/^Schwarzes/, 'Schwarze')}?</button>` : ''}
    ${lands.length > 1 ? `<div class="flag-row">${lands.map(flagBtn).join('')}</div>` : ''}
    ${story ? `<div class="card-facts"><div data-say="zh">${story.zh}</div><div class="de" data-say="de">${story.de}</div></div>` : ''}
    <button class="btn leaf-btn" data-act="leaf">🍃 放一只小叶子船，看它漂到哪里</button>`;
}

function toast(text: string) {
  const t = $('toast');
  t.textContent = text;
  t.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => { t.hidden = true; }, 2600);
}

/** Placeholder crest: a shield in the state's colours with its main charge. Real crest art comes later. */
function crestSvg(s: StateInfo, state: 'lit' | 'passed' | 'off', size: number) {
  const [a, b] = s.crest.colors;
  const h = Math.round(size * 1.18);
  return `<div class="crest ${state === 'lit' ? '' : state}" style="width:${size}px;height:${h}px;font-size:${Math.round(size * 0.3)}px">
    <svg viewBox="0 0 100 118" width="${size}" height="${h}"><path d="M6 6h88v52c0 30-22 48-44 56C28 106 6 88 6 58z" fill="${a}" stroke="${b}" stroke-width="6"/></svg>
    <span>${s.crest.symbol}</span></div>`;
}

boot();

// Keep the bottom toolbar on one row and the subtitle above it (any screen, any extra buttons).
function fitControls() {
  const bar = document.getElementById('controls');
  if (!bar) return;
  const fit = () => {
    bar.classList.remove('compact');
    if (bar.scrollWidth > bar.clientWidth + 1) bar.classList.add('compact');
    document.documentElement.style.setProperty('--ctrl-h', `${bar.offsetHeight}px`);
  };
  new ResizeObserver(fit).observe(bar);
  new MutationObserver(fit).observe(bar, { childList: true, subtree: true, characterData: true });
  window.addEventListener('resize', fit);
  fit();
}
fitControls();

