import asyncio
from playwright.async_api import async_playwright
B='http://127.0.0.1:8799/play/egg-watch/index.html'
OUT='/home/claude/gdh-mobile-research/play/egg-watch/wireframes/'
SETUP="""(()=>{document.querySelector('[data-act=go]')?.click();})()"""
CLEAN="""(()=>{document.querySelectorAll('.hand').forEach(e=>e.remove());document.getElementById('tip').classList.remove('on');document.querySelectorAll('.hint').forEach(e=>e.classList.remove('hint'));})()"""
HATCH="""(()=>{const B=EW.board,N=7,at=(r,c)=>B[r]?.[c];
 let best=null;
 for(let r=0;r<N;r++)for(let c=0;c<N;c++)for(const [dr,dc] of [[0,1],[1,0]]){const a=[r,c],b=[r+dr,c+dc];if(!at(...b))continue;if(at(...a).kind==='egg'||at(...b).kind==='egg')continue;
  [B[a[0]][a[1]],B[b[0]][b[1]]]=[B[b[0]][b[1]],B[a[0]][a[1]]];const runs=EW.findRuns();[B[a[0]][a[1]],B[b[0]][b[1]]]=[B[b[0]][b[1]],B[a[0]][a[1]]];
  if(!runs.length)continue;const cells=runs.flatMap(x=>x.cells);const eggs=[];cells.forEach(([y,x])=>[[1,0],[-1,0],[0,1],[0,-1]].forEach(([u,v])=>{const p=at(y+u,x+v);if(p?.kind==='egg'&&!p.gold&&!eggs.includes(p))eggs.push(p)}));
  if(eggs.length===1&&cells.length===3){best={a,b,egg:eggs[0]};break;}}
 if(!best)return 'none';
 best.egg.hp=1;EW.paint(best.egg);const ep=EW.posOf(best.egg);
 EW.arrow(best.a,best.b,'SWIPE');EW.callout(ep[0],ep[1],'CRACKED EGG → HATCHES INTO CHICK');
 EW.trySwap(best.a,best.b);return JSON.stringify(best.a)+JSON.stringify(best.b);})()"""
FLEDGE="""(()=>{const B=EW.board,N=7,at=(r,c)=>B[r]?.[c];
 for(let r=0;r<N;r++)for(let c=0;c<N;c++)for(const [dr,dc] of [[0,1],[1,0]]){const a=[r,c],b=[r+dr,c+dc];if(!at(...b))continue;if(at(...a).kind!=='tile'||at(...b).kind!=='tile')continue;
  [B[a[0]][a[1]],B[b[0]][b[1]]]=[B[b[0]][b[1]],B[a[0]][a[1]]];const runs=EW.findRuns();[B[a[0]][a[1]],B[b[0]][b[1]]]=[B[b[0]][b[1]],B[a[0]][a[1]]];
  if(runs.length!==1||runs[0].cells.length!==3)continue;
  const k=runs[0].cells.find(([y,x])=>!(y===a[0]&&x===a[1])&&!(y===b[0]&&x===b[1]));const old=at(...k);if(!old||old.kind!=='tile'||old.sp)continue;
  // keep eggs away from the match so the bird visibly flies
  const near=runs[0].cells.some(([y,x])=>[[1,0],[-1,0],[0,1],[0,-1]].some(([u,v])=>at(y+u,x+v)?.kind==='egg'));if(near)continue;
  let dmin=99;for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(at(y,x)?.kind==='egg')dmin=Math.min(dmin,Math.hypot(y-k[0],x-k[1]));if(dmin<2.5)continue;
  const ch=EW.chick(old.c);ch.el=old.el;B[k[0]][k[1]]=ch;EW.paint(ch);
  EW.arrow(a,b,'SWIPE');EW.callout(Math.min(k[0]+3,5),k[1],'CHICK MATCHED → BIRD FLIES TO NEAREST EGG AND CRACKS IT');
  EW.trySwap(a,b);return JSON.stringify([a,b,k]);}
 return 'none';})()"""
shots=[
 ('01-idle-board','?wire=1&level=2&seed=21&title=WIREFRAME 01 · GAMEPLAY · IDLE, NO PLAYER INPUT',None,0),
 ('02-hatch-by-swipe','?wire=1&level=2&seed=21&title=WIREFRAME 02 · SWIPE NEXT TO EGG → HATCH',HATCH,470),
 ('03-swipe-bird-fledge','?wire=1&level=2&seed=21&title=WIREFRAME 03 · SWIPE A CHICK → REGULAR BIRD',FLEDGE,515),
]
async def run():
    async with async_playwright() as p:
        b=await p.chromium.launch(); ctx=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,is_mobile=True,has_touch=True)
        pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
        for name,q,act,delay in shots:
          for sd in range(21,60):
            q2=q.replace('seed=21',f'seed={sd}') if act==FLEDGE else q
            await pg.goto(B+q2); await pg.wait_for_timeout(700)
            await pg.evaluate(SETUP); await pg.wait_for_timeout(400); await pg.evaluate(CLEAN)
            if act:
                r=await pg.evaluate(act); print(name,sd,r)
                if r=='none': continue
                await pg.wait_for_timeout(delay); await pg.evaluate(CLEAN)
            await pg.screenshot(path=OUT+name+'.png'); break
        print('errors',errs); await b.close()
asyncio.run(run())
