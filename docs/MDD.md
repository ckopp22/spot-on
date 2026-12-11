# Spot That: Master Design Document

Dec 9, 2026 · @Caden

## 1. Overview

Spot That is a portrait-mode web game where two round cards sit on screen and the player taps the one object that appears on both. Every pair of cards shares exactly one object, so there is always a single right answer and the fun comes from speed. It will be built with Claude Code and published on GitHub Pages as an installable web app.

| Item | Decision |
| --- | --- |
| Title | Spot That |
| Genre | Fast visual-matching arcade and party game |
| Platform | Mobile-first installable web app (PWA); also playable on desktop |
| Orientation | Portrait, designed at 393 × 852 CSS px |
| Modes | Survivor, Solo, 1v1 (two players, one device) |
| Progression | Coins earned by playing, spent on objects, themed decks and cosmetics |
| Themed decks | Camping, Sports, Christmas, Space, Animals, plus the free Classic deck |
| Money | No real-money purchases, ads or accounts in version 1 |
| Tech | Plain HTML, CSS and JavaScript modules, no build step |
| Hosting | GitHub Pages |

**Design pillars**

- Instantly readable: two big circles, chunky objects, one obvious tap target per object.
- Juicy: every tap answers back with sound, motion and a coin burst.
- Short and repeatable: a round takes under a minute, and coins make the next round feel worth it.
- Collectible: the object collection and themed decks grow with play, and a bigger collection makes cards denser.

**Reference material.** Four screenshots (home, settings, a Survivor game, a 1v1 game) define the target look and layout. Save them in the repo as `reference/home.png`, `reference/settings.png`, `reference/survivor.png` and `reference/1v1.png` so Claude Code can look at them. Layout, colors, button style and feel should match closely. The name, logo, mascot art and object illustrations in those screenshots belong to another game and must not be copied: every piece of art in Spot On is original.

**Naming.** Use the Spot That name only. Do not use Spot It! or Dobble in the title, descriptions or art; those are other products' names.

**Out of scope for version 1:** online multiplayer, accounts, real-money purchases, ads and server-side leaderboards.

## 2. Platform and tech stack

Spot That is a static site: plain HTML, CSS and JavaScript modules served straight from the GitHub repo, so Claude Code can edit any file and a push is a deploy.

| Area | Decision |
| --- | --- |
| Language | Vanilla JavaScript (ES modules), HTML, CSS. No framework, no bundler. |
| Rendering | DOM and CSS transforms, not canvas. Each card is a circular `div`; each object is an absolutely positioned `img`. This keeps tap detection, rotation and animation simple. |
| Input | `pointerdown` events (not `click`) for instant response on touch. |
| Saving | `localStorage` with a versioned save object (section 13). |
| Audio | Web Audio API for effects, unlocked on the first tap (iOS requires a user gesture). |
| Haptics | `navigator.vibrate` where supported. iPhone Safari ignores it, so treat Vibration as best effort. |
| Offline | Web app manifest plus a service worker so the game installs to the home screen and works offline. |
| Fonts | Self-hosted chunky rounded display font (Lilita One or Fredoka Bold, both open licensed) so the app works offline. |
| Tests | Node's built-in test runner (`node --test`) for the deck engine, economy and save code. |

**Screen scaling.** Design every size against a 393 × 852 phone. On load and on resize, JavaScript sets a CSS variable `--u` to `Math.min(innerWidth / 393, innerHeight / 852)` pixels, and all sizes use `calc(N * var(--u))`. Use `100dvh`, `viewport-fit=cover` and `env(safe-area-inset-*)` for notches. On desktop, show the game as a centered phone-shaped column on a dark backdrop.

**Touch rules.** Disable pinch zoom and page scroll, set `touch-action: manipulation` and `user-select: none`, suppress long-press menus, and keep every tappable target at least 44 × 44 CSS px.

**Code conventions for Claude Code.** One module per area (deck engine, card renderer, game modes, economy, screens, audio). All tunable numbers (timers, prices, rewards) live in one `js/config.js`. No game logic in HTML or CSS. Comment the deck-generation math.

## 3. Visual style and UI

The look is bright, glossy and toy-like: saturated blue backgrounds, chunky outlined lettering, and 3D buttons with a darker bottom lip. Match the reference screenshots for layout and mood, using original art.

**Palette** (estimated by eye from the screenshots; adjust against `reference/`)

| Use | Color |
| --- | --- |
| Home background | Royal blue gradient, `#1F63F0` at top to `#0A3FBF` lower down |
| Game background | Cyan `#14DAFF` at top fading to indigo `#4A5CFF` at bottom |
| Bottom bar backdrop | Light-blue wavy water shape, `#5CD0F7` to `#38B3EA` |
| Survivor panel | Green gradient `#78F062` to `#3FCB3A`, border `#A8F890` |
| Solo panel | Sky-blue gradient `#17BDF5` to `#0A93E3`, border `#6FD8FF` |
| 1v1 panel | Violet gradient `#8F85FF` to `#7569F2`, border `#BAB3FF` |
| PLAY button | Gold gradient `#FFC93C` to `#F0A91F` with a darker lip `#C9831A` |
| Modal frame | Gold `#FFC800` border around a blue `#0A6FD0` panel |
| Modal sub-panels | Dark navy `#0A2F8F` |
| Selected option | Bright indigo `#3B55E0` |
| Close button | Red `#E9475B` circle with a white X |
| Card face | White center fading to light gray `#D9D9D9` at the edge, gray rim `#BDBDBD` |
| Coin | Orange-gold disc `#FFA21C` with a white star |

