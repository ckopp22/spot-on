// Every tunable number for Spot That lives here (MDD section 2).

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
  looks: { owned: ['rim-gray', 'bg-sun'], equipped: { rim: 'rim-gray', bg: 'bg-sun' } },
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
  ringRadius: 0.64,
  baseSize: 0.48,
  scaleMin: 0.82,
  scaleMax: 1.3,
  jitter: 0.05,
  relaxPasses: 30,
  edgeLimit: 0.90,        // objects stay inside this distance from the center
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
  missTimerMs: 5000,         // also taken off the card's timer on a wrong tap (when a time limit is set)
  skipPauseMs: 1900,         // card shows greyed out, answer enlarged, after its timer expires
  lowTimeMs: 3000,           // chip turns red below this
};

// Survivor mode (MDD section 6).
export const SURVIVOR = {
  startMs: 25000,            // ring length at the first card
  stepMs: 5000,              // ring shortens by this every `stepEvery` cleared cards
  stepEvery: 5,
  floorMs: 5000,
  missTimerMs: 5000,         // a wrong tap takes this much off the card's ring
  lives: 1,                  // SURVIVOR_LIVES: empty rings allowed before the run ends
  endDelayMs: 2100,         // pause on the mistake before Results
  sadDelayMs: 250,           // sad tones start this long after the wrong-tap buzz
  skipPauseMs: 1900,         // greyed-out pause (answer enlarged) when the ring runs out but a life remains
};

// 1v1 mode (MDD section 6). Cards per round and time limit come from Settings.
export const VERSUS = {
  lockMs: 1000,              // a wrong tap locks only that player's side
  timeoutPauseMs: 1900,      // greyed-out pause when a card's time runs out
  suddenDeathMs: 900,        // how long the SUDDEN DEATH banner pauses the deal
  labels: { p1: 'Player 1', p2: 'Player 2' },
};

// Shop prices (MDD section 8). Object prices are baked into data/items.json by tools/build-items.mjs.
export const PRICES = { common: 20, rare: 50, epic: 100, mystery: 40, rim: 60, bg: 80 };

export const ECONOMY = {
  free: { coins: 100, intervalMs: 4 * 60 * 60 * 1000 },   // free reward every 4 hours
  versus: { perPoint: 1, finishBonus: 5, cap: 25 },
  survivor: { perCard: 1, bonusEvery: 10, bonus: 5 },
  solo: { perMatch: 1, perfectBonus: 5, fastAvgMs: 3000, fastBonus: 3 },
};

export const RESULTS = { countUpMs: 800 };

export const ANIM = {
  buttonMs: 80,
  menuHintMs: 7500,          // main menu: each mode panel swells in turn; this is the length of one full loop over the 3 panels
  navMs: 200,
  modalMs: 220,
  matchPulseMs: 300,
  flyToPileMs: 450,          // 1v1: the winner's old card flies to the scoreboard
  moveUpMs: 400,             // Solo/Survivor: bottom card slides up to the top
  wrongShakeMs: 350,
  cardSwapMs: 250,
  coinFlyMs: 600,
  coinFlyArcPx: 60,          // how high the coin arcs (design px)
};

export const UI = {
  freeTag: 'Free',
  toastMs: 2500,
  burstParticles: 14,        // coin burst on the free reward (max 40, MDD section 12)
  navButtons: ['customize', 'home', 'shop'],
};

// Cosmetic looks (MDD section 11). Purely visual. First entry of each list is the free default.
export const LOOKS = {
  rims: [
    { id: 'rim-gray',  name: 'Classic',    color: '#F2F2F2', price: 0 },      // card colours: the whole card face (ids kept for saves)
    { id: 'rim-gold',  name: 'Gold',       color: '#FFD84D', price: PRICES.rim },
    { id: 'rim-pink',  name: 'Candy pink', color: '#FFB3DA', price: PRICES.rim },
    { id: 'rim-green', name: 'Neon green', color: '#8CF5A6', price: PRICES.rim },
    { id: 'rim-wood',  name: 'Wood',       color: '#D2A66A', price: PRICES.rim },
  ],
  backgrounds: [
    { id: 'bg-sun',    name: 'Sunburst',  top: '#FFD95A', bottom: '#F59A1B', price: 0 },
    { id: 'bg-sky',    name: 'Sky',       top: '#14DAFF', bottom: '#4A5CFF', price: PRICES.bg },
    { id: 'bg-sunset', name: 'Sunset',    top: '#FFB347', bottom: '#B53A8F', price: PRICES.bg },
    { id: 'bg-night',  name: 'Night sky', top: '#27388F', bottom: '#0A0F2E', price: PRICES.bg },
    { id: 'bg-mint',   name: 'Mint',      top: '#7DF2C8', bottom: '#2BAA9A', price: PRICES.bg },
    { id: 'bg-lava',   name: 'Lava',      top: '#FF6A2B', bottom: '#6A0F1F', price: PRICES.bg },
  ],
};

