// Builds data/decks.json and data/items.json. Run: node tools/build-items.mjs
// Emoji are placeholders until real art exists (MDD section 15). Prices come from js/config.js.
import { writeFileSync } from 'node:fs';
import { PRICES } from '../js/config.js';

const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const cap = (s) => s[0].toUpperCase() + s.slice(1);
const price = { base: 0, common: PRICES.common, rare: PRICES.rare, epic: PRICES.epic };
const pairs = (str) => str.split('|').map((p) => { const i = p.lastIndexOf(' '); return [p.slice(0, i), p.slice(i + 1)]; });

const base = {
  classic: pairs('robot 🤖|backpack 🎒|delivery van 🚚|skateboard 🛹|traffic cone 🚧|sneaker 👟|TV remote 📟|lipstick 💄|speaker 🔊|rubber duck 🦆|soccer ball ⚽|light bulb 💡|armchair 🛋️|umbrella ☂️|paint bucket 🪣|megaphone 📣|pencil ✏️|basketball 🏀|cheese 🧀|maple leaf 🍁|game controller 🎮|wooden spoon 🥄|key 🔑|scissors ✂️|clock 🕒|camera 📷|headphones 🎧|guitar 🎸|balloon 🎈|cupcake 🧁|donut 🍩|pizza slice 🍕|apple 🍎|banana 🍌|hammer 🔨|wrench 🔧|flashlight 🔦|magnifying glass 🔍|bicycle 🚲|kite 🪁|teapot 🫖|mug ☕|glasses 👓|hat 🧢|sock 🧦|crown 👑|diamond 💎|rocket 🚀|anchor ⚓|bell 🔔|candle 🕯️|envelope ✉️|book 📕|globe 🌍|lock 🔒|trophy 🏆|paper airplane 🛩️'),
  camping: pairs("tent ⛺|campfire 🔥|marshmallow on a stick 🍡|sleeping bag 🛌|camping lantern 🏮|compass 🧭|hiking boot 🥾|canoe 🛶|paddle 🥏|fishing rod 🎣|fish 🐟|pine tree 🌲|mountain ⛰️|pocket knife 🔪|binoculars 🔭|thermos 🍶|camp stove 🍳|hatchet 🪓|rope 🪢|trail map 🗺️|bear 🐻|raccoon 🦝|owl 🦉|firewood 🪵|s'mores 🍫|canteen 🧴|hammock 🏝️|camper van 🚐|walking stick 🦯|log cabin 🛖|mosquito 🦟"),
  sports: pairs('football 🏈|baseball ⚾|baseball bat 🏏|baseball glove 🧤|basketball hoop 🥅|tennis racket 🏸|tennis ball 🎾|golf club 🏌️|golf ball ⛳|hockey stick 🏒|hockey puck 🥏|boxing glove 🥊|bowling ball 🎳|running shoe 👟|whistle 📯|gold medal 🏅|stopwatch ⏱️|jersey 👕|helmet ⛑️|volleyball 🏐|surfboard 🏄|skis 🎿|ice skate ⛸️|dumbbell 🏋️|archery target 🎯|ping pong paddle 🏓|shuttlecock 🪶|swim goggles 🥽|cleat 🥾|soccer ball ⚽|basketball 🏀'),
  christmas: pairs('Christmas tree 🎄|star ⭐|ornament 🔮|candy cane 🍬|stocking 🧦|present 🎁|wreath 💐|Santa hat 🎅|snowman ⛄|reindeer 🦌|sleigh 🛷|gingerbread man 🍪|gingerbread house 🏠|bell 🔔|candle 🕯️|holly 🌿|mistletoe 🍃|snowflake ❄️|mittens 🧤|scarf 🧣|hot cocoa ☕|fireplace 🔥|elf hat 🧝|nutcracker 💂|angel 👼|manger 🐑|string lights 💡|milk and cookies 🥛|polar bear 🐻‍❄️|poinsettia 🌺|toy train 🚂'),
  space: pairs('astronaut 🧑‍🚀|astronaut helmet ⛑️|rocket 🚀|Saturn 🪐|Earth 🌍|Moon 🌙|Sun ☀️|comet ☄️|UFO 🛸|alien 👽|satellite 🛰️|space shuttle 🛩️|Mars rover 🚙|telescope 🔭|space station 🏢|meteor 🌠|galaxy 🌌|Mars 🔴|Jupiter 🟠|Neptune 🔵|shooting star 💫|ray gun 🔫|flag on the Moon 🚩|launch tower 🗼|space food tube 🧃|constellation ✨|asteroid 🪨|nebula 🌫️|space dog 🐕|jetpack 🎒|black hole ⚫'),
  animals: pairs('lion 🦁|elephant 🐘|giraffe 🦒|zebra 🦓|monkey 🐒|panda 🐼|koala 🐨|kangaroo 🦘|fox 🦊|wolf 🐺|rabbit 🐰|frog 🐸|turtle 🐢|parrot 🦜|flamingo 🦩|dolphin 🐬|whale 🐳|octopus 🐙|shark 🦈|crab 🦀|butterfly 🦋|bee 🐝|ladybug 🐞|snail 🐌|snake 🐍|hedgehog 🦔|pig 🐷|cow 🐮|sloth 🦥|tiger 🐯|penguin 🐧'),
};
const classicUnlock = [
  ['ice cream cone','🍦','common'],['popcorn','🍿','common'],['cookie','🍪','common'],['lollipop','🍭','common'],
  ['sunglasses','🕶️','common'],['wristwatch','⌚','common'],['paintbrush','🖌️','common'],['microphone','🎤','common'],
  ['drum','🥁','common'],['trumpet','🎺','common'],['yo-yo','🪀','common'],['rubber boot','🥾','common'],
  ['bowling pin','🎳','rare'],['dice','🎲','rare'],['chess knight','♞','rare'],['lantern','🏮','rare'],
  ['compass','🧭','rare'],['hourglass','⏳','rare'],['treasure chest','🧰','epic'],['top hat','🎩','epic'],
  ['magic wand','🪄','epic'],['piggy bank','🐷','epic'],['toaster','🍞','rare'],['roller skate','🛼','rare'],
];
// Themed decks: 26 bonus objects each (14 common, 8 rare, 4 epic). Ids stay `<deck>-bonus-NN` so saves keep working.
const bonus = {
  camping: pairs('sunrise 🌅|starry night 🌃|moon 🌙|shooting star 🌠|rain cloud 🌧️|rainbow 🌈|lightning ⚡|deer 🦌|squirrel 🐿️|frog 🐸|butterfly 🦋|beetle 🪲|mushroom 🍄|acorn 🌰|leaf 🍃|daisy 🌼|cactus 🌵|wave 🌊|guitar 🎸|backpack 🎒|sunglasses 🕶️|hot dog 🌭|corn 🌽|water drop 💧|first aid kit 🧰|ranger hat 🤠'),
  sports: pairs('trophy 🏆|silver medal 🥈|bronze medal 🥉|first place 🥇|checkered flag 🏁|racing car 🏎️|motorcycle 🏍️|cyclist 🚴|swimmer 🏊|rugby ball 🏉|lacrosse stick 🥍|martial arts uniform 🥋|fencer 🤺|horse racing 🏇|wrestlers 🤼|gymnast 🤸|handball player 🤾|water polo 🤽|rock climber 🧗|skateboard 🛹|roller skate 🛼|sled 🛷|curling stone 🥌|billiard ball 🎱|cheer megaphone 📣|sports drink 🥤'),
  christmas: pairs('Mrs Claus 🤶|fireworks 🎆|sparkler 🎇|ribbon 🎀|party popper 🎉|confetti ball 🎊|balloon 🎈|shopping bags 🛍️|chocolate 🍫|lollipop 🍭|pie 🥧|roast turkey 🍗|cake 🎂|juice box 🧃|mailbox 📬|envelope ✉️|music note 🎵|carols 🎶|ice skate ⛸️|snowboard 🏂|snowy mountain 🏔️|cozy house 🏡|woolly cap 🧢|penguin 🐧|owl 🦉|evergreen 🌲'),
  space: pairs('Venus 🟡|Mercury 🟤|Uranus 🟣|glowing star 🌟|new moon 🌑|full moon 🌕|half moon 🌗|sunrise 🌅|sun face 🌞|moon face 🌝|Earth Asia 🌏|spiral storm 🌀|satellite dish 📡|radio 📻|control panel 🎛️|robot 🤖|microscope 🔬|atom ⚛️|DNA 🧬|magnet 🧲|battery 🔋|light bulb 💡|rocket fire 🔥|space fireworks 🎆|moon rock 💎|pixel alien 👾'),
  animals: pairs('dog 🐶|cat 🐱|mouse 🐭|hamster 🐹|bear 🐻|horse 🐴|unicorn 🦄|chicken 🐔|duck 🦆|owl 🦉|eagle 🦅|bat 🦇|gorilla 🦍|camel 🐫|rhino 🦏|hippo 🦛|crocodile 🐊|lizard 🦎|dragon 🐉|fish 🐟|tropical fish 🐠|squid 🦑|lobster 🦞|spider 🕷️|scorpion 🦂|swan 🦢'),
};
const bonusRarity = (i) => (i < 14 ? 'common' : i < 22 ? 'rare' : 'epic');

