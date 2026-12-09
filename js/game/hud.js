import { SOLO } from '../config.js';

const $ = (id) => document.getElementById(id);

export const formatClock = (ms) => {
  const s = Math.max(0, Math.floor(ms / 1000));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
};

let lastChip = '';
export function setChip(text, low = false) {
  if (text !== lastChip) { $('chip').textContent = text; lastChip = text; }
  $('chip').classList.toggle('low', low);
}
export const setScore = (n) => { $('score').textContent = n; };
export const setPile = (n) => { $('pile-count').textContent = n; };
export const setLocked = (locked) => document.querySelectorAll('.card').forEach((c) => c.classList.toggle('locked', locked));

// Big pop-in text over the cards (countdown numbers, SUDDEN DEATH).
export function flash(text, size = 150) {
  const el = $('countdown');
  el.style.setProperty('--count-ms', `${SOLO.countdownStepMs}ms`);
  el.style.fontSize = `calc(${size} * var(--u))`;
  el.textContent = text; el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop');
}

// 3, 2, 1, GO! over the blank cards. Resolves when finished.
export function runCountdown() {
  const show = (text) => flash(text);
  return new Promise((resolve) => {
    let n = SOLO.countdownFrom;
    const step = () => {
      if (n > 0) { show(n--); setTimeout(step, SOLO.countdownStepMs); }
      else { show('GO!'); setTimeout(resolve, SOLO.goMs); }
    };
    step();
  });
}

// Rolls a number up from 0 over `ms`.
export function countUp(el, to, ms, fmt = (v) => v) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || to === 0) { el.textContent = fmt(to); return; }
  const t0 = performance.now();
  const tick = (now) => {
    const k = Math.min(1, (now - t0) / ms);
    el.textContent = fmt(Math.round(to * (1 - (1 - k) ** 3)));
    if (k < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
