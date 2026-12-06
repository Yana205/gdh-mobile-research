/* Match & Merge X-ray engine
   Ported from the "Match + Merge X-ray" artifact. Exposes window.XR:
     XR.mount(hostEl, game, opts) -> player { destroy, play, pause, restart, tourOnce }
     XR.setSpeed(multiplier)       -> 1.6 slow · 1 normal · 0.6 fast (smaller = faster)
     XR.FX                         -> fx names each scene understands (see data/SCHEMA.md)
   Flow per input: input -> lookup (context) -> action -> mechanic -> receivers -> systems,
   with an animated signal dot. Scenes are stand-ins for the real board, not the real game. */
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const h = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
let SPEED = 1.6;
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait = ms => new Promise(r => setTimeout(r, ms * SPEED));
const pick = a => a[Math.floor(Math.random() * a.length)];
const rint = n => Math.floor(Math.random() * n);
// rAF with a timer fallback, so animations never stall in a hidden or throttled tab
const nextFrame = cb => { let done = false; const go = () => { if (!done) { done = true; cb(performance.now()); } }; requestAnimationFrame(go); setTimeout(go, 40); };
const frame = () => new Promise(r => nextFrame(() => nextFrame(r)));
const shake = el => { if (!el) return; el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); setTimeout(() => el.classList.remove('shake'), 500); };

/* =====================================================================
   X-RAY ENGINE (one instance per open player)
   ===================================================================== */
const COLX = [0, 140, 280, 420, 560, 700, 830], NW = 120, NH = 40, VG = 10, GG = 18, TOP = 40, XW = 960;
const colOf = x => Math.min(5, COLX.indexOf(x));
let markerSeq = 0;
function makeXray() {
  return {
    tok: 0, h: 0,
    build(el, rows) {
      el.innerHTML = '';
      const ns = 'http://www.w3.org/2000/svg', svg = document.createElementNS(ns, 'svg'), mid = 'ah' + (++markerSeq);
      svg.innerHTML = `<defs><marker id="${mid}" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L8 4L0 8z" fill="var(--edge)"/></marker></defs>`;
      const dot = document.createElementNS(ns, 'circle'); dot.setAttribute('r', 6); dot.setAttribute('class', 'dot'); dot.style.opacity = 0;
      this.heads = [['Input', 0, NW], ['Context', 1, NW], ['Action', 2, NW], ['Mechanic', 3, NW], ['Receivers', 4, NW], ['Systems', 5, COLX[6] + NW - COLX[5]]].map(([t, i, w]) => { const d = h('div', 'colhead' + (i === 1 ? ' c-ctx' : ''), t); d.style.left = COLX[i] + 'px'; d.style.width = w + 'px'; el.append(d); return d; });
      let y = TOP;
      const node = (x, yy, label, kind, from) => {
        const d = h('div', 'node k-' + kind);
        if (kind === 'ctx') { d.append(h('b', null, 'LOOKUP'), document.createTextNode(label)); } else d.textContent = label;
        if (from) d.append(h('span', 'from', from));
        d.style.left = x + 'px'; d.style.top = yy + 'px'; el.append(d);
        return { x, y: yy, el: d };
      };
      const edge = (a, b, cls = '') => {
        const p = document.createElementNS(ns, 'path');
        const x1 = a.x + NW, y1 = a.y + NH / 2, x2 = b.x, y2 = b.y + NH / 2;
        p.setAttribute('d', Math.abs(y1 - y2) < 1 ? `M${x1} ${y1}H${x2 - 3}` : `M${x1} ${y1}H${x1 + 10}V${y2}H${x2 - 3}`);
        p.setAttribute('class', 'edge ' + cls); p.setAttribute('marker-end', `url(#${mid})`); svg.append(p); return p;
      };
      rows.forEach(r => {
        const n = r.branches.length, gh = n * NH + (n - 1) * VG, cy = y + gh / 2 - NH / 2;
        const band = h('div', 'rowband'); band.style.top = (y - 5) + 'px'; band.style.height = (gh + 10) + 'px'; el.append(band); r._band = band;
        r._in = node(COLX[0], cy, r.input, 'input');
        r._ctx = null; if (r.ctx) { r._ctx = node(COLX[1], cy, r.ctx, 'ctx'); r._inEdge = edge(r._in, r._ctx); }
        r.branches.forEach((b, i) => {
          const by = y + i * (NH + VG), src = r._ctx || r._in;
          b._a = node(COLX[2], by, b.action, b.blocked ? 'block' : 'node', b.from);
          b._hops = [[edge(src, b._a, b.blocked ? 'bad' : (r.ctx ? 'ok' : '')), b._a]]; b._mech = null; b._tail = [];
          if (!b.blocked) {
            let prev = b._a;
            [b.mech, b.recv, (b.sys || [])[0]].forEach((lab, j) => { if (!lab) return; const nd = node(COLX[3 + j], by, lab, j === 2 ? 'sys' : 'node'); b._hops.push([edge(prev, nd), nd]); prev = nd; if (j === 0) b._mech = nd; });
            if (b.sys && b.sys[1]) b._tail.push(node(COLX[6], by, b.sys[1], 'sys'));
          }
        });
        y += gh + GG;
      });
      this.h = y - GG + 8; el.style.height = this.h + 'px';
      svg.setAttribute('width', XW); svg.setAttribute('height', this.h);
      svg.append(dot); el.prepend(svg);
      this.el = el; this.dot = dot; this.rows = rows;
    },
    clear() {
      this.el.classList.remove('dim');
      this.el.querySelectorAll('.lit').forEach(n => n.classList.remove('lit'));
      this.el.querySelectorAll('.edge.flow').forEach(n => n.classList.remove('flow'));
      this.el.querySelectorAll('.verdict').forEach(n => n.remove());
      this.heads.forEach(x => x.classList.remove('on'));
      this.rows.forEach(r => r._band.classList.remove('on'));
    },
    phase(col) { this.heads.forEach((x, i) => x.classList.toggle('on', i === col)); },
    light(n) {
      n.el.classList.add('lit', 'hot'); setTimeout(() => n.el.classList.remove('hot'), 520); this.phase(colOf(n.x));
      // on narrow screens the diagram pans sideways: keep the lit node in view
      const fit = this.el.closest('.fit'), s = this.scale || 1;
      if (fit && fit.scrollWidth > fit.clientWidth + 2) { const x = n.x * s, w = NW * s; if (x < fit.scrollLeft || x + w > fit.scrollLeft + fit.clientWidth - 20) fit.scrollTo({ left: Math.max(0, x - 24), behavior: REDUCED ? 'auto' : 'smooth' }); }
    },
    hop(path) {
      path.classList.add('flow');
      const len = path.getTotalLength(), dur = 300 * SPEED, t0 = performance.now(), dot = this.dot;
      dot.style.opacity = 1;
      return new Promise(res => {
        const step = now => {
          const k = Math.min(1, (now - t0) / dur), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
          const p = path.getPointAtLength(e * len); dot.setAttribute('cx', p.x); dot.setAttribute('cy', p.y);
          k < 1 ? nextFrame(step) : res();
        };
        nextFrame(step);
      });
    },
    // signal runs input → systems; micro-pauses on the lookup verdict, on a block, and on the mechanic firing
    async fire(row, b, onMech) {
      const tk = this.tok, dead = () => tk !== this.tok;
      const runMech = () => { try { return Promise.resolve(onMech()).catch(e => console.error(e)); } catch (e) { console.error(e); return Promise.resolve(); } };
      this.clear(); this.el.classList.add('dim'); row._band.classList.add('on');
      this.light(row._in); await wait(220); if (dead()) return;
      if (row._ctx) {
        await this.hop(row._inEdge); if (dead()) return; this.light(row._ctx);
        const many = row.branches.filter(x => !x.blocked).length > 1;
        const v = h('span', 'verdict' + (b.blocked ? ' no' : ''), b.blocked ? '✗ no' : many ? '→ ' + b.action.slice(0, 16) : '✓ yes');
        row._ctx.el.append(v); await wait(560); if (dead()) return;
      }
      let fx = null;
      for (const [path, nd] of b._hops) {
        await this.hop(path); if (dead()) return; this.light(nd);
        if (nd === b._mech || (b.blocked && nd === b._a)) { fx = runMech(); await wait(b.blocked ? 900 : 380); if (dead()) return; }
      }
      b._tail.forEach(n => this.light(n));
      this.dot.style.opacity = 0;
      if (fx) await fx;
      await wait(420);
    },
  };
}

/* =====================================================================
   SHARED SCENE BITS
   ===================================================================== */
const pill = (label, val) => { const p = h('div', 'pill'); const b = h('b', null, val); p.append(b, h('span', null, label)); p.set = v => { if (b.textContent !== String(v)) { b.textContent = v; p.classList.remove('flash'); void p.offsetWidth; p.classList.add('flash'); } }; return p; };
const meter = (label, max) => { const w = h('div'); const l = h('div', 'mlabel'); const a = h('span', null, label), c = h('span'); l.append(a, c); const m = h('div', 'meter'); const i = h('i'); m.append(i); w.append(l, m); w.label = a; w.set = v => { i.style.width = Math.min(100, v / max * 100) + '%'; c.textContent = `${Math.min(v, max)} / ${max}`; m.classList.toggle('full', v >= max); }; return w; };
function burst(root, x, y, colors = ['#ffd43b', '#ff6b6b', '#845ef7', '#4dabf7']) {
  for (let i = 0; i < 12; i++) { const b = h('div', 'burst'); const a = i / 12 * Math.PI * 2, r = 36 + rint(30); b.style.left = x + 'px'; b.style.top = y + 'px'; b.style.background = pick(colors); b.style.setProperty('--dx', Math.cos(a) * r + 'px'); b.style.setProperty('--dy', Math.sin(a) * r + 'px'); root.append(b); setTimeout(() => b.remove(), 760); }
}
function banner(scene, html, ms = 1100) { const b = scene.querySelector('.banner') || scene.appendChild(h('div', 'banner')); b.innerHTML = html; b.classList.add('on'); return wait(ms).then(() => b.classList.remove('on')); }
const centerIn = (root, el) => { const br = root.getBoundingClientRect(), r = el.getBoundingClientRect(); return [r.left - br.left + r.width / 2, r.top - br.top + r.height / 2]; };

/* ---------- 6×6 grid: swap match-3, tap-blast, connect/chain ---------- */
function GridScene(root, opt = {}) {
  const N = 6, COLORS = ['r', 'b', 'g', 'y', 'p'], skin = opt.skin;
  const board = h('div', 'board' + (opt.mode === 'blast' ? ' cube' : '') + (skin ? ' skinned' : '')); board.style.aspectRatio = '1'; root.append(board);
  let grid, uid = 0;
  const place = (g, row) => { g.el.style.left = (g.col * 100 / N) + '%'; g.el.style.top = (row * 100 / N) + '%'; };
  const paint = g => { g.el.className = 'gem g-' + g.c; if (skin) { let e = g.el.querySelector('.e'); if (!e) { e = h('span', 'e'); g.el.append(e); } e.textContent = skin[g.c] || ''; } };
  const mk = (c, col, row, fromRow) => { const e = h('div'); const g = { id: uid++, c, col, row, el: e }; paint(g); place(g, fromRow ?? row); board.append(e); return g; };
  const setC = (g, c) => { g.c = c; const sp = g.el.dataset.sp; paint(g); if (sp) g.el.dataset.sp = sp; };
  grid = [...Array(N)].map((_, c) => [...Array(N)].map((_, r) => mk(pick(COLORS), c, r)));
  const fx = (cls, style, ms = 600) => { const d = h('div', cls); Object.assign(d.style, style); board.append(d); setTimeout(() => d.remove(), ms); return d; };
  const cellStyle = (c, r) => ({ left: (c * 100 / N) + '%', top: (r * 100 / N) + '%', width: 100 / N + '%', height: 100 / N + '%' });
  const G = {
    board, N, COLORS, get grid() { return grid; },
    async pop(list, keep) {
      list = [...new Set(list)].filter(g => g && g !== keep);
      list.forEach(g => g.el.classList.add('pop')); await wait(240);
      list.forEach(g => { g.el.remove(); grid[g.col][g.row] = null; });
      await this.collapse();
    },
    async collapse() {
      for (let c = 0; c < N; c++) {
        const k = grid[c].filter(Boolean), miss = N - k.length;
        k.forEach((g, i) => { g.row = miss + i; });
        const add = []; for (let r = 0; r < miss; r++) add.push(mk(pick(COLORS), c, r, r - miss));
        grid[c] = [...add, ...k];
      }
      await frame(); grid.forEach(col => col.forEach(g => place(g, g.row))); await wait(340);
    },
    async recolor(cells, color) {
      cells.forEach(g => g.el.classList.add('sel')); await wait(240);
      cells.forEach(g => { g.el.classList.add('flip'); setC(g, color); g.el.classList.add('sel', 'flip'); }); await wait(170);
      cells.forEach(g => g.el.classList.remove('flip')); await wait(150);
      cells.forEach(g => g.el.classList.remove('sel'));
    },
    special(g, sp) { if (g) g.el.dataset.sp = sp; },
    // a line of n in one colour; with sp the middle tile stays as a special piece
    async line(n, color, sp) {
      const r = rint(N), c0 = rint(N - n + 1), cells = []; for (let i = 0; i < n; i++) cells.push(grid[c0 + i][r]);
      color = color || pick(COLORS.filter(c => c !== 'y'));
      await this.recolor(cells, color);
      const keep = sp ? cells[1] : null; if (keep) this.special(keep, sp);
      await this.pop(cells, keep); return cells.length - (keep ? 1 : 0);
    },
    async lshape(sp = '✸') {
      const c = rint(N - 2), r = rint(N - 2), cells = [grid[c][r], grid[c + 1][r], grid[c + 2][r], grid[c][r + 1], grid[c][r + 2]];
      await this.recolor(cells, pick(COLORS)); this.special(cells[0], sp); await this.pop(cells, cells[0]); return 4;
    },
    async swapback() {
      const c = rint(N - 1), r = rint(N), a = grid[c][r], b = grid[c + 1][r];
      a.el.classList.add('sel'); b.el.classList.add('sel');
      place({ col: c + 1, el: a.el }, r); place({ col: c, el: b.el }, r); await wait(260);
      place(a, r); place(b, r); await wait(220); a.el.classList.remove('sel'); b.el.classList.remove('sel');
    },
    async rowclear() { const r = rint(N); fx('beam', { left: 0, right: 0, top: (r * 100 / N) + '%', height: 100 / N + '%' }); await wait(160); await this.pop(grid.map(col => col[r])); return N; },
    async colclear() { const c = rint(N); fx('beam v', { top: 0, bottom: 0, left: (c * 100 / N) + '%', width: 100 / N + '%' }); await wait(160); await this.pop([...grid[c]]); return N; },
    async bomb() { const c = 1 + rint(N - 2), r = 1 + rint(N - 2); const ring = fx('ring', cellStyle(c - 1, r - 1)); ring.style.width = 300 / N + '%'; ring.style.height = 300 / N + '%'; await wait(200); const cells = []; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) cells.push(grid[c + i][r + j]); await this.pop(cells); return 9; },
    async colorclear() { const col = pick(COLORS), cells = grid.flat().filter(g => g.c === col); cells.forEach(g => g.el.classList.add('sel')); await wait(380); await this.pop(cells); return cells.length; },
    async smash(icon = '🔨') { const c = rint(N), r = rint(N); fx('smash', cellStyle(c, r), 520).textContent = icon; await wait(240); await this.pop([grid[c][r]]); return 1; },
    // egg lifecycle stand-ins (Egg Watch): an icon lands on cells, e.g. 🥚 crack, 🐣 hatch, 🐦 fledge, 🦉 owl
    async iconHits(icon, n = 1) { for (let i = 0; i < n; i++) { const c = rint(N), r = rint(N); fx('smash', cellStyle(c, r), 520).textContent = icon; await wait(140); } await wait(260); },
    async fledge() {
      const r = rint(N), bird = fx('smash fly', { ...cellStyle(0, r) }, 900); bird.textContent = '🐦';
      await wait(120); bird.style.left = (100 - 100 / N) + '%'; await wait(420);
      const c = rint(N), rr = rint(N); fx('smash', cellStyle(c, rr), 520).textContent = '🥚'; await this.pop([grid[c][rr]]);
    },
    async shuffle() { const all = grid.flat(); all.forEach(g => g.el.classList.add('flip')); await wait(200); all.forEach(g => setC(g, pick(COLORS))); await wait(60); all.forEach(g => g.el.classList.remove('flip')); await wait(250); },
    groups() {
      const seen = new Set(), out = [];
      for (let c = 0; c < N; c++) for (let r = 0; r < N; r++) {
        const g = grid[c][r]; if (seen.has(g)) continue; const grp = [], st = [g]; seen.add(g);
        while (st.length) { const x = st.pop(); grp.push(x); [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dc, dr]) => { const y = grid[x.col + dc]?.[x.row + dr]; if (y && !seen.has(y) && y.c === x.c) { seen.add(y); st.push(y); } }); }
        out.push(grp);
      }
      return out;
    },
    // tap a connected group of at least min tiles (forces one if the board has none)
    async blast(min, max, sp) {
      const fit = this.groups().filter(g => g.length >= min && g.length <= max);
      let grp = fit.length ? pick(fit) : null;
      if (!grp) {
        const seed = grid[rint(N)][rint(N)], set = [seed], fr = [seed];
        while (set.length < min && fr.length) { const x = fr.shift(); [[1, 0], [-1, 0], [0, 1], [0, -1]].sort(() => Math.random() - .5).forEach(([dc, dr]) => { const y = grid[x.col + dc]?.[x.row + dr]; if (y && !set.includes(y) && set.length < min) { set.push(y); fr.push(y); } }); }
        await this.recolor(set.slice(1), seed.c); grp = set;
      }
      grp.forEach(g => g.el.classList.add('sel')); await wait(300);
      const keep = sp ? grp[0] : null; if (keep) { keep.el.classList.remove('sel'); this.special(keep, sp); }
      await this.pop(grp, keep); return grp.length;
    },
    async tapsingle() { const g = grid[rint(N)][rint(N)]; g.el.classList.add('sel'); shake(g.el); await wait(420); g.el.classList.remove('sel'); },
    // connect-match: drag a line through n adjacent tiles (Best Fiends style)
    async chain(n, sp) {
      let cur = grid[rint(N)][rint(N)]; const path = [cur];
      while (path.length < n) { const nx = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dc, dr]) => grid[cur.col + dc]?.[cur.row + dr]).filter(y => y && !path.includes(y)); if (!nx.length) break; cur = pick(nx); path.push(cur); }
      const color = path[0].c; path.slice(1).forEach(g => setC(g, color));
      for (const g of path) { g.el.classList.add('sel'); await wait(70); }
      await wait(160); const keep = sp ? path[path.length - 1] : null; if (keep) { keep.el.classList.remove('sel'); this.special(keep, sp); }
      await this.pop(path, keep); return path.length;
    },
    async rise() {
      const top = grid.map(col => col[0]); top.forEach(g => g.el.classList.add('pop')); await wait(160); top.forEach(g => g.el.remove());
      for (let c = 0; c < N; c++) { grid[c] = [...grid[c].slice(1), mk(pick(COLORS), c, N - 1, N)]; grid[c].forEach((g, r) => { g.row = r; }); }
      await frame(); grid.forEach(col => col.forEach(g => place(g, g.row))); await wait(340);
    },
  };
  return G;
}

