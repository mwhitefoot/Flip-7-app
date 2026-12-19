# Security

## What there is to protect

The app holds no accounts, passwords, emails or payment data. The only user input is player names and scores. The realistic risks are:

1. **Script injection** through a player name, shown on other people's phones in a shared game.
2. **Abuse of the public API**: flooding it, filling memory, or using it to store arbitrary data.
3. **Tampering** with someone else's game.
4. **Leaking server files** through the static file server.
5. **Supply chain**: compromised dependencies.

## Controls

| Risk | Control | Where |
|---|---|---|
| Script injection | Names cleaned (control and bidi characters stripped, 18-character cap) on the phone and the server. Always HTML-escaped when rendered. Colours restricted to a fixed palette, so nothing user-supplied reaches CSS. | `rules.cleanName`, `rules.sanitizePlayers`, `app.js esc()` |
| Script injection (defence in depth) | Content-Security-Policy `script-src 'self'`, with no inline scripts or third-party script hosts. `object-src 'none'`, `base-uri 'none'`, `frame-ancestors 'none'`. | `server.js SECURITY_HEADERS` |
| Malformed data | Every game from the network or storage is rebuilt field by field by `sanitizeGame`/`sanitizeEntry`; unknown fields are dropped. Moves only go through `applyOp`, which checks the round number, entry count and limits. | `rules.js` |
| Flooding | Per-IP token buckets: 10 new rooms per 10 minutes, 120 moves per minute, 300 reads per minute. 20 live connections per IP, 50 phones per room, 5,000 rooms. Rate-limiter memory is capped. | `limiter.js`, `rooms.js`, `server.js` |
| Large or slow requests | 32 KB body limit, JSON content type required, 15-second header timeout and 30-second request timeout. | `server.js readJson` |
| Memory growth | Idle rooms expire after 24 hours; up to 300 rounds and 12 players per game. | `rooms.js`, `rules.LIMITS` |
| Path traversal | Static files are read into an allow-list at start-up. Only those exact paths can be served, so no file path is ever built from the URL. | `server.js loadStatic` |
| Clickjacking and sniffing | `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, COOP/CORP same-origin, HSTS, and a restrictive Permissions-Policy. | `server.js` |
| Supply chain | No npm dependencies at runtime or build time. Fonts are self-hosted, so no Google Fonts requests and no IP leakage to third parties. | `package.json`, `site/fonts` |
| Container | Official `node:22-alpine` image, running as the non-root `node` user, with tests and docs excluded from the image. | `Dockerfile`, `.dockerignore` |
| Private network endpoint | The machine-to-machine room lookup listens on port 8081, which isn't exposed publicly. It only answers whether a room code exists, with an empty body. | `server.js internal` |

## Accepted risks

- **Anyone with a game code can score in that game.** That's the point of a party game. Codes are random (31^5, about 28.6 million) and lookups are rate-limited, so guessing a live code is impractical. Don't use the app for anything that matters more than bragging rights.
- **No accounts, so no audit trail** of which phone made which change.
- **`style-src 'unsafe-inline'`** is allowed because player colours are set with inline style attributes. Only palette colours can reach them, so this isn't exploitable. It could be removed by switching to colour classes.
- **Rooms are in memory.** A restart wipes them until a phone re-seeds. A phone could re-seed a lost room with a modified copy; the effect is limited to that one game.

## Reporting a problem

Raise a private issue on the GitHub repository.
