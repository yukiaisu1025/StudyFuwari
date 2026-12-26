// ===== ノート（文字・手書き・フォルダ・タグ）と復習 =====
const nt = { q: '', fo: '', tag: '', sort: 'new', id: null, page: 0, mode: 'txt' };
const STEPS = [1, 3, 7, 14, 30, 60];          // 復習の間かく（日）
const WEAK = '苦手';
const dueNotes = () => notes().filter(n => n.rev && n.rev.n <= today()).sort((a, b) => a.rev.n < b.rev.n ? -1 : 1);
const allTags = () => { const c = {}; notes().forEach(n => n.tags.forEach(t => c[t] = (c[t] || 0) + 1)); return Object.entries(c).sort((a, b) => (b[0] === WEAK) - (a[0] === WEAK) || b[1] - a[1]); };
const folder = id => P().folders.find(f => f.id === id);
const ago = u => { const d = diffD(ymd(new Date(u)), today()); return d <= 0 ? '今日' : d === 1 ? '昨日' : d < 7 ? `${d}日前` : md(ymd(new Date(u))); };
const foundNotes = () => { const q = nt.q.trim().toLowerCase(); return notes().filter(n => (!nt.fo || (nt.fo === '-' ? !folder(n.fo) : n.fo === nt.fo)) && (!nt.tag || n.tags.includes(nt.tag)) && (!q || (n.title + '\n' + n.body + '\n' + n.tags.join(' ')).toLowerCase().includes(q))).sort((a, b) => (b.pin ? 1 : 0) - (a.pin ? 1 : 0) || (nt.sort === 'name' ? (a.title || '').localeCompare(b.title || '', 'ja') : nt.sort === 'old' ? a.at - b.at : b.ed - a.ed)); };
// 赤シート：[[ ]] でかこんだ言葉をかくして、タップで見る
const RED = /\[\[([^\[\]\n]{1,200}?)\]\]/g;
const plain = t => t.replace(RED, '$1');
const redHtml = (t, hide = true) => esc(t).replace(RED, (_, w) => `<button type="button" class="rw${hide ? ' hid' : ''}" data-a="rw">${w}</button>`);
A.rw = e => e.classList.toggle('hid');
A.rall = (e, v) => $$('#view .rw, #view .mk').forEach(x => x.classList.toggle('hid', v === '1'));
A.nred = () => {
  const b = $('#nB'), v = b.value, s = b.selectionStart, e = b.selectionEnd, t = v.slice(s, e);
  if (!t.trim()) { toast('かくしたい言葉をなぞってえらんでから、おしてね'); return; } if (t.includes('\n')) { toast('1行の中でえらんでね'); return; }
  if (v.slice(s - 2, s) === '[[' && v.slice(e, e + 2) === ']]') b.setRangeText(t, s - 2, e + 2, 'select'); else if (/\[\[|\]\]/.test(t)) b.setRangeText(t.replace(/\[\[|\]\]/g, ''), s, e, 'select'); else b.setRangeText(`[[${t}]]`, s, e, 'end');
  b.dispatchEvent(new Event('input'));
};
const noteCard = n => `<button type="button" class="nc" data-a="open:${n.id}">${!n.ink && picsOf(n.id)[0] ? `<img src="${esc(picsOf(n.id)[0].s)}" alt="" width="300" height="190">` : n.ink ? `<canvas data-th="${n.id}" width="300" height="190" aria-hidden="true"></canvas>` : `<p>${esc(plain(n.body).slice(0, 150)) || '<span class="mut">まだ何も書いていません</span>'}</p>`}<b>${n.pin ? ic('pin') : ''}${esc(n.title || '無題')}</b><small>${folder(n.fo) ? esc(folder(n.fo).name) + '・' : ''}${ago(n.ed)}${n.rev ? `<em class="${n.rev.n <= today() ? 'rd' : ''}">${ic('review')}${n.rev.n <= today() ? '今日' : md(n.rev.n)}</em>` : ''}</small>${n.tags.length ? `<span class="tg">${n.tags.map(t => `<i class="${t === WEAK ? 'wk1' : ''}">${esc(t)}</i>`).join('')}</span>` : ''}</button>`;
V.notes = {
  html() {
    const l = foundNotes(), tg = allTags();
    return `${subs('notes')}<header class="hd"><div class="hb">${btn('newNote:pic', '写真', 'photo')}${btn('newNote:ink', '手書き', 'pen')}${btn('newNote:txt', 'メモ', 'plus', 'pri')}</div></header>
    <div class="bar"><label class="sr">${ic('search')}<input id="nq" type="search" placeholder="タイトル・本文・タグをさがす" value="${esc(nt.q)}" autocomplete="off"></label><select id="nsort" data-c="nsort" aria-label="ならび順">${opt([['new', '新しい順'], ['old', '作った順'], ['name', '名前順']], nt.sort)}</select></div>
    <div class="fos"><button type="button" data-a="nfo:" aria-pressed="${!nt.fo}">すべて<small>${notes().length}</small></button>${P().folders.map(f => `<button type="button" data-a="nfo:${f.id}" aria-pressed="${nt.fo === f.id}">${ic('folder')}${esc(f.name)}<small>${notes().filter(n => n.fo === f.id).length}</small></button>`).join('')}<button type="button" class="gh" data-a="sheet:folders">${ic('edit')}フォルダ</button></div>
    ${tg.length ? `<div class="tgs">${tg.map(([t, c]) => `<button type="button" data-a="ntag:${esc(t)}" aria-pressed="${nt.tag === t}" class="${t === WEAK ? 'wk1' : ''}">#${esc(t)}<small>${c}</small></button>`).join('')}</div>` : ''}
    <div class="ncs" id="ncs">${ncs(l)}</div>`;
  },
  init(m) { const q = $('#nq'); q.oninput = () => { nt.q = q.value; $('#ncs').innerHTML = ncs(foundNotes()); thumbs(); }; thumbs(); },
  still: () => document.activeElement?.id === 'nq'
};
const ncs = l => l.length ? l.slice(0, nt.more || 60).map(noteCard).join('') + (l.length > (nt.more || 60) ? btn('nmore', `あと${l.length - (nt.more || 60)}こ見る`, 'plus') : '') : empty(notes().length ? 'question' : 'smile', notes().length ? '見つかりませんでした。' : 'ノートはまだありません。<br>まちがえた問題を1つ、書いてみよう。');
const thumbs = () => $$('[data-th]').forEach(c => { const k = M.ink.get(c.dataset.th + '-0'), x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 300, 190); if (k) { x.save(); x.scale(.3, .3); drawAll(x, k.k); x.restore(); } });
A.nmore = () => { nt.more = (nt.more || 60) + 60; draw(); };
A.nfo = (e, v) => { nt.fo = v; draw(); }; A.ntag = (e, v) => { nt.tag = nt.tag === v ? '' : v; draw(); }; A.nsort = (e, v) => { nt.sort = v; draw(); };
A.newNote = (e, k) => { const n = { id: uid(), title: '', body: '', fo: nt.fo && nt.fo !== '-' ? nt.fo : P().folders[0]?.id || '', tags: nt.tag ? [nt.tag] : [], at: Date.now(), ed: Date.now(), ink: k === 'ink' ? 1 : 0 }; if (k === 'pic') { if (folder('f2') && !nt.fo) n.fo = 'f2'; n.rev = { s: 0, n: addD(today(), 1), h: [] }; } Store.put('notes', n, true); A.open(null, n.id, k); if (k === 'pic') { nt.last = clone(n); $('#phF')?.click(); } };
A.open = (e, id, m) => { const n = M.notes.get(id); if (!n) return; nt.id = id; nt.page = 0; nt.ph = ''; nt.mode = typeof m === 'string' ? m : n.body ? 'txt' : n.ink ? 'ink' : picsOf(id).length ? 'pic' : 'txt'; go('note'); };
SH.folders = () => ({ title: 'フォルダ', html: `<ul class="ed">${P().folders.map(f => `<li><input id="fo-${f.id}" value="${esc(f.name)}" maxlength="20" data-c="foName" data-id="${f.id}" aria-label="フォルダの名前">${ibtn('foDel:' + f.id, `${esc(f.name)}を消す`, 'trash')}</li>`).join('')}</ul><form data-f="foAdd" class="qf"><input id="foN" name="n" maxlength="20" placeholder="新しいフォルダの名前" autocomplete="off"><button class="ib pri" aria-label="追加">${ic('plus')}</button></form><p class="mut">フォルダを消しても、中のノートは消えません。</p>` });
F.foAdd = (f, o) => { const n = o.n.trim(); if (!n) return; setP({ folders: [...P().folders, { id: uid(), name: n }] }); openSheet('folders'); };
A.foName = (e, v) => { const n = v.trim(); if (n) setP({ folders: P().folders.map(f => f.id === e.dataset.id ? { ...f, name: n } : f) }); };
A.foDel = (e, id) => { const old = P().folders; setP({ folders: old.filter(f => f.id !== id) }); if (nt.fo === id) nt.fo = ''; openSheet('folders'); toast('フォルダを消しました', () => setP({ folders: old })); };

