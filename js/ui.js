// ===== 画面の部品 =====
// タブレットか：指で使う端末で、画面の短い方が 600px 以上。iPad は Mac と名のるので、タッチできるかで見分ける
const isTablet = () => {
  const u = navigator.userAgent, tp = navigator.maxTouchPoints || 0;
  if (/iPhone|iPod/.test(u)) return false;
  if (/iPad/.test(u) || (/Mac/.test(navigator.platform) && tp > 1)) return true;
  return tp > 0 && matchMedia('(pointer:coarse)').matches && Math.min(screen.width, screen.height) >= 600;
};
const setTablet = () => document.documentElement.toggleAttribute('data-tablet', isTablet());
const wide = () => document.documentElement.hasAttribute('data-tablet') && innerWidth >= 900;
setTablet();
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const IC = {
  web: '<circle cx="12" cy="12" r="8.500"/><path d="M3.500 12h17M12 3.500c3 2.500 4 5.500 4 8.500s-1 6-4 8.500c-3-2.500-4-5.500-4-8.500s1-6 4-8.500z"/>', maru: '<circle cx="12" cy="12" r="8.5"/>',
  home: '<path d="M4 11l8-7 8 7v8a1.5 1.5 0 0 1-1.5 1.5H14V15h-4v5.5H5.5A1.5 1.5 0 0 1 4 19z"/>', cal: '<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4M8 14h3M8 17h6"/>',
  timer: '<circle cx="12" cy="13.5" r="7.5"/><path d="M12 9.5v4l2.5 2M9.5 3h5M12 3v3M18 6.5l1.5 1.5"/>', note: '<path d="M6 3.5h8.5L19 8v12.5H6zM14 3.5V8.5h5M9 12.5h7M9 16h5"/>', flag: '<path d="M6 21V4M6 4.5c4-2.5 7 2 12 0v9c-5 2-8-2.5-12 0"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>', edit: '<path d="M4 20l1-4.5L16 4.5l3.5 3.5L8.5 19zM14 6.5l3.5 3.5"/>', trash: '<path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13M10.5 11v5.5M13.5 11v5.5"/>',
  left: '<path d="M14.5 5l-7 7 7 7"/>', right: '<path d="M9.5 5l7 7-7 7"/>', play: '<path d="M8 5l11 7-11 7z" fill="currentColor"/>', pause: '<path d="M8.5 5.5v13M15.5 5.5v13" stroke-width="3.5"/>', stop: '<rect x="6.5" y="6.5" width="11" height="11" rx="2" fill="currentColor"/>',
  undo: '<path d="M8 5L4 9l4 4M4 9h10a5.5 5.5 0 0 1 0 11H9"/>', redo: '<path d="M16 5l4 4-4 4M20 9H10a5.5 5.5 0 0 0 0 11h5"/>', gear: '<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.2 2.2M16.2 16.2l2.2 2.2M5.6 18.4l2.2-2.2M16.2 7.8l2.2-2.2"/>',
  ai: '<path d="M11 4l1.8 5.2L18 11l-5.2 1.8L11 18l-1.8-5.2L4 11l5.2-1.8zM18.5 15l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z"/>', share: '<path d="M12 15V4M8 7.5L12 3.5l4 4M5 12v7.5h14V12"/>',
  cloud: '<path d="M7 18.500a4 4 0 0 1-.5-8 5.500 5.500 0 0 1 10.700-1A4.500 4.500 0 0 1 17 18.500z"/>', hanger: '<path d="M12 9.5V8a2 2 0 1 1 2-2M12 9.5L3.5 16c-1 1-.5 2.5 1 2.5h15c1.5 0 2-1.5 1-2.5z"/>', chart: '<path d="M4 20h16M7 16.5V11M12 16.5V5M17 16.5V8.5"/>', search: '<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5"/>',
  pin: '<path d="M9 4h6l-1 6 3.5 3.5h-11L10 10zM12 13.5V20"/>', folder: '<path d="M3.5 6h6l2 2.5h9v11h-17z"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', pen: '<path d="M4.5 19.5l1-4L15.5 5.5l3 3-10 10zM4.5 19.5l4-1"/>', marker: '<path d="M8 14L16.5 4.5l4 3.5-8 9.5zM8 14l4.5 3.5-2 2H5zM3.5 21.5h9"/>',
  eraser: '<path d="M4 15.5l9-10 7 6-7.5 8.5H8zM8.5 10.5l7 6.2M7 20.5h13"/>', hand: '<path d="M8 12V6.5a1.5 1.5 0 0 1 3 0V11M11 10.5v-5a1.5 1.5 0 0 1 3 0V11M14 11V7a1.5 1.5 0 0 1 3 0v7c0 4-2 6.5-5.5 6.5-3 0-4.5-1.5-6-4.5L4 13c1-1.5 2.5-1 4 1"/>',
  cards: '<rect x="7.5" y="3.5" width="12.5" height="14" rx="2.5"/><path d="M4.5 7.5v10a3 3 0 0 0 3 3h8.500M11 8.500h5.500M11 12h3.500"/>',
  sound: '<path d="M4 9.5v5h3.5L12 19V5L7.5 9.5zM15.5 9a4.5 4.5 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>', eye: '<path d="M2.5 12C6 6.5 18 6.5 21.5 12 18 17.500 6 17.500 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>',
  minus: '<path d="M5 12h14"/>', book: '<path d="M12 6.5C10 5 7 4.5 3.5 5v13.5C7 18 10 18.500 12 20c2-1.500 5-2 8.500-1.500V5C17 4.500 14 5 12 6.5zM12 6.5V20"/>', photo: '<path d="M3.5 7.5h4L9 5h6l1.500 2.500h4v12h-17z"/><circle cx="12" cy="13" r="3.6"/>', turn: '<path d="M18.500 12.500a6.500 6.500 0 1 1-2-4.700L19 10M19 4.500V10h-5.500"/>',
  bag: '<path d="M5 8.500h14l1 11.500H4zM8.500 8.500V7a3.500 3.500 0 0 1 7 0v1.500"/>', gift: '<path d="M4.500 11h15v9.500h-15zM3.500 7.500h17V11h-17zM12 7.500v13M12 7.500C8 7.500 6.500 6 7.500 4.500S11.500 4 12 7.500c.5-3.500 3.500-4.500 4.500-3S16 7.500 12 7.500"/>', bell: '<path d="M6 16.500V11a6 6 0 0 1 12 0v5.500l1.500 1.500h-15zM10 20.500h4"/>', up: '<path d="M12 4l7 8h-4v8H9v-8H5z"/>', key: '<circle cx="8" cy="15" r="4.500"/><path d="M11.500 12L20 3.500M16.500 7l3 3"/>',
  trophy: '<path d="M7 4h10v6a5 5 0 0 1-10 0zM7 6H3.500c0 3 1.500 5 4 5M17 6h3.500c0 3-1.500 5-4 5M12 15v3.500M8 20.500h8"/>', medal: '<path d="M8 3.500l2.500 6M16 3.500l-2.500 6M5 3.500l4 7M19 3.500l-4 7"/><circle cx="12" cy="15" r="5.500"/><path d="M12 12.500l.8 1.600 1.700.2-1.300 1.200.3 1.700-1.500-.8-1.500.8.3-1.700-1.300-1.200 1.700-.2z"/>', heart: '<path d="M12 20C4 14.500 3 9 6.500 6.500 9 5 11.300 6.500 12 8.500c.7-2 3-3.500 5.500-2C21 9 20 14.500 12 20z"/>', guard: '<path d="M12 6q-3-3.500 0-3.500T12 6M7 7.500h10l1.500 12q-6.500 2-13 0zM7 11q5 2 10 0"/>',
  review: '<path d="M5 12a7 7 0 0 1 12-5l2 2M19 4.5V9h-4.5M19 12a7 7 0 0 1-12 5l-2-2M5 19.5V15h4.5"/>', move: '<path d="M4 12h14M13 6.5l5.5 5.5-5.5 5.5"/>', chat: '<path d="M4 5h16v11H11l-4.5 4V16H4z"/>', bulb: '<path d="M9 17.5h6M10 20.5h4M8.5 14.5a6 6 0 1 1 7 0c-.6.5-.9 1.2-.9 2H9.4c0-.8-.3-1.5-.9-2z"/>', save: '<path d="M12 4v11M8 11.5l4 4 4-4M5 19.5h14"/>', clear: '<path d="M6 3.5h12v17H6zM9 9l6 6M15 9l-6 6"/>'
};
const ic = n => `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n].replace(/\.(\d)00\b/g, '.$1')}</svg>`;
// 赤ペンのはなまる
const petals = (() => { let d = ''; for (let i = 0; i <= 9; i++) { const a = i / 9 * Math.PI * 2 - 1.2, x = (50 + 33 * Math.cos(a)).toFixed(1), y = (50 + 33 * Math.sin(a)).toFixed(1); d += i ? `A12.5 12.5 0 0 1 ${x} ${y}` : `M${x} ${y}`; } return d; })();
const hana = (cls = '') => `<svg class="hana ${cls}" viewBox="0 0 100 100" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M50 52c3-6 11-3 10 4s-12 10-19 4-7-18 1-25 22-6 28 4 3 24-7 30-24 4-30-6"/><path d="${petals}"/></svg>`;
const chip = id => { const s = subj(id); return `<span class="sj"><i style="background:${esc(s.c)}"></i>${esc(s.name)}</span>`; };
const btn = (a, t, i, cls = '') => `<button type="button" class="btn ${cls}" data-a="${a}">${i ? ic(i) : ''}<span>${t}</span></button>`;
const ibtn = (a, label, i, cls = '') => `<button type="button" class="ib ${cls}" data-a="${a}" aria-label="${label}" title="${label}">${ic(i)}</button>`;
const seg = (name, cur, opts) => `<div class="seg" role="group">${opts.map(([v, t]) => `<button type="button" data-a="${name}:${v}" aria-pressed="${v === cur}">${t}</button>`).join('')}</div>`;
const opt = (list, cur) => list.map(([v, t]) => `<option value="${esc(v)}"${String(v) === String(cur ?? '') ? ' selected' : ''}>${esc(t)}</option>`).join('');
const field = (label, inner, hint = '') => `<label class="fd"><span>${label}</span>${inner}${hint ? `<small>${hint}</small>` : ''}</label>`;
const rowBtn = (a, i, t, s, cls = '') => `<button type="button" class="rvrow pl ${cls}" data-a="${a}">${ic(i)}<span><b>${t}</b><small>${s}</small></span>${ic('right')}</button>`;
const bubble = (f, t, cls = '') => `<div class="say ${cls}">${fuwa(f)}<p>${esc(fwa(t))}</p></div>`;
const empty = (f, t, b = '') => `<div class="empty">${fuwa(f)}<p>${fwa(t).split('<br>').map(l => l.replace(/[^、。]+[、。]*/g, '<span>$&</span>')).join('<br>')}</p>${b}</div>`;     // せまい画面では「、」「。」で行をかえる

