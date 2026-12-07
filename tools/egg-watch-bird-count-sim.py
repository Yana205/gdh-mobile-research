import random, statistics as st
def fill(n,k):
    b=[[None]*n for _ in range(n)]
    for r in range(n):
        for c in range(n):
            while True:
                v=random.randrange(k)
                if c>=2 and b[r][c-1]==v==b[r][c-2]: continue
                if r>=2 and b[r-1][c]==v==b[r-2][c]: continue
                b[r][c]=v; break
    return b
def runs(b,n):
    s=set()
    for r in range(n):
        c=0
        while c<n:
            e=c
            while e+1<n and b[r][e+1]==b[r][c]: e+=1
            if e-c>=2: s|={(r,x) for x in range(c,e+1)}
            c=e+1
    for c in range(n):
        r=0
        while r<n:
            e=r
            while e+1<n and b[e+1][c]==b[r][c]: e+=1
            if e-r>=2: s|={(y,c) for y in range(r,e+1)}
            r=e+1
    return s
def moves(b,n):
    m=[]
    for r in range(n):
        for c in range(n):
            for dr,dc in((0,1),(1,0)):
                r2,c2=r+dr,c+dc
                if r2>=n or c2>=n: continue
                b[r][c],b[r2][c2]=b[r2][c2],b[r][c]
                if runs(b,n): m.append((r,c,r2,c2))
                b[r][c],b[r2][c2]=b[r2][c2],b[r][c]
    return m
def cascade(b,n,k):
    depth=0
    while True:
        s=runs(b,n)
        if not s: return depth
        depth+=1
        for (r,c) in s: b[r][c]=None
        for c in range(n):
            col=[b[r][c] for r in range(n) if b[r][c] is not None]
            col=[random.randrange(k) for _ in range(n-len(col))]+col
            for r in range(n): b[r][c]=col[r]
for n in (5,6,7):
  for k in (3,4,5,6):
    mv=[];dead=0;casc=[]
    for t in range(400):
        b=fill(n,k); m=moves(b,n); mv.append(len(m)); dead+= (len(m)==0)
        if m:
            r,c,r2,c2=random.choice(m); b[r][c],b[r2][c2]=b[r2][c2],b[r][c]; casc.append(cascade(b,n,k)-1)
    print(f"{n}x{n} {k} types: avg valid moves {st.mean(mv):5.1f} | boards with no move {dead/4:4.1f}% | free cascades per swipe {st.mean(casc):.2f} | swipes with a free cascade {100*sum(1 for x in casc if x>0)/len(casc):4.0f}%")
