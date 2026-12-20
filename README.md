# Flip 7 scorekeeper

A scorekeeper for the Flip 7 card game, with 45 themes, from cats and dragons to pirates, fireworks, arcade pixels and rock bands. Add players, score each round by tapping the cards each player kept, race to 200, and celebrate the winner.

One phone keeps score for the whole table. Everything runs on the phone, and the game is saved on it automatically. Nothing is sent anywhere (see [docs/PRIVACY.md](docs/PRIVACY.md)).

This is an unofficial, fan-made scorekeeper. Flip 7 is a trademark of The Op Games, which doesn't make or endorse it.

Live at `https://flip-7-app.fly.dev`.

---

## Themes

Each theme changes the whole app:
- colours (with a dark version where it makes sense) and fonts
- the background pattern
- the players' characters, and the character peeking over the setup screen
- the wording ("Top cat", "Pole position", "All hail")
- the progress-track icon
- the confetti shapes, the winner party and every sound

| Group | Theme | Characters | Sounds |
|---|---|---|---|
| Animals | Cats | Cats | Pops, chimes and a chorus of meows |
|  | Red panda | Red pandas | Squeaks, bamboo knocks and a marimba |
|  | Axolotl | Axolotls | Bloops, giggles and a kalimba |
|  | Dinosaurs | Dinos | Stomps, jungle drums and roars |
|  | Dogs | Puppies | Woofs, happy yips and a bouncy marimba |
|  | Penguins | Penguins | Honks, splashes, ice bells and a kalimba |
|  | Bees | Bees | Busy buzzing, honey-drip plinks and a meadow flute |
|  | Frogs | Frogs | Ribbits, plops and a bubbly marimba |
|  | Owls | Owls | Soft hoots, rustling leaves, a harp and night bells |
| Fantasy | Unicorns | Unicorns | Harp runs, twinkling bells and a whinny |
|  | Dragons | Dragons | Fire whooshes, wing beats and an epic fanfare |
|  | Castles | Knights | Lute plucks, bells, fanfares and a sad trombone |
|  | Pirates | Pirate parrots | Parrot squawks, cannon booms, gold coins and a sea shanty |
|  | Gnomes | Garden gnomes | A woodland jig on flute, tiny bells and wooden clacks |
|  | Fairies | Fairies | Twinkles, harp sweeps and a music-box tune |
|  | Ninjas | Ninjas | Swishes, a gong, taiko drums and a koto melody |
|  | Monsters | Fuzzy monsters | Boings, stomps, grumbly roars and a goofy marimba |
| Seasons | Christmas | Snowmen | Sleigh bells and Jingle Bells on chimes |
|  | Easter | Bunnies | Egg taps, birdsong and a flute |
|  | Halloween | Pumpkins | Ghostly ooos, bat squeaks and a spooky organ |
|  | Valentine's | Hearts | A music box, heartbeats and little kisses |
|  | Fireworks | Rockets | Whistling rockets, big bangs and crackles |
|  | Beach | Crabs | Steel drums, waves and seagulls |
|  | Snow day | Yetis | Crunchy footsteps, sledge bells and a cosy marimba |
|  | Lunar New Year | Lanterns | Lion-dance drums, cymbals, gongs and firecrackers |
| Explore | Space | Aliens | Bloops, lasers, theremin and a lift-off |
|  | Underwater | Octopuses | Bubbles, harp runs and whale song |
|  | Ancient Egypt | Mummies | A desert flute, frame drums and shifting sand |
|  | Wild West | Cowboy cacti | Galloping hooves, a harmonica and ricochets |
|  | Safari | Lion cubs | Djembe drums, a kalimba and little roars |
|  | Camping | Tents | A campfire guitar, crackles and crickets |
|  | Volcano | Volcanoes | Rumbles, bubbling lava, tiki drums and a marimba |
| Machines | Cars | Cars | Clicks, horns, revs and tyre squeals |
|  | Planes | Planes | Cabin chimes and jet fly-pasts |
|  | Future | Robots | Blips, glitches and synth runs |
|  | Trains | Steam engines | Chuffing steam, a train whistle and station chimes |
|  | Diggers | Diggers | Reversing beeps, engines, a horn and a crash of rubble |
|  | Fire engines | Fire engines | A two-tone siren, the fire bell and a big horn |
|  | Submarines | Submarines | Sonar pings, bubbles and a deep-sea hum |
|  | Arcade | Pixel heroes | Chiptune blips, coin pings and an 8-bit victory tune |
| Fun | Birthday | Cupcakes | Party poppers, party blowers and a music box |
|  | Sweets | Wrapped sweets | Wrapper pops, sugar sparkles and a music box |
|  | Disco | Mirror balls | A four-on-the-floor beat, string stabs and a funky bass |
|  | Rock band | Guitars | Power chords, drum fills and a cymbal crash |
|  | Football | Footballs | Referee's whistle, a roaring crowd and a brass chant |

