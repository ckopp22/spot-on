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
// Glossy deck: original vector art (js/art/svg-art.js). Key = SVG_ART key, emoji = fallback only.
const glossy = pairs('star ⭐|heart ❤️|leaf 🍃|four-leaf clover 🍀|bird 🐦|car 🚗|sun 🌞|moon 🌙|cloud ☁️|flower 🌸|butterfly 🦋|fish 🐟|cat 🐱|apple 🍎|cherries 🍒|ice cream 🍦|cupcake 🧁|balloon 🎈|key 🔑|bell 🔔|crown 👑|rocket 🚀|umbrella ☂️|mushroom 🍄|rainbow 🌈|gift 🎁|light bulb 💡|diamond 💎|magnifying glass 🔍|lollipop 🍭|anchor ⚓');
const glossyKeys = ['star','heart','leaf','clover','bird','car','sun','moon','cloud','flower','butterfly','fish','cat','apple','cherries','ice-cream','cupcake','balloon','key','bell','crown','rocket','umbrella','mushroom','rainbow','gift','light-bulb','diamond','magnifier','lollipop','anchor'];
base.glossy = glossy;
// Original deck: Gemini-drawn art sliced by tools/slice-sheets.py into assets/items/original (item.art = 'img').
const originalBase = pairs('frog 🐸|watermelon 🍉|banana 🍌|penguin 🐧|carrot 🥕|owl 🦉|birthday cake 🎂|hamburger 🍔|panda 🐼|mushroom 🍄|football 🏈|teddy bear 🧸|pineapple 🍍|turtle 🐢|kite 🪁|acorn 🌰|gift 🎁|bee 🐝|apple 🍎|rubber duck 🦆|heart ❤️|soccer ball ⚽|ice cream cone 🍦|alarm clock ⏰|ladybug 🐞|tree 🌳|cheese 🧀|pizza slice 🍕|butterfly 🦋|cat 🐱|dog 🐶');
// First 26 are promoted to starting objects (see bonusRarity); the last 23 are the unlockables: 12 common, 7 rare, 4 epic.
const originalBonus = pairs('sunglasses 🕶️|lightning bolt ⚡|strawberry 🍓|red balloon 🎈|umbrella ☂️|bicycle 🚲|guitar 🎸|spider 🕷️|red car 🚗|target 🎯|dolphin 🐬|campfire 🔥|cactus 🌵|rainbow 🌈'
  + '|pirate hat 🏴‍☠️|fire truck 🚒|gold medal 🏅|compass 🧭|hourglass ⏳|windmill 🌾|microphone 🎤|high heel 👠'
  + '|diamond 💎|helicopter 🚁|steam train 🚂|treasure chest 🧰'
  + '|magnifying glass 🔍|horseshoe 🧲|paint palette 🎨|rocket 🚀|binoculars 🥽|whale 🐳|light bulb 💡|hot air balloon 🎐|chef hat 👨‍🍳|watering can 🚿|teapot 🫖|pretzel 🥨'
  + '|sailboat ⛵|chameleon 🦎|telescope 🔭|saxophone 🎷|pocket watch ⌚|anchor ⚓|skull and crossbones ☠️'
  + '|lighthouse 🗼|magic wand 🪄|crown 👑|golden key 🔑');