// ひらくと出てくる部分。ひらいたかどうかは、描きなおしてもおぼえておく
const FO = new Set(), fold = (k, t, s, html) => `<details class="fold" data-fo="${k}"${FO.has(k) ? ' open' : ''}><summary><span><b>${t}</b>${s ? `<small>${s}</small>` : ''}</span></summary><div>${html}</div></details>`;
const foKeep = d => FO[d.open ? 'add' : 'delete'](d.dataset.fo);   // 合図（toggle）は少しおくれて来るので、描きなおす前にも見ておく
document.addEventListener('toggle', e => { if (e.target.dataset?.fo) foKeep(e.target); }, true);

const A = {}, F = {}, SH = {}, V = {};   // 操作・フォーム・シート・画面
let view = 'home', sheet = null;

// ---- 画面の地図：下のメニューは5つ。ホームのほかは、上のきりかえで中の画面をえらぶ ----
const SUBS = {
  plan: [['plan', '予定'], ['books', '問題集']],
  learn: [['learn', '問題'], ['cards', 'カード'], ['notes', 'ノート'], ['review', '復習']],
  timer: [['timer', 'タイマー'], ['exam', '本番タイマー'], ['stats', '記録']],
  school: [['school', '志望校'], ['mocks', '模試'], ['past', '過去問']]
};
const SUBOF = Object.fromEntries(Object.entries(SUBS).flatMap(([t, l]) => l.map(([v]) => [v, t]))), TABN = { plan: '計画', learn: '勉強', timer: 'タイマー', school: '志望校' };
const tabOf = v => SUBOF[v] || V[v].tab || v;
let lastLearn = 'learn';                 // 「勉強」は、前に見ていたところ（ノートなど）をひらく
const subs = v => { const t = SUBOF[v], n = dueAll().all; return `<nav class="sub" aria-label="${TABN[t]}の中">${SUBS[t].map(([k, l]) => `<button type="button" data-a="go:${k}"${k === v ? ' aria-current="page"' : ''}>${l}${k === 'review' && n ? `<em>${n}</em>` : ''}</button>`).join('')}</nav><h1 class="vh">${SUBS[t].find(x => x[0] === v)[1]}</h1>`; };
A.tab = (el, t) => { closeSheet(); go(t === 'learn' && SUBOF[view] !== 'learn' ? lastLearn : t); };
// 今日の復習：まちがえた問題・カード・ノートを、ひとまとめに数える
const dueAll = () => { const q = dueQ().length, c = dueCn(), n = dueNotes().length; return { q, c, n, all: q + c + n, t: [q && `問題${q}`, c && `カード${c}`, n && `ノート${n}`].filter(Boolean).join('・') }; };