### Choosing a theme

The setup screen shows the current theme as a card. Tap **Change**, or use **Menu → Change theme**, to open the theme picker:

- **Preview at the top:** the theme drawn in its own colours and fonts, with its character in three moods, a description of its sounds, and a sample leader badge and button.
- **Group chips:** All, Animals, Fantasy, Seasons, Explore, Machines and Fun, plus **Surprise me**. With 45 themes, the chips are the quickest way in.
- **Theme cards:** every theme as a card painted in its own colours. Tapping a card previews it and plays its hello sound, without changing anything yet.
- **Hear it:** plays a sample of that theme's sounds.
- **Use / Keep:** applies the theme. **×** closes the picker and keeps the current theme.

## Characters and animation

Every theme's characters have five faces: **happy**, **laughing**, **curious** (wide eyes), **sad** and **cross**. They react to the game:

| When | What the character does |
|---|---|
| A player is added | Pops in; the mascot peeking over the card nods |
| A player is moved up | Hops |
| A player is removed | Shrinks away |
| A player is picked while scoring | Hops, smiling |
| A card is added | Nods |
| Bust | Puffs up and shakes crossly, then sulks |
| Second Chance | Laughs with relief |
| Flip 7 | Does a flip |
| A round is banked | Everyone reacts in turn down the leaderboard: busts get cross, a Flip 7 flips, the round's top scorer laughs, others nod. Cards slide to their new places and each runner skips along its track |
| The review screen | Everyone glances up in turn; busts sulk |
| The winner | Dances and laughs; second place nods along; last place (3 or more players) sulks |
| Picking a theme | The preview character laughs |

In between, characters breathe gently and blink, each at its own pace.

**Calm by design.**
- Nothing waits for an animation, and taps are never blocked.
- Only `transform` is animated, so the page never reflows.
- Reactions last 0.35 to 1.2 seconds.
- **Settings → Theme → Character animations** turns movement off. Characters still change face.
- The phone's reduce-motion setting does the same automatically.

**How it's built.**
- `site/js/ui/anim.js` draws characters that can be animated (`ch()`), and plays reactions (`play(el, kind)`) with the Web Animations API, swapping the face for as long as the move lasts.
- The idle breathing and blinking are CSS (`.ch`, `.bl` in `app.css`).
- Themes get all five faces from `kit.eyes()`, `kit.mouth()` and `kit.face()`. Art that only has two looks uses `isHappy()` and `isSad()`.
- `tools/check_animations.py` checks it all in a browser.

## Odds helper

Optional, and off by default. Turn it on in **Menu → Settings → Odds helper**.