**Typography.** One chunky rounded display font for everything. Titles and numbers are white with a thick dark outline (navy on blue, dark green on the green panel, dark brown on gold) and a soft drop shadow. Use `paint-order: stroke fill` with `-webkit-text-stroke`, or stacked text shadows, so the outline never eats the letters. The "SPOT ON" wordmark is glossy orange-yellow with a brown outline, set inside a large light-blue ring badge with a few original object illustrations around it.

**Components**

- Pressable 3D button: rounded rectangle, lighter top gradient, darker bottom lip about 6 px tall. On press it moves down 4 px, the lip shrinks, and it scales to 0.97.
- Round icon button (settings gear, back arrow): blue sphere look with a white glyph.
- Coin pill: dark blue capsule with the coin overlapping its left end, a green round plus button on the right, and a small green "Free" tag hanging underneath.
- Segmented control: dark navy track, selected segment lighter indigo, equal widths.
- Toggle: capsule; ON is blue with a white knob on the right.
- Modal: gold-bordered blue panel centered over the dimmed screen, red X overlapping its top-right corner.
- Bottom navigation: four round 3D buttons on the water-wave shape: red paintbrush (Customize), a larger raised gold home (selected), purple podium (Leaderboard) and green cart (Shop).

**Game screen layout** (approximate positions measured from the screenshots)

| Element | Position |
| --- | --- |
| Back button | Top-left, round blue arrow |
| Top-right chip | Rounded blue chip showing best score (Survivor) or the countdown, for example `00:03` (timed modes) |
| Top card | Circle about 91% of screen width, spanning roughly 5% to 48% of screen height |
| Bottom card | Same size, spanning roughly 51% to 94% of screen height |
| Score tab | Rounded tab attached to the left edge between the cards, about 17% of width and 15% of height, holding the score |
| Card pile | Stack of white cards on the right edge between the cards, showing cards remaining (Solo and 1v1) |
| Survivor timer | A white ring along the bottom card's rim that shrinks as time runs out |

In 1v1 the score tab holds two scores with sideways labels, Player 2 above Player 1, and the pile counter is turned sideways, exactly as in the 1v1 screenshot.

**Objects on a card.** Six or eight objects per card, each with its own random rotation (0° to 360°) and size (about 80% to 120% of base), loosely arranged with no overlaps and a small gap from the rim. Placement is specified in section 5.

## 4. Screens and navigation

The app has one home screen with four bottom tabs, three game variants, and a handful of modals. Only the four tab screens show the bottom navigation; it is hidden during a game.

| Screen | Purpose | Contents | Reached from |
| --- | --- | --- | --- |
| Home | Pick a mode | Settings gear (top-left), coin pill with plus and Free tag (top-right), logo badge, active-deck chip, three mode panels (Survivor with Best score, Solo with a leaderboard button, 1v1), bottom nav | App start, Home tab |
| Settings (modal) | Change options | See section 7 | Gear on Home |
| Edit profile (modal) | Name and avatar | Name field (12 characters), avatar grid of unlocked objects | Settings, Me row |
| Game | Play a round | Two cards, HUD, back button; see sections 3, 5 and 6 | PLAY on a mode panel |
| Leave game (modal) | Confirm quitting | "Leave game? Progress will be lost." with Stay and Leave | Back button in a game |
| Results | End of round | Score, accuracy, time, coins earned (animated count-up), Best badge, Play Again and Home buttons | End of any game |
| Customize | Equip things | Tabs: Decks, Collection, Looks | Brush tab |
| Leaderboard | Local high scores | Tabs: Survivor, Solo; deck filter; top 10 list | Podium tab, or the small podium button on the Solo panel |
| Shop | Spend coins | Tabs: Decks, Objects, Looks, Free coins | Cart tab, or the plus on the coin pill |
| Free reward (modal) | Claim free coins | Coin burst, countdown to next claim | Free tag under the coin pill |
| Unlock celebration (modal) | Reward feedback | New deck or object bounces in with confetti, Equip or Close button | After any purchase |

**Navigation rules**

- Tab switches fade and slide in 200 ms. The current tab's button is the large raised one.
- Modals dim the screen behind them and close with the red X, a tap outside, or the browser Back button (use `history.pushState` so Back closes a modal or leaves a screen instead of leaving the app).
- Starting a game plays a 3, 2, 1 countdown over empty cards, then reveals the objects.
- The coin pill is visible on Home, Customize, Leaderboard and Shop and updates live.