function toast(t, undo) {
  const d = $('#sheet'), el = $('#toast'); (d.open ? d : document.body).append(el); el.innerHTML = `<span>${esc(t)}</span>${undo ? '<button type="button">元に戻す</button>' : ''}`; el.classList.add('on');
  if (undo) $('button', el).onclick = () => { undo(); el.classList.remove('on'); };
  clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('on'), undo ? 7000 : 3200);
}
function openSheet(name, arg, values) {
  const d = $('#sheet'), s = SH[name](arg); if (!s) return; const was = d.open || performance.now() - Mo.cl < 60, same = was && sheet?.[0] === name, mb = same ? Mo.before(d) : null, sh = Mo.sh; Mo.sh = '';
  sheet = [name, arg]; d.className = s.cls || '';
  const to = $('#toast', d);
  d.innerHTML = `<div class="shd"><h2>${s.title}</h2>${ibtn('close', 'とじる', 'x')}</div><div class="sbd">${s.html}</div>`;
  if (to) d.append(to); if (!d.open) d.showModal();
  d.scrollTop = 0; $('.sbd', d).scrollTop = 0; s.init?.(d);
  if (values) for (const [id, v] of Object.entries(values)) { const e = document.getElementById(id); if (e) { if (/checkbox|radio/.test(e.type)) e.checked = v; else e.value = v; } }
  if (mb) { Mo.segs(d, mb.g); Mo.bars(d, mb.bar); } if (was && (sh || !same)) Mo.swap(d, sh);
}
function closeSheet() { const d = $('#sheet'); const to = $('#toast', d); if (to) document.body.append(to); if (d.open) { Mo.cl = performance.now(); d.close(); } }
A.close = closeSheet;
A.sheet = (el, arg) => { const [n, ...r] = arg.split('|'); openSheet(n, r.join('|')); };

