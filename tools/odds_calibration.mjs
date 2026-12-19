#!/usr/bin/env node
/**
 * tools/odds_calibration.mjs - Checks the odds helper against real play.
 *
 * It plays thousands of full games of Flip 7 with the official rules (deal,
 * hit or stay, Freeze, Flip Three, Second Chance, discards, and reshuffling
 * only when the deck runs out). This simulator shares no code with the odds
 * engine: it holds the real draw pile as a list of cards.
 *
 * Before every card is dealt it asks two things:
 *   truth   the real chance this card busts the player, from the actual pile
 *   shown   what the app would show, given only what a scorer has tapped in
 * and reports how far apart they are, and how often players really bust at
 * each percentage shown.
 *
 * It also checks the "if they keep flipping" figures: at random moments it
 * copies the table and makes that player keep flipping until they bust or
 * make a Flip 7, then compares how often that happened with what was shown.
 *
 * "What a scorer has tapped in" is modelled four ways (see SCORERS), from
 * every card entered to busts tapped without any cards. Nobody ever tells
 * the app that the deck was reshuffled.
 *
 * Usage:  node tools/odds_calibration.mjs [--games=4000] [--engine=path/to/odds.js] [--check]
 *                                         [--every-round] [--no-carry]
 *   --every-round  the table shuffles the whole deck before every round (a common house rule)
 *   --no-carry     the app's "Deck carries over between rounds" setting is switched off
 *   --check  exit with an error if the engine is further from the truth than
 *            the limits in LIMITS (used by `npm run check:odds`).
 */
import { pathToFileURL } from 'node:url';
import path from 'node:path';

const arg = (name, dflt) => {
  const hit = process.argv.find((a) => a.startsWith(`--${name}=`));
  return hit ? hit.slice(name.length + 3) : dflt;
};
const GAMES = +arg('games', 4000);
const CHECK = process.argv.includes('--check');
const EVERY_ROUND = process.argv.includes('--every-round');
const CARRY = !process.argv.includes('--no-carry');
const enginePath = path.resolve(arg('engine', new URL('../site/js/odds.js', import.meta.url).pathname));
const E = await import(pathToFileURL(enginePath).href);
const R = await import(pathToFileURL(path.join(path.dirname(enginePath), 'rules.js')).href);

// ---------- A small seeded random generator, so every run gives the same answer ----------
function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6D2B79F5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rand = rng(7);
const pick = (list) => list[Math.floor(rand() * list.length)];
function shuffle(cards) {
  for (let i = cards.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }
  return cards;
}

// ---------- The real deck: 94 cards ----------
function freshDeck() {
  const d = [{ t: 'n', v: 0 }];
  for (let v = 1; v <= 12; v++) for (let i = 0; i < v; i++) d.push({ t: 'n', v });
  for (const v of [2, 4, 6, 8, 10]) d.push({ t: 'm', v });
  d.push({ t: 'x' });
  for (const v of ['freeze', 'flip3', 'second']) for (let i = 0; i < 3; i++) d.push({ t: 'a', v });
  return d;
}

// ---------- What the scorer taps in ----------
const acts0 = () => ({ freeze: 0, flip3: 0, second: 0 });
/** Each takes a player's real hand and returns the Entry the app would hold. */
const SCORERS = {
  // Cards tapped in as they land, Second Chances entered, the bust card picked.
  'Every card entered': (h) => ({ ...R.blankEntry(), nums: [...h.nums], mods: [...h.mods], x2: h.x2, bust: h.bust, bustOn: h.bustOn, dupes: [...h.dupes], second: h.acts.second }),
  // The same, but nobody says which card bust a player.
  'Bust card not picked': (h) => ({ ...R.blankEntry(), nums: [...h.nums], mods: [...h.mods], x2: h.x2, bust: h.bust, dupes: [...h.dupes], second: h.acts.second }),
  // Second Chances aren't entered either: just cards and Bust.
  'Cards and Bust only': (h) => ({ ...R.blankEntry(), nums: [...h.nums], mods: [...h.mods], x2: h.x2, bust: h.bust }),
  // And a busted player's cards are never entered.
  'Bust tapped without cards': (h) => (h.bust ? { ...R.blankEntry(), bust: true } : { ...R.blankEntry(), nums: [...h.nums], mods: [...h.mods], x2: h.x2 }),
};