base.original = originalBase;
const classicUnlock = [
  ['ice cream cone','🍦','common'],['popcorn','🍿','common'],['cookie','🍪','common'],['lollipop','🍭','common'],
  ['sunglasses','🕶️','common'],['wristwatch','⌚','common'],['paintbrush','🖌️','common'],['microphone','🎤','common'],
  ['drum','🥁','common'],['trumpet','🎺','common'],['yo-yo','🪀','common'],['rubber boot','🥾','common'],
  ['bowling pin','🎳','rare'],['dice','🎲','rare'],['chess knight','♞','rare'],['lantern','🏮','rare'],
  ['compass','🧭','rare'],['hourglass','⏳','rare'],['treasure chest','🧰','epic'],['top hat','🎩','epic'],
  ['piggy bank','🐷','epic'],['toaster','🍞','rare'],['roller skate','🛼','rare'],
];
// Themed decks: 26 bonus objects each (14 common, 8 rare, 4 epic). Ids stay `<deck>-bonus-NN` so saves keep working.
const bonus = {
  camping: pairs('sunrise 🌅|starry night 🌃|moon 🌙|shooting star 🌠|rain cloud 🌧️|rainbow 🌈|lightning ⚡|deer 🦌|squirrel 🐿️|frog 🐸|butterfly 🦋|beetle 🪲|mushroom 🍄|acorn 🌰|leaf 🍃|daisy 🌼|cactus 🌵|wave 🌊|guitar 🎸|backpack 🎒|sunglasses 🕶️|hot dog 🌭|corn 🌽|water drop 💧|first aid kit 🧰|ranger hat 🤠'),
  sports: pairs('trophy 🏆|silver medal 🥈|bronze medal 🥉|first place 🥇|checkered flag 🏁|racing car 🏎️|motorcycle 🏍️|cyclist 🚴|swimmer 🏊|rugby ball 🏉|lacrosse stick 🥍|martial arts uniform 🥋|fencer 🤺|horse racing 🏇|wrestlers 🤼|gymnast 🤸|handball player 🤾|water polo 🤽|rock climber 🧗|skateboard 🛹|roller skate 🛼|sled 🛷|curling stone 🥌|billiard ball 🎱|cheer megaphone 📣|sports drink 🥤'),
  christmas: pairs('Mrs Claus 🤶|fireworks 🎆|sparkler 🎇|ribbon 🎀|party popper 🎉|confetti ball 🎊|balloon 🎈|shopping bags 🛍️|chocolate 🍫|lollipop 🍭|pie 🥧|roast turkey 🍗|cake 🎂|juice box 🧃|mailbox 📬|envelope ✉️|music note 🎵|carols 🎶|ice skate ⛸️|snowboard 🏂|snowy mountain 🏔️|cozy house 🏡|woolly cap 🧢|penguin 🐧|owl 🦉|evergreen 🌲'),
  space: pairs('Venus 🟡|Mercury 🟤|Uranus 🟣|glowing star 🌟|new moon 🌑|full moon 🌕|half moon 🌗|sunrise 🌅|sun face 🌞|moon face 🌝|Earth Asia 🌏|spiral storm 🌀|satellite dish 📡|radio 📻|control panel 🎛️|robot 🤖|microscope 🔬|atom ⚛️|DNA 🧬|magnet 🧲|battery 🔋|light bulb 💡|rocket fire 🔥|space fireworks 🎆|moon rock 💎|pixel alien 👾'),
  animals: pairs('dog 🐶|cat 🐱|mouse 🐭|hamster 🐹|bear 🐻|horse 🐴|unicorn 🦄|chicken 🐔|duck 🦆|owl 🦉|eagle 🦅|bat 🦇|gorilla 🦍|camel 🐫|rhino 🦏|hippo 🦛|crocodile 🐊|lizard 🦎|dragon 🐉|fish 🐟|tropical fish 🐠|squid 🦑|lobster 🦞|spider 🕷️|scorpion 🦂|swan 🦢'),
};
// 26 bonus objects (14 common, 8 rare, 4 epic), same order as the keys.
bonus.glossy = pairs('strawberry 🍓|banana 🍌|carrot 🥕|tulip 🌷|pine tree 🌲|house 🏠|kite 🪁|sailboat ⛵|ladybug 🐞|rubber duck 🦆|music note 🎵|lightning bolt ⚡|cookie 🍪|donut 🍩|owl 🦉|turtle 🐢|whale 🐳|hot air balloon 🎐|trophy 🏆|paint palette 🎨|camera 📷|ringed planet 🪐|treasure chest 🧰|magic wand 🪄|crystal ball 🔮|castle 🏰');
const glossyBonusKeys = ['strawberry','banana','carrot','tulip','pine-tree','house','kite','sailboat','ladybug','rubber-duck','music-note','lightning-bolt','cookie','donut','owl','turtle','whale','hot-air-balloon','trophy','paint-palette','camera','ringed-planet','treasure-chest','magic-wand','crystal-ball','castle'];
// Second batch: 23 more bonus objects per themed deck (12 common, 7 rare, 4 epic), so every deck reaches 80 objects.
bonus.camping.push(...pairs('campsite 🏕️|mountain sunrise 🌄|scarf 🧣|ball cap 🧢|sandwich 🥪|coffee ☕|canned beans 🥫|beaver 🦫|hedgehog 🦔|otter 🦦|bandage 🩹|fire extinguisher 🧯|pickup truck 🛻|thermometer 🌡️|hamburger 🍔|pancakes 🥞|bacon 🥓|pie 🥧|wolf 🐺|fox 🦊|eagle 🦅|duck 🦆|snake 🐍'));
bonus.sports.push(...pairs('snowboarder 🏂|yoga pose 🧘|rower 🚣|diving mask 🤿|running shirt 🎽|parachute 🪂|boomerang 🪃|canoe 🛶|ticket 🎫|bicycle 🚲|scooter 🛴|bow and arrow 🏹|fishing rod 🎣|skier ⛷️|runner 🏃|mountain biker 🚵|medal 🎖️|cap 🧢|sunglasses 🕶️|juice box 🧃|apple 🍎|banana 🍌|orange 🍊'));
bonus.christmas.push(...pairs('clinking glasses 🥂|champagne 🍾|walnut 🥜|orange 🍊|apple 🍎|cake slice 🍰|teapot 🫖|service bell 🛎️|scroll 📜|pinata 🪅|carousel 🎠|ferris wheel 🎡|village 🏘️|church ⛪|camel 🐪|violin 🎻|piano 🎹|accordion 🪗|drum 🥁|sparkles ✨|snow cloud 🌨️|wine 🍷|carrot 🥕'));
bonus.space.push(...pairs('test tube 🧪|flask ⚗️|laptop 💻|desktop computer 🖥️|pager 📟|joystick 🕹️|robot arm 🦾|flashlight 🔦|helicopter 🚁|airplane ✈️|ice cube 🧊|volcano 🌋|alarm clock ⏰|night city 🌃|crystal ball 🔮|star ⭐|clipboard 📋|map 🗺️|compass 🧭|hourglass ⏳|camera 📷|coin 🪙|thermometer 🌡️'));
bonus.animals.push(...pairs('bird 🐦|peacock 🦚|rooster 🐓|turkey 🦃|dove 🕊️|skunk 🦨|badger 🦡|raccoon 🦝|deer 🦌|bison 🦬|ox 🐂|sheep 🐑|goat 🐐|llama 🦙|boar 🐗|cricket 🦗|jellyfish 🪼|seal 🦭|blowfish 🐡|poodle 🐩|racehorse 🐎|black cat 🐈‍⬛|water buffalo 🐃'));
bonus.glossy.push(...pairs('pear 🍐|grapes 🍇|watermelon 🍉|lemon 🍋|pizza slice 🍕|pumpkin 🎃|cactus 🌵|frog 🐸|panda 🐼|rabbit 🐰|dog 🐶|bee 🐝|coffee mug ☕|book 📖|wall clock 🕰️|pencil ✏️|envelope ✉️|sunflower 🌻|top hat 🎩|planet Earth 🌍|wizard hat 🧙|genie lamp 🪔|unicorn 🦄'));
glossyBonusKeys.push('pear','grapes','watermelon','lemon','pizza-slice','pumpkin','cactus','frog','panda','rabbit','dog','bee','mug','book','clock','pencil','envelope','sunflower','top-hat','earth','wizard-hat','genie-lamp','unicorn');
bonus.original = originalBonus;
// Every deck starts with 57 objects (8 per card): the first 26 of the 49 extras were promoted to base (ids keep their `bonus-NN` names so saves still match).
// Silly deck: Brainrot art sliced by tools/slice-brainrot.py into assets/items/silly (item.art = 'img').
// 80 objects in sheet order; the 23 unlockables are picked below (12 common, 7 rare, 4 epic), the other 57 start unlocked.
const sillyAll = pairs('toilet 🚽|duck in boots 🦆|party capybara 🦫|screaming opossum 🦡|crying cat 😿|buff doge 🐕|sunglasses banana 🍌|screaming goat 🐐|milkshake 🥤|bowler pigeon 🕊️|rock 🪨|red bean 🔴|taco 🌮|flying toaster 🍞|pineapple pizza 🍕|winged waffle 🧇|cowboy frog 🐸|angry burger 🍔|detective axolotl 🦎|bread cat 🐈|skateboard hot dog 🌭|pizza pigeon 🐦|buff broccoli 🥦|boba alien 👽|seagull 🦅|top hat blobfish 🐡|banana cat 😹|mustache toothbrush 🪥|happy plunger 🪠|rocket snail 🐌|flying eyeball 👁️|angry fries 🍟|screaming alarm clock ⏰|knife goose 🦢|pickle in sunglasses 🥒|laser crab 🦀|snorkel shark 🦈|dancing avocado 🥑|disco sloth 🦥|goblin 👺|sad milk carton 🥛|trash raccoon 🦝|sneaker octopus 🐙|headphone flamingo 🦩|sock puppet 🧦|flying pig 🐷|dj watermelon 🍉|buff gummy bear 🧸|dabbing cactus 🌵|tutu t-rex 🦖|ufo cow 🛸|running sneaker 👟|fire chili 🌶️|sandwich ghost 👻|egg in pan 🍳|king rat 🐭|rubber chicken 🐔|screaming sandwich 🥪|flower dog 🌼|screaming bowling ball 🎳|penguin on ice 🐧|pirate cookie 🍪|dj monkey 🐵|crying onion 🧅|fire hydrant 🧯|pencil guy ✏️|balloon dog 🎈|spiral coffee ☕|melting ice cream 🍦|sad smore 🍫|toilet paper runner 🧻|sunglasses corn 🌽|happy sponge 🧽|wizard jellyfish 🪼|dumbbell lifter 🏋️|ninja carrot 🥕|caped bacon 🥓|koala lollipop 🐨|panicked alarm clock 🕰️|disguise glasses 🥸');
const sillyTier = {
  epic: ['disco sloth', 'ufo cow', 'dj monkey', 'buff doge'],
  rare: ['flying pig', 'king rat', 'sandwich ghost', 'laser crab', 'snorkel shark', 'tutu t-rex', 'goblin'],
  common: ['pirate cookie', 'wizard jellyfish', 'balloon dog', 'ninja carrot', 'caped bacon', 'koala lollipop', 'fire hydrant', 'dabbing cactus', 'rocket snail', 'flying eyeball', 'party capybara', 'cowboy frog'],
};
const sillyUnlock = [...sillyTier.common, ...sillyTier.rare, ...sillyTier.epic];
const sillyStart = sillyAll.filter(([n]) => !sillyUnlock.includes(n));
base.silly = sillyStart.slice(0, 31);
bonus.silly = [...sillyStart.slice(31), ...sillyUnlock.map((n) => sillyAll.find((p) => p[0] === n))];
// Hospital deck: art sliced by tools/slice-hospital.py into assets/items/hospital (item.art = 'img'). Same 57 start / 23 unlock split as Silly.
const hospAll = pairs('ambulance 🚑|stethoscope 🩺|first aid kit 🧰|heartbeat ❤️|thermometer 🌡️|syringe 💉|lab coat 🥼|hospital bed 🛏️|hospital 🏥|checklist 📋|bandage 🩹|rx bottle 💊|iv stand 💧|wheelchair 🦽|crutches 🦯|microscope 🔬|helicopter 🚁|otoscope 👂|face mask 😷|reflex hammer 🔨|gloves 🧤|pill bottle 🧪|pill pack 🔵|blood pressure cuff ⏱️|wristband ⌚|oxygen tank 🫁|dropper 🧫|mortar and pestle 🥣|tweezers 🥢|scissors ✂️|x-ray 🦴|scrubs 👕|stretcher 🛌|defibrillator ⚡|pulse oximeter 📟|scale ⚖️|eye chart 👁️|vial 🍼|gauze roll 🧻|biohazard bin ☣️|hospital gown 👘|dental mirror 🪞|hot water bottle 🔥|ice pack 🧊|folder 📁|flashlight 🔦|blood bag 🩸|medical tape 📼|scalpel 🔪|instrument tray 🍽️|doctor bag 👜|hearing aid 🦻|walker 🚶|braces tooth 🦷|centrifuge 🌀|skull 💀|inhaler 🌬️|medicine spoon 🥄|cough syrup 🍯|cotton swabs 🍢|tissues 🤧|eye drops 💦|hand sanitizer 🧴|pedal bin 🗑️|test tubes 🌈|surgical lamp 💡|vitals monitor 📈|pill organizer 🗓️|nurse cap 👒|knee brace 🦵|neck brace 🧣|arm sling 💪|crossed bandages ❌|cotton jar 🫙|call button 🔴|nebulizer 😮‍💨|brain clipboard 🧠|digital thermometer 📏|scrub brush 🧹|id badge 🪪');
const hospTier = {
  epic: ['helicopter', 'x-ray', 'defibrillator', 'skull'],
  rare: ['ambulance', 'microscope', 'surgical lamp', 'scalpel', 'centrifuge', 'hospital', 'brain clipboard'],
  common: ['nurse cap', 'stethoscope', 'syringe', 'wheelchair', 'crutches', 'first aid kit', 'heartbeat', 'lab coat', 'blood bag', 'oxygen tank', 'walker', 'otoscope'],
};
const hospUnlock = [...hospTier.common, ...hospTier.rare, ...hospTier.epic];
const hospStart = hospAll.filter(([n]) => !hospUnlock.includes(n));
base.hospital = hospStart.slice(0, 31);
bonus.hospital = [...hospStart.slice(31), ...hospUnlock.map((n) => hospAll.find((p) => p[0] === n))];
// Travel deck: art sliced by tools/slice-travel.py into assets/items/travel (item.art = 'img'). Same 57 start / 23 unlock split.
const travAll = pairs('sports car 🏎️|taxi 🚕|police car 🚓|fire truck 🚒|ambulance 🚑|school bus 🚌|ice cream truck 🍦|garbage truck 🗑️|mail truck 📮|semi truck 🚛|pickup truck 🛻|tow truck 🪝|cement mixer 🧱|dump truck ⛏️|monster truck 👹|camper 🏕️|bicycle 🚲|motorcycle 🏍️|scooter 🛵|kick scooter 🛴|skateboard 🛹|roller skates 🛼|unicycle 🎪|hoverboard 🦼|steam train 🚂|bullet train 🚄|subway 🚇|trolley 🚋|gondola lift 🚡|monorail 🚝|double decker bus 🚍|boxcar 🚃|cruise ship 🚢|sailboat ⛵|submarine 🤿|speedboat 🚤|tugboat 🛟|kayak 🛶|cargo ship 📦|pirate ship 🏴‍☠️|jet ski 🌊|rowboat 🚣|canoe 🪵|ferry ⛴️|riverboat 🎰|gondola 🎭|hovercraft 💨|aircraft carrier ⚓|airplane ✈️|helicopter 🚁|hot air balloon 🎈|biplane 🛩️|fighter jet 🛫|seaplane 🛬|blimp ☁️|hang glider 🦅|atv 🌄|buggy 🏜️|go kart 🏁|tractor 🚜|snowmobile ❄️|sled 🛷|golf cart ⛳|stagecoach 🐎|bulldozer 🚧|excavator 🏗️|forklift 🏭|steamroller 🛣️|crane truck 🪜|ice resurfacer 🧊|wheelbarrow 🌱|hand truck 🛒|space shuttle 🚀|moon rover 🌕|ufo 🛸|parachute 🪂|airboat 🌀|tuk tuk 🛺|chairlift 🎿|drone 🤖');
const travTier = {
  epic: ['space shuttle', 'ufo', 'fighter jet', 'monster truck'],
  rare: ['steam train', 'submarine', 'hovercraft', 'aircraft carrier', 'hot air balloon', 'moon rover', 'blimp'],
  common: ['sports car', 'fire truck', 'police car', 'school bus', 'ice cream truck', 'helicopter', 'pirate ship', 'tractor', 'excavator', 'sailboat', 'bicycle', 'double decker bus'],
};
const travUnlock = [...travTier.common, ...travTier.rare, ...travTier.epic];
const travStart = travAll.filter(([n]) => !travUnlock.includes(n));
base.travel = travStart.slice(0, 31);
bonus.travel = [...travStart.slice(31), ...travUnlock.map((n) => travAll.find((p) => p[0] === n))];
// Food deck: art sliced by tools/slice-food.py into assets/items/food (item.art = 'img'). Same 57 start / 23 unlock split.
const foodAll = pairs('burger 🍔|pizza slice 🍕|hot dog 🌭|fries 🍟|taco 🌮|chicken drumstick 🍗|sushi roll 🍣|sandwich 🥪|fried egg 🍳|bacon 🥓|pancakes 🥞|waffle 🧇|croissant 🥐|pretzel 🥨|bagel 🥯|toast 🍞|apple 🍎|banana 🍌|watermelon 🍉|strawberry 🍓|pineapple 🍍|grapes 🍇|orange 🍊|cherries 🍒|avocado 🥑|lemon 🍋|peach 🍑|kiwi 🥝|blueberries 🫐|pear 🍐|coconut 🥥|mango 🥭|carrot 🥕|broccoli 🥦|corn 🌽|tomato 🍅|eggplant 🍆|bell pepper 🫑|cucumber 🥒|onion 🧅|potato 🥔|mushroom 🍄|chili pepper 🌶️|garlic 🧄|cheese 🧀|butter 🧈|ramen 🍜|spaghetti 🍝|popcorn 🍿|chips 🛍️|nachos 🫔|burrito 🌯|dumpling 🥟|skewer 🍢|steak 🥩|tempura 🍤|cupcake 🧁|donut 🍩|chocolate bar 🍫|ice cream cone 🍦|sundae 🍨|popsicle 🍧|cake slice 🍰|pie 🥧|cookie 🍪|macarons 🍥|candy 🍬|lollipop 🍭|cotton candy ☁️|honey pot 🍯|peanut 🥜|jello 🍮|coffee ☕|soda cup 🥤|boba tea 🧋|milk carton 🥛|juice box 🧃|ketchup 🔴|mustard 🟡|salt and pepper 🧂');
const foodTier = {
  epic: ['sundae', 'cotton candy', 'sushi roll', 'steak'],
  rare: ['pie', 'macarons', 'ramen', 'dumpling', 'pancakes', 'mango', 'boba tea'],
  common: ['burger', 'pizza slice', 'taco', 'donut', 'cupcake', 'ice cream cone', 'strawberry', 'watermelon', 'popcorn', 'cookie', 'avocado', 'croissant'],
};
const foodUnlock = [...foodTier.common, ...foodTier.rare, ...foodTier.epic];
const foodStart = foodAll.filter(([n]) => !foodUnlock.includes(n));
base.food = foodStart.slice(0, 31);
bonus.food = [...foodStart.slice(31), ...foodUnlock.map((n) => foodAll.find((p) => p[0] === n))];
// Walt Disney deck: art sliced by tools/slice-disney.py into assets/items/disney (item.art = 'img'). Same 57 start / 23 unlock split.
const disAll = pairs('castle 🏰|magic wand 🪄|glass slipper 👠|pumpkin carriage 🎃|lantern 🏮|fairy 🧚|dragon 🐉|treasure chest 💰|wizard hat 🧙|spellbook 📕|wishing well ⛲|swan 🦢|ferris wheel 🎡|carousel horse 🐎|balloons 🎈|popcorn 🍿|pretzel 🥨|open book 📖|crown 👑|potion ⚗️|magic carpet 🧞|hand mirror 🪞|gingerbread house 🍪|teacup ride ☕|pirate ship 🏴‍☠️|compass 🧭|golden key 🗝️|genie lamp 🪔|shooting star 🌠|mushroom house 🍄|cottage 🏡|alarm clock ⏰|broom 🧹|crystal ball 🔮|knight helmet 🪖|sword in stone ⚔️|enchanted rose 🌹|quill 🪶|treasure map 🗺️|scepter 🔱|banner 🚩|ticket 🎟️|cotton candy 🍥|snow globe ❄️|pocket watch ⌚|puppet boy 🤥|telescope 🔭|mermaid comb 🧜|seashell 🐚|pirate hat 🦜|spyglass 🔍|lightning bolt ⚡|rainbow 🌈|diamond 💎|acorn 🌰|owl 🦉|fox 🦊|dancing bear 🐻|royal robe 🧥|jester hat 🃏|lute 🪕|harp 🎼|street lamp 💡|hot air balloon 🪂|steamboat ⛴️|steam train 🚂|stone archway 🚪|flower crown 🌸|magic bean 🌱|magic orb 🫧|shield 🛡️|roast turkey 🍗|candy apple 🍎|lollipop 🍭|top hat 🎩|drum 🥁|moon wand 🌙|stone bridge 🌉|smiling sun ☀️|poison goblet 🍷');
const disTier = {
  epic: ['castle', 'dragon', 'sword in stone', 'enchanted rose'],
  rare: ['pumpkin carriage', 'glass slipper', 'genie lamp', 'magic carpet', 'crystal ball', 'treasure chest', 'puppet boy'],
  common: ['fairy', 'magic wand', 'crown', 'spellbook', 'wizard hat', 'owl', 'fox', 'carousel horse', 'ferris wheel', 'rainbow', 'shooting star', 'lantern'],
};
const disUnlock = [...disTier.common, ...disTier.rare, ...disTier.epic];
const disStart = disAll.filter(([n]) => !disUnlock.includes(n));
base.disney = disStart.slice(0, 31);
bonus.disney = [...disStart.slice(31), ...disUnlock.map((n) => disAll.find((p) => p[0] === n))];
// Animals deck: art sliced by tools/slice-animals.py into assets/items/animals (item.art = 'img'); replaces the emoji lists above. Same 57 start / 23 unlock split.
const animAll = pairs('lion 🦁|tiger 🐯|elephant 🐘|giraffe 🦒|panda 🐼|koala 🐨|kangaroo 🦘|sea turtle 🐢|zebra 🦓|hippo 🦛|rhino 🦏|brown bear 🐻|polar bear 🐻‍❄️|gorilla 🦍|chimpanzee 🐵|sloth 🦥|fox 🦊|wolf 🐺|hedgehog 🦔|deer 🦌|moose 🫎|squirrel 🐿️|beaver 🦫|skunk 🦨|raccoon 🦝|platypus 🐾|walrus 🧊|penguin 🐧|seal 🦭|otter 🦦|shark 🦈|dolphin 🐬|orca 🐋|octopus 🐙|starfish ⭐|seahorse 🌊|crab 🦀|lobster 🦞|jellyfish 🪼|whale 🐳|camel 🐫|flamingo 🦩|peacock 🦚|eagle 🦅|owl 🦉|parrot 🦜|toucan 🐦|hummingbird 🌺|duck 🦆|swan 🦢|rooster 🐓|sheep 🐑|pig 🐷|cow 🐮|horse 🐴|cat 🐱|dog 🐶|rabbit 🐰|hamster 🐹|goat 🐐|alpaca 🦙|donkey 🫏|frog 🐸|chameleon 🦎|crocodile 🐊|iguana 🐲|snake 🐍|lemur 🐒|meerkat 🐭|cheetah 🐆|hyena 🐕|anteater 🐜|armadillo 🛡️|badger 🦡|bat 🦇|ladybug 🐞|bee 🐝|butterfly 🦋|snail 🐌|caterpillar 🐛');
const animTier = {
  epic: ['tiger', 'panda', 'orca', 'peacock'],
  rare: ['elephant', 'polar bear', 'gorilla', 'shark', 'toucan', 'eagle', 'cheetah'],
  common: ['lion', 'giraffe', 'koala', 'kangaroo', 'fox', 'wolf', 'penguin', 'dolphin', 'octopus', 'owl', 'flamingo', 'butterfly'],
};
const animUnlock = [...animTier.common, ...animTier.rare, ...animTier.epic];
const animStart = animAll.filter(([n]) => !animUnlock.includes(n));
base.animals = animStart.slice(0, 31);
bonus.animals = [...animStart.slice(31), ...animUnlock.map((n) => animAll.find((p) => p[0] === n))];
// Space deck: art sliced by tools/slice-space.py into assets/items/space (item.art = 'img'); replaces the emoji lists above. Same 57 start / 23 unlock split.
const spAll = pairs('rocket 🚀|flying saucer 🛸|astronaut 🧑‍🚀|ringed planet 🪐|flag moon 🌕|sun ☀️|mars rover 🤖|satellite 📡|telescope 🔭|binoculars 👀|green alien 👽|spiral galaxy 🌌|fireball meteor ☄️|space helmet 🪖|space shuttle ✈️|space station 🛰️|constellation ✨|blue planet 🔵|mars 🔴|asteroid 🪨|spaceship 🛩️|comet 💫|ray gun 🔫|capsule parachute 🪂|black hole ⚫|lunar lander 🛬|space food 🥫|golden record 💿|solar system mobile 🧸|earth 🌍|alien egg 🥚|robot 🦾|space glove 🧤|moon boot 👢|eclipse 🌑|nebula 🌈|radar dish 📻|space probe 📶|antenna dish 🎛️|star map 🗺️|hover bike 🏍️|tentacle alien 🐙|robot arm 🦿|jet suit 🥋|crystal 💎|solar sail ⛵|laser cannon 🔦|sparkle star 🌟|energy sword 🗡️|headset 🎧|moon buggy 🚙|space telescope 🔬|ice cream sandwich 🍦|cow abduction 🐄|hologram crystal 🔮|space dog 🐶|mercury ⚪|venus 🟡|jupiter 🟠|uranus 🟢|pluto 🟤|rover tire 🛞|sextant 📐|meteorite 🪙|launch pad 🗼|mission control 🖥️|mission patch 🏅|alien ship 👾|test tube 🧪|blaster 🔱|comms satellite 🛜|crew capsule 🚪|gold star ⭐|wrench 🔧|space backpack 🎒|swirl galaxy 🌀|crescent moon 🌙|planet flag 🚩|space compass ⏱️|rocket engine 🔥');
const spTier = {
  epic: ['black hole', 'space shuttle', 'eclipse', 'golden record'],
  rare: ['astronaut', 'ringed planet', 'mars rover', 'nebula', 'space station', 'space dog', 'cow abduction'],
  common: ['rocket', 'flying saucer', 'green alien', 'telescope', 'sun', 'spiral galaxy', 'fireball meteor', 'mars', 'earth', 'crescent moon', 'gold star', 'space helmet'],
};
const spUnlock = [...spTier.common, ...spTier.rare, ...spTier.epic];
const spStart = spAll.filter(([n]) => !spUnlock.includes(n));
base.space = spStart.slice(0, 31);
bonus.space = [...spStart.slice(31), ...spUnlock.map((n) => spAll.find((p) => p[0] === n))];
// Christmas deck: art sliced by tools/slice-christmas.py into assets/items/christmas (item.art = 'img'); replaces the emoji lists above. Same 57 start / 23 unlock split.
const xmAll = pairs('christmas tree 🎄|santa hat 🎅|stocking 🧦|gingerbread man 🍪|candy cane 🍬|bell 🔔|snowman ⛄|present 🎁|holly 🌿|mistletoe 💋|wreath 💐|sleigh 🛷|reindeer 🦌|snow globe 🔮|ornament 🔴|nutcracker 💂|tree star ⭐|milk and cookies 🥛|toy sack 🧸|elf hat 🧝|striped stocking 🧶|poinsettia 🌺|light bulb 💡|cracker 🎉|pine cone 🌰|roast turkey 🍗|hot cocoa ☕|gingerbread house 🏠|candle 🕯️|yule log 🪵|fireplace 🔥|carol book 🎼|penguin 🐧|silver bells 🛎️|trumpet 🎺|snow shovel ⛏️|mittens 🧤|scarf 🧣|ice skate ⛸️|cardinal 🐦|nice list 📜|elf 🧑‍🎄|toy train 🚂|lantern 🏮|snowflake ❄️|pudding 🍮|cinnamon sticks 🥢|orange slice 🍊|front door 🚪|chimney 🧱|angel 👼|hand bell 📣|bow 🎗️|rocking horse 🐴|drum 🥁|teddy bear 🐻|striped ornament 🎈|icicles 🧊|log cabin 🛖|mailbox 📬|cookie cutter 🌟|ribbon spool 🪢|belt 🥋|antlers 🫎|chestnuts 🥜|candy bowl 🍭|cookie tin 🥫|string lights 🌈|partridge 🦜|gift tag 🏷️|snowballs ⚪|cupcake 🧁|top hat 🎩|grandfather clock 🕰️|mulled cider 🍷|wooden sled 🎿|ornament box 📦|glowing star 🌠|lollipop 🍡|keys 🔑');
const xmTier = {
  epic: ['nutcracker', 'reindeer', 'chimney', 'snow globe'],
  rare: ['gingerbread house', 'angel', 'toy train', 'fireplace', 'partridge', 'cardinal', 'yule log'],
  common: ['christmas tree', 'santa hat', 'stocking', 'gingerbread man', 'candy cane', 'bell', 'snowman', 'present', 'wreath', 'elf hat', 'penguin', 'mittens'],
};
const xmUnlock = [...xmTier.common, ...xmTier.rare, ...xmTier.epic];
const xmStart = xmAll.filter(([n]) => !xmUnlock.includes(n));
base.christmas = xmStart.slice(0, 31);
bonus.christmas = [...xmStart.slice(31), ...xmUnlock.map((n) => xmAll.find((p) => p[0] === n))];
// Sports deck: art sliced by tools/slice-sports.py into assets/items/sports (item.art = 'img'); replaces the emoji lists above. Same 57 start / 23 unlock split.
const spoAll = pairs('soccer ball ⚽|basketball 🏀|football 🏈|tennis ball 🎾|baseball ⚾|hockey puck 🏒|shuttlecock 🏸|boxing glove 🥊|trophy 🏆|medal 🥇|whistle 📣|stopwatch ⏱️|foam finger 👆|water bottle 🍼|sneakers 👟|cap 🧢|baseball bat 🪵|tennis racket 🥎|hockey stick 🏑|golf club ⛳|golf ball 🏌️|bowling ball 🎳|bowling pin 🍾|ping pong paddle 🏓|badminton racket 🪀|dumbbells 💪|kettlebell 🏋️|barbell 🦾|gym bag 👜|swim goggles 🥽|kickboard 🏊|clipboard timer 📋|skateboard 🛹|roller skates 🛼|snowboard 🏂|skis 🎿|bike helmet ⛑️|coach whistle 🪈|boxing bell 🛎️|punching bag 🥋|bow and arrow 🏹|archery target 🎯|cricket bat 🏏|cricket ball 🔴|rugby ball 🏉|lacrosse stick 🥍|volleyball 🏐|volleyball net 🕸️|water polo ball 🟡|surfboard 🏄|pool cue 🎱|billiard rack 🔺|fencing sword 🤺|fencing mask 😷|discus 💿|shot put ⚫|javelin 🔱|hurdle 🚧|relay baton 📏|gymnastic rings ⭕|pommel horse 🐴|yoga mat 🧘|scoreboard 🔢|red and yellow cards 🟥|megaphone 📢|pom poms 🎉|jump rope ➰|ice skate ⛸️|curling stone 🥌|kayak paddle 🛶|dartboard 📍|frisbee 🥏|basketball hoop 🗑️|soccer goal 🥅|mouthguard 🦷|athletic tape 🩹|podium 🏅|blue ribbon 🎖️|wristbands 🌀|sports drink 🥤');
const spoTier = {
  epic: ['trophy', 'medal', 'podium', 'blue ribbon'],
  rare: ['curling stone', 'fencing sword', 'pommel horse', 'archery target', 'surfboard', 'lacrosse stick', 'ice skate'],
  common: ['soccer ball', 'basketball', 'football', 'tennis ball', 'baseball', 'hockey puck', 'boxing glove', 'golf ball', 'bowling ball', 'skateboard', 'sneakers', 'dumbbells'],
};
const spoUnlock = [...spoTier.common, ...spoTier.rare, ...spoTier.epic];
const spoStart = spoAll.filter(([n]) => !spoUnlock.includes(n));
base.sports = spoStart.slice(0, 31);
bonus.sports = [...spoStart.slice(31), ...spoUnlock.map((n) => spoAll.find((p) => p[0] === n))];
// Camping deck: art sliced by tools/slice-camping.py into assets/items/camping (item.art = 'img'); replaces the emoji lists above. Same 57 start / 23 unlock split.
const campAll = pairs('tent ⛺|backpack 🎒|campfire 🔥|sleeping bag 🛌|flashlight 🔦|compass 🧭|lantern 🏮|smore 🍫|pocket knife 🔪|binoculars 🔭|enamel mug ☕|marshmallow stick 🍡|canteen 🥤|hiking boot 🥾|thermos 🍵|camper van 🚐|bear 🐻|pine tree 🌲|fishing rod 🎣|kayak 🛶|camp stove 🍳|axe 🪓|trail map 🗺️|first aid kit 🧰|tree stump 🪵|mosquito 🦟|bug spray 🧴|matches 🕯️|camp chair 🪑|picnic basket 🧺|pine cone 🌰|trail sign 🪧|deer 🦌|squirrel 🐿️|raccoon 🦝|owl 🦉|firewood 🪨|skillet 🥓|trekking pole 🦯|headlamp 💡|guitar 🎸|cooler 🧊|paddle 🏓|bell 🔔|bedroll 🧻|rain jacket 🧥|whistle 📣|rope ➰|acorn 🥜|hot dog fork 🌭|coffee pot 🫖|tackle box 📦|mosquito coil 🌀|picnic table 🍽️|mountains 🏔️|water bag 💧|night moon 🌙|mushroom 🍄|shovel ⛏️|bluebird 🐦|thermometer 🌡️|bucket hat 👒|paw print 🐾|bear crossing sign 🚸|trout 🐟|socks 🧦|fire starter ✨|hammock 🌳|pie iron 🥪|gps 📍|tripod pot 🍲|tarp 🏕️|ranger hat 🤠|trail mix 🍿|fox 🦊|camp badge 🏅|magnifying glass 🔍|water filter 🚰|gas canister ⛽|marshmallows ☁️');
const campTier = {
  epic: ['bear', 'campfire', 'fox', 'mountains'],
  rare: ['lantern', 'kayak', 'camper van', 'owl', 'hammock', 'raccoon', 'compass'],
  common: ['tent', 'backpack', 'sleeping bag', 'flashlight', 'smore', 'pine tree', 'marshmallow stick', 'deer', 'squirrel', 'binoculars', 'hiking boot', 'fishing rod'],
};
const campUnlock = [...campTier.common, ...campTier.rare, ...campTier.epic];
const campStart = campAll.filter(([n]) => !campUnlock.includes(n));
base.camping = campStart.slice(0, 31);
bonus.camping = [...campStart.slice(31), ...campUnlock.map((n) => campAll.find((p) => p[0] === n))];
const bonusRarity = (i) => (i < 26 ? 'base' : i < 38 ? 'common' : i < 45 ? 'rare' : 'epic');

