import { setSoundEnabled, unlockAudio, play } from './audio.js';
import { setVibrationEnabled } from './haptics.js';

// Wires the Sound and Vibration settings and the global button click. Call once per page.
export function initFeedback(store) {
  const apply = () => {
    const s = store.get().settings;
    setSoundEnabled(s.sound);
    setVibrationEnabled(s.vibration);
  };
  apply();
  store.subscribe(apply);
  // First tap unlocks audio (iOS), and every button press clicks.
  document.addEventListener('pointerdown', (e) => {
    unlockAudio();
    if (e.target.closest?.('button')) play('click');
  }, true);
}
