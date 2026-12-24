// The travel book as a web presentation: 16:9 slides that mix the diary, photos, drawings,
// questions and recordings. One HTML file, no network needed; also prints to PDF.
import { z } from 'zod';
import { berlinDay } from './db.js';

export interface Page { date: string; title_zh: string; title_de: string; body_zh: string; body_de: string }
export interface Media { id: string; kind: string; feature_id: string | null; qa_id: string | null; taken_at: number; file_path: string; width: number | null; height: number | null }
export interface Qa { id: string; intent: string; question: string; answer_zh: string; answer_de: string | null; created_at: number }

const Stop = z.object({ x: z.number(), y: z.number(), name: z.string().max(60) });
const Color = z.string().regex(/^#[0-9a-f]{6}$/i);
/** Names and map from the iPad: the server itself has no story or map content. */
export const Extras = z.object({
  outline: z.string().max(400_000).regex(/^[MLZ\d\s.-]*$/).default(''),
  names: z.record(z.string().max(120), z.string().max(120)).default({}),
  /** What the kids collected; only what they have is praised, nothing is counted as wrong. */
  collection: z.object({
    pages: z.array(z.object({ icon: z.string().max(8), zh: z.string().max(60), de: z.string().max(60), got: z.boolean() })).max(5),
    crests: z.array(z.object({ zh: z.string().max(60), colors: z.tuple([Color, Color]), symbol: z.string().max(40), lit: z.boolean() })).max(16),
    trophies: z.array(z.object({ icon: z.string().max(24), zh: z.string().max(60), de: z.string().max(60) })).max(30),
  }).optional(),
  /** The voices the app uses on this device. */
  voices: z.object({ zh: z.string().max(200), de: z.string().max(200) }).partial().default({}),
  days: z.record(z.string(), z.object({ title_zh: z.string().max(200), title_de: z.string().max(200), from: Stop.optional(), to: Stop.optional() })).default({}),
});
export type Extras = z.infer<typeof Extras>;

export const esc = (s: unknown) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));
/** Something added to a friends task belongs to that day, even when added later. */
export const dayOf = (m: Media) => /^moment:(\d{4}-\d\d-\d\d):/.exec(m.feature_id ?? '')?.[1] ?? berlinDay(m.taken_at);

const COLORS = ['#d9534f', '#2f7fb8', '#3a8f5c', '#c77f12', '#7c5cab', '#c2577f'];
const md = (d: string) => `${Number(d.slice(5, 7))}/${Number(d.slice(8))}`;
const chunk = <T>(a: T[], n: number) => Array.from({ length: Math.ceil(a.length / n) }, (_, i) => a.slice(i * n, i * n + n));
const ratio = (m: Media) => m.width && m.height ? Math.min(2.4, Math.max(0.45, m.width / m.height)) : 4 / 3;