const decks = [
  { id: 'classic',   name: 'Classic',   price: 0,   accent: '#1F63F0', effect: 'sparkles',   baseCount: 57 },
  { id: 'camping',   name: 'Camping',   price: 300, accent: '#2E9E4F', effect: 'leaves',     baseCount: 57 },
  { id: 'sports',    name: 'Sports',    price: 300, accent: '#FF7A1A', effect: 'streamers',  baseCount: 57 },
  { id: 'christmas', name: 'Christmas', price: 300, accent: '#D62F3A', effect: 'snowflakes', baseCount: 57 },
  { id: 'space',     name: 'Space',     price: 400, accent: '#5B3FD6', effect: 'stars',      baseCount: 57 },
  { id: 'animals',   name: 'Animals',   price: 400, accent: '#FFB22C', effect: 'paws',       baseCount: 57 },
  { id: 'glossy',    name: 'Kids',      price: 400, accent: '#E8458B', effect: 'sparkles',   baseCount: 57 },
  { id: 'original', name: 'Everyday', price: 400, accent: '#2FA8A0', effect: 'sparkles',   baseCount: 57 },
  { id: 'silly',    name: 'Silly',     price: 400, accent: '#8B4FE0', effect: 'sparkles',   baseCount: 57 },
  { id: 'hospital', name: 'Hospital',  price: 400, accent: '#E5383B', effect: 'sparkles',   baseCount: 57 },
  { id: 'travel',   name: 'Travel',    price: 400, accent: '#1BA3C6', effect: 'sparkles',   baseCount: 57 },
  { id: 'food',     name: 'Food',      price: 400, accent: '#F2A413', effect: 'sparkles',   baseCount: 57 },
  { id: 'disney',   name: 'Walt Disney', price: 400, accent: '#3B5BDB', effect: 'sparkles', baseCount: 57 },
];

