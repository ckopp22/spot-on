import { el } from './modals.js';
import { setArt } from '../art/svg-art.js';

// Segmented tab bar.
export function renderTabs(tabs, current, onPick) {
  const seg = el('div', 'segmented');
  tabs.forEach((t) => {
    const b = el('button', t.id === current ? 'sel' : '', t.label);
    b.addEventListener('pointerdown', () => onPick(t.id));
    seg.append(b);
  });
  return seg;
}

export function priceTag(n) {
  const s = el('span', 'price');
  s.append(el('i', 'coin sm'), document.createTextNode(` ${n}`));
  return s;
}

// One grid cell for an object. Locked = dark silhouette plus price chip. Rarity shows as a border.
export function itemCell(item, { locked = false, isNew = false, onTap } = {}) {
  const c = el('button', `item-cell r-${item.rarity}${locked ? ' locked' : ''}`);
  c.setAttribute('aria-label', item.name);
  const art = el('span', 'item-art'); setArt(art, item); c.append(art);
  if (locked) c.append(priceTag(item.price));
  if (isNew) c.append(el('i', 'new-dot'));
  if (onTap) c.addEventListener('click', onTap);   // click, so scrolling the grid does not open a purchase
  return c;
}
