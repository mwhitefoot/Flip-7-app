# Renders every theme sound in a real browser and checks it is audible and not clipping.
# Usage: start the app (PORT=8099 npm start), then: python3 tools/check_sounds.py  (needs: pip install playwright; playwright install chromium)
import asyncio, json
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(); pg=await (await b.new_context()).new_page()
    errs=[]; pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m: errs.append(m.text) if m.type=='error' else None)
    await pg.goto('http://localhost:8099'); await pg.wait_for_timeout(300)
    r=await pg.evaluate("""async()=>{const {THEMES,THEME_IDS}=await import('/js/themes/index.js');const {renderOffline}=await import('/js/sound.js');
      const out={};for(const id of THEME_IDS){out[id]={};for(const k of ['tap','untap','chime','bust','flip7','win','hello']){
        const len=k==='win'?7:2.5; const m=await renderOffline(()=>THEMES[id].sfx[k](),len); out[id][k]=[+m.peak.toFixed(2),+m.rms.toFixed(3),m.audibleMs]}}return out}""")
    bad=[]
    print(f"{'theme':11}"+''.join(f"{k:>16}" for k in ['tap','untap','chime','bust','flip7','win','hello']))
    for id,d in r.items():
      print(f"{id:11}"+''.join(f"{'%.2f/%d'%(v[0],v[2]):>16}" for v in d.values()))
      for k,(peak,rms,ms) in d.items():
        if peak<(0.04 if k=='untap' else 0.08) or ms<10: bad.append(f'{id}.{k} too quiet {peak} {ms}ms')
        if peak>0.99: bad.append(f'{id}.{k} clipping {peak}')
    print('PROBLEMS:',bad or 'none'); print('errors',errs[:3])
    json.dump(r,open('/tmp/snd.json','w')); await b.close()
asyncio.run(main())
