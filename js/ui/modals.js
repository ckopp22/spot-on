import { ANIM, ECONOMY, PROFILE, SETTINGS_OPTIONS, UI } from '../config.js';
import { claimFree, freeStatus, formatCountdown } from '../economy.js';
import { play } from '../audio.js';
import { app } from '../state.js';
import { toast } from './screens.js';

// Modals dim the screen and close with the red X, a tap outside, or browser Back.
const stack = [];
const root = () => document.getElementById('modal-root');

export function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
}

export function openModal(title, build, onClose) {
  const backdrop = el('div', 'modal-backdrop');
  const modal = el('div', 'modal');
  const close = el('button', 'modal-close', '×');
  close.setAttribute('aria-label', 'Close');
  modal.append(close);
  if (title) modal.append(el('h1', 'outlined', title));
  build(modal);
  backdrop.append(modal);
  root().append(backdrop);
  root().style.pointerEvents = 'auto';
  backdrop._onClose = onClose;
  stack.push(backdrop);
  history.pushState({ modal: stack.length }, '');
  requestAnimationFrame(() => backdrop.classList.add('open'));
  close.addEventListener('pointerdown', (e) => { e.preventDefault(); closeModal(); });
  backdrop.addEventListener('pointerdown', (e) => { if (e.target === backdrop) closeModal(); });
}

// Closes the top modal. `after` runs once it is gone (safe place to open the next modal).
let afterClose = null;
export function closeModal(after) { if (!stack.length) return after?.(); afterClose = after ?? null; history.back(); }

addEventListener('popstate', () => {          // Back button closes the top modal
  const b = stack.pop();
  if (!b) return;
  b.classList.remove('open');
  b._onClose?.();
  setTimeout(() => { b.remove(); if (!stack.length) root().style.pointerEvents = 'none'; }, ANIM.modalMs);
  const next = afterClose; afterClose = null;
  next?.();
});

const segLabel = (v) => (v === 0 ? 'None' : `${v}`);

function segmented(options, current, fmt, onPick) {
  const seg = el('div', 'segmented');
  options.forEach((o) => {
    const b = el('button', o === current ? 'sel' : '', fmt(o));
    b.addEventListener('pointerdown', () => {
      seg.querySelectorAll('button').forEach((x) => x.classList.remove('sel'));
      b.classList.add('sel');
      onPick(o);
    });
    seg.append(b);
  });
  return seg;
}

function toggle(value, onChange) {
  const t = el('button', 'toggle');
  t.setAttribute('role', 'switch');
  const paint = () => { t.setAttribute('aria-checked', String(value)); t.innerHTML = `<span class="t">${value ? 'ON' : 'OFF'}</span>`; };
  paint();
  t.addEventListener('pointerdown', () => { value = !value; paint(); onChange(value); });
  return t;
}

export function button(label, cls, onTap) {
  const b = el('button', `btn3d ${cls}`, label);
  b.addEventListener('pointerdown', (e) => { e.preventDefault(); onTap(); });
  return b;
}

export function openSettings() {
  openModal('Settings', (m) => {
    const s = app.store.get().settings;
    const set = (k) => (v) => app.store.update((d) => { d.settings[k] = v; });

    const me = el('div', 'sub-panel');
    const meRow = el('div', 'row'); meRow.append(el('span', '', 'Me'), button('Edit', 'btn-cyan', openProfile));
    me.append(meRow);

    const data = el('div', 'sub-panel');
    const dRow = el('div', 'row'); dRow.append(el('span', '', 'Data'));
    const btns = el('div', 'btn-row');
    btns.append(button('Export', 'btn-cyan', exportSave), button('Import', 'btn-cyan', importSave), button('Reset', 'btn-cyan btn-red', openReset));
    dRow.append(btns); data.append(dRow);

    const opts = el('div', 'sub-panel');
    opts.append(el('div', 'label-sm', 'Cards Per Round  (SOLO & 1V1)'),
      segmented(SETTINGS_OPTIONS.cardsPerRound, s.cardsPerRound, String, set('cardsPerRound')),
      el('div', 'label-sm', 'Time Limit  (SOLO & 1V1)'),
      segmented(SETTINGS_OPTIONS.timeLimit, s.timeLimit, (v) => (v === 0 ? 'None' : `${v}s`), set('timeLimit')));

    const sw = el('div', 'sub-panel');
    const r1 = el('div', 'row'); r1.append(el('span', '', 'Vibration'), toggle(s.vibration, set('vibration')));
    const r2 = el('div', 'row'); r2.append(el('span', '', 'Sound'), toggle(s.sound, set('sound')));
    sw.append(r1, r2);
    m.append(me, data, opts, sw);
  });
}

