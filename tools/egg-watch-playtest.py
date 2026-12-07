import asyncio, json, sys
from playwright.async_api import async_playwright
LV=tuple(int(x) for x in sys.argv[1].split(",")); TR=int(sys.argv[2])
BASE='http://127.0.0.1:8799/play/egg-watch/index.html'
async def run():
    async with async_playwright() as p:
        b=await p.chromium.launch()
        ctx=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,is_mobile=True,has_touch=True)
        page=await ctx.new_page(); errs=[]
        page.on('pageerror',lambda e: errs.append(str(e))); page.on('console',lambda m: m.type=='error' and errs.append(m.text))
        results=[]
        for lv in LV:
          for trial in range(TR):
            await page.goto(f'{BASE}?level={lv}&seed={lv*100+trial+7}')
            await page.wait_for_timeout(500)
            await page.click('[data-act=go]')
            if lv==1 and trial==0:
                await page.wait_for_timeout(900); await page.screenshot(path=f'/home/claude/site_shots/ew/l1_tutorial.png')
            moves=0
            for i in range(60):
                st=await page.evaluate('({over:EW.state.over,moves:EW.state.moves,h:EW.state.hatched,owl:EW.state.owl})')
                if st['over']: break
                if st['owl']>=10 and lv>1 and await page.evaluate('!document.getElementById("owl").hidden'):
                    await page.evaluate('EW.owlFire()'); await page.wait_for_timeout(900); continue
                m=await page.evaluate('(()=>{const m=EW.findMove(true);return m&&[m.a,m.b]})()')
                if not m: await page.wait_for_timeout(300); continue
                await page.evaluate(f'EW.trySwap({m[0]},{m[1]})')
                for _ in range(40):
                    await page.wait_for_timeout(150)
                    busy=await page.evaluate('document.querySelectorAll(".fx").length')
                    if busy==0: break
                await page.wait_for_timeout(250)
                moves+=1
                if lv>1 and trial==0 and moves==6: await page.screenshot(path=f'/home/claude/site_shots/ew/l{lv}_mid.png')
            st=await page.evaluate('({over:EW.state.over,moves:EW.state.moves,h:EW.state.hatched,birds:EW.state.birds})')
            pop=await page.evaluate('document.querySelector("#popup h2")?.textContent')
            if trial==0: await page.screenshot(path=f'/home/claude/site_shots/ew/l{lv}_end.png')
            results.append((lv,trial,st,pop))
        print(json.dumps(results,indent=0)); print('ERRORS',errs[:10])
        await b.close()
asyncio.run(run())
