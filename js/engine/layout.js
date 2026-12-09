import { LAYOUT, HIT } from '../config.js';
import { randRange } from './rng.js';

/*
 * Places `count` objects on a card. Units are card radius R, origin at card center, y down.
 * One object in the center, the rest on a ring at ringRadius with a random start angle.
 * Each gets a size scale (spread evenly from small to big, shuffled) and rotation plus a little jitter, then relaxation passes
 * push overlaps apart and keep everything inside edgeLimit.
 * Returns [{ x, y, size, rot }] (size = diameter in R, rot = degrees).
 */
export function layoutCard(count, rng, cfg = LAYOUT) {
  const items = [];
  const start = rng() * Math.PI * 2;
  // Stratified sizes: one per equal slice of [scaleMin, scaleMax], shuffled, so every card mixes bigger and smaller objects.
  const slots = Array.from({ length: count }, (_, i) => i);
  for (let i = count - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [slots[i], slots[j]] = [slots[j], slots[i]]; }
  for (let i = 0; i < count; i++) {
    const size = cfg.baseSize * (cfg.scaleMin + ((slots[i] + rng()) / count) * (cfg.scaleMax - cfg.scaleMin));
    let x = 0, y = 0;
    if (i > 0) {
      const ang = start + ((i - 1) / (count - 1)) * Math.PI * 2;
      x = Math.cos(ang) * cfg.ringRadius;
      y = Math.sin(ang) * cfg.ringRadius;
    }
    x += randRange(rng, -cfg.jitter, cfg.jitter);
    y += randRange(rng, -cfg.jitter, cfg.jitter);
    items.push({ x, y, size, rot: rng() * 360 });
  }

  for (let pass = 0; pass < cfg.relaxPasses; pass++) {
    for (let i = 0; i < count; i++) {
      for (let j = i + 1; j < count; j++) {
        const a = items[i], b = items[j];
        const min = (a.size + b.size) * cfg.collideFactor + cfg.gap;
        let dx = b.x - a.x, dy = b.y - a.y;
        let d = Math.hypot(dx, dy);
        if (d >= min) continue;
        if (d < 1e-6) { dx = 1; dy = 0; d = 1; }
        const push = (min - d) / 2;
        a.x -= (dx / d) * push; a.y -= (dy / d) * push;
        b.x += (dx / d) * push; b.y += (dy / d) * push;
      }
    }
    for (const o of items) clampInside(o, cfg);
  }
  return items;
}

function clampInside(o, cfg) {
  const max = cfg.edgeLimit - o.size * cfg.collideFactor;   // keep the whole object inside
  const d = Math.hypot(o.x, o.y);
  if (d > max) { o.x = (o.x / d) * max; o.y = (o.y / d) * max; }
}

// Returns the index of the tapped object (point in R units) or -1 for empty card space.
export function hitTest(placements, x, y, factor = HIT.radiusFactor) {
  let best = -1, bestScore = Infinity;
  placements.forEach((p, i) => {
    const score = Math.hypot(p.x - x, p.y - y) / (p.size * factor);
    if (score <= 1 && score < bestScore) { best = i; bestScore = score; }
  });
  return best;
}
