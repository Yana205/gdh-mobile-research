import asyncio
from playwright.async_api import async_playwright
B='http://127.0.0.1:8799/play/egg-watch/index.html'
OUT='/home/claude/gdh-mobile-research/play/egg-watch/wireframes/'
shots=[('01-nest-map','?wire=1&screen=map&unlock=1&seed=5&title=WIREFRAME 01 · NEST MAP (MENU) · 390x844'),('02-gameplay-board','?wire=1&screen=board&level=3&seed=11&title=WIREFRAME 02 · GAMEPLAY · ALL OBJECTS · 390x844'),('03-out-of-moves-popup','?wire=1&screen=lose&level=2&seed=11&title=WIREFRAME 03 · OUT OF MOVES POP-UP · 390x844')]
async def run():
    async with async_playwright() as p:
        b=await p.chromium.launch(); ctx=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,is_mobile=True,has_touch=True)
        pg=await ctx.new_page()
        for name,q in shots:
            await pg.goto(B+q); await pg.wait_for_timeout(1200)
            await pg.screenshot(path=OUT+name+'.png')
        await b.close()
asyncio.run(run())
