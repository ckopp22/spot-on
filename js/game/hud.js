import { SOLO } from '../config.js';
import { play } from '../audio.js';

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
  const show = (text) => { flash(text); play(text === 'GO!' ? 'go' : 'count'); };
  return new Promise((resolve) => {
    let n = SOLO.countdownFrom;
    const step = () => {
      if (n > 0) { show(n--); setTimeout(step, SOLO.countdownStepMs); }
      else { show('GO!'); setTimeout(resolve, SOLO.goMs); }
    };
    step();
  });
}

// Wrong tap in Solo/Survivor: red flash on the bottom card and a "-5s" popup (secs = 0 skips the popup).
export function penaltyFlash(secs) {
  const c = $('card-bottom');
  c.classList.remove('hurt'); void c.offsetWidth; c.classList.add('hurt');
  setTimeout(() => c.classList.remove('hurt'), 500);
  if (secs) flash(`-${secs}s`, 64);
}

// Shows the lost slice of the ring (fractions to..from) in red, then fades it out.
export function ringLoss(from, to) {
  const c = $('ring').querySelector('.loss');
  if (from <= to) return;
  c.setAttribute('stroke-dasharray', `${from - to} 2`);
  c.setAttribute('stroke-dashoffset', -to);
  c.classList.remove('show'); void c.getBoundingClientRect(); c.classList.add('show');
}

// Ring timer along the bottom card's rim. f = fraction left (0..1); lowMs = ms left that turns it red.
export function setRing(f, remMs, lowMs = SOLO.lowTimeMs) {
  const r = $('ring');
  r.classList.add('on');
  r.querySelector('circle:not(.loss)').setAttribute('stroke-dasharray', `${f} 2`);
  r.classList.toggle('low', remMs !== null && remMs <= lowMs);
}

// Ticking sound each second during the last `lowMs` of a timer (MDD section 12).
let lastTick = null;
export function lowTimeTick(remMs, lowMs) {
  if (remMs === null || remMs <= 0 || remMs > lowMs) { lastTick = null; return; }
  const sec = Math.ceil(remMs / 1000);
  if (sec !== lastTick) { lastTick = sec; play('tick'); }
}

// Rolls a number from `from` to `to` over `ms`.
export function countUp(el, to, ms, fmt = (v) => v, from = 0) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || to === from) { el.textContent = fmt(to); return; }
  const t0 = performance.now();
  const tick = (now) => {
    const k = Math.min(1, (now - t0) / ms);
    el.textContent = fmt(Math.round(from + (to - from) * (1 - (1 - k) ** 3)));
    if (k < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