const item = (deck, id, name, emoji, rarity) => ({
  id: `${deck}-${id}`, name, deck, rarity, price: price[rarity],
  file: `assets/items/${deck}/${deck}-${id}.webp`, emoji,
});

const IMG_DECKS = new Set(['original', 'silly', 'hospital', 'travel', 'food', 'disney', 'animals', 'space', 'christmas', 'sports', 'camping']);   // decks drawn from picture files
const items = [];
for (const d of decks) {
  base[d.id].forEach(([n, e], i) => { const it = item(d.id, slug(n), cap(n), e, 'base'); if (d.id === 'glossy') it.svg = glossyKeys[i]; if (IMG_DECKS.has(d.id)) it.art = 'img'; items.push(it); });
  if (d.id === 'classic') classicUnlock.forEach(([n, e, r]) => items.push(item('classic', slug(n), cap(n), e, r)));
  else if (bonus[d.id]) {
    if (bonus[d.id].length !== 49) throw new Error(`${d.id} needs 49 bonus objects`);
    bonus[d.id].forEach(([n, e], i) => { const it = item(d.id, IMG_DECKS.has(d.id) ? slug(n) : `bonus-${String(i + 1).padStart(2, '0')}`, cap(n), e, bonusRarity(i)); if (d.id === 'glossy') it.svg = glossyBonusKeys[i]; if (IMG_DECKS.has(d.id)) it.art = 'img'; items.push(it); });
  }
}

// Sanity: every object inside a deck needs its own emoji, name and id so two cards never look alike.
for (const d of decks) {
  const mine = items.filter((i) => i.deck === d.id);
  if (mine.filter((i) => i.rarity === 'base').length !== d.baseCount) throw new Error(`${d.id}: base count`);
  if (new Set(mine.map((i) => i.emoji)).size !== mine.length) throw new Error(`${d.id}: duplicate emoji`);
  if (new Set(mine.map((i) => i.id)).size !== mine.length) throw new Error(`${d.id}: duplicate id`);
  if (new Set(mine.map((i) => i.name)).size !== mine.length) throw new Error(`${d.id}: duplicate name`);
}

writeFileSync('data/items.json', JSON.stringify(items, null, 1));
writeFileSync('data/decks.json', JSON.stringify(decks, null, 1));
console.log(`items: ${items.length}, decks: ${decks.length}`);