While scoring a round, it shows for the selected player:
- the chance the next card busts them (a big percentage, a meter coloured green, amber or red, and a **?** that explains how it's worked out). If they hold an unused Second Chance it shows 0%, with the chance the next card uses it up
- how the risk builds up if they keep flipping: the chance of busting within 1, 2 or 3 more cards (a Flip Three forces 3), and before reaching a Flip 7. Holding 12, 11 and 10 at the start of a game, it's 33% on the next card, 58% within two, 76% within three and 94% before a Flip 7
- the chance the next card gives them a Flip 7, when they hold six number cards
- how many of each number card are still in the deck, as a small figure under each card; cards the player already holds are marked in red
- one line saying what the count is based on, for example "About 57 cards left · counted from round 1"

**What to enter.** Tap each player's cards as they land. Two extras appear when the helper is on, and neither changes the score:
- **Second Chance:** mark it when a player gets one, and the duplicate they use it on. Without this the app shows a risk the player doesn't have.
- **Which card bust them?** Optional. Leave the busted player's cards in and tap the one they drew twice.

Freeze and Flip Three cards are never entered.

**How the deck is worked out** (`deckNow` in `site/js/odds.js`):
- The deck has 94 cards: one 0, and as many copies of each number as its value (one 1 up to twelve 12s), plus six modifiers and nine action cards.
- The official rule is that finished rounds are set aside and the deck is only reshuffled when it runs out, with cards in front of players left where they are. So the engine walks the rounds in order, taking each round's cards out.
- **It works out reshuffles itself.** When a round needs more cards than the pile had, the pile must have run out during that round, so it starts again from a full deck less that round's cards. Nobody has to tell the app.
- **Action cards** are assumed to sit in the pile in their usual proportion (9 to every 85 other cards).
- **A bust with no card picked:** the duplicate is shared between the numbers the player held, by how many copies are still unaccounted for.
- **Only cards actually entered can prove a reshuffle.** The guesses are worked out afresh from the latest counts each time, so a wrong guess can't make the app think the deck has run out.
- **A bust with no cards, or a typed score:** a typical hand's worth of unknown cards is taken out evenly, and the panel says the figures are rougher.

**Shuffling early.** Tap **Just shuffled?** on the odds panel. If the group shuffles every round, switch off **Deck carries over between rounds** in Settings; the app also suggests this when cards keep coming round again too soon.

**How it's checked.** `tools/odds_calibration.mjs` plays thousands of full games with the official rules, using its own deck code, and compares what the app would show with the true chance from the real pile. It runs as part of `npm test` (800 games) and by hand for more:

```
node tools/odds_calibration.mjs --games=3000
```

With every card entered, over 3,000 games (540,000 cards):

| The app showed | Players really bust |
|---|---|
| 14.4% | 14.6% |
| 24.3% | 24.3% |
| 34.0% | 33.7% |
| 44.0% | 44.4% |
| 53.2% | 53.4% |

The same run checks the keep-flipping figures by making players flip on: within 1, 2 and 3 cards it showed 15.1%, 31.4% and 46.9%, and it happened 15.5%, 31.6% and 47.2% of the time.

**Limits.** If Second Chances aren't marked, the app overstates the risk for the players holding them (it showed 34% where they really bust 26% of the time).

## Settings

**Menu → Settings** holds:
- **Sound:** on or off, **Test sound**, and a line saying whether the phone's audio is working
- **Odds helper:** on or off, and **Deck carries over between rounds** (switch off if you shuffle every round)
- **Theme:** the current theme, **Change**, and **Character animations**
- **Privacy:** what's stored, and **Clear everything on this phone**
- **About:** version and the trademark note

## Code map

```
site/                      Everything the phone downloads (served as static files)
  index.html               Page skeleton: setup, board, round sheet, theme picker, settings, menus, winner overlay
  manifest.webmanifest     "Add to Home Screen" settings (name, icon, full-screen)
  css/app.css              All styles; every colour and font is a CSS variable set from the theme
  js/rules.js              Flip 7 rules, validation and the game reducer (pure, fully tested)
  js/odds.js               Odds helper: deck model and probabilities (pure, fully tested)
  js/store.js              The one place state lives: game, settings, half-scored round; saving and loading
  js/app.js                Entry point: wires the screens to the store and runs the reactions to each move
  js/ui/dom.js             Small DOM helpers: escaping, overlays and focus, toasts, confirm and info sheets
  js/ui/theme.js           Applies a theme to the page; the theme card and the theme picker
  js/ui/setup.js           Setup screen: players, order, target
  js/ui/board.js           Scoreboard and round history
  js/ui/sheet.js           Round scoring sheet, including the odds panel
  js/ui/settings.js        Settings sheet
  js/ui/win.js             Winner party
  js/ui/anim.js            Character animator: faces and movement for every reaction
  js/themes/index.js       Theme registry, groups, and tokenStyle() which turns a palette into CSS variables
  js/themes/kit.js         Shared theme helpers: SVG, faces, defaults, and the theme field reference
  js/themes/<id>.js        One file per theme (15): art, palette, wording, particles and sounds
  js/sound.js              Sound engine (phone unlock, recovery), shared instruments, offline renderer for tests
  js/fx.js                 Confetti shapes and flying characters, styled by the theme
  js/art.js                Small shared line icons
  fonts/                   Self-hosted Fredoka, Nunito, Cinzel, Orbitron, Creepster, Press Start 2P, Rye and Pacifico (SIL OFL, see LICENSE.txt)
  icons/                   App icon (a fan of cards with a rainbow 7): icon.svg is the source, cards-*.png are rendered from it
server/
  server.js                Zero-dependency Node static server with security headers
test/
  rules.test.js            Scoring, validation and reducer
  odds.test.js             The draw pile, reshuffles and probabilities
  calibration.test.js      Plays 800 full games and checks the odds against what really happened
  themes.test.js           Every theme supplies every piece; all artwork is well-formed
  contrast.test.js         Every theme's colours meet WCAG AA contrast, in light and dark
  server.test.js           Static serving, security headers, no path traversal
tools/
  odds_calibration.mjs     Full-game simulator that measures how true the odds helper's figures are
  check_animations.py      Plays reactions in a browser: faces, timing, quick taps, frame rate, calm modes
  check_sounds.py          Renders every sound of every theme in a browser and checks it's audible and not clipping
docs/
  PRIVACY.md               What's stored, where, and what's never collected
  SECURITY.md              Threat model and controls
  REVIEW.md                Review log: what was checked, found and fixed in each release
Dockerfile, fly.toml       Deployment to Fly.io
```

## How it works

**One rule book.** `site/js/rules.js` holds the scoring rules and a reducer, `applyOp(game, op)`, which is the only way a game changes: `setup`, `bank`, `edit`, `undo`, `rematch`, `lobby` or `shuffle`. Every game read from storage is rebuilt by `sanitizeGame`, so bad data can't break the app.

**One store.** `site/js/store.js` owns all state. Screens call `dispatch(op)`; the store runs the reducer, saves, and tells subscribers what changed. `app.js` subscribes once and decides what follows a move: re-render, a chime for a new round, the winner party, closing the winner screen after an undo. Screens never write to storage themselves.

**Scoring** follows the publisher's FAQ:
1. Add up the number cards (0 to 12).
2. Double that if the player holds ×2.
3. Add the + cards (+2 to +10). These are never doubled.
4. Add 15 for a Flip 7 (seven different number cards).

A bust scores 0. When someone has reached the target at the end of a round, the highest score wins. If the top scores are tied, play another round.

**Adding a theme.**
1. Copy any file in `site/js/themes/` to `<id>.js`. `kit.js` lists every field.
2. Register it in `themes/index.js`.
3. Restart the local server (it builds its list of files at start-up), then check the art in the picker in light and dark.

Helpers in `kit.js`: `face()` for eyes, mouth and blush; `shade(colour, amount)` for darker or lighter tones of the player's colour; `scatter()` to place a motif around a background tile; `randomAvatar()` for flyers.

There's no CSS to write: the palette becomes CSS variables automatically. `npm test` fails until the theme has every piece and its colours pass the contrast check. `tools/check_sounds.py` then confirms its sounds are audible.

**Sound on phones.** All sounds are synthesised, so the app uses no audio files.
- **Unlocking:** the first tap anywhere unlocks audio. It listens for the end of a tap (`touchend`/`click`), because iPhone ignores audio started from the start of a touch.
- **Every sound resumes first:** if the phone has suspended audio, it's resumed before the sound plays. If it stays stuck for a second, the audio is rebuilt.
- **Older iPhones:** a silent looping clip keeps sound playing with the silent switch on.
- **Silent switch:** on iPhone (Safari 16.4 and later), sounds play even with the ring/silent switch on. The app's own speaker button mutes everything.
- **After interruptions:** audio is resumed automatically after a call or after switching apps.

**Saving on the phone.** The game, the theme, the settings and any half-scored round are kept in `localStorage` under `flip7.v4`. Games from earlier versions are migrated automatically.

## Running locally

Needs Node 22 or later. There are no npm packages to install.

```
npm start          # http://localhost:8080
npm test           # rules, odds (including 800 simulated games), themes, contrast and server tests
npm run check:odds # 4,000 simulated games against the odds helper
python3 tools/check_sounds.py   # needs Playwright; checks every sound against a running server
```

## Deploying

The Fly app deploys from this GitHub repo. Pushing to `main` redeploys it.

- `fly.toml` uses the London region (`lhr`) and port 8080, with a `/healthz` check. It sleeps when idle and wakes on the next visit.
- The image is `node:22-alpine` and runs as the unprivileged `node` user.

## Changing the icon

Edit `site/icons/icon.svg`, then render it:

```
for s in 512 192 180 64; do rsvg-convert -w $s -h $s site/icons/icon.svg -o site/icons/cards-$s.png; done
```

Phones keep Home Screen icons once a shortcut is added. To pick up a new icon, give the PNGs a new name (and update `index.html` and the manifest), then remove the shortcut and add it again.
