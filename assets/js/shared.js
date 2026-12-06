/* Shared helpers for index, studio and steal pages: proposal → game, brief checklist, X-ray validation,
   steal reference chips, steal inbox (localStorage). Exposes window.GDH. Load after xray.js. */
(() => {
'use strict';
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } },
  del(k) { try { localStorage.removeItem(k); } catch (e) { /* private mode */ } },
};
async function json(url, fallback) {
  try { const r = await fetch(url, { cache: 'no-cache' }); if (!r.ok) throw new Error(r.status + ' ' + url); return await r.json(); }
  catch (e) { if (fallback !== undefined) return fallback; throw e; }
}
const el = (tag, attrs, ...kids) => {
  const e = document.createElement(tag);
  if (attrs) for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k === 'class') e.className = v; else if (k === 'html') e.innerHTML = v; else if (k.startsWith('on')) e[k] = v; else e.setAttribute(k, v === true ? '' : v);
  }
  kids.flat(Infinity).forEach(k => { if (k != null && k !== false) e.append(k.nodeType ? k : document.createTextNode(k)); });
  return e;
};
const safeUrl = u => { if (!u || typeof u !== 'string') return null; try { const x = new URL(u, location.href); return /^https?:$/.test(x.protocol) ? x.href : null; } catch (e) { return null; } };
const ytId = u => { try { const x = new URL(u); if (x.hostname.includes('youtu.be')) return x.pathname.slice(1); if (x.hostname.includes('youtube.com')) return x.searchParams.get('v') || (x.pathname.match(/\/(shorts|embed)\/([\w-]+)/) || [])[2] || null; } catch (e) { /* bad url */ } return null; };

/* ---------- proposals ---------- */
function proposalToGame(p) {
  const x = p.xray || {};
  const mm = p.monetizationMock || {};
  return {
    key: p.key || ('concept-' + p.id), tab: p.name || 'Untitled concept', studio: `GameDevelopHer proposal · ${p.core || 'concept'}`,
    scene: x.scene || 'swap', custom: x.custom || undefined, counters: x.counters || [], meter: x.meter, skin: x.skin, items: x.items, traySlots: x.traySlots, placeSize: x.placeSize || (x.scene === 'place' ? p.board?.cols : undefined), tiers: x.tiers,
    rows: x.rows || [], tour: x.tour || [], title: x.title || p.name, intro: p.pitch || '',
    takes: (p.mechanics || []).map(m => m.name).filter(Boolean), vids: p.vids || [], vidsLabel: 'Our artifacts',
    concept: true, proposal: p,
    glance: { stores: { ios: null, android: null }, studio: 'GameDevelopHer', launched: null, why: [], stats: [], shots: [], gif: null, video: null },
    details: {
      rules: (p.mechanics || []).map(m => `${m.name}: ${m.desc}`),
      screens: (p.screens || []).map(s => ({ name: s.name + (s.isMenu ? ' (menu)' : s.isPopup ? ' (pop-up)' : ''), desc: s.desc })),
      monetization: { currencies: mm.currencies || [], iap: (mm.moments || []).map(m => `${m.moment}: ${m.offer}`), ads: mm.notes || null, sinks: [], liveops: [], social: [] },
      flow: (p.loops || []).map(l => `${l.scale}: ${l.challenge} → ${l.action} → ${l.reward}`),
    },
    sources: [],
  };
}
// brief checklist: each item {id, label, ok, hint}
function checklist(p) {
  const L = p.levels || [], M = p.mechanics || [], S = p.screens || [], b = p.board || {}, srr = p.skillRpsRng || {}, V = (p.verbs || []).filter(v => String(v).trim());
  const sum = (+srr.skill || 0) + (+srr.rps || 0) + (+srr.rng || 0);
  const full = s => s != null && String(s).trim() !== '';
  return [
    { id: 'levels', label: '3 levels or endless', ok: L.length >= 3 || !!p.endless, hint: `${L.length} level${L.length === 1 ? '' : 's'}${p.endless ? ', endless' : ''}. Add levels or tick Endless.` },
    { id: 'mechanics', label: 'Exactly 3 mechanics', ok: M.length === 3, hint: `${M.length} mechanic${M.length === 1 ? '' : 's'} defined.` },
    { id: 'winlose', label: 'Win and lose states', ok: L.length > 0 && L.every(l => full(l.winCondition) && full(l.loseCondition)), hint: 'Every level needs a win and a lose condition (both are filmed for the recording).' },
    { id: 'menu', label: 'A menu screen', ok: S.some(s => s.isMenu), hint: 'Mark one screen as the menu.' },
    { id: 'popup', label: 'At least 1 pop-up', ok: (p.popups || []).length > 0 || S.some(s => s.isPopup), hint: 'Add a pop-up (fail, offer or settings).' },
    { id: 'sound', label: '3+ sound events', ok: (p.sound || []).length >= 3, hint: `${(p.sound || []).length} sound event(s).` },
    { id: 'board', label: 'Square board that reflows', ok: !!b.square && !!b.reflow && +b.cols > 0 && +b.cols === +b.rows, hint: `Board ${b.cols || '?'}×${b.rows || '?'}${b.square ? '' : ', not marked square'}${b.reflow ? '' : ', no reflow'}. The brief asks for a square board that reflows for portrait and landscape.` },
    { id: 'verbs', label: '≤3 touch verbs', ok: V.length >= 1 && V.length <= 3, hint: `${V.length} verb(s).` },
    { id: 'srr', label: 'Skill + RPS + RNG = 100', ok: sum === 100, hint: `Currently ${sum}.` },
  ];
}
function interactionCount(p) {
  const cells = p.interactions?.cells || {};
  return new Set(Object.values(cells).map(v => String(v || '').trim().toLowerCase()).filter(v => v && !v.startsWith('none') && v !== '-')).size;
}
const fxFor = scene => {
  const F = window.XR?.FX || {};
  const base = ['swap', 'blast', 'chain'].includes(scene) ? F.grid : F[scene];
  return [...(base || []), ...(F.generic || [])];
};
// X-ray data warnings (same rules as SCHEMA.md)
function validateXray(x) {
  const out = []; if (!x) return out;
  const cnt = new Set((x.counters || []).map(c => c.k)), fx = new Set(fxFor(x.scene)), rows = x.rows || [];
  rows.forEach(r => (r.branches || []).forEach(b => {
    if (b.fx && !fx.has(b.fx)) out.push(`${r.id}/${b.key}: fx "${b.fx}" is not valid for scene "${x.scene}"`);
    ['delta', 'needs'].forEach(f => Object.keys(b[f] || {}).forEach(k => { if (!cnt.has(k)) out.push(`${r.id}/${b.key}: ${f} uses undeclared counter "${k}"`); }));
  }));
  (x.tour || []).forEach((t, i) => { const r = rows.find(r => r.id === t[0]); if (!r) out.push(`tour step ${i + 1}: row "${t[0]}" missing`); else if (!r.branches.some(b => b.key === t[1])) out.push(`tour step ${i + 1}: branch "${t[1]}" missing in row "${t[0]}"`); });
  return out;
}