## 5. Core gameplay

Two cards are on screen. Exactly one object appears on both. The player taps it; a correct tap scores and brings new cards, a wrong tap is penalized. The rest of this section is the engine Claude Code must build and test first.

**Deck math.** Cards come from a finite projective plane of prime order n. A deck has n² + n + 1 objects and the same number of cards, every card holds n + 1 objects, every object appears on n + 1 cards, and any two different cards share exactly one object.

| Order n | Objects in deck | Cards in deck | Objects per card |
| --- | --- | --- | --- |
| 3 | 13 | 13 | 4 |
| 5 | 31 | 31 | 6 |
| 7 | 57 | 57 | 8 |

The screenshots show 8 objects per card, so order 7 is the standard difficulty.

**Choosing the order.** Count the unlocked objects in the active deck's pool. Use the largest order that fits: 57 or more objects gives n = 7, 31 to 56 gives n = 5, and 13 to 30 gives n = 3 (fallback only). Each round then draws a random subset of that size from the pool, shuffles which object stands for which symbol, and shuffles the card order, so rounds never look the same. Classic starts with 57 objects (8 per card). **Update:** every deck now starts with 57 objects, so cards always have 8 objects. Each deck has 80 objects in total, and the last 23 are unlocked one at a time.

**Generator** (reference implementation; symbols are integers `0` to `n²+n`)

```js
export function buildDeck(n) {            // n must be prime: 3, 5 or 7
  const cards = [];
  const first = [];
  for (let i = 0; i <= n; i++) first.push(i);
  cards.push(first);
  for (let j = 0; j < n; j++) {
    const c = [0];
    for (let k = 0; k < n; k++) c.push(n + 1 + n * j + k);
    cards.push(c);
  }
  for (let i = 1; i <= n; i++) {
    for (let j = 0; j < n; j++) {
      const c = [i];
      for (let k = 0; k < n; k++) c.push(n + 1 + n * k + ((i - 1) * k + j) % n);
      cards.push(c);
    }
  }
  return cards;                              // n*n + n + 1 cards, n + 1 symbols each
}
```

Unit tests (run with `node --test`) must prove, for n = 3, 5 and 7: the card count is n² + n + 1, every card has n + 1 distinct symbols, every pair of different cards shares exactly one symbol, and every symbol appears on exactly n + 1 cards.

**Round length and dealing.** A round is N matches (Cards Per Round setting). The pile counter shows matches remaining. If N is larger than the deck, reshuffle and continue, making sure the first card of the new shuffle is not the card still on the table.

- Survivor and Solo: after a correct tap the bottom card slides up to become the top card and a new card is dealt to the bottom.
- 1v1: the winner's card is replaced and the loser keeps theirs, which keeps games close.
- Never deal a card whose shared object with the retained card is the same object that was just the answer, so a previous answer can never be re-tapped for a point.

**Placing objects on a card.** Let R be the card radius. Use one center slot plus (k − 1) slots on a ring of radius about 0.60 R, with a random starting angle. Base object size is about 0.34 R multiplied by a random scale of 0.8 to 1.2, and a random rotation of 0° to 360°. Add a position jitter of up to 0.05 R, then run 30 relaxation passes that push overlapping objects apart and clamp every object inside 0.82 R from the center. Shuffle which symbol lands in which slot. Use a seeded random generator so a card can be re-rendered identically.

**Tap detection.** Each object has a circular hit area of about 0.45 × its rendered size around its center. A tap that lands on empty card space is ignored with no penalty. A tap on the correct object, on either card where allowed, is a match; a tap on any other object is a miss.

**Feedback**

- Match: the object pulses on both cards (scale 1.25 back to 1.0 with a glow ring), sparkles burst, a +coin pops and flies to the coin counter, the success sound plays, and the cards swap in 250 ms.
- Miss: the tapped object shakes and flashes red, a buzz plays, the device vibrates briefly, and that player's input locks for 1 second (Solo and 1v1).

## 6. Game modes

Three modes share one card engine and differ in who plays, how a round ends, and how it is scored.

|  | Survivor | Solo | 1v1 |
| --- | --- | --- | --- |
| Players | 1 | 1 | 2 on one device |
| Length | Endless until you fail | Fixed number of matches (setting, default 15) | Fixed number of matches (setting, default 15) |
| Timer | Shrinking ring on the bottom card | Optional per-card limit (setting) | Optional per-card limit (setting) |
| Round ends | Wrong tap or ring runs out | Pile reaches 0 | Pile reaches 0 |
| Score | Cards cleared in a row | Matches, then total time | Points won |
| Tap which card | Either | Either | Your own card only |
| Leaderboard | Yes, per deck | Yes, per deck and settings | No |

**Survivor**

- The ring starts at 5.0 seconds and shortens by 0.1 second per cleared card, down to a floor of 1.5 seconds.
- A wrong tap or an empty ring ends the run. The constant `SURVIVOR_LIVES` defaults to 1 and can be raised to soften it.
- The top-right chip shows Best for the active deck. The home panel also shows Best.
- Coins are awarded as cards are cleared, so a failed run still pays out.

