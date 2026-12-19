# Technical review (December 2026)

A CTO-style review of the Flip 7 scorekeeper, version 2.0.

## Summary

The app has moved from a single HTML file to a small, well-structured web app with shared multi-phone games. The design is deliberately boring where it should be: no frameworks, no database, no npm dependencies, one shared rule book. It's cheap to run, since it sleeps when idle, and hard to break.

**Verdict:** fit for purpose for a party game. There are no blocking issues. The main residual risk is running more than one Fly machine, which is mitigated in code (see Risk 1).

## Architecture decisions

| Decision | Why | Trade-off |
|---|---|---|
| Vanilla JS modules, no framework or build step | Nothing to compile or update, and anyone can read and edit it | Some manual DOM rendering |
| One reducer (`rules.applyOp`) shared by the phone and server | A score can never differ between devices; the server is the referee | The rules file must stay free of browser- or Node-specific code |
| Server-Sent Events, not WebSockets | Built into browsers and Node, so no dependency; reconnects automatically; works through Fly's proxy | One-way, so moves go over plain POSTs (fine at this scale) |
| In-memory rooms, phones re-seed after a restart | No database to run or pay for; survives Fly's sleep/wake | A game is lost only if every phone loses its copy at once |
| Optimistic concurrency by round number | Prevents duplicate rounds when two phones bank at once, without locks | The second phone has to look at the board and re-score if needed |
| Zero npm dependencies | No supply-chain risk; `npm install` isn't even needed | Small amounts of hand-written code (rate limiter, static server) |

## Bugs found and fixed in this review

1. **A tap was lost after typing a score.** Tapping another player's chip straight after typing in the score box did nothing, because the sheet redrew itself when the box lost focus and removed the button mid-tap. The sheet now updates in place while typing. Caught by the two-phone browser test.
2. **The round-history rows weren't keyboard accessible.** They now have `tabindex` and respond to Enter and Space.
3. **Drafts could fall out of step with the player list**, for example after a player change on another phone. A draft is now dropped and the sheet closed whenever the game moves on under it.
4. **The typed-score box accepted any characters.** Input is now digits only, up to 3 characters, and clamped to 999 by the rules.
5. **The win screen replayed its full party on every reload.** It now only celebrates loudly when the win actually happens.
6. **The fonts came from Google**, which leaked players' IP addresses to a third party and depended on an external site. They're now self-hosted.
7. **On reload, old drafts with a mismatched player count were trusted.** Drafts are now validated on load.

## Testing

- **28 automated tests** (`npm test`) covering:
  - scoring edge cases (×2 with Flip 7, typed scores, busts)
  - validation of hostile input (script in names, CSS injection through colours, oversized bodies, path traversal)
  - concurrency (duplicate banks, stale undos)
  - live updates over SSE
  - rate limits
- **End-to-end browser test with two separate phone sessions:**
  - create a game and join it by code and by link
  - score on one phone and see it on the other
  - two phones banking at once
  - edit a past round from the other phone
  - the win showing on both phones
  - server restart mid-game with automatic recovery
  - reload, then leave the game

  The run produced no console or page errors, with the strict CSP enforced.

## Risks and recommendations

1. **More than one Fly machine (medium).** Fly may create two machines for a new app. Rooms are per machine, so the server looks up the other machine over Fly's private network and replays the request there. This works, but one machine is simpler. *Recommendation:* in the Fly dashboard, check that the app has a single machine, and destroy the extra one if there are two. The app is tiny and doesn't need two.
2. **No automated CI (low).** Tests run locally. *Recommendation:* add a GitHub Action that runs `npm test` on every push, so a broken change can't deploy.
3. **Room codes are the only access control (accepted).** That's right for a party game. If the app were ever used for anything with stakes, add a host-only "lock scoring" switch.
4. **The artifact version has diverged (low).** The original single-file version on claude.ai doesn't have shared games. Treat this repo as the source of truth.
5. **Observability (low).** Errors are logged to stdout, which `fly logs` shows. There are no metrics. That's fine at this scale.

## Possible next steps

- A QR code on the share screen, so phones at the same table can join by camera.
- Offline support with a service worker, so the app opens without signal. Local games already work offline once loaded.
- A "who's scoring" indicator, so two phones don't start the same round.
- Player stats across games (Flip 7 count, bust rate) for a running family league.
