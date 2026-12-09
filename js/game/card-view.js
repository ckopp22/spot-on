import { layoutCard, hitTest } from '../engine/layout.js';
import { createRng } from '../engine/rng.js';
import { setArt } from '../art/svg-art.js';
import { ANIM, ART, ART_SCALE } from '../config.js';

/*
 * One round card: a circular div with each object as an absolutely positioned element
 * (percent units, so it scales with the card). Uses pointerdown for instant response.
 * Shows the object's image when `useArt` is true, otherwise its emoji placeholder.
 */
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

// A non-interactive copy of a card, placed exactly over it.
function ghost(el, z) {
  const c = el.cloneNode(true);
  c.classList.remove('swap-in', 'locked', 'hurt');
  Object.assign(c.style, { left: `${el.offsetLeft}px`, top: `${el.offsetTop}px`, width: `${el.offsetWidth}px`, height: `${el.offsetHeight}px`, margin: '0', zIndex: z, pointerEvents: 'none' });
  el.parentElement.append(c);
  return c;
}

/*
 * Solo / Survivor: the bottom card slides up to become the top card (same objects), while a new
 * bottom card slides in. The new top is rendered at once (so taps work) but stays invisible until
 * the moving copy lands on it.
 */
export function advanceCards(topView, bottomView, t, b) {
  const [topEl, botEl] = [topView.el, bottomView.el];
  const animate = !reduced() && bottomView.ids.length;
  const oldTop = animate ? ghost(topEl, 1) : null;
  const moving = animate ? ghost(botEl, 2) : null;
  topView.render(t.ids, t.seed);
  bottomView.render(b.ids, b.seed);
  bottomView.swapIn();
  if (!animate) { topView.swapIn(); return; }
  topEl.style.opacity = '0';
  const dy = topEl.offsetTop - botEl.offsetTop;     // layout positions: the new bottom card is mid swap-in, so its rect is offset
  const done = () => { topEl.style.opacity = ''; oldTop.remove(); moving.remove(); };
  moving.animate([{ transform: 'none' }, { transform: `translateY(${dy}px)` }],
    { duration: ANIM.moveUpMs, easing: 'ease-in-out', fill: 'forwards' }).finished.then(done, done);
}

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
        node.style.setProperty('--art-scale', ART_SCALE[item?.deck] ?? ART_SCALE.default);
        node.style.left = `${50 + p.x * 50}%`;
        node.style.top = `${50 + p.y * 50}%`;
        node.style.setProperty('--s', p.size * 50);
        node.style.setProperty('--rot', `${p.rot}deg`);
        const art = document.createElement('div');
        art.className = 'obj-art';
        if (useArt && item?.file) {
          const img = new Image(); img.src = `./${item.file}`; img.alt = item.name; img.draggable = false;
          art.append(img);
        } else setArt(art, item);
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
    changed: (newIds) => newIds.join() !== ids.join(),
    // 1v1: the old card flies to `target` (a clone, so the real card can re-render at once).
    flyTo(target, newIds) {
      if (!target || !ids.length || !view.changed(newIds) || reduced()) return;
      const r = el.getBoundingClientRect(), t = target.getBoundingClientRect();
      const c = ghost(el, 2);
      const dx = t.left + t.width / 2 - (r.left + r.width / 2), dy = t.top + t.height / 2 - (r.top + r.height / 2);
      c.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${dx}px, ${dy}px) scale(.2) rotate(-12deg)`, opacity: .85 }],
        { duration: ANIM.flyToPileMs, easing: 'cubic-bezier(.5,0,.8,.5)', fill: 'forwards' }).finished.then(() => c.remove(), () => c.remove());
    },
    swapIn() { el.classList.remove('swap-in'); void el.offsetWidth; el.classList.add('swap-in'); },
  };
  return view;
}

// Pre-decode art before a round so nothing pops in mid-game (Original deck pictures, or every deck when ART is on).
export async function preloadArt(items) {
  await Promise.all(items.filter((i) => i.file && (ART.enabled || i.art === 'img')).map((i) => {
    const img = new Image(); img.src = `./${i.file}`;
    return img.decode().catch(() => {});
  }));
}