**Solo**

- Plays the number of matches set in Settings. Each card can have a time limit; when it expires the card is skipped for 0 points, the streak resets, and the next card is dealt.
- A wrong tap locks input for 1 second, resets the streak, and adds 2 seconds to the total time.
- The top-right chip counts down the per-card limit, or counts elapsed time up when the limit is None. The pile counter shows matches left.
- Results show matches, accuracy, total time, average time per match and coins earned. Leaderboard entries rank by matches, then total time, for each combination of deck, cards per round and time limit.

**1v1 (same device, facing each other)**

- Player 1 sits at the bottom and taps the bottom card; Player 2 sits at the top and taps the top card. The first correct tap wins the point for that player.
- A wrong tap locks only that player's side for 1 second, shown as a gray overlay on their card.
- If a time limit is set and runs out, nobody scores and the next card is dealt.
- The round ends when the pile reaches 0. The higher score wins. A tie plays one sudden-death card.
- The results overlay is shown twice, once upright for Player 1 and once rotated 180° for Player 2, so both can read it.

**Shared flow**

1. Tap PLAY on a mode panel.
2. A 3, 2, 1 countdown plays over blank cards.
3. Objects appear and the round starts.
4. On finish, the Results screen counts up coins earned and saves bests.

## 7. Settings

Settings is a modal over Home, matching the settings screenshot. Every change saves immediately.

| Row | Control | Options | Default | Applies to |
| --- | --- | --- | --- | --- |
| Me | Edit button | Opens the Edit profile modal (name, avatar) | Name "Player", first unlocked object | Leaderboards, results |
| Data | Three buttons: Export, Import, Reset | Save file download and upload; Reset asks to confirm and wipes progress | n/a | All |
| Cards Per Round | Segmented control | 10, 15, 30, 60 | 15 | Solo and 1v1 |
| Time Limit | Segmented control | None, 10s, 30s, 60s per card | 30s | Solo and 1v1 |
| Vibration | Toggle | ON, OFF | ON | All modes |
| Sound | Toggle | ON, OFF | ON | All modes |

The screenshot's "Store: Restore Paid Purchases" row is replaced by the Data row because version 1 has no real-money purchases.

**Notes**

- The section labels read "(SOLO & 1V1)" as in the screenshot, because Survivor uses its own ring timer and endless length.
- Time Limit is applied per card. This is an assumption drawn from the screenshots; see the open questions in section 16.
- On devices without vibration support, the Vibration toggle is still shown and simply has no effect.
- Cards Per Round and Time Limit are part of the Solo leaderboard key, so changing them switches which leaderboard and best score is shown.

## 8. Coin economy

Players start with 100 coins and earn roughly 20 per Solo game, enough to unlock a first themed deck in about 15 games. Coins are a single wallet stored on the device. Every number below is a starting value kept in `js/config.js` for easy tuning.

**Earning**

| Source | Reward |
| --- | --- |
| Welcome gift | 100 coins on first launch |
| Survivor | 1 coin per card cleared, plus 5 bonus coins at every 10th card |
| Solo | 1 coin per match, plus 5 for a perfect round (no misses), plus 3 if the average time per match is 3 seconds or less |
| 1v1 | 1 coin per point scored by either player, plus 5 for finishing, capped at 25 coins per game |
| Free reward | 100 coins every 4 hours, claimed from the Free tag under the coin pill; the tag shows a countdown while waiting |

**Spending**

| Item | Price |
| --- | --- |
| Common object | 20 coins |
| Rare object | 50 coins |
| Epic object | 100 coins |
| Mystery object (random locked object from the active deck) | 40 coins |
| Camping, Sports or Christmas deck | 300 coins each |
| Space or Animals deck | 400 coins each |
| Card rim style | 60 coins |
| Table background | 80 coins |

**Rules**

- The coin balance never goes below zero, and a purchase is a single atomic save: coins are deducted and the unlock is added together.
- The plus button on the coin pill opens Shop on the Free coins tab. There is no way to buy coins with real money.
- Coin gains fly from the score to the coin pill and count up on the Results screen.
- 1v1 is capped because two people tapping on one device could otherwise farm coins.
- Survivor still pays for every card cleared before the run ended, so a failed run is never worth 0 if at least one card was cleared.

## 9. Collection and unlockable objects

The collection is every object the player has unlocked. Only unlocked objects can appear on cards, so each unlock changes how rounds look and how dense the cards become.

**How it works**

- Every object belongs to exactly one deck and has an id, name, deck, rarity, price and image file.
- Classic starts with 57 unlocked objects and has 24 more to unlock, 81 in total.
- Each deck unlocks its 57 base objects when bought (Classic starts with them), so cards always have 8 objects. 23 more objects per deck are unlocked one at a time.
- Each round draws a random subset from the unlocked pool (section 5), so a bigger collection means more variety.
- Rarity only affects price and how the object looks in the collection grid. Cards never show rarity, so rarity gives no hint about the answer.
- Classic's 24 unlockables are split 12 Common, 8 Rare and 4 Epic. Each themed deck's 26 bonus objects are split 14 Common, 8 Rare and 4 Epic.
- Any unlocked object can be chosen as the player's avatar.

