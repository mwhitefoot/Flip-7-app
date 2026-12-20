#!/usr/bin/env python3
"""
tools/check_animations.py - Checks the character animations in a real browser.

Needs Playwright (pip install playwright; playwright install chromium) and the
app running locally:  PORT=8099 node server/server.js

It checks that:
  - every reaction changes the face and then goes back to the resting mood
    (picked -> happy, bust -> angry then sad, Flip 7 -> laughing);
  - quick taps are never lost while characters are moving;
  - with 12 players reacting at once the page keeps a steady frame rate;
  - with "Character animations" off, or the phone's reduce-motion setting on,
    nothing moves but faces still change;
  - no errors appear in the console.
Usage: python3 tools/check_animations.py [http://localhost:8099]
"""
import asyncio, sys
from playwright.async_api import async_playwright

URL = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:8099'
E = lambda **k: {'nums': [], 'mods': [], 'x2': False, 'bust': False, 'manual': '', 'second': 0, 'dupes': [], 'bustOn': None, **k}
problems = []
def check(ok, what):
    print(('ok   ' if ok else 'FAIL ') + what)
    if not ok: problems.append(what)

async def page(b, game, skin='cats', anim=True, reduced=False):
    ctx = await b.new_context(viewport={'width': 390, 'height': 844}, reduced_motion='reduce' if reduced else 'no-preference')
    pg = await ctx.new_page()
    pg.errs = []
    pg.on('pageerror', lambda e: pg.errs.append(str(e)))
    await pg.goto(URL)
    await pg.evaluate("a=>localStorage.setItem('flip7.v4',JSON.stringify({G:a[0],local:{skin:a[1],mute:true,anim:a[2]}}))", [game, skin, anim])
    await pg.reload(); await pg.wait_for_timeout(400)
    return pg

face = "k=>document.querySelector(`svg.ch[data-k=\"${k}\"]`).dataset.now"
moving = "document.getAnimations().filter(a=>a.id==='react').length"

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        two = {'players': [{'n': 'A'}, {'n': 'B'}], 'target': 200, 'started': True, 'done': False, 'rounds': [], 'deckFrom': 0}

        pg = await page(b, two)
        await pg.click('#scoreBtn'); await pg.wait_for_timeout(60)
        check(await pg.evaluate(face, 'hero') == 'happy', 'picked player looks happy while hopping')
        await pg.wait_for_timeout(700)
        check(await pg.evaluate(face, 'hero') == 'wide', 'then goes back to its resting face')
        for k in range(7): await pg.click(f'.cards .c[data-n="{k}"]')
        check(await pg.evaluate("JSON.parse(localStorage.getItem('flip7.v4')).local.draft.e[0].nums.length") == 7, 'seven quick taps all registered')
        await pg.wait_for_timeout(60)
        check(await pg.evaluate(face, 'hero') == 'laugh', 'Flip 7 makes the character laugh (and flip)')
        await pg.click('#nextP'); await pg.click('.cards .c[data-n="5"]'); await pg.click('[data-bust]'); await pg.wait_for_timeout(60)
        check(await pg.evaluate(face, 'hero') == 'angry', 'bust makes the character cross')
        await pg.wait_for_timeout(900)
        check(await pg.evaluate(face, 'hero') == 'sad', 'then it sulks')
        check(not pg.errs, 'no errors in the round sheet')

        for label, kw in [('animations off', {'anim': False}), ('reduce motion', {'reduced': True})]:
            pg = await page(b, two, **kw)
            await pg.click('#scoreBtn'); await pg.click('.cards .c[data-n="5"]'); await pg.click('[data-bust]'); await pg.wait_for_timeout(60)
            check(await pg.evaluate(moving) == 0, f'{label}: nothing moves')
            check(await pg.evaluate(face, 'hero') == 'angry', f'{label}: faces still change')
            idle = await pg.evaluate("getComputedStyle(document.querySelector('.who .mid .ch')).animationName")
            check(idle == 'none', f'{label}: no idle breathing')

        twelve = {'players': [{'n': f'P{i}'} for i in range(12)], 'target': 200, 'started': True, 'done': False, 'rounds': [], 'deckFrom': 0}
        pg = await page(b, twelve, skin='monsters')
        await pg.click('#scoreBtn')
        for i in range(12):
            await pg.fill('#manualIn', str(5 + i)); await pg.click('#nextP')
        await pg.evaluate("()=>{window.__f=[];let l=performance.now();const t=n=>{window.__f.push(n-l);l=n;if(window.__f.length<120)requestAnimationFrame(t)};requestAnimationFrame(t)}")
        await pg.click('#nextP'); await pg.wait_for_timeout(2400)
        f = sorted(await pg.evaluate("window.__f.slice(1)"))
        p95 = f[int(len(f) * 0.95)]
        check(p95 < 34, f'12 players reacting: 95% of frames under 34 ms (got {p95:.1f} ms)')
        check(not pg.errs, 'no errors on the leaderboard')
        await b.close()
    print('\nAnimation check', 'FAILED: ' + '; '.join(problems) if problems else 'passed')
    sys.exit(1 if problems else 0)

asyncio.run(main())