export function deck(pages: Page[], media: Media[], qa: Qa[], x: Extras): string {
  const shown = pages.map((p) => p.date).concat(media.map(dayOf), qa.map((q) => berlinDay(q.created_at)));
  const days = [...new Set(shown)].sort();
  const pics = media.filter((m) => m.kind !== 'audio');
  const slides: string[] = [];
  // `say`: what 🔊 reads on this slide, [Chinese, German].
  const slide = (cls: string, html: string, say: [string, string], color = COLORS[0]) => slides.push(`<section class="s ${cls}" style="--c:${color}" data-zh="${esc(say[0])}" data-de="${esc(say[1])}">${html}</section>`);
  const nameOf = (m: Media) => x.names[m.feature_id ?? ''] ?? '';
  // Pictures keep their shape: nobody's head is cut off.
  const frame = (m: Media, w: number, h: number, k: number, caption = true) => {
    const r = ratio(m), pw = Math.round(Math.min(w, h * r));
    const name = caption ? x.names[m.feature_id ?? ''] ?? '' : '';
    return `<figure class="${m.kind}" style="width:${pw}px;transform:rotate(${[-1.6, 1.3, -0.8, 1.8][k % 4]}deg)"><img src="${esc(m.file_path)}" alt="" style="height:${Math.round(pw / r)}px">${name ? `<figcaption>${esc(name)}</figcaption>` : ''}</figure>`;
  };
  const map = (stops: { x: number; y: number; name: string }[][], big = false) => {
    if (!x.outline) return '';
    const pts = new Map(stops.flat().map((s) => [s.name, s]));
    return `<svg class="map" viewBox="0 0 2400 3000"><path d="${x.outline}"/>${stops.filter((s) => s.length === 2).map(([a, b]) => `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}"/>`).join('')}
      ${[...pts.values()].map((p) => `<circle cx="${p.x}" cy="${p.y}" r="${big ? 38 : 52}"/><text x="${p.x}" y="${p.y - 75}" font-size="${big ? 105 : 150}">${esc(p.name)}</text>`).join('')}</svg>`;
  };
  const stopsOf = (d: string) => { const e = x.days[d]; return !e?.from ? [] : e.to && e.to.name !== e.from.name ? [e.from, e.to] : [e.from]; };
  const voice = (m: Media, label: string) => `<button class="voice" data-src="${esc(m.file_path)}">▶ ${label}</button>`;

  slide('cover', `<div class="txt"><div class="kick">🧹 小扫陪我们找回歌德的魔法书</div><h1>德国精神之旅</h1><h2>Unsere Reise durch Deutschland</h2><p>${days.length ? `${days[0].slice(0, 4)} · ${md(days[0])}${days.length > 1 ? ` – ${md(days.at(-1)!)}` : ''}` : ''}</p></div>${map(days.map(stopsOf).filter((s) => s.length), true)}`, ['德国精神之旅。小扫陪我们找回歌德的魔法书。', 'Unsere Reise durch Deutschland.']);

  days.forEach((d, n) => {
    const color = COLORS[n % COLORS.length];
    const p = pages.find((e) => e.date === d), plan = x.days[d];
    const left = pics.filter((m) => dayOf(m) === d);
    const zh = p?.title_zh ?? plan?.title_zh ?? '这一天', de = p?.title_de ?? plan?.title_de ?? '';
    const hero = left.length > 1 ? left.shift() : undefined;
    slide('open', `<div class="txt"><div class="date">${md(d)}</div><h1>${esc(zh)}</h1><h2>${esc(de)}</h2></div><div class="side">${map([stopsOf(d)])}${hero ? frame(hero, 330, 420, n) : ''}</div>`, [`${Number(d.slice(5, 7))}月${Number(d.slice(8))}日。${zh}。`, `${Number(d.slice(8))}.${Number(d.slice(5, 7))}. ${de}.`], color);

    if (p) {
      const Z = p.body_zh.split(/\n+/).filter((s) => s.trim()), D = p.body_de.split(/\n+/).filter((s) => s.trim());
      Z.forEach((t, i) => {
        const g = i === Z.length - 1 ? D.slice(i).join(' ') : D[i] ?? '';
        const m = left.shift();
        const words = `<div class="txt${t.length + g.length / 2 > 190 ? ' long' : ''}"><p class="zh">${esc(t)}</p><p class="de">${esc(g)}</p></div>`;
        slide(`story${m ? '' : ' alone'}${i % 2 ? ' flip' : ''}`, m ? `${words}<div class="side">${frame(m, 600, 500, n + i)}</div>` : words, [t, g], color);
      });
    }
    chunk(left.slice(0, 12), 3).forEach((row, i) => {
      const h = Math.min(500, (1080 - 40 * (row.length - 1)) / row.reduce((a, m) => a + ratio(m), 0));
      slide('photos', `<div class="row">${row.map((m, k) => frame(m, 1080, h, i + k)).join('')}</div>`, [`看看我们的照片。${[...new Set(row.map(nameOf).filter(Boolean))].join('，')}`, 'Unsere Fotos.'], color);
    });

    const clip = (q: Qa) => media.find((m) => m.qa_id === q.id && m.kind === 'audio');
    // The child's own spoken questions first; every question is in Reisebuch.html.
    const asked = qa.filter((q) => berlinDay(q.created_at) === d)
      .sort((a, b) => Number(!!clip(b)) - Number(!!clip(a)) || Number(b.intent === 'free') - Number(a.intent === 'free') || a.created_at - b.created_at).slice(0, 6);
    chunk(asked, 2).forEach((two) => slide('ask', `<h3>🎤 我们问小扫 · Wir fragen Besi</h3><div class="row">${two.map((q) => {
      const a = clip(q);
      return `<div class="card"><b>${esc(q.question)}</b><p class="zh">${esc(q.answer_zh)}</p><p class="de">${esc(q.answer_de)}</p>${a ? voice(a, '听听当时怎么问的') : ''}</div>`;
    }).join('')}</div>`, [two.map((q) => `我们问：${q.question}\n小扫说：${q.answer_zh}`).join('\n'), two.map((q) => q.answer_de ?? '').join('\n')], color));
    const voices = media.filter((m) => m.kind === 'audio' && !m.qa_id && dayOf(m) === d).slice(0, 8);
    if (voices.length) slide('sound', `<h3>🎙️ 今天的声音 · Unsere Stimmen</h3><div class="row">${voices.map((m, i) => voice(m, esc(x.names[m.feature_id ?? ''] ?? `录音 ${i + 1}`))).join('')}</div>`, ['今天的声音。点一点，听听我们说了什么。', 'Unsere Stimmen. Tippt auf einen Knopf.'], color);
  });

  const c = x.collection;
  const lit = c?.crests.filter((k) => k.lit).length ?? 0, got = c?.pages.filter((p) => p.got).length ?? 0;
  if (c) {
    slide('collect', `<h3>📕 我们的收集册 · Unsere Sammlung</h3>
      <div class="pages">${c.pages.map((p) => `<div class="${p.got ? 'got' : ''}"><i>${p.got ? esc(p.icon) : '❔'}</i><b>${esc(p.zh)}</b><small>${esc(p.de)}</small></div>`).join('')}</div>
      <div class="crests">${c.crests.map((k) => `<div class="${k.lit ? 'got' : ''}"><i style="background:linear-gradient(135deg,${k.colors[0]} 50%,${k.colors[1]} 50%)"><span>${esc(k.symbol)}</span></i><b>${esc(k.zh)}</b></div>`).join('')}</div>`,
      [`这是我们的收集册。我们找回了${got}页魔法书，点亮了${lit}枚州徽。`, `Unsere Sammlung: ${got === 1 ? 'eine Buchseite' : `${got} Buchseiten`} und ${lit} Wappen.`], COLORS[3]);
    chunk(c.trophies, 12).forEach((some) => slide('win', `<h3>🏆 我们的成就 · Unsere Erfolge</h3><div class="row">${some.map((t) => `<div><i>${esc(t.icon)}</i><span><b>${esc(t.zh)}</b><small>${esc(t.de)}</small></span></div>`).join('')}</div>`,
      [`我们的成就：${some.map((t) => t.zh).join('，')}。`, `Unsere Erfolge: ${some.map((t) => t.de).join(', ')}.`], COLORS[3]));
  }
  const photos = pics.filter((m) => m.kind === 'photo').length, drawn = pics.length - photos;
  const nums = ([[days.length, '天', 'Tage'], [photos, '张照片', 'Fotos'], [drawn, '幅画', 'Bilder'], [qa.length, '个问题', 'Fragen'], [lit, '枚州徽', 'Wappen'], [got, '页魔法书', 'Buchseiten']] as const).filter(([k]) => k)
    .map(([k, zh, de]) => [k, zh, k === 1 ? { Tage: 'Tag', Fotos: 'Foto', Bilder: 'Bild', Fragen: 'Frage', Wappen: 'Wappen', Buchseiten: 'Buchseite' }[de] : de] as const);
  slide('cover end', `<div class="txt"><div class="kick">🧹📖✨</div><h1>故事还没完……</h1><h2>Fortsetzung folgt!</h2><div class="nums">${nums.map(([k, zh, de]) => `<div><b>${k}</b><span>${zh}</span><small>${de}</small></div>`).join('')}</div></div>`,
    [`故事还没完。到现在，我们有${nums.map(([k, zh]) => `${k}${zh}`).join('，')}。`, `Fortsetzung folgt! Bis jetzt: ${nums.map(([k, , de]) => `${k} ${de}`).join(', ')}.`], COLORS[1]);

  return `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>德国精神之旅 · 旅行日记本</title><style>
*{box-sizing:border-box;margin:0}html,body{height:100%;overflow:hidden;background:#2c2519}
body{font-family:"PingFang SC","Hiragino Sans GB","Noto Sans SC",system-ui,sans-serif;color:#3b3326;-webkit-user-select:none;user-select:none;touch-action:pan-y}
#stage{position:absolute;left:50%;top:50%;width:1280px;height:720px;transform-origin:0 0}
.s{position:absolute;inset:0;display:none;align-items:center;gap:48px;padding:56px 72px 64px;background:#fffaf0;overflow:hidden;border-radius:14px}
.s.on{display:flex;animation:in .4s ease-out}@keyframes in{from{opacity:0;transform:translateX(24px)}}
.txt{flex:1;min-width:0}h1,.date,h3{font-family:"Yuanti SC","PingFang SC",sans-serif}
.cover{background:#cfe6ef}.cover h1{font-size:84px;line-height:1.15}.cover h2{font-size:32px;font-weight:500;margin-top:14px;opacity:.75}.kick{font-size:26px;margin-bottom:22px}.cover p{font-size:28px;margin-top:36px}
.map{height:600px;flex:none}.map path{fill:#f3e7c4;stroke:#b9a878;stroke-width:9}.map line{stroke:var(--c);stroke-width:22;stroke-dasharray:44 34;stroke-linecap:round}.map circle{fill:var(--c)}.map text{text-anchor:middle;font-weight:700;fill:#3b3326;stroke:#f3e7c4;stroke-width:26;paint-order:stroke}
.end{text-align:center}.nums{display:flex;justify-content:center;gap:56px;margin-top:60px}.nums b{display:block;font-size:76px;line-height:1.1;color:var(--c)}.nums span{display:block;font-size:26px;font-weight:600}.nums small{font-size:18px;opacity:.7}
.collect,.win{flex-direction:column;justify-content:center;gap:30px}.collect i,.win i{font-style:normal}.collect small,.win small{display:block;font-size:16px;opacity:.7}
.pages{display:flex;gap:18px;width:100%}.pages div{flex:1;text-align:center;border-radius:20px;padding:16px 8px;background:#eee7d8;color:#6d624e}.pages .got{background:#fff1c2;box-shadow:0 0 0 3px #e8c15a;color:#3b3326}.pages i{display:block;font-size:46px;line-height:1.2}.pages b{font-size:23px}
.crests{display:grid;grid-template-columns:repeat(8,1fr);gap:18px 12px;width:100%;text-align:center}.crests i{display:grid;place-items:center;width:76px;height:88px;margin:0 auto 8px;border-radius:10px 10px 38px 38px;border:3px solid #3b3326;overflow:hidden}.crests span{font-size:19px;background:rgba(255,255,255,.8);border-radius:10px;padding:2px 4px;max-width:70px;line-height:1.15}.crests b{font-size:16px;line-height:1.2;display:block}.crests div:not(.got) i{filter:grayscale(1);opacity:.28}.crests div:not(.got) b{opacity:.55}
.win .row{display:grid;grid-template-columns:repeat(3,1fr);gap:20px}.win .row div{display:flex;align-items:center;gap:16px;background:#fff;border-radius:20px;padding:16px 20px;box-shadow:inset 0 0 0 3px #e8c15a}.win i{font-size:40px;white-space:nowrap}.win b{font-size:24px}
.open{background:var(--c);color:#fff}.open .date{font-size:130px;font-weight:700;line-height:1}.open h1{font-size:50px;line-height:1.25;margin-top:18px}.open h2{font-size:28px;font-weight:500;opacity:.85;margin-top:12px}
.open .side{flex:none;width:auto;display:flex;align-items:center;gap:26px}.open .map{height:560px}.open .map:not(:last-child){height:400px}.open figure{color:#3b3326}
.side{flex:none;width:640px;display:grid;place-items:center}
.flip{flex-direction:row-reverse}
.zh{font-size:32px;line-height:1.7;font-weight:500}.de{font-size:21px;line-height:1.6;opacity:.72;margin-top:20px}.long .zh{font-size:26px;line-height:1.65}.long .de{font-size:18px}
.story .txt{border-top:8px solid var(--c);padding-top:28px}.alone{padding:56px 170px 64px}.alone .txt{text-align:center}.alone .zh{font-size:38px}.alone .long .zh{font-size:30px}
figure{background:#fff;padding:12px;box-shadow:0 10px 28px rgba(60,45,20,.24);box-sizing:content-box;flex:none}figure img{display:block;width:100%;object-fit:contain}figcaption{font-size:20px;text-align:center;padding:10px 0 0;line-height:1.3}
.row{display:flex;gap:40px;justify-content:center;align-items:center;width:100%}.photos .row{gap:16px}
.ask,.sound{flex-direction:column;justify-content:center;gap:34px}h3{font-size:36px;color:var(--c)}.ask .row{align-items:stretch}.card{flex:1;max-width:760px;background:#fff;border-radius:26px;padding:30px 34px;box-shadow:0 6px 20px rgba(60,45,20,.12)}.card b{font-size:28px;color:var(--c);line-height:1.4}.card .zh{font-size:24px;margin-top:14px}.card .de{font-size:18px;margin-top:12px}
.voice{font:inherit;font-size:21px;min-height:56px;border:0;border-radius:28px;padding:0 24px;margin-top:18px;background:var(--c);color:#fff;cursor:pointer}.sound .row{flex-wrap:wrap;gap:18px}.voice.play{opacity:.65}
nav{position:fixed;left:0;right:0;bottom:12px;display:flex;justify-content:center;align-items:center;gap:14px;color:#fff;z-index:2}nav button{width:56px;height:48px;border:0;border-radius:24px;background:rgba(0,0,0,.45);color:#fff;font-size:26px;cursor:pointer}nav #say{width:76px}nav #say.on{background:#d9534f}nav #lang,nav #pdf{width:auto;padding:0 18px;font-size:17px}nav span{background:rgba(0,0,0,.45);border-radius:14px;padding:4px 12px;font-size:16px}
@media print{@page{size:A4 landscape;margin:0}html,body{height:auto;overflow:visible;background:none}*{print-color-adjust:exact;-webkit-print-color-adjust:exact}#stage{position:static;transform:none!important;width:auto;height:auto}.s{display:flex!important;position:relative;inset:auto;width:1280px;height:900px;zoom:.877;break-after:page;break-inside:avoid;animation:none;border-radius:0}.s:last-child{break-after:auto}nav,.voice{display:none}}
</style></head><body><div id="stage">${slides.join('\n')}</div>
<nav><button id="say" aria-label="读这一页">🔊</button><button id="lang" aria-label="朗读语言">中文</button><button id="p" aria-label="上一页">‹</button><span id="n"></span><button id="f" aria-label="下一页">›</button><button id="pdf">🖨️ PDF</button></nav>
<script>
var S=[].slice.call(document.querySelectorAll('.s')),i=0,a=null,st=document.getElementById('stage');
var L='zh',V=${JSON.stringify(x.voices).replace(/</g, '\\u003c')},Y=window.speechSynthesis,U=[],B=document.getElementById('say');
function voice(){var all=Y.getVoices(),re=L==='zh'?/^(zh[-_]CN|cmn|zh$)/i:/^de([-_]|$)/i,ok=all.filter(function(v){return re.test(v.lang)});return ok.filter(function(v){return v.voiceURI===V[L]})[0]||ok[0]}
function read(){hush();if(!Y)return;var v=voice();if(!v)return;
U=(S[i].dataset[L].match(L==='zh'?/[^。！？\\n]+[。！？]?/g:/[^\\n]+?(?:[.!?](?=\\s|$)|$)/gm)||[]).filter(function(t){return t.trim()}).map(function(t){var u=new SpeechSynthesisUtterance(t.trim());u.lang=L==='zh'?'zh-CN':'de-DE';u.voice=v;u.rate=L==='zh'?.95:.9;u.pitch=1.1;return u});
if(!U.length)return;var mine=U;U[U.length-1].onend=function(){if(U===mine)B.classList.remove('on')};B.classList.add('on');U.forEach(function(u){Y.speak(u)})}
if(Y)Y.getVoices();
function hush(){U=[];B.classList.remove('on');if(Y)Y.cancel();if(a){a.pause();a=null}S.forEach(function(s){s.querySelectorAll('.play').forEach(function(b){b.classList.remove('play')})})}
function go(k){hush();i=Math.max(0,Math.min(S.length-1,k));S.forEach(function(s,j){s.classList.toggle('on',j===i)});document.getElementById('n').textContent=(i+1)+' / '+S.length;try{history.replaceState(null,'','#'+(i+1))}catch(e){}}
function fit(){var k=Math.min(innerWidth/1280,innerHeight/720);st.style.transform='scale('+k+') translate(-50%,-50%)'}
addEventListener('resize',fit);fit();go((parseInt(location.hash.slice(1))||1)-1);
document.getElementById('p').onclick=function(){go(i-1)};document.getElementById('f').onclick=function(){go(i+1)};
B.onclick=function(){B.classList.contains('on')?hush():read()};
document.getElementById('lang').onclick=function(){L=L==='zh'?'de':'zh';this.textContent=L==='zh'?'中文':'Deutsch';read()};
addEventListener('pagehide',hush);
document.getElementById('pdf').onclick=function(){hush();print()};
addEventListener('keydown',function(e){if(['ArrowRight','PageDown',' '].indexOf(e.key)>=0){e.preventDefault();go(i+1)}else if(['ArrowLeft','PageUp'].indexOf(e.key)>=0)go(i-1)});
var x0=0,sw=false;addEventListener('pointerdown',function(e){x0=e.clientX;sw=false});addEventListener('pointerup',function(e){var d=e.clientX-x0;if(Math.abs(d)>60){sw=true;go(i+(d<0?1:-1))}});
st.addEventListener('dragstart',function(e){e.preventDefault()});
st.addEventListener('click',function(e){if(sw)return;var b=e.target.closest('.voice');if(b){var on=b.classList.contains('play');hush();if(!on){b.classList.add('play');a=new Audio(b.dataset.src);a.onended=hush;a.play().catch(hush)}return}go(i+(e.clientX<innerWidth*.3?-1:1))});
</script></body></html>`;
}
