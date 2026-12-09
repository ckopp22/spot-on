import { UI } from '../config.js';

// Bottom tab navigation. The current tab's button is the large raised one.
const order = UI.navButtons;
let current = 'home';
const listeners = [];

export const onTab = (fn) => listeners.push(fn);
export const currentTab = () => current;

export function showTab(tab) {
  if (!order.includes(tab)) return;
  const dir = order.indexOf(tab) < order.indexOf(current) ? 'from-left' : '';
  document.querySelectorAll('.screen').forEach((s) => {
    const on = s.dataset.screen === tab;
    s.classList.toggle('active', on);
    s.classList.toggle('from-left', on && dir === 'from-left');
  });
  document.querySelectorAll('.nav-btn').forEach((b) => b.classList.toggle('current', b.dataset.tab === tab));
  current = tab;
  listeners.forEach((fn) => fn(tab));
}

export function initNav() {
  document.querySelectorAll('.nav-btn').forEach((b) =>
    b.addEventListener('pointerdown', (e) => { e.preventDefault(); if (b.dataset.tab !== current) showTab(b.dataset.tab); }));
  showTab('home');
}