// ---------- The engine under test ----------
/** The app's deck for this moment. Nobody taps "Just shuffled?": the engine has to work it out. */
const engineDeck = (game, current) => E.deckNow(game, current, { carry: CARRY });

// ---------- One game, official rules ----------
const stats = {};
const row = (name) => (stats[name] ||= { n: 0, abs: 0, bias: 0, off10: 0, afterN: 0, afterAbs: 0, buckets: Array.from({ length: 10 }, () => ({ n: 0, shown: 0, bust: 0 })) });
/** "If they keep flipping" checks: [shown total, times it happened, hands] for 1, 2, 3 cards and before a Flip 7. */
const flips = { 1: [0, 0, 0], 2: [0, 0, 0], 3: [0, 0, 0], f7: [0, 0, 0], f7Buckets: Array.from({ length: 5 }, () => [0, 0, 0]) };
const facts = { games: 0, rounds: 0, cards: 0, shuffles: 0, bustHands: 0, bustCards: 0, stayHands: 0, stayCards: 0, actionsPerRound: 0 };

function playGame(players) {
  const G = { deck: shuffle(freshDeck()), discard: [], rounds: [], dealer: 0, shuffles: 0, shuffleRound: 0 };
  // What each kind of scorer has entered for the finished rounds.
  const entered = Object.fromEntries(Object.keys(SCORERS).map((k) => [k, []]));
  // Each bot hits while the risk it can see is under its nerve. Like a person at the table, it
  // only goes by the cards face up this round, never by what is really left in the pile.
  const nerve = Array.from({ length: players }, () => 0.12 + rand() * 0.5);
  const totals = Array(players).fill(0);

  while (Math.max(...totals) < 200 && G.rounds.length < 60) {
    const hands = Array.from({ length: players }, () => ({ nums: [], mods: [], x2: false, bust: false, bustOn: null, dupes: [], acts: acts0(), sc: null, active: true, front: [] }));
    let flip7 = false;
    if (EVERY_ROUND) { G.deck = shuffle([...G.deck, ...G.discard]); G.discard = []; }
    const active = () => hands.map((h, i) => (h.active ? i : -1)).filter((i) => i >= 0);

    /** Make sure there is a card to draw: reshuffle the discards when the pile is empty. */
    const settle = () => {
      if (G.deck.length) return true;
      if (!G.discard.length) return false;
      G.deck = shuffle(G.discard); G.discard = [];
      G.shuffles++; G.shuffleRound = G.rounds.length; facts.shuffles++;
      return true;
    };
    const trueRisk = (h) => (h.sc ? 0 : G.deck.reduce((k, c) => k + (c.t === 'n' && h.nums.includes(c.v) ? 1 : 0), 0) / G.deck.length);
    /** The risk a player would reckon from the table: a full deck minus the cards face up this round. */
    const tableRisk = (h) => {
      if (h.sc) return 0;
      const up = hands.flatMap((x) => x.nums.concat(x.bustOn ?? []));
      const dupes = h.nums.reduce((k, n) => k + Math.max(1, n) - up.filter((v) => v === n).length, 0);
      return dupes / (94 - hands.reduce((k, x) => k + x.front.length, 0));
    };

    /** Compare what the app would show with the truth, just before player i gets a card. */
    const observe = (i) => {
      const truth = trueRisk(hands[i]);
      const snap = {};
      for (const [name, scorer] of Object.entries(SCORERS)) {
        const current = hands.map(scorer);
        const deck = engineDeck({ rounds: entered[name], deckFrom: 0 }, current);
        const shown = E.handOdds(current[i], deck).bust;
        const s = row(name);
        s.n++; s.abs += Math.abs(shown - truth); s.bias += shown - truth;
        if (Math.abs(shown - truth) > 0.10) s.off10++;
        if (G.shuffles) { s.afterN++; s.afterAbs += Math.abs(shown - truth); }
        snap[name] = shown;
        if (name === 'Every card entered' && current[i].nums.length && rand() < 0.04) whatIf(hands[i], E.keepFlipping(current[i], deck));
      }
      return snap;
    };
    /** Make this player keep flipping on a copy of the table, and compare with what was shown. */
    const whatIf = (h, shown) => {
      let pile = [...G.deck];
      let discard = [...G.discard];
      const nums = new Set(h.nums);
      let sc = !!h.sc;
      let bustAt = 0;
      for (let drawn = 1; ; drawn++) {
        if (!pile.length) { pile = shuffle(discard); discard = []; if (!pile.length) break; }
        const c = pile.pop();
        if (c.t !== 'n') continue; // modifiers and action cards: a safe flip
        if (!nums.has(c.v)) { nums.add(c.v); if (nums.size === 7) break; continue; }
        if (sc) { sc = false; discard.push(c); continue; }
        bustAt = drawn; break;
      }
      shown.within.forEach((p, k) => { const f = flips[k + 1]; f[0] += p; f[1] += bustAt && bustAt <= k + 1 ? 1 : 0; f[2]++; });
      flips.f7[0] += shown.beforeFlip7; flips.f7[1] += bustAt ? 1 : 0; flips.f7[2]++;
      const b = flips.f7Buckets[Math.min(4, Math.floor(shown.beforeFlip7 * 5))];
      b[0] += shown.beforeFlip7; b[1] += bustAt ? 1 : 0; b[2]++;
    };
    /** File what happened under the percentage that was showing before the card was turned. */
    const outcome = (snap, bust) => {
      for (const name of Object.keys(SCORERS)) {
        const s = row(name);
        const b = s.buckets[Math.min(9, Math.floor(snap[name] * 10))];
        b.n++; b.shown += snap[name]; b.bust += bust ? 1 : 0;
      }
    };

    const giveSecond = (i, card) => {
      const h = hands[i];
      if (!h.sc) { h.sc = card; h.acts.second++; return; }
      const others = active().filter((j) => j !== i && !hands[j].sc);
      if (others.length) { const t = hands[pick(others)]; t.sc = card; t.acts.second++; } else G.discard.push(card);
    };

    /** Deal one card to player i. `queue` collects Freeze / Flip Three during a Flip Three. */
    const deal = (i, queue) => {
      const h = hands[i];
      if (!settle()) return false;
      const snap = observe(i);
      const c = G.deck.pop();
      facts.cards++;
      let bust = false;
      if (c.t === 'n') {
        if (h.nums.includes(c.v)) {
          if (h.sc) { G.discard.push(c, h.sc); h.sc = null; h.dupes.push(c.v); } // Second Chance: both discarded
          else { h.bust = true; h.bustOn = c.v; h.active = false; h.front.push(c); bust = true; }
        } else { h.nums.push(c.v); h.front.push(c); if (h.nums.length === 7) flip7 = true; }
      } else if (c.t === 'm') { h.mods.push(c.v); h.front.push(c); }
      else if (c.t === 'x') { h.x2 = true; h.front.push(c); }
      else if (c.v === 'second') giveSecond(i, c);
      else if (queue) queue.push(c);
      else resolve(i, c);
      outcome(snap, bust);
      return true;
    };

    /** Player i drew a Freeze or Flip Three and chooses who gets it. */
    const resolve = (i, card) => {
      const choices = active();
      if (!choices.length) { G.discard.push(card); return; }
      const ti = choices.length === 1 ? choices[0] : pick(choices);
      const t = hands[ti];
      t.front.push(card); t.acts[card.v]++;
      if (card.v === 'freeze') { t.active = false; return; }
      const queue = [];
      for (let k = 0; k < 3 && t.active && !flip7; k++) if (!deal(ti, queue)) break;
      for (const a of queue) {
        if (t.bust || flip7) { t.front.push(a); t.acts[a.v]++; } // never resolved: it just sits there
        else resolve(ti, a);
      }
    };

    const order = Array.from({ length: players }, (_, k) => (G.dealer + 1 + k) % players);
    for (const i of order) if (!flip7 && hands[i].active) deal(i, null);
    while (!flip7 && active().length) {
      for (const i of order) {
        const h = hands[i];
        if (flip7 || !h.active) continue;
        const hit = h.nums.length === 0 || tableRisk(h) < nerve[i];
        if (!hit || !deal(i, null)) h.active = false;
      }
    }

    // End of the round: score, then every card goes to the discard pile.
    hands.forEach((h, i) => {
      const cards = h.nums.length + h.mods.length + (h.x2 ? 1 : 0);
      if (h.bust) { facts.bustHands++; facts.bustCards += cards + 1; } else { facts.stayHands++; facts.stayCards += cards; }
      facts.actionsPerRound += h.acts.freeze + h.acts.flip3 + h.acts.second;
      if (!h.bust) totals[i] += h.nums.reduce((a, b) => a + b, 0) * (h.x2 ? 2 : 1) + h.mods.reduce((a, b) => a + b, 0) + (h.nums.length === 7 ? 15 : 0);
      G.discard.push(...h.front); if (h.sc) G.discard.push(h.sc);
    });
    for (const [name, scorer] of Object.entries(SCORERS)) entered[name].push(hands.map(scorer));
    G.rounds.push(hands);
    G.dealer = (G.dealer + 1) % players;
    facts.rounds++;
  }
  facts.games++;
}