/* ---------- merge board ---------- */
function MergeBoard(root, cfg) {
  const C = cfg.cols, R = cfg.rows, board = h('div', 'board'); board.style.aspectRatio = `${C}/${R}`; root.append(board);
  const cells = [...Array(C)].map(() => Array(R).fill(null)), W = 100 / C, Hh = 100 / R;
  for (let c = 0; c < C; c++) for (let r = 0; r < R; r++) { const b = h('div', 'cellbg'); Object.assign(b.style, { left: `calc(${c * W}% + 2px)`, top: `calc(${r * Hh}% + 2px)`, width: `calc(${W}% - 4px)`, height: `calc(${Hh}% - 4px)` }); board.append(b); }
  const pos = (el, c, r) => { el.style.left = c * W + '%'; el.style.top = r * Hh + '%'; };
  const gen = h('div', 'tile gen'); Object.assign(gen.style, { width: W + '%', height: Hh + '%' });
  const gi = h('div', 'in'); gi.append(h('span', 'em'), h('span', 'lv', 'SRC')); gen.append(gi); pos(gen, 0, 0); board.append(gen);
  const paint = it => { const s = cfg.skin(); const ch = s.chains[it.chain]; const lv = ch.items[Math.min(it.lvl, ch.items.length) - 1]; it.el.style.setProperty('--tc', ch.color); it.el.querySelector('.em').textContent = lv.e; it.el.querySelector('.lv').textContent = it.chain === 'fx' ? '★' : 'L' + it.lvl; it.el.title = lv.n; };
  const api = {
    board, cells, items: [], max: cfg.max || 5,
    skin() { const s = cfg.skin(); gen.style.setProperty('--tc', s.src.color); gen.querySelector('.em').textContent = s.src.e; this.items.forEach(paint); },
    empty() { const out = []; for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) if (!(c === 0 && r === 0) && !cells[c][r]) out.push([c, r]); return out; },
    add(chain, lvl, c, r, from) {
      const el = h('div', 'tile'); Object.assign(el.style, { width: W + '%', height: Hh + '%' });
      const i = h('div', 'in'); i.append(h('span', 'em'), h('span', 'lv')); el.append(i);
      const it = { chain, lvl, c, r, el }; paint(it); pos(el, ...(from || [c, r])); board.append(el); cells[c][r] = it; this.items.push(it); return it;
    },
    remove(it) { cells[it.c][it.r] = null; this.items = this.items.filter(x => x !== it); it.el.classList.add('gone'); setTimeout(() => it.el.remove(), 300); },
    async spawn(lvl = 1, chain) {
      const e = this.empty(); if (!e.length) return null;
      e.sort((a, b) => (a[0] + a[1]) - (b[0] + b[1])); const [c, r] = pick(e.slice(0, 4));
      gen.classList.remove('bump'); void gen.offsetWidth; gen.classList.add('bump');
      const it = this.add(chain || pick(cfg.drop), lvl, c, r, [0, 0]); it.el.style.transform = 'scale(.4)';
      await frame(); pos(it.el, c, r); it.el.style.transform = ''; await wait(320); it.el.classList.add('bump'); return it;
    },
    pairs(filter = () => true) { const out = []; this.items.forEach((a, i) => this.items.slice(i + 1).forEach(b => { if (a.chain === b.chain && a.lvl === b.lvl && filter(a, b)) out.push([a, b]); })); return out; },
    async merge([a, b]) {
      a.el.classList.add('lifted'); await wait(120); pos(a.el, b.c, b.r); await wait(300);
      this.remove(a); b.lvl++; paint(b); b.el.classList.remove('bump'); void b.el.offsetWidth; b.el.classList.add('bump'); await wait(250); return b;
    },
    async move() { const it = pick(this.items), e = this.empty(); if (!it || !e.length) return; const [c, r] = pick(e); cells[it.c][it.r] = null; it.c = c; it.r = r; cells[c][r] = it; it.el.classList.add('lifted'); pos(it.el, c, r); await wait(320); it.el.classList.remove('lifted'); },
    async snap(a, b) { if (!a || !b) return; a.el.classList.add('lifted'); pos(a.el, (a.c + b.c) / 2 + .25 * Math.sign(b.c - a.c), (a.r + b.r) / 2); await wait(260); b.el.classList.add('nope'); pos(a.el, a.c, a.r); await wait(320); a.el.classList.remove('lifted'); b.el.classList.remove('nope'); },
    async fly(it, target) {
      const tr = target.getBoundingClientRect(), ir = it.el.getBoundingClientRect();
      it.el.style.zIndex = 10; it.el.style.transform = `translate(${tr.left + tr.width / 2 - ir.left - ir.width / 2}px,${tr.top + tr.height / 2 - ir.top - ir.height / 2}px) scale(.5)`;
      await wait(340); cells[it.c][it.r] = null; this.items = this.items.filter(x => x !== it); it.el.remove();
    },
    zap(n) { const pool = this.items.filter(x => x.chain !== 'fx' && x.lvl < this.max).sort(() => Math.random() - .5).slice(0, n); pool.forEach(it => { it.lvl++; paint(it); it.el.classList.remove('zap'); void it.el.offsetWidth; it.el.classList.add('zap'); }); return pool; },
    paint,
  };
  api.skin(); return api;
}

/* ---------- triple / tile match: item pile + 7-slot tray (Match Factory!, Triple Match 3D) ---------- */
function TrayScene(root, opt = {}) {
  const TYPES = opt.items || ['🍎', '🧸', '🍩', '⚽', '🎁', '🔑', '🧁'], SLOTS = Math.max(4, Math.min(9, +opt.slots || 7)), IW = 100 / SLOTS, TRAY_TOP = 83;
  const board = h('div', 'board trayboard'); board.style.aspectRatio = '1'; root.append(board);
  const bar = h('div', 'traybar'); for (let i = 0; i < SLOTS; i++) bar.append(h('i')); board.append(bar);
  let pile = [], tray = [], hist = [], z = 1;
  const at = (el, x, y) => { el.style.left = x + '%'; el.style.top = y + '%'; };
  const rpos = () => [2 + Math.random() * (100 - IW - 4), 3 + Math.random() * 62];
  function mkItem(type, x, y) {
    const el = h('div', 'titem'); el.append(h('span', null, type)); el.style.width = el.style.height = IW + '%';
    const it = { type, el, x, y, rot: rint(40) - 20 }; it.el.style.setProperty('--rot', it.rot + 'deg'); it.el.style.zIndex = z++;
    at(el, x, y); board.append(el); pile.push(it); return it;
  }
  function fill(n) { for (let i = 0; i < n; i += 3) { const t = pick(TYPES); for (let k = 0; k < 3; k++) mkItem(t, ...rpos()); } }
  fill(24);
  const count = t => tray.filter(x => x.type === t).length;
  const layout = () => tray.forEach((it, i) => { it.el.classList.add('intray'); it.el.style.zIndex = 50 + i; at(it.el, i * IW, TRAY_TOP); });
  const top = t => { const c = pile.filter(x => !t || x.type === t); return c.sort((a, b) => +b.el.style.zIndex - +a.el.style.zIndex)[0] || null; };
  async function take(t) {
    let it = top(t); if (!it) it = mkItem(t || pick(TYPES), ...rpos());
    pile = pile.filter(x => x !== it);
    it.el.classList.add('lifted'); await wait(120); it.el.classList.remove('lifted');
    let idx = -1; tray.forEach((x, i) => { if (x.type === it.type) idx = i; });
    tray.splice(idx >= 0 ? idx + 1 : tray.length, 0, it); hist.push(it); layout(); await wait(330);
    if (pile.length < 12) fill(9);
    return it;
  }
  async function clearType(t) {
    const three = tray.filter(x => x.type === t).slice(0, 3); if (three.length < 3) return false;
    three.forEach(x => x.el.classList.add('sel')); await wait(160);
    const [cx, cy] = centerIn(root, three[1].el); burst(root, cx, cy);
    three.forEach(x => x.el.classList.add('gone'));
    tray = tray.filter(x => !three.includes(x)); hist = hist.filter(x => !three.includes(x));
    await wait(260); three.forEach(x => x.el.remove()); layout(); await wait(240); return true;
  }
  async function emptyTray() { tray.forEach(x => x.el.classList.add('gone')); await wait(260); tray.forEach(x => x.el.remove()); tray = []; hist = []; }
  const T = {
    board,
    get tray() { return tray; }, get pile() { return pile; },
    // tap one item: it flies into the tray next to its twins
    async pick() {
      if (tray.length >= SLOTS - 1) await emptyTray();
      const safe = TYPES.filter(t => count(t) < 2); return take(pick(safe));
    },
    // a third identical item lands and the set of three clears
    async triple() {
      if (tray.length >= SLOTS - 2) await emptyTray();
      const t = tray.length ? [...tray].sort((a, b) => count(b.type) - count(a.type))[0].type : pick(TYPES);
      while (count(t) < 3) await take(t);
      return clearType(t);
    },
    // fill all 7 slots without a triple → fail banner
    async trayfull() {
      while (tray.length < SLOTS) { const safe = TYPES.filter(t => count(t) < 2); await take(pick(safe)); }
      shake(bar); await banner(root, 'Tray full<small>7 slots, no triple: level failed</small>', 1300);
      await emptyTray();
    },
    // booster: pulls three of one kind out of the pile and clears them
    async magnet() {
      const t = pick(TYPES), icon = h('div', 'magnet', '🧲'); board.append(icon);
      const got = pile.filter(x => x.type === t).slice(0, 3); while (got.length < 3) got.push(mkItem(t, ...rpos()));
      pile = pile.filter(x => !got.includes(x));
      await wait(200);
      got.forEach((x, i) => { x.el.classList.add('intray'); x.el.style.zIndex = 60; at(x.el, 50 - IW / 2 + (i - 1) * IW * .6, 8); });
      await wait(380);
      const [cx, cy] = centerIn(root, got[1].el); burst(root, cx, cy, ['#74c0fc', '#ffd43b', '#fff']);
      got.forEach(x => x.el.classList.add('gone')); icon.remove(); await wait(260); got.forEach(x => x.el.remove());
      if (pile.length < 12) fill(9);
    },
    // undo: the last item put in the tray goes back to the pile
    async undo() {
      if (!tray.length) await take(pick(TYPES));
      const it = hist.pop() || tray[tray.length - 1];
      tray = tray.filter(x => x !== it); it.el.classList.remove('intray'); it.el.style.zIndex = z++;
      at(it.el, it.x, it.y); pile.push(it); layout(); await wait(360);
    },
    async shuffle() { pile.forEach(x => { [x.x, x.y] = rpos(); x.el.classList.add('flip'); at(x.el, x.x, x.y); }); await wait(380); pile.forEach(x => x.el.classList.remove('flip')); },
  };
  return T;
}

