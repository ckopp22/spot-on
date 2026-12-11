import { SPLASH } from '../config.js';

// Coins burst up from the middle of the screen and fall away (free reward and the secret tap).
export function coinSplash() {
  const host = document.getElementById('app');
  const layer = document.createElement('div');
  layer.className = 'coin-splash';
  for (let i = 0; i < SPLASH.count; i++) {
    const c = document.createElement('i');
    c.className = 'coin sm splash-coin';
    c.style.setProperty('--dx', `calc(${(Math.random() * 2 - 1) * SPLASH.spread} * var(--u))`);
    c.style.setProperty('--up', `calc(${-(SPLASH.rise * (0.5 + Math.random() * 0.5))} * var(--u))`);
    c.style.setProperty('--fall', `calc(${SPLASH.fall} * var(--u))`);
    c.style.setProperty('--rot', `${Math.round((Math.random() * 2 - 1) * 540)}deg`);
    c.style.animationDelay = `${Math.round(Math.random() * SPLASH.delayMs)}ms`;
    layer.append(c);
  }
  host.append(layer);
  setTimeout(() => layer.remove(), SPLASH.ms + SPLASH.delayMs + 100);
}