**Collection screen** (Customize, Collection tab)

- Deck tabs across the top, with a progress bar and count per deck, for example "57 / 81".
- A 4-column grid. Unlocked objects show in full color. Locked objects show as a dark silhouette with a price chip.
- Rarity shows as a border: gray for Common, blue for Rare, glowing purple for Epic.
- Tapping a locked object opens a purchase modal with the object, its price and a Buy button; if the player cannot afford it, Buy is disabled and shows how many coins are missing.
- A "NEW" dot appears on objects unlocked since the player last opened the screen.

**Unlock moment.** After a purchase, the object bounces in over a burst of confetti with an Equip as avatar button and a Close button, and the unlock sound plays.

## 10. Themed decks

There are six decks: the free Classic deck and five themed decks to unlock. Each deck has its own object pool, accent color and match effect.

| Deck | Price | Accent color | Match effect | Base objects |
| --- | --- | --- | --- | --- |
| Classic | Free | Royal blue | Gold sparkles | 57 (+24 unlockable) |
| Camping | 300 | Forest green `#2E9E4F` | Falling leaves | 31 (+26 unlockable) |
| Sports | 300 | Orange `#FF7A1A` | Confetti streamers | 31 (+26 unlockable) |
| Christmas | 300 | Red `#D62F3A` | Snowflakes | 31 (+26 unlockable) |
| Space | 400 | Deep purple `#5B3FD6` | Twinkling stars | 31 (+26 unlockable) |
| Animals | 400 | Sunny amber `#FFB22C` | Paw prints | 31 (+26 unlockable) |

**What a deck changes.** The card rim color, a tint on the game background gradient, the pile-counter card color, and the match particle effect. Cards stay white so objects remain easy to read. Christmas is shown with a seasonal badge in the Shop in December.

**Object lists.** These are the names for art generation and for `data/items.json`. Everyday objects in Classic are the same kind of items seen in the reference screenshots, redrawn in original art. Objects that repeat across decks (for example soccer ball and rocket) get separate art per deck.

**Classic, 57 base objects:** robot, backpack, delivery van, skateboard, traffic cone, sneaker, TV remote, lipstick, speaker, rubber duck, soccer ball, light bulb, armchair, umbrella, paint bucket, megaphone, pencil, basketball, cheese, maple leaf, game controller, wooden spoon, key, scissors, clock, camera, headphones, guitar, balloon, cupcake, donut, pizza slice, apple, banana, hammer, wrench, flashlight, magnifying glass, bicycle, kite, teapot, mug, glasses, hat, sock, crown, diamond, rocket, anchor, bell, candle, envelope, book, globe, lock, trophy, paper airplane.

**Classic, 24 unlockable objects:** ice cream cone, popcorn, cookie, lollipop, sunglasses, wristwatch, paintbrush, microphone, drum, trumpet, yo-yo, rubber boot, bowling pin, dice, chess knight, lantern, compass, hourglass, treasure chest, top hat, magic wand, piggy bank, toaster, roller skate. (Epic: treasure chest, top hat, magic wand, piggy bank.)

**Camping, 31 base objects:** tent, campfire, marshmallow on a stick, sleeping bag, camping lantern, compass, hiking boot, canoe, paddle, fishing rod, fish, pine tree, mountain, pocket knife, binoculars, thermos, camp stove, hatchet, rope, trail map, bear, raccoon, owl, firewood, s'mores, canteen, hammock, camper van, walking stick, log cabin, mosquito.

**Sports, 31 base objects:** football, baseball, baseball bat, baseball glove, basketball hoop, tennis racket, tennis ball, golf club, golf ball, hockey stick, hockey puck, boxing glove, bowling ball, running shoe, whistle, gold medal, stopwatch, jersey, helmet, volleyball, surfboard, skis, ice skate, dumbbell, archery target, ping pong paddle, shuttlecock, swim goggles, cleat, soccer ball, basketball.

**Christmas, 31 base objects:** Christmas tree, star, ornament, candy cane, stocking, present, wreath, Santa hat, snowman, reindeer, sleigh, gingerbread man, gingerbread house, bell, candle, holly, mistletoe, snowflake, mittens, scarf, hot cocoa, fireplace, elf hat, nutcracker, angel, manger, string lights, milk and cookies, polar bear, poinsettia, toy train.

**Space, 31 base objects:** astronaut, astronaut helmet, rocket, Saturn, Earth, Moon, Sun, comet, UFO, alien, satellite, space shuttle, Mars rover, telescope, space station, meteor, galaxy, Mars, Jupiter, Neptune, shooting star, ray gun, flag on the Moon, launch tower, space food tube, constellation, asteroid, nebula, space dog, jetpack, black hole.

