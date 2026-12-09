import { DESIGN, ANIM } from '../config.js';

// Sets --u (CSS px per design px) on load and resize, plus animation timings from config.
export function initScale() {
  const root = document.documentElement;
  // Installed on iPhone, innerHeight leaves out the status-bar strip (e.g. 793 of 852) while the page is drawn full screen,
  // so use the real screen height there. Everything is sized from it, which keeps the layout centered and filling the screen.
  const standalone = navigator.standalone === true;   // iOS home-screen app only (Android reports the right height)
  const apply = () => {
    const w = innerWidth;
    const h = standalone && innerWidth < 560 ? Math.max(innerHeight, Math.min(screen.height, screen.width * 2.4)) : innerHeight;
    const u = Math.min(w / DESIGN.width, h / DESIGN.height);
    root.style.setProperty('--u', `${u}px`);
    root.style.setProperty('--app-h', `${h}px`);
    // Notch / Dynamic Island: --st = how far (in design px) to push content down so it clears the status bar; --pk shrinks the mode panels to make room.
    const probe = Object.assign(document.createElement('div'), {});
    probe.style.cssText = 'position:fixed;top:0;visibility:hidden;padding-top:env(safe-area-inset-top)';
    document.body.append(probe);
    const st = (parseFloat(getComputedStyle(probe).paddingTop) || 0) / u * 0.64;
    probe.remove();
    root.style.setProperty('--st', st.toFixed(2));
    root.style.setProperty('--pk', (1 - st / 235).toFixed(3));
  };
  apply();
  addEventListener('resize', apply);
  addEventListener('orientationchange', () => setTimeout(apply, 200));
  root.style.setProperty('--nav-ms', `${ANIM.navMs}ms`);
  root.style.setProperty('--modal-ms', `${ANIM.modalMs}ms`);
  root.style.setProperty('--btn-ms', `${ANIM.buttonMs}ms`);
  root.style.setProperty('--menu-hint-ms', `${ANIM.menuHintMs}ms`);
  root.style.setProperty('--pulse-ms', `${ANIM.matchPulseMs}ms`);
  root.style.setProperty('--shake-ms', `${ANIM.wrongShakeMs}ms`);
  root.style.setProperty('--swap-ms', `${ANIM.cardSwapMs}ms`);
}
