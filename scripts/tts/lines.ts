// Every fixed sentence the app reads aloud, grouped so the most important ones can be
// generated first. Run through scripts/tts/build.ts.
import { TALES } from '../../src/content/tales';
import { TOURS } from '../../src/content/tours';
import { ART_STEPS, ART_PEOPLE, ART_PLACES, ARTS } from '../../src/content/artHistory';
import { HISTORY, PEOPLE, PLACES, REGIONS, COLOURING } from '../../src/content/history';
import { ANIMALS } from '../../src/content/animals';
import { ANIMAL_STEPS } from '../../src/content/animalFilm';
import { LEGS } from '../../src/content/legs';
import { CITIES, POIS, MOUNTAINS, RIVER_INFO, STATES } from '../../src/content/geo';
import { CHARACTERS } from '../../src/content/characters';
import { CLUES } from '../../src/content/quests';
import { COUNTRIES, FAR_MOUNTAINS, FAR_PEAKS, FAR_RIVERS, GERMANY, SEAS } from '../../src/content/europe';
import { RIVER_FLOW } from '../../src/content/rivers';
import { MOMENTS } from '../../src/content/moments';
import { SHOTS } from '../../src/ui/intro';

export interface Line { group: string; lang: 'zh' | 'de'; text: string }
type Bi = { zh: string; de: string };

/** In generation order: opening, the Germany flight, chapters, then the rest. */
export const GROUPS = ['intro', 'tour', 'leg', 'cards', 'tales', 'legends', 'works', 'people', 'clues', 'moments', 'history', 'animals', 'europe'] as const;

export function collect(): Line[] {
  const out: Line[] = [];
  const add = (group: string, b: Bi | undefined) => {
    if (!b?.zh) return;
    out.push({ group, lang: 'zh', text: b.zh.trim() }, { group, lang: 'de', text: b.de.trim() });
  };
  const walk = (group: string, o: unknown) => {
    if (!o || typeof o !== 'object') return;
    const r = o as Record<string, unknown>;
    if (typeof r.zh === 'string' && typeof r.de === 'string') return add(group, r as Bi);
    for (const v of Object.values(r)) walk(group, v);
  };

  for (const s of SHOTS) add('intro', s);
  for (const t of TOURS) for (const s of t.steps) {
    add('tour', s.text);
    if (s.ask) {
      add('tour', s.ask.q); add('tour', s.ask.explain);
      add('tour', { zh: `想一想……${s.ask.explain.zh.replace(/^对！/, '')}`, de: s.ask.explain.de });
      s.ask.choices.forEach((c) => add('tour', c.t));
    }
  }
  for (const l of LEGS) { l.cues.forEach((c) => add('leg', c.text)); add('leg', l.finale); }
  for (const x of [...CITIES, ...POIS, ...MOUNTAINS, ...STATES]) { add('cards', x.name); walk('cards', (x as { facts?: Bi }).facts); }
  for (const x of STATES) add('cards', x.crest.story);
  for (const x of RIVER_INFO) add('cards', x.facts);
  for (const x of Object.values(RIVER_FLOW)) add('cards', x.story);
  for (const t of TALES) {
    const g = t.kind === 'work' ? 'works' : t.kind === 'life' ? 'people' : t.kind === 'legend' ? 'legends' : 'tales';
    add(g, t.title);
    t.scenes.forEach((s) => add(g, s));
  }
  walk('people', CHARACTERS);
  walk('clues', CLUES);
  for (const m of MOMENTS) add('moments', m.label);

  for (const h of HISTORY) { add('history', h.text); add('history', h.game?.ask); }
  for (const h of ART_STEPS) { add('history', h.text); add('history', h.game?.ask); }
  for (const x of [...Object.values(PEOPLE), ...Object.values(ART_PEOPLE)]) add('history', x.who);
  for (const x of [...Object.values(REGIONS), ...Object.values(PLACES), ...COLOURING, ...Object.values(ART_PLACES), ...Object.values(ARTS)]) add('history', x.name);

  for (const a of ANIMALS) { add('animals', a.name); walk('animals', { h: a.home, s: a.story, w: a.winter }); }
  for (const s of ANIMAL_STEPS) add('animals', s.text);

  for (const c of [GERMANY, ...COUNTRIES]) { add('europe', c.name); add('europe', c.capital.name); add('europe', c.link); add('europe', c.fun); }
  for (const x of [...SEAS, ...FAR_MOUNTAINS]) { add('europe', x.name); add('europe', x.facts); }
  for (const x of FAR_PEAKS) { add('europe', x.name); add('europe', { zh: `海拔 ${x.m} 米。${x.fun?.zh ?? ''}`, de: `${x.m} m hoch. ${x.fun?.de ?? ''}`.trim() }); }
  for (const x of FAR_RIVERS) { add('europe', x.name); add('europe', x.flow.story); }

  // Drop duplicates (same language + text), keep the first (most important) group.
  const seen = new Set<string>();
  return out.filter((l) => { const k = l.lang + '|' + l.text; if (!l.text || seen.has(k)) return false; seen.add(k); return true; });
}