/* ---------- place & merge-3 garden (Bloom Bed, Triple Town style): grid + 2-seed queue + snails ---------- */
function PlaceScene(root, opt = {}) {
  const N = Math.max(4, Math.min(7, +opt.size || 5)), P = 100 / N, TIERS = opt.tiers || ['🌱', '🌿', '🌷', '🌳', '🏡'], SNAIL = '🐌', STONE = '🪨';
  const col = h('div', 'placecol'); root.append(col);
  const qbar = h('div', 'seedq'); qbar.append(h('span', 'tiny', 'next'), h('b'), h('i')); col.append(qbar);
  const board = h('div', 'board placeboard'); board.style.aspectRatio = '1'; col.append(board);
  for (let c = 0; c < N; c++) for (let r = 0; r < N; r++) { const b = h('div', 'cellbg'); Object.assign(b.style, { left: `calc(${c * P}% + 2px)`, top: `calc(${r * P}% + 2px)`, width: `calc(${P}% - 4px)`, height: `calc(${P}% - 4px)` }); board.append(b); }
  const grid = [...Array(N)].map(() => Array(N).fill(null));
  let queue = [0, 0];
  const at = (c, r) => (c >= 0 && c < N && r >= 0 && r < N) ? grid[c][r] : undefined;
  const nbs = (c, r) => [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dc, dr]) => [c + dc, r + dr]).filter(([x, y]) => at(x, y) !== undefined);
  const empties = () => { const out = []; for (let c = 0; c < N; c++) for (let r = 0; r < N; r++) if (!grid[c][r]) out.push([c, r]); return out; };
  const label = t => t.kind === 'snail' ? SNAIL : t.kind === 'stone' ? STONE : TIERS[Math.min(t.tier, TIERS.length - 1)];
  function put(kind, tier, c, r) {
    const el = h('div', 'pitem' + (kind === 'snail' ? ' snail' : '')); el.append(h('span', null)); el.style.width = el.style.height = P + '%';
    el.style.left = c * P + '%'; el.style.top = r * P + '%';
    const t = { kind, tier, c, r, el }; el.firstChild.textContent = label(t); board.append(el); grid[c][r] = t;
    el.classList.add('grow'); setTimeout(() => el.classList.remove('grow'), 350); return t;
  }
  const drop = t => { grid[t.c][t.r] = null; t.el.classList.add('gone'); setTimeout(() => t.el.remove(), 300); };
  const showQ = () => { qbar.children[1].textContent = TIERS[queue[0]]; qbar.children[2].textContent = TIERS[queue[1]]; };
  const nextSeed = () => { const s = queue.shift(); queue.push(Math.random() < .8 ? 0 : 1); showQ(); return s; };
  const snails = () => grid.flat().filter(t => t && t.kind === 'snail');
  // starting bed
  [[0, 0, 0], [1, 0, 0], [3, 1, 1], [4, 4, 0], [2, 3, 1], [0, 4, 2]].forEach(([c, r, tier]) => { if (c < N && r < N) put('plant', tier, c, r); });
  put('snail', 0, Math.min(2, N - 1), Math.min(1, N - 1));
  showQ();
  const free = () => { const e = empties(); return e.length ? pick(e) : null; };
  const S = {
    board,
    async place() {
      const cell = free(); if (!cell) return S.bedfull();
      const tier = nextSeed(); put('plant', tier, ...cell); await wait(380);
    },
    // a seed lands next to two alike, all three collapse into the next tier on the planted cell
    async merge3() {
      let cell = free(); if (!cell) { const t = grid.flat().find(x => x && x.kind === 'plant'); if (t) { drop(t); await wait(200); cell = [t.c, t.r]; } else return; }
      const [c, r] = cell, tier = queue[0];
      const spots = nbs(c, r);
      // make sure two neighbours hold the same tier (recolour or plant them, this is a stand-in)
      const mates = [];
      for (const [x, y] of spots) { if (mates.length === 2) break; const t = grid[x][y]; if (!t) mates.push(put('plant', tier, x, y)); else if (t.kind === 'plant') { t.tier = tier; t.el.firstChild.textContent = label(t); mates.push(t); } }
      await wait(260);
      nextSeed(); const placed = put('plant', tier, c, r); await wait(320);
      mates.forEach(m => { m.el.style.left = c * P + '%'; m.el.style.top = r * P + '%'; m.el.classList.add('pull'); });
      await wait(300); mates.forEach(m => { grid[m.c][m.r] = null; m.el.remove(); });
      placed.tier = Math.min(tier + 1, TIERS.length - 1); placed.el.firstChild.textContent = label(placed); placed.el.classList.add('grow');
      const [bx, by] = centerIn(root, placed.el); burst(root, bx, by, ['#69db7c', '#ffd43b', '#f783ac']); await wait(380); placed.el.classList.remove('grow');
    },
    async snail() {
      let s = snails()[0]; if (!s) { const cell = free(); if (!cell) return; s = put('snail', 0, ...cell); await wait(300); }
      const opts = nbs(s.c, s.r).filter(([x, y]) => !grid[x][y]); if (!opts.length) return S.trap();
      const [x, y] = pick(opts); grid[s.c][s.r] = null; s.c = x; s.r = y; grid[x][y] = s;
      s.el.style.left = x * P + '%'; s.el.style.top = y * P + '%'; s.el.classList.add('crawl'); await wait(420); s.el.classList.remove('crawl');
    },
    // box the snail in: fill its free neighbours, it hardens into a stone
    async trap() {
      let s = snails()[0]; if (!s) { const cell = free(); if (!cell) return; s = put('snail', 0, ...cell); await wait(300); }
      for (const [x, y] of nbs(s.c, s.r)) if (!grid[x][y]) { put('plant', 0, x, y); await wait(140); }
      shake(s.el); await wait(250); s.kind = 'stone'; s.el.classList.remove('snail'); s.el.firstChild.textContent = STONE; s.el.classList.add('grow');
      const [bx, by] = centerIn(root, s.el); burst(root, bx, by, ['#adb5bd', '#868e96', '#fff']); await wait(380); s.el.classList.remove('grow');
    },
    // watering can: wildcard grows one plant a tier
    async tool() {
      const t = pick(grid.flat().filter(x => x && x.kind === 'plant')) || null; if (!t) return S.place();
      const can = h('div', 'toolfx', '🚿'); Object.assign(can.style, { left: t.c * P + '%', top: t.r * P + '%', width: P + '%', height: P + '%' }); board.append(can);
      await wait(380); can.remove(); t.tier = Math.min(t.tier + 1, TIERS.length - 1); t.el.firstChild.textContent = label(t); t.el.classList.add('grow'); await wait(320); t.el.classList.remove('grow');
    },
    async bedfull() {
      for (const [c, r] of empties()) { put('plant', rint(2), c, r); await wait(60); }
      shake(board); await banner(root, 'Bed full<small>no free plot: run over</small>', 1300);
      // fresh bed for the next round
      grid.flat().filter(Boolean).forEach(t => drop(t)); await wait(320);
      [[0, 0, 0], [3, 1, 1], [2, 3, 1]].forEach(([c, r, tier]) => put('plant', tier, c, r)); put('snail', 0, Math.min(2, N - 1), Math.min(1, N - 1));
    },
  };
  return S;
}

/* =====================================================================
   DATA-DRIVEN DEMOS: counters, needs/delta, fx primitives
   ===================================================================== */
const MERGE_SKIN = { src: { e: '📦', color: '#7a5cf0' }, chains: {
  a: { color: '#e86a8a', items: [{ e: '🍓', n: 'Berry' }, { e: '🧁', n: 'Cupcake' }, { e: '🍰', n: 'Cake slice' }, { e: '🎂', n: 'Cake' }, { e: '🍱', n: 'Feast' }] },
  b: { color: '#5b8fd6', items: [{ e: '🔩', n: 'Bolt' }, { e: '🪛', n: 'Screwdriver' }, { e: '🔨', n: 'Hammer' }, { e: '🧰', n: 'Toolbox' }, { e: '🛠️', n: 'Workshop' }] },
  fx: { color: '#d14fc0', items: [{ e: '🌟', n: 'Special' }] } } };

const FX = {
  grid: ['match3', 'match4', 'match5', 'matchL', 'star', 'swapback', 'rowclear', 'rocket', 'colclear', 'bomb', 'colorclear', 'smash', 'shuffle', 'blast', 'blast5', 'blast7', 'blast9', 'blast3', 'blastbig', 'tapsingle', 'chain', 'chain5', 'chain8', 'rise', 'crack', 'hatch', 'fledge', 'owl'],
  merge: ['spawn', 'spawn2', 'merge', 'bigmerge', 'fuse', 'move', 'snap', 'deliver', 'build', 'zap3', 'toggle'],
  tray: ['pick', 'triple', 'trayfull', 'magnet', 'undo', 'shuffle'],
  place: ['place', 'merge3', 'snail', 'trap', 'tool', 'bedfull'],
  generic: ['nope', 'win', 'gameover', 'none'],
};

// tour entries are [rowId, choiceKey, caption?, holdMs?]; unknown rows are skipped, unknown keys fall back to the first choice
const resolveTour = (tour, inputs) => (tour || []).map(([rowId, key, cap, hold]) => {
  const inp = inputs.find(i => i.row === rowId); if (!inp || !inp.choices.length) return null;
  let k = typeof key === 'number' ? key : inp.choices.findIndex(c => c.key === key); if (k < 0 || k >= inp.choices.length) k = 0;
  return [rowId, k, cap, hold];
}).filter(Boolean);

function fromData(sp) {
  let S, G, B, T, PL, hud, root;
  const rows = (sp.rows || []).map(r => ({ ...r, branches: (r.branches || []).map(b => ({ ...b })) })).filter(r => r.branches.length);
  // needs: number = at least N; strings ">=N", ">N", "<=N", "<N", "=N" or "N" (exactly N)
  const test = (x, v) => { if (typeof v === 'number') return x >= v; const m = String(v).trim().match(/^(>=|<=|>|<|=)?\s*(-?\d+(?:\.\d+)?)$/); if (!m) return true; const n = +m[2]; switch (m[1]) { case '>=': return x >= n; case '>': return x > n; case '<=': return x <= n; case '<': return x < n; default: return x === n; } };
  const meets = n => !n || Object.entries(n).every(([k, v]) => test(S[k] ?? 0, v));
  const apply = d => { if (!d) return; Object.entries(d).forEach(([k, v]) => { S[k] = typeof v === 'string' && v[0] === '=' ? +v.slice(1) : (S[k] ?? 0) + (+v || 0); if (S[k] < 0) S[k] = 0; }); sync(); };
  function sync() { (sp.counters || []).forEach(c => hud.p[c.k]?.set(S[c.k])); if (sp.meter && hud.m) hud.m.set(S[sp.meter.k] ?? 0); }
  const goalPill = d => { const k = d && Object.keys(d).find(k => typeof d[k] === 'number' && d[k] < 0 && k !== 'moves' && k !== 'energy'); return hud.p[k] || Object.values(hud.p)[0] || root; };
  async function ensurePair() { if (B.pairs(a => a.lvl < B.max).length) return; const ch = pick(['a', 'b']); for (let i = 0; i < 2; i++) { const e = B.empty(); if (e.length) { const [c, r] = pick(e); B.add(ch, 1, c, r).el.classList.add('bump'); } } await wait(250); }
  async function runFx(name, b) {
    if (G) switch (name) {
      case 'match3': return G.line(3);
      case 'match4': return G.line(4, null, '⇆');
      case 'match5': return G.line(5, null, '◎');
      case 'matchL': return G.lshape('✸');
      case 'star': return G.line(3, 'y');
      case 'swapback': return G.swapback();
      case 'rowclear': case 'rocket': return G.rowclear();
      case 'colclear': return G.colclear();
      case 'bomb': return G.bomb();
      case 'colorclear': return G.colorclear();
      case 'smash': return G.smash();
      case 'shuffle': return G.shuffle();
      case 'blast': return G.blast(2, 4);
      case 'blast5': return G.blast(5, 6, '➶');
      case 'blast7': return G.blast(7, 8, '✸');
      case 'blast9': return G.blast(9, 99, '◎');
      case 'tapsingle': return G.tapsingle();
      case 'chain': return G.chain(3 + rint(2));
      case 'chain5': return G.chain(5 + rint(2), '✸');
      case 'chain8': return G.chain(8, '◎');
      case 'blast3': return G.blast(3, 4);
      case 'blastbig': return G.blast(5, 9);
      case 'rise': return G.rise();
      case 'crack': return G.iconHits('🥚', 1);
      case 'hatch': { await G.iconHits('🐣', 1); const [x, y] = [G.board.offsetWidth / 2, G.board.offsetHeight / 2]; burst(G.board, x, y, ['#ffd43b', '#fff3bf', '#f08c00']); return; }
      case 'fledge': return G.fledge();
      case 'owl': return G.iconHits('🦉', 4);
    }
    if (B) switch (name) {
      case 'spawn': return B.spawn(1);
      case 'spawn2': return B.spawn(2);
      case 'merge': await ensurePair(); return B.merge(pick(B.pairs(a => a.lvl < B.max)));
      case 'bigmerge': { await ensurePair(); const it = await B.merge(pick(B.pairs(a => a.lvl < B.max))); const [x, y] = centerIn(root, it.el); burst(root, x, y); shake(root); return; }
      case 'fuse': { await ensurePair(); const it = await B.merge(pick(B.pairs(a => a.lvl < B.max))); it.chain = 'fx'; B.paint(it); const [x, y] = centerIn(root, it.el); burst(root, x, y); return; }
      case 'move': return B.move();
      case 'snap': { const a = B.items[0], c = B.items.find(x => x.chain !== a?.chain || x.lvl !== a?.lvl); return B.snap(a, c); }
      case 'deliver': { const it = [...B.items].sort((x, y) => y.lvl - x.lvl)[0]; if (it) await B.fly(it, goalPill(b.delta)); return; }
      case 'build': { const p = goalPill(b.delta); const [x, y] = centerIn(root, p); burst(root, x, y); return wait(400); }
      case 'zap3': B.zap(3); return wait(500);
      case 'toggle': return;
    }
    if (T) switch (name) {
      case 'pick': return T.pick();
      case 'triple': return T.triple();
      case 'trayfull': return T.trayfull();
      case 'magnet': return T.magnet();
      case 'undo': return T.undo();
      case 'shuffle': return T.shuffle();
    }
    if (PL) switch (name) {
      case 'place': return PL.place();
      case 'merge3': return PL.merge3();
      case 'snail': return PL.snail();
      case 'trap': return PL.trap();
      case 'tool': return PL.tool();
      case 'bedfull': return PL.bedfull();
    }
    switch (name) {
      case 'nope': shake((G || B || T || PL)?.board); return wait(400);
      case 'win': return banner(root, 'Level clear ★★★', 1300);
      case 'gameover': return banner(root, 'Game over<small>it touched the top</small>', 1300);
      default: return; // 'none' and any unknown fx: the X-ray still runs, the board just does nothing
    }
  }
  const inputs = rows.map(r => {
    const auto = r.branches.find(b => b.blocked && !b.button);
    const choices = r.branches.filter(b => !b.blocked || b.button).map(b => ({
      label: b.blocked ? b.action.replace(/:.*/, '') : b.action, key: b.key,
      go: () => {
        if (!b.blocked && !meets(b.needs)) { const bl = auto || r.branches.find(x => x.blocked); if (bl) return { key: bl.key, say: bl.say || 'Blocked.', fx: async () => { await runFx(bl.fx || 'nope', bl); } }; }
        return { key: b.key, say: b.say || '', fx: async () => { await runFx(b.fx, b); apply(b.delta); } };
      } }));
    return { row: r.id, name: r.input, choices };
  }).filter(i => i.choices.length);
  return {
    key: sp.key, rows, inputs, tour: resolveTour(sp.tour, inputs), intro: sp.intro, title: sp.title,
    mount(r) {
      root = r; G = B = T = PL = null; S = {}; (sp.counters || []).forEach(c => S[c.k] = c.v);
      if (sp.scene === 'merge') { B = MergeBoard(r, { cols: 6, rows: 5, drop: ['a', 'b'], skin: () => MERGE_SKIN }); [['a', 1, 1, 1], ['a', 1, 3, 2], ['b', 1, 2, 3], ['b', 1, 4, 0], ['a', 2, 5, 3], ['b', 2, 1, 4], ['b', 2, 4, 4], ['a', 3, 2, 0]].forEach(([c, l, x, y]) => B.add(c, l, x, y)); }
      else if (sp.scene === 'tray') T = TrayScene(r, { items: sp.items, slots: sp.traySlots });
      else if (sp.scene === 'place') PL = PlaceScene(r, { size: sp.placeSize || sp.board?.cols, tiers: sp.tiers });
      else G = GridScene(r, { mode: sp.scene, skin: sp.skin });
      const H = h('div', 'hud'); hud = { p: {} };
      const row = h('div', 'hud-row'); (sp.counters || []).filter(c => !sp.meter || c.k !== sp.meter.k).forEach(c => { hud.p[c.k] = pill(c.label, c.v); row.append(hud.p[c.k]); });
      H.append(row);
      if (sp.meter) { hud.m = meter(sp.meter.label, sp.meter.max); H.append(hud.m); hud.p[sp.meter.k] = hud.m; hud.m.set(S[sp.meter.k] ?? 0); }
      if (sp.skin) H.append(h('span', 'tiny', 'tiles: ' + Object.values(sp.skin).join(' ')));
      r.append(H); sync();
    },
  };
}