document.addEventListener('click', e => {
  const el = e.target.closest('[data-a]'); if (!el || el.disabled) return;
  const v = el.dataset.a, i = v.indexOf(':'), n = i < 0 ? v : v.slice(0, i);
  if (A[n]) { if (el.tagName !== 'INPUT') e.preventDefault(); A[n](el, i < 0 ? '' : v.slice(i + 1), e); }
});
document.addEventListener('submit', e => { e.preventDefault(); const f = e.target.dataset.f; if (F[f]) F[f](e.target, Object.fromEntries(new FormData(e.target))); });
document.addEventListener('change', e => { const c = e.target.dataset.c; if (c && A[c]) A[c](e.target, e.target.value, e); });

function go(v, keep) {
  if (!V[v]) v = 'home';
  if (V[view]?.leave && view !== v) V[view].leave();
  const mv = Mo.kind(view, v); view = v; if (SUBOF[v] === 'learn') lastLearn = v; draw(mv); if (!keep) scrollTo(0, 0);
  if (location.hash.slice(1) !== v) { try { history.replaceState(null, '', '#' + v); } catch (e) { } }
}
A.go = (el, v) => { closeSheet(); go(v); };
let dq = 0;
function draw(mv, q) {
  $$('#view .fold').forEach(foKeep);
  dq = 0; const s = V[view], main = $('#view'), y = scrollY, tb = $('.tabs [aria-current]'), mb = Mo.before(main), vw = view; document.documentElement.classList.toggle('calm', !!P().calm); document.documentElement.classList.toggle('fwcur', P().cur !== false);
  main.className = 'v-' + view; main.innerHTML = s.html(); s.init?.(main);
  $$('.tabs button').forEach(b => { const on = b.dataset.a === 'tab:' + tabOf(view); on ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'); });
  $('#due').textContent = dueAll().all || ''; admTag(); scrollTo(0, y); if (view === vw) Mo.after(main, mb, mv, q, vw); Mo.tab(tb, $('.tabs [aria-current]'));
}
const redraw = () => { if (!dq) dq = requestAnimationFrame(() => { if (V[view].still?.()) { dq = 0; return; } draw(); }); };

async function saveFile(filename, data, okMsg = '保存しました') {
  let d = null; try { d = window.claude?.use ? await claude.use('downloads') : null; } catch (e) { }
  try {
    if (d) { await d.save({ filename, data }); toast(okMsg); return true; }
    if (window.claude?.use) { toast('この画面からはファイルを保存できません'); return false; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(data instanceof Blob ? data : new Blob([data])); a.download = filename; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); toast(okMsg); return true;
  } catch (e) { if (e.code !== 'declined') toast(e.code === 'host_unavailable' ? 'ブラウザで開くと保存できます' : '保存できませんでした。少し待ってからもう一度どうぞ'); return false; }
}
