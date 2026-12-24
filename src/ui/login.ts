// Family password, asked once per device by a parent. Without a server (offline, GitHub
// Pages) nothing is asked and the app works as before; only asking the AI needs it.
import { ApiError, getToken, login, serverThere } from '../api';

const MSG: Record<string, string> = {
  wrong_password: '密码不对，再试一次 · Falsches Passwort',
  too_many_tries: '试了太多次，请等 10 分钟 · Bitte 10 Minuten warten',
  password_not_configured: '服务器还没有设置家庭密码（至少 8 位）· Passwort fehlt auf dem Server',
};

/** Resolves true when this device has a token. */
export async function ensureLogin(): Promise<boolean> {
  if (await getToken()) return true;
  if (!(await serverThere())) return false;
  return new Promise((resolve) => {
    const layer = document.createElement('div');
    layer.className = 'pin-layer login-layer';
    layer.innerHTML = `<form class="login">
      <div class="login-pic">🧹🔑</div>
      <b>家庭密码 · Familienpasswort</b>
      <small>请爸爸妈妈输入，只要一次 · Bitte Mama oder Papa, nur einmal</small>
      <input class="mo-input" type="password" autocomplete="current-password" autocapitalize="off" autocorrect="off" aria-label="家庭密码">
      <div class="login-msg" role="alert"></div>
      <div class="row center"><button class="btn go" type="submit">✅ 好了 · Fertig</button><button class="btn" type="button" data-later>以后再说 · Später</button></div>
    </form>`;
    document.body.appendChild(layer);
    const form = layer.querySelector('form')!;
    const input = layer.querySelector('input')!;
    const msg = layer.querySelector('.login-msg')!;
    const ok = layer.querySelector<HTMLButtonElement>('[type=submit]')!;
    const done = (v: boolean) => { layer.remove(); resolve(v); };
    layer.querySelector<HTMLButtonElement>('[data-later]')!.onclick = () => done(false);
    form.onsubmit = async (e) => {
      e.preventDefault();
      if (!input.value || ok.disabled) return;
      ok.disabled = true; msg.textContent = '';
      try { await login(input.value); done(true); }
      catch (err) {
        msg.textContent = err instanceof ApiError ? MSG[err.code] ?? '出错了，再试一次 · Fehler' : '没有网络 · Kein Netz';
        input.select();
      }
      ok.disabled = false;
    };
  });
}
