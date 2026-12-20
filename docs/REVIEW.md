# Review log

## Version 6.1 (December 2026): characters come alive

**What changed**
- **Five faces for every character in all 45 themes:** happy, laughing, curious, sad and cross. The old "sad" face had brows that slanted down to the middle, which read as cross. Sad now has worried brows and a tear, and cross has its own pulled-down brows and a grimace.
- **Reactions** to everything that happens: picked, card added, bust, Second Chance, Flip 7, round banked, review, winner, added, moved and removed players, and the theme preview. The full list is in the README.
- **Idle life:** a slow breath and a blink, each character on its own timing.
- **The leaderboard moves instead of jumping.** Cards slide to their new places, and bars and runners travel on from where they were, not from zero.
- **A setting** to turn movement off (Settings → Theme → Character animations). The phone's reduce-motion setting is respected too.

### Animator review

| Principle | How it's applied |
|---|---|
| Anticipation | Every jump starts with a squash down: hop, flip, dance |
| Squash and stretch | Kept to about 10% so characters stay recognisable |
| Follow-through | A landing squash, then a small overshoot before settling |
| Slow in, slow out | Each pose-to-pose step eases on its own. Jumps slow into the peak and speed into the landing. A first draft used one curve for the whole move, which bunched the early poses; it was changed |
| Arcs and secondary action | Shakes rotate as well as slide; laughs wobble as they bounce |
| Staging | One reaction per character at a time (a new one replaces the old). On the leaderboard, reactions run one after another down the table, 0.14 seconds apart, so the eye can follow |
| Acting | A bust is cross first, then sulks: two beats, not one. A Flip 7 is a literal flip |
| Timing | 0.35 seconds for a nod, 0.56 for a hop, about 1 second for a laugh or flip, 3 seconds for the winner's dance |

### UX review

The aim was "don't ruin the app".
- **Never in the way.** Nothing waits for an animation. The only delay is a fifth of a second when removing a player, so the character can shrink away, and double taps are ignored while that runs. Seven quick taps while characters move all register.
- **No layout shift.** Only `transform` is animated, and faces are swapped inside the same SVG element, so nothing reflows and no running move is cut off.
- **Quiet when it should be.** The idle movement is a 1.5% breath and a blink every few seconds, so a still board stays calm. The big moments (Flip 7, the winner) get the big moves.
- **Meaning, not decoration.** Every reaction says something about the game: who's up, who scored, who bust, who won.
- **Accessible.** The characters are decorative (`aria-hidden`), so screen readers are unaffected. With reduce-motion or the setting off, the faces still tell the story without movement.
- **One bug found in testing.** Switching animations off didn't stop the idle breathing on some screens (a CSS specificity slip). Fixed, and now covered by the check below.

### Checks

| Check | Result |
|---|---|
| `npm test`, plus a new test that every theme draws five different faces | 267 of 267 pass |
| A sheet of all 225 faces (45 themes × 5 moods) | All read clearly |
| `tools/check_animations.py` (new): faces during and after each reaction, quick taps, 12 players reacting at once, animations off, reduce motion, console errors | 15 of 15 pass. 95% of frames under 17 ms with 12 characters reacting |
| Filmstrips of bust, Flip 7, picked, round banked, players added and the winner | Moves read clearly and settle back. The hero overlaps its name for a moment at the top of a flip, which was left in as part of the joke |
| Full games, 12 players on a 360px phone, contrast and tap-target check on every screen in all 45 themes | No issues |

---

## Version 6.0 (December 2026): 30 new themes (45 in all)

**What changed**
- **30 new themes,** five in each group, and a new **Fun** group:
  - **Animals:** Dogs, Penguins, Bees, Frogs, Owls
  - **Fantasy:** Pirates, Gnomes, Fairies, Ninjas, Monsters
  - **Seasons:** Valentine's, Fireworks, Beach, Snow day, Lunar New Year
  - **Explore:** Ancient Egypt, Wild West, Safari, Camping, Volcano
  - **Machines:** Trains, Diggers, Fire engines, Submarines, Arcade
  - **Fun:** Birthday, Sweets, Disco, Rock band, Football
