"""Capture the 3 Egg Watch wireframes for the art director (greybox mode, ?wire=1).
Needs `python3 -m http.server 8799` at the repo root.
01 idle board · 02 first match next to an egg → crack · 03 second match next to a cracked egg → hatch, bird flies away."""
import asyncio
from playwright.async_api import async_playwright
B = 'http://127.0.0.1:8799/play/egg-watch/index.html'
OUT = '/home/claude/gdh-mobile-research/play/egg-watch/wireframes/'
SETUP = "(()=>{document.querySelector('[data-act=go]')?.click();})()"
CLEAN = "(()=>{document.querySelectorAll('.hand').forEach(e=>e.remove());document.getElementById('tip').classList.remove('on');document.querySelectorAll('.hint').forEach(e=>e.classList.remove('hint'));})()"
# find a plain 3-match that touches exactly one small egg; preCracked=true sets that egg to its last hit first
SCEN = """(preCracked=>{const B=EW.board,N=EW.N,at=(r,c)=>B[r]?.[c];
 for(let r=0;r<N;r++)for(let c=0;c<N;c++)for(const [dr,dc] of [[0,1],[1,0]]){const a=[r,c],b=[r+dr,c+dc];
  if(!at(...a)||!at(...b)||at(...a).kind==='egg'||at(...b).kind==='egg')continue;
  [B[a[0]][a[1]],B[b[0]][b[1]]]=[B[b[0]][b[1]],B[a[0]][a[1]]];const runs=EW.findRuns();[B[a[0]][a[1]],B[b[0]][b[1]]]=[B[b[0]][b[1]],B[a[0]][a[1]]];
  if(runs.length!==1||runs[0].cells.length!==3)continue;
  const eggs=[];runs[0].cells.forEach(([y,x])=>[[1,0],[-1,0],[0,1],[0,-1]].forEach(([u,v])=>{const p=at(y+u,x+v);if(p?.kind==='egg'&&!eggs.includes(p))eggs.push(p)}));
  if(eggs.length!==1||eggs[0].big)continue;
  const e=eggs[0];if(preCracked){e.hp=1;EW.paint(e);}const ep=EW.posOf(e);
  EW.arrow(a,b,'SWIPE');
  EW.callout(ep[0],ep[1],preCracked?'2ND MATCH NEXT TO CRACKED EGG → HATCH, BIRD FLIES AWAY, CELL FREES':'1ST MATCH NEXT TO EGG → EGG CRACKS (STAGE 1)');
  EW.trySwap(a,b);return JSON.stringify([a,b,ep]);}
 return 'none';})"""
shots = [
    ('01-idle-board', 'WIREFRAME 01 · LEVEL 1 · IDLE, NO PLAYER INPUT', None, 0),
    ('02-hatch-by-swipe', 'WIREFRAME 02 · SWIPE NEXT TO EGG → CRACK', 'false', 520),
    ('03-swipe-bird-fledge', 'WIREFRAME 03 · 2ND MATCH → HATCH, BIRD FLIES AWAY', 'true', 560),
]


async def run():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True)
        pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        for name, title, pre, delay in shots:
            for sd in range(21, 80):
                await pg.goto(f'{B}?wire=1&level=1&seed={sd}&title={title}'); await pg.wait_for_timeout(700)
                await pg.evaluate(SETUP); await pg.wait_for_timeout(400); await pg.evaluate(CLEAN)
                if pre:
                    r = await pg.evaluate(f'{SCEN}({pre})'); print(name, sd, r)
                    if r == 'none': continue
                    await pg.wait_for_timeout(delay); await pg.evaluate(CLEAN)
                await pg.screenshot(path=OUT + name + '.png'); break
        print('errors', errs); await b.close()
asyncio.run(run())