/* ---------- steal references ---------- */
const mmss = s => { s = Math.max(0, Math.round(+s || 0)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
function refLink(ref) {
  if (!ref) return null;
  const u = safeUrl(ref.url); if (!u) return null;
  const id = ytId(u);
  if (ref.type === 'video' && id && ref.t != null) return `https://youtu.be/${id}?t=${Math.round(+ref.t)}`;
  return u;
}
// chip: opts.onShot(url, label) opens a lightbox for screenshots
function refChip(ref, opts = {}) {
  if (!ref) return el('span', { class: 'refchip off' }, 'no reference yet');
  const href = refLink(ref), v = ref.verified || 'unverified';
  const badge = el('span', { class: 'vbadge' + (v === 'unverified' ? ' warn' : v === 'watched' ? ' good' : ''), title: v === 'watched' ? 'Timestamp checked by watching the video at this moment' : v === 'title' ? 'Video title names the level; content not checked' : 'How this reference was verified' }, v === 'watched' ? '✓ watched' : v);
  let main;
  if (ref.type === 'screenshot' && href) {
    main = el('button', { class: 'refchip shot', type: 'button', onclick: () => opts.onShot ? opts.onShot(href, ref.label) : window.open(href, '_blank', 'noopener') },
      el('img', { src: href, alt: ref.label || 'screenshot', loading: 'lazy', referrerpolicy: 'no-referrer', onerror: e => e.target.remove() }), el('span', null, ref.label || 'Screenshot'));
  } else {
    const icon = ref.type === 'video' ? '▶' : ref.type === 'level' ? '◆' : '↗';
    const what = ref.type === 'video' && ref.t != null ? mmss(ref.t) : ref.type === 'level' && ref.level != null ? `Level ${ref.level}` : '';
    const txt = [what, ref.label].filter(Boolean).join(' · ') || ref.type || 'reference';
    main = href ? el('a', { class: 'refchip', href, target: '_blank', rel: 'noopener' }, el('span', { class: 'ri' }, icon), txt) : el('span', { class: 'refchip off' }, el('span', { class: 'ri' }, icon), txt);
  }
  return el('span', { class: 'refwrap' }, main, badge);
}
const INBOX = 'gdh-steal-inbox';
const inbox = {
  get() { return store.get(INBOX, {}); },
  add(conceptId, stealId) { const b = inbox.get(); b[conceptId] = [...new Set([...(b[conceptId] || []), stealId])]; store.set(INBOX, b); return b[conceptId].length; },
  take(conceptId) { const b = inbox.get(); const ids = b[conceptId] || []; delete b[conceptId]; store.set(INBOX, b); return ids; },
};
const CAT_COLORS = { techart: '#f59f00', levels: '#37b24d', monetization: '#e64980', popups: '#7048e8', ux: '#1c7ed6', meta: '#0ca678' };

window.GDH = { store, json, el, safeUrl, ytId, proposalToGame, checklist, interactionCount, fxFor, validateXray, mmss, refLink, refChip, inbox, CAT_COLORS };
})();
