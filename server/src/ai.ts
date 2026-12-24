// Claude client settings, prices and the daily spending limit.
import Anthropic from '@anthropic-ai/sdk';
import type { DB } from './db.js';
import { berlinDay } from './db.js';

export const MODEL = 'claude-opus-5-6';
/** A declined request is retried by the API on another model inside the same call. */
export const FALLBACK = { betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default' } as const;

// USD per million tokens: [input, output, cache read, cache write]. Source: Claude pricing page, 2026-12.
const PRICES: Record<string, [number, number, number, number]> = {
  'claude-opus-5-6': [4, 20, 0.2, 5],
  'claude-opus-5-5': [4, 20, 0.2, 5],
};
const OTHER: [number, number, number, number] = [5, 25, 0.5, 6.25];   // the dearest possible fallback

interface Tokens { input_tokens: number; output_tokens: number; cache_read_input_tokens?: number | null; cache_creation_input_tokens?: number | null }
export function usd(model: string, u: Tokens) {
  const [i, o, r, w] = PRICES[model] ?? OTHER;
  return (u.input_tokens * i + u.output_tokens * o + (u.cache_read_input_tokens ?? 0) * r + (u.cache_creation_input_tokens ?? 0) * w) / 1e6;
}

export class Budget {
  private running = 0;
  constructor(private db: DB, public perDay: number) {}
  spentToday() {
    return (this.db.prepare('SELECT COALESCE(SUM(usd), 0) AS s FROM ai_usage WHERE day = ?').get(berlinDay()) as { s: number }).s;
  }
  /** Counts calls still running at 5 cents each, so parallel questions can't jump the limit. */
  left() { return this.spentToday() + this.running * 0.05 < this.perDay; }
  async track<T>(fn: () => Promise<T>) { this.running++; try { return await fn(); } finally { this.running--; } }
  record(route: 'ask' | 'diary', msg: { model: string; usage: Anthropic.Beta.BetaUsage }) {
    // With a fallback, `iterations` lists every attempt; each is billed at its own model's price.
    const parts: { model: string; t: Tokens }[] = msg.usage.iterations?.length
      ? msg.usage.iterations.map((it) => ({ model: ('model' in it && typeof it.model === 'string') ? it.model : msg.model, t: it }))
      : [{ model: msg.model, t: msg.usage }];
    const add = this.db.prepare(`INSERT INTO ai_usage (day, route, model, input_tokens, output_tokens, cache_read_tokens, usd, at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)`);
    for (const { model, t } of parts) {
      add.run(berlinDay(), route, model, t.input_tokens + (t.cache_creation_input_tokens ?? 0), t.output_tokens, t.cache_read_input_tokens ?? 0, usd(model, t), Date.now());
    }
  }
}
