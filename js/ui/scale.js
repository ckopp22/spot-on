import { DESIGN, ANIM } from '../config.js';

// Sets --u (CSS px per design px) on load and resize, plus animation timings from config.
export function initScale() {
  const root = document.documentElement;
  const apply = () => {
    const u = Math.min(innerWidth / DESIGN.width, innerHeight / DESIGN.height);
    root.style.setProperty('--u', `${u}px`);
  };
  apply();
  addEventListener('resize', apply);
  root.style.setProperty('--nav-ms', `${ANIM.navMs}ms`);
  root.style.setProperty('--modal-ms', `${ANIM.modalMs}ms`);
  root.style.setProperty('--btn-ms', `${ANIM.buttonMs}ms`);
  root.style.setProperty('--pulse-ms', `${ANIM.matchPulseMs}ms`);
  root.style.setProperty('--shake-ms', `${ANIM.wrongShakeMs}ms`);
  root.style.setProperty('--swap-ms', `${ANIM.cardSwapMs}ms`);
}