/* =====================================================================
   MATCH MASTERS (hand-tuned: real turn logic). Rows, tour and copy come from games.json.
   ===================================================================== */
function matchMasters(sp) {
  const FULL = 6, STAR = 'y';
  let S, G, hud, root;
  const rows = sp.rows.map(r => ({ ...r, branches: r.branches.map(b => ({ ...b })) }));
  async function maybeRival() {
    if (S.moves > 0) return;
    await wait(250); await banner(root, `Rival's turn<small>same board · 2 moves</small>`, 900);
    S.rival += 3 + rint(6); S.moves = 2; sync();
  }
  function sync() {
    hud.you.set(S.you); hud.rival.set(S.rival); hud.charge.set(S.charge); hud.own.set(S.owned);
    hud.turn.querySelectorAll('i').forEach((i, k) => i.classList.toggle('used', k >= S.moves));
    hud.note.textContent = (S.staked ? 'staked: 1 booster' : 'no stake') + ' · ' + (S.perkUsed ? 'hammer used' : 'hammer ready');
  }
  const inputs = [
    { row: 'stake', name: 'Play with booster', choices: [{ label: 'Play', key: 'ok', go: () => S.owned > 0
      ? { key: 'ok', say: 'You stake a booster as your <b>entry fee</b>. Win and it comes back with trophies; lose and it is gone.', fx: async () => { S.owned--; S.staked = true; sync(); } }
      : { key: 'no', say: 'No boosters left to stake. The lookup blocks the action.', fx: async () => {} } }] },
    { row: 'swipe', name: 'Swipe gem', choices: [
      { label: 'makes 3', key: 'm3', go: () => ({ key: 'm3', say: 'A 3-match <b>clears gems</b>, the board cascades, score +1 per gem, one move spent.', fx: async () => { const n = await G.line(3); S.you += n; S.moves--; sync(); await maybeRival(); } }) },
      { label: 'makes 4–5', key: 'm4', go: () => ({ key: 'm4', say: 'Same swipe, bigger match: the lookup routes it to <b>Special gem</b>, plus an <b>extra move</b>.', fx: async () => { const n = await G.line(4 + rint(2), null, '⇆'); S.you += n + 2; sync(); } }) },
      { label: 'star colour', key: 'star', go: () => ({ key: 'star', say: 'Matching <b>your star colour</b> (gold) also feeds the booster meter. The rival charges on red.', fx: async () => { const n = await G.line(3, STAR); S.you += n; S.charge += 3; S.moves--; sync(); await maybeRival(); } }) },
      { label: 'no match', key: 'none', go: () => ({ key: 'none', say: 'No match: the gems <b>swap back</b>. No move spent, nothing downstream fires.', fx: () => G.swapback() }) }] },
    { row: 'boost', name: 'Tap booster', choices: [{ label: 'Fire', key: 'fire', go: () => S.charge >= FULL
      ? { key: 'fire', say: 'The meter was full, so the booster <b>fires</b>: a whole row clears and it costs <b>no move</b>.', fx: async () => { await G.rowclear(); S.you += 6; S.charge = 0; sync(); } }
      : { key: 'no', say: `Not charged yet (${S.charge}/${FULL}). Match your star colour to fill it.`, fx: async () => shake(hud.charge) } }] },
    { row: 'perk', name: 'Tap perk', choices: [{ label: 'Hammer', key: 'use', go: () => !S.perkUsed
      ? { key: 'use', say: 'The hammer smashes one gem. <b>Once per match</b>, free action.', fx: async () => { await G.smash(); S.you += 1; S.perkUsed = true; sync(); } }
      : { key: 'no', say: 'Hammer already used this match. Same input, different context: blocked.', fx: async () => {} } }] },
  ].filter(i => rows.some(r => r.id === i.row));
  return {
    key: sp.key, rows, inputs, tour: resolveTour(sp.tour, inputs), intro: sp.intro, title: sp.title,
    mount(r) {
      root = r; S = { you: 0, rival: 0, moves: 2, charge: 2, owned: 3, perkUsed: false, staked: false };
      G = GridScene(r);
      const H = h('div', 'hud');
      hud = { you: pill('you', 0), rival: pill('rival', 0), own: pill('boosters', 3), charge: meter('Booster · gold = your star', FULL), turn: h('div', 'turnbar'), note: h('span', 'tiny') };
      hud.turn.append(h('i'), h('i'));
      const tr = h('div', 'hud-row'); tr.style.alignItems = 'center'; tr.append(h('span', 'tiny', 'your turn'), hud.turn);
      const r1 = h('div', 'hud-row'); r1.append(hud.you, hud.rival, hud.own);
      H.append(tr, r1, hud.charge, hud.note); r.append(H); sync();
    },
  };
}
/* =====================================================================
   TRAVEL TOWN (hand-tuned, restored from the artifact)
   ===================================================================== */
function travelTown(sp) {
  let S, B, hud;
  const SKIN = { src: { e: '🏪', color: '#e0864a' }, chains: {
    cafe: { color: '#c7834a', items: [{ e: '🫘', n: 'Beans' }, { e: '☕', n: 'Coffee' }, { e: '🥐', n: 'Croissant' }, { e: '🎂', n: 'Cake' }, { e: '🍱', n: 'Lunch box' }] },
    tool: { color: '#5b8fd6', items: [{ e: '🔩', n: 'Bolt' }, { e: '🪛', n: 'Screwdriver' }, { e: '🔨', n: 'Hammer' }, { e: '🧰', n: 'Toolbox' }, { e: '🛠️', n: 'Workshop' }] } } };
  const rows = [
    { id: 'gen', input: 'Tap generator', ctx: 'energy? free cell?', branches: [
      { key: 'spawn', action: 'Spawn', mech: 'Generate item', recv: 'Board · Energy', sys: ['Energy −1 per tap', 'Generator: low drops'] },
      { key: 'no', blocked: true, action: 'Blocked: no energy / full' }] },
    { id: 'drag', input: 'Drag item', ctx: "what's under it?", branches: [
      { key: 'twin', action: 'Onto twin', mech: 'Merge 2 → next level', recv: 'Item chain', sys: ['Chains level by level', 'Nested: item → generator'] },
      { key: 'empty', action: 'Onto empty cell', mech: 'Move', recv: 'Board', sys: ['Full board = stuck', 'Inventory: extra storage'] },
      { key: 'none', blocked: true, action: 'Not a twin: no merge' }] },
    { id: 'order', input: 'Tap order', ctx: 'items on board?', branches: [
      { key: 'ok', action: 'Deliver', mech: 'Complete order', recv: 'Order · Wallet', sys: ['4 live: 1 easy · 1 hard', 'Reward: coins / toolbox'] },
      { key: 'no', blocked: true, action: 'Missing: keep merging' }] },
    { id: 'build', input: 'Tap Build', ctx: 'coins + tools?', branches: [
      { key: 'ok', action: 'Upgrade', mech: 'Build town', recv: 'Town map', sys: ['Progress: new areas', 'Unlocks: new chains'] },
      { key: 'no', blocked: true, action: 'Blocked: not enough coins' }] },
    { id: 'x2', input: 'Tap ×2 boost', ctx: null, branches: [
      { key: 'ok', action: 'Toggle', mech: 'Boost ×2', recv: 'Generator', sys: ['Cost: 2 energy per tap', 'Drop starts at level 2'] }] },
  ];
  const ORD = [{ who: '👩‍🍳', chain: 'cafe', lvl: 2, pay: 5 }, { who: '👷', chain: 'tool', lvl: 2, pay: 5 }, { who: '🧑‍🌾', chain: 'cafe', lvl: 3, pay: 10 }, { who: '🧔', chain: 'tool', lvl: 4, pay: 20 }];
  const BUILD = 10, TOWN = ['🏠', '🏡', '⛲', '🏨', '🎡'];
  function sync() {
    hud.en.set(S.energy); hud.coins.set(S.coins); hud.boost.textContent = 'town · build costs ' + BUILD + (S.x2 ? ' · ×2 ON' : '');
    hud.orders.forEach((o, i) => o.classList.toggle('done', S.done[i]));
    hud.town.innerHTML = ''; TOWN.forEach((t, i) => hud.town.append(i < S.built ? h('span', null, t) : h('i')));
  }
  const findOrder = () => { for (let i = 0; i < ORD.length; i++) { if (S.done[i]) continue; const it = B.items.find(x => x.chain === ORD[i].chain && x.lvl === ORD[i].lvl); if (it) return [i, it]; } return null; };
  const inputs = [
    { row: 'gen', name: 'Tap generator', choices: [{ label: 'Tap', key: 'spawn', go: () => {
      const cost = S.x2 ? 2 : 1;
      return S.energy >= cost && B.empty().length
        ? { key: 'spawn', say: `The generator checks <b>energy and a free cell</b>, then drops a ${S.x2 ? 'level-2' : 'level-1'} item. Energy −${cost}.`, fx: async () => { S.energy -= cost; sync(); await B.spawn(S.x2 ? 2 : 1); } }
        : { key: 'no', say: S.energy < cost ? 'Out of energy: wait, watch an ad or pay.' : 'Board is full. Merge or deliver to make room.', fx: async () => shake(hud.en) };
    } }] },
    { row: 'drag', name: 'Drag item', choices: [
      { label: 'onto twin', key: 'twin', go: () => { const p = B.pairs(a => a.lvl < 5); return p.length
        ? { key: 'twin', say: 'Two identical items <b>merge</b> into the next level of their chain. The whole core verb.', fx: () => B.merge(pick(p)) }
        : { key: 'none', say: 'No twins on the board yet. Tap the generator first.', fx: async () => {} }; } },
      { label: 'onto empty', key: 'empty', go: () => ({ key: 'empty', say: 'Dropping on an empty cell just <b>moves</b> the item. Space is the real constraint.', fx: () => B.move() }) },
      { label: 'onto other', key: 'none', go: () => { const a = B.items[0], b = B.items.find(x => x.chain !== a.chain || x.lvl !== a.lvl); return { key: 'none', say: 'Different items: <b>no merge</b>, it snaps back.', fx: () => B.snap(a, b) }; } }] },
    { row: 'order', name: 'Tap order', choices: [{ label: 'Deliver', key: 'ok', go: () => { const f = findOrder(); return f
      ? { key: 'ok', say: `The order lookup finds the item on the board. Delivered for <b>+${ORD[f[0]].pay} coins</b>.`, fx: async () => { const [i, it] = f; await B.fly(it, hud.orders[i]); S.done[i] = true; S.coins += ORD[i].pay; hud.orders[i].classList.add('hit'); sync(); } }
      : { key: 'no', say: 'No order item on the board. Orders tell you <b>what to merge next</b>.', fx: async () => {} }; } }] },
    { row: 'build', name: 'Tap Build', choices: [{ label: 'Build', key: 'ok', go: () => S.coins >= BUILD
      ? { key: 'ok', say: 'Coins become <b>town progress</b>: new areas, harder orders, new chains.', fx: async () => { S.coins -= BUILD; S.built++; sync(); } }
      : { key: 'no', say: `Need ${BUILD} coins, you have ${S.coins}. Deliver orders first.`, fx: async () => shake(hud.coins) } }] },
    { row: 'x2', name: 'Tap ×2 boost', choices: [{ label: 'Toggle', key: 'ok', go: () => ({ key: 'ok', say: 'No lookup, a straight toggle. Taps cost <b>2 energy</b> but drop level-2 items.', fx: async () => { S.x2 = !S.x2; sync(); } }) }] },
  ];
  const tour = [['gen', 0, 'Tap generator → spends energy, drops an item'], ['drag', 0, 'Drag onto a twin → merge to the next level'], ['drag', 0, 'Merge again, climbing the chain'], ['drag', 2, 'Not a twin → snaps back'], ['order', 0, 'Orders read the board → deliver for coins', 300], ['build', 0, 'Not enough coins yet → blocked'], ['order', 0, 'Another order'], ['build', 0, 'Coins → build the town', 400], ['x2', 0, '×2 boost: costlier taps, better drops']];
  return {
    key: sp.key, rows, inputs, tour: resolveTour(tour, inputs), title: 'Tap, merge, deliver, build',
    intro: 'Merge-2: tap a generator, merge twins up a chain, deliver orders, build the town.',
    mount(r) {
      S = { energy: 12, coins: 0, x2: false, done: ORD.map(() => false), built: 0 };
      B = MergeBoard(r, { cols: 6, rows: 5, drop: ['cafe', 'tool'], skin: () => SKIN });
      [['cafe', 1, 1, 1], ['cafe', 1, 3, 2], ['tool', 1, 2, 3], ['tool', 1, 4, 0], ['cafe', 2, 5, 3], ['tool', 3, 1, 4], ['tool', 3, 4, 4]].forEach(([c, l, x, y]) => B.add(c, l, x, y));
      const H = h('div', 'hud');
      hud = { en: pill('energy', 12), coins: pill('coins', 0), boost: h('span', 'tiny'), town: h('div', 'town') };
      const r1 = h('div', 'hud-row'); r1.append(hud.en, hud.coins);
      const ol = h('div', 'orders'); hud.orders = ORD.map(o => { const d = h('div', 'order'); d.append(h('span', null, o.who), h('span', null, SKIN.chains[o.chain].items[o.lvl - 1].e), h('small', null, '+' + o.pay)); ol.append(d); return d; });
      H.append(r1, h('span', 'tiny', 'orders'), ol, hud.boost, hud.town); r.append(H); sync();
    },
  };
}

/* =====================================================================
   ELEMENTALS: our 2-week solo merge game (hand-tuned, restored from the artifact)
   ===================================================================== */