// ---- ノートを書く画面 ----
const cur = () => M.notes.get(nt.id);
const upNote = (o, quiet = true) => { const n = clone(cur()); Object.assign(n, o, { ed: Date.now() }); Store.put('notes', n, quiet); };
const addDays = n => { const s = n.rev?.s || 0; return STEPS[Math.min(s, STEPS.length - 1)]; };
V.note = {
  tab: 'learn', still: () => true,
  html() {
    const n = cur(); if (!n) { setTimeout(() => go('notes')); return ''; }
    return `<header class="hd nh">${ibtn('nback', 'ノート一覧へ', 'left')}<input id="nT" class="tt" value="${esc(n.title)}" maxlength="80" placeholder="タイトル" aria-label="タイトル" autocomplete="off">${ibtn('npin', n.pin ? 'ピンをはずす' : 'ピンでとめる', 'pin', n.pin ? 'on' : '')}${ibtn('ndel', 'ノートを消す', 'trash')}</header>
    <div class="nmeta"><select id="nF" data-c="nF" aria-label="フォルダ">${opt([['', 'フォルダなし'], ...P().folders.map(f => [f.id, f.name])], n.fo)}</select><div class="tgi">${n.tags.map(t => `<button type="button" data-a="untag:${esc(t)}" class="${t === WEAK ? 'wk1' : ''}" aria-label="タグ${esc(t)}をはずす">#${esc(t)}${ic('x')}</button>`).join('')}<form data-f="tag"><input id="nG" name="t" list="tagl" maxlength="16" placeholder="＋タグ" autocomplete="off" aria-label="タグをたす"><datalist id="tagl">${allTags().map(([t]) => `<option value="${esc(t)}">`).join('')}</datalist></form>${n.tags.includes(WEAK) ? '' : `<button type="button" class="gh wk1" data-a="weak">＋${WEAK}</button>`}</div>
    <button type="button" class="rvb${n.rev ? ' on' : ''}" data-a="nrev" aria-pressed="${!!n.rev}">${ic('review')}${n.rev ? `次の復習 ${n.rev.n <= today() ? '今日' : md(n.rev.n)}` : '復習に入れる'}</button></div>
    <div class="nmode">${seg('nmode', nt.mode, [['txt', '文字'], ['red', '赤シート'], ['ink', '手書き'], ['pic', '写真']])}${nt.mode === 'txt' ? btn('nred', 'えらんだ言葉をかくす', 'marker') : ''}</div>
    ${nt.mode === 'txt' ? `<textarea id="nB" placeholder="ここに書く。まちがえた理由や、次はどうするかまで書くと、復習がラクになるよ。" aria-label="本文">${esc(n.body)}</textarea>` : nt.mode === 'red' ? (plain(n.body) !== n.body ? `<div class="act l">${btn('rall:1', 'ぜんぶかくす', 'marker')}${btn('rall:0', 'ぜんぶ見る', 'eye')}</div><p class="bd redv">${redHtml(n.body)}</p><p class="mut">赤いところをタップすると、答えが見えます。</p>` : empty('question', '「文字」の画面で言葉をなぞってえらび、<br>「えらんだ言葉をかくす」をおすと、ここでかくれます。', btn('nmode:txt', '文字の画面へ', 'edit', 'pri'))) : nt.mode === 'pic' ? picHtml(n) : inkHtml(n)}`;
  },
  init() {
    const n = cur(); if (!n) return;
    let t; const save = () => { clearTimeout(t); t = setTimeout(() => { if (cur()) upNote({ title: $('#nT')?.value ?? cur().title, body: $('#nB')?.value ?? cur().body }); }, 400); };
    $('#nT').oninput = save; if ($('#nB')) { const b = $('#nB'), fit = () => { b.style.height = 'auto'; b.style.height = Math.max(320, b.scrollHeight + 8) + 'px'; }; b.oninput = () => { save(); fit(); }; fit(); }
    this.flush = () => { if (t) { clearTimeout(t); t = 0; if (cur()) { const a = $('#nT')?.value ?? cur().title, b = $('#nB')?.value ?? cur().body; if (a !== cur().title || b !== cur().body) upNote({ title: a, body: b }); } } };
    if (nt.mode === 'ink') Ink.mount(); if (nt.mode === 'pic') initPics();
  },
  leave() { this.flush?.(); Ink.save(); const n = cur(); if (n && !n.title && !n.body && !n.tags.length && ![...M.ink.values()].some(k => k.note === n.id && k.k.length) && !picsOf(n.id).length) Store.del('notes', n.id); }
};
const reNote = () => { V.note.flush?.(); Ink.save(); draw(); };
A.nback = () => go('notes'); A.nmode = (e, v) => { V.note.flush?.(); Ink.save(); nt.mode = v; draw(); };
A.nF = (e, v) => upNote({ fo: v }); A.npin = () => { V.note.flush?.(); upNote({ pin: !cur().pin }); reNote(); };
const setTag = (t, on) => { V.note.flush?.(); const n = cur(), o = { tags: on ? [...new Set([...n.tags, t])] : n.tags.filter(x => x !== t) }; if (on && t === WEAK && !n.rev) { o.rev = { s: 0, n: addD(today(), 1), h: [] }; toast('苦手タグがついたので、明日から復習に入れました'); } upNote(o); reNote(); };
F.tag = (f, o) => { const t = o.t.trim().replace(/^[#＃]/, ''); if (t) setTag(t, true); }; A.untag = (e, t) => setTag(t, false); A.weak = () => setTag(WEAK, true);
A.nrev = () => { V.note.flush?.(); const n = cur(); if (n.rev) { const old = n.rev; upNote({ rev: null }); toast('復習からはずしました', () => { if (cur()) { upNote({ rev: old }); reNote(); } }); } else { upNote({ rev: { s: 0, n: addD(today(), 1), h: [] } }); toast('明日、最初の復習をお知らせします'); } reNote(); };
A.ndel = () => { const n = clone(cur()), k = [...M.ink.values()].filter(x => x.note === n.id).map(clone), ph = picsOf(n.id).map(clone); Ink.close(); Store.del('notes', n.id); k.forEach(x => Store.del('ink', x.id)); ph.forEach(x => Store.del('pics', x.id)); nt.id = null; go('notes'); toast('ノートを消しました', () => { Store.put('notes', n); k.forEach(x => Store.put('ink', x)); ph.forEach(x => Store.put('pics', x)); }); };

// ---- 手書き ----
// 1ページは 1000×1400 の座標。線は「となりの点との差」を文字にして小さく保存する（1点 = 3文字）
const PW = 1000, PH = 1400, AB = (() => { let s = ''; for (let i = 35; i < 127; i++) if (i !== 92) s += String.fromCharCode(i); return s; })(), ABI = Object.fromEntries([...AB].map((c, i) => [c, i])), R = 45;
function pack(p) {
  let x = Math.round(p[0][0]), y = Math.round(p[0][1]), s = `${x},${y},${AB[Math.round((p[0][2] ?? .5) * 20)]}`;
  for (let i = 1; i < p.length; i++) { const tx = Math.round(p[i][0]), ty = Math.round(p[i][1]), pr = AB[Math.round((p[i][2] ?? .5) * 20)]; while (x !== tx || y !== ty) { const k = Math.max(Math.abs(tx - x), Math.abs(ty - y)), f = k > R ? R / k : 1, dx = Math.round((tx - x) * f), dy = Math.round((ty - y) * f); x += dx; y += dy; s += AB[dx + R] + AB[dy + R] + pr; } }
  return s;
}
function unpack(d) { const m = /^(-?\d+),(-?\d+),(.)/.exec(d); if (!m) return []; let x = +m[1], y = +m[2]; const o = [[x, y, ABI[m[3]] / 20]]; for (let i = m[0].length; i + 2 < d.length; i += 3) { x += ABI[d[i]] - R; y += ABI[d[i + 1]] - R; o.push([x, y, ABI[d[i + 2]] / 20]); } return o; }
const pts = s => s._p || Object.defineProperty(s, '_p', { value: unpack(s.d), enumerable: false })._p;
function stroke(x, s, p = pts(s)) {
  if (!p.length) return; x.save(); x.lineCap = x.lineJoin = 'round'; x.strokeStyle = x.fillStyle = s.c;
  if (s.t === 'e') x.globalCompositeOperation = 'destination-out';
  if (s.t === 'm') { x.globalAlpha = .38; x.lineWidth = s.w; }
  if (p.length === 1) { x.beginPath(); x.arc(p[0][0], p[0][1], s.w / 2, 0, 7); x.fill(); x.restore(); return; }
  if (s.t !== 'p') { x.lineWidth = s.w; x.beginPath(); x.moveTo(p[0][0], p[0][1]); for (let i = 1; i < p.length - 1; i++) x.quadraticCurveTo(p[i][0], p[i][1], (p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2); x.lineTo(p.at(-1)[0], p.at(-1)[1]); x.stroke(); x.restore(); return; }
  let a = p[0]; for (let i = 1; i < p.length; i++) { const b = p[i], n = p[i + 1], ex = n ? (b[0] + n[0]) / 2 : b[0], ey = n ? (b[1] + n[1]) / 2 : b[1]; x.lineWidth = s.w * (.45 + 1.1 * b[2]); x.beginPath(); x.moveTo(a[0], a[1]); x.quadraticCurveTo(b[0], b[1], ex, ey); x.stroke(); a = [ex, ey]; }
  x.restore();
}
const drawAll = (x, k) => k.forEach(s => stroke(x, s));
const COLORS = ['#1b2433', '#e02f2a', '#2576d8', '#12976b', '#e8851a', '#8a5bd0', '#d63d74', '#8a5a34'], MC = ['#ffe14d', '#8df0a8', '#8fd8ff', '#ffb0cf'];
const tool = { t: 'p', c: COLORS[0], mc: MC[0], w: { p: 5, m: 28, e: 40 }, whole: false, pen: false, zoom: 1 };
const inkPages = id => [...M.ink.values()].filter(k => k.note === id).length;
function inkHtml(n) {
  const np = Math.max(1, n.pg || 1), k = M.ink.get(`${n.id}-${nt.page}`), pa = k?.pa || n.pa || 'line', t = tool.t, cs = t === 'm' ? MC : COLORS, cc = t === 'm' ? tool.mc : tool.c;
  return `<div class="ink"><div class="tools"><div class="tr">${[['p', 'ペン', 'pen'], ['m', 'マーカー', 'marker'], ['e', '消しゴム', 'eraser']].map(([v, l, i]) => `<button type="button" class="ib${t === v ? ' on' : ''}" data-a="itool:${v}" aria-pressed="${t === v}" aria-label="${l}" title="${l}">${ic(i)}</button>`).join('')}<u></u>${ibtn('iundo', '元に戻す', 'undo')}${ibtn('iredo', 'やり直す', 'redo')}<u></u>${ibtn('ipen', tool.pen ? 'ペンだけで描く：オン' : 'ペンだけで描く：オフ', 'hand', tool.pen ? 'on' : '')}</div>
    <div class="tr">${t === 'e' ? seg('iwhole', tool.whole ? '1' : '0', [['0', 'なぞった所'], ['1', '線ごと']]) : `<div class="cols">${cs.map(c => `<button type="button" data-a="icol:${c}" aria-pressed="${c === cc}" aria-label="色 ${c}" style="--c:${c}"></button>`).join('')}${t === 'p' ? `<label style="--c:${tool.c}" class="${COLORS.includes(tool.c) ? '' : 'on'}" title="好きな色"><input type="color" id="icol" value="${tool.c}" data-c="icol" aria-label="好きな色"></label>` : ''}</div>`}
    <label class="wd"><span>太さ</span><input id="iw" type="range" min="${t === 'p' ? 2 : 10}" max="${t === 'p' ? 24 : t === 'm' ? 60 : 120}" value="${tool.w[t]}"><i style="--w:${tool.w[t]}" class="${t}"></i></label></div></div>
    <div class="pscr" id="pscr"><div class="paper ${pa}" id="paper" style="width:${tool.zoom * 100}%"><canvas id="ic0"></canvas><canvas id="ic1" aria-label="手書きのページ" role="img"></canvas></div></div>
    <div class="pg">${ibtn('ipage:-1', '前のページ', 'left')}<b>${nt.page + 1}／${np}</b>${ibtn('ipage:1', '次のページ', 'right')}${np < 30 ? btn('iadd', 'ページをたす', 'plus') : ''}<button type="button" class="ib tx" data-a="izoom" aria-label="拡大">${Math.round(tool.zoom * 100)}%</button>${ibtn('iclear', 'このページを全部消す', 'clear')}<select id="ipa" data-c="ipa" aria-label="紙の種類">${opt([['line', '横線'], ['grid', '方眼'], ['dot', 'ドット'], ['none', '無地']], pa)}</select></div></div>`;
}
const Ink = {
  k: null, id: '', hist: [], fut: [], dirty: false,
  mount() {
    const n = cur(), id = `${n.id}-${nt.page}`; if (this.id !== id) { this.hist = []; this.fut = []; this.id = id; this.note = n.id; this.pa = M.ink.get(id)?.pa || n.pa || 'line'; this.k = (M.ink.get(id)?.k || []).slice(); this.dirty = false; }
    const a = $('#ic0'), b = $('#ic1'); this.a = a; this.b = b; this.ro?.disconnect(); this.ro = new ResizeObserver(() => this.size()); this.ro.observe($('#paper')); this.size();
    const iw = $('#iw'); iw.oninput = () => { tool.w[tool.t] = +iw.value; iw.nextElementSibling.style.setProperty('--w', iw.value); };
    let live = null, pan = null; const xy = e => { const r = b.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * PW, (e.clientY - r.top) / r.height * PH, e.pointerType === 'pen' ? e.pressure || .5 : .5]; };
    b.onpointerdown = e => {
      if (e.pointerType === 'pen' && !tool.pen) { tool.pen = true; toast('ペンを見つけたので、指は紙を動かす役になりました'); $('[data-a=ipen]')?.classList.add('on'); }
      if (e.button > 0 && e.button !== 5) return; e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch (x) { }
      if (tool.pen && e.pointerType === 'touch') { if (!live) pan = { id: e.pointerId, x: e.clientX, y: e.clientY }; return; }
      if (live) return; const er = e.button === 5 || tool.t === 'e';
      if (!er && this.bytes() > 230000) { toast('このページはいっぱいです。ページをたしてね'); return; }
      live = { id: e.pointerId, s: { t: er ? 'e' : tool.t, c: er ? '#000' : tool.t === 'm' ? tool.mc : tool.c, w: tool.w[er ? 'e' : tool.t] }, p: [xy(e)], whole: er && tool.whole, cut: new Set() }; this.show(live);
    };
    b.onpointermove = e => {
      if (pan && e.pointerId === pan.id) { $('#pscr').scrollLeft -= e.clientX - pan.x; scrollBy(0, pan.y - e.clientY); pan.x = e.clientX; pan.y = e.clientY; return; }
      if (!live || e.pointerId !== live.id) return; const ev = e.getCoalescedEvents?.() || [];
      (ev.length ? ev : [e]).forEach(q => { const p = xy(q), l = live.p.at(-1); if (Math.hypot(p[0] - l[0], p[1] - l[1]) >= 1.8) live.p.push(p); }); this.show(live);
    };
    const end = e => {
      if (pan && e.pointerId === pan.id) { pan = null; return; } if (!live || e.pointerId !== live.id) return; const v = live; live = null;
      if (v.whole) { if (v.cut.size) this.set(this.k.filter(s => !v.cut.has(s))); } else { v.s.d = pack(v.p); if (e.type !== 'pointercancel' || v.p.length > 6) this.set([...this.k, v.s], true); }
      this.b.getContext('2d').clearRect(0, 0, 1e5, 1e5);
    };
    b.onpointerup = end; b.onpointercancel = end; b.oncontextmenu = e => e.preventDefault();
  },
  bytes() { return this.k.reduce((a, s) => a + s.d.length + 40, 0); },
  size() { const p = $('#paper'); if (!p) return; const w = p.clientWidth, px = Math.min(2200, Math.round(w * Math.min(3, devicePixelRatio || 1))); if (this.a.width !== px) [this.a, this.b].forEach(c => { c.width = px; c.height = Math.round(px * PH / PW); }); this.paint(); },
  ctx(c) { const x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, c.width, c.height); x.setTransform(c.width / PW, 0, 0, c.width / PW, 0, 0); return x; },
  paint() { drawAll(this.ctx(this.a), this.k); },
  show(v) {
    if (v.whole) { const [x, y] = v.p.at(-1), r = v.s.w / 2; let hit = false; this.k.forEach(s => { if (!v.cut.has(s) && s.t !== 'e' && pts(s).some(q => Math.hypot(q[0] - x, q[1] - y) < r + s.w / 2)) { v.cut.add(s); hit = true; } }); if (hit) drawAll(this.ctx(this.a), this.k.filter(s => !v.cut.has(s))); const c = this.ctx(this.b); c.strokeStyle = '#6b7c93'; c.lineWidth = 2; c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke(); return; }
    if (v.s.t === 'e') { const c = this.a.getContext('2d'); stroke(c, v.s, v.p.slice(-4)); return; }
    stroke(this.ctx(this.b), v.s, v.p);
  },
  set(k, add) { this.hist.push(this.k); if (this.hist.length > 80) this.hist.shift(); this.fut = []; this.k = k; if (add && k.at(-1).t !== 'e') stroke(this.a.getContext('2d'), k.at(-1)); else this.paint(); this.mark(); },
  mark() { this.dirty = true; clearTimeout(this.tm); this.tm = setTimeout(() => this.save(), 900); },
  save() { if (!this.dirty || !this.id) return; clearTimeout(this.tm); this.dirty = false; Store.put('ink', { id: this.id, note: this.note, pa: this.pa, k: this.k.map(({ t, c, w, d }) => ({ t, c, w, d })) }, true); const n = M.notes.get(this.note); if (n) { const has = [...M.ink.values()].some(x => x.note === n.id && x.k.length); Store.put('notes', { ...clone(n), ink: has ? 1 : 0, ed: Date.now() }, true); } },
  close() { clearTimeout(this.tm); this.dirty = false; this.id = ''; this.k = null; }
};
A.itool = (e, v) => { tool.t = v; reNote(); }; A.iwhole = (e, v) => { tool.whole = v === '1'; reNote(); };
A.icol = (e, v) => { if (tool.t === 'm') tool.mc = v; else tool.c = v; reNote(); };
A.iundo = () => { if (!Ink.hist.length) return; Ink.fut.push(Ink.k); Ink.k = Ink.hist.pop(); Ink.paint(); Ink.mark(); };
A.iredo = () => { if (!Ink.fut.length) return; Ink.hist.push(Ink.k); Ink.k = Ink.fut.pop(); Ink.paint(); Ink.mark(); };
A.ipen = () => { tool.pen = !tool.pen; toast(tool.pen ? 'ペンだけで描きます。指では紙が動きます' : '指でも描けます'); reNote(); };
A.izoom = () => { tool.zoom = { 1: 1.5, 1.5: 2, 2: 1 }[tool.zoom]; reNote(); };
A.iclear = () => { if (!Ink.k.length) return; Ink.set([]); toast('ページを消しました', () => A.iundo()); };
A.ipage = (e, v) => { const n = cur(), p = nt.page + +v; if (p < 0 || p >= Math.max(1, n.pg || 1)) return; Ink.save(); nt.page = p; draw(); };
A.iadd = () => { Ink.save(); const n = cur(); upNote({ pg: Math.max(1, n.pg || 1) + 1 }); nt.page = cur().pg - 1; draw(); };
A.ipa = (e, v) => { Ink.pa = v; $('#paper').className = 'paper ' + v; upNote({ pa: v }); Ink.mark(); };

// ---- 復習 ----
const rv = { id: null, open: false };
const rate = (n, r) => { const v = n.rev || { s: 0, h: [] }, s = r === 0 ? 0 : r === 1 ? v.s : Math.min(v.s + 1, STEPS.length - 1); return { s, n: addD(today(), r === 0 ? 1 : r === 1 ? Math.max(1, Math.ceil(STEPS[v.s] / 2)) : STEPS[s]), h: [...(v.h || []), [today(), r]].slice(-30) }; };
const curveSvg = () => { const W = chartW(), H = 210, days = [0, 1, 3, 7, 14, 30], X = d => 40 + Math.sqrt(d / 30) * (W - 70), Y = r => 44 + (1 - r) * (H - 82); const seg = (a, b, k) => Array.from({ length: 21 }, (_, i) => { const d = a + (b - a) * i / 20; return `${i ? 'L' : 'M'}${X(d).toFixed(1)} ${Y(.18 + .82 * Math.exp(-(d - a) / k)).toFixed(1)}`; }).join(''); let s = `<path d="${seg(0, 30, 2.2)}" class="no"/>`; days.forEach((d, i) => { const e = days[i + 1]; if (e === undefined) return; s += `<path d="${seg(d, e, [2.2, 5, 11, 22, 48][i])}" class="yes"/>`; }); days.slice(1).forEach((d, i) => { const k = [2.2, 5, 11, 22, 48][i], l = d - days[i]; s += `<path d="M${X(d)} ${Y(.18 + .82 * Math.exp(-l / k))}V${Y(1)}" class="up"/><circle cx="${X(d)}" cy="${Y(1)}" r="5"/><text x="${X(d)}" y="${H - 8}" text-anchor="middle">${d}日後</text>`; }); return `<svg viewBox="0 0 ${W} ${H}" class="curve" role="img" aria-label="復習するたびに、わすれにくくなるイメージ"><path d="M40 ${Y(0.1)}H${W - 20}" class="ax"/>${s}<text x="${X(9)}" y="${Y(.2) - 10}">復習しないと</text><text x="${W - 12}" y="20" text-anchor="end">思い出すたびに、長もちする</text></svg>`; };
V.review = {
  still: () => false,
  html() {
    const due = dueNotes(), up = notes().filter(n => n.rev && n.rev.n > today()).sort((a, b) => a.rev.n < b.rev.n ? -1 : 1), n = rv.id && M.notes.get(rv.id);
    if (n) { const pg = [...M.ink.values()].filter(k => k.note === n.id && k.k.length).sort((a, b) => a.id < b.id ? -1 : 1), ph = picsOf(n.id), q1 = ph.filter(p => p.m.length); return `<header class="hd">${ibtn('rvx', '復習の一覧へ', 'left')}<h1>思い出してみよう</h1></header><article class="rvc"><small>${folder(n.fo) ? esc(folder(n.fo).name) : ''}${n.tags.map(t => ' #' + esc(t)).join('')}</small><h2>${esc(n.title || '無題')}</h2>${rv.open ? `${n.body ? `<p class="bd">${redHtml(n.body)}</p>` : ''}${pg.map(k => `<canvas class="paper ${k.pa}" data-rp="${k.id}" width="1000" height="1400"></canvas>`).join('')}${ph.map(p => phFig(p, 0, 1)).join('')}` : `${q1.length ? bubble('question', '赤いところに入る答えは？ 言ってから、タップしてたしかめよう。') + q1.map(p => phFig(p)).join('') : bubble('question', '見る前に、頭の中で言ってみて。どんな内容だった？')}${btn('rvo', q1.length ? '思い出せたか答える' : 'ノートを見る', q1.length ? 'check' : 'note', 'pri big')}`}</article>${rv.open ? `<div class="rate"><p>どのくらい思い出せた？</p><button type="button" data-a="rate:0"><b>わすれてた</b><small>明日もう一度</small></button><button type="button" data-a="rate:1"><b>あやふや</b><small>${diffD(today(), rate(n, 1).n)}日後</small></button><button type="button" data-a="rate:2"><b>おぼえてた</b><small>${diffD(today(), rate(n, 2).n)}日後</small></button></div>` : ''}`; }
    const q = dueQ(), dk = dueDecks(), a = dueAll().all, used = up.length || slog().length || decks().length;
    return `${subs('review')}${a ? '' : empty(used ? 'grin' : 'smile', used ? '今日の復習は、ぜんぶ終わり！' : 'まちがえた問題や、おぼえたいカードが、<br>わすれかけるころに出てくるよ。', used ? '' : btn('go:learn', '問題をといてみる', 'edit', 'pri'))}
    ${q.length ? `<section class="rvs"><div class="h2r"><h2>まちがえた問題<small>${q.length}問</small></h2>${btn('qdue', 'はじめる', 'play', 'pri')}</div>${bubble('question', 'ぼくも、前のきみと同じところでまちがえちゃった。丸つけして、教えて！', 'sm')}<p class="mut rvn"><span>${dueNames(q)}</span><button type="button" class="lk" data-a="qdp">ふつうにとく</button></p></section>` : ''}
    ${dk.length ? `<section class="rvs"><div class="h2r"><h2>暗記カード<small>${dueCn()}枚</small></h2>${dk.length < 2 ? btn('cgo:' + dk[0].id, 'はじめる', 'play', 'pri') : ''}</div>${dk.length < 2 ? `<p class="mut">${esc(dk[0].name)}</p>` : `<ul class="rl">${dk.map(d => `<li><button type="button" data-a="cgo:${d.id}"><b>${esc(d.name)}</b><small>${dueC(d).length}枚</small>${ic('right')}</button></li>`).join('')}</ul>`}</section>` : ''}
    ${due.length ? `<section class="rvs"><div class="h2r"><h2>ノート<small>${due.length}こ</small></h2>${btn('rvs:' + due[0].id, 'はじめる', 'play', 'pri')}</div><ul class="rl">${due.map(n => `<li><button type="button" data-a="rvs:${n.id}"><b>${esc(n.title || '無題')}</b><small>${n.tags.map(t => '#' + esc(t)).join(' ')} ${n.rev.n < today() ? `${diffD(n.rev.n, today())}日前の予定` : ''}</small>${ic('right')}</button></li>`).join('')}</ul></section>` : ''}
    <div class="folds">${tcFold()}${up.length ? fold('rvup', 'これからの復習', `ノート${up.length}こ`, `<ul class="rl">${up.slice(0, 30).map(n => `<li><button type="button" data-a="open:${n.id}"><b>${esc(n.title || '無題')}</b><small>${mdw(n.rev.n)}・${STEPS[n.rev.s]}日の間かく</small>${ic('right')}</button></li>`).join('')}</ul><div class="act l">${btn('ics', 'カレンダーに入れる', 'cal')}</div>`) : ''}
    ${fold('rvwhy', 'どうして何回も復習するの？', '', `<figure class="cv">${curveSvg()}<figcaption>わすれる速さのイメージ図です。まちがえた問題は 1・3・7日後、カードとノートは 1・3・7・14・30・60日後にもう一度出します。</figcaption></figure><p class="mut">人に教えると、自分もよくわかるようになります。だから、まちがえた問題は、フワリンに教えて復習します。</p><p class="mut">ノートは「復習に入れる」をおすか、「苦手」のタグをつけると、復習に入ります。</p>`)}</div>`;
  },
  init() { $$('[data-rp]').forEach(c => drawAll(c.getContext('2d'), M.ink.get(c.dataset.rp).k)); loadPhs(); }, leave() { rv.id = null; rv.open = false; }
};
A.rvs = (e, id) => { rv.id = id; rv.open = false; draw('+'); scrollTo(0, 0); }; A.rvo = () => { rv.open = true; draw(); }; A.rvx = () => { rv.id = null; draw('-'); };
A.rate = (e, r) => { const n = clone(M.notes.get(rv.id)), old = clone(n); n.rev = rate(n, +r); const k = 'r:' + n.id; bonus(today(), k, true); Store.put('notes', n, true); const nx = dueNotes()[0]; rv.id = nx?.id || null; rv.open = false; draw(nx ? '+' : '-'); scrollTo(0, 0); toast(`次は${mdw(n.rev.n)}。＋5ポイント`, () => { Store.put('notes', old); bonus(today(), k, false); }); };
A.ics = () => {
  const by = {}; notes().filter(n => n.rev).forEach(n => { const d = n.rev.n < today() ? today() : n.rev.n; (by[d] = by[d] || []).push(n.title || '無題'); });
  const c = s => s.replace(/[\\;,]/g, '\\$&').replace(/\n/g, '\\n'), f = d => d.replace(/-/g, ''), st = new Date().toISOString().replace(/[-:]|\.\d+/g, ''), ev = (id, d, t, x) => ['BEGIN:VEVENT', `UID:${id}@study-fuwari`, `DTSTAMP:${st}`, `DTSTART:${f(d)}T190000`, `DTEND:${f(d)}T191500`, `SUMMARY:${c(t)}`, x ? `DESCRIPTION:${c(x)}` : '', 'BEGIN:VALARM', 'ACTION:DISPLAY', 'TRIGGER:PT0M', `DESCRIPTION:${c(t)}`, 'END:VALARM', 'END:VEVENT'].filter(Boolean);
  const l = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//StudyFuwari//JA', ...Object.entries(by).flatMap(([d, t]) => ev('rev-' + d, d, `復習 ${t.length}こ（StudyFuwari）`, t.join('\n'))), 'END:VCALENDAR'];
  saveFile('fukushu.ics', l.map(x => x.match(/.{1,24}/gu).join('\r\n ')).join('\r\n') + '\r\n', 'カレンダー用のファイルを保存しました。ひらくと、夜7時の通知つきで入ります');
};
