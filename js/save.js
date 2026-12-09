import { SAVE, START } from './config.js';

// Pure save logic: works in the browser and under node (storage is injected).

export function defaultSave(startItemIds) {
  return {
    version: SAVE.version,
    coins: START.coins,                                   // welcome gift
    profile: { name: START.name, avatarItemId: START.avatarItemId },
    settings: { ...START.settings },
    activeDeck: START.activeDeck,
    unlockedDecks: [START.activeDeck],
    unlockedItems: [...startItemIds],
    looks: JSON.parse(JSON.stringify(START.looks)),
    bests: { survivor: {} },
    leaderboards: {},
    stats: { gamesPlayed: 0, totalMatches: 0, totalCoinsEarned: 0 },
    lastFreeClaim: 0,
    seenItems: [],
  };
}

// One function per old version: MIGRATIONS[v] upgrades a version-v save to v+1.
const MIGRATIONS = {};

export function migrate(save, migrations = MIGRATIONS, target = SAVE.version) {
  while (save.version < target) {
    const step = migrations[save.version];
    if (!step) throw new Error(`No migration from version ${save.version}`);
    save = { ...step(save), version: save.version + 1 };
  }
  return save;
}

// Fill in anything missing from defaults, keeping saved values.
function merge(defaults, saved) {
  if (Array.isArray(defaults) || typeof defaults !== 'object' || defaults === null) {
    return typeof saved === typeof defaults && saved !== undefined ? saved : defaults;
  }
  if (typeof saved !== 'object' || saved === null || Array.isArray(saved)) return defaults;
  const out = { ...saved };
  for (const k of Object.keys(defaults)) out[k] = k in saved ? merge(defaults[k], saved[k]) : defaults[k];
  return out;
}

export function validateImport(obj) {
  return !!obj && typeof obj === 'object' && Number.isFinite(obj.version) && obj.version >= 1
    && obj.version <= SAVE.version && Number.isFinite(obj.coins) && obj.coins >= 0
    && !!obj.settings && typeof obj.settings === 'object';
}

export function createStore({ storage, startItemIds, setTimer = setTimeout, clearTimer = clearTimeout }) {
  const listeners = new Set();
  let data;
  let timer = null;
  let notice = null;

  function load() {
    const fresh = () => defaultSave(startItemIds);
    let raw = null;
    try { raw = storage.getItem(SAVE.key); } catch { /* storage blocked */ }
    if (raw == null) return fresh();
    try {
      const parsed = JSON.parse(raw);
      if (!validateImport(parsed)) throw new Error('invalid save');
      return merge(fresh(), migrate(parsed));
    } catch {
      try { storage.setItem(SAVE.backupKey, raw); } catch { /* ignore */ }
      notice = 'Save file was damaged. Started fresh (old copy kept).';
      return fresh();
    }
  }
  data = load();

  function flush() {
    if (timer) { clearTimer(timer); timer = null; }
    try { storage.setItem(SAVE.key, JSON.stringify(data)); } catch { /* ignore */ }
  }
  function schedule() {
    if (timer) clearTimer(timer);
    timer = setTimer(flush, SAVE.debounceMs);
  }

  return {
    get: () => data,
    get notice() { return notice; },
    update(fn) { fn(data); schedule(); listeners.forEach((l) => l(data)); },
    replace(next) { data = merge(defaultSave(startItemIds), migrate(next)); flush(); listeners.forEach((l) => l(data)); },
    reset() { data = defaultSave(startItemIds); flush(); listeners.forEach((l) => l(data)); },
    subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); },
    flush,
    exportJson: () => JSON.stringify(data, null, 2),
  };
}