**Animals, 31 base objects:** lion, elephant, giraffe, zebra, monkey, panda, koala, kangaroo, fox, wolf, rabbit, frog, turtle, parrot, flamingo, dolphin, whale, octopus, shark, crab, butterfly, bee, ladybug, snail, snake, hedgehog, pig, cow, sloth, tiger, penguin.

**Bonus objects for themed decks.** Each themed deck needs 26 more objects to reach 57. They are not named yet. Claude Code should create placeholder entries `camping-bonus-01` to `camping-bonus-26` (and the same for each deck) so the system works now, and the real names come in a later art pass.

## 11. Shop, customization and leaderboard

Shop is where coins are spent. Customize is where owned things are equipped. Leaderboard shows local high scores.

**Shop (cart tab)**

| Tab | Contents |
| --- | --- |
| Decks | One large card per deck with six sample objects, its price and a Buy button. Owned decks show Owned. |
| Objects | Grid of locked objects from owned decks with prices, plus a Mystery Object button (40 coins) that unlocks a random locked object from the active deck. Disabled when none are left. |
| Looks | Card rim styles and table backgrounds with a preview and price. |
| Free coins | The 4-hour free reward and a line explaining that coins are earned by playing. |

**Looks.** Card rim styles: Classic gray (default), Gold, Candy pink, Neon green, Wood. Table backgrounds: Sky (default), Sunset, Night sky, Mint, Lava. Looks are purely cosmetic and never change gameplay or object visibility. A deck's accent tint blends with the chosen background.

**Customize (brush tab)**

| Tab | Contents |
| --- | --- |
| Decks | Pick the active deck from the owned decks. The active deck is used by every mode. |
| Collection | Browse objects per deck as described in section 9. |
| Looks | Equip an owned rim style and table background, with a live preview card. |

The active deck also appears as a small chip on Home under the logo; tapping it opens Customize on the Decks tab.

**Leaderboard (podium tab)**

- Version 1 is local to the device. Two tabs: Survivor and Solo.
- A deck filter row shows only owned decks. Each list shows the top 10 with rank, avatar, name, score and date, and highlights the player's newest entry.
- Survivor ranks by cards cleared, per deck. Solo ranks by matches, then total time, per combination of deck, cards per round and time limit.
- Empty state: "Play a game to set the first score."
- The small podium button on the Solo panel on Home opens this screen directly on the Solo tab.
- A later version can add online leaderboards through a hosted database such as Supabase, with anonymous names and server-side score checks.

## 12. Audio, haptics and animation

Game feel is a core pillar: every tap should answer back within one frame.

**Sound effects.** Generate them with the Web Audio API (oscillators and short envelopes) so there are no audio files to license and the app stays small. Unlock audio on the first tap. The Sound toggle mutes everything.

| Event | Sound | Vibration |
| --- | --- | --- |
| Button tap | Soft click | None |
| Correct match | Bright rising two-note chime | 15 ms |
| Wrong tap | Low buzz | 60 ms |
| Card swap | Short whoosh | None |
| Countdown 3, 2, 1 | Three beeps, then a higher "go" tone | None |
| Coin earned | Coin ding, pitch rises with the streak | None |
| Time running low (last 3 s) | Ticking | None |
| Round complete or win | Short fanfare | 30, 30, 60 ms pattern |
| Survivor run over | Descending sad tones | 120 ms |
| Unlock | Sparkle plus fanfare | 30, 30, 60 ms pattern |

Music is not in version 1. If added later, keep it under 1 MB, loop it quietly, and put it behind the Sound toggle.

**Animation**

| Moment | Spec |
| --- | --- |
| Button press | 80 ms down and back, scale 0.97 |
| Card swap | 250 ms ease-out slide, bottom card slides up |
| Match pulse | 300 ms, scale 1.25 back to 1.0 with a glow ring |
| Wrong shake | 350 ms, four horizontal swings of about 6 px, red tint |
| Coin fly | 600 ms arc from the score to the coin pill |
| Modal open | 220 ms, scale 0.9 to 1.0 with a small overshoot, backdrop fades in |
| Countdown numbers | 700 ms each, pop in large and shrink |
| Results count-up | 800 ms number roll for score and coins |
| Unlock confetti | Up to 40 particles, 1.2 s |

**Performance rules.** Animate only `transform` and `opacity`, pre-decode card images before a round, cap particles at 40, and hold 60 fps on a mid-range phone. Respect `prefers-reduced-motion` by turning off shake, confetti and slides and using simple fades.

## 13. Data model and persistence

Static game data lives in JSON files; the player's progress lives in one `localStorage` object.

**`data/decks.json`** (one entry per deck)

```json
{
  "id": "camping",
  "name": "Camping",
  "price": 300,
  "accent": "#2E9E4F",
  "effect": "leaves",
  "baseCount": 31
}
```

**`data/items.json`** (one entry per object)

```json
{
  "id": "camping-tent",
  "name": "Tent",
  "deck": "camping",
  "rarity": "base",
  "price": 0,
  "file": "assets/items/camping/camping-tent.webp",
  "emoji": "⛺"
}
```

