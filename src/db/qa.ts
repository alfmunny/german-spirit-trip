// Questions and answers, stored on this iPad first (offline first), then sent to the server.
// A question asked without network waits as 'queued' and is asked again later.
import { ApiError, api } from '../api';
import type { Bi } from '../content/types';
import { kvGet, kvSet } from '../store';

export type Intent = 'what' | 'history' | 'meaning' | 'free';
export interface QA {
  id: string; at: number; intent: Intent; question: string;
  featureId?: string; label?: Bi; kind?: string; screen?: string;
  zh?: string; de?: string;
  status: 'queued' | 'answered' | 'failed';
  tries?: number;
  audio?: Blob;            // the child's own voice
}
export type Outcome = 'answered' | 'offline' | 'login' | 'budget' | 'slow' | 'failed';
export interface Reply { outcome: Outcome; zh: string; de: string }

const KEY = 'qa';
export const allQA = async () => (await kvGet<QA[]>(KEY)) ?? [];
let chain: Promise<unknown> = Promise.resolve();
/** One change at a time, so two answers arriving together can't overwrite each other. */
function change(f: (all: QA[]) => void): Promise<void> {
  const p = chain.then(async () => { const all = await allQA(); f(all); await kvSet(KEY, all); });
  chain = p.catch(() => {});
  return p;
}
const patch = (id: string, p: Partial<QA>) => change((all) => { const q = all.find((x) => x.id === id); if (q) Object.assign(q, p); });

const SAY: Record<Exclude<Outcome, 'answered'>, Bi> = {
  offline: { zh: '现在没有网。小扫把问题记下来了，有网就回答你！', de: 'Gerade kein Netz. Besi merkt sich deine Frage!' },
  login: { zh: '请爸爸妈妈先输入家庭密码。', de: 'Mama oder Papa, bitte das Familienpasswort eingeben.' },
  budget: { zh: '今天问了好多问题啦，明天再告诉你！', de: 'Heute hast du schon so viel gefragt! Morgen geht es weiter!' },
  slow: { zh: '等一等，小扫喘口气，马上回来！', de: 'Moment, Besi holt kurz Luft!' },
  failed: { zh: '哎呀，小扫飞得有点晕。问题记下来了，等一下再回答你！', de: 'Hoppla! Besi merkt sich deine Frage und antwortet später.' },
};
const say = (o: Exclude<Outcome, 'answered'>): Reply => ({ outcome: o, ...SAY[o] });

const active = new Set<string>();

/** Save the question, then ask. `onPart` gets the answer as it grows. */
export async function askBesi(q: QA, onPart: (a: Bi) => void = () => {}): Promise<Reply> {
  active.add(q.id);
  try {
    await change((all) => { if (!all.some((x) => x.id === q.id)) all.push(q); });
    const r = await send(q, onPart);
    if (r.outcome === 'answered') await patch(q.id, { status: 'answered', zh: r.zh, de: r.de });
    if (r.outcome === 'failed') {
      const tries = (q.tries ?? 0) + 1;
      await patch(q.id, { tries, status: tries >= 5 ? 'failed' : 'queued' });
    }
    return r;
  } finally { active.delete(q.id); }
}

async function send(q: QA, onPart: (a: Bi) => void): Promise<Reply> {
  const before = (await allQA()).filter((x) => x.status === 'answered' && x.at < q.at && q.at - x.at < 30 * 60_000).slice(-5);
  let got: { zh: string; de: string; status: string } | null = null;
  try {
    const res = await api('/ask', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: q.id, intent: q.intent, question: q.question.slice(0, 500),
        context: {
          featureId: q.featureId?.slice(0, 80), kind: q.kind?.slice(0, 40), screen: q.screen?.slice(0, 1500),
          label: q.label && { zh: q.label.zh.slice(0, 300), de: q.label.de.slice(0, 300) },
          recent: before.map((x) => ({ q: x.question.slice(0, 500), a: (x.zh ?? '').slice(0, 600) })),
        },
      }),
    });
    const take = (d: { zh?: string; de?: string; done?: boolean; status?: string }) => {
      if (d.done) got = { zh: d.zh ?? '', de: d.de ?? '', status: d.status ?? 'failed' };
      else onPart({ zh: d.zh ?? '', de: d.de ?? '' });
    };
    if (res.headers.get('content-type')?.includes('json')) take(await res.json());
    else {
      const reader = res.body!.pipeThrough(new TextDecoderStream()).getReader();
      let buf = '';
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        buf += value;
        const parts = buf.split('\n\n');
        buf = parts.pop()!;
        for (const p of parts) if (p.startsWith('data: ')) take(JSON.parse(p.slice(6)));
      }
    }
  } catch (e) {
    if (e instanceof ApiError) return say(e.status === 401 ? 'login' : e.status === 429 ? 'slow' : 'failed');
    return say('offline');
  }
  const g = got as { zh: string; de: string; status: string } | null;
  if (!g) return say('offline');                       // the connection broke half-way
  if (g.status === 'budget') return { outcome: 'budget', zh: g.zh, de: g.de };
  if (g.status === 'failed') return say('failed');
  return { outcome: 'answered', zh: g.zh, de: g.de };
}

let flushing = false;
/** Ask the waiting questions, oldest first; stop at the first one that can't be answered now. */
export async function flushQuestions() {
  if (flushing || !navigator.onLine) return;
  flushing = true;
  try {
    for (const q of (await allQA()).filter((x) => x.status === 'queued')) {
      if (active.has(q.id)) continue;
      if ((await askBesi(q)).outcome !== 'answered') break;
    }
  } finally { flushing = false; }
}
