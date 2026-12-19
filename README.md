# Flip 7 scorekeeper

A scorekeeper for the Flip 7 card game, with four themes to choose from: Cats, Space, Castles and Future. Add players, score each round by tapping the cards each player kept, race to 200, and celebrate the winner.

One phone keeps score for the whole table. Everything runs on the phone, and the game is saved on it automatically.

Live at `https://flip-7-app.fly.dev`.

---

## Themes

Each theme changes the whole app: colours, fonts, background, the players' characters, the wording, the confetti, the winner party and every sound.

| Theme | Characters | Look | Sounds | Winner party |
|---|---|---|---|---|
| Cats | Cats | Pink sky with cat faces and stars (follows light/dark mode) | Pops, chimes, synthesised meows | Rainbows, tumbling cats, hearts and stars, a chorus of meows |
| Space | Aliens | Indigo night, planets and comets | Bloops, lasers, theremin, power-down | A ringed planet rises, rockets fly past, a lift-off whoosh |
| Castles | Knights | Parchment and royal red by day, wine and gold by night | Lute plucks, bells, trumpet fanfare, a sad trombone for a bust | A castle with banners, flying crowns, fanfare, bells and cheering |
| Future | Robots | Graphite with neon cyan, magenta and lime | Digital blips, glitches, synth arpeggios, robot chirps | A synthwave sun and neon grid, flying saucers, a synth sequence |

Pick a theme on the setup screen, or at any time from **Menu → Change theme**.

## Code map

```
site/                      Everything the phone downloads (served as static files)
  index.html               Page skeleton: setup, board, round sheet, menus, winner overlay
  manifest.webmanifest     "Add to Home Screen" settings (name, icon, full-screen)
  css/app.css              All styles; section 1 holds the colour and font tokens for each theme
  js/rules.js              Flip 7 rules, validation and the game reducer (pure, fully tested)
  js/themes.js             The four themes: characters, artwork, wording, particles and sounds
  js/app.js                UI controller: screens, scoring sheet, theme picker, menus
  js/sound.js              Synthesised sound building blocks (Web Audio, no audio files)
  js/fx.js                 Confetti and flying characters, styled by the theme
  js/art.js                Small shared line icons
  fonts/                   Self-hosted Fredoka, Nunito, Cinzel and Orbitron (SIL OFL, see LICENSE.txt)
  icons/                   App icon: icon.svg is the source, PNGs are rendered from it
server/
  server.js                Zero-dependency Node static server with security headers
test/
  rules.test.js            Scoring, validation and reducer
  themes.test.js           Every theme supplies every piece; all artwork is well-formed
  server.test.js           Static serving, security headers, no path traversal
docs/
  SECURITY.md              Threat model and controls
  REVIEW.md                The 10-round review: what was checked, found and fixed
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

**Adding a theme.** Add an object to `THEMES` in `themes.js` with the fields listed at the top of that file, and add a `:root[data-skin="<id>"]` token block in `app.css`. `test/themes.test.js` fails until every piece is there.

**Saving on the phone.** The game, the theme, the sound setting and any half-scored round are kept in `localStorage` under `flip7.v4`. Games from earlier versions are migrated automatically.

## Running locally

Needs Node 22 or later. There are no npm packages to install.

```
npm start          # http://localhost:8080
npm test           # rules, themes and server tests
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