function elementals(sp) {
  let S, B, hud, root, skinKey = 'A';
  const SKINS = {
    A: { name: 'Elementals', src: { e: '💎', color: '#7a5cf0' }, boost: { n: 'Storm' }, fuse: 'Steam', orderer: '⛩️', chains: {
      a: { color: '#ef6b3a', items: [{ e: '✨', n: 'Spark' }, { e: '🔥', n: 'Flame' }, { e: '☄️', n: 'Blaze' }, { e: '🌋', n: 'Inferno' }] },
      b: { color: '#3b8fe8', items: [{ e: '💧', n: 'Drop' }, { e: '💦', n: 'Stream' }, { e: '🌊', n: 'Wave' }, { e: '🌀', n: 'Whirlpool' }] },
      c: { color: '#a27a4c', items: [{ e: '🪨', n: 'Pebble' }, { e: '🧱', n: 'Rock' }, { e: '⛰️', n: 'Boulder' }, { e: '🏔️', n: 'Mountain' }] },
      fx: { color: '#d14fc0', items: [{ e: '♨️', n: 'Steam' }] } } },
    B: { name: 'Botanics', src: { e: '👝', color: '#4caf6a' }, boost: { n: 'Rain' }, fuse: 'Blossom tree', orderer: '🐝', chains: {
      a: { color: '#e86aa0', items: [{ e: '🌰', n: 'Seed' }, { e: '🌱', n: 'Sprout' }, { e: '🌷', n: 'Bud' }, { e: '🌸', n: 'Bloom' }] },
      b: { color: '#47a85a', items: [{ e: '☘️', n: 'Sprig' }, { e: '🌿', n: 'Fern' }, { e: '🪴', n: 'Bush' }, { e: '🌳', n: 'Tree' }] },
      c: { color: '#c77c3c', items: [{ e: '🟤', n: 'Spore' }, { e: '🍄', n: 'Button' }, { e: '⛱️', n: 'Cap' }, { e: '💫', n: 'Fairy ring' }] },
      fx: { color: '#d14fc0', items: [{ e: '🎋', n: 'Blossom tree' }] } } },
  };
  const FULL = 6, MOVES = 20;
  const rows = [
    { id: 'src', input: 'Tap source', ctx: 'moves? free cell?', branches: [
      { key: 'spawn', from: 'from Travel Town', action: 'Spawn', mech: 'Generate item', recv: 'Board · Moves', sys: ['Moves −1 per tap', 'Drop: 3 chains, level 1'] },
      { key: 'no', blocked: true, action: 'Blocked: board full' }] },
    { id: 'drag', input: 'Drag item', ctx: "what's under it?", branches: [
      { key: 'twin', from: 'from Travel Town', action: 'Onto twin', mech: 'Merge 2 → next level', recv: 'Item · Booster meter', sys: ['Chain: 4 levels', 'Charge +1 per merge'] },
      { key: 'big', from: 'from Match Masters', action: 'Twin makes top level', mech: 'Big merge', recv: 'Moves', sys: ['Bonus +1 move', 'Juice: burst + shake'] },
      { key: 'fuse', from: 'stretch', action: 'Top + other top', mech: 'Fusion', recv: 'New item', sys: ['2 tops → 1 fusion', 'Big order needs a fusion'] },
      { key: 'none', blocked: true, action: 'No twin: snaps back' }] },
    { id: 'boost', input: 'Tap booster', ctx: 'meter full?', branches: [
      { key: 'ok', from: 'from Match Masters', action: 'Unleash', mech: 'Theme power', recv: 'Board', sys: ['Free action, no move', 'Effect: level up 3 items'] },
      { key: 'no', blocked: true, action: 'Blocked: not charged' }] },
    { id: 'order', input: 'Tap order', ctx: 'item on board?', branches: [
      { key: 'ok', from: 'from Travel Town', action: 'Deliver', mech: 'Complete order', recv: 'Order · Level goal', sys: ['Orders: 3 per level', 'Win: all done → stars'] },
      { key: 'no', blocked: true, action: 'Missing: keep merging' }] },
  ];
  const ORD = [{ chain: 'a', lvl: 2 }, { chain: 'c', lvl: 2 }, { chain: 'fx', lvl: 1 }];
  const sk = () => SKINS[skinKey];
  function sync() {
    hud.moves.set(S.moves); hud.meter.set(S.charge); hud.meter.label.textContent = sk().boost.n + ' · +1 per merge';
    hud.orders.forEach((o, i) => { const it = sk().chains[ORD[i].chain].items[ORD[i].lvl - 1]; o.children[0].textContent = sk().orderer; o.children[1].textContent = it.e; o.title = it.n; o.classList.toggle('done', S.done[i]); });
  }
  const findOrder = () => { for (let i = 0; i < ORD.length; i++) { if (S.done[i]) continue; const it = B.items.find(x => x.chain === ORD[i].chain && x.lvl === ORD[i].lvl); if (it) return [i, it]; } return null; };
  const juice = it => { const [x, y] = centerIn(root, it.el); burst(root, x, y); shake(root); };
  const big = top => ({ key: 'big', say: 'Level-3 twins make a <b>top-level</b> item: big merge, <b>+1 bonus move</b> and a juicy burst.', fx: async () => { const it = await B.merge(pick(top)); juice(it); S.moves++; S.charge++; sync(); } });
  const inputs = [
    { row: 'src', name: 'Tap source', choices: [{ label: 'Tap', key: 'spawn', go: () => S.moves > 0 && B.empty().length
      ? { key: 'spawn', say: 'Energy becomes a <b>move budget</b>: each tap costs 1 of 20 moves and drops a level-1 item.', fx: async () => { S.moves--; sync(); await B.spawn(1); } }
      : { key: 'no', say: 'Board full or out of moves.', fx: async () => {} } }] },
    { row: 'drag', name: 'Drag item', choices: [
      { label: 'onto twin', key: 'twin', go: () => { const p = B.pairs(a => a.chain !== 'fx' && a.lvl < 3), top = B.pairs(a => a.chain !== 'fx' && a.lvl === 3);
        if (p.length) return { key: 'twin', say: 'Merge twins up a 4-level chain. Every merge adds <b>+1 charge</b> to the booster.', fx: async () => { await B.merge(pick(p)); S.charge++; sync(); } };
        if (top.length) return big(top);
        return { key: 'none', say: 'No twins on the board. Tap the source.', fx: async () => {} }; } },
      { label: 'makes top', key: 'big', go: () => { const top = B.pairs(a => a.chain !== 'fx' && a.lvl === 3); return top.length ? big(top) : { key: 'none', say: 'No level-3 twins right now, so it snaps back.', fx: async () => {} }; } },
      { label: 'top + top', key: 'fuse', go: () => { const tops = B.items.filter(x => x.lvl === 4 && x.chain !== 'fx'); const a = tops[0], b = tops.find(x => x.chain !== a?.chain); return a && b
        ? { key: 'fuse', say: `Stretch: two different top items <b>fuse</b> into ${sk().fuse}. The big order needs it.`, fx: async () => { a.el.classList.add('lifted'); a.el.style.left = b.el.style.left; a.el.style.top = b.el.style.top; await wait(320); B.remove(a); b.chain = 'fx'; b.lvl = 1; B.paint(b); b.el.classList.add('bump'); juice(b); } }
        : { key: 'none', say: 'Fusion needs two different top-level items.', fx: async () => {} }; } },
      { label: 'onto other', key: 'none', go: () => { const a = B.items[0], b = B.items.find(x => x.chain !== a.chain || x.lvl !== a.lvl); return { key: 'none', say: 'Not a twin: it <b>snaps back</b>. No move spent.', fx: () => B.snap(a, b) }; } }] },
    { row: 'boost', name: 'Tap booster', choices: [{ label: 'Unleash', key: 'ok', go: () => S.charge >= FULL
      ? { key: 'ok', say: `The meter is full: <b>${sk().boost.n}</b> levels up 3 items. Free action.`, fx: async () => { B.zap(3); S.charge = 0; sync(); await wait(500); } }
      : { key: 'no', say: `Not charged (${S.charge}/${FULL}). Every merge adds one.`, fx: async () => shake(hud.meter) } }] },
    { row: 'order', name: 'Tap order', choices: [{ label: 'Deliver', key: 'ok', go: () => { const f = findOrder(); return f
      ? { key: 'ok', say: 'The altar takes the item. <b>3 orders per level</b>: finish before moves run out.', fx: async () => { const [i, it] = f; await B.fly(it, hud.orders[i]); S.done[i] = true; hud.orders[i].classList.add('hit'); sync(); if (S.done.every(Boolean)) { const st = S.moves >= 14 ? 3 : S.moves >= 8 ? 2 : 1; await banner(root, `Level clear ${'★'.repeat(st)}${'☆'.repeat(3 - st)}<small>${S.moves} moves left → stars</small>`, 1600); } } }
      : { key: 'no', say: 'No order item on the board yet. Keep merging.', fx: async () => {} }; } }] },
  ];
  const tour = [['src', 0, 'Tap source → costs 1 move, drops an item'], ['drag', 0, 'Merge twins → next level, booster +1'], ['boost', 0, 'Meter not full yet → blocked', 300], ['drag', 1, 'Level-3 twins → top level: bonus move + juice', 500], ['drag', 1, 'Another big merge'], ['boost', 0, 'Meter full → Storm levels up 3 items', 400], ['drag', 2, 'Stretch: two tops fuse', 400], ['order', 0, 'Deliver to the altar'], ['drag', 3, 'Not a twin → snaps back']];
  return {
    key: sp.key, rows, inputs, tour: resolveTour(tour, inputs), title: 'Our 2-week game, X-rayed',
    intro: 'Solo merge puzzle with a move budget, a charge-up booster and orders as level goals. Flip the skin: same rules, Botanics.',
    mount(r) {
      root = r; S = { moves: MOVES, charge: 4, done: ORD.map(() => false) };
      B = MergeBoard(r, { cols: 6, rows: 5, max: 4, drop: ['a', 'b', 'c'], skin: sk });
      [['a', 3, 1, 1], ['a', 3, 2, 3], ['b', 3, 4, 1], ['b', 3, 5, 3], ['c', 1, 1, 3], ['c', 1, 3, 4], ['a', 1, 3, 0], ['b', 2, 2, 0], ['b', 2, 4, 4]].forEach(([c, l, x, y]) => B.add(c, l, x, y));
      const H = h('div', 'hud');
      const skin = h('div', 'skin'); ['A', 'B'].forEach(k => { const b = h('button', k === skinKey ? 'on' : '', SKINS[k].name); b.type = 'button'; b.setAttribute('aria-pressed', String(k === skinKey)); b.onclick = () => { skinKey = k; skin.querySelectorAll('button').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', String(x === b)); }); B.skin(); sync(); }; skin.append(b); });
      hud = { moves: pill('moves left', MOVES), meter: meter('', FULL) };
      const ol = h('div', 'orders'); hud.orders = ORD.map(() => { const d = h('div', 'order'); d.append(h('span'), h('span')); ol.append(d); return d; });
      H.append(skin, hud.moves, hud.meter, h('span', 'tiny', 'orders · 3 per level'), ol); r.append(H); sync();
    },
  };
}

/* =====================================================================
   PLAYABLE GRID: real swap match-3 / tap-blast with specials, eggs, chicks (restored)
   ===================================================================== */
function PlayGrid(root, cfg) {
  const N = cfg.N || 7, COL = ['r', 'b', 'g', 'y', 'p'], P = 100 / N, up = cfg.gravity === 'up', blast = cfg.mode === 'blast';
  const board = h('div', 'board play skinned' + (blast ? ' cube' : '') + (cfg.rising ? ' rising' : '')); board.style.aspectRatio = '1'; root.append(board);
  let grid = [], sel = null, drag = null, suppress = false;
  const byEl = new WeakMap();
  const G = { board, busy: false };
  const at = (c, r) => (c >= 0 && c < N && r >= 0 && r < N) ? grid[c][r] : null;
  const nb = t => [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dc, dr]) => at(t.col + dc, t.row + dr)).filter(Boolean);
  const matchable = t => t && (t.t === 'n' || (t.t === 'sp' && t.sp !== 'rainbow'));
  const swappable = t => t && (t.t === 'n' || t.t === 'sp');
  const SPM = { row: blast ? '➶' : '⇆', bomb: '✸' };
  const newEv = () => ({ kind: null, cleared: {}, cracked: 0, hatched: 0, freed: 0, specials: 0, cascades: 0, size: 0 });
  function paint(t) {
    const e = t.el; e.className = 'gem' + (t.t === 'egg' ? ' blk' + (t.hp < 2 ? ' cracked' : '') : t.t === 'chick' ? ' chick' : ' g-' + (t.c || 'p')) + (t === sel ? ' sel' : '');
    let s = e.querySelector('.e'); if (!s) { s = h('span', 'e'); e.append(s); }
    s.textContent = t.t === 'egg' ? '🥚' : t.t === 'chick' ? '🐣' : t.sp === 'rainbow' ? '🌈' : cfg.skin[t.c];
    if (t.t === 'sp' && t.sp !== 'rainbow') e.dataset.sp = SPM[t.sp]; else if (t.t === 'egg' && t.hp < 2) e.dataset.sp = '✕'; else delete e.dataset.sp;
  }
  const pos = (t, r = t.row) => { t.el.style.left = t.col * P + '%'; t.el.style.top = r * P + '%'; };
  function make(t, fromRow) { const e = h('div'); e.style.width = e.style.height = P + '%'; t.el = e; byEl.set(e, t); paint(t); pos(t, fromRow ?? t.row); board.append(e); return t; }
  const tile = (c, r, color) => ({ t: 'n', c: color, col: c, row: r });
  function swapArr(a, b) { grid[a.col][a.row] = b; grid[b.col][b.row] = a; [a.col, b.col] = [b.col, a.col]; [a.row, b.row] = [b.row, a.row]; }
  function runs() {
    const out = [];
    for (let pass = 0; pass < 2; pass++) for (let a = 0; a < N; a++) {
      let i = 0;
      while (i < N) {
        const t = pass ? at(a, i) : at(i, a); if (!matchable(t)) { i++; continue; }
        let j = i + 1; while (j < N) { const u = pass ? at(a, j) : at(j, a); if (!matchable(u) || u.c !== t.c) break; j++; }
        if (j - i >= 3) { const cells = []; for (let k = i; k < j; k++) cells.push(pass ? at(a, k) : at(k, a)); out.push({ cells, dir: pass ? 'v' : 'h' }); }
        i = j;
      }
    }
    return out;
  }
  G.options = () => {
    const out = [];
    for (let c = 0; c < N; c++) for (let r = 0; r < N; r++) for (const [dc, dr] of [[1, 0], [0, 1]]) {
      const a = at(c, r), b = at(c + dc, r + dr); if (!swappable(a) || !swappable(b)) continue;
      if (a.t === 'sp' || b.t === 'sp') { out.push({ a, b, s: 6 }); continue; }
      swapArr(a, b); const s = runs().reduce((m, x) => Math.max(m, x.cells.length), 0); swapArr(a, b); out.push({ a, b, s });
    }
    return out;
  };
  const hasMove = () => G.options().some(o => o.s > 0);
  function flood(t) { const out = [t], seen = new Set(out); for (let i = 0; i < out.length; i++) nb(out[i]).forEach(n => { if (!seen.has(n) && n.t === 'n' && n.c === t.c) { seen.add(n); out.push(n); } }); return out; }
  G.groups = () => { const seen = new Set(), out = []; grid.flat().forEach(t => { if (t && t.t === 'n' && !seen.has(t)) { const g = flood(t); g.forEach(x => seen.add(x)); out.push(g); } }); return out; };
  const commonColor = () => { const n = {}; grid.flat().forEach(t => { if (t?.t === 'n') n[t.c] = (n[t.c] || 0) + 1; }); return Object.entries(n).sort((a, b) => b[1] - a[1])[0]?.[0] || 'r'; };
  G.init = blockers => {
    board.querySelectorAll('.gem').forEach(e => e.remove());
    for (let tries = 0; tries < 30; tries++) {
      grid = [...Array(N)].map(() => Array(N).fill(null));
      (blockers || []).forEach(b => { grid[b.col][b.row] = { ...b }; });
      for (let c = 0; c < N; c++) for (let r = cfg.rising ? N - cfg.rising : 0; r < N; r++) if (!grid[c][r]) {
        let col, k = 0; do { col = pick(COL); k++; } while (k < 20 && !blast && ((at(c - 1, r)?.c === col && at(c - 2, r)?.c === col) || (at(c, r - 1)?.c === col && at(c, r - 2)?.c === col)));
        grid[c][r] = tile(c, r, col);
      }
      if (blast || hasMove()) break;
    }
    grid.flat().filter(Boolean).forEach(t => make(t));
  };
  // what a special clears
  function area(t) {
    const out = [];
    if (t.sp === 'row') { const b = h('div', 'beam'); Object.assign(b.style, { left: 0, right: 0, top: t.row * P + '%', height: P + '%' }); board.append(b); setTimeout(() => b.remove(), 600); for (let c = 0; c < N; c++) out.push(at(c, t.row)); }
    else if (t.sp === 'bomb') { const b = h('div', 'ring'); Object.assign(b.style, { left: (t.col - 1) * P + '%', top: (t.row - 1) * P + '%', width: 3 * P + '%', height: 3 * P + '%' }); board.append(b); setTimeout(() => b.remove(), 600); for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) out.push(at(t.col + i, t.row + j)); }
    else if (t.sp === 'rainbow') { const c = t.rc || commonColor(); grid.flat().forEach(x => { if (x && x.t === 'n' && x.c === c) { x.el.classList.add('sel'); out.push(x); } }); }
    return out.filter(Boolean);
  }
  async function clearStep(set, spm, ev) {
    const all = new Set(set), q = [...set];
    while (q.length) { const t = q.pop(); if (t.t === 'sp' && !t.fired && !(spm && spm.has(t))) { t.fired = true; ev.specials++; for (const x of area(t)) if (!all.has(x)) { all.add(x); q.push(x); } } }
    const hits = new Set();
    all.forEach(t => { if (t.t === 'egg') { hits.add(t); return; } if (t.t === 'chick') return; nb(t).forEach(n => { if (n.t === 'egg') hits.add(n); }); });
    const gone = [...all].filter(t => (t.t === 'n' || t.t === 'sp') && !(spm && spm.has(t)));
    gone.forEach(t => { if (t.c) ev.cleared[t.c] = (ev.cleared[t.c] || 0) + 1; t.el.classList.add('pop'); });
    if (spm) spm.forEach((sp, t) => { t.t = 'sp'; t.sp = sp; if (sp === 'rainbow') t.c = null; paint(t); });
    await wait(240);
    gone.forEach(t => { t.el.remove(); grid[t.col][t.row] = null; });
    const next = new Set(), hatched = [];
    hits.forEach(e => { if (grid[e.col][e.row] !== e) return; e.hp--; if (e.hp <= 0) { ev.hatched++; hatched.push(e); } else { ev.cracked++; paint(e); shake(e.el); } });
    if (hatched.length) {
      hatched.forEach(e => { e.el.querySelector('.e').textContent = '🐣'; e.el.classList.add('chick'); const [x, y] = centerIn(root, e.el); burst(root, x, y, ['#ffd43b', '#fff3bf', '#f08c00']); });
      await wait(380);
      hatched.forEach(e => { for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const x = at(e.col + i, e.row + j); if (x && x !== e && (x.t === 'n' || x.t === 'sp')) next.add(x); } e.el.classList.add('pop'); grid[e.col][e.row] = null; setTimeout(() => e.el.remove(), 250); });
    }
    return next;
  }
  async function gravity() {
    let moved = false;
    if (cfg.rising) { // no refill: the stack only grows from the bottom
      for (let c = 0; c < N; c++) { const keep = grid[c].filter(Boolean), miss = N - keep.length; keep.forEach((t, i) => { if (t.row !== miss + i) moved = true; t.row = miss + i; }); grid[c] = [...Array(miss).fill(null), ...keep]; }
      if (moved) { await frame(); grid.forEach(col => col.forEach(t => t && pos(t))); await wait(300); }
      return;
    }
    for (let c = 0; c < N; c++) {
      const keep = grid[c].filter(Boolean), miss = N - keep.length; if (!miss) continue; moved = true;
      const add = []; for (let i = 0; i < miss; i++) { const r = up ? keep.length + i : i; add.push(make(tile(c, r, pick(COL)), up ? N + i : i - miss)); }
      grid[c] = up ? [...keep, ...add] : [...add, ...keep];
      grid[c].forEach((t, r) => { t.row = r; });
    }
    if (!moved) return; await frame(); grid.forEach(col => col.forEach(t => pos(t))); await wait(330);
  }
  async function settle(ev) {
    for (let guard = 0; guard < 8; guard++) {
      await gravity(); if (!up) return;
      const free = []; for (let c = 0; c < N; c++) { const t = grid[c][0]; if (t && t.t === 'chick') free.push(t); }
      if (!free.length) return;
      free.forEach(t => { const [x, y] = centerIn(root, t.el); burst(root, x, y, ['#ffd43b', '#74c0fc', '#fff']); t.el.classList.add('free'); grid[t.col][0] = null; ev.freed++; });
      await wait(500); free.forEach(t => t.el.remove());
    }
  }
  async function clearLoop(set, spm, ev) {
    let pending = set, first = true;
    for (let guard = 0; pending && pending.size && guard < 25; guard++) {
      const next = await clearStep(pending, first ? spm : null, ev); first = false;
      if (next.size) { pending = next; continue; }
      await settle(ev);
      if (blast) break;
      const rs = runs(); if (rs.length) { ev.cascades++; pending = new Set(rs.flatMap(r => r.cells)); } else pending = null;
    }
  }
  G.shuffle = async () => {
    for (let k = 0; k < 20; k++) {
      grid.flat().forEach(t => { if (t && t.t === 'n') t.c = pick(COL); });
      if (blast ? G.groups().some(g => g.length >= 2) : (hasMove() && !runs().length)) break;
    }
    grid.flat().filter(Boolean).forEach(t => { t.el.classList.add('flip'); paint(t); t.el.classList.add('flip'); }); await wait(200);
    grid.flat().filter(Boolean).forEach(t => t.el.classList.remove('flip')); await wait(200);
  };
  async function tidy() { if (cfg.rising) return; if (blast ? !G.groups().some(g => g.length >= 2) : !hasMove()) await G.shuffle(); }
  G.trySwap = async (a, b) => {
    if (G.busy) return null; G.busy = true; sel = null; paint(a); paint(b);
    const ev = newEv(), doSwap = async () => { swapArr(a, b); pos(a); pos(b); await wait(200); };
    try {
      await doSwap();
      if (a.t === 'sp' || b.t === 'sp') {
        ev.kind = 'special'; cfg.onStart?.(ev);
        const sps = [a, b].filter(x => x.t === 'sp'); sps.forEach(s => { if (s.sp === 'rainbow') s.rc = (s === a ? b : a).c || commonColor(); });
        await clearLoop(new Set(sps), null, ev);
      } else {
        const rs = runs();
        if (!rs.length) { ev.kind = 'none'; cfg.onStart?.(ev); a.el.classList.add('sel'); b.el.classList.add('sel'); await wait(120); await doSwap(); paint(a); paint(b); return ev; }
        const mine = rs.filter(r => r.cells.includes(a) || r.cells.includes(b)), use = mine.length ? mine : rs;
        const max = Math.max(...use.map(r => r.cells.length));
        const inH = new Set(use.filter(r => r.dir === 'h').flatMap(r => r.cells)), cross = use.filter(r => r.dir === 'v').flatMap(r => r.cells).find(t => inH.has(t));
        ev.kind = max >= 5 ? 'm5' : cross ? 'mL' : max === 4 ? 'm4' : 'm3'; ev.size = max;
        cfg.onStart?.(ev);
        const spm = new Map();
        if (ev.kind !== 'm3') { const host = cross || [a, b].find(t => use.some(r => r.cells.includes(t) && r.cells.length === max)) || use[0].cells[1]; spm.set(host, ev.kind === 'm5' ? 'rainbow' : ev.kind === 'mL' ? 'bomb' : 'row'); }
        await clearLoop(new Set(rs.flatMap(r => r.cells)), spm, ev);
      }
      await tidy(); return ev;
    } finally { G.busy = false; }
  };
  G.tap = async t => {
    if (G.busy) return null; const ev = newEv();
    if (t.t === 'sp') { G.busy = true; try { ev.kind = 'special'; cfg.onStart?.(ev); if (t.sp === 'rainbow') t.rc = commonColor(); await clearLoop(new Set([t]), null, ev); await tidy(); } finally { G.busy = false; } return ev; }
    if (t.t !== 'n') { shake(t.el); return null; }
    const grp = flood(t);
    if (grp.length < (cfg.minGroup || 2)) { ev.kind = 'single'; cfg.onStart?.(ev); shake(t.el); return ev; }
    G.busy = true;
    try {
      const n = grp.length; ev.size = n; ev.kind = n >= 9 ? 'g9' : n >= 7 ? 'g7' : n >= 5 ? 'g5' : 'g2'; cfg.onStart?.(ev);
      grp.forEach(x => x.el.classList.add('sel')); await wait(220);
      const spm = new Map(); if (n >= 5) spm.set(t, n >= 9 ? 'rainbow' : n >= 7 ? 'bomb' : 'row');
      await clearLoop(new Set(grp), spm, ev); await tidy();
    } finally { G.busy = false; }
    return ev;
  };
  // board-wide helpers for boosters
  G.run = async fn => { if (G.busy) return null; G.busy = true; const ev = newEv(); try { await fn(ev); await tidy(); } finally { G.busy = false; } return ev; };
  G.clear = (set, ev) => clearLoop(set, null, ev);
  G.area3 = (c, r) => { const s = new Set(); const b = h('div', 'ring'); Object.assign(b.style, { left: (c - 1) * P + '%', top: (r - 1) * P + '%', width: 3 * P + '%', height: 3 * P + '%' }); board.append(b); setTimeout(() => b.remove(), 600); for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const x = at(c + i, r + j); if (x && x.t !== 'chick') s.add(x); } return s; };
  G.colorSet = c => new Set(grid.flat().filter(t => t && t.t === 'n' && t.c === c).map(t => (t.el.classList.add('sel'), t)));
  G.eggSet = () => new Set(grid.flat().filter(t => t && t.t === 'egg'));
  G.chicks = () => grid.flat().filter(t => t && t.t === 'chick');
  // rising stack (Cash Cow): push every column up a row, new birds enter at the bottom
  G.rise = async () => {
    G.busy = true;
    try {
      for (let c = 0; c < N; c++) { grid[c] = [...grid[c].slice(1), make(tile(c, N - 1, pick(COL)), N)]; grid[c].forEach(t => { if (t) t.row = grid[c].indexOf(t); }); }
      await frame(); grid.forEach(col => col.forEach(t => t && pos(t))); await wait(300);
      const top = grid.map(col => col[0]).filter(Boolean);
      if (top.length) { top.forEach(t => shake(t.el)); return 'over'; }
      return 'ok';
    } finally { G.busy = false; }
  };
  G.headroom = () => { let m = N; grid.forEach(col => { const i = col.findIndex(Boolean); if (i >= 0) m = Math.min(m, i); }); return m; };
  G.topSet = k => { const hr = G.headroom(); return new Set(grid.flat().filter(t => t && t.row < hr + k)); };
  // bot: real moves on the real board
  G.bot = async act => {
    if (G.busy) return;
    if (blast) {
      const min = cfg.minGroup || 2, gs = G.groups(), big = gs.filter(g => g.length >= min), sps = grid.flat().filter(t => t && t.t === 'sp'), r = Math.random();
      if (!big.length && !sps.length) return 'stuck';
      let t;
      if (r < .08 || !big.length) t = pick(gs.filter(g => g.length < min).flat()) || pick(sps);
      else if (sps.length && r < .35) t = pick(sps);
      else if (r < .7) t = big.sort((x, y) => y.length - x.length)[0][0];
      else t = pick(pick(big));
      if (!t) return;
      return act(() => G.tap(t));
    }
    const o = G.options(), good = o.filter(x => x.s > 0), bad = o.filter(x => x.s === 0), r = Math.random();
    const m = r < .08 && bad.length ? pick(bad) : r < .5 ? good.sort((x, y) => y.s - x.s)[0] : pick(good);
    if (!m) return;
    m.a.el.classList.add('sel'); await wait(260); m.b.el.classList.add('sel'); await wait(180);
    return act(() => G.trySwap(m.a, m.b));
  };
  // input: click two neighbours, or drag
  G.click = t => {
    if (G.busy) return; if (blast) return cfg.act(() => G.tap(t));
    if (!swappable(t)) { shake(t.el); return; }
    if (!sel) { sel = t; paint(t); return; }
    if (sel === t) { sel = null; paint(t); return; }
    const a = sel; if (Math.abs(a.col - t.col) + Math.abs(a.row - t.row) === 1) return cfg.act(() => G.trySwap(a, t));
    sel = t; paint(a); paint(t);
  };
  board.addEventListener('pointerdown', e => { const g = e.target.closest('.gem'); drag = g ? { t: byEl.get(g), x: e.clientX, y: e.clientY } : null; });
  board.addEventListener('pointermove', e => {
    if (!drag || blast) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (Math.hypot(dx, dy) < 14) return;
    const t = drag.t; drag = null; const [dc, dr] = Math.abs(dx) > Math.abs(dy) ? [Math.sign(dx), 0] : [0, Math.sign(dy)]; const u = t && at(t.col + dc, t.row + dr);
    if (u && swappable(t) && swappable(u) && !G.busy) { suppress = true; cfg.onUser?.(); const old = sel; sel = null; if (old) paint(old); cfg.act(() => G.trySwap(t, u)); }
  });
  board.addEventListener('pointerup', () => { drag = null; });
  board.addEventListener('click', e => { if (suppress) { suppress = false; return; } const g = e.target.closest('.gem'); const t = g && byEl.get(g); if (t && grid[t.col]?.[t.row] === t) { cfg.onUser?.(); G.click(t); } });
  return G;
}