const decks = [
  { id: 'classic',   name: 'Classic',   price: 0,   accent: '#1F63F0', effect: 'sparkles',   baseCount: 57 },
  { id: 'camping',   name: 'Camping',   price: 300, accent: '#2E9E4F', effect: 'leaves',     baseCount: 31 },
  { id: 'sports',    name: 'Sports',    price: 300, accent: '#FF7A1A', effect: 'streamers',  baseCount: 31 },
  { id: 'christmas', name: 'Christmas', price: 300, accent: '#D62F3A', effect: 'snowflakes', baseCount: 31 },
  { id: 'space',     name: 'Space',     price: 400, accent: '#5B3FD6', effect: 'stars',      baseCount: 31 },
  { id: 'animals',   name: 'Animals',   price: 400, accent: '#FFB22C', effect: 'paws',       baseCount: 31 },
];

const item = (deck, id, name, emoji, rarity) => ({
  id: `${deck}-${id}`, name, deck, rarity, price: price[rarity],
  file: `assets/items/${deck}/${deck}-${id}.webp`, emoji,
});

const items = [];
for (const d of decks) {
  if (base[d.id].length !== d.baseCount) throw new Error(`${d.id} base count ${base[d.id].length}`);
  base[d.id].forEach(([n, e]) => items.push(item(d.id, slug(n), cap(n), e, 'base')));
  if (d.id === 'classic') classicUnlock.forEach(([n, e, r]) => items.push(item('classic', slug(n), cap(n), e, r)));
  else {
    if (bonus[d.id].length !== 26) throw new Error(`${d.id} needs 26 bonus objects`);
    bonus[d.id].forEach(([n, e], i) => items.push(item(d.id, `bonus-${String(i + 1).padStart(2, '0')}`, cap(n), e, bonusRarity(i))));
  }
}

// Sanity: every object inside a deck needs its own emoji, name and id so two cards never look alike.
for (const d of decks) {
  const mine = items.filter((i) => i.deck === d.id);
  if (new Set(mine.map((i) => i.emoji)).size !== mine.length) throw new Error(`${d.id}: duplicate emoji`);
  if (new Set(mine.map((i) => i.id)).size !== mine.length) throw new Error(`${d.id}: duplicate id`);
  if (new Set(mine.map((i) => i.name)).size !== mine.length) throw new Error(`${d.id}: duplicate name`);
}

writeFileSync('data/items.json', JSON.stringify(items, null, 1));
writeFileSync('data/decks.json', JSON.stringify(decks, null, 1));
console.log(`items: ${items.length}, decks: ${decks.length}`);
