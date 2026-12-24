// Family password: a parent types it once per device, before anything else opens. The token
// then stays on the device, so later starts need no network. Progress, photos and recordings
// are never touched here.
import { ApiError, api, getToken, login } from '../api';

// Our own server always serves the app from "/". The GitHub Pages copy and `npm run dev` live
// under another path: no family server and no family data there, so there is nothing to unlock.
const GATED = import.meta.env.BASE_URL === '/';

const MSG: Record<string, string> = {
  wrong_password: '好像不太对，没关系，再试一次 · Das stimmt noch nicht. Einfach noch mal versuchen',
  too_many_tries: '试了很多次啦，休息 10 分钟再来 · Kurze Pause: in 10 Minuten noch mal',
  password_not_configured: '服务器还没有设置家庭密码（至少 8 位）· Passwort fehlt auf dem Server',
};
const OFFLINE = '现在连不上网。第一次打开要连一次网，连上再试 · Keine Verbindung. Beim ersten Mal brauchen wir kurz Internet';

let open: Promise<true> | null = null;

/** Resolves once this device has a token; there is no way around it. */
export async function ensureLogin(): Promise<boolean> {
  if (!GATED || await getToken()) return true;
  return open ??= ask().finally(() => { open = null; });
}

/** After starting with a stored token: if the server no longer accepts it, ask again. Offline: nothing happens. */
export async function recheckLogin() {
  if (!GATED) return;
  try { await api('/session'); }
  catch (e) { if (e instanceof ApiError && e.code === 'login_required') await ensureLogin(); }
}

function ask() {
  return new Promise<true>((resolve) => {
    const layer = document.createElement('div');
    layer.className = 'pin-layer login-layer';
    layer.innerHTML = `<form class="login">
      <div class="login-pic">🧹🔑</div>
      <b>家庭密码 · Familienpasswort</b>
      <small>请爸爸妈妈输入，只要一次 · Bitte Mama oder Papa, nur einmal</small>
      <input class="mo-input" type="password" autocomplete="current-password" autocapitalize="off" autocorrect="off" aria-label="家庭密码 · Familienpasswort">
      <div class="login-msg" role="alert"></div>
      <div class="row center"><button class="btn go" type="submit">✅ 好了 · Fertig</button></div>
    </form>`;
    document.body.appendChild(layer);
    const input = layer.querySelector('input')!;
    const msg = layer.querySelector('.login-msg')!;
    const ok = layer.querySelector<HTMLButtonElement>('[type=submit]')!;
    layer.querySelector('form')!.onsubmit = async (e) => {
      e.preventDefault();
      if (!input.value || ok.disabled) return;
      ok.disabled = true; msg.textContent = '';
      try {
        await login(input.value);
        void navigator.storage?.persist?.().catch(() => false);   // ask the browser not to clear the token and photos
        layer.remove(); resolve(true);
      } catch (err) {
        msg.textContent = err instanceof ApiError ? MSG[err.code] ?? '出错了，再试一次 · Fehler, bitte noch mal' : OFFLINE;
        input.select();
      }
      ok.disabled = false;
    };
  });
}
