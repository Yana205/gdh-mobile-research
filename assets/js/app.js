/* Match & Merge X-ray — page shell: genre filter, glance cards, in-place X-ray detail, deep links, lightbox. */
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const h = (tag, attrs, ...kids) => {
  const e = document.createElement(tag);
  if (attrs) for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k === 'class') e.className = v; else if (k === 'html') e.innerHTML = v; else if (k.startsWith('on')) e[k] = v; else e.setAttribute(k, v === true ? '' : v);
  }
  kids.flat(Infinity).forEach(k => { if (k != null && k !== false) e.append(k.nodeType ? k : document.createTextNode(k)); });
  return e;
};
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const ytId = u => { try { const x = new URL(u); if (x.hostname.includes('youtu.be')) return x.pathname.slice(1); if (x.hostname.includes('youtube.com')) return x.searchParams.get('v') || (x.pathname.match(/\/(shorts|embed)\/([\w-]+)/) || [])[2] || null; } catch (e) { /* bad url */ } return null; };
const safeUrl = u => { if (!u || typeof u !== 'string') return null; try { const x = new URL(u, location.href); return /^https?:$/.test(x.protocol) ? x.href : null; } catch (e) { return null; } };
const ICON = {
  ios: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M16.4 12.6c0-2.4 2-3.6 2.1-3.7-1.1-1.7-2.9-1.9-3.5-1.9-1.5-.2-2.9.9-3.7.9-.8 0-1.9-.9-3.2-.8-1.6 0-3.2 1-4 2.5-1.7 3-.4 7.4 1.2 9.8.8 1.2 1.8 2.5 3 2.4 1.2 0 1.7-.8 3.1-.8s1.9.8 3.2.8c1.3 0 2.1-1.2 2.9-2.4.9-1.4 1.3-2.7 1.3-2.8-.1 0-2.4-.9-2.4-4M14 5.3c.7-.8 1.1-1.9 1-3-1 0-2.1.7-2.8 1.5-.6.7-1.2 1.8-1 2.9 1.1.1 2.1-.6 2.8-1.4"/></svg>',
  android: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 2.5v19l10-9.5zM15.3 13.2l2.6 2.5-11 6.3zM15.3 10.8 6.9 2l11 6.3zM19 9.1l2.4 1.4c.8.5.8 1.6 0 2l-2.4 1.4-2.8-2.4z"/></svg>',
};

let DATA, GAMES = [], open = null, filter = 'all', STEAL = { categories: [], items: [] }, PROPS = null;

/* ---------- theme ---------- */
const themeBtn = $('#themeBtn'), THEMES = ['auto', 'light', 'dark'];
function applyTheme(t) { if (t === 'auto') delete document.documentElement.dataset.theme; else document.documentElement.dataset.theme = t; themeBtn.textContent = '◐ Theme: ' + t; }
let theme = localStorage.getItem('gdh-theme') || 'auto'; applyTheme(theme);
themeBtn.onclick = () => { theme = THEMES[(THEMES.indexOf(theme) + 1) % 3]; localStorage.setItem('gdh-theme', theme); applyTheme(theme); };

/* ---------- lightbox ---------- */
const lb = $('#lightbox'), lbImg = $('#lbImg');
function showShot(src, alt) { lbImg.src = src; lbImg.alt = alt || ''; if (lb.showModal) lb.showModal(); else lb.setAttribute('open', ''); }
$('#lbClose').onclick = () => lb.close();
lb.addEventListener('click', e => { if (e.target === lb) lb.close(); });

