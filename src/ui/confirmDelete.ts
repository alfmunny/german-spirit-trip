// Delete with a confirmation (user, 12/24: every photo, recording, drawing and question can be
// deleted; ask first so a small child can't lose pictures with one stray tap).
// After deleting, fire `besi:deleted` so the sync layer (terminal branch, S4) can remove the
// uploaded copy on the server too, and queue it if the iPad is offline.
import { speak } from '../story/speech';

export type DeletedKind = 'photo' | 'voice' | 'drawing' | 'question';

export function confirmDelete(what: { zh: string; de: string }, preview?: string): Promise<boolean> {
  return new Promise((resolve) => {
    const layer = document.createElement('div');
    layer.className = 'pin-layer del-layer';
    layer.innerHTML = `<div class="pin del-box">
      ${preview ?? ''}
      <b>确定要删掉${what.zh}吗？</b><small>${what.de} löschen?</small>
      <div class="row center"><button class="btn" data-no>🙅 不删</button><button class="btn del-yes" data-yes>🗑️ 删掉</button></div>
    </div>`;
    document.body.appendChild(layer);
    void speak(`确定要删掉${what.zh}吗？`, 'zh', 3);
    const done = (v: boolean) => { layer.remove(); resolve(v); };
    layer.querySelector<HTMLButtonElement>('[data-no]')!.onclick = () => done(false);
    layer.querySelector<HTMLButtonElement>('[data-yes]')!.onclick = () => done(true);
    layer.onclick = (e) => { if (e.target === layer) done(false); };
  });
}

export function announceDeleted(kind: DeletedKind, detail: Record<string, unknown>) {
  window.dispatchEvent(new CustomEvent('besi:deleted', { detail: { kind, ...detail, at: Date.now() } }));
}

/** A small trash button (≥ 48 px) for a photo/recording tile. */
export const trashBtn = (attr: string, extraClass = '') => `<button class="del-btn ${extraClass}" ${attr} aria-label="删除">🗑️</button>`;