for (let g = 0; g < GAMES; g++) playGame(3 + (g % 4)); // 3 to 6 players

// ---------- Report ----------
const pc = (x) => `${(x * 100).toFixed(1)}%`;
console.log(`Engine: ${path.relative(process.cwd(), enginePath)}`);
console.log(`Table: ${EVERY_ROUND ? 'shuffles every round' : 'official rule, reshuffle only when the deck runs out'}. App setting "Deck carries over between rounds": ${CARRY ? 'on' : 'off'}.`);
console.log(`${facts.games} games, ${facts.rounds} rounds, ${facts.cards} cards dealt, ${facts.shuffles} reshuffles (nobody tells the app).`);
console.log(`Per game: ${(facts.rounds / facts.games).toFixed(1)} rounds, ${(facts.shuffles / facts.games).toFixed(1)} reshuffles. A busted hand is ${(facts.bustCards / facts.bustHands).toFixed(1)} cards, a banked hand ${(facts.stayCards / facts.stayHands).toFixed(1)}. Action cards per round: ${(facts.actionsPerRound / facts.rounds).toFixed(2)}.\n`);
let failed = false;
/** How far the engine may be from the truth, per kind of scorer (average gap in percentage points). */
const LIMITS = { 'Every card entered': 0.01, 'Bust card not picked': 0.02, 'Cards and Bust only': 0.05, 'Bust tapped without cards': 0.055 };
for (const [name, s] of Object.entries(stats)) {
  const gap = s.abs / s.n;
  console.log(`${name}`);
  console.log(`  average gap from the true chance: ${pc(gap)}   bias: ${s.bias >= 0 ? '+' : ''}${pc(s.bias / s.n)}   more than 10 points out: ${pc(s.off10 / s.n)} of the time   first deck: ${pc((s.abs - s.afterAbs) / (s.n - s.afterN))}   after a reshuffle: ${s.afterN ? pc(s.afterAbs / s.afterN) : 'n/a'}`);
  console.log('  when the app showed    it really bust');
  for (const b of s.buckets) if (b.n > 200) console.log(`    ${pc(b.shown / b.n).padStart(6)}  ->  ${pc(b.bust / b.n).padStart(6)}   (${b.n} cards)`);
  if (CHECK && gap > LIMITS[name]) { failed = true; console.log(`  FAIL: average gap ${pc(gap)} is over the ${pc(LIMITS[name])} limit`); }
  console.log('');
}
if (flips.f7[2]) {
  console.log(`If they keep flipping (every card entered, ${flips.f7[2]} what-if hands)`);
  console.log('  the app showed    it really happened');
  for (const [key, label] of [[1, 'bust within 1 card '], [2, 'bust within 2 cards'], [3, 'bust within 3 cards'], ['f7', 'bust before a Flip 7']]) {
    const [shown, happened, n] = flips[key];
    console.log(`    ${label}  ${pc(shown / n).padStart(6)}  ->  ${pc(happened / n).padStart(6)}`);
    if (CHECK && Math.abs(shown - happened) / n > 0.015) { failed = true; console.log('    FAIL: more than 1.5 points apart'); }
  }
  console.log('  bust before a Flip 7, by what was shown');
  for (const [shown, happened, n] of flips.f7Buckets) if (n > 200) console.log(`    ${pc(shown / n).padStart(6)}  ->  ${pc(happened / n).padStart(6)}   (${n} hands)`);
  console.log('');
}
if (CHECK) { console.log(failed ? 'Odds check FAILED' : 'Odds check passed'); process.exit(failed ? 1 : 0); }
