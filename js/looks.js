import { LOOKS, TINT } from './config.js';

// Blends hex colour a toward b by t (0..1).
export function mixHex(a, b, t) {
  const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [x, y] = [p(a), p(b)];
  return `#${x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join('')}`;
}

/*
 * Colours for a game screen from the equipped looks and the active deck (MDD sections 10, 11).
 * A themed deck tints the rim (only if the default rim is equipped), the background and the
 * pile card. Classic is never tinted, so it matches the reference exactly.
 */
export function resolveLook(save, deck) {
  const rim = LOOKS.rims.find((l) => l.id === save.looks.equipped.rim) ?? LOOKS.rims[0];
  const bg = LOOKS.backgrounds.find((l) => l.id === save.looks.equipped.bg) ?? LOOKS.backgrounds[0];
  const accent = deck && deck.id !== 'classic' ? deck.accent : null;
  return {
    rim: accent && rim.id === LOOKS.rims[0].id ? mixHex(rim.color, accent, TINT.rim) : rim.color,
    bgTop: accent ? mixHex(bg.top, accent, TINT.bg) : bg.top,
    bgBottom: accent ? mixHex(bg.bottom, accent, TINT.bg) : bg.bottom,
    pile: accent ? mixHex('#ffffff', accent, TINT.pile) : '#ffffff',
  };
}

export function applyLook(el, look) {
  el.style.setProperty('--rim', look.rim);
  el.style.setProperty('--bg-top', look.bgTop);
  el.style.setProperty('--bg-bottom', look.bgBottom);
  el.style.setProperty('--pile-tint', look.pile);
}