/* =====================================================================
   THE 4 PLAYABLE BIRD VARIANTS: every real move fires the X-ray (restored)
   ===================================================================== */
const SWAP_ROW = (tw = {}) => ({ id: 'swipe', input: 'Swap two birds', ctx: 'match shape?', branches: [
  { key: 'm3', from: tw.m3, action: 'Match 3', mech: tw.m3mech || 'Clear birds', recv: 'Board · Meter', sys: [tw.m3sys || 'Cascade + refill', 'Charge +1'] },
  { key: 'm4', from: 'from Royal Match', action: 'Match 4', mech: tw.m4 || 'Gust feather ⇆', recv: 'Board · Meter', sys: ['Clears a row', 'Charge +2'] },
  { key: 'mL', from: 'from Royal Match', action: 'L or T shape', mech: 'Nest bomb ✸', recv: 'Board · Meter', sys: ['Clears 3×3', 'Charge +2'] },
  { key: 'm5', from: 'from Match Masters', action: 'Match 5', mech: 'Rainbow 🌈 + bonus move', recv: 'Board · Moves', sys: ['Clears one colour', 'Move refunded'] },
  { key: 'none', blocked: true, action: 'No match: swap back' }] });
const SPECIAL_ROW = () => ({ id: 'special', input: 'Use a special', ctx: 'which special?', branches: [
  { key: 'fire', from: 'from Royal Match', action: 'Special fires', mech: 'Row · 3×3 · colour', recv: 'Board', sys: ['Chain reactions', 'Charge +1'] }] });
