// Every tunable number for Spot On lives here (MDD section 2).

export const DESIGN = { width: 393, height: 852 };      // design phone, CSS px

export const SAVE = {
  key: 'spoton.save',
  backupKey: 'spoton.save.bak',
  version: 1,
  debounceMs: 300,
};

export const START = {
  coins: 100,
  name: 'Player',
  avatarItemId: 'classic-robot',
  activeDeck: 'classic',
  settings: { cardsPerRound: 15, timeLimit: 30, vibration: true, sound: true }, // timeLimit 0 = None
  looks: { owned: ['rim-gray', 'bg-sky'], equipped: { rim: 'rim-gray', bg: 'bg-sky' } },
};

export const SETTINGS_OPTIONS = {
  cardsPerRound: [10, 15, 30, 60],
  timeLimit: [0, 10, 30, 60],                           // 0 = None
};

export const PROFILE = { nameMax: 12 };

// Deck order by number of unlocked objects (largest that fits wins). MDD section 5.
export const DECK_ORDERS = [
  { minObjects: 57, n: 7 },
  { minObjects: 31, n: 5 },
  { minObjects: 13, n: 3 },
];

// Object placement on a card (all in units of card radius R). MDD section 5.
export const LAYOUT = {
  ringRadius: 0.60,
  baseSize: 0.34,
  scaleMin: 0.8,
  scaleMax: 1.2,
  jitter: 0.05,
  relaxPasses: 30,
  edgeLimit: 0.82,        // objects stay inside this distance from the center
  collideFactor: 0.5,     // collision radius = size * factor
  gap: 0.01,              // minimum gap between objects
};

export const HIT = { radiusFactor: 0.45 };              // hit radius = 0.45 * object size

export const GAME = {
  cardDiameterRatio: 0.91,    // card width / screen width
  missLockMs: 1000,
  swapDelayMs: 250,
  testPageCardsToWin: 10,
};

// Solo mode (MDD section 6). Time limit and cards per round come from Settings.
export const SOLO = {
  countdownFrom: 3,
  countdownStepMs: 700,
  goMs: 500,                 // how long "GO!" shows
  missPenaltyMs: 2000,       // added to total time on a wrong tap
  skipPauseMs: 450,          // card shows greyed out after its timer expires
  lowTimeMs: 3000,           // chip turns red below this
};

// Survivor mode (MDD section 6).
export const SURVIVOR = {
  startMs: 5000,             // ring length at the first card
  stepMs: 100,               // ring shortens by this per cleared card
  floorMs: 1500,
  lives: 1,                  // SURVIVOR_LIVES: wrong taps / empty rings allowed before the run ends
  endDelayMs: 900,           // pause on the mistake before Results
  skipPauseMs: 450,          // greyed-out pause when the ring runs out but a life remains
};

// 1v1 mode (MDD section 6). Cards per round and time limit come from Settings.
export const VERSUS = {
  lockMs: 1000,              // a wrong tap locks only that player's side
  timeoutPauseMs: 450,       // greyed-out pause when a card's time runs out
  suddenDeathMs: 900,        // how long the SUDDEN DEATH banner pauses the deal
  labels: { p1: 'Player 1', p2: 'Player 2' },
};

export const ECONOMY = {
  free: { coins: 25, intervalMs: 4 * 60 * 60 * 1000 },   // free reward every 4 hours
  versus: { perPoint: 1, finishBonus: 5, cap: 25 },
  survivor: { perCard: 1, bonusEvery: 10, bonus: 5 },
  solo: { perMatch: 1, perfectBonus: 5, fastAvgMs: 3000, fastBonus: 3 },
};

export const RESULTS = { countUpMs: 800 };

export const ANIM = {
  buttonMs: 80,
  navMs: 200,
  modalMs: 220,
  matchPulseMs: 300,
  wrongShakeMs: 350,
  cardSwapMs: 250,
};

export const UI = {
  freeTag: 'Free',
  toastMs: 2500,
  burstParticles: 14,        // coin burst on the free reward (max 40, MDD section 12)
  navButtons: ['customize', 'home', 'leaderboard', 'shop'],
};