function openProfile() {
  openModal('Edit Profile', (m) => {
    const p = app.store.get().profile;
    const input = el('input', 'text-field');
    input.maxLength = PROFILE.nameMax; input.value = p.name; input.setAttribute('aria-label', 'Name');
    input.addEventListener('input', () => app.store.update((d) => { d.profile.name = input.value.trim() || 'Player'; }));
    const grid = el('div', 'avatar-grid');
    app.store.get().unlockedItems.forEach((id) => {
      const item = app.itemsById.get(id);
      if (!item) return;
      const b = el('button', id === p.avatarItemId ? 'sel' : '', item.emoji);
      b.setAttribute('aria-label', item.name);
      b.addEventListener('pointerdown', () => {
        grid.querySelectorAll('button').forEach((x) => x.classList.remove('sel'));
        b.classList.add('sel');
        app.store.update((d) => { d.profile.avatarItemId = id; });
      });
      grid.append(b);
    });
    const sub = el('div', 'sub-panel'); sub.append(input, grid);
    m.append(sub);
  });
}

function openReset() {
  openModal('Reset?', (m) => {
    m.append(el('p', 'confirm-text', 'This wipes all coins, unlocks and settings.'));
    const row = el('div', 'btn-row');
    row.append(button('Cancel', 'btn-cyan', closeModal), button('Reset', 'btn-cyan btn-red', () => {
      app.store.reset(); location.reload();
    }));
    row.style.justifyContent = 'center';
    m.append(row);
  });
}

function exportSave() {
  const url = URL.createObjectURL(new Blob([app.store.exportJson()], { type: 'application/json' }));
  const a = Object.assign(document.createElement('a'), { href: url, download: 'spoton-save.json' });
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function importSave() {
  const input = Object.assign(document.createElement('input'), { type: 'file', accept: 'application/json,.json' });
  input.addEventListener('change', async () => {
    try {
      const obj = JSON.parse(await input.files[0].text());
      if (!confirm('Replace your current progress with this save file?')) return;
      app.store.replace(obj);
      location.reload();
    } catch { toast('That file is not a valid Spot On save.'); }
  });
  input.click();
}

// Leave-game style confirmation. onCancel also runs when dismissed with X, outside tap or Back.
export function confirmModal({ title, text, cancelLabel, confirmLabel, onConfirm, onCancel }) {
  let confirmed = false;
  openModal(title, (m) => {
    m.append(el('p', 'confirm-text', text));
    const row = el('div', 'btn-row');
    row.style.justifyContent = 'center';
    row.append(button(cancelLabel, 'btn-cyan', closeModal),
      button(confirmLabel, 'btn-cyan btn-red', () => { confirmed = true; onConfirm(); }));
    m.append(row);
  }, () => { if (!confirmed) onCancel?.(); });
}

// Free reward: claim 25 coins every 4 hours, with a countdown while waiting.
export function openFreeReward() {
  let timer;
  openModal('Free Coins', (m) => {
    const art = el('div', 'reward-art');
    art.innerHTML = '<span class="coin"></span>' + Array.from({ length: UI.burstParticles }, (_, i) => {
      const a = (i / UI.burstParticles) * Math.PI * 2, r = 70 + (i % 3) * 18;
      return `<i class="spark" style="--dx:calc(${Math.cos(a) * r} * var(--u));--dy:calc(${Math.sin(a) * r} * var(--u))"></i>`;
    }).join('');
    const body = el('div');
    m.append(art, body);

    const render = () => {
      const st = freeStatus(app.store.get(), Date.now());
      body.replaceChildren();
      if (st.available) {
        body.append(el('p', 'reward-line outlined', `+${ECONOMY.free.coins} coins ready!`));
        const b = el('button', 'btn3d reward-btn', 'CLAIM');
        b.addEventListener('pointerdown', (e) => {
          e.preventDefault();
          app.store.update((d) => { claimFree(d, Date.now()); });
          art.classList.remove('burst'); void art.offsetWidth; art.classList.add('burst');
          play('coin');
          render();
        });
        body.append(b);
      } else {
        body.append(el('p', 'reward-line outlined', 'Next reward in'), el('p', 'reward-wait outlined', formatCountdown(st.remainingMs)));
      }
    };
    render();
    timer = setInterval(render, 1000);
  }, () => clearInterval(timer));
}