`rarity` is `base`, `common`, `rare` or `epic`. Base objects are unlocked with their deck. The optional `emoji` field is shown when the image is missing, so the game is playable before the art exists.

**Save object** (key `spoton.save`)

```json
{
  "version": 1,
  "coins": 100,
  "profile": { "name": "Player", "avatarItemId": "classic-robot" },
  "settings": { "cardsPerRound": 15, "timeLimit": 30, "vibration": true, "sound": true },
  "activeDeck": "classic",
  "unlockedDecks": ["classic"],
  "unlockedItems": ["classic-robot"],
  "looks": { "owned": ["rim-gray", "bg-sky"], "equipped": { "rim": "rim-gray", "bg": "bg-sky" } },
  "bests": { "survivor": { "classic": 6 } },
  "leaderboards": {
    "survivor:classic": [ { "name": "Player", "score": 6, "date": "2026-12-09" } ],
    "solo:classic:15:30": [ { "name": "Player", "matches": 15, "timeMs": 41200, "date": "2026-12-09" } ]
  },
  "stats": { "gamesPlayed": 0, "totalMatches": 0, "totalCoinsEarned": 0 },
  "lastFreeClaim": 0,
  "seenItems": []
}
```

**Rules**

- `unlockedItems` is stored in full; on first launch it is filled with the 57 Classic base objects, and buying a deck adds that deck's 31 base objects.
- Save is debounced by 300 ms and also written on `visibilitychange` and `pagehide`, so closing the app never loses a purchase.
- If the saved JSON fails to parse, keep it under `spoton.save.bak`, start from defaults, and show a small notice.
- A `migrate(save)` function upgrades older versions step by step so future updates never wipe progress.
- Export downloads the save as `spoton-save.json`; Import validates the file, then replaces the save after confirmation.
- The 4-hour free reward compares `lastFreeClaim` with `Date.now()`. If the clock moves backwards, treat the reward as unavailable.

## 14. Project structure, PWA and GitHub Pages

**Repo layout.** Export this document as Markdown and save it as `docs/MDD.md`. A short `CLAUDE.md` at the repo root should tell Claude Code to read `docs/MDD.md` and look at `reference/` before starting any work.

```
spot-on/
  index.html
  manifest.webmanifest
  sw.js
  CLAUDE.md  README.md
  docs/MDD.md
  reference/            the four reference screenshots
  css/                  base.css  ui.css  screens.css  game.css
  js/
    main.js  config.js  state.js  save.js
    engine/             deck.js  layout.js  rng.js  dealer.js
    game/               card-view.js  hud.js  solo.js  survivor.js  versus.js
    economy.js  shop.js  collection.js  leaderboard.js
    ui/                 scale.js  nav.js  screens.js  modals.js
    audio.js  haptics.js
  data/                 decks.json  items.json
  assets/
    items/<deck>/       <item-id>.webp
    ui/  fonts/  icons/
  tools/                build-items.mjs  make-placeholders.mjs
  tests/                deck.test.mjs  economy.test.mjs  save.test.mjs
```

**PWA requirements**

- `manifest.webmanifest`: name and short name "Spot That", `display: standalone`, `orientation: portrait`, `start_url` and `scope` both `./`, `background_color` `#0A3FBF`, `theme_color` `#1F63F0`, icons at 192 and 512 px plus a maskable 512 px icon.
- `index.html`: `apple-touch-icon`, `apple-mobile-web-app-capable`, status bar style, and the viewport meta tag from section 2.
- `sw.js`: precache the app shell (HTML, CSS, JS, data, fonts, UI art and the Classic deck art), cache other deck art the first time it is used, name the cache `spot-on-vN` and delete older caches on activate, and bump `N` on every release.

**Deploying to GitHub Pages**

1. Create a GitHub repo named `spot-on` and push the project to `main`.
2. In the repo's Settings, open Pages and choose Deploy from a branch, branch `main`, folder `/ (root)`.
3. The game appears at `https://<your-user>.github.io/spot-on/`.
4. Use only relative paths everywhere (`./js/main.js`, never `/js/main.js`), because the site is served from a subfolder. Register the service worker as `./sw.js`.
5. On an iPhone, open the URL in Safari, choose Share, then Add to Home Screen, and test once in airplane mode to confirm offline play.
6. A custom domain can be added later in the same Pages settings.

## 15. Art asset pipeline

About 330 object images are needed in total (81 Classic, plus 57 for each of the five themed decks). The game must be fully playable on placeholders first, so art never blocks the build.

| Spec | Value |
| --- | --- |
| Format | WebP with transparent background |
| Size | 384 × 384 px canvas, object filling about 90% of it |
| Size on disk | Under 40 KB each |
| Style | Glossy cartoon sticker, thick dark outline (about 3% of width), bold saturated colors, soft highlights, slight 3/4 view, light from the top left |
| Content rules | One object per image, no text or letters, no logos, brands or known characters, no baked-in shadow |
| Path and name | `assets/items/<deck>/<item-id>.webp`, with ids in kebab-case such as `classic-rubber-duck` |

