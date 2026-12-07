/* Steal board: every "what to steal" item, filterable by category, game and proposal. */
(() => {
'use strict';
const { el, json, refChip, inbox, CAT_COLORS } = window.GDH;
const lb = document.getElementById('lightbox'), lbImg = document.getElementById('lbImg');
const showShot = (src, alt) => { lbImg.src = src; lbImg.alt = alt || ''; lb.showModal ? lb.showModal() : lb.setAttribute('open', ''); };
document.getElementById('lbClose').onclick = () => lb.close();
lb.addEventListener('click', e => { if (e.target === lb) lb.close(); });
let cat = 'all';
async function boot() {
  const [steal, games, props] = await Promise.all([json('data/steal.json', { categories: [], items: [] }), json('data/games.json', { groups: [] }), json('data/proposals.json', { proposals: [] })]);
  const names = {}; games.groups.forEach(g => g.games.forEach(x => { names[x.key] = x.tab; })); (props.proposals || []).forEach(p => { names[p.key] = p.name; }); (steal.refGames || []).forEach(g => { if (!names[g.key]) names[g.key] = g.tab + ' (reference)'; });
  const items = steal.items || [], cats = steal.categories || [];
  const catsBox = document.getElementById('cats'), fGame = document.getElementById('fGame'), fFor = document.getElementById('fFor'), board = document.getElementById('board'), count = document.getElementById('count');
  const chip = (id, label) => el('button', { class: 'chip-f', type: 'button', 'data-f': id, 'aria-pressed': String(id === cat), onclick: () => { cat = id; render(); } }, id !== 'all' ? el('i', { class: 'cdot', style: `background:${CAT_COLORS[id] || 'var(--muted)'}` }) : null, label, el('small', null, String(id === 'all' ? items.length : items.filter(i => i.cat === id).length)));
  catsBox.append(chip('all', 'All'), ...cats.map(c => chip(c.id, c.label)));
  [...new Set(items.map(i => i.game))].forEach(k => fGame.append(new Option(names[k] || k, k)));
  const hg = (location.hash.match(/game=([\w-]+)/) || [])[1]; if (hg) { if (![...fGame.options].some(o => o.value === hg)) fGame.append(new Option(names[hg] || hg, hg)); fGame.value = hg; }
  let hi = (location.hash.match(/item=([\w-]+)/) || [])[1] || '';
  fGame.onchange = fFor.onchange = render;
  function render() {
    catsBox.querySelectorAll('.chip-f').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.f === cat)));
    const list = items.filter(i => (!hi || i.id === hi) && (cat === 'all' || i.cat === cat) && (!fGame.value || i.game === fGame.value) && (!fFor.value || (i.forUs && String(i.forUs[fFor.value] || '').trim())));
    count.replaceChildren(`${list.length} of ${items.length} ideas`, hi ? ' · ' : '', hi ? el('a', { href: 'steal.html', onclick: e => { e.preventDefault(); hi = ''; history.replaceState(null, '', 'steal.html'); render(); } }, 'Show all') : '');
    board.replaceChildren();
    if (!items.length) { board.append(el('div', { class: 'empty' }, el('p', null, el('b', null, 'No steal items yet.')), el('p', null, 'The research pass that fills data/steal.json is still running. Each item will link to a video timestamp, level, screenshot or article.'))); return; }
    if (!list.length) { board.append(el('div', { class: 'empty' }, 'Nothing matches these filters.')); return; }
    const grid = el('div', { class: 'grid' });
    list.forEach(i => {
      const msg = el('span', { class: 'muted', role: 'status' });
      grid.append(el('article', { class: 'gcard stealcard', id: i.id },
        el('div', { class: 'meta' }, el('i', { class: 'cdot', style: `background:${CAT_COLORS[i.cat] || 'var(--muted)'}` }), (cats.find(c => c.id === i.cat) || {}).label || i.cat, ' · ', el('a', { href: './#' + i.game }, names[i.game] || i.game)),
        el('h3', null, i.steal), i.why ? el('p', null, i.why) : null,
        i.forUs ? el('dl', { class: 'pitchbox' }, Object.entries(i.forUs).filter(([k, v]) => v && k === 'D').map(([, v]) => [el('dt', null, 'For Egg Watch'), el('dd', null, v)])) : null,
        refChip(i.ref, { onShot: showShot }),
        el('div', { class: 'addrow' }, el('button', { class: 'btn primary', type: 'button', onclick: () => { const n = inbox.add('D', i.id); msg.textContent = `Added. ${n} waiting for Egg Watch in the Studio.`; } }, '＋ Add to Egg Watch'), msg)));
    });
    board.append(grid);
  }
  render();
}
boot().catch(e => { console.error(e); document.getElementById('board').textContent = 'Could not load the steal data.'; });
})();
