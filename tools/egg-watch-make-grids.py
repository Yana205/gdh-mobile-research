"""Author the fixed Egg Watch level grids once (deterministic seed), then paste them into LEVELS.
Digits = bird type, E = egg (2 hits), G = big golden egg (3 hits). Checks: no match at start,
at least one swap next to every egg (L1) and enough moves overall."""
import random, sys
LV = {1: (6, 4, {(2, 2): 'E', (3, 4): 'E', (4, 1): 'E'}),
      2: (7, 5, {(1, 1): 'E', (1, 5): 'E', (3, 3): 'E', (5, 1): 'E', (5, 5): 'E'}),
      3: (7, 5, {(1, 3): 'E', (2, 1): 'E', (2, 5): 'E', (4, 3): 'G', (5, 1): 'E', (5, 5): 'G'})}
def runs(g, n):
    out = []
    for r in range(n):
        for c in range(n - 2):
            v = g[r][c]
            if v.isdigit() and v == g[r][c+1] == g[r][c+2]: out.append((r, c))
    for c in range(n):
        for r in range(n - 2):
            v = g[r][c]
            if v.isdigit() and v == g[r+1][c] == g[r+2][c]: out.append((r, c))
    return out
def moves(g, n):
    res = []
    for r in range(n):
        for c in range(n):
            for dr, dc in ((0, 1), (1, 0)):
                r2, c2 = r + dr, c + dc
                if r2 >= n or c2 >= n or not g[r][c].isdigit() or not g[r2][c2].isdigit(): continue
                g[r][c], g[r2][c2] = g[r2][c2], g[r][c]
                if runs(g, n): res.append(((r, c), (r2, c2)))
                g[r][c], g[r2][c2] = g[r2][c2], g[r][c]
    return res
def make(lv, seed):
    n, k, eggs = LV[lv]; rng = random.Random(seed)
    g = [[None]*n for _ in range(n)]
    for (r, c), e in eggs.items(): g[r][c] = e
    for r in range(n):
        for c in range(n):
            if g[r][c]: continue
            opts = [str(x) for x in range(k) if not ((c >= 2 and g[r][c-1] == g[r][c-2] == str(x)) or (r >= 2 and g[r-1][c] == g[r-2][c] == str(x)))]
            g[r][c] = rng.choice(opts)
    return g
def near_egg(m, g, n):
    for (r, c) in m:
        for dr, dc in ((1,0),(-1,0),(0,1),(0,-1)):
            rr, cc = r+dr, c+dc
            if 0 <= rr < n and 0 <= cc < n and g[rr][cc] in 'EG': return True
    return False
for lv in (1, 2, 3):
    n, k, _ = LV[lv]
    for seed in range(lv*100, lv*100+500):
        g = make(lv, seed); ms = moves(g, n); ne = sum(near_egg(m, g, n) for m in ms)
        if runs(g, n): continue
        if lv == 1 and (len(ms) < 12 or ne < 5): continue
        if lv > 1 and (len(ms) < 10 or ne < 5): continue
        rr = random.Random(seed + 1); refill = ''.join(str(rr.randrange(k)) for _ in range(48))
        print(f"L{lv} seed {seed}: {len(ms)} moves, {ne} next to eggs")
        print("    grid: [" + ", ".join("'" + ''.join(row) + "'" for row in g) + "],")
        print(f"    refill: '{refill}',")
        break