const boostRow = (name, effect, from = 'from Match Masters') => ({ id: 'boost', input: `Tap ${name}`, ctx: 'charge full?', branches: [
  { key: 'fire', from, action: name, mech: effect, recv: 'Board · Meter', sys: ['Free action, no move', 'Charge reset'] },
  { key: 'wait', blocked: true, action: 'Still charging' }] });
const SAY = {
  m3: 'A 3-match clears birds and <b>charges the booster +1</b>. One move spent.',
  m4: '4 in a row leaves a <b>Gust feather ⇆</b> (Royal Match rocket): swap or match it to clear a row.',
  mL: 'An L or T shape leaves a <b>Nest bomb ✸</b>: it clears 3×3 when used.',
  m5: '5 in a row makes a <b>Rainbow 🌈</b> and refunds the move: Match Masters’ bonus move for big plays.',
  none: 'No match: the birds <b>swap back</b>. No move spent.',
  special: 'A special fires: row, 3×3 or a whole colour. Specials chain into each other.',
  g2: 'Tap a group of 2–4 to pop it. One move.', g5: '5–6 in a group leaves a <b>Rocket ➶</b> (Toon Blast).', g7: '7–8 leaves a <b>Bomb ✸</b>.', g9: '9+ leaves a <b>Rainbow 🌈</b> and refunds the move (Match Masters).', single: 'A lone bird: <b>nothing happens</b>, no move spent.',
};
// ctx (from the player): { XQ, narr, padSlot, setLoop(on), restart(), live() }
function variant(v, ref, ctx) {
  ref = ref || {};
  const skin = v.skin || ref.skin || { r: '🐦', b: '🐧', g: '🦜', y: '🐤', p: '🦉' };
  let S, G, hud, root, mountTok = 0;
  const FULL = 6, charge = { m3: 1, m4: 2, mL: 2, m5: 2, special: 1, g2: 1, g5: 1, g7: 2, g9: 2 };
  const fire = (row, key, say, capTxt) => ctx.XQ.push(row, key, say, capTxt);
  function sync() { hud.moves.set(v.timed ? S.level : Math.max(0, S.moves)); hud.goal.set(Math.max(0, S.goal)); hud.m.set(S.charge); v.hud?.(S, hud, skin); }
  function mapEv(ev) { return ev.kind === 'special' ? ['special', 'fire'] : v.mode === 'blast' ? ['tap', ev.kind === 'single' ? 'one' : ev.kind] : ['swipe', ev.kind]; }
  function afterEv(ev) {
    if (!ev || S.over || !ctx.live()) return;
    if (!v.timed && !['none', 'single', 'boost', 'm5', 'g9'].includes(ev.kind)) S.moves--;
    S.charge = Math.min(FULL, S.charge + (charge[ev.kind] || 0));
    if (ev.cascades) ctx.narr.innerHTML += ` <b>+${ev.cascades} cascade${ev.cascades > 1 ? 's' : ''}</b>`;
    v.after(ev, S, fire);
    sync();
    if (v.timed) { checkLevel(); return; }
    if (S.goal <= 0 || S.moves <= 0) {
      S.over = true; const win = S.goal <= 0, st = S.moves >= 10 ? 3 : S.moves >= 5 ? 2 : 1;
      setTimeout(async () => { await banner(root, win ? `${v.winText} ${'★'.repeat(st)}${'☆'.repeat(3 - st)}<small>${S.moves} moves left → stars · next level</small>` : `Out of moves<small>retry · goal left: ${S.goal}</small>`, 1800); if (ctx.live()) ctx.restart(); }, 700);
    }
  }
  const act = async fn => { const ev = await fn(); afterEv(ev); };
  function checkLevel() {
    if (S.over || S.goal > 0) return;
    S.level++; S.goal = v.goal + 20 * (S.level - 1); S.riseMs = Math.max(2400, Math.round(S.riseMs * .8)); sync();
    fire('level', 'next', `Seed meter full: <b>level ${S.level}</b>. The flock now rises faster.`, 'Level up!');
    banner(root, `Level ${S.level}<small>the flock rises faster</small>`, 1200);
  }
  async function doRise(who, tk = mountTok) {
    if (who === 'player') ctx.setLoop(false);
    while (G.busy) { await new Promise(r => setTimeout(r, 120)); if (tk !== mountTok || S.over || !ctx.live()) return; }
    if (tk !== mountTok || S.over || !ctx.live()) return;
    const res = await G.rise();
    const hr = G.headroom(), rowsTxt = `${hr} row${hr === 1 ? '' : 's'}`;
    if (res === 'over') {
      S.over = true; ctx.XQ.reset(); fire('rise', 'over', 'A bird touched the wire at the top: <b>game over</b>.', 'Game over');
      setTimeout(async () => { await banner(root, `Touched the wire<small>level ${S.level} · try again</small>`, 1800); if (ctx.live() && tk === mountTok) ctx.restart(); }, 900);
      return;
    }
    if (who !== 'timer') { ctx.XQ.reset(); S.goal -= 5; fire('call', 'call', `Called the flock early: <b>+5 seeds</b>, but only ${rowsTxt} left to the wire.`, 'Call the flock'); sync(); checkLevel(); }
    else if (ctx.XQ.idle()) fire('rise', 'up', `The flock rises a row. <b>${rowsTxt}</b> left to the wire.`, 'Row rises');
  }
  async function riseLoop(tk) {
    while (tk === mountTok) {
      await new Promise(r => setTimeout(r, S.riseMs));
      if (tk !== mountTok || !ctx.live() || S.over) return;
      await doRise('timer', tk);
    }
  }
  async function boost(byBot) {
    if (!byBot) ctx.setLoop(false);
    if (!G || G.busy || S.over) return;
    ctx.XQ.reset();
    if (S.charge < FULL) { fire('boost', 'wait', `Not charged yet (${S.charge}/${FULL}). Matches fill it, big plays fill it faster.`); shake(hud.m); return; }
    fire('boost', 'fire', v.boostSay);
    S.charge = 0; sync();
    const ev = await G.run(e => v.boost(G, e, S)); if (ev) { ev.kind = 'boost'; afterEv(ev); }
  }
  const rows = v.rows();
  return {
    key: v.key, rows, title: v.title, intro: v.intro, play: true, inputs: [], tour: [],
    mount(r) {
      root = r; mountTok++; S = { moves: v.moves, goal: v.goal, charge: v.charge0, over: false, level: 1, riseMs: v.riseMs || 0, ...(v.state ? v.state() : {}) };
      G = PlayGrid(r, { N: 7, mode: v.mode, gravity: v.gravity, rising: v.rising, minGroup: v.minGroup, skin, onUser: () => ctx.setLoop(false), act,
        onStart: ev => { ctx.XQ.reset(); const [row, key] = mapEv(ev); fire(row, key, (v.say && v.say[ev.kind]) || SAY[ev.kind] || '', `${ev.kind === 'special' ? 'Special' : (rows.find(x => x.id === row)?.branches.find(b => b.key === key)?.action || '')}${ev.size > 3 ? ' · ' + ev.size + ' birds' : ''}`); } });
      G.init(v.blockers ? v.blockers() : []);
      const H = h('div', 'hud');
      hud = { moves: pill(v.timed ? 'level' : 'moves left', v.timed ? 1 : v.moves), goal: pill(v.goalLabel, v.goal), m: meter(v.boostName + ' charge', FULL) };
      const row = h('div', 'hud-row'); row.append(hud.moves, hud.goal); H.append(row, hud.m);
      if (v.hudExtra) v.hudExtra(H, hud, skin);
      H.append(h('span', 'tiny', v.specials));
      r.append(H); sync();
      if (v.rising) riseLoop(mountTok);
    },
    unmount() { mountTok++; },
    controls() {
      const box = h('div');
      const tip = h('p', 'playtip'); tip.innerHTML = v.tip; box.append(tip);
      const br = h('div', 'boostrow');
      const b = h('button', 'btn primary', `⚡ ${v.boostName}`); b.type = 'button'; b.onclick = () => boost(false);
      const rs = h('button', 'btn', 'New level'); rs.type = 'button'; rs.onclick = () => { ctx.setLoop(false); ctx.restart(); };
      if (v.rising) { const c = h('button', 'btn', '🐦 Call flock +1 row'); c.type = 'button'; c.onclick = () => doRise('player'); br.append(c); }
      br.append(b, rs);
      ctx.padSlot.append(br); return box;
    },
    async auto(alive) {
      while (alive()) {
        await wait(650); if (!alive()) return;
        if (!G || G.busy || !ctx.XQ.idle() || S.over) continue;
        if (S.charge >= FULL && Math.random() < .75) { await boost(true); continue; }
        if (v.rising && G.headroom() >= 4 && Math.random() < .15) { await doRise('bot'); continue; }
        const res = await G.bot(act); if (res === 'stuck' && v.rising) await doRise('bot');
      }
    },
  };
}

const VARIANT_DEFS = {
  v1: { key: 'v1', mode: 'swap', gravity: 'up',
    title: 'Birds fall upward', moves: 22, goal: 3, charge0: 2, goalLabel: 'chicks to free', boostName: 'Eagle Dive', winText: 'All chicks free',
    intro: 'Match birds to clear them. Gravity is flipped: the board rises, so clear above a chick 🐣 and it floats up. Reach the top row to free it.',
    tip: '<b>Play it:</b> tap a bird, then a neighbour (or drag). Clear birds <b>above a chick</b> so it rises to the top.',
    specials: '4 → ⇆ gust · L/T → ✸ nest · 5 → 🌈 rainbow',
    blockers: () => [{ t: 'chick', col: 1, row: 5 }, { t: 'chick', col: 3, row: 6 }, { t: 'chick', col: 5, row: 4 }],
    rows: () => [SWAP_ROW({ m3: 'twist', m3mech: 'Birds fly off the top', m3sys: 'Refill rises from below' }), SPECIAL_ROW(),
      { id: 'chick', input: 'Chick reaches top', ctx: 'top row?', branches: [{ key: 'free', from: 'twist · Pet Rescue goal', action: 'Chick flies free', mech: 'Rescue chick', recv: 'Goals', sys: ['Chick goal −1', 'All free → win'] }] },
      boostRow('Eagle Dive', 'Clear 3×3 over a chick')],
    after: (ev, S, fire) => { if (ev.freed) { S.goal -= ev.freed; fire('chick', 'free', `${ev.freed} chick${ev.freed > 1 ? 's' : ''} reached the sky. <b>${Math.max(0, S.goal)} to go.</b>`, 'Chick freed!'); } },
    boostSay: '<b>Eagle Dive</b> clears the 3×3 above the lowest chick, so it jumps up. Free action.',
    boost: async (G, ev) => { const ch = G.chicks().sort((a, b) => b.row - a.row)[0]; const c = ch ? Math.min(5, Math.max(1, ch.col)) : 3, r = ch ? Math.max(1, ch.row - 2) : 3; await G.clear(G.area3(c, r), ev); } },

  v2: { key: 'v2', mode: 'swap', gravity: 'down',
    title: 'Crack, hatch, peck', moves: 22, goal: 4, charge0: 3, goalLabel: 'eggs to hatch', boostName: 'Wise Owl', winText: 'All eggs hatched',
    intro: 'Eggs 🥚 block the board. A match beside an egg cracks it; a second hatches it, and the chick pecks a 3×3 hole.',
    tip: '<b>Play it:</b> tap a bird, then a neighbour (or drag). Match <b>next to eggs</b>: crack once, hatch on the second hit.',
    specials: '4 → ⇆ gust · L/T → ✸ nest · 5 → 🌈 rainbow',
    blockers: () => [{ t: 'egg', hp: 2, col: 1, row: 2 }, { t: 'egg', hp: 2, col: 5, row: 3 }, { t: 'egg', hp: 2, col: 3, row: 5 }, { t: 'egg', hp: 2, col: 2, row: 4 }],
    rows: () => [SWAP_ROW(), SPECIAL_ROW(),
      { id: 'egg', input: 'Match beside an egg', ctx: 'cracked already?', branches: [
        { key: 'crack', from: 'twist · 2-hit blocker', action: 'Egg cracks', mech: 'Egg takes 1 hit', recv: 'Egg', sys: ['Shows a crack ✕', 'Needs 1 more hit'] },
        { key: 'hatch', from: 'twist', action: 'Egg hatches', mech: 'Chick pecks 3×3', recv: 'Board · Goals', sys: ['Free 3×3 clear', 'Egg goal −1'] }] },
      boostRow('Wise Owl', 'Hit every egg once')],
    after: (ev, S, fire) => {
      if (ev.cracked) fire('egg', 'crack', `${ev.cracked} egg${ev.cracked > 1 ? 's' : ''} cracked. <b>One more hit</b> hatches ${ev.cracked > 1 ? 'them' : 'it'}.`, 'Egg cracked');
      if (ev.hatched) { S.goal -= ev.hatched; fire('egg', 'hatch', `Hatched! The chick pecks a <b>3×3 hole</b>. ${Math.max(0, S.goal)} egg${S.goal === 1 ? '' : 's'} left.`, 'Egg hatched!'); }
    },
    boostSay: 'The <b>Wise Owl</b> hoots: every egg takes one hit. Cracked eggs hatch. Free action.',
    boost: async (G, ev) => { await G.clear(G.eggSet(), ev); } },

  v3: { key: 'v3', mode: 'blast', gravity: 'down',
    title: 'Feed the hungry nests', moves: 20, goal: 3, charge0: 3, goalLabel: 'nests to feed', boostName: 'Mother Bird', winText: 'All chicks fed',
    intro: 'Tap groups of 2+ birds to pop them. Each nest wants one colour: every bird of that colour you pop is a meal.',
    tip: '<b>Play it:</b> tap a group of 2+ matching birds. Pop the <b>colours the nests want</b>. Bigger groups make specials.',
    specials: '5+ → ➶ rocket · 7+ → ✸ bomb · 9+ → 🌈 rainbow',
    state: () => ({ nests: [{ c: 'r', got: 0, need: 9 }, { c: 'b', got: 0, need: 9 }, { c: 'y', got: 0, need: 9 }] }),
    rows: () => [
      { id: 'tap', input: 'Tap bird group', ctx: 'group size?', branches: [
        { key: 'g2', action: 'Pop 2–4', mech: 'Clear group', recv: 'Board · Meter', sys: ['Fall + refill', 'Charge +1'] },
        { key: 'g5', from: 'from Toon Blast', action: 'Pop 5–6', mech: 'Rocket ➶', recv: 'Board · Meter', sys: ['Clears a row', 'Charge +1'] },
        { key: 'g7', from: 'from Toon Blast', action: 'Pop 7–8', mech: 'Bomb ✸', recv: 'Board · Meter', sys: ['Clears 3×3', 'Charge +2'] },
        { key: 'g9', from: 'from Match Masters', action: 'Pop 9+', mech: 'Rainbow 🌈 + bonus move', recv: 'Board · Moves', sys: ['Clears a colour', 'Move refunded'] },
        { key: 'one', blocked: true, action: 'Lone bird: nothing' }] },
      { id: 'special', input: 'Tap a special', ctx: 'which special?', branches: [{ key: 'fire', from: 'from Toon Blast', action: 'Special fires', mech: 'Row · 3×3 · colour', recv: 'Board', sys: ['Chain reactions', 'Charge +1'] }] },
      { id: 'nest', input: 'Birds popped', ctx: 'colour a nest wants?', branches: [
        { key: 'feed', from: 'twist · colour requests', action: 'Chick eats', mech: 'Meals counted', recv: 'Nest · Goals', sys: ['Nest fills up', 'Full nest = fed'] },
        { key: 'wrong', blocked: true, action: 'Not wanted: no meal' }] },
      boostRow('Mother Bird', 'Pop a wanted colour')],
    hudExtra: (H, hud) => { hud.nestBox = h('div', 'orders'); H.append(h('span', 'tiny', 'nests want'), hud.nestBox); },
    hud: (S, hud, skin) => { hud.nestBox.innerHTML = ''; S.nests.forEach(n => { const d = h('div', 'order' + (n.got >= n.need ? ' done' : '')); d.append(h('span', null, '🪺'), h('span', null, skin[n.c]), h('small', null, `${Math.min(n.got, n.need)}/${n.need}`)); hud.nestBox.append(d); }); },
    after: (ev, S, fire) => {
      let meals = 0, fed = 0;
      S.nests.forEach(n => { const k = ev.cleared[n.c] || 0; if (k && n.got < n.need) { const was = n.got; n.got = Math.min(n.need, n.got + k); meals += n.got - was; if (n.got >= n.need) fed++; } });
      S.goal = S.nests.filter(n => n.got < n.need).length;
      if (meals) fire('nest', 'feed', `<b>${meals} meal${meals > 1 ? 's' : ''}</b> served${fed ? `, ${fed} nest fed!` : '.'} ${S.goal} nest${S.goal === 1 ? '' : 's'} still hungry.`, fed ? 'Nest fed!' : 'Meal served');
      else if (Object.keys(ev.cleared).length) fire('nest', 'wrong', 'None of those were a colour a nest wants. Moves matter: aim for the requests.');
    },
    boostSay: '<b>Mother Bird</b> pops every bird of the colour the next hungry nest wants. Free action.',
    boost: async (G, ev, S) => { const n = S.nests.find(x => x.got < x.need); await G.clear(G.colorSet(n ? n.c : 'r'), ev); } },

  v4: { key: 'v4', mode: 'blast', gravity: 'down', rising: 4, minGroup: 3, timed: true, riseMs: 6000,
    skin: { r: '🐦', b: '🐧', g: '🦜', y: '🐤', p: '🦉' },
    title: 'The flock keeps rising', moves: 0, goal: 40, charge0: 2, goalLabel: 'seeds to next level', boostName: 'Scarecrow', winText: '',
    intro: 'Birds keep pushing up from below. Tap flocks of 3+ to send them off; bigger flocks earn more seeds. Fill the seed meter to level up, and never let a bird touch the wire at the top.',
    tip: '<b>Play it:</b> tap a flock of <b>3+</b> matching birds. Bigger flocks pay more. <b>Call the flock</b> adds a row early for +5 seeds.',
    specials: '3+ to pop · 5+ → ➶ rocket · 7+ → ✸ bomb · 9+ → 🌈',
    say: { g2: 'A flock of 3–4 flies off. Seeds pay out by size.', single: 'Fewer than 3: <b>nothing happens</b> (the Cash Cow rule), and the stack keeps rising.' },
    rows: () => [
      { id: 'tap', input: 'Tap a flock', ctx: 'flock size?', branches: [
        { key: 'g2', from: 'from Cash Cow', action: 'Flock of 3–4', mech: 'Birds fly off', recv: 'Board · Seeds', sys: ['Stack drops', 'Charge +1'] },
        { key: 'g5', from: 'from Toon Blast', action: 'Flock of 5–6', mech: 'Rocket ➶', recv: 'Board · Seeds', sys: ['Clears a row', 'Charge +1'] },
        { key: 'g7', from: 'from Toon Blast', action: 'Flock of 7–8', mech: 'Bomb ✸', recv: 'Board · Seeds', sys: ['Clears 3×3', 'Charge +2'] },
        { key: 'g9', from: 'from Match Masters', action: 'Flock of 9+', mech: 'Rainbow 🌈', recv: 'Board · Seeds', sys: ['Clears a colour', 'Huge seed bonus'] },
        { key: 'one', blocked: true, action: 'Under 3: stays put' }] },
      SPECIAL_ROW(),
      { id: 'seeds', input: 'Birds fly off', ctx: null, branches: [{ key: 'pay', from: 'from Cash Cow', action: 'Pay seeds', mech: 'n² payout', recv: 'Seed meter', sys: ['Bigger flock pays more', 'Meter → next level'] }] },
      { id: 'level', input: 'Seed meter full', ctx: null, branches: [{ key: 'next', from: 'from Cash Cow', action: 'Next level', mech: 'Rise speeds up', recv: 'Level', sys: ['Rise 20% faster', 'Seed target +20'] }] },
      { id: 'rise', input: 'Timer ticks', ctx: 'touching the wire?', branches: [
        { key: 'up', from: 'from Cash Cow', action: 'Row rises', mech: 'New birds push up', recv: 'Board', sys: ['Stack +1 row', 'Faster each level'] },
        { key: 'over', blocked: true, action: 'Touched: game over' }] },
      { id: 'call', input: 'Tap Call the flock', ctx: null, branches: [{ key: 'call', from: 'from Cash Cow · ADD ROW', action: 'Add a row early', mech: 'Risk for reward', recv: 'Board · Seeds', sys: ['+5 seeds', 'Less room to spare'] }] },
      boostRow('Scarecrow', 'Clear the top two rows')],
    after: (ev, S, fire) => { const n = Object.values(ev.cleared).reduce((a, b) => a + b, 0); if (!n) return; const seeds = Math.max(1, Math.round(n * n / 3)); S.goal -= seeds; fire('seeds', 'pay', `<b>${n} birds → ${seeds} seeds</b>. Bigger flocks pay much more (n²).`, `+${seeds} seeds`); },
    boostSay: 'The <b>Scarecrow</b> scares off the top two rows: instant breathing room. Free action.',
    boost: async (G, ev) => { await G.clear(G.topSet(2), ev); } },
};
const birdVariant = (sp, ctx) => variant(VARIANT_DEFS[sp.variant] || VARIANT_DEFS.v1, sp, ctx);