- Each one has its own character in three moods, palette (most with a dark version), background pattern, winner backdrop, flyers, confetti, progress icon, trophy, wording and seven sounds.
- **Three new fonts** for headings, all self-hosted under the SIL Open Font Licence: Press Start 2P (Arcade), Rye (Wild West) and Pacifico (Valentine's). The browser only downloads a font when a theme that uses it is on screen.
- **New shared pieces:** `kit.shade()` for darker and lighter tones of a player's colour, and a music-note confetti shape.
- **Picker readability:** the theme cards, the preview and the setup theme card now fade the background pattern behind the text. Some of the new patterns are busier, and without the fade a balloon or a pitch line could sit behind a word.

### CTO review

**Structure.** Nothing structural had to change to go from 15 to 45 themes, which is the test of the v4 theme kit. Each theme is one file of about 50 lines that calls `defineTheme`. The contract test checks every field, and the contrast test checks every palette. All 30 passed the contrast rules first time.

**Size.** The theme code is about 230 KB, or 60 KB compressed. It's all loaded at start-up because the picker needs every preview. That's fine on a phone today. Loading themes on demand would be the next step if the count doubles again.

**Sound.** All 315 sounds (45 themes × 7) were rendered and measured. The first run found 10 taps too quiet to hear on a phone, mostly short noise clicks (snow crunch, twig snap, party popper). Each now has a short tone under it, and all pass. The run was repeated three times because some sounds use random noise.

**Originality.** Every character is original and none uses a brand, a club or a real person.
- The first Monsters draft (a green, round, one-eyed monster with little horns) was too close to a well-known film character. It was redrawn with two mismatched eyes and a teal default.
- The trains have their face in the cab window, not on the front of the engine.
- Football uses no club colours or crests.
- Birthday plays an original jingle.
- Disco's wording avoids song titles.

**Checks**

| Check | Result |
|---|---|
| `npm test`: every theme's fields, artwork and moods, contrast in every mode, rules, odds, server | 266 of 266 pass |
| Sound render of all 315 sounds | First run: 10 taps too quiet. Fixed; 315 of 315 pass on three runs |
| Contrast and tap-target check on every screen, all 45 themes, light and dark | 0 issues |
| Full games in Arcade, Wild West, Valentine's, Lunar New Year, Fire engines, Pirates and Ancient Egypt (the new fonts and longest names), plus 12 players on a 360px phone | No errors, no sideways scrolling |
| Contact sheets of every new theme (characters in three moods and two colours, mascot, pattern, backdrop, flyers, icons) in light and dark | Firework rocket too squat, yeti faces too dark, cupcake stripes crossing faces, guitar unclear, monster too close to a film character. All redrawn |
| Theme picker with 45 themes in light and dark | Patterns ran behind card text. Fixed with the fade |

### CEO review

**Who it's for.** Families and friends choosing a theme is part of the fun. Going from 15 to 45 gives every child at the table something that's theirs (dogs, diggers, football, unicorns) and gives grown-ups some they'll smile at (disco, rock band, arcade).

**Risk.** More themes means more chance of something looking like someone else's character. That's why each was checked against well-known characters and one was redrawn. The fan-made, unofficial positioning is unchanged.

**Next.** With 45 themes, the chips do most of the work. If it grows further, a "recently used" row at the top of the picker would help more than more groups.

---

## Version 5.3 (December 2026): odds engine audit and rebuild

**Why.** The figures still didn't feel right in play. This time the engine was tested against full games, not against its own assumptions.

**How it was audited**
- The deck and rules were re-checked against the publisher's rulebook: 94 cards (79 numbers, 6 modifiers, 9 action cards), finished rounds set aside, and a reshuffle only when the deck runs out, with cards in front of players left where they are.
- A new simulator, `tools/odds_calibration.mjs`, plays whole games with those rules. It shares no code with the engine and holds the real pile as a list of cards.
- Before every card it compares what the app would show with the true chance from the real pile, and records whether the player bust.

**What it found in 5.2**

| Finding | Effect |
|---|---|
| The core sum was right. With every card entered, the first deck matched the truth exactly. | None |
| **The deck runs out about once or twice a game (around round five), and the app only knew if someone tapped "Deck reshuffled?" at that moment.** Otherwise it kept counting a deck that no longer existed. | After a reshuffle the figures were 12 points out on average, nearly always too low. It showed 34% where players really bust 38.5% of the time, and often showed about 0% |
| Action cards were counted as still in the deck unless each one was entered. | Figures too low, and worse as the deck ran down |
| The compounding figures gave up when the pile ran out part-way through. | Too low near the end of a deck |

Overall, 5.2 was more than 10 points out on 24% of cards.

**What changed**
- **The engine works out reshuffles itself** (`deckNow`). It walks the rounds in order. When a round needs more cards than the pile had, the pile ran out during that round, so it starts again from a full deck less the cards on the table.
- **Action cards are no longer entered.** The pile is assumed to hold them in the usual proportion. The Freeze and Flip Three buttons are gone, which also means fewer taps.
- **A bust with no card picked** shares the duplicate between the numbers the player held. Picking it is now optional.
- **Only cards actually entered can prove a reshuffle.** Guessed cards are worked out afresh from the latest counts each time. An earlier draft let a wrong guess trigger a false reshuffle; the simulator caught it (the "shuffled early" prompt was appearing in up to 19% of official-rules play, now under 0.5%).
- **A bust with no cards, or a typed score,** takes a typical hand out evenly and marks the figures as rougher.
- **Keep-flipping figures** carry on into the reshuffled deck when the pile runs out.
- **Early shuffles:** a "Just shuffled?" button, a clearer setting ("Deck carries over between rounds"), and a prompt to switch it off when cards keep coming round again too soon.
- The odds panel now says what the count is based on, for example "About 92 cards left · the deck ran out in round 5 and was reshuffled".

**Before and after** (3,000 simulated games, about 540,000 cards, every card entered, nobody telling the app about reshuffles)

| | 5.2 | 5.3 |
|---|---|---|
| Average gap from the true chance | 6.5 points | 0.5 points |
| After the first reshuffle | 11.9 points | 0.5 points |
| More than 10 points out | 23.7% of cards | 0.3% of cards |
| When the app showed 24% | bust 27.4% | bust 24.3% |
| When the app showed 34% | bust 38.5% | bust 33.7% |
| When the app showed 44% | bust 47.1% | bust 44.4% |

The remaining half-point gap is the action cards: nobody at the table knows how many are left either.

**Other checks**

| Check | Result |
|---|---|
| Keep-flipping figures, by making simulated players flip on (16,000 hands) | Shown 15.1%, 31.4%, 46.9% for 1, 2, 3 cards; happened 15.5%, 31.6%, 47.2%. Before a Flip 7: shown 84.6%, happened 84.6% |
| Bust card never picked | Still fair (34.3% shown, 33.9% real), 1.3 points average gap |
| Table shuffles every round with the setting left on | 1.1 points average gap, because repeated cards are spotted. With the setting off: 0.1 |
| Official rule with the setting off | Fair but less sharp: 2.3 points |
| `npm test`, now including 800 simulated games on every run | 122 of 122 pass |
| Browser walk-through, full games in four themes, contrast and tap-target check | No issues |

**Known limit.** If Second Chances aren't marked, the app overstates the risk for the players holding them (34% shown, 26% real). The panel can't know about a card nobody enters.

---

## Version 5.2 (December 2026): the odds show how the risk compounds

**Problem (reported in play).** "Probability will compound with more cards, but it doesn't. We go bust most often at 30%." The single figure was right, but it was only for the next card, so it read as the risk of carrying on. At 30% a card, carrying on for two more cards is about 51%, and three is about 66%.

**Fix**
- The odds panel keeps the next-card figure and adds a row: the chance of busting within 1, 2 and 3 more cards, and before reaching a Flip 7.
- `odds.keepFlipping` is exact. It recurses over every order the next cards could come in, drawing without replacement. A new number adds to what can be duplicated, an unused Second Chance absorbs the first duplicate, and a Flip 7 ends the round.
- Modifiers and action cards count as safe flips. For "before a Flip 7" they're left out, because they only delay the next number card. That keeps the worst case to about 7 ms instead of 300 ms.

**Checks**

| Check | Result |
|---|---|
| Exact figures against a 200,000-game simulation for four hands (high cards, mid cards, low cards, with a Second Chance) | All within 0.2 percentage points |
| New tests: two-card figure worked by hand, Second Chance effect, six-card case | 114 of 114 pass |
| Screenshots in light and dark; contrast and tap-target check across all themes | No issues |

---

## Version 5.1 (December 2026): the odds helper counts every card that leaves the deck

**Problem (reported in play).** The odds overstated what was left in the deck, because it ignored cards that leave without scoring: the duplicate that busts someone, duplicates thrown away with a Second Chance, and action cards. It also ignored that a player holding a Second Chance can't bust on their next card.

**Fix**
- Each hand records three more things, none of which change the score: `bustOn` (the duplicate that bust them), `acts` (Freeze, Flip Three and Second Chance cards in front of them) and `dupes` (numbers thrown away with a Second Chance).
- These are only asked for when the odds helper is on, so scoring stays as quick as before for everyone else.
- `countSeen` takes all of them out of the deck, and the reshuffle warning now covers action and modifier cards as well as numbers.
- A player with an unused Second Chance shows a 0% bust chance, plus the chance the next card uses it up.
- Saved games load as before: hands without the new fields get empty ones, and `sanitizeEntry` only accepts a bust card or discarded duplicate that matches a number the player holds.

**Checks**

| Check | Result |
|---|---|
| `npm test` (5 new odds tests: bust card, Second Chance discard, action cards, Second Chance protection, cleaning) | 111 of 111 pass |
| Browser walk-through: Matt holds a 12 and busts on a 12, Fed holds a 12, gets a Second Chance and uses it on a 12, and gets a Freeze | 12%, then 9 of the 12s left in 91 cards (10%), then 0% with a 10% chance of using up the Second Chance, then 8 left in 89 cards (9%). Round 2 starts from 88. All match hand-worked figures |
| Full games in four themes, 12 players on a 360px phone, contrast and tap-target check across all themes | No issues |

---

## Version 5.0 (December 2026): odds helper, settings, sound fixes, restructure

**What changed**
- **Odds helper** (off by default, in Settings). While scoring, it shows the chance the next card busts the selected player, the chance of a Flip 7 when they hold six cards, and how many of each number are left in the deck.
- **Settings sheet:** sound with a Test button and a live status line, odds helper, theme, privacy with a Clear everything button, and an About note.
- **Sound reliability on phones** (see below).
- **Restructure:** one store for all state, and the screens split into small modules. Themes now share one set of instruments.
- **Smaller UX fixes:** move a player up the deal order, "deals first" label, a compact board for 7 or more players, bigger switches and buttons, shorter toasts.
- **Home Screen icon:** the PNGs are renamed and no longer cached for a week, so the new cards icon actually reaches phones.
- **Privacy doc** ([PRIVACY.md](PRIVACY.md)) and an updated security doc.

### CTO review

**Structure.** v4's `app.js` had grown to one 670-line controller that did state, saving and every screen. v5 splits it:
- `store.js` owns all state and is the only code that touches `localStorage`.
- `app.js` is a short entry point that reacts to moves.
- Each screen is its own module under `js/ui/`.
- Pure logic (`rules.js`, `odds.js`) has no DOM, so it's tested directly in Node.

**Streamlining.** The 15 theme files each carried their own copies of marimba, kalimba, flute, harp, horn and door-chime voices. These now live once in `sound.js`, and the themes import them. `kit.randomAvatar` replaced the same three lines in 12 themes. Unused imports were removed. The line count barely moves, because the new modules add documentation and the odds UI; the gain is that each instrument and each screen now exists in exactly one place.

**Odds engine.** It's a pure function of the game, so it can't drift from what's on screen:
- `countSeen` counts the cards entered since the last shuffle.
- `deckLeft` subtracts them from the 94-card deck.
- `handOdds` gives bust, safe and Flip 7 chances.

Typed scores carry no card information and are skipped. It's tested against hand-worked cases, including the "one 12 out leaves 11 of 93" example.

**Sound: why it sometimes failed, and the fixes.**

| Cause | Fix |
|---|---|
| Audio was unlocked on `pointerdown`. iPhone only allows it at the end of a tap, so the first tap could silently fail and later sounds stayed blocked. | Unlock on `touchend`, `click` and `keydown`. |
| After a call, Siri or switching apps, iOS leaves audio "interrupted", and resuming it can hang. | Resume before every sound and when the app becomes visible. If audio is still stuck after a second, it's rebuilt. |
| Older iPhones (before Safari 16.4) mute web audio with the silent switch. | A silent looping clip, generated on the phone, keeps the audio route open. |
| The user couldn't tell whether it was the app or the phone. | Settings shows the audio status and has a **Test sound** button. |

Every one of the 105 sounds was re-rendered after the rewrite: all audible, none clipping.

**Tests and checks run**

| Check | Result |
|---|---|
| `npm test`: rules, odds, themes, contrast, server | 106 of 106 pass |
| Sound render of every sound in every theme | 105 of 105 pass |
| Odds in the browser against hand-worked figures (12% for one 12, 22% with 12 and 11 out, 71% Flip 7 chance with six cards, 85 left in round 2, 94 after a reshuffle) | All match |
| Full games in Cats, Halloween, Cars and Future, plus 12 players on a 360px phone | No errors, no sideways scrolling |
| Contrast and tap-target check on every screen, now including Settings and the odds panel, all 15 themes in light and dark | First run: switches and the reshuffle link were under 44px. Fixed; now 0 issues |
| Screenshots of settings, the odds panel, a compact 8-player board and setup | The odds-on toast covered the round sheet; shortened |

**Risks and debt**
- **Card counting is only as good as what's entered.** Action cards and the bust card aren't entered, so the odds are an estimate. This is said plainly in the app.
- **No browser tests in CI.** The Playwright checks run by hand. Next step: a GitHub Action running `npm test` and the sound and screen checks on each push.
- **Fly deploys are slow** (several minutes). It's worth adding a deploy-status check to the README.

### CEO review

**Who it's for.** It's for a family or friends round a table with one phone. The test is whether it makes the game more fun without slowing anyone down. Scoring stays at a few taps per player. The odds helper is opt-in, so it doesn't clutter the default experience, and it adds a "should I stick?" talking point for those who want it.

**Positioning.** It's free and fan-made. The About note and the README say it's unofficial and not endorsed by The Op Games. Because the app uses the Flip 7 name, it shouldn't charge money or carry ads without permission. Theme characters are all original.

**Trust.** It collects nothing, and the privacy page says so in plain words. That is the right default for an app children will use, and it removes any GDPR or children's-data obligations beyond standard host logs.

**What would make it better next**
1. A "who's winning on average" stats page across games, still kept only on the phone.
2. Larger type mode for older players.
3. A proper app-store wrapper only if there's demand. The Home Screen web app does the job today.

---

## Version 4.0 (December 2026): 15 themes, theme picker, new icon, reliable sound

**What changed**
- **11 new themes:** Christmas, Easter, Halloween, Underwater, Dinosaurs, Dragons, Unicorns, Cars, Planes, Red panda and Axolotl.
- **New theme engine:** one file per theme, with colours supplied as data and turned into CSS variables. A preview card can therefore paint any theme in its real colours.
- **Theme picker** with a live preview, group chips, Hear it and Surprise me. Choosing a theme is a deliberate step: previewing never changes the app.
- **New Home Screen icon:** a fan of cards with a rainbow 7, with a cat and a dinosaur peeking over. The icon is fixed once added to a Home Screen, so it now represents the game rather than one theme. Inside the app, the header shows the current theme's character.

**Checks and what they found**

| Check | Found | Fixed |
|---|---|---|
| Rendered every sound of every theme (105) offline in a browser and measured its peak and audible length | Most taps were about 2% of full scale, so barely audible on a phone. The limiter's soft knee squashed quiet sounds, and the envelopes peaked for an instant. | A hard limiter that only catches peaks, a hotter master level, and a hold stage in every envelope. All 105 now pass: audible and never clipping. Re-run any time with `tools/check_sounds.py`. |
| iPhone sound reliability (code review) | No unlock on first touch; audio could stay "interrupted" after a call; muted by the silent switch | Unlock on first touch, resume before every sound, and set the audio session to playback (Safari 16.4 and later) |
| Palette contrast test for all 26 theme/mode combinations (new automated test) | None | - |
| Browser contrast and tap-target check on every screen, all 26 combinations | None | - |
| Browser contrast check inside the picker, previewing every theme | Fails measured mid-fade | Removed the fade; 0 issues |
| Screenshots of all 15 themes: board, round sheet, winner; picker in light and dark | "Underwater" broke mid-word on its card; the leader badge was cut off in the preview; Cars' tyres were invisible in dark mode; Halloween's bat confetti was drawn ten times too big | All fixed and re-checked |
| A full game in each of the 11 new themes, plus 12 players on a 360px phone | None | - |
| Logo: two concepts compared at 512, 120 and 60 px | Peeking characters were hidden behind the cards in the first draft | Redrawn; the chosen design reads at 60 px |

**Known limits**
- **Ear test:** sound levels are measured and balanced, but taste still needs a human ear. Each theme's `sfx` block is where to tweak a sound.
- **Updating the icon:** a phone that already has the app on its Home Screen keeps the old icon until the shortcut is removed and added again.

---

## Version 3.0 (December 2026)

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