// How strongly a themed deck's accent colour tints the rim, background and pile (Classic is never tinted).
export const TINT = { rim: 0.45, bg: 0.25, pile: 0.3 };

// Deck match effects: glyphs thrown from the matched object (MDD sections 10 and 12).
export const EFFECTS = {
  particles: 14,             // per match (max 40)
  maxParticles: 40,
  ms: 900,
  glyphs: { sparkles: ['✨', '⭐'], leaves: ['🍂', '🍃'], streamers: ['🎊', '🎉'], snowflakes: ['❄️'], stars: ['⭐', '✨'], paws: ['🐾'] },
  falling: ['leaves', 'streamers', 'snowflakes'],   // these drift downward
  confetti: { particles: 40, ms: 1200, colors: ['#ff4d6d', '#ffd23f', '#3ddc84', '#4cc9f0', '#b388ff', '#ff9f1c'] },
};

export const SHOP = { seasonalDeck: 'christmas', seasonalMonth: 11 };   // Dec badge on Christmas

export const LEADERBOARD = { maxEntries: 10 };

// Art: switch to true once real .webp art exists in assets/items (MDD section 15). Until then emoji are shown.
export const ART = { enabled: false };
// How big object art looks on a card, per deck (1 = full slot). Silly's art is drawn a little small, the rest a little large.
export const ART_SCALE = { default: 0.94, silly: 1.06 };

// Sound effects (MDD section 12), built from oscillators. Note: f Hz, to = slide target Hz, t = start (s),
// d = duration (s), type = wave, vol = 0..1 relative to master.
const note = (f, t, d, type = 'triangle', vol = 1, to) => ({ f, t, d, type, vol, to });
export const AUDIO = { master: 0.22, attackS: 0.005 };
// Referee whistle: two close pitches alternating quickly give the trill, with a high pea-whistle tone.
const whistle = (len) => Array.from({ length: Math.round(len / 0.04) }, (_, i) => note(i % 2 ? 3100 : 2750, i * 0.04, 0.06, 'sine', 0.75));
export const SFX = {
  click:  [note(700, 0, 0.04, 'square', 0.35)],
  match:  [note(660, 0, 0.09), note(990, 0.08, 0.16)],                           // bright rising two-note chime
  wrong:  [note(120, 0, 0.28, 'sawtooth', 0.7, 70)],                              // low buzz
  swap:   [note(300, 0, 0.16, 'sine', 0.35, 900)],                                // short whoosh
  count:  [note(660, 0, 0.16, 'triangle', 1), note(1320, 0, 0.1, 'sine', 0.3)],     // 3, 2, 1 beep
  go:     whistle(0.5),                                                           // referee whistle at GO
  tick:   [note(1200, 0, 0.03, 'square', 0.3)],                                   // last 3 seconds
  coin:   [note(1320, 0, 0.1, 'sine', 0.8), note(1760, 0.07, 0.2, 'sine', 0.8)],  // pitch rises with the streak
  win:    [note(523, 0, 0.12), note(659, 0.12, 0.12), note(784, 0.24, 0.12), note(1047, 0.36, 0.4)],
  over:   [note(440, 0, 0.22), note(370, 0.22, 0.22), note(311, 0.44, 0.22), note(247, 0.66, 0.45)],
  unlock: [note(1568, 0, 0.08, 'sine', 0.6), note(2093, 0.06, 0.08, 'sine', 0.6), note(1568, 0.12, 0.08, 'sine', 0.6),
           note(523, 0.2, 0.12), note(659, 0.32, 0.12), note(784, 0.44, 0.12), note(1047, 0.56, 0.4)],
};
export const COIN_SOUND = { semitonesPerStreak: 1, maxSemitones: 12 };

// Vibration patterns in ms (best effort; iPhone Safari ignores them).
export const HAPTICS = { match: 15, wrong: 60, win: [30, 30, 60], over: 120, unlock: [30, 30, 60] };

// Secret title-screen tap: SECRET.taps quick taps on the logo give SECRET.coins.
export const SECRET = { taps: 10, gapMs: 1500, coins: 1000 };

// Kopp Studios splash on app open: time on screen before it fades, in ms.
export const INTRO = { ms: 1500, fadeMs: 300 };

// Coin splash animation (free reward, secret tap): sizes in design px, times in ms.
export const SPLASH = { count: 28, spread: 170, rise: 260, fall: 520, ms: 1200, delayMs: 250 };
