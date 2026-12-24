// Calls to our own server (same address as the web app). The Claude key lives only there.
import { kvGet, kvSet } from './store';

const TOKEN = 'apiToken';
export const getToken = () => kvGet<string>(TOKEN);

export class ApiError extends Error {
  constructor(public status: number, public code: string) { super(code); }
}

/** fetch with the family token. Throws ApiError for error answers, TypeError when offline. */
export async function api(path: string, init: RequestInit = {}): Promise<Response> {
  const token = await getToken();
  const headers = new Headers(init.headers);
  if (token) headers.set('Authorization', `Bearer ${token}`);
  const res = await fetch(`/api${path}`, { ...init, headers });
  if (res.ok) return res;
  if (res.status === 401 && token && (await getToken()) === token) await kvSet(TOKEN, null);
  const body = await res.json().catch(() => null) as { error?: string } | null;
  throw new ApiError(res.status, body?.error ?? 'error');
}

/** Is there a server behind this page? (Not on GitHub Pages, not offline.) */
export async function serverThere(): Promise<boolean> {
  try {
    const res = await fetch('/api/health', { cache: 'no-store', signal: AbortSignal.timeout(4000) });
    return res.ok && (await res.json()).ok === true;
  } catch { return false; }
}

export async function login(password: string) {
  const res = await fetch('/api/login', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password }),
  });
  if (!res.ok) throw new ApiError(res.status, (await res.json().catch(() => ({}))).error ?? 'error');
  await kvSet(TOKEN, (await res.json()).token);
}
