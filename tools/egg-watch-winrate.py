"""Estimate win rates on the fixed levels with a simple human-like player (fast mode, no animations).
The board is fixed, so the only variation is the player's choices: 80% of the time a random move next to an egg,
otherwise any random valid move. Usage: python3 tools/egg-watch-winrate.py [runs]  (needs http.server on 8799)."""
import asyncio, sys, json
from playwright.async_api import async_playwright
RUNS = int(sys.argv[1]) if len(sys.argv) > 1 else 40
JS = """async ([runs, lv]) => {
  const res = []; let s = 12345; const R = () => (s = s * 48271 % 2147483647) / 2147483647;
  for (let t = 0; t < runs; t++) {
    EW.startLevel(lv - 1, { noIntro: true });
    for (let g = 0; g < 80 && !EW.state.over; g++) {
      const N = EW.N, B = EW.board, all = [], near = [];
      for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) for (const [dr, dc] of [[0,1],[1,0]]) {
        const a = [r,c], b = [r+dr,c+dc]; const p = B[r]?.[c], q = B[b[0]]?.[b[1]];
        if (!p || !q || p.kind === 'egg' || q.kind === 'egg') continue;
        [B[a[0]][a[1]], B[b[0]][b[1]]] = [q, p]; const runs = EW.findRuns(); [B[a[0]][a[1]], B[b[0]][b[1]]] = [p, q];
        if (!runs.length) continue; all.push([a,b]);
        if (runs.flatMap(x => x.cells).some(([y,x]) => [[1,0],[-1,0],[0,1],[0,-1]].some(([u,v]) => B[y+u]?.[x+v]?.kind === 'egg'))) near.push([a,b]);
      }
      const pool = (near.length && R() < .8) ? near : all; if (!pool.length) break;
      const m = pool[Math.floor(R() * pool.length)]; await EW.trySwap(m[0], m[1]);
    }
    res.push({ won: EW.state.hatched >= EW.LEVELS[lv-1].goal, left: EW.state.moves, h: EW.state.hatched });
    document.getElementById('overlay').classList.remove('on');
  }
  return res; }"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.on('console', lambda m: m.type == 'warning' and errs.append(m.text))
        await pg.goto('http://127.0.0.1:8799/play/egg-watch/index.html?fast=1&level=1'); await pg.wait_for_timeout(500)
        for lv in (1, 2, 3):
            r = await pg.evaluate(JS, [RUNS, lv]); w = [x for x in r if x['won']]
            print(json.dumps({'level': lv, 'win%': round(100*len(w)/len(r)), 'avgMovesLeftWhenWon': round(sum(x['left'] for x in w)/max(1,len(w)),1), 'lossesHatched': sorted(x['h'] for x in r if not x['won'])}))
        print('errors', errs); await b.close()
asyncio.run(main())
