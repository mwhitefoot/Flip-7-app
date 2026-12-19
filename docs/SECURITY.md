# Security

## What there is to protect

Very little, by design. The app has no accounts, no server-side data, no API, no network calls and no third-party requests. What's stored and why is in [PRIVACY.md](PRIVACY.md). It runs entirely on the phone and stores the game in that phone's browser. The only input is player names and scores.

The realistic risks are:

1. **Script injection** through a player name.
2. **Corrupted saved data** breaking the app.
3. **The server leaking files** or being used to frame the app.
4. **Supply chain**: compromised dependencies.

## Controls

| Risk | Control | Where |
|---|---|---|
| Script injection | Names are cleaned (control and bidi characters stripped, 18-character cap) and always HTML-escaped when rendered. Player colours come from a fixed palette, so nothing typed reaches CSS. | `rules.cleanName`, `rules.sanitizePlayers`, `ui/dom.js esc()` |
| Script injection (defence in depth) | Content-Security-Policy `script-src 'self'`: no inline scripts and no third-party hosts. `connect-src 'none'` (the app makes no network calls), `media-src 'self' blob:` (only the silent clip the app makes itself for older iPhones), `object-src 'none'`, `base-uri 'none'`, `frame-ancestors 'none'`. The only HTML built from text outside the app's own files goes through `esc()`; the info sheet takes only fixed help text. | `server.js SECURITY_HEADERS` |
| Corrupted saved data | Everything read from `localStorage` is rebuilt field by field by `sanitizeGame` and `sanitizeEntry`; unknown fields are dropped, and the shuffle marker is clamped to the rounds played. Settings are checked against known values (an unknown theme falls back to Cats). All changes go through `applyOp`, which checks the round number, entry count and limits. If the odds helper sees more copies of a card than the deck holds, it treats the deck as reshuffled rather than showing a wrong figure. | `rules.js`, `store.js`, `odds.js` |
| Path traversal | Static files are read into an allow-list at start-up. Only those exact paths can be served, so no file path is ever built from the URL. | `server.js loadStatic` |
| Abuse of the server | Only GET and HEAD are accepted. Header and request timeouts are short. There are no endpoints that take input. | `server.js` |
| Clickjacking and sniffing | `X-Frame-Options: DENY`, `nosniff`, `Referrer-Policy: no-referrer`, COOP/CORP same-origin, HSTS, and a restrictive Permissions-Policy. | `server.js` |
| Caching | Pages and scripts are served `no-cache` (revalidated with ETags), so a fix reaches phones on the next visit. Only fonts are cached for a week. | `server.js` |
| Supply chain | No npm dependencies at runtime or build time. Fonts are self-hosted, so no Google Fonts requests and no IP leakage to third parties. Theme names, wording and art are fixed in the app's own files. | `package.json`, `site/fonts`, `site/js/themes/` |
| Container | Official `node:22-alpine` image, running as the non-root `node` user, with tests and docs excluded from the image. | `Dockerfile`, `.dockerignore` |

## Accepted risks

- **`style-src 'unsafe-inline'`** is allowed because player colours and theme colours are set with inline style attributes. Every value comes from the app's own files: palette colours in `rules.COLORS` and theme palettes in `site/js/themes/`. Nothing a user types reaches them, so this isn't exploitable.
- **Anyone holding the phone can change the scores.** That's how a party game works.
- **`localStorage` isn't encrypted.** It holds only names and scores; anyone with the unlocked phone can see them in the app anyway.

## Reporting a problem

Raise a private issue on the GitHub repository.