/* ---------- glance ---------- */
function studioOf(g) { return g.glance?.studio || (g.studio || '').split('·')[0].trim(); }
function genreOf(g, grp) { const s = (g.studio || '').split('·'); return s[1] ? s[1].trim() : grp.label; }
function vidList(g) {
  const out = [...(g.vids || [])];
  const v = g.glance?.video; if (v?.u && !out.some(x => x.u === v.u)) out.unshift({ t: v.t || 'Gameplay video', s: 'YouTube', u: v.u });
  return out.filter(v => safeUrl(v.u));
}
function vidLinks(list) {
  return h('div', { class: 'vids' }, list.map(x => h('a', { class: 'vid', href: x.u, target: '_blank', rel: 'noopener' },
    h('span', { class: 'ic' + (x.doc ? ' doc' : ''), 'aria-hidden': 'true' }, x.doc ? '↗' : '▶'), h('span', { class: 't' }, x.t), h('span', { class: 's' }, x.s || ''))));
}
function mediaBlock(g) {
  const gl = g.glance || {};
  if (gl.gif && safeUrl(gl.gif)) return h('figure', { class: 'media', style: 'margin:0' }, h('img', { src: gl.gif, alt: `${g.tab} gameplay loop`, loading: 'lazy', decoding: 'async', onerror: e => { const f = e.target.closest('.media'); f.classList.add('ph'); f.replaceChildren('gameplay clip unavailable'); } }));
  const v = vidList(g).find(x => ytId(x.u));
  if (v) { const id = ytId(v.u); return h('a', { class: 'media', href: v.u, target: '_blank', rel: 'noopener', 'aria-label': `Watch ${g.tab}: ${v.t} on YouTube` },
    h('img', { src: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`, alt: '', loading: 'lazy', decoding: 'async', onerror: e => { e.target.remove(); } }), h('span', { class: 'play' }, h('span', null, '▶')), h('span', { class: 'lab' }, v.t)); }
  return h('div', { class: 'media ph' }, 'gameplay clip coming soon');
}
function shotStrip(g) {
  const shots = (g.glance?.shots || []).map(safeUrl).filter(Boolean);
  const strip = h('div', { class: 'shots', role: 'list', 'aria-label': `${g.tab} screenshots` });
  const placeholders = () => { for (let i = 0; i < 3; i++) strip.append(h('div', { class: 'shot ph', role: 'listitem' }, 'screenshot coming soon')); };
  if (!shots.length) placeholders();
  // a broken screenshot URL hides its frame; if every one fails, the placeholders come back
  const broken = btn => { btn.remove(); if (!strip.querySelector('.shot')) placeholders(); };
  shots.forEach((s, i) => { const btn = h('button', { class: 'shot', type: 'button', role: 'listitem', 'aria-label': `Enlarge screenshot ${i + 1} of ${g.tab}`, onclick: () => showShot(s, `${g.tab} screenshot ${i + 1}`) });
    btn.append(h('img', { src: s, alt: `${g.tab} screenshot ${i + 1}`, loading: 'lazy', decoding: 'async', referrerpolicy: 'no-referrer', onerror: () => broken(btn) })); strip.append(btn); });
  return strip;
}
function storeButtons(g) {
  const st = g.glance?.stores || {};
  const one = (k, label) => { const u = safeUrl(st[k]); return u ? h('a', { class: 'store', href: u, target: '_blank', rel: 'noopener', html: `${ICON[k]}<span>${label}</span>` }) : h('span', { class: 'store off', title: 'Store link not added yet', html: `${ICON[k]}<span>${label}</span>` }); };
  return h('div', { class: 'stores' }, one('ios', 'App Store'), one('android', 'Google Play'));
}
function pitchList(p) {
  const dl = h('dl', { class: 'pitchbox' });
  [['Idea', 'oneLiner'], ['Twist', 'twist'], ['Booster', 'booster'], ['Goal', 'goal'], ['Art', 'art']].forEach(([l, k]) => { if (p[k]) dl.append(h('dt', null, l), h('dd', null, p[k])); });
  return dl;
}
function glanceView(g, grp) {
  const gl = g.glance || {};
  const box = h('div', { class: 'glance' });
  if (!g.concept) box.append(storeButtons(g));
  const why = gl.why?.length ? gl.why : g.takes || [];
  if (g.concept && g.pitch) box.append(h('div', null, h('p', { class: 'subh' }, 'The pitch'), pitchList(g.pitch)));
  else if (why.length) box.append(h('div', null, h('p', { class: 'subh' }, gl.why?.length ? 'Why it works' : 'Why it works · mechanics we take'), h('ul', { class: 'why' }, why.slice(0, 3).map(w => h('li', null, w)))));
  if (!g.concept) {
    const stats = (gl.stats || []).slice(0, 3);
    box.append(stats.length ? h('div', { class: 'stats' }, stats.map(s => h('div', { class: 'stat' }, h('b', null, s.value), h('span', null, s.label)))) : h('p', { class: 'muted', style: 'margin:0;font-size:13px' }, 'Key stats: research in progress.'));
    box.append(shotStrip(g));
  }
  box.append(mediaBlock(g));
  const vids = vidList(g); if (vids.length) box.append(h('div', null, h('p', { class: 'subh' }, g.vidsLabel || (g.concept ? 'Inspired by' : 'Watch it played')), vidLinks(vids)));
  box.append(stealLine(g));
  box.append(h('button', { class: 'xbtn', type: 'button', 'aria-expanded': 'false', onclick: () => go(g.key) }, g.playable ? 'Play + X-ray ▸' : 'Open X-ray ▸'));
  return box;
}
/* ---------- what to steal ---------- */
const catLabel = id => (STEAL.categories.find(c => c.id === id) || {}).label || id;
function stealsFor(g) {
  const items = STEAL.items || [];
  if (g.proposal) { const ids = new Set(g.proposal.steals || []); return items.filter(i => ids.has(i.id)); }
  return items.filter(i => i.game === g.key);
}
function stealLine(g) {
  const list = stealsFor(g), cats = [...new Set(list.map(i => i.cat))];
  return h('a', { class: 'stealline' + (list.length ? '' : ' none'), href: 'steal.html' + (g.proposal ? '' : '#game=' + g.key), title: 'What to steal from this game' },
    h('b', null, 'Steal: '), list.length ? `${list.length} idea${list.length === 1 ? '' : 's'}` : 'no ideas yet',
    cats.map(c => h('i', { class: 'cdot', style: `background:${GDH.CAT_COLORS[c] || 'var(--muted)'}`, title: catLabel(c) })));
}
function stealView(g) {
  const list = stealsFor(g);
  if (!list.length) return h('div', null, todo(g.proposal ? 'No steals attached yet. Add some in the Studio or from the Steal board.' : 'No "what to steal" items for this game yet: coming in the next research pass.'), h('a', { href: 'steal.html' }, 'Open the Steal board ↗'));
  const box = h('div', { class: 'steals' });
  STEAL.categories.forEach(cat => {
    const items = list.filter(i => i.cat === cat.id); if (!items.length) return;
    box.append(h('h4', { class: 'subh' }, h('i', { class: 'cdot', style: `background:${GDH.CAT_COLORS[cat.id] || 'var(--muted)'}` }), cat.label));
    items.forEach(i => box.append(h('div', { class: 'steal' }, h('b', null, i.steal), i.why ? h('p', null, i.why) : null,
      i.forUs ? h('p', { class: 'forus' }, Object.entries(i.forUs).filter(([, v]) => v).map(([k, v]) => h('span', null, h('b', null, k + ': '), v + ' '))) : null,
      GDH.refChip(i.ref, { onShot: showShot }))));
  });
  return box;
}

/* ---------- proposal cards ---------- */
const STATUS = { recommended: 'Recommended', 'earlier-pick': 'Earlier pick', fallback: 'Low-risk fallback', 'art-light': 'Art-light option' };
function proposalGlance(g) {
  const p = g.proposal, box = h('div', { class: 'glance' });
  box.append(h('p', { class: 'pitch' }, p.pitch || ''));
  if (p.verbs?.length) box.append(h('div', null, h('p', { class: 'subh' }, `Verbs (${p.verbs.length})`), h('div', { class: 'takes' }, p.verbs.map(v => h('span', { class: 'chip verb' }, v)))));
  if (p.mechanics?.length) box.append(h('div', null, h('p', { class: 'subh' }, `${p.mechanics.length} mechanics`), h('ol', { class: 'mechs' }, p.mechanics.map(m => h('li', null, h('b', null, m.name), ' ', h('span', { class: 'muted' }, m.desc))))));
  if (p.twist) box.append(h('div', null, h('p', { class: 'subh' }, 'What makes it unique'), h('p', { class: 'twist' }, p.twist)));
  if (p.loops?.length) box.append(h('div', null, h('p', { class: 'subh' }, 'Loops'), h('dl', { class: 'loops' }, p.loops.map(l => [h('dt', null, l.scale), h('dd', null, `${l.challenge} → ${l.action} → ${l.reward}`)]))));
  const cl = GDH.checklist(p), ok = cl.filter(c => c.ok).length;
  box.append(h('div', null, h('p', { class: 'subh' }, `Brief checklist · ${ok}/${cl.length}`), h('div', { class: 'brief' }, cl.map(c => h('span', { class: 'bc ' + (c.ok ? 'ok' : 'no'), title: c.ok ? c.label : c.hint }, (c.ok ? '✓ ' : '✗ ') + c.label)))));
  if (p.references?.length) box.append(h('div', null, h('p', { class: 'subh' }, 'References'), h('ul', { class: 'refs' }, p.references.map(r => {
    const onSite = r.gameKey && GAMES.some(x => x.key === r.gameKey);
    return h('li', null, onSite ? h('a', { href: '#' + r.gameKey }, r.name) : h('b', null, r.name), r.borrow ? ` · borrow: ${r.borrow}` : '', r.change ? ` · change: ${r.change}` : '');
  }))));
  box.append(stealLine(g));
  const vids = vidList(g); if (vids.length) box.append(h('div', null, h('p', { class: 'subh' }, g.vidsLabel || 'Our artifacts'), vidLinks(vids)));
  box.append(h('div', { class: 'btnrow' },
    h('button', { class: 'xbtn', type: 'button', 'aria-expanded': 'false', onclick: () => go(g.key) }, 'Open X-ray ▸'),
    h('a', { class: 'xbtn alt', href: 'studio.html#p=' + encodeURIComponent(p.id) }, 'Edit in Studio ▸')));
  if (p.gddUrl) box.lastChild.append(h('a', { class: 'xbtn alt', href: p.gddUrl }, '📄 Full GDD'));
  if (p.playUrl) box.lastChild.append(h('a', { class: 'xbtn', href: p.playUrl }, '▶ Play prototype'));
  return box;
}

function card(g, grp) {
  const meta = [studioOf(g), g.glance?.launched].filter(Boolean).join(' · ');
  const c = h('article', { class: 'gcard' + (g.concept ? ' concept' : '') + (g.proposal?.status === 'focus' ? ' focus' : ''), id: g.key, 'data-key': g.key, 'aria-labelledby': 't-' + g.key },
    h('div', { class: 'ghead' },
      h('div', { class: 'tt' },
        h('h3', { id: 't-' + g.key, tabindex: '-1' }, g.tab),
        h('div', { class: 'meta' }, g.proposal ? `GameDevelopHer · ${g.proposal.core || 'proposal'}` : g.concept ? 'GameDevelopHer concept' : meta),
        h('span', { class: 'genre' }, genreOf(g, grp)),
        g.new ? h('span', { class: 'badge-new' }, 'New') : null,
        g.playable ? h('span', { class: 'badge-play' }, 'Playable prototype') : null,
        g.proposal ? h('span', { class: 'badge-prop' }, 'Our proposal ' + (g.proposal.id || '')) : null,
        g.proposal?.status === 'focus' ? h('span', { class: 'badge-focus' }, '★ Focus') : null,
        g.proposal && STATUS[g.proposal.status] ? h('span', { class: 'badge-play' }, STATUS[g.proposal.status]) : null,
        g.concept && !g.proposal ? h('span', { class: 'badge-concept' }, 'Original idea · not a market game') : null)),
    g.proposal ? proposalGlance(g) : glanceView(g, grp));
  return c;
}

/* ---------- detail ---------- */
const TABS = [['flow', 'Core loop flow'], ['rules', 'Rules'], ['screens', 'Screens'], ['money', 'Monetization'], ['steal', 'What to steal'], ['sources', 'Sources']];
const todo = t => h('p', { class: 'todo' }, t || 'Not researched yet: coming in the next research pass.');
function tabBody(id, g) {
  const d = g.details || {};
  if (id === 'flow') {
    if (d.flow?.length) return h('ol', { class: 'flow' }, d.flow.map(s => h('li', null, s)));
    const tour = (g._tour || g.tour || []).map(t => t[2]).filter(Boolean);
    return h('div', null, todo('Core loop write-up coming soon. Meanwhile, these are the walk-through steps of the X-ray above:'), tour.length ? h('ol', { class: 'flow' }, tour.map(s => h('li', null, s))) : null);
  }
  if (id === 'rules') {
    if (d.rules?.length) return h('ul', null, d.rules.map(s => h('li', null, s)));
    return h('div', null, todo('Rules write-up coming soon. What the X-ray models, input by input:'),
      h('ul', null, (g._rows || g.rows || []).map(r => h('li', null, h('b', null, r.input + (r.ctx ? ` (${r.ctx})` : '') + ': '), r.branches.map(b => b.action).join(' · ')))));
  }
  if (id === 'screens') return d.screens?.length ? h('div', { class: 'screens' }, d.screens.map(s => h('div', null, h('b', null, s.name), s.desc))) : todo();
  if (id === 'money') {
    const m = d.monetization || {}, rows = [['Currencies', m.currencies], ['In-app purchases', m.iap], ['Ads', m.ads], ['Sinks', m.sinks], ['Live ops', m.liveops], ['Social', m.social]];
    if (!rows.some(([, v]) => Array.isArray(v) ? v.length : v)) return todo();
    const dl = h('dl', { class: 'kv' });
    rows.forEach(([l, v]) => { const empty = Array.isArray(v) ? !v.length : !v; dl.append(h('dt', null, l), h('dd', null, empty ? h('span', { class: 'todo' }, '—') : Array.isArray(v) ? v.join(' · ') : v)); });
    return dl;
  }
  if (id === 'steal') return stealView(g);
  if (id === 'sources') {
    const list = [...(g.sources || []).map(s => ({ t: s.t, u: s.u, s: 'source' })), ...vidList(g)].filter(x => safeUrl(x.u));
    const refs = g.proposal?.references?.length ? h('ul', { class: 'refs' }, g.proposal.references.map(r => h('li', null, r.gameKey && GAMES.some(x => x.key === r.gameKey) ? h('a', { href: '#' + r.gameKey }, r.name) : h('b', null, r.name), r.borrow ? ` · borrow: ${r.borrow}` : '', r.change ? ` · change: ${r.change}` : ''))) : null;
    return list.length || refs ? h('div', null, refs, list.length ? vidLinks(list) : null) : todo('No sources yet.');
  }
}
function tabsView(g) {
  const wrap = h('div'), bar = h('div', { class: 'tabs', role: 'tablist', 'aria-label': `${g.tab} details` }), panel = h('div', { class: 'tabpanel', role: 'tabpanel', tabindex: '0' });
  const btns = TABS.map(([id, label], i) => h('button', { type: 'button', role: 'tab', id: `tab-${g.key}-${id}`, 'aria-selected': i === 0 ? 'true' : 'false', tabindex: i === 0 ? '0' : '-1', onclick: () => sel(i) }, label));
  function sel(i, focus) { btns.forEach((b, k) => { b.setAttribute('aria-selected', String(k === i)); b.tabIndex = k === i ? 0 : -1; }); panel.setAttribute('aria-labelledby', btns[i].id); panel.replaceChildren(tabBody(TABS[i][0], g)); if (focus) btns[i].focus(); }
  bar.addEventListener('keydown', e => { const i = btns.indexOf(document.activeElement); if (i < 0) return; if (e.key === 'ArrowRight') sel((i + 1) % btns.length, true); else if (e.key === 'ArrowLeft') sel((i + btns.length - 1) % btns.length, true); else if (e.key === 'Home') sel(0, true); else if (e.key === 'End') sel(btns.length - 1, true); else return; e.preventDefault(); });
  bar.append(...btns); wrap.append(bar, panel); sel(0); return wrap;
}
function detailView(g) {
  const d = h('div', { class: 'detail' });
  if (g.intro) d.append(h('p', { class: 'lead', html: g.intro }));
  const host = h('div', { class: 'player' }); d.append(host);
  return { el: d, host };
}
const FUN = [['Hook', 'hook'], ['Decision', 'decision'], ['Wow', 'wow'], ['Edge', 'edge'], ['Risk', 'risk']];
function detailRest(g, d) {
  const why = g.glance?.why || [];
  if (g.fun) { const dl = h('dl', { class: 'pitchbox' }); FUN.forEach(([l, k]) => { if (g.fun[k]) dl.append(h('dt', null, l), h('dd', { html: g.fun[k] })); }); d.append(h('div', { class: 'funbox' }, h('p', { class: 'subh' }, "Why it's fun"), dl)); }
  if (g.concept && g.pitch) d.append(h('div', { class: 'funbox' }, h('p', { class: 'subh' }, 'Variant pitch · original idea'), pitchList(g.pitch)));
  else if (why.length) d.append(h('div', { class: 'funbox' }, h('p', { class: 'subh' }, "Why it's fun"), h('ul', { class: 'why' }, why.map(w => h('li', null, w)))));
  if (g.takes?.length) d.append(h('div', { class: 'takes' }, h('span', { class: 'subh', style: 'margin:0' }, 'We take →'), g.takes.map(t => h('span', { class: 'chip' }, t))));
  d.append(tabsView(g));
}

/* ---------- open / close ---------- */
function closeOpen(restoreFocus) {
  if (!open) return;
  const { el, player, detail, closeBtn, key } = open;
  try { player.destroy(); } catch (e) { console.error(e); }
  detail.remove(); closeBtn.remove(); el.classList.remove('open');
  el.querySelector('.xbtn')?.setAttribute('aria-expanded', 'false');
  open = null;
  if (restoreFocus) { el.querySelector('.xbtn')?.focus({ preventScroll: true }); el.scrollIntoView({ block: 'nearest', behavior: reduced ? 'auto' : 'smooth' }); }
  return key;
}
function openGame(key) {
  if (open?.key === key) return;
  closeOpen(false);
  const g = GAMES.find(x => x.key === key), el = g && document.getElementById(key);
  if (!g || !el) return;
  if (filter !== 'all' && el.closest('.group')?.dataset.group !== filter) setFilter('all');
  el.classList.add('open');
  const closeBtn = h('button', { class: 'closebtn', type: 'button', 'aria-label': `Close ${g.tab} X-ray`, onclick: () => go('') }, '✕ Close');
  el.querySelector('.ghead').append(closeBtn);
  const { el: detail, host } = detailView(g); el.append(detail);
  el.querySelector('.xbtn')?.setAttribute('aria-expanded', 'true');
  let player;
  try { player = XR.mount(host, g, { autoplay: !reduced }); g._rows = player.demo.rows; g._tour = player.demo.tour; } catch (e) { console.error(e); host.append(h('p', { class: 'todo' }, 'This X-ray could not start.')); player = { destroy() {} }; }
  detailRest(g, detail);
  open = { key, el, player, detail, closeBtn };
  window.__player = player;
  requestAnimationFrame(() => { el.scrollIntoView({ block: 'start', behavior: reduced ? 'auto' : 'smooth' }); el.querySelector('h3')?.focus({ preventScroll: true }); });
}
function go(key) {
  if (key) { if (location.hash.slice(1) === key) openGame(key); else location.hash = key; }
  else { closeOpen(true); history.replaceState(null, '', location.pathname + location.search); }
}
function route() { const k = decodeURIComponent(location.hash.slice(1)); if (k && GAMES.some(g => g.key === k)) openGame(k); else if (!k) closeOpen(false); }

/* ---------- filter ---------- */
function setFilter(id) {
  filter = id;
  document.querySelectorAll('.chip-f').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.f === id)));
  document.querySelectorAll('.group').forEach(s => { s.hidden = id !== 'all' && s.dataset.group !== id; });
  if (open && open.el.closest('.group').hidden) go('');
}

/* ---------- boot ---------- */
async function boot() {
  const main = $('#groups');
  try { DATA = await (await fetch('data/games.json', { cache: 'no-cache' })).json(); }
  catch (e) { console.error(e); $('#loading').textContent = 'Could not load data/games.json.'; return; }
  [PROPS, STEAL] = await Promise.all([GDH.json('data/proposals.json', { proposals: [] }), GDH.json('data/steal.json', { categories: [], items: [] })]);
  STEAL.categories = STEAL.categories || []; STEAL.items = STEAL.items || [];
  DATA.groups.forEach(grp => { if (grp.source === 'proposals.json') grp.games = (PROPS.proposals || []).map(GDH.proposalToGame); });
  $('#loading').remove();
  const chips = $('#chips');
  const chip = (id, label, n) => h('button', { class: 'chip-f', type: 'button', 'data-f': id, 'aria-pressed': String(id === 'all'), onclick: () => setFilter(id) }, label, n != null ? h('small', null, String(n)) : null);
  chips.append(chip('all', 'All', null));
  DATA.groups.forEach(grp => {
    grp.games.forEach(g => { if (grp.concept) g.concept = true; GAMES.push(g); });
    chips.append(chip(grp.id, grp.label, grp.games.length));
    const sec = h('section', { class: 'group' + (grp.concept ? ' concept' : ''), 'data-group': grp.id, 'aria-labelledby': 'g-' + grp.id },
      h('header', null, h('h2', { id: 'g-' + grp.id }, grp.label), grp.blurb ? h('p', null, grp.blurb) : null));
    const grid = h('div', { class: 'grid' });
    if (!grp.games.length) grid.append(h('div', { class: 'empty' }, 'No games here yet. Research in progress.'));
    grp.games.forEach(g => { try { grid.append(card(g, grp)); } catch (e) { console.error(g.key, e); } });
    sec.append(grid); main.append(sec);
  });
  addEventListener('hashchange', route);
  route();
}
boot();
})();
