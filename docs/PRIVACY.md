# Privacy

**Short version:** names and scores stay on the phone that's keeping score. Nothing is sent to us or anyone else. There are no accounts, no cookies, no analytics, no ads and no tracking.

## What's stored, and where

Everything lives in the browser's `localStorage` on that phone, under one key, `flip7.v4`:

| What | Why |
|---|---|
| Player names (up to 18 characters each) and the order they deal | To show the scoreboard |
| Each round's cards or typed score, and (with the odds helper) Second Chances and the card that bust a player | To add up scores, undo, edit a past round, and count the deck |
| Target score, game finished or not, and where the deck was last shuffled | To run the game and the odds helper |
| Settings: sound on or off, theme, character animations on or off, odds helper on or off, count earlier rounds | To remember choices |
| A round you were halfway through scoring | So it isn't lost if the phone locks |

Nothing else is stored. Names can be nicknames; the app doesn't need real names.

## What's never collected

- No accounts or sign-in, so no email addresses or passwords.
- No analytics, crash reporting, advertising or tracking scripts.
- No cookies.
- No network requests from the app at all. The Content-Security-Policy sets `connect-src 'none'`, so the browser would block one even if the code tried.
- No third-party fonts or CDNs. Fonts are served from the app itself, so loading the page doesn't tell Google or anyone else who you are.
- No microphone, camera or location. Sounds are generated on the phone; nothing is recorded.

## The server

The app is served from Fly.io as static files. Like any web host, Fly.io may keep standard access logs (IP address, time, page requested, browser type) for operations and security. The app adds nothing to those requests: no names, scores or identifiers. The server has no endpoint that accepts data.

## Deleting your data

- **In the app:** Menu → Settings → Privacy → **Clear everything on this phone**. This removes the game and settings, including copies kept by earlier versions.
- **In the browser:** clearing the site's data for `flip-7-app.fly.dev` does the same.
- **Removing the Home Screen shortcut** on iPhone also clears it.

## Changes

Any change to what's stored will be listed here and in [REVIEW.md](REVIEW.md) before it ships.
