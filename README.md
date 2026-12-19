# Flip 7 scorekeeper

A cat-themed scorekeeper for the Flip 7 card game. Add players, score each round by tapping the cards each player kept, race to 200, and celebrate the winner with flying cats, rainbows and a chorus of meows.

One phone can keep score for the whole table, or several phones can share one live game using a 5-character game code. Separate tables can each run their own game at the same time.

Live at `https://flip-7-app.fly.dev` (or whatever name the Fly app was given).

---

## Code map

```
site/                      Everything the phone downloads (served as static files)
  index.html               Page skeleton: setup, board, round sheet, menus, winner overlay
  manifest.webmanifest     "Add to Home Screen" settings (name, icon, full-screen)
  css/app.css              All styles, in 10 numbered sections
  js/rules.js              Flip 7 rules, validation and the game reducer (shared with the server)
  js/app.js                UI controller: screens, scoring sheet, rooms, menus
  js/sync.js               Shared-game client: create/join rooms, live updates, recovery
  js/art.js                Inline SVG artwork: cats, stars, rainbows, background pattern
  js/sound.js              Synthesised sounds and meows (Web Audio, no audio files)
  js/fx.js                 Confetti, hearts, stars and flying cats
  fonts/                   Self-hosted Fredoka and Nunito (no third-party requests)
  icons/                   App icon: icon.svg is the source, PNGs are rendered from it
server/
  server.js                Zero-dependency Node server: static files, API, security headers
  rooms.js                 In-memory store of shared games
  limiter.js               Per-IP rate limiter
test/
  rules.test.js            Scoring, validation and reducer tests
  server.test.js           API, security and live-update tests against a real server
docs/
  SECURITY.md              Threat model and controls
  REVIEW.md                Technical review: decisions, risks, what's next
Dockerfile, fly.toml       Deployment to Fly.io
```

## How it works

**One rule book.** `site/js/rules.js` holds the scoring rules and a reducer, `applyOp(game, op)`, which is the only way a game changes. The phone uses it for local games, and the server imports the same file to referee shared games, so the two can never disagree.

**Scoring (official rules).** The number cards (0 to 12) are added up and doubled if the player holds ×2. Modifiers (+2 to +10) are then added without doubling. Seven different number cards is a Flip 7, worth a 15-point bonus that isn't doubled. A bust scores 0. At the end of a round, if someone has reached the target, the highest score wins; if the top scores are tied, play continues.

**Moves.** Every change is an op: `setup`, `bank`, `edit`, `undo`, `rematch` or `lobby`. `bank` and `undo` carry the round number they expect. If two phones bank the same round at once, the second is refused as "stale" rather than creating a duplicate round.

**Shared games ("rooms").**

```
phone A --POST /api/rooms/:code/ops--> server --applyOp--> new game
   ^                                     |
   +------ Server-Sent Events <----------+----> phone B, phone C ...
```

- Rooms live in the server's memory. Fly stops the machine when nobody is using it, which wipes them.
- Each phone keeps its own copy. On reconnecting, the first phone re-seeds the room (`POST /api/rooms/:code/seed`), so games survive restarts.
- If Fly runs two machines, a machine that doesn't have a room asks the other over Fly's private network and replays the request to it (the `fly-replay` header).

**Saving on the phone.** The game, sound setting, any half-scored round and the room code are kept in `localStorage` under `flip7.v3`. Games saved by the earlier single-file version are migrated automatically.

## API

| Method and path | Body | Returns |
|---|---|---|
| `GET /healthz` | | `{ ok, rooms }` |
| `POST /api/rooms` | `{ game }` (dealt) | `201 { code, game, version, viewers }` |
| `GET /api/rooms/:code` | | `200 { code, game, version, viewers }` or `404` |
| `POST /api/rooms/:code/ops` | `{ op }` | `200 { game, version }`, `409` stale, `400` invalid, `404` |
| `POST /api/rooms/:code/seed` | `{ game }` | `201` created, `409` exists |
| `GET /api/rooms/:code/events` | | SSE stream: `game` (full state), `viewers` (count) |

Codes are 5 characters from `ABCDEFGHJKMNPQRSTUVWXYZ23456789`, which leaves out look-alikes such as 0/O and 1/I/L.

## Running locally

Needs Node 22 or later. There are no npm packages to install.

```
npm start          # http://localhost:8080
npm test           # 28 tests: rules, API, security, live updates
```

## Deploying

The Fly app deploys from this GitHub repo through the Fly dashboard. Pushing to `main` redeploys it.

- `fly.toml` uses the London region (`lhr`) and port 8080, with a `/healthz` check. It sleeps when idle and wakes on the next visit.
- The image is `node:22-alpine` and runs as the unprivileged `node` user.

## Changing the icon

Edit `site/icons/icon.svg`, then render it:

```
for s in 512 192 180; do rsvg-convert -w $s -h $s site/icons/icon.svg -o site/icons/icon-$s.png; done
rsvg-convert -w 64 -h 64 site/icons/icon.svg -o site/icons/favicon.png
```
