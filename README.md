# Flip 7 scorekeeper

A scorekeeper for the Flip 7 card game, with 15 themes, from cats and dragons to Christmas and cars. Add players, score each round by tapping the cards each player kept, race to 200, and celebrate the winner.

One phone keeps score for the whole table. Everything runs on the phone, and the game is saved on it automatically.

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
| | Red panda | Red pandas | Squeaks, bamboo knocks and a marimba |
| | Axolotl | Axolotls | Bloops, giggles and a kalimba |
| | Dinosaurs | Dinos | Stomps, jungle drums and roars |
| Fantasy | Unicorns | Unicorns | Harp runs, twinkling bells and a whinny |
| | Dragons | Dragons | Fire whooshes, wing beats and an epic fanfare |
| | Castles | Knights | Lute plucks, bells, fanfares and a sad trombone |
| Seasons | Christmas | Snowmen | Sleigh bells and Jingle Bells on chimes |
| | Easter | Bunnies | Egg taps, birdsong and a flute |
| | Halloween | Pumpkins | Ghostly ooos, bat squeaks and a spooky organ |
| Explore | Space | Aliens | Bloops, lasers, theremin and a lift-off |
| | Underwater | Octopuses | Bubbles, harp runs and whale song |
| Machines | Cars | Cars | Clicks, horns, revs and tyre squeals |
| | Planes | Planes | Cabin chimes and jet fly-pasts |
| | Future | Robots | Blips, glitches and synth runs |

### Choosing a theme

The setup screen shows the current theme as a card. Tap **Change**, or use **Menu → Change theme**, to open the theme picker:

- **Preview at the top:** the theme drawn in its own colours and fonts, with its character in three moods, a description of its sounds, and a sample leader badge and button.
- **Group chips:** All, Animals, Fantasy, Seasons, Explore and Machines, plus **Surprise me**.
- **Theme cards:** every theme as a card painted in its own colours. Tapping a card previews it and plays its hello sound, without changing anything yet.
- **Hear it:** plays a sample of that theme's sounds.
- **Use / Keep:** applies the theme. **×** closes the picker and keeps the current theme.

## Code map

```
site/                      Everything the phone downloads (served as static files)
  index.html               Page skeleton: setup, board, round sheet, theme picker, menus, winner overlay
  manifest.webmanifest     "Add to Home Screen" settings (name, icon, full-screen)
  css/app.css              All styles; every colour and font is a CSS variable set from the theme
  js/rules.js              Flip 7 rules, validation and the game reducer (pure, fully tested)
  js/themes/index.js       Theme registry, groups, and tokenStyle() which turns a palette into CSS variables
  js/themes/kit.js         Shared theme helpers: SVG, faces, defaults, and the theme field reference
  js/themes/<id>.js        One file per theme (15): art, palette, wording, particles and sounds
  js/app.js                UI controller: screens, scoring sheet, theme card and picker, menus
  js/sound.js              Synthesised sound building blocks, phone audio unlock, offline renderer for tests
  js/fx.js                 Confetti shapes and flying characters, styled by the theme
  js/art.js                Small shared line icons
  fonts/                   Self-hosted Fredoka, Nunito, Cinzel, Orbitron and Creepster (SIL OFL, see LICENSE.txt)
  icons/                   App icon: icon.svg is the source, PNGs are rendered from it
server/
  server.js                Zero-dependency Node static server with security headers
test/
  rules.test.js            Scoring, validation and reducer
  themes.test.js           Every theme supplies every piece; all artwork is well-formed
  contrast.test.js         Every theme's colours meet WCAG AA contrast, in light and dark
  server.test.js           Static serving, security headers, no path traversal
tools/
  check_sounds.py          Renders every sound of every theme in a browser and checks it's audible and not clipping
docs/
  SECURITY.md              Threat model and controls
  REVIEW.md                Review log: what was checked, found and fixed in each release
Dockerfile, fly.toml       Deployment to Fly.io
```

## How it works

**One rule book.** `site/js/rules.js` holds the scoring rules and a reducer, `applyOp(game, op)`, which is the only way a game changes: `setup`, `bank`, `edit`, `undo`, `rematch` or `lobby`. Every game read from storage is rebuilt by `sanitizeGame`, so bad data can't break the app.

**Scoring** follows the publisher's FAQ:
1. Add up the number cards (0 to 12).
2. Double that if the player holds ×2.
3. Add the + cards (+2 to +10). These are never doubled.
4. Add 15 for a Flip 7 (seven different number cards).

A bust scores 0. When someone has reached the target at the end of a round, the highest score wins. If the top scores are tied, play another round.

**Adding a theme.**
1. Copy any file in `site/js/themes/` to `<id>.js`. `kit.js` lists every field.
2. Register it in `themes/index.js`.

There's no CSS to write: the palette becomes CSS variables automatically. `npm test` fails until the theme has every piece and its colours pass the contrast check. `tools/check_sounds.py` then confirms its sounds are audible.

**Sound on phones.** All sounds are synthesised, so the app uses no audio files.
- **Unlocking:** the first tap anywhere unlocks audio.
- **Silent switch:** on iPhone (Safari 16.4 and later), sounds play even with the ring/silent switch on. The app's own speaker button mutes everything.
- **After interruptions:** audio is resumed automatically after a call or after switching apps.

**Saving on the phone.** The game, the theme, the sound setting and any half-scored round are kept in `localStorage` under `flip7.v4`. Games from earlier versions are migrated automatically.

## Running locally

Needs Node 22 or later. There are no npm packages to install.

```
npm start          # http://localhost:8080
npm test           # rules, themes, contrast and server tests
```

## Deploying

The Fly app deploys from this GitHub repo. Pushing to `main` redeploys it.

- `fly.toml` uses the London region (`lhr`) and port 8080, with a `/healthz` check. It sleeps when idle and wakes on the next visit.
- The image is `node:22-alpine` and runs as the unprivileged `node` user.

## Changing the icon

Edit `site/icons/icon.svg`, then render it:

```
for s in 512 192 180; do rsvg-convert -w $s -h $s site/icons/icon.svg -o site/icons/icon-$s.png; done
rsvg-convert -w 64 -h 64 site/icons/icon.svg -o site/icons/favicon.png
```
