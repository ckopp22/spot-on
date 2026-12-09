import { EFFECTS } from '../config.js';
import { app } from '../state.js';

// Deck match effect: glyphs burst from the matched object (cap EFFECTS.maxParticles on screen).
let live = 0;

export function matchEffect(node) {
  const game = document.querySelector('.game');
  const deck = app.decks.find((d) => d.id === app.store.get().activeDeck);
  const glyphs = EFFECTS.glyphs[deck?.effect] ?? EFFECTS.glyphs.sparkles;
  const falling = EFFECTS.falling.includes(deck?.effect);
  const g = game.getBoundingClientRect(), r = node.getBoundingClientRect();
  const cx = r.left + r.width / 2 - g.left, cy = r.top + r.height / 2 - g.top;
  const u = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--u')) || 1;
  const n = Math.min(EFFECTS.particles, EFFECTS.maxParticles - live);
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, d = (40 + Math.random() * 80) * u;
    const p = document.createElement('span');
    p.className = 'fx';
    p.textContent = glyphs[i % glyphs.length];
    p.style.left = `${cx}px`; p.style.top = `${cy}px`;
    p.style.setProperty('--dx', `${Math.cos(a) * d}px`);
    p.style.setProperty('--dy', `${Math.sin(a) * d + (falling ? 70 * u : 0)}px`);
    p.style.setProperty('--rot', `${Math.round(Math.random() * 360)}deg`);
    p.style.animationDuration = `${EFFECTS.ms}ms`;
    game.append(p);
    live++;
    setTimeout(() => { p.remove(); live--; }, EFFECTS.ms);
  }
}

// Confetti burst for the unlock celebration (up to 40 particles, 1.2 s).
export function confetti(host) {
  const { particles, ms, colors } = EFFECTS.confetti;
  for (let i = 0; i < Math.min(particles, EFFECTS.maxParticles); i++) {
    const p = document.createElement('i');
    p.className = 'confetti';
    p.style.left = `${10 + Math.random() * 80}%`;
    p.style.background = colors[i % colors.length];
    p.style.setProperty('--dx', `${(Math.random() - 0.5) * 120}px`);
    p.style.setProperty('--rot', `${Math.round(Math.random() * 720)}deg`);
    p.style.animationDuration = `${ms}ms`;
    p.style.animationDelay = `${Math.random() * 150}ms`;
    host.append(p);
    setTimeout(() => p.remove(), ms + 200);
  }
}
