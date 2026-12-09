import { EFFECTS, ANIM } from '../config.js';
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

// A coin flies in an arc from one element to another (600 ms). Transform and opacity only.
export function flyCoin(fromEl, toEl, host = document.querySelector('.game'), delayMs = 0) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !fromEl || !toEl || !host.animate) return;
  const h = host.getBoundingClientRect(), a = fromEl.getBoundingClientRect(), b = toEl.getBoundingClientRect();
  const u = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--u')) || 1;
  const x0 = a.left + a.width / 2 - h.left, y0 = a.top + a.height / 2 - h.top;
  const dx = b.left + b.width / 2 - h.left - x0, dy = b.top + b.height / 2 - h.top - y0;
  const coin = document.createElement('span');
  coin.className = 'coin sm fly-coin';
  coin.style.left = `${x0}px`; coin.style.top = `${y0}px`;
  host.append(coin);
  const lift = ANIM.coinFlyArcPx * u;
  coin.animate([
    { transform: 'translate(-50%, -50%) scale(.6)', opacity: 0 },
    { transform: `translate(calc(-50% + ${dx * 0.5}px), calc(-50% + ${dy * 0.5 - lift}px)) scale(1.3)`, opacity: 1, offset: 0.45 },
    { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(.8)`, opacity: 0.9 },
  ], { duration: ANIM.coinFlyMs, delay: delayMs, easing: 'ease-in-out', fill: 'backwards' }).onfinish = () => coin.remove();
}
