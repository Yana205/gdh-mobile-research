/* Concept Studio: edit a proposal (data/proposals.json shape), live X-ray preview, brief checklist,
   uniqueness matrix, steal library, autosave, exports. */
(() => {
'use strict';
const { el, json, store, proposalToGame, checklist, interactionCount, fxFor, validateXray, refChip, refLink, inbox, CAT_COLORS } = window.GDH;
const $ = s => document.querySelector(s);
const clone = o => JSON.parse(JSON.stringify(o));
const KEY = id => 'gdh-studio:' + id, CUSTOM_LIST = 'gdh-studio-custom';
const VALUES = { finishableScope: 10, clearCoreLoop: 9, juicePolish: 8, monetizationMock: 6, novelty: 4 };
let ORIG = {}, PROPS = { proposals: [] }, GAMES = [], STEAL = { categories: [], items: [] };
let id = null, P = null, player = null, previewTimer = null, saveTimer = null;

/* ---------- concept sources ---------- */
function blank(newId) {
  return {
    id: newId, key: 'concept-' + newId, name: 'New concept', core: '', pitch: '', fantasy: '', verbs: [''],
    loops: ['Seconds', 'Minutes', 'Level', 'Days'].map(scale => ({ scale, challenge: '', action: '', reward: '' })),
    mechanics: [0, 1, 2].map(() => ({ name: '', desc: '' })), twist: '', interactions: { elements: [], cells: {} },
    levels: [1, 2, 3].map(n => ({ name: 'Level ' + n, desc: '', teaches: '', winCondition: '', loseCondition: '' })), endless: false,
    board: { cols: 6, rows: 6, square: true, reflow: true }, tools: [], obstacles: [], obstacleToolMatrix: {},
    screens: [{ name: 'Main menu', desc: '', isMenu: true, isPopup: false }], popups: [], sound: [],
    monetizationMock: { currencies: [], moments: [], notes: '' }, skillRpsRng: { skill: 50, rps: 20, rng: 30 }, values: { ...VALUES },
    artList: [], cutForScope: [], references: [], steals: [], vids: [],
    xray: { scene: 'swap', title: 'New concept X-ray', counters: [{ k: 'moves', label: 'moves left', v: 20 }],
      rows: [{ id: 'tap', input: 'Player input', ctx: 'what does the game check?', branches: [{ key: 'a', action: 'Action', mech: 'Mechanic', recv: 'Receivers', sys: ['System', ''], fx: 'match3', delta: { moves: -1 }, say: '' }] }], tour: [['tap', 'a', 'First step']] },
  };
}
function forkOf(g) {
  const p = blank('F' + Date.now().toString(36));
  p.name = g.tab + ' remix'; p.core = (g.studio || '').split('·')[1]?.trim() || '';
  p.pitch = g.intro ? g.intro.replace(/<[^>]+>/g, '') : '';
  p.xray = clone({ scene: g.scene, title: g.title, counters: g.counters || [], meter: g.meter, skin: g.skin, items: g.items, traySlots: g.traySlots, rows: g.rows || [], tour: g.tour || [] });
  p.references = [{ gameKey: g.key, name: g.tab, borrow: 'Core X-ray (inputs, lookups, mechanics)', change: '' }];
  return p;
}
const customs = () => store.get(CUSTOM_LIST, []);
function remember(p) { const list = customs().filter(c => c.id !== p.id); list.push({ id: p.id, name: p.name }); store.set(CUSTOM_LIST, list); }

/* ---------- path get/set ---------- */
const getP = (path, o = P) => path.reduce((a, k) => (a == null ? a : a[k]), o);
function setP(path, v) { let o = P; for (let i = 0; i < path.length - 1; i++) { if (o[path[i]] == null) o[path[i]] = typeof path[i + 1] === 'number' ? [] : {}; o = o[path[i]]; } o[path[path.length - 1]] = v; }
const parseVal = v => { const t = String(v).trim(); return /^-?\d+(\.\d+)?$/.test(t) ? +t : t; };

/* ---------- change pipeline ---------- */
function changed(path, opts = {}) {
  clearTimeout(saveTimer); saveTimer = setTimeout(save, 300);
  renderCheck(); renderUniqSide();
  if (path[0] === 'xray' || path[0] === 'name' || path[0] === 'pitch' || path[0] === 'board') schedulePreview();
  if (opts.structural) renderForm();
  else if (opts.deps) opts.deps.forEach(d => SECTIONS[d] && SECTIONS[d].refresh());
}
function save() { if (!P) return; const ok = store.set(KEY(id), P); if (!ORIG[id]) remember(P); status(ok ? 'Saved in this browser' : 'Could not save (storage blocked)'); }
function status(t) { $('#status').textContent = t; }

/* ---------- field builders ---------- */
let uid = 0; const fid = () => 'f' + (++uid);
function input(path, label, type = 'text', opts = {}) {
  const i = fid(), v = getP(path);
  const ctl = type === 'area' ? el('textarea', { id: i, rows: opts.rows || 2 }) : el('input', { id: i, type, inputmode: type === 'number' ? 'decimal' : null });
  if (type === 'checkbox') ctl.checked = !!v; else ctl.value = v ?? '';
  if (opts.placeholder) ctl.placeholder = opts.placeholder;
  ctl.addEventListener(type === 'checkbox' ? 'change' : 'input', () => { setP(path, type === 'checkbox' ? ctl.checked : type === 'number' ? (ctl.value === '' ? null : +ctl.value) : ctl.value); changed(path, { structural: opts.structural }); });
  if (opts.deps) ctl.addEventListener('change', () => opts.deps.forEach(d => SECTIONS[d] && SECTIONS[d].refresh()));
  return el('label', { class: 'fld' + (type === 'checkbox' ? ' chk' : '') + (opts.cls ? ' ' + opts.cls : ''), for: i }, el('span', null, label), ctl);
}
function selectF(path, label, options, opts = {}) {
  const i = fid(), v = getP(path), s = el('select', { id: i });
  options.forEach(o => { const [val, txt] = Array.isArray(o) ? o : [o, o]; const op = new Option(txt, val); if (val === v) op.selected = true; s.append(op); });
  if (v != null && !options.some(o => (Array.isArray(o) ? o[0] : o) === v)) { const op = new Option(v + ' (not valid here)', v); op.selected = true; s.prepend(op); }
  s.addEventListener('change', () => { setP(path, s.value); changed(path, opts); });
  return el('label', { class: 'fld' + (opts.cls ? ' ' + opts.cls : ''), for: i }, el('span', null, label), s);
}
const btn = (txt, fn, cls = 'btn', label) => el('button', { class: cls, type: 'button', onclick: fn, 'aria-label': label || null }, txt);
function strList(path, label, opts = {}) {
  const box = el('div', { class: 'lst' }), arr = getP(path) || []; if (!getP(path)) setP(path, arr);
  arr.forEach((_, k) => box.append(el('div', { class: 'lrow' }, input([...path, k], `${label} ${k + 1}`, 'text', { cls: 'grow', deps: opts.deps }), btn('✕', () => { arr.splice(k, 1); changed(path, { structural: true }); }, 'btn icon', `Remove ${label} ${k + 1}`))));
  if (!opts.max || arr.length < opts.max) box.append(btn('＋ Add ' + label.toLowerCase(), () => { arr.push(''); changed(path, { structural: true }); }, 'btn add'));
  else box.append(el('p', { class: 'hint' }, `Max ${opts.max}.`));
  return box;
}
function objList(path, label, fields, opts = {}) {
  const box = el('div', { class: 'lst' }), arr = getP(path) || []; if (!getP(path)) setP(path, arr);
  arr.forEach((_, k) => {
    const card = el('fieldset', { class: 'ocard' }, el('legend', null, `${label} ${k + 1}`));
    fields.forEach(f => card.append(f.t === 'select' ? selectF([...path, k, f.k], f.label || f.k, typeof f.options === 'function' ? f.options(k) : f.options) : input([...path, k, f.k], f.label || f.k, f.t || 'text', { cls: f.cls, rows: f.rows, deps: opts.deps })));
    card.append(btn('✕ Remove', () => { arr.splice(k, 1); changed(path, { structural: true }); }, 'btn rm'));
    box.append(card);
  });
  box.append(btn('＋ Add ' + label.toLowerCase(), () => { arr.push(Object.fromEntries(fields.map(f => [f.k, f.t === 'checkbox' ? false : f.t === 'number' ? 0 : '']))); changed(path, { structural: true }); }, 'btn add'));
  return box;
}
// dynamic key → value pairs (delta, needs, values)
function kvEdit(path, label) {
  const box = el('div', { class: 'kv-ed' }, el('span', { class: 'kvl' }, label));
  const obj = getP(path) || {};
  const rows = Object.entries(obj).map(([k, v]) => ({ k, v }));
  const write = () => { const o = {}; rows.forEach(r => { if (String(r.k).trim()) o[r.k.trim()] = parseVal(r.v); }); setP(path, Object.keys(o).length ? o : null); changed(path); };
  const draw = () => {
    box.querySelectorAll('.kvrow,.add').forEach(x => x.remove());
    rows.forEach((r, n) => {
      const ki = el('input', { value: r.k, 'aria-label': `${label} key ${n + 1}`, placeholder: 'counter' }), vi = el('input', { value: r.v, 'aria-label': `${label} value ${n + 1}`, placeholder: 'value' });
      ki.oninput = () => { r.k = ki.value; write(); }; vi.oninput = () => { r.v = vi.value; write(); };
      box.append(el('div', { class: 'kvrow' }, ki, el('span', null, ':'), vi, btn('✕', () => { rows.splice(n, 1); write(); draw(); }, 'btn icon', `Remove ${label} ${n + 1}`)));
    });
    box.append(btn('＋', () => { rows.push({ k: '', v: '' }); draw(); }, 'btn add', `Add ${label}`));
  };
  draw(); return box;
}

/* ---------- sections ---------- */
const SECTIONS = {};
function section(key, title, build, open = true) {
  const body = el('div', { class: 'sbody' });
  const det = el('details', { class: 'ssec', id: 'sec-' + key, open: open || null }, el('summary', null, title), body);
  const refresh = () => { body.replaceChildren(build()); };
  SECTIONS[key] = { el: det, refresh }; refresh(); return det;
}
function matrixEditor(path, rowsList, colsList, rowLabel, colLabel) {
  const m = getP(path) || {}; if (!getP(path)) setP(path, m);
  if (!rowsList.length || !colsList.length) return el('p', { class: 'hint' }, `Add ${rowLabel} and ${colLabel} first.`);
  const t = el('table', { class: 'mx' }, el('thead', null, el('tr', null, el('th', null, `${rowLabel} × ${colLabel}`), colsList.map(c => el('th', { scope: 'col' }, c)))));
  const tb = el('tbody'); t.append(tb);
  rowsList.forEach(r => tb.append(el('tr', null, el('th', { scope: 'row' }, r), colsList.map(c => {
    const i = el('input', { value: (m[r] || {})[c] ?? '', 'aria-label': `${r} with ${c}`, placeholder: '-' });
    i.oninput = () => { m[r] = m[r] || {}; m[r][c] = i.value; changed(path); };
    return el('td', null, i);
  }))));
  return el('div', { class: 'mxwrap' }, t);
}
function interactionsEditor() {
  const ip = P.interactions = P.interactions || { elements: [], cells: {} };
  ip.elements = ip.elements || []; ip.cells = ip.cells || {};
  const E = ip.elements.filter(x => String(x).trim());
  const box = el('div');
  box.append(el('p', { class: 'subh' }, 'Elements (max 5)'), strList(['interactions', 'elements'], 'Element', { max: 5, deps: ['uniq'] }));
  if (E.length) {
    const t = el('table', { class: 'mx' }, el('thead', null, el('tr', null, el('th', null, '×'), E.map(c => el('th', { scope: 'col' }, c)))));
    const tb = el('tbody'); t.append(tb);
    E.forEach((a, i) => tb.append(el('tr', null, el('th', { scope: 'row' }, a), E.map((b, j) => {
      if (j < i) return el('td', { class: 'mxoff', 'aria-hidden': 'true' }, '·');
      const k = `${a}|${b}`, alt = `${b}|${a}`, cur = ip.cells[k] ?? ip.cells[alt] ?? '';
      const inp = el('input', { value: cur, 'aria-label': `${a} with ${b}`, placeholder: 'none' });
      inp.oninput = () => { delete ip.cells[alt]; ip.cells[k] = inp.value; changed(['interactions']); };
      return el('td', null, inp);
    }))));
    box.append(el('div', { class: 'mxwrap' }, t));
  }
  box.append(el('p', { class: 'hint', id: 'uniqCount' }, `${interactionCount(P)} distinct interactions (cells that are not empty, "none" or "-").`));
  return box;
}
function xrayEditor() {
  const x = P.xray = P.xray || { scene: 'swap', counters: [], rows: [], tour: [] };
  x.counters = x.counters || []; x.rows = x.rows || []; x.tour = x.tour || [];
  const box = el('div');
  const orig = ORIG[id]?.xray?.custom;
  box.append(el('div', { class: 'grid2' },
    selectF(['xray', 'scene'], 'Scene', window.XR.SCENES, { structural: true }),
    input(['xray', 'title'], 'Diagram title')));
  if (orig || x.custom) box.append(input(['xray', 'custom'], `Use the hand-coded "${orig || x.custom}" demo (rows below are used when unticked)`, 'checkbox', { structural: false }));
  if (x.custom === true) x.custom = orig;
  if (x.scene === 'tray') box.append(el('div', { class: 'grid2' }, input(['xray', 'traySlots'], 'Tray slots (4–9)', 'number'), el('div', null, el('p', { class: 'subh' }, 'Tray items (emoji)'), strList(['xray', 'items'], 'Item'))));
  if (x.scene === 'place') box.append(input(['xray', 'placeSize'], 'Bed size (4–7)', 'number'));
  box.append(el('p', { class: 'subh' }, 'Counters (state used by delta / needs)'), objList(['xray', 'counters'], 'Counter', [{ k: 'k', label: 'key' }, { k: 'label', label: 'label' }, { k: 'v', label: 'start', t: 'number' }]));
  box.append(el('p', { class: 'subh' }, 'Input rows'));
  const fxOpts = fxFor(x.scene);
  x.rows.forEach((r, ri) => {
    r.branches = r.branches || [];
    const card = el('fieldset', { class: 'ocard xrow' }, el('legend', null, `Row ${ri + 1}: ${r.input || r.id || ''}`),
      el('div', { class: 'grid3' }, input(['xray', 'rows', ri, 'id'], 'Row id', 'text', { deps: ['tour'] }), input(['xray', 'rows', ri, 'input'], 'Input (purple)'), input(['xray', 'rows', ri, 'ctx'], 'Lookup (green, empty = none)')));
    r.branches.forEach((b, bi) => {
      if (!Array.isArray(b.sys)) b.sys = [];
      const bc = el('div', { class: 'branch' + (b.blocked ? ' blocked' : '') }, el('p', { class: 'subh' }, `Branch ${bi + 1}`),
        el('div', { class: 'grid3' },
          input(['xray', 'rows', ri, 'branches', bi, 'key'], 'Key', 'text', { deps: ['tour'] }), input(['xray', 'rows', ri, 'branches', bi, 'action'], 'Action'),
          selectF(['xray', 'rows', ri, 'branches', bi, 'fx'], 'fx (board animation)', ['', ...fxOpts].map(f => [f, f || '(none)'])),
          input(['xray', 'rows', ri, 'branches', bi, 'mech'], 'Mechanic'), input(['xray', 'rows', ri, 'branches', bi, 'recv'], 'Receivers'), input(['xray', 'rows', ri, 'branches', bi, 'from'], 'From tag'),
          input(['xray', 'rows', ri, 'branches', bi, 'sys', 0], 'System 1'), input(['xray', 'rows', ri, 'branches', bi, 'sys', 1], 'System 2'),
          el('div', { class: 'chks' }, input(['xray', 'rows', ri, 'branches', bi, 'blocked'], 'Blocked', 'checkbox', { structural: true }), input(['xray', 'rows', ri, 'branches', bi, 'button'], 'Has button', 'checkbox'))),
        input(['xray', 'rows', ri, 'branches', bi, 'say'], 'Narration', 'area'),
        el('div', { class: 'grid2' }, kvEdit(['xray', 'rows', ri, 'branches', bi, 'delta'], 'delta'), kvEdit(['xray', 'rows', ri, 'branches', bi, 'needs'], 'needs')),
        btn('✕ Remove branch', () => { r.branches.splice(bi, 1); changed(['xray'], { structural: true }); }, 'btn rm'));
      card.append(bc);
    });
    card.append(el('div', { class: 'lrow' },
      btn('＋ Add branch', () => { r.branches.push({ key: 'b' + (r.branches.length + 1), action: 'New action', mech: '', recv: '', sys: ['', ''], fx: fxOpts[0] || '' }); changed(['xray'], { structural: true }); }, 'btn add'),
      btn('✕ Remove row', () => { x.rows.splice(ri, 1); changed(['xray'], { structural: true }); }, 'btn rm')));
    box.append(card);
  });
  box.append(btn('＋ Add input row', () => { x.rows.push({ id: 'row' + (x.rows.length + 1), input: 'New input', ctx: '', branches: [{ key: 'a', action: 'Action', mech: '', recv: '', sys: ['', ''], fx: fxOpts[0] || '' }] }); changed(['xray'], { structural: true }); }, 'btn add'));
  const tourBox = el('div'); box.append(el('p', { class: 'subh' }, 'Walk-through (tour)'), tourBox);
  const drawTour = () => tourBox.replaceChildren(tourEditor());
  SECTIONS.tour = { refresh: drawTour }; drawTour();
  return box;
}
function tourEditor() {
  const x = P.xray, box = el('div', { class: 'lst' });
  x.tour.forEach((t, n) => {
    const row = x.rows.find(r => r.id === t[0]);
    const rs = el('select', { 'aria-label': `Tour step ${n + 1} row` }, x.rows.map(r => new Option(r.id, r.id)));
    if (!row) rs.prepend(new Option(`${t[0]} (missing)`, t[0])); rs.value = t[0];
    const ks = el('select', { 'aria-label': `Tour step ${n + 1} branch` }, (row?.branches || []).map(b => new Option(b.key, b.key)));
    if (!row?.branches.some(b => b.key === t[1])) ks.prepend(new Option(`${t[1]} (missing)`, t[1])); ks.value = t[1];
    const cap = el('input', { value: t[2] || '', placeholder: 'caption', 'aria-label': `Tour step ${n + 1} caption` }), hold = el('input', { value: t[3] || '', type: 'number', placeholder: 'hold ms', 'aria-label': `Tour step ${n + 1} hold` });
    rs.onchange = () => { t[0] = rs.value; const r2 = x.rows.find(r => r.id === rs.value); t[1] = r2?.branches[0]?.key || ''; changed(['xray']); SECTIONS.tour.refresh(); };
    ks.onchange = () => { t[1] = ks.value; changed(['xray']); };
    cap.oninput = () => { t[2] = cap.value; changed(['xray']); };
    hold.oninput = () => { if (hold.value) t[3] = +hold.value; else t.length = 3; changed(['xray']); };
    box.append(el('div', { class: 'tourrow' }, el('b', null, n + 1), rs, ks, cap, hold, btn('✕', () => { x.tour.splice(n, 1); changed(['xray']); SECTIONS.tour.refresh(); }, 'btn icon', `Remove tour step ${n + 1}`)));
  });
  box.append(btn('＋ Add step', () => { const r = x.rows[0]; x.tour.push([r?.id || '', r?.branches[0]?.key || '', '']); changed(['xray']); SECTIONS.tour.refresh(); }, 'btn add'));
  const warn = validateXray(x);
  if (warn.length) box.append(el('ul', { class: 'warns' }, warn.map(w => el('li', null, '⚠ ' + w))));
  return box;
}
function stealsEditor() {
  const ids = P.steals = P.steals || [];
  const box = el('div');
  if (!ids.length) box.append(el('p', { class: 'hint' }, 'No steals attached. Open the 🧲 Steal library and press "＋ add to concept".'));
  ids.forEach((sid, n) => {
    const it = STEAL.items.find(i => i.id === sid);
    box.append(el('div', { class: 'steal' }, el('b', null, it ? it.steal : sid), it ? el('p', null, `${it.game} · ${(STEAL.categories.find(c => c.id === it.cat) || {}).label || it.cat}`) : el('p', { class: 'hint' }, 'Not in steal.json any more.'),
      it ? refChip(it.ref) : null, btn('✕ Remove', () => { ids.splice(n, 1); changed(['steals'], { deps: ['steals'] }); }, 'btn rm')));
  });
  return box;
}

function renderForm() {
  const f = $('#form'); const y = scrollY;
  for (const k of Object.keys(SECTIONS)) delete SECTIONS[k];
  const openState = {}; f.querySelectorAll('details.ssec').forEach(d => { openState[d.id] = d.open; });
  const S = (key, title, build, open) => { const d = section(key, title, build, open); if (openState['sec-' + key] != null) d.open = openState['sec-' + key]; return d; };
  f.replaceChildren(
    S('basics', 'Basics', () => el('div', null, el('div', { class: 'grid2' }, input(['name'], 'Name'), input(['core'], 'Core genre')), input(['pitch'], 'Pitch (one or two sentences)', 'area'), input(['fantasy'], 'Fantasy', 'area'))),
    S('verbs', 'Touch verbs (≤3)', () => strList(['verbs'], 'Verb', { max: 3 })),
    S('mechanics', 'Mechanics (exactly 3)', () => objList(['mechanics'], 'Mechanic', [{ k: 'name', label: 'Name' }, { k: 'desc', label: 'How it works', t: 'area' }])),
    S('uniq', 'Uniqueness: twist + interaction matrix', () => el('div', null, input(['twist'], 'Twist: what makes it unique', 'area', { rows: 3 }), interactionsEditor())),
    S('side', 'Side suggestions (not in the 3 mechanics)', () => objList(['sideSuggestions'], 'Suggestion', [{ k: 'name', label: 'Name' }, { k: 'desc', label: 'Idea', t: 'area' }, { k: 'status', label: 'Status' }]), false),
    S('loops', 'Loops (seconds → minutes → level → days)', () => objList(['loops'], 'Loop', [{ k: 'scale', label: 'Scale' }, { k: 'challenge', label: 'Challenge' }, { k: 'action', label: 'Action' }, { k: 'reward', label: 'Reward' }]), false),
    S('levels', 'Levels', () => el('div', null, input(['endless'], 'Endless mode', 'checkbox'), objList(['levels'], 'Level', [{ k: 'name', label: 'Name' }, { k: 'desc', label: 'Description', t: 'area' }, { k: 'teaches', label: 'Teaches' }, { k: 'winCondition', label: 'Win condition' }, { k: 'loseCondition', label: 'Lose condition' }]))),
    S('board', 'Board', () => el('div', { class: 'grid2' }, input(['board', 'cols'], 'Columns', 'number'), input(['board', 'rows'], 'Rows', 'number'), input(['board', 'square'], 'Square board', 'checkbox'), input(['board', 'reflow'], 'Reflows for portrait + landscape', 'checkbox')), false),
    S('tools', 'Tools & obstacles', () => el('div', null, el('p', { class: 'subh' }, 'Tools'), objList(['tools'], 'Tool', [{ k: 'name', label: 'Name' }, { k: 'desc', label: 'Effect' }], { deps: ['matrix'] }), el('p', { class: 'subh' }, 'Obstacles'), strList(['obstacles'], 'Obstacle', { deps: ['matrix'] })), false),
    S('matrix', 'Obstacles × tools matrix', () => matrixEditor(['obstacleToolMatrix'], (P.obstacles || []).filter(Boolean), (P.tools || []).map(t => t.name).filter(Boolean), 'Obstacle', 'Tool'), false),
    S('screens', 'Screens & pop-ups', () => el('div', null, objList(['screens'], 'Screen', [{ k: 'name', label: 'Name' }, { k: 'desc', label: 'Holds' }, { k: 'isMenu', label: 'Menu', t: 'checkbox' }, { k: 'isPopup', label: 'Pop-up', t: 'checkbox' }]), el('p', { class: 'subh' }, 'Pop-up offers'), objList(['popups'], 'Pop-up', [{ k: 'name', label: 'Name' }, { k: 'trigger', label: 'Trigger' }, { k: 'offer', label: 'Offer' }])), false),
    S('sound', 'Sound events', () => objList(['sound'], 'Sound', [{ k: 'event', label: 'Event' }, { k: 'desc', label: 'Sound' }]), false),
    S('money', 'Monetization mock', () => { P.monetizationMock = P.monetizationMock || {}; return el('div', null, el('p', { class: 'subh' }, 'Currencies'), strList(['monetizationMock', 'currencies'], 'Currency'), el('p', { class: 'subh' }, 'Moments'), objList(['monetizationMock', 'moments'], 'Moment', [{ k: 'moment', label: 'When' }, { k: 'offer', label: 'Offer' }]), input(['monetizationMock', 'notes'], 'Notes', 'area')); }, false),
    S('balance', 'Skill / RPS / RNG and values', () => el('div', null, el('div', { class: 'grid3' }, input(['skillRpsRng', 'skill'], 'Skill %', 'number'), input(['skillRpsRng', 'rps'], 'RPS %', 'number'), input(['skillRpsRng', 'rng'], 'RNG %', 'number')), kvEdit(['values'], 'Values (rank 1–10)')), false),
    S('art', 'Art list & cut for scope', () => el('div', null, el('p', { class: 'subh' }, 'Art list'), strList(['artList'], 'Asset'), el('p', { class: 'subh' }, 'Cut for scope (in order)'), strList(['cutForScope'], 'Cut')), false),
    S('refs', 'References', () => objList(['references'], 'Reference', [{ k: 'name', label: 'Game' }, { k: 'gameKey', label: 'Card on this site', t: 'select', options: [['', '(not on the site)'], ...GAMES.map(g => [g.key, g.tab])] }, { k: 'borrow', label: 'What we borrow' }, { k: 'change', label: 'What we change' }]), false),
    S('steals', 'What we steal (from the Steal library)', () => stealsEditor()),
    S('xray', 'X-ray: inputs → lookups → mechanics (drives the live preview)', () => xrayEditor()),
  );
  scrollTo(0, y);
}

/* ---------- side panels ---------- */
function renderCheck() {
  const cl = checklist(P), ok = cl.filter(c => c.ok).length;
  $('#checkSum').textContent = `Brief checklist ${ok}/${cl.length}` + (ok === cl.length ? ' ✓' : '');
  $('#check').classList.toggle('allok', ok === cl.length);
  $('#checkList').replaceChildren(...cl.map(c => el('li', { class: c.ok ? 'ok' : 'no', 'data-id': c.id }, el('b', null, c.ok ? '✓' : '✗'), el('span', null, c.label, c.ok ? null : el('small', null, c.hint)))));
}
function renderUniqSide() {
  const n = interactionCount(P), E = (P.interactions?.elements || []).filter(Boolean).length;
  $('#uniqSide').replaceChildren(el('h2', { class: 'st-h' }, 'Uniqueness'), el('p', null, P.twist || el('span', { class: 'muted' }, 'No twist written yet.')), el('p', { class: 'muted' }, `${E} element${E === 1 ? '' : 's'} · ${n} distinct interaction${n === 1 ? '' : 's'}`));
  const u = document.getElementById('uniqCount'); if (u) u.textContent = `${n} distinct interactions (cells that are not empty, "none" or "-").`;
}
function schedulePreview() { clearTimeout(previewTimer); previewTimer = setTimeout(renderPreview, 450); }
function renderPreview() {
  const host = $('#preview');
  try { player?.destroy(); } catch (e) { console.error(e); }
  player = null; host.replaceChildren();
  const g = proposalToGame(P); g.key = 'studio-preview';
  if (g.custom === true) g.custom = ORIG[id]?.xray?.custom || P.xray?.customName;
  if (!g.custom) delete g.custom;
  $('#prevNote').textContent = g.custom ? `Showing the hand-coded "${g.custom}" demo. Untick it in the X-ray section to preview your rows.` : `${(g.rows || []).length} input rows · ${(g.tour || []).length} walk-through steps. Press Walk-through or any input.`;
  try { player = window.XR.mount(host, g, { autoplay: false }); window.__studioPlayer = player; }
  catch (e) { console.error(e); host.append(el('p', { class: 'warns' }, 'Preview error: ' + e.message)); }
}

/* ---------- steal library drawer ---------- */
function renderStealList() {
  const cat = $('#stealCat').value, list = $('#stealList'), items = STEAL.items.filter(i => !cat || i.cat === cat);
  list.replaceChildren();
  if (!STEAL.items.length) { list.append(el('p', { class: 'muted' }, 'No steal items yet. data/steal.json is filled by the research pass; this list updates automatically.')); return; }
  if (!items.length) { list.append(el('p', { class: 'muted' }, 'Nothing in this category.')); return; }
  items.forEach(i => {
    const has = (P.steals || []).includes(i.id);
    list.append(el('div', { class: 'steal' }, el('p', { class: 'muted' }, el('i', { class: 'cdot', style: `background:${CAT_COLORS[i.cat] || 'var(--muted)'}` }), `${i.game} · ${(STEAL.categories.find(c => c.id === i.cat) || {}).label || i.cat}`),
      el('b', null, i.steal), i.forUs?.[P.id] ? el('p', null, 'For us: ' + i.forUs[P.id]) : null, refChip(i.ref),
      btn(has ? '✓ added' : '＋ add to concept', () => { if (!has) { P.steals = [...(P.steals || []), i.id]; changed(['steals'], { deps: ['steals'] }); renderStealList(); } }, has ? 'btn' : 'btn primary')));
  });
}

/* ---------- exports ---------- */
const mdEsc = s => String(s ?? '').replace(/\|/g, '\\|').replace(/\n/g, ' ');
const tbl = (head, rows) => rows.length ? `| ${head.join(' | ')} |\n|${head.map(() => '---').join('|')}|\n` + rows.map(r => `| ${r.map(mdEsc).join(' | ')} |`).join('\n') + '\n' : '_None yet._\n';
const ul = a => (a || []).filter(x => String(x || '').trim()).length ? a.filter(x => String(x || '').trim()).map(x => `- ${x}`).join('\n') + '\n' : '_None yet._\n';
function toMarkdown(p) {
  const cl = checklist(p), mm = p.monetizationMock || {}, srr = p.skillRpsRng || {}, b = p.board || {}, x = p.xray || {};
  const steals = (p.steals || []).map(id => STEAL.items.find(i => i.id === id)).filter(Boolean);
  const I = p.interactions || {}, E = (I.elements || []).filter(Boolean);
  const out = [];
  out.push(`# ${p.name || 'Untitled concept'}: Game Design Document\n`, `*Exported from the GameDevelopHer Concept Studio on ${new Date().toISOString().slice(0, 10)}. Proposal ${p.id}.*\n`);
  out.push('## 0. Document control\n', tbl(['Field', 'Value'], [['Working title', p.name], ['Proposal', p.id], ['Core', p.core], ['Version', 'Studio export'], ['Team roles', 'Producer + game designer · Developer + tech art · 2D artists']]));
  out.push('## 1. Vision and pillars\n', `**Pitch:** ${p.pitch || '_TBD_'}\n\n**Fantasy:** ${p.fantasy || '_TBD_'}\n\n**What makes it unique:** ${p.twist || '_TBD_'}\n\n**Values (rank 1–10):**\n\n`, tbl(['Value', 'Rank'], Object.entries(p.values || {})));
  out.push('## 2. Target player and platform\n', `Casual mobile players. Unity, Android APK, 2-week build. Board ${b.reflow ? 'reflows for portrait and landscape' : 'does not reflow yet'}.\n`);
  out.push('## 3. Core rules\n', `**Touch verbs (${(p.verbs || []).length}):** ${(p.verbs || []).join(' · ') || '_TBD_'}\n\n**Mechanics:**\n\n`, tbl(['#', 'Mechanic', 'How it works'], (p.mechanics || []).map((m, i) => [i + 1, m.name, m.desc])),
    '\n**Loops:**\n\n', tbl(['Scale', 'Challenge', 'Action', 'Reward'], (p.loops || []).map(l => [l.scale, l.challenge, l.action, l.reward])), `\n**Skill / RPS / RNG:** ${srr.skill ?? '?'} / ${srr.rps ?? '?'} / ${srr.rng ?? '?'}\n`);
  out.push('## 4. Board and level geometry\n', `${b.cols || '?'} × ${b.rows || '?'} board · square: ${b.square ? 'yes' : 'no'} · reflow: ${b.reflow ? 'yes' : 'no'}\n`);
  out.push('## 5. Power-ups (specials)\n', tbl(['Tool', 'Effect'], (p.tools || []).map(t => [t.name, t.desc])));
  out.push('## 6. Blockers and goal items\n', ul(p.obstacles));
  const mx = p.obstacleToolMatrix || {}, toolNames = (p.tools || []).map(t => t.name).filter(Boolean);
  if (Object.keys(mx).length && toolNames.length) out.push('\n**Obstacles × tools:**\n\n', tbl(['Obstacle', ...toolNames], Object.entries(mx).map(([o, row]) => [o, ...toolNames.map(t => (row || {})[t] || '-')])));
  out.push('## 7. Goal types\n', tbl(['Level', 'Win', 'Lose'], (p.levels || []).map(l => [l.name, l.winCondition, l.loseCondition])));
  out.push('## 8. Level design and difficulty curve\n', p.endless ? 'Endless mode.\n\n' : '', tbl(['Level', 'Description', 'Teaches'], (p.levels || []).map(l => [l.name, l.desc, l.teaches])));
  out.push('## 9. Tuning and testing\n', 'Mechanic X-ray (input → lookup → action → mechanic → receivers → systems):\n\n',
    tbl(['Input', 'Lookup', 'Action', 'Mechanic', 'Receivers', 'Systems', 'fx'], (x.rows || []).flatMap(r => (r.branches || []).map(br => [r.input, r.ctx || '-', (br.blocked ? '✗ ' : '') + br.action, br.mech || '', br.recv || '', (br.sys || []).filter(Boolean).join(' + '), br.fx || '']))));
  out.push('## 10. Economy\n', `**Currencies:** ${(mm.currencies || []).join(', ') || '_TBD_'}\n`);
  out.push('## 11. Meta layer\n', ((p.loops || []).filter(l => /day|week|meta/i.test(l.scale || '')).map(l => `${l.challenge} → ${l.action} → ${l.reward}`).join('\n\n') || '_TBD_') + '\n');
  out.push('## 12. Live-ops (post-launch)\n', 'Out of scope for the 2-week build.\n');
  out.push('## 13. Screens and UX flow\n', tbl(['Screen', 'Type', 'Holds'], (p.screens || []).map(s => [s.name, s.isMenu ? 'Menu' : s.isPopup ? 'Pop-up' : 'Screen', s.desc])),
    '\n**Pop-ups:**\n\n', tbl(['Pop-up', 'Trigger', 'Offer'], (p.popups || []).map(s => [s.name, s.trigger, s.offer])));
  out.push('## 14. Monetization\n', tbl(['Moment', 'Offer'], (mm.moments || []).map(m => [m.moment, m.offer])), mm.notes ? `\n${mm.notes}\n` : '');
  out.push('## 15. Analytics and KPIs\n', 'Playtest metrics: first-try win rate per level, average energy/moves left, where players quit.\n');
  out.push('## 16. Art and audio direction\n', '**Art list:**\n\n', ul(p.artList), '\n**Sound events:**\n\n', tbl(['Event', 'Sound'], (p.sound || []).map(s => [s.event, s.desc])));
  out.push('## 17. Scope and milestones\n', '**Cut for scope (in order):**\n\n', ul(p.cutForScope));
  out.push('## Side suggestions (not in scope)\n', tbl(['Idea', 'Description', 'Status'], (p.sideSuggestions || []).map(x => [x.name, x.desc, x.status])));
  out.push('## Brief checklist\n', cl.map(c => `- [${c.ok ? 'x' : ' '}] ${c.label}${c.ok ? '' : ' — ' + c.hint}`).join('\n') + '\n');
  out.push('## Uniqueness: interaction matrix\n', E.length ? tbl(['×', ...E], E.map((a, i) => [a, ...E.map((bb, j) => j < i ? '·' : ((I.cells || {})[`${a}|${bb}`] ?? (I.cells || {})[`${bb}|${a}`] ?? '') || 'none')])) + `\n${interactionCount(p)} distinct interactions.\n` : '_No elements yet._\n');
  out.push('## What we steal\n', steals.length ? steals.map(s => `- **${s.steal}** (${s.game}, ${s.cat})${s.forUs?.[p.id] ? ': ' + s.forUs[p.id] : ''}. Reference: ${s.ref?.label || s.ref?.type || ''} ${refLink(s.ref) || ''} _(verified: ${s.ref?.verified || 'unverified'})_`).join('\n') + '\n' : '_Nothing attached yet._\n');
  out.push('## References\n', tbl(['Game', 'Borrow', 'Change'], (p.references || []).map(r => [r.name, r.borrow, r.change])));
  return out.join('\n');
}
function download(name, text, type) {
  const a = el('a', { href: URL.createObjectURL(new Blob([text], { type })), download: name }); document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
}
const slug = s => String(s || 'concept').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'concept';
async function copy(text) { try { await navigator.clipboard.writeText(text); return true; } catch (e) { return false; } }
function shareLink() {
  const raw = JSON.stringify(P);
  const LZ = window.LZString;
  const hash = LZ ? 'c=' + LZ.compressToEncodedURIComponent(raw) : 'j=' + btoa(unescape(encodeURIComponent(raw))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  return location.origin + location.pathname + '#' + hash;
}
function fromHash() {
  const h = location.hash.slice(1);
  try {
    if (h.startsWith('c=') && window.LZString) return JSON.parse(window.LZString.decompressFromEncodedURIComponent(h.slice(2)));
    if (h.startsWith('j=')) { let b = h.slice(2).replace(/-/g, '+').replace(/_/g, '/'); while (b.length % 4) b += '='; return JSON.parse(decodeURIComponent(escape(atob(b)))); }
  } catch (e) { console.error('bad share link', e); status('That share link could not be read.'); }
  return null;
}

/* ---------- picker / loading ---------- */
function fillPicker() {
  const s = $('#pick'); s.replaceChildren();
  const og1 = el('optgroup', { label: 'Our proposals' }); PROPS.proposals.forEach(p => og1.append(new Option(`${p.id} · ${p.name}${p.status === 'focus' ? ' ★' : ''}`, p.id))); s.append(og1);
  const cs = customs(); if (cs.length) { const og2 = el('optgroup', { label: 'My concepts (this browser)' }); cs.forEach(c => og2.append(new Option(c.name || c.id, c.id))); s.append(og2); }
  s.append(new Option('＋ New blank concept', 'new'));
  const og3 = el('optgroup', { label: "＋ Fork a market game's X-ray" });
  GAMES.filter(g => !g.custom && (g.rows || []).length && !g.concept).forEach(g => og3.append(new Option(g.tab, 'fork:' + g.key))); s.append(og3);
  s.value = id || 'D';
}
function load(newId, data) {
  id = newId;
  P = data || store.get(KEY(id), null) || (ORIG[id] ? clone(ORIG[id]) : null);
  if (!P) { P = blank(id); }
  P.id = P.id || id;
  const fromInbox = inbox.take(id);
  if (fromInbox.length) { P.steals = [...new Set([...(P.steals || []), ...fromInbox])]; status(`${fromInbox.length} idea(s) from the Steal board added.`); save(); }
  else status(store.get(KEY(id), null) ? 'Loaded your saved edits' : ORIG[id] ? 'Original proposal' : 'New concept');
  if (!ORIG[id]) remember(P);
  fillPicker(); renderForm(); renderCheck(); renderUniqSide(); renderPreview(); renderStealList();
  if (!location.hash.startsWith('#c=') && !location.hash.startsWith('#j=')) history.replaceState(null, '', '#p=' + encodeURIComponent(id));
}

async function boot() {
  const [props, games, steal] = await Promise.all([json('data/proposals.json', { proposals: [] }), json('data/games.json', { groups: [] }), json('data/steal.json', { categories: [], items: [] })]);
  PROPS = props; PROPS.proposals = PROPS.proposals || []; PROPS.proposals.forEach(p => { ORIG[p.id] = p; });
  GAMES = games.groups.flatMap(g => g.games || []);
  STEAL = { categories: steal.categories || [], items: steal.items || [] };
  STEAL.categories.forEach(c => $('#stealCat').append(new Option(c.label, c.id)));
  $('#stealCat').onchange = renderStealList;
  const shared = fromHash();
  if (shared) { const nid = 'S' + Date.now().toString(36); shared.id = nid; shared.key = 'concept-' + nid; shared.name = (shared.name || 'Shared concept'); store.set(KEY(nid), shared); remember(shared); load(nid, shared); status('Loaded from a share link (saved as a new concept)'); return; }
  const first = PROPS.proposals.find(p => p.status === 'focus')?.id || PROPS.proposals[0]?.id || 'D';
  const want = decodeURIComponent((location.hash.match(/p=([^&]+)/) || [])[1] || first);
  load(ORIG[want] || customs().some(c => c.id === want) ? want : first);
}

/* ---------- toolbar ---------- */
$('#pick').onchange = e => {
  const v = e.target.value;
  if (v === 'new') { const nid = 'N' + Date.now().toString(36); const p = blank(nid); store.set(KEY(nid), p); load(nid, p); return; }
  if (v.startsWith('fork:')) { const g = GAMES.find(x => x.key === v.slice(5)); const p = forkOf(g); store.set(KEY(p.id), p); load(p.id, p); return; }
  load(v);
};
$('#btnReset').onclick = () => {
  if (!confirm(ORIG[id] ? `Reset ${P.name} to the original proposal? Your edits in this browser are lost.` : `Delete "${P.name}" from this browser?`)) return;
  store.del(KEY(id));
  if (ORIG[id]) load(id, clone(ORIG[id])); else { store.set(CUSTOM_LIST, customs().filter(c => c.id !== id)); load(PROPS.proposals.find(p => p.status === 'focus')?.id || PROPS.proposals[0]?.id || 'D'); }
  status('Reset');
};
$('#btnMd').onclick = () => { download(`${slug(P.name)}-gdd.md`, toMarkdown(P), 'text/markdown'); status('GDD downloaded'); };
$('#btnJson').onclick = () => { download(`${slug(P.name)}.json`, JSON.stringify(P, null, 1), 'application/json'); status('JSON downloaded'); };
$('#btnShare').onclick = async () => {
  const url = shareLink(); $('#shareBox').hidden = false; $('#shareUrl').value = url; $('#shareUrl').select();
  status(await copy(url) ? `Share link copied (${url.length} chars)` : 'Copy the link from the box below');
};
$('#btnSubmit').onclick = async () => {
  const all = clone(PROPS); const i = all.proposals.findIndex(p => p.id === P.id);
  if (i >= 0) all.proposals[i] = P; else all.proposals.push(P);
  const ok = await copy(JSON.stringify(all, null, 1));
  status(ok ? 'Full proposals.json copied: paste it over the file on GitHub and commit.' : 'Clipboard blocked: use ⬇ JSON instead.');
  window.open('https://github.com/Yana205/gdh-mobile-research/edit/main/data/proposals.json', '_blank', 'noopener');
};
const drawer = $('#drawer');
$('#btnSteal').onclick = () => { drawer.hidden = !drawer.hidden; $('#btnSteal').setAttribute('aria-expanded', String(!drawer.hidden)); if (!drawer.hidden) { renderStealList(); $('#drawerClose').focus(); } };
$('#drawerClose').onclick = () => { drawer.hidden = true; $('#btnSteal').setAttribute('aria-expanded', 'false'); $('#btnSteal').focus(); };
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !drawer.hidden) $('#drawerClose').click(); });
$('#checkBar').onclick = () => { const c = $('#check'); const open = !c.classList.toggle('collapsed'); $('#checkBar').setAttribute('aria-expanded', String(open)); };
if (matchMedia('(max-width: 959px)').matches) { $('#check').classList.add('collapsed'); $('#checkBar').setAttribute('aria-expanded', 'false'); }
const lb = $('#lightbox'); $('#lbClose').onclick = () => lb.close();
addEventListener('hashchange', () => {
  if (/^#[cj]=/.test(location.hash)) { boot(); return; }
  const want = decodeURIComponent((location.hash.match(/p=([^&]+)/) || [])[1] || '');
  if (want && want !== id && (ORIG[want] || customs().some(c => c.id === want))) load(want);
});

window.__studio = { get state() { return P; }, toMarkdown: () => toMarkdown(P), shareLink, load };
boot().catch(e => { console.error(e); $('#form').textContent = 'Could not start the Studio: ' + e.message; });
})();
