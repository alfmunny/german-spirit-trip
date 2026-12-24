/** Sliding-window limiter in memory (one small machine, so no shared store is needed). */
export class Limiter {
  private hits = new Map<string, number[]>();
  constructor(private max: number, private windowMs: number) {}
  private recent(key: string) {
    const t = Date.now() - this.windowMs;
    const list = (this.hits.get(key) ?? []).filter((x) => x > t);
    if (list.length) this.hits.set(key, list); else this.hits.delete(key);
    return list;
  }
  blocked(key: string) { return this.recent(key).length >= this.max; }
  add(key: string) {
    if (this.hits.size > 5000) for (const k of [...this.hits.keys()]) this.recent(k);
    this.hits.set(key, [...this.recent(key), Date.now()]);
  }
}
