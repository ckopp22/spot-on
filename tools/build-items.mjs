// Builds data/decks.json and data/items.json. Run: node tools/build-items.mjs
// Milestone 1 ships the Classic deck (57 base + 24 unlockable) with emoji placeholders.
import { writeFileSync } from 'node:fs';

const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const base = [
  ['robot','🤖'],['backpack','🎒'],['delivery van','🚚'],['skateboard','🛹'],['traffic cone','🚧'],
  ['sneaker','👟'],['TV remote','📟'],['lipstick','💄'],['speaker','🔊'],['rubber duck','🦆'],
  ['soccer ball','⚽'],['light bulb','💡'],['armchair','🛋️'],['umbrella','☂️'],['paint bucket','🪣'],
  ['megaphone','📣'],['pencil','✏️'],['basketball','🏀'],['cheese','🧀'],['maple leaf','🍁'],
  ['game controller','🎮'],['wooden spoon','🥄'],['key','🔑'],['scissors','✂️'],['clock','🕒'],
  ['camera','📷'],['headphones','🎧'],['guitar','🎸'],['balloon','🎈'],['cupcake','🧁'],
  ['donut','🍩'],['pizza slice','🍕'],['apple','🍎'],['banana','🍌'],['hammer','🔨'],
  ['wrench','🔧'],['flashlight','🔦'],['magnifying glass','🔍'],['bicycle','🚲'],['kite','🪁'],
  ['teapot','🫖'],['mug','☕'],['glasses','👓'],['hat','🧢'],['sock','🧦'],
  ['crown','👑'],['diamond','💎'],['rocket','🚀'],['anchor','⚓'],['bell','🔔'],
  ['candle','🕯️'],['envelope','✉️'],['book','📕'],['globe','🌍'],['lock','🔒'],
  ['trophy','🏆'],['paper airplane','🛩️'],
];
// [name, emoji, rarity]
const unlock = [
  ['ice cream cone','🍦','common'],['popcorn','🍿','common'],['cookie','🍪','common'],['lollipop','🍭','common'],
  ['sunglasses','🕶️','common'],['wristwatch','⌚','common'],['paintbrush','🖌️','common'],['microphone','🎤','common'],
  ['drum','🥁','common'],['trumpet','🎺','common'],['yo-yo','🪀','common'],['rubber boot','🥾','common'],
  ['bowling pin','🎳','rare'],['dice','🎲','rare'],['chess knight','♞','rare'],['lantern','🏮','rare'],
  ['compass','🧭','rare'],['hourglass','⏳','rare'],['treasure chest','🧰','epic'],['top hat','🎩','epic'],
  ['magic wand','🪄','epic'],['piggy bank','🐷','epic'],['toaster','🍞','rare'],['roller skate','🛼','rare'],
];
const price = { base: 0, common: 20, rare: 50, epic: 100 };

if (base.length !== 57 || unlock.length !== 24) throw new Error('Classic must be 57 + 24');

const item = (deck, name, emoji, rarity) => ({
  id: `${deck}-${slug(name)}`, name: name[0].toUpperCase() + name.slice(1), deck, rarity,
  price: price[rarity], file: `assets/items/${deck}/${deck}-${slug(name)}.webp`, emoji,
});
const items = [
  ...base.map(([n, e]) => item('classic', n, e, 'base')),
  ...unlock.map(([n, e, r]) => item('classic', n, e, r)),
];

const decks = [
  { id: 'classic',   name: 'Classic',   price: 0,   accent: '#1F63F0', effect: 'sparkles',   baseCount: 57 },
  { id: 'camping',   name: 'Camping',   price: 300, accent: '#2E9E4F', effect: 'leaves',     baseCount: 31 },
  { id: 'sports',    name: 'Sports',    price: 300, accent: '#FF7A1A', effect: 'streamers',  baseCount: 31 },
  { id: 'christmas', name: 'Christmas', price: 300, accent: '#D62F3A', effect: 'snowflakes', baseCount: 31 },
  { id: 'space',     name: 'Space',     price: 400, accent: '#5B3FD6', effect: 'stars',      baseCount: 31 },
  { id: 'animals',   name: 'Animals',   price: 400, accent: '#FFB22C', effect: 'paws',       baseCount: 31 },
];

writeFileSync('data/items.json', JSON.stringify(items, null, 1));
writeFileSync('data/decks.json', JSON.stringify(decks, null, 1));
console.log(`items: ${items.length}, decks: ${decks.length}`);
