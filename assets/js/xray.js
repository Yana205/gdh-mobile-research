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

/* ---------- place & merge-3 garden (Triple Town style; no game uses it now, kept for Studio concepts): grid + 2-seed queue + snails ---------- */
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

const CUSTOM = { matchMasters, travelTown };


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
        <label class="speed">speed
          <select class="js-speed"><option value="1.6">slow</option><option value="1">normal</option><option value="0.6">fast</option></select>
        </label>
      </div>
      <section class="panel">
        <h4 class="ph"><span>Player inputs</span><span class="js-hint">press one</span></h4>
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
  const scene = q('.scene'), xray = q('.js-xray'), sizer = q('.js-sizer'), fitBox = q('.js-fit'), narr = q('.js-narr'), pathEl = q('.js-path'), cap = q('.js-cap'), loopBtn = q('.js-loop'), hint = q('.js-hint'), speedSel = q('.js-speed');
  let runId = 0, looping = false, busy = Promise.resolve(), dead = false, demo;
  const pathText = (row, b) => [row.input, row.ctx && 'lookup: ' + row.ctx, b.action, b.mech, b.recv, b.sys && b.sys.join(' + ')].filter(Boolean).join('  →  ');

  demo = (game.custom && CUSTOM[game.custom]) ? CUSTOM[game.custom](game) : fromData(game);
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
    X.tok++;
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
    loopBtn.textContent = on ? '❚❚ Pause' : '▶ Walk-through'; loopBtn.classList.toggle('primary', !on); loopBtn.setAttribute('aria-pressed', String(on));
    hint.textContent = on ? 'or press one to take over' : 'press one';
    if (!on && was && !quiet) { runId++; busy = Promise.resolve(); cap.textContent = ''; }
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
    while (alive()) {
      if (!demo.tour.length) { setLoop(false, true); return; }
      await tourPass(alive);
      if (!alive()) return;
      cap.textContent = 'Loop restarts…'; await wait(1400);
      if (!alive()) return;
      mountScene();
    }
  }
  const play = () => { setLoop(true); runId++; mountScene(); loop(); };
  const pause = () => setLoop(false);

  const ins = q('.js-inputs');
  {
    demo.inputs.forEach(inp => {
      const box = h('div', 'inp'); box.dataset.row = inp.row; box.append(h('div', 'name', inp.name)); const row = h('div', 'row');
      inp.choices.forEach((c, k) => { const b = h('button', 'btn', c.label); b.type = 'button'; b.onclick = () => { setLoop(false); run(inp, k); }; row.append(b); });
      box.append(row); ins.append(box);
    });
    if (!demo.inputs.length) ins.append(h('p', 'muted', 'No inputs defined for this game yet.'));
  }
  loopBtn.onclick = () => { if (looping) pause(); else play(); };
  if (!demo.tour.length) { loopBtn.disabled = true; loopBtn.title = 'No walk-through defined yet'; }
  q('.js-reset').onclick = () => { setLoop(false); runId++; busy = Promise.resolve(); mountScene(); };
  speedSel.onchange = e => { SPEED = +e.target.value; };

  mountScene(); setLoop(false, true);
  if (opts.autoplay && demo.tour.length) play();

  return {
    demo,
    play, pause,
    restart() { q('.js-reset').click(); },
    // one pass of the walk-through, resolves when done (used by tests)
    async tourOnce() {
      setLoop(true, true); runId++; const id = runId; mountScene(); const ok = await tourPass(() => id === runId && !dead); await busy; setLoop(false, true); return ok;
    },
    async runFx(rowId, key) { const inp = demo.inputs.find(i => i.row === rowId); if (!inp) return; let k = inp.choices.findIndex(c => c.key === key); if (k < 0) k = 0; setLoop(false, true); runId++; await run(inp, k); },
    destroy() { dead = true; looping = false; runId++; X.tok++; ro.disconnect(); host.innerHTML = ''; },
  };
}

window.XR = { mount, setSpeed(v) { SPEED = +v || 1; }, getSpeed: () => SPEED, FX, SCENES: ['swap', 'blast', 'chain', 'merge', 'tray', 'place'], CUSTOM: Object.keys(CUSTOM) };
})();