**Prompt template** for an image generator (use the same style words for every object so the set looks consistent):

```
A single [OBJECT], glossy cartoon sticker illustration, thick dark outline,
bold saturated colors, soft highlights, slight three-quarter view, centered,
plain flat white background, no text
```

**Steps**

1. Generate each object at 1024 × 1024.
2. Remove the background (for example with `rembg`) to get transparency.
3. Trim, pad to a square and resize to 384 × 384.
4. Export as WebP at quality 85.
5. Save to the path above, then run `node tools/build-items.mjs` to rebuild `data/items.json`.

**Readability review for each deck.** Check that every object has a clearly different silhouette, that no deck has too many objects of the same color, and that each object is recognizable at about 60 px wide.

**Placeholders.** `tools/make-placeholders.mjs` creates simple colored badges with a name, and every entry in `items.json` has an `emoji` fallback, so Claude Code can build and test everything before any real art exists.

**UI art.** Build buttons, panels, the coin and the toggles with CSS and inline SVG where possible. The logo badge, the Solo and 1v1 mode icons and the app icon are original art created for Spot On, not traced from the references.

## 16. Build plan, testing and open questions

Build in this order, one milestone per Claude Code session. After each one the game should run and be committed.

| # | Milestone | Done when |
| --- | --- | --- |
| 0 | Project setup: scaffold, `CLAUDE.md`, scaling, fonts, Home screen, Settings modal, bottom nav with empty tabs | Home matches `reference/home.png` on a 393 × 852 view and Settings changes persist |
| 1 | Deck engine and card view: `buildDeck`, order selection, dealer, object layout, placeholder objects, tap detection, tests | `node --test` passes and a test page shows two cards where tapping the shared object is detected |
| 2 | Solo mode: countdown, HUD, per-card timer, lockout, pile counter, Results screen | A full round plays at 10, 15, 30 and 60 cards with every time limit |
| 3 | Survivor: shrinking ring, difficulty ramp, best score | A run ends correctly on a wrong tap and on ring expiry, and Best updates |
| 4 | 1v1: split input, sideways HUD, rotated results, sudden death | Two people can finish a game on one phone |
| 5 | Economy and save: coins, rewards, Free reward, save, migrate, export and import | Coins and settings survive a reload; Results counts up earnings |
| 6 | Shop and Customize: decks, objects, mystery object, looks, collection, purchase and unlock modals, deck effects | A deck can be bought, equipped and played with its own look |
| 7 | Leaderboard: local boards with the keys from section 13 | Scores land on the right board and tab |
| 8 | Audio, haptics and polish: sound effects, animations, reduced motion | Every row of the tables in section 12 is in place |
| 9 | Real art: replace placeholders, Classic first, then each themed deck | No placeholder shows in a normal game |
| 10 | Offline and launch: service worker, icons, manifest, GitHub Pages deploy, device QA | Installs on an iPhone and plays in airplane mode |

**Kickoff prompt for Claude Code**

```
Read docs/MDD.md and look at the images in reference/. Build Milestones 0 and 1.
Use plain HTML, CSS and JavaScript modules with no build step, designed mobile-first
in portrait at 393 x 852. Put every tunable number in js/config.js. Do not copy any
art, logo or name from the reference images; match their layout, colors and feel
with original art. When done, run the tests and tell me how to preview locally.
```

**Testing checklist**

- [ ] Deck tests pass for n = 3, 5 and 7 (counts, pair intersection, symbol frequency)
- [ ] Every dealt pair has exactly one shared object, including after reshuffles
- [ ] The previous answer is never the next answer
- [ ] Taps on empty card space do nothing; taps on wrong objects always penalize
- [ ] Per-card timer expiry works in Solo, Survivor and 1v1
- [ ] 1v1 lockouts affect only the player who missed
- [ ] Coins match the reward table and never go negative; purchases are atomic
- [ ] Reload, close and reopen keep coins, unlocks, settings and best scores
- [ ] Corrupt save falls back to defaults without a crash
- [ ] Works on small (iPhone SE size) and large phones, with notch safe areas respected
- [ ] Plays offline after install; a new release replaces the old cache
- [ ] Reduced-motion and Sound OFF behave correctly

**Open questions** (current assumptions in brackets)

- Is the Time Limit per card or for the whole round? \[Per card\]
- In Survivor, does one mistake end the run or do players get lives? \[One mistake\]
- In 1v1, which card is replaced after a point? \[The winner's card, to keep games close\]
- Is the "Free" tag in the reference a timed free-coin reward? \[Yes, every 4 hours\]
- What are the 26 bonus objects for each themed deck? \[Placeholders until an art pass\]
- Should there be background music? \[Not in version 1\]

**Future ideas.** Online 1v1 and global leaderboards, a daily challenge with a fixed seed, a Mixed deck using every owned object, more themed decks (seasonal ones such as Halloween and Easter), a team or party mode for 3 to 4 players, and a colorblind-friendly outline mode.
