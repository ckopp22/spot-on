import { RESULTS } from '../config.js';
import { countUp } from './hud.js';

export const fmtSec = (ms) => `${(ms / 1000).toFixed(1)}s`;

/*
 * Results overlay shared by the game modes.
 *   score:  { label, value, of? }   rolls up from 0
 *   rows:   [[label, text], ...]
 *   coins:  coins earned (rolls up)
 *   badge:  optional text such as "NEW BEST!"
 */
export function showResults({ score, rows, coins, badge, onAgain, onHome }) {
  const host = document.getElementById('results');
  const wrap = document.createElement('div');
  wrap.className = 'modal-backdrop';
  const m = document.createElement('div');
  m.className = 'modal';
  const row = (label, html, cls = '') => `<div class="row res-stat ${cls}"><span>${label}</span><b>${html}</b></div>`;
  m.innerHTML = `
    <h1 class="outlined">Results</h1>
    ${badge ? `<div class="res-badge outlined">${badge}</div>` : ''}
    <div class="sub-panel">
      ${row(score.label, '<span id="r-score">0</span>')}
      ${rows.map(([l, t]) => row(l, t)).join('')}
      ${row('Coins', '+<span id="r-coins">0</span>', 'res-coins')}
    </div>
    <div class="res-actions">
      <button class="btn3d btn-blue" id="r-home">Home</button>
      <button class="btn3d btn-green" id="r-again">Play Again</button>
    </div>`;
  wrap.append(m);
  host.replaceChildren(wrap);
  requestAnimationFrame(() => wrap.classList.add('open'));
  countUp(m.querySelector('#r-score'), score.value, RESULTS.countUpMs, score.of ? (v) => `${v} / ${score.of}` : undefined);
  countUp(m.querySelector('#r-coins'), coins, RESULTS.countUpMs);
  m.querySelector('#r-again').addEventListener('pointerdown', onAgain);
  m.querySelector('#r-home').addEventListener('pointerdown', onHome ?? (() => { location.href = './'; }));
}
