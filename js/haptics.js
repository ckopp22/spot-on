import { HAPTICS } from './config.js';

// Vibration, best effort: iPhone Safari ignores navigator.vibrate. The Vibration setting turns it off.
let enabled = true;
export const setVibrationEnabled = (v) => { enabled = !!v; };

export function vibrate(name) {
  const pattern = HAPTICS[name];
  if (!enabled || pattern === undefined) return false;
  if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') return false;
  return navigator.vibrate(pattern);
}