const CUSTOM = { matchMasters, travelTown, elementals, birdVariant };


/* =====================================================================
   PLAYER: scene + input buttons + X-ray diagram + walk-through loop
   ===================================================================== */
// phones keep text readable (min 0.8) and pan sideways; wide screens shrink a little more so the whole flow fits
const MAX_SCALE = 1.1, minScale = () => (innerWidth >= 960 ? 0.66 : 0.8);
function mount(host, game, opts = {}) {
  const X = makeXray();
  host.innerHTML = `
  <div class="xp">
    <div class="xp-left">
      <div class="scene panel" aria-label="Board stand-in"></div>
      <div class="padbar" role="group" aria-label="Walk-through controls">
        <button class="btn primary js-loop" type="button">▶ Walk-through</button>
        <button class="btn js-reset" type="button">↺ Restart</button>
        <span class="padslot js-padslot"></span>
        <label class="speed">speed
          <select class="js-speed"><option value="1.6">slow</option><option value="1">normal</option><option value="0.6">fast</option></select>
        </label>
      </div>
      <section class="panel">
        <h4 class="ph"><span class="js-inhead">Player inputs</span><span class="js-hint">press one</span></h4>
        <div class="inputs js-inputs"></div>
      </section>
      <section class="panel" aria-live="polite">
        <p class="narr js-narr"></p>
        <div class="path js-path"></div>
      </section>
    </div>
    <div class="xp-right panel">
      <div class="xhead">
        <h4 class="js-xtitle">Mechanic flow</h4>
        <span class="caption js-cap"></span>
        <div class="legend" aria-hidden="true">
          <span><i style="background:var(--n-input)"></i>input</span>
          <span><i style="background:var(--n-ctx)"></i>lookup</span>
          <span><i style="background:var(--n-node)"></i>action → systems</span>
          <span><i style="background:var(--n-block)"></i>blocked</span>
        </div>
      </div>
      <div class="fit js-fit" tabindex="0" aria-label="X-ray flow diagram, scroll sideways on small screens"><div class="sizer js-sizer"><div class="xray js-xray"></div></div></div>
    </div>
  </div>`;
  const q = s => host.querySelector(s);
  const scene = q('.scene'), xray = q('.js-xray'), sizer = q('.js-sizer'), fitBox = q('.js-fit'), narr = q('.js-narr'), pathEl = q('.js-path'), cap = q('.js-cap'), loopBtn = q('.js-loop'), hint = q('.js-hint'), speedSel = q('.js-speed'), padSlot = q('.js-padslot');
  let runId = 0, looping = false, busy = Promise.resolve(), dead = false, demo;
  const pathText = (row, b) => [row.input, row.ctx && 'lookup: ' + row.ctx, b.action, b.mech, b.recv, b.sys && b.sys.join(' + ')].filter(Boolean).join('  →  ');

  // event queue for playable demos: real moves on the board push X-ray signals
  const XQ = {
    q: [], running: false,
    reset() { this.q = []; X.tok++; },
    idle() { return !this.running && !this.q.length; },
    push(rowId, key, say, capTxt) { if (dead) return; this.q.push({ rowId, key, say, capTxt }); if (!this.running) this.pump(); },
    async pump() {
      this.running = true;
      try {
        while (this.q.length && !dead) {
          const it = this.q.shift(), row = demo.rows.find(r => r.id === it.rowId), b = row && row.branches.find(x => x.key === it.key);
          if (!b) continue;
          if (it.say) narr.innerHTML = it.say; cap.textContent = it.capTxt || b.action;
          pathEl.textContent = pathText(row, b);
          await X.fire(row, b, () => {});
        }
      } catch (e) { console.error(e); } finally { this.running = false; }
    },
  };
  const ctx = { XQ, narr, padSlot, setLoop: on => setLoop(on), restart: () => mountScene(), live: () => !dead };
  demo = (game.custom && CUSTOM[game.custom]) ? CUSTOM[game.custom](game, ctx) : fromData(game);
  q('.js-xtitle').textContent = demo.title || game.title || 'Mechanic flow';
  speedSel.value = String(SPEED);

  function fit() {
    if (!X.h || dead) return;
    const cs = getComputedStyle(fitBox), W = fitBox.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight); const s = Math.max(minScale(), Math.min(W / XW, MAX_SCALE));
    X.scale = s; xray.style.transform = `scale(${s})`; xray.style.left = Math.max(0, (W - XW * s) / 2) + 'px';
    sizer.style.width = Math.max(W, XW * s) + 'px'; sizer.style.height = X.h * s + 'px';
  }
  const ro = new ResizeObserver(fit); ro.observe(fitBox);

  function mountScene() {
    if (dead) return;
    XQ.reset(); demo.unmount?.();
    scene.innerHTML = ''; demo.mount(scene); scene.append(h('span', 'studio', game.studio || ''));
    X.build(xray, demo.rows); fit();
    narr.innerHTML = demo.intro || game.intro || ''; pathEl.textContent = ''; cap.textContent = '';
  }
  function run(inp, k, caption) {
    const id = runId;
    busy = busy.then(async () => {
      if (id !== runId || dead) return;
      const row = demo.rows.find(r => r.id === inp.row); if (!row) return;
      const res = inp.choices[k].go();
      const b = row.branches.find(x => x.key === res.key) || row.branches[0];
      if (caption != null) cap.textContent = caption;
      host.querySelectorAll('.inp').forEach(x => x.classList.toggle('on', x.dataset.row === inp.row));
      narr.innerHTML = res.say || '';
      pathEl.textContent = pathText(row, b);
      await X.fire(row, b, () => res.fx && res.fx());
    }).catch(e => console.error(e));
    return busy;
  }
  function setLoop(on, quiet) {
    const was = looping; looping = on;
    loopBtn.textContent = on ? '❚❚ Pause' : (demo.play ? '▶ Bot plays' : '▶ Walk-through'); loopBtn.classList.toggle('primary', !on); loopBtn.setAttribute('aria-pressed', String(on));
    hint.textContent = demo.play ? (on ? 'bot is playing · tap the board to take over' : 'your turn: play on the board') : (on ? 'or press one to take over' : 'press one');
    if (!on && was && !quiet) { runId++; busy = Promise.resolve(); if (!demo.play) cap.textContent = ''; }
  }
  async function tourPass(alive) {
    for (const [rowId, k, c, hold] of demo.tour) {
      if (!alive()) return false;
      const inp = demo.inputs.find(i => i.row === rowId); if (!inp) continue;
      await run(inp, k, c); await wait(650 + (hold || 0));
    }
    return true;
  }
  async function loop() {
    const id = runId, alive = () => looping && id === runId && !dead;
    if (demo.play) return demo.auto(alive);
    while (alive()) {
      if (!demo.tour.length) { setLoop(false, true); return; }
      await tourPass(alive);
      if (!alive()) return;
      cap.textContent = 'Loop restarts…'; await wait(1400);
      if (!alive()) return;
      mountScene();
    }
  }
  const play = () => { setLoop(true); runId++; if (!demo.play) mountScene(); loop(); };
  const pause = () => setLoop(false);

  const ins = q('.js-inputs');
  if (demo.play) { q('.js-inhead').textContent = 'Play & test'; ins.append(demo.controls()); }
  else {
    demo.inputs.forEach(inp => {
      const box = h('div', 'inp'); box.dataset.row = inp.row; box.append(h('div', 'name', inp.name)); const row = h('div', 'row');
      inp.choices.forEach((c, k) => { const b = h('button', 'btn', c.label); b.type = 'button'; b.onclick = () => { setLoop(false); run(inp, k); }; row.append(b); });
      box.append(row); ins.append(box);
    });
    if (!demo.inputs.length) ins.append(h('p', 'muted', 'No inputs defined for this game yet.'));
  }
  loopBtn.onclick = () => { if (looping) pause(); else play(); };
  if (!demo.play && !demo.tour.length) { loopBtn.disabled = true; loopBtn.title = 'No walk-through defined yet'; }
  q('.js-reset').onclick = () => { setLoop(false); runId++; busy = Promise.resolve(); mountScene(); };
  speedSel.onchange = e => { SPEED = +e.target.value; };

  mountScene(); setLoop(false, true);
  if (opts.autoplay && (demo.play || demo.tour.length)) play();

  return {
    demo,
    play, pause,
    restart() { q('.js-reset').click(); },
    // one pass of the walk-through (bot play for ~ms for playable demos), resolves when done (used by tests)
    async tourOnce(ms = 6000) {
      if (demo.play) { play(); await new Promise(r => setTimeout(r, ms)); setLoop(false); await new Promise(r => setTimeout(r, 400)); return true; }
      setLoop(true, true); runId++; const id = runId; mountScene(); const ok = await tourPass(() => id === runId && !dead); await busy; setLoop(false, true); return ok;
    },
    async runFx(rowId, key) { const inp = demo.inputs.find(i => i.row === rowId); if (!inp) return; let k = inp.choices.findIndex(c => c.key === key); if (k < 0) k = 0; setLoop(false, true); runId++; await run(inp, k); },
    destroy() { dead = true; looping = false; runId++; X.tok++; XQ.q = []; demo.unmount?.(); ro.disconnect(); host.innerHTML = ''; },
  };
}

window.XR = { mount, setSpeed(v) { SPEED = +v || 1; }, getSpeed: () => SPEED, FX, SCENES: ['swap', 'blast', 'chain', 'merge', 'tray', 'place'], CUSTOM: Object.keys(CUSTOM) };
})();
