/* One shared top navigation for every page (index, steal, studio, gdd, report, sources, egg-watch).
   Two groups: our game (Egg Watch) and market research. Current page is highlighted; collapses to a
   menu button under 720px. Also owns the colour-theme toggle. Edit the NAV list to change the menu. */
(() => {
'use strict';
const NAV = [
  { label: 'Our game · Egg Watch', links: [
    { href: 'egg-watch.html', text: 'GDD overview' },
    { href: 'play/egg-watch/', text: '▶ Play', cls: 'play' },
    { href: 'egg-watch.html#level-1-deconstructed', text: 'Level 1 deconstructed', sub: true },
    { href: 'egg-watch.html#tdd-technical-design', text: 'TDD (tech design)', sub: true },
    { href: 'studio.html', text: 'Edit in Studio' }] },
  { label: 'Market research', links: [
    { href: 'index.html', text: 'Game X-rays', count: true },
    { href: 'steal.html', text: 'What to steal' },
    { href: 'report.html', text: 'Research report' },
    { href: 'gdd.html', text: 'Match-3 GDD template' },
    { href: 'sources.html', text: 'Sources' }] },
];
const page = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
const el = (tag, attrs, ...kids) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(attrs || {})) { if (v == null || v === false) continue; if (k === 'class') e.className = v; else if (k.startsWith('on')) e[k] = v; else e.setAttribute(k, v); } kids.flat().forEach(k => k != null && e.append(k)); return e; };

/* theme: auto → light → dark, stored per browser */
const THEMES = ['auto', 'light', 'dark'];
const getTheme = () => { try { return localStorage.getItem('gdh-theme') || 'auto'; } catch (e) { return 'auto'; } };
function applyTheme(t) { if (t === 'auto') delete document.documentElement.dataset.theme; else document.documentElement.dataset.theme = t; }
applyTheme(getTheme());

const menuId = 'sitenav-menu';
const groups = NAV.map((g, gi) => el('div', { class: 'navgrp', role: 'group', 'aria-labelledby': 'navlab' + gi },
  el('span', { class: 'navlab', id: 'navlab' + gi }, g.label),
  el('ul', null, g.links.map(l => {
    const file = l.href.split('#')[0].toLowerCase();
    const here = !l.sub && file === page;
    const a = el('a', { href: l.href, class: [l.cls, here ? 'here' : null].filter(Boolean).join(' ') || null, 'aria-current': here ? 'page' : null }, l.text);
    if (l.count) a.append(el('small', { class: 'navcount' }, '15'));
    return el('li', null, a);
  }))));
const themeBtn = el('button', { class: 'navtheme', type: 'button', 'aria-label': 'Colour theme' });
const setThemeLabel = t => { themeBtn.textContent = '◐ ' + t; themeBtn.title = 'Colour theme: ' + t + ' (click to change)'; };
setThemeLabel(getTheme());
themeBtn.onclick = () => { const t = THEMES[(THEMES.indexOf(getTheme()) + 1) % 3]; try { localStorage.setItem('gdh-theme', t); } catch (e) { /* private mode */ } applyTheme(t); setThemeLabel(t); };
const toggle = el('button', { class: 'navtoggle', type: 'button', 'aria-expanded': 'false', 'aria-controls': menuId }, '☰ Menu');
const menu = el('div', { class: 'navmenu', id: menuId }, groups, themeBtn);
const bar = el('header', { class: 'sitenav', role: 'banner' },
  el('div', { class: 'wrap navin' },
    el('a', { class: 'navbrand', href: 'index.html' }, el('b', null, 'GameDevelopHer'), '\u00a0· Match & Merge X-ray'),
    toggle, menu));
toggle.onclick = () => { const open = bar.classList.toggle('open'); toggle.setAttribute('aria-expanded', String(open)); toggle.textContent = open ? '✕ Close' : '☰ Menu'; };
document.addEventListener('keydown', e => { if (e.key === 'Escape' && bar.classList.contains('open')) { toggle.click(); toggle.focus(); } });
const skip = document.querySelector('.skip');
const main = document.querySelector('main');
if (!skip && main) { if (!main.id) main.id = 'main'; main.tabIndex = -1; document.body.prepend(el('a', { class: 'skip', href: '#' + main.id }, 'Skip to content')); }
(document.querySelector('.skip') || document.body.firstChild).after(bar);

// live count of market games for the "Game X-rays" link
fetch('data/games.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() : null).then(d => {
  if (!d) return; const n = d.groups.filter(g => !g.source).reduce((a, g) => a + (g.games || []).length, 0);
  bar.querySelectorAll('.navcount').forEach(s => { s.textContent = String(n); s.title = n + ' hit games'; });
}).catch(() => {});
})();
