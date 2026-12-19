# Security

## What there is to protect

Very little, by design. The app has no accounts, no server-side data, no API and no third-party requests. It runs entirely on the phone and stores the game in that phone's browser. The only input is player names and scores.

The realistic risks are:

1. **Script injection** through a player name.
2. **Corrupted saved data** breaking the app.
3. **The server leaking files** or being used to frame the app.
4. **Supply chain**: compromised dependencies.

## Controls

| Risk | Control | Where |
|---|---|---|
| Script injection | Names are cleaned (control and bidi characters stripped, 18-character cap) and always HTML-escaped when rendered. Player colours come from a fixed palette, so nothing typed reaches CSS. | `rules.cleanName`, `rules.sanitizePlayers`, `app.js esc()` |
| Script injection (defence in depth) | Content-Security-Policy `script-src 'self'`: no inline scripts and no third-party hosts. `connect-src 'none'` (the app makes no network calls), `object-src 'none'`, `base-uri 'none'`, `frame-ancestors 'none'`. | `server.js SECURITY_HEADERS` |
| Corrupted saved data | Everything read from `localStorage` is rebuilt field by field by `sanitizeGame` and `sanitizeEntry`; unknown fields are dropped. All changes go through `applyOp`, which checks the round number, entry count and limits. | `rules.js` |
| Path traversal | Static files are read into an allow-list at start-up. Only those exact paths can be served, so no file path is ever built from the URL. | `server.js loadStatic` |
| Abuse of the server | Only GET and HEAD are accepted. Header and request timeouts are short. There are no endpoints that take input. | `server.js` |
| Clickjacking and sniffing | `X-Frame-Options: DENY`, `nosniff`, `Referrer-Policy: no-referrer`, COOP/CORP same-origin, HSTS, and a restrictive Permissions-Policy. | `server.js` |
| Supply chain | No npm dependencies at runtime or build time. Fonts are self-hosted, so no Google Fonts requests and no IP leakage to third parties. Theme names, wording and art are fixed in the app's own files. | `package.json`, `site/fonts`, `site/js/themes/` |
| Container | Official `node:22-alpine` image, running as the non-root `node` user, with tests and docs excluded from the image. | `Dockerfile`, `.dockerignore` |

## Accepted risks

- **`style-src 'unsafe-inline'`** is allowed because player colours and theme colours are set with inline style attributes. Every value comes from the app's own files: palette colours in `rules.COLORS` and theme palettes in `site/js/themes/`. Nothing a user types reaches them, so this isn't exploitable.
- **Anyone holding the phone can change the scores.** That's how a party game works.

## Reporting a problem

Raise a private issue on the GitHub repository.
