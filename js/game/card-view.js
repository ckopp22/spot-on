import { layoutCard, hitTest } from '../engine/layout.js';
import { createRng } from '../engine/rng.js';
import { ANIM, ART } from '../config.js';

/*
 * One round card: a circular div with each object as an absolutely positioned element
 * (percent units, so it scales with the card). Uses pointerdown for instant response.
 * Shows the object's image when `useArt` is true, otherwise its emoji placeholder.
 */
export function createCardView(el, { onTap, itemsById, useArt = ART.enabled }) {
  let placements = [];
  let ids = [];
  let nodes = [];

  el.addEventListener('pointerdown', (e) => {
    if (!ids.length) return;
    const r = el.getBoundingClientRect();
    const R = r.width / 2;
    const x = (e.clientX - (r.left + R)) / R;     // tap point in card-radius units
    const y = (e.clientY - (r.top + R)) / R;
    const i = hitTest(placements, x, y);
    if (i >= 0) onTap(ids[i], nodes[i], view);    // empty space is ignored, no penalty
  });

  const view = {
    el,
    get ids() { return ids; },
    clear() { el.replaceChildren(); ids = []; placements = []; nodes = []; },
    render(cardIds, seed) {
      el.replaceChildren();
      ids = cardIds;
      placements = layoutCard(cardIds.length, createRng(seed));
      nodes = placements.map((p, i) => {
        const item = itemsById.get(cardIds[i]);
        const node = document.createElement('div');
        node.className = 'obj';
        node.style.left = `${50 + p.x * 50}%`;
        node.style.top = `${50 + p.y * 50}%`;
        node.style.setProperty('--s', p.size * 50);
        node.style.setProperty('--rot', `${p.rot}deg`);
        const art = document.createElement('div');
        art.className = 'obj-art';
        if (useArt && item?.file) {
          const img = new Image(); img.src = `./${item.file}`; img.alt = item.name; img.draggable = false;
          art.append(img);
        } else art.textContent = item?.emoji ?? '?';
        node.append(art);
        el.append(node);
        return node;
      });
    },
    nodeFor: (id) => nodes[ids.indexOf(id)],
    flash(node, cls, ms) {
      node.classList.remove(cls); void node.offsetWidth;   // restart the animation
      node.classList.add(cls);
      setTimeout(() => node.classList.remove(cls), ms);
    },
    reveal(id) { view.nodeFor(id)?.classList.add('reveal'); },   // grows the answer; cleared when the card re-renders
    pulse(id) { const n = view.nodeFor(id); if (n) view.flash(n, 'pulse', ANIM.matchPulseMs); },
    shake(node) { view.flash(node, 'wrong', ANIM.wrongShakeMs); },
    // Old card flies to the pile (a clone, so the real card can re-render at once). Skipped if unchanged or reduced motion.
    flyToPile(newIds) {
      const pile = document.getElementById('pile');
      if (!pile || !ids.length || newIds.join() === ids.join() || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const r = el.getBoundingClientRect(), t = pile.getBoundingClientRect();
      const c = el.cloneNode(true);
      c.classList.remove('swap-in', 'locked', 'hurt');
      Object.assign(c.style, { left: `${el.offsetLeft}px`, top: `${el.offsetTop}px`, width: `${el.offsetWidth}px`, height: `${el.offsetHeight}px`, margin: '0', zIndex: 2, pointerEvents: 'none' });
      el.parentElement.append(c);
      const dx = t.left + t.width / 2 - (r.left + r.width / 2), dy = t.top + t.height / 2 - (r.top + r.height / 2);
      c.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${dx}px, ${dy}px) scale(.2) rotate(12deg)`, opacity: .85 }],
        { duration: ANIM.flyToPileMs, easing: 'cubic-bezier(.5,0,.8,.5)', fill: 'forwards' }).finished.then(() => c.remove(), () => c.remove());
    },
    swapIn() { el.classList.remove('swap-in'); void el.offsetWidth; el.classList.add('swap-in'); },
  };
  return view;
}

// Pre-decode art before a round so nothing pops in mid-game (only when real art is switched on).
export async function preloadArt(items) {
  if (!ART.enabled) return;
  await Promise.all(items.filter((i) => i.file).map((i) => {
    const img = new Image(); img.src = `./${i.file}`;
    return img.decode().catch(() => {});
  }));
}
