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
  const body = await res.json().catch(() => null) as { error?: string } | null;
  // Only our server's own "no" clears the token, not some hotel Wi-Fi page.
  if (res.status === 401 && body?.error === 'login_required' && token && (await getToken()) === token) await kvSet(TOKEN, null);
  throw new ApiError(res.status, body?.error ?? 'error');
}

export async function login(password: string) {
  const res = await fetch('/api/login', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password }), signal: AbortSignal.timeout(15_000),
  });
  if (!res.ok) throw new ApiError(res.status, (await res.json().catch(() => ({}))).error ?? 'error');
  const { token } = await res.json() as { token?: string };
  if (!token) throw new ApiError(res.status, 'error');
  await kvSet(TOKEN, token);
}
