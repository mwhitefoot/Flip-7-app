# Review log, version 3.0 (December 2026)

Version 3.0 adds four themes, a new app icon and removes online play. Before release it went through ten review rounds from four viewpoints: CTO, user, player and reviewer. Each round used real checks (automated tests, browser runs and measurements), not opinion alone. Findings were fixed before the next round.

## Summary

| # | Viewpoint | What was checked | Found | Result |
|---|---|---|---|---|
| 1 | Reviewer | Screenshots of all 4 themes × light/dark × 5 screens (setup, board, round sheet, review, winner) | 5 issues | Fixed |
| 2 | Player | Every theme sound (28 in all) played in a real browser | None | Pass |
| 3 | User | First run, picking a theme, adding players, switching theme mid-game, reload | 2 issues | Fixed |
| 4 | CTO | Code read: dead code, comments, security policy, versioning | 4 issues | Fixed |
| 5 | Player | Scoring and tie rules against the publisher's FAQ | None | Pass |
| 6 | Reviewer | Accessibility: measured text contrast (WCAG AA) and tap-target size on every screen, every theme | 30+ contrast failures, 1 small target | Fixed: 0 remaining |
| 7 | Player | A full game in each theme: Flip 7 with ×2 and +10, bust, typed score, reload mid-round, undo, fixing a round, the win, Escape, rematch; 12 players on a 360px phone | 2 issues | Fixed |
| 8 | CTO | Page weight, requests, load time, reduced motion, memory clean-up after parties | None | Pass |
| 9 | Reviewer | Final visual pass of every theme after the fixes | 2 issues | Fixed |
| 10 | CTO | Sign-off: full test suite, docs, deploy | None | Pass |

## Findings and fixes

**Round 1 (reviewer, visual)**
- **Castles:** "Let the games begin · 4 players" wrapped onto two lines in Cinzel. Changed to "Begin the quest".
- **Win card pushed off the top in Space.** Focusing the Rematch button scrolled the overlay. Focus no longer scrolls.
- **Castles dark:** the red Bust text was hard to read on dark wine. It now has a lighter red in dark mode.
- **Dark themes:** some number cards (7, 8, 12) were dark text on a dark card. Card digits are now lightened automatically in dark mode.
- **Theme picker below the fold** on setup, so easy to miss. It's now the first card, with the theme's character peeking over it.

**Round 3 (user, first run)**
- **Theme blurbs wrapped onto three lines.** Shortened to two or three words each.
- **Theme tiles were taller than they needed to be.** Tightened.

**Round 4 (CTO, code read)**
- **Online-play remnants:** the server API, client sync and share screens, plus comments that still mentioned them. Removed. The server is now static-only.
- **An unused wording key** (`words.round`). Removed.
- **The CSP still allowed network calls.** Now `connect-src 'none'`.
- **Version and descriptions out of date.** Bumped to 3.0.0 and updated.

**Round 5 (player, rules).** The publisher's FAQ confirms the scoring order:
1. Number cards.
2. ×2, which doubles the number cards only.
3. The + cards.
4. The +15 bonus.

It also confirms that players tied over 200 keep playing until there's one winner. Both already matched the code, so nothing changed.

**Round 6 (reviewer, accessibility).** Measured contrast on every visible text element:
- **Problems found:**
  - player names in orange and amber
  - white text on light green or pink badges
  - the pale pink selected target
  - pale history scores
  - the 2 and 3 card colours
  - the grey detail text in Cats
- **Fixes:**
  - status colours designed for 5:1 contrast or better
  - history headers in ink with a colour underline
  - the selected target shown with an underline instead of pink text
  - darker card hues
  - a darker grey
- **Small target:** "Clear" was a 36×20 tap target; it's now 44×44.
- **Player name on the scoring banner:** chosen as dark or light text based on the player's colour.

Result: 0 failures in all six theme/mode combinations.

**Round 7 (player, full games)**
- **12 players on a 360px phone:** the header subtitle wrapped onto two lines. It now truncates on one line.
- **A round where nobody scored** showed a "+0" badge on every player. Badges now only appear for points or a bust.

**Round 8 (CTO, performance).** The whole app is about 135 KB over 16 requests, with the DOM ready in under 50 ms locally. With reduced motion on, no flyers or particles run. Four back-to-back parties created 35 flyers, and all were removed afterwards, so nothing leaks.

**Round 9 (reviewer, final visual)**
- **Win card shifted off-centre.** This was a real bug: tapping a button on the win screen let the browser scroll the overlay, because the flying characters sit outside the screen. The overlay now uses `overflow: clip`.
- **Castles:** the selected-theme tick covered the tile's name. It's moved to the corner over the character.

**Round 10 (CTO, sign-off).**
- 37 automated tests pass: rules, the theme contract and the server.
- The docs are updated and the build is deployed.

## Known limits

- **Sound quality is untested by ear.** Every sound is checked to play without errors, but loudness and taste haven't been judged by listening. Each theme's sounds are tuned in `themes.js` (the `sfx` block) if anything is too loud or grating.
- **iPhone silent switch:** on iPhone, the ring/silent switch mutes the app's sounds.
- **One of each + card:** the score sheet allows one of each + card and one ×2, as in the standard deck. House variants can use "Rather type the score?".
- **Old claude.ai version:** the earlier single-file version on claude.ai is out of date. The Fly app is the one to use.
