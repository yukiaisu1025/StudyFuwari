// ===== 勉強（スタディーズ・アンダースタンド・まちがえた問題の復習） =====
// 問題と解説は js/sg/ に教科ごとに入っている（tools/make-sg.mjs が作る）。はじめて使うときに、その教科だけ読む。
// 最初から読むのは、単元の目録（js/sg/units.js の UL）だけ。
const SJ5 = [['ja', '国語'], ['ma', '数学'], ['en', '英語'], ['sc', '理科'], ['so', '社会']], ADVN = 60, sjN = k => SJ5.find(x => x[0] === k)[1];
const UN = new Map(UL.map(([id, sj, g, nm, short, n, les, f, adv]) => [id, { id, sj, g, name: nm === '入試' ? sjN(sj) + 'の入試問題' : nm, short: nm === '入試' ? '入試の' + sjN(sj) : short || nm, n, les, f, adv, hi: g === 8 }]));
// まちがえた問題は 1日後・3日後・7日後 に出して、3回つづけてできたら卒業
const WSTEP = 3, WMAX = 80, QKEY = 'study-fuwari-quiz';
const isHi = () => P().grade[0] !== 'j', gnum = () => isHi() ? 0 : +P().grade[1];
const uOf = k => UN.get(k.split('@')[0]), isAdv = k => k.includes('@');
const sdoc = k => M.study.get(k.replace('@', '_')) || { id: k.replace('@', '_'), h: [], seen: [], w: {} };
const putS = d => { d.u = Math.max(Date.now(), (M.study.get(d.id)?.u || 0) + 1); Store.load('study', d); Store.disk('study', d); };   // 同期は、終わったときにまとめて
const keyOf = id => id.replace('_adv', '@adv');
const rkOf = s => s >= 95 ? 'S' : s >= 85 ? 'A' : s >= 70 ? 'B' : s >= 55 ? 'C' : s >= 40 ? 'D' : 'E';
const bestS = k => { const h = sdoc(k).h; return h.length ? Math.max(...h.map(x => x[1])) : null; };
const lastS = k => sdoc(k).h.at(-1)?.[1] ?? null;
// 今日出しなおす問題（問題の番号 '単元-何番' の一覧）
const dueQ = () => { const t = today(), r = []; for (const d of M.study.values()) if (UN.has(d.id.replace('_adv', ''))) for (const i in d.w || {}) if (d.w[i].n <= t) r.push([d.w[i].n, keyOf(d.id) + '-' + i]); return r.sort((a, b) => a[0] < b[0] ? -1 : 1).map(x => x[1]); };
const dueNames = l => { const a = [...new Set(l.map(q => uOf(q.replace(/-\d+$/, '')).short))]; return a.slice(0, 3).map(esc).join('、') + (a.length > 3 ? 'など' : ''); };
const wrongs = k => Object.keys(sdoc(k).w || {}).map(i => k + '-' + i);
const rkb = (s, cls = '') => s === null ? `<i class="rk no ${cls}">まだ</i>` : `<i class="rk r${rkOf(s)} ${cls}">${rkOf(s)}</i>`;

// ---- 問題データを読む ----
const SGL = {
  p: {}, ok: new Set(),
  kb: { kit: 147, adv: 90, 'h-en': 177, 'h-ja': 151, 'h-ma': 367, 'h-sc': 256, 'h-so': 242, 'j-en': 222, 'j-ja': 83, 'j-ma': 150, 'j-sc': 324, 'j-so': 377 }, got: {},   // だいたいの大きさ（KB）と、とどいた分。進みぐあいを出すため
  one(n) {
    return this.p[n] ||= (async () => {
      const r = await fetch(`js/sg/${n}.js`); if (!r.ok) throw new Error(n); let t = ''; const rd = r.body?.getReader?.(), dc = new TextDecoder(); this.got[n] = 0;
      if (rd) for (;;) { const { done, value } = await rd.read(); if (done) break; t += dc.decode(value, { stream: true }); this.got[n] += value.length / 1000; } else t = await r.text();
      const s = document.createElement('script'); s.textContent = `${t + dc.decode()}\n//# sourceURL=js/sg/${n}.js`; document.head.append(s); s.remove(); this.ok.add(n);
    })().catch(e => { delete this.p[n]; this.got[n] = 0; throw e; });
  },
  set: ks => { const r = new Set(ks.map(k => (uOf(k).hi ? 'h-' : 'j-') + uOf(k).sj)); if (ks.some(isAdv)) r.add('adv'); return [...r]; },
  has(ks) { return this.ok.has('kit') && this.set(ks).every(n => this.ok.has(n)); },
  async need(ks, set) {
    const l = ['kit', ...this.set(ks)].filter(n => !this.ok.has(n)), all = l.reduce((a, n) => a + this.kb[n], 0), t = set && setInterval(() => { const g = l.reduce((a, n) => a + Math.min(this.kb[n], this.got[n] || 0), 0); if (g) set(Math.min(.97, g / all)); }, 80);
    try { for (const n of l) await this.one(n); } finally { clearInterval(t); }
  },
  // ブラウザ版：電波がなくても使えるように、自分の学年の教科をあとから少しずつ端末に置いておく
  warm() { if (!WEB || this.wm || !navigator.serviceWorker?.controller || navigator.connection?.saveData) return; this.wm = 1; setTimeout(async () => { for (const n of ['kit', ...SJ5.map(([s]) => (isHi() ? 'h-' : 'j-') + s)]) try { if (!this.ok.has(n)) await (await fetch(`js/sg/${n}.js`)).arrayBuffer(); } catch (e) { return; } }, 4000); }
};
async function withSG(ks, f) {
  if (SGL.has(ks)) return f(); const sj = [...new Set(ks.map(k => uOf(k).sj))];
  if (await waitBox(`${sj.length === 1 ? sjN(sj[0]) + 'の' : ''}問題を準備しているよ`, set => SGL.need(ks, set), { ng: '問題を読みこめませんでした。電波のあるところで、もう一度ためしてね' })) f();
}
// 文字の大きさや改行のつかない、問題文のかざり（分数・太字・下線・ベクトル）は Study Go と同じものを使う
const fm = s => SG.fmt(s).replace(/√/g, '<span class="rt">√</span>'), fline = s => SG.plain(s || '').replace(/^ふぁ(\.{3}|…)\s*/, '').replace(/(\.{3}|…)+$/, '。').replace(/。+$/, '。').replace(/([！？])。$/, '$1');

// ---- 勉強タブ ----
const lr = { lv: null, sj: null, id: null, i: 0, all: false };
const lrLv = () => lr.lv ?? (isHi() ? 'h' : 'j');
const uList = (lv, sj) => [...UN.values()].filter(u => (lv === 'h') === u.hi && u.sj === sj);
const GN = { 0: '中学 共通', 1: '中学1年', 2: '中学2年', 3: '中学3年', 9: '入試対策' };
const uGroup = u => u.hi || (u.sj === 'so' && u.f) ? u.f : GN[u.g];     // 社会は、学校で進む順番がちがうので分野ごと
const slog = () => [...M.study.values()].filter(d => !d.id.endsWith('_adv') && UN.has(d.id) && d.h?.length);
// おすすめ： ①点がのびそうな単元 ②まだやっていない単元（学年に合うもの。にがてな科目、最近やっていない教科の順）
function suggest(p = P()) {
  const t = today(), hi = p.grade[0] !== 'j', g = hi ? 0 : +p.grade[1], wk = p.weak || [], r = [], by = minsBySubj(addD(t, -13), t), use = u => hi === u.hi && (u.hi || u.g <= g || (u.g === 9 && g === 3));
  const weak = slog().map(d => [UN.get(d.id), d.h.at(-1)]).filter(([u, h]) => use(u) && h[1] < 70 && h[0] < t).sort((a, b) => a[1][1] - b[1][1]).slice(0, 2); weak.forEach(([u, h]) => r.push([u, `前回${h[1]}点・もう1回`]));
  const seen = new Set(r.map(x => x[0].sj)), un = [...UN.values()].filter(u => use(u) && !sdoc(u.id).h.length && u.id !== 'e-listen');
  for (const [sj] of [...SJ5].sort((a, b) => wk.includes(b[0]) - wk.includes(a[0]) || (by[a[0]] || 0) - (by[b[0]] || 0))) { if (r.length >= 3) break; if (seen.has(sj)) continue; const l = un.filter(u => u.sj === sj), u = l.find(u => u.hi || u.g === g) || l.find(u => u.g < 9) || l[0]; if (u) { r.push([u, `${wk.includes(sj) ? 'にがてな科目・' : ''}${u.les ? 'まずは解説から' : 'まだやっていない単元'}`]); seen.add(sj); } }
  return r.slice(0, 3);
}
const uRow = (u, note) => { const b = bestS(u.id), w = wrongs(u.id).length; return `<li style="--c:${esc(subj(u.sj).c)}"><button type="button" data-a="uopen:${u.id}">${rkb(b)}<span><b>${esc(u.name)}</b><small>${note || `${u.n}問${u.les ? '・解説つき' : ''}${w ? `<em class="rd">まちがい${w}</em>` : ''}`}</small></span>${ic('right')}</button></li>`; };
V.learn = {
  html() {
    SGL.warm(); const lv = lrLv(), sj = lr.sj || (lr.sj = 'ma'), l = uList(lv, sj), qs = qSaved(), g = gnum(), done = SJ5.map(([k]) => { const a = uList(lv, k); return a.filter(u => bestS(u.id) >= 70).length / a.length; }), sg = suggest();
    const gs = [...new Set(l.map(uGroup))], cur = lv === 'j' && !isHi() ? GN[g] : ''; if (cur && gs.includes(cur)) gs.sort((a, b) => (b === cur) - (a === cur));
    return `${subs('learn')}
    ${qs ? `<button type="button" class="rvrow pl" data-a="qback">${ic('play')}<span><b>つづきから</b><small>${esc(qs.name)}・${qs.i}／${qs.n}問まで</small></span>${ic('right')}</button>` : ''}
    <div class="lrn"><section><h2>きょうのおすすめ</h2><ul class="uls sug">${sg.map(([u, w]) => uRow(u, `${chip(u.sj)}　${esc(w)}`)).join('')}</ul></section>
    <section><div class="h2r"><h2>単元からえらぶ</h2>${seg('llv', lv, [['j', '中学'], ['h', '高校']])}</div>
    <div class="sjt" role="group" aria-label="教科">${SJ5.map(([k, n], i) => `<button type="button" data-a="lsj:${k}" aria-pressed="${k === sj}" style="--c:${esc(subj(k).c)}"><b>${lv === 'h' && k === 'so' ? '地歴公民' : n}</b><i><s style="width:${done[i] * 100}%"></s></i></button>`).join('')}</div>
    ${gs.map(k => { const a = l.filter(u => uGroup(u) === k); return `<h3 class="ugh">${esc(k)}<small>${a.filter(u => bestS(u.id) >= 70).length}／${a.length}</small></h3><ul class="uls">${a.map(u => uRow(u)).join('')}</ul>`; }).join('')}
    <p class="mut lfoot">B（70点）以上で、その単元はクリア。教科の下の線がのびていきます。</p></section></div>`;
  }
};
const LMV = '.ugh,.uls:not(.sug)';
A.llv = (e, v) => { lr.lv = v; draw(v === 'h' ? '+' : '-', LMV); }; A.lsj = (e, v) => { const m = Mo.dir(SJ5.map(x => x[0]), lr.sj, v); lr.sj = v; draw(m, LMV); };
A.uopen = (e, id) => { const u = UN.get(id); if (!u) return; closeSheet(); lr.id = id; lr.sj = u.sj; if (u.hi !== (lrLv() === 'h')) lr.lv = u.hi ? 'h' : 'j'; go('unit'); };

// ---- 単元のページ ----
const qset = () => ({ n: 10, ch: 0, ...(P().sq || {}) });
V.unit = {
  tab: 'learn',
  html() {
    const u = UN.get(lr.id); if (!u) { setTimeout(() => go('learn')); return ''; }
    const d = sdoc(u.id), b = bestS(u.id), w = wrongs(u.id), wa = wrongs(u.id + '@adv'), due = [...w, ...wa].filter(q => { const [k, i] = qsp(q); return sdoc(k).w[i].n <= today(); }).length, s = qset(), h = d.h.slice(-8), ab = bestS(u.id + '@adv'), open = b !== null && b >= 70, ls = u.id === 'e-listen';
    return `<header class="hd">${ibtn('go:learn', '勉強へもどる', 'left')}<h1>${esc(u.name)}</h1></header>
    <p class="gk">${chip(u.sj)}<span>${esc(u.hi ? '高校・' + u.f : GN[u.g])}</span><span>問題${u.n}問</span></p>
    <div class="unt"><section><div class="urk">${b === null ? `${fuwa(u.les ? 'smile' : 'fight')}<p>${u.les ? 'はじめての単元は、まず解説をさっと読むのがおすすめ。' : ls ? '会話や放送を聞いて答えるテスト。音を出せるところでね。' : 'まずは10問、ためしにといてみよう。'}</p>` : `${rkb(b, 'big')}<div><p>いちばんいい記録<b>${b}点</b></p><div class="uhs" role="img" aria-label="これまでの点数：${h.map(x => x[1]).join('、')}">${h.map(x => `<i style="height:${Math.max(6, x[1])}%"><small>${x[1]}</small></i>`).join('')}</div></div>`}</div>
    <div class="act l">${u.les ? btn('les:' + u.id, `解説を読む（${u.les}枚）`, 'book', b === null ? 'pri big' : 'big') : ''}${btn('qgo:' + u.id, 'スタディーズをはじめる', 'edit', u.les && b === null ? 'big' : 'pri big')}</div>
    <div class="uop"><div><span>問題の数</span>${seg('qn', String(s.n), [['5', '5問'], ['10', '10問'], ['20', '20問']])}</div>${ls ? '' : `<label class="sw"><input type="checkbox" id="q-ch" data-c="qch"${s.ch ? ' checked' : ''}><span>えらんで答える問題だけにする</span></label>`}</div></section>
    <section>${w.length + wa.length ? `<h2>まちがえた問題</h2><p class="mut">${w.length + wa.length}問あります。1日後・3日後・7日後に出しなおして、${WSTEP}回できたら卒業です。</p><div class="act l">${btn('qwr:' + u.id, `フワリンに教える${due ? `（今日の${due}問）` : ''}`, 'review', due ? 'pri' : '')}</div>` : ''}
    ${u.adv ? `<h2>応用</h2>${open ? `<div class="uad">${rkb(ab)}<p>自分で書いて答える、${ADVN}問の応用問題。</p>${btn('qgo:' + u.id + '@adv', '応用に挑戦', 'flag')}</div>` : `<p class="mut">B（70点）以上をとると、応用問題${ADVN}問に挑戦できます。</p>`}` : ''}
    <h2>計画に入れる</h2><p class="mut">やり終わると、自動でチェックがつきます。</p><div class="qd">${[[0, '今日'], [1, '明日'], [3, '3日後'], [7, '1週間後']].map(([n, t]) => `<button type="button" data-a="uplan:${n}">${t}</button>`).join('')}</div></section></div>`;
  }
};
const qsp = q => { const i = q.lastIndexOf('-'); return [q.slice(0, i), q.slice(i + 1)]; };
A.qn = (e, v) => setP({ sq: { ...qset(), n: +v } }); A.qch = e => setP({ sq: { ...qset(), ch: e.checked ? 1 : 0 } });
A.uplan = (e, n) => { const u = UN.get(lr.id), d = addD(today(), +n), t = Store.put('tasks', { id: uid(), title: `スタディーズ「${u.name}」`, sj: u.sj, est: 15, pr: 2, date: d, un: u.id }); toast(`${+n ? mdw(d) : '今日'}の予定に入れました`, () => Store.del('tasks', t.id)); };

// ---- アンダースタンド（解説） ----
const LF = ['smile', 'wink', 'grin', 'normal', 'smug', 'love', 'sparkle'];
A.les = (e, id) => { const u = UN.get(id); if (!u?.les) return; closeSheet(); withSG([id], () => { lr.id = id; lr.i = 0; lr.t = { at: Date.now(), last: Date.now(), sec: 0 }; go('les'); }); };
const lsBeat = () => { const t = lr.t, n = Date.now(); if (t) { t.sec += Math.min(120, (n - t.last) / 1000); t.last = n; } };
V.les = {
  tab: 'learn', still: () => true,
  html() {
    const u = UN.get(lr.id), sl = u && SGL.has([u.id]) && SG.LESSONS?.[u.id], s = sl?.[lr.i]; if (!s) { setTimeout(() => go('learn')); return ''; }
    const end = lr.i === sl.length - 1;
    return `<header class="hd">${ibtn('uopen:' + u.id, '単元のページへ', 'x')}<div class="cpr"><i><s style="width:${(lr.i + 1) / sl.length * 100}%"></s></i><b>${lr.i + 1}／${sl.length}</b></div></header>
    <p class="gk">${chip(u.sj)}<span>${esc(u.name)}</span></p>
    <article class="sld" id="sld"><h1>${esc(s[0])}</h1><div class="stx">${sldBody(s[1])}</div>${s[4] ? `<div class="fig">${SG.fig.render(s[4])}</div>` : ''}${s[2] ? `<div class="exm"><small>例</small><p>${fm(s[2])}</p></div>` : ''}${s[3] ? bubble(LF[lr.i % LF.length], fline(s[3]), 'sm') : ''}</article>
    <div class="qft">${btn('lmv:-1', '前へ', 'left', lr.i ? '' : 'off')}${end ? btn('qgo:' + u.id, 'スタディーズへ', 'edit', 'pri big') : btn('lmv:1', 'つぎへ', 'right', 'pri big')}</div>`;
  },
  init() { const e = $('#sld'); let x = null; e.ontouchstart = v => { x = v.touches[0]; }; e.ontouchend = v => { if (!x) return; const c = v.changedTouches[0], dx = c.clientX - x.clientX, dy = c.clientY - x.clientY; x = null; if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.8) A.lmv(null, dx < 0 ? 1 : -1); }; },
  leave() { lsBeat(); const t = lr.t; lr.t = null; if (t && t.sec >= 60 && !T.run && !X?.run) addLog(UN.get(lr.id).sj, t.sec, t.at, 's', 'u:' + lr.id); }
};
// 「・」ではじまる行は、箇条書きにして読みやすくする
const sldBody = s => { let r = '', li = false; for (const x of String(s).split('\n')) { const b = /^・/.test(x); if (b !== li) r += b ? '<ul>' : '</ul>'; li = b; r += b ? `<li>${fm(x.slice(1))}</li>` : `<p>${fm(x)}</p>`; } return r + (li ? '</ul>' : ''); };
A.lmv = (e, n) => { const l = SG.LESSONS[lr.id].length, i = lr.i + +n; if (i < 0 || i >= l) return; lsBeat(); lr.i = i; draw(+n > 0 ? '+' : '-', '.sld'); scrollTo(0, 0); };

// ---- スタディーズ（問題をとく） ----
let qz = null;
const qItem = () => qz?.it[qz.i], qOf = it => SG.byId(it.id), qBusy = () => qz && !qz.fin;
const qSaved = () => { if (Store.demo) return null; if (qBusy()) return qz.it[qz.i]?.done && qz.i + 1 >= qz.it.length ? null : { name: qz.name, i: qz.i + (qItem().done ? 1 : 0), n: qz.it.length }; try { const o = JSON.parse(localStorage.getItem(QKEY) || 'null'); return o?.v === 1 && Array.isArray(o.it) && o.it.every(x => UN.has(x.id.split('@')[0].replace(/-\d+$/, ''))) && Date.now() - o.at < 7 * 864e5 ? { ...o, n: o.it.length } : null; } catch (e) { return null; } };
const qSave = () => { if (Store.demo) return; try { if (!qBusy()) localStorage.removeItem(QKEY); else localStorage.setItem(QKEY, JSON.stringify({ v: 1, at: Date.now(), key: qz.key, name: qz.name, i: qz.i, tc: qz.tc, it: qz.it.map(({ id, m, o, ok, hint, rv, done, fw, fg, me, wd, j, tn }) => ({ id, m, o, ok, hint, rv, done, fw, fg, me, wd, j, tn })) })); } catch (e) { } };
const nz = (q, c) => SG.norm(SG.ascii(String(c)), q.inp || 'math');
// えらぶ問題の、まちがいの選択肢を3つにそろえる（順番がちがうだけの、正しい答えと同じ意味のものは入れない）
function others(q) {
  const seen = new Set([nz(q, q.a)]), r = [], add = c => { const k = nz(q, c); if (k && !seen.has(k) && !(q.inp !== 'en' && okA(q, SG.ascii(c)))) { seen.add(k); r.push(String(c)); } }; (q.ch || []).forEach(c => { if (c !== null && c !== undefined && String(c).trim()) add(c); });
  if (r.length < 3) { const m = String(q.a).match(/^([−-])?(\d+(?:\.\d+)?)([^\d.].*)?$/); if (m) { const v = (m[1] ? -1 : 1) * parseFloat(m[2]); for (const c of mix([v + 1, v - 1, v * 2, v + 2, v - 2, -v, v + 10, Math.round(v / 2)])) if (r.length < 3 && c !== v && Number.isFinite(c)) add(SG.N(+c.toFixed(4)) + (m[3] || '')); } }
  return r.slice(0, 3);
}
// 出し方を決める： ch えらぶ・in 書く・or ならべる・fi 図や表に書きこむ・es 英作文・ls 聞く
function qMode(q, only) {
  const it = { id: q.id }; if (q.w === 'essay') it.m = 'es'; else if (q.w === 'listen') it.m = 'ls'; else if (q.w === 'fill') it.m = 'fi'; else if (q.mode === 'input' && !q.w) it.m = 'in';
  else { const c = others(q), half = Math.random() < .5; it.m = q.mode === 'choice' ? 'ch' : q.w === 'order' ? (q.mode !== 'order' && c.length >= 2 && (only || half) ? 'ch' : 'or') : only || half ? 'ch' : 'in'; if (it.m === 'ch' && !c.length) it.m = q.w === 'order' ? 'or' : 'in'; if (it.m === 'ch') it.o = mix([String(q.a), ...c]); if (it.m === 'or') { const s = [...q.order, ...(q.extra || [])]; let t = mix(s); for (let i = 0; i < 5 && t.join(' ') === q.order.join(' '); i++) t = mix(s); it.o = t; } }
  return it;
}
// 1回ぶんを作る。まだ出ていない問題を先に。前にまちがえた問題も、おわりに2問まで入れる
function qMake(k) {
  const s = qset(), adv = isAdv(k), bank = SG.bank(k), d = sdoc(k), seen = new Set(d.seen), num = q => +qsp(q.id)[1], used = new Set(), only = s.ch && !adv;
  const rev = mix(wrongs(k)).slice(0, s.n > 5 ? 2 : 1).map(i => SG.byId(i)).filter(q => q && !(only && ['fill', 'essay', 'listen'].includes(q.w))); rev.forEach(q => used.add(SG.qKey(q)));
  const main = []; let es = 0; for (const q of mix(bank).sort((a, b) => seen.has(num(a)) - seen.has(num(b)))) { if (main.length >= s.n - rev.length) break; const key = SG.qKey(q); if (used.has(key) || (only && (q.w === 'fill' || q.w === 'essay' || (!q.w && others(q).length < 2))) || (q.w === 'essay' && es)) continue; used.add(key); if (q.w === 'essay') es++; main.push(q); }
  return [...main.map(q => qMode(q, only)), ...rev.map(q => ({ ...qMode(q, only), rv: 1 }))];
}
const qOpen = (key, name, it, x = {}) => { if (!it.length) { toast('出せる問題がありませんでした'); return; } qz = { ...x, key, name, it, i: 0, sec: 0, at: Date.now(), last: Date.now() }; qSave(); go('quiz'); };
const qName = k => uOf(k).name + (isAdv(k) ? '（応用）' : '');
// とちゅうの回があるときは、消してよいか先に聞く
let qnext = null;
const qNew = f => { const s = qSaved(); if (s && s.i > 0) { qnext = f; openSheet('qover'); } else f(); };
SH.qover = () => { const s = qSaved(); return s && { title: 'とちゅうの問題があります', html: `<p>「${esc(s.name)}」が、${s.i}／${s.n}問までで止まっています。</p><div class="act">${btn('qover', '新しくはじめる', 'edit')}${btn('qback', 'つづきをやる', 'play', 'pri')}</div>` }; };
A.qover = () => { const f = qnext; qnext = null; closeSheet(); f?.(); };
A.qgo = (e, k) => { if (uOf(k)) qNew(() => withSG([k], () => qOpen(k, qName(k), qMake(k)))); };
const qRev = (ids, key, name) => withSG([...new Set(ids.map(q => qsp(q)[0]))], () => qOpen(key, name, ids.map(i => SG.byId(i)).filter(Boolean).map(q => ({ ...qMode(q, false), rv: 1 }))));
A.qdp = () => {   // ふつうにとく（フワリンに教えるほうは js/teach.js）
  const l = dueQ().slice(0, 20); if (l.length) qNew(() => qRev(mix(l), 'rv', 'まちがえた問題の復習')); };
A.qback = () => {
  closeSheet(); if (qBusy() && qz.it.some(x => x.done)) { if (qItem().done) qStep(); qz.last = Date.now(); if (qBusy()) go('quiz'); return; }
  const s = qSaved(); if (!s) { draw(); return; } withSG([...new Set(s.it.map(x => qsp(x.id)[0]))], () => { const it = s.it.filter(x => SG.byId(x.id)), i = it.findIndex(x => !x.done); if (i < 0) { qz = null; qSave(); draw(); return; } qz = { key: s.key, name: s.name, tc: s.tc, it, i, sec: 0, at: Date.now(), last: Date.now() }; go('quiz'); });
};
const qBeat = () => { const n = Date.now(); qz.sec += Math.min(180, Math.max(0, (n - qz.last) / 1000)); qz.last = n; };
const qLog = () => { if (T.run || X?.run) qz.sec = 0; if (qz.sec >= 60) { const k = qz.key.replace(/^rv:?/, ''), u = uOf(k) || uOf(qsp(qz.it[0].id)[0]); addLog(u.sj, qz.sec, qz.at, 's', k && u ? 'u:' + u.id : ''); qz.log = (qz.log || 0) + qz.sec / 60; qz.lsj = u.sj; qz.sec = 0; qz.at = Date.now(); } };

const MN = { ch: 'えらぶ', in: '書いて答える', or: 'ならべかえ', fi: 'あなうめ', es: '自由英作文', ls: 'リスニング' };
const withU = (q, v) => String(v) + (q.inp === 'num' && q.un && /^[−-]?\d/.test(String(v)) ? q.un : '');
// 答え合わせ。数字の答えは、単位をつけて書いても正解にする（「第19条」「0.75km²」など）
const YOMI = { 温帯: 'おんたい', 熱帯: 'ねったい', 乾燥帯: 'かんそうたい', 寒帯: 'かんたい', 高山気候: 'こうざんきこう' };   // 元の問題に、ひらがなの答えがなかったもの
const sq = s => String(s).normalize('NFKC').replace(/[\s・]/g, '').toLowerCase(), okA = (q, u) => { if (SG.check(q, u) || (YOMI[q.a] && sq(u) === YOMI[q.a])) return true; if (!q.un) return false; const a = sq(u).replace(/^第/, ''), n = sq(q.un), l = [n, n.replace(/前$/, ''), n.split('/')[0]].find(x => x && a.endsWith(x)); return !!l && a.length > l.length && !!SG.check(q, a.slice(0, -l.length)); };
// iPhoneの数字だけのキーボードにはマイナスがないので、マイナスや分数の答えのときはふつうのキーボードにする
const kbd = b => (b.inp === 'num' && [b.a, ...(b.acc || [])].every(a => /^[\d.,]+$/.test(String(a))) ? ' inputmode="decimal"' : '');
const enT = q => uOf(qsp(q.id)[0]).sj === 'en';
function qArea(it, q) {
  const off = it.done ? ' disabled' : '';
  if (it.m === 'ch') return `<div class="ops">${it.o.map((c, i) => `<button type="button" data-a="qpick:${i}" class="${!it.fg && it.fw && c === it.fw ? 'out' : !it.done ? '' : c === String(q.a) ? 'ok' : c === it.u ? 'ng' : 'off'}"${!it.fg && it.fw && c === it.fw ? ' disabled' : off}><span>${fm(withU(q, c))}</span>${it.done && c === String(q.a) ? hana('mini') : ''}</button>`).join('')}</div>`;
  if (it.m === 'or') { const p = it.p || (it.p = []); return `<div class="ora${q.sep ? ' sq' : ''}" aria-label="ならべたところ">${p.length ? p.map((t, k) => `<button type="button" data-a="qun:${k}"${off}>${esc(it.o[t])}</button>`).join(q.sep ? '<i>→</i>' : '') : `<span class="mut">${q.sep ? '古い順にタップしてね' : (q.extra || []).length ? `下の語をタップしてならべてね（使わない語が${q.extra.length}つ）` : '下の語をタップしてならべてね'}</span>`}</div>${it.done ? '' : `<div class="orp">${it.o.map((t, k) => `<button type="button" data-a="qput:${k}"${p.includes(k) ? ' disabled' : ''}>${esc(t)}</button>`).join('')}</div>`}`; }
  if (it.m === 'es') { const c = SG.essay.counts(it.u || ''); return `<textarea id="qA" data-q="es" rows="7" placeholder="ここに英語で書いてね" autocomplete="off" autocapitalize="sentences" autocorrect="off" spellcheck="false" aria-label="英作文"${off}>${esc(it.u || '')}</textarea><p class="mut" id="qC" aria-live="polite">${c.w}語・${c.s}文</p>`; }
  if (it.m === 'ls') return lsArea(it, q);
  if (it.m === 'fi') { if (q.fig) return it.done ? '' : '<p class="mut">図の中の四角に書きこんでね。ひらがなでもOK。</p>'; const PH = { kana: 'ひらがなでもOK', ja: '答え', en: '英語で', num: '数字で', math: '答え' }; return `<div class="fil">${q.blanks.map((b, j) => `<label class="${it.done ? it.r[j] ? 'ok' : 'ng' : ''}"><span><b>（${esc(b.k)}）</b>${fm(b.q || '')}</span><span class="inu"><input class="fbx" data-k="${esc(b.k)}" data-q="fi" value="${esc(it.v?.[b.k] || '')}" placeholder="${PH[b.inp || 'kana']}" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="next"${kbd(b)}${off}>${b.un ? `<i>${esc(b.un)}</i>` : ''}</span></label>`).join('')}</div>`; }
  const inp = q.inp || 'math', ph = { math: '例：3/4、x = 2', en: '英語で', kana: /^[ぁ-んー・、\s]+$/.test(q.a) ? 'ひらがなで' : 'ひらがなでもOK', ja: '答え', num: '数字で' }[inp];
  return `<div class="inu ans"><input id="qA" data-q="in" placeholder="${ph}" value="${esc(it.u || '')}" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done"${kbd(q)} aria-label="答え"${off}>${inp === 'num' && q.un ? `<i>${esc(q.un)}</i>` : ''}</div>${inp === 'math' && !it.done ? keysHtml(q) : ''}`;
}
// 数学の記号のキー（キーボードに出にくいもの）。答えに出てくる文字があれば、それも足す
function keysHtml(q) { const v = [...new Set((SG.plain(q.a).match(/[a-z]/g) || []).filter(c => 'xyabnmpikt'.includes(c)))].slice(0, 3), more = ['<', '>', '³', 'π', '≦', '≧', '°', ':'].filter(c => String(q.a).includes(c)), k = [...(v.length ? v : ['x', 'y']), '−', '+', '/', '=', '²', '√', '±', '(', ')', ',', ...more]; return `<div class="kys" role="group" aria-label="記号">${k.map(c => `<button type="button" data-a="qkey:${esc(c)}">${esc(c)}</button>`).join('')}<button type="button" class="w" data-a="qkey:BS">1字消す</button></div><p class="mut kyt">分数は 3/4、2乗は x²、ルートは √2 のように書いてね。</p>`; }
const figFill = (it, q) => `<div class="fig"><div class="fwr${q.fig.t === 'map' ? '' : ' sm'}">${SG.fig.render(q.fig)}${SG.fig.spots(q.fig).map(p => { const j = q.blanks.findIndex(b => b.k === p.k); return `<label class="fsp ${it.done ? it.r[j] ? 'ok' : 'ng' : ''}" style="left:${p.x.toFixed(2)}%;top:${p.y.toFixed(2)}%"><b>${esc(p.k)}</b><input class="fbx" data-k="${esc(p.k)}" data-q="fi" value="${esc(it.v?.[p.k] || '')}" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="next" aria-label="（${esc(p.k)}）の答え"${it.done ? ' disabled' : ''}></label>`; }).join('')}</div></div>`;
const OKT = [['sparkle', '正解！'], ['grin', 'すごい！'], ['smile', 'その調子！'], ['wink', 'ばっちり！']], NGT = [['sad', 'おしい！'], ['fight', 'だいじょうぶ！'], ['shy', 'ドンマイ！']];
function qBack(it, q) {
  const h = tHead(it), t = h ? h[0] : (it.ok ? OKT : NGT)[qz.i % (it.ok ? 4 : 3)][1], old = !it.ok && tcHint(it.id); let b = '';
  if (it.m === 'fi') b = `<ul class="flr">${q.blanks.map((x, j) => `<li class="${it.r[j] ? 'ok' : 'ng'}">${ic(it.r[j] ? 'check' : 'x')}<span><b>（${esc(x.k)}）${esc(x.a)}${esc(x.un || '')}</b>${it.r[j] ? '' : `<small>きみの答え：${esc(it.v[x.k])}</small>`}</span></li>`).join('')}</ul>`;
  else if (it.m === 'ls') b = `<ul class="flr">${q.qs.map((s, j) => `<li class="${it.r[j] ? 'ok' : 'ng'}">${ic(it.r[j] ? 'check' : 'x')}<span>${s.ask ? `<small>${esc(s.ask)}</small>` : ''}<b>${esc(SG.listen.chName(s, s.a))}</b>${it.r[j] ? '' : `<small>きみの答え：${esc(SG.listen.chName(s, it.v[j]))}</small>`}${s.exp ? `<span class="ex">${fm(s.exp)}</span>` : ''}</span></li>`).join('')}</ul><details class="scr"><summary>放送文を見る</summary>${scriptHtml(q)}</details>`;
  else if (it.m === 'es') { const g = it.g || (it.g = SG.essay.grade(q, it.u)); b = `<p>正確さ<b class="big">${g.acc}%</b><small>（80%以上で、条件もぜんぶできたら正解）</small></p><ul class="flr">${g.conds.map(c => `<li class="${c.ok ? 'ok' : 'ng'}">${ic(c.ok ? 'check' : 'x')}<span>${esc(c.label)}<small>${esc(c.detail)}</small></span></li>`).join('')}</ul>${g.issues.length ? `<p class="mt"><b>直したいところ</b></p><ul class="iss">${g.issues.map(x => `<li>${x.s ? `<b>${esc(x.s)}</b>` : ''}${esc(x.m)}</li>`).join('')}</ul>` : ''}<p class="mt"><b>書き方の例</b></p><p class="psg en">${fm(q.a)}</p>`; }
  else if (!it.ok) b = `<p>正しい答え<b class="big">${fm(withU(q, q.a))}</b></p>${it.m !== 'ch' && it.u && it.u !== it.fw ? `<p class="mut">きみの答え：${esc(it.u)}</p>` : ''}`;
  return `<section class="fb ${it.ok ? 'ok' : 'ng'}" role="status"><h2>${it.ok ? hana() : ''}${t}</h2>${h?.[1] ? `<p class="tme">${h[1]}</p>` : ''}${b}${old ? `<p class="mut">${esc(old)}</p>` : ''}${q.exp && it.m !== 'ls' ? `<div class="ex">${fm(q.exp)}</div>` : ''}${it.ok ? '' : `<div class="act l">${it.m === 'ls' ? '' : btn('sheet:why', 'AIにくわしく聞く', 'ai')}</div><p class="mut">${canFw(q) ? '明日、フワリンが同じところでまちがえます。「復習」で教えてあげてね。' : 'この問題は、明日もう一度出します。'}</p>`}</section>`;
}
V.quiz = {
  tab: 'learn', still: () => true,
  html() {
    if (!qz || (!qz.fin && !SGL.has([...new Set(qz.it.map(x => qsp(x.id)[0]))]))) { setTimeout(() => go('learn')); return ''; }
    if (qz.fin) return qEnd();
    const it = qItem(), q = qOf(it), k = qsp(it.id)[0], u = uOf(k), n = qz.it.length, tw = tWait(it);
    return `<header class="hd">${ibtn('qquit', 'やめる', 'x')}<div class="cpr"><i><s style="width:${(qz.i + (it.done ? 1 : 0)) / n * 100}%"></s></i><b>${qz.i + 1}／${n}</b></div></header>
    <p class="gk qmt">${chip(u.sj)}<span>${esc(q.tag || u.name)}</span>${tw ? '<span>丸つけ</span>' : (q.tag || '').includes(MN[it.m]) || it.fg ? '' : `<span>${MN[it.m]}</span>`}${it.rv ? '<span class="rd">復習</span>' : ''}</p>
    <section class="qc${it.done ? it.ok ? ' ok' : ' ng' : ''}">${q.passage ? `<div class="psg${enT(q) ? ' en' : ''}" tabindex="0">${fm(q.passage)}</div>` : ''}<div class="qt">${fm(q.fig ? q.q.replace(/右の(?=図|表|グラフ|地図)/g, '下の') : q.q)}</div>${it.m === 'fi' && q.fig ? figFill(it, q) : q.fig ? `<div class="fig">${SG.fig.render(q.fig)}</div>` : ''}</section>
    ${tPaper(it, q)}
    ${tw || (it.done && it.fw && (it.fg || it.u === it.fw)) ? '' : qArea(it, q)}
    ${it.hint && !it.done && !it.j ? bubble('question', hintT(it, q), 'sm') : ''}
    ${it.done ? qBack(it, q) + tTip(it) : ''}
    <div class="qft${tw ? ' tw' : ''}">${tw ? tFoot() : it.done ? btn('qnext', qz.i + 1 >= n ? '結果を見る' : 'つぎの問題', 'right', 'pri big') : `${btn('qhint', 'ヒント', 'bulb', it.hint ? 'off' : '')}${it.m === 'ch' ? btn('qskip', 'わからない', '') : btn('qans', it.m === 'es' ? '採点する' : '答える', 'check', 'pri big')}`}</div>`;
  },
  init(m) {
    const it = qItem(); if (!it || qz.fin) return; let tz; m.onchange = e => { if (e.target.id === 'tcT') tSave(it); }; const f = m.querySelector('#qA') || m.querySelector('.fbx'); if (f && !it.done && matchMedia('(hover:hover) and (pointer:fine)').matches) f.focus({ preventScroll: true });
    m.oninput = e => { const t = e.target, k = t.dataset.q; if (!k) return; if (k === 'tc') { it.tt = t.value; clearTimeout(tz); tz = setTimeout(() => tSave(it), 600); return; } if (k === 'fi') (it.v ||= {})[t.dataset.k] = t.value; else it.u = t.value; if (k === 'es') { const c = SG.essay.counts(t.value); $('#qC').textContent = `${c.w}語・${c.s}文`; } };
    m.onkeydown = e => { if (e.key === 'Enter' && !e.isComposing && e.target.id === 'tcT') { e.preventDefault(); e.target.blur(); return; } if (e.key !== 'Enter' || e.isComposing || !['in', 'fi'].includes(e.target.dataset.q)) return; e.preventDefault(); const l = $$('.fbx', m), i = l.indexOf(e.target), nx = i < 0 ? null : [...l.slice(i + 1), ...l.slice(0, i)].find(x => !x.value.trim()); nx ? nx.focus() : A.qans(); };
  },
  leave() { const m = $('#view'); m.oninput = m.onkeydown = m.onchange = null; Lsn.stop(); if (!qBusy()) return; tSave(qItem()); qBeat(); if (qz.it.every(x => x.done)) qFin(); else { qLog(); if (qz.dirty) qSync(); qSave(); } }
};
const qSync = () => { [...new Set(qz.it.map(x => qsp(x.id)[0]))].forEach(k => { const d = k.replace('@', '_'); if (M.study.has(d)) Store.queue('study', d); }); qz.dirty = false; };
// 答えたら、すぐに記録する（とちゅうでやめても、まちがえた問題は残る）
function qMark(it, u, ok) {
  if (it.done) return; qBeat(); Lsn.stop(); it.done = 1; it.u = u; it.ok = ok ? 1 : 0; const [k, i] = qsp(it.id), d = clone(sdoc(k)), t = today(), w = d.w[i];
  d.seen = [...d.seen.filter(x => x !== +i), +i].slice(-Math.max(10, Math.min(250, Math.floor((isAdv(k) ? ADVN : uOf(k).n) * .7))));
  if (!ok) { const a = ['in', 'ch', 'or'].includes(it.m) && String(u || '').trim().slice(0, 80); d.w[i] = { s: 0, n: addD(t, 1), ...(a ? { a, d: t } : w?.a ? { a: w.a, d: w.d } : {}) }; const ks = Object.keys(d.w); if (ks.length > WMAX) ks.sort((a, b) => d.w[a].n < d.w[b].n ? -1 : 1).slice(0, ks.length - WMAX).forEach(x => delete d.w[x]); }
  else if (w && w.n <= t) { if (w.s + 1 >= WSTEP) { delete d.w[i]; qz.grad = (qz.grad || 0) + 1; } else d.w[i] = { ...w, s: w.s + 1, n: addD(t, STEPS[w.s + 1]) }; }
  putS(d); qz.dirty = true; qSave(); draw(); const f = $('.fb'), e = $('.kotu') || f, h = innerHeight - 170, r = f?.getBoundingClientRect(); if (f && (r.top > h - 90 || (e !== f && e.getBoundingClientRect().bottom > h))) scrollTo({ top: scrollY + r.top - Math.max(16, h - (e.getBoundingClientRect().bottom - r.top)), behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
}
A.qpick = (e, i) => { const it = qItem(), c = it?.o?.[i]; if (it && it.m === 'ch' && !it.done && !tWait(it) && c !== it.fw) qMark(it, c, c === String(qOf(it).a)); };
A.qskip = () => { const it = qItem(); if (it && !it.done) qMark(it, '', false); };
A.qhint = () => { const it = qItem(); if (!it || it.done || it.hint) return; it.hint = 1; qSave(); draw(); $$('#view .say').at(-1)?.scrollIntoView({ block: 'nearest' }); };
A.qput = (e, k) => { const it = qItem(); if (!it || it.done) return; it.p.push(+k); draw(); }; A.qun = (e, k) => { const it = qItem(); if (!it || it.done) return; it.p.splice(+k, 1); draw(); };
A.qkey = (e, c) => { const v = $('#qA'); if (!v) return; let s = v.selectionStart ?? v.value.length, t = v.selectionEnd ?? s; if (c === 'BS') { if (s === t && s) s--; c = ''; } v.value = v.value.slice(0, s) + c + v.value.slice(t); qItem().u = v.value; if (document.activeElement === v || matchMedia('(pointer:fine)').matches) v.focus({ preventScroll: true }); v.setSelectionRange(s + c.length, s + c.length); };
A.qans = () => {
  const it = qItem(); if (!it || it.done) return; const q = qOf(it), need = (t, el) => { toast(t); el?.focus(); };
  if (it.m === 'in') { const u = (it.u || '').trim(); if (!u) return need('答えを書いてね', $('#qA')); qMark(it, u, okA(q, u)); }
  else if (it.m === 'fi') { const b = q.blanks, v = it.v || {}, m = b.find(x => !String(v[x.k] || '').trim()); if (m) return need(`（${m.k}）がまだだよ`, $$('.fbx').find(x => x.dataset.k === m.k)); it.r = b.map(x => okA({ a: x.a, acc: x.acc || [], inp: x.inp || 'kana', un: x.un }, String(v[x.k]))); qMark(it, b.map(x => v[x.k]).join('・'), it.r.every(Boolean)); }
  else if (it.m === 'or') { const n = it.o.length - (q.extra || []).length, p = it.p || []; if (p.length !== n) return need(`${n}こ、ならべてね`); const s = p.map(k => it.o[k]).join(q.sep || ' ') + (q.sep ? '' : /[?？]$/.test(q.a) ? '?' : '.'); qMark(it, s, q.sep ? s === String(q.a) : SG.normEn(s) === SG.normEn(q.a)); }
  else if (it.m === 'es') { const t = it.u || ''; if (SG.essay.counts(t).w < 3) return need('英語で文を書いてね', $('#qA')); it.g = SG.essay.grade(q, t); qMark(it, t, it.g.ok); }
  else if (it.m === 'ls') { const v = it.v || [], m = q.qs.findIndex((_, j) => v[j] == null); if (m >= 0) return need(q.qs.length > 1 ? `Question ${m + 1} がまだだよ` : '答えをえらんでね'); it.r = q.qs.map((s, j) => v[j] === s.a); qMark(it, '', it.r.every(Boolean)); }
};
const qStep = () => { if (qz.i + 1 < qz.it.length) { qz.i++; qSave(); } else qFin(); };
A.qnext = () => { if (!qItem()?.done) return; tSave(qItem()); Lsn.stop(); qz.last = Date.now(); qStep(); if (qz.fin) { draw('^'); Mo.num($('.qsc b'), 0, qz.sc); } else draw('+', '#view>:not(.hd):not(.qft)'); scrollTo(0, 0); };
A.qquit = () => { const s = qz?.it.some(x => x.done), b = qz?.log || 0; const k = qz?.key.replace(/^rv:?/, ''); if (!s) { qz.fin = 1; qSave(); qz = null; } uOf(k || '-') ? A.uopen(null, uOf(k).id) : go('review'); if (s) toast(qz.log > b ? `${hm(qz.log - b)}を記録しました。つづきは「勉強」から` : 'つづきは「勉強」から、いつでもできます'); };
function qFin() {
  qz.fin = 1; const n = qz.it.length, ok = qz.it.filter(x => x.ok).length, hi = qz.it.filter(x => x.hint).length, sc = Math.max(0, Math.round(ok / n * 100 - hi * 1.5)), rv = qz.key.startsWith('rv'), k = qz.key, t = today(); Object.assign(qz, { n, ok, hi, sc });
  if (!rv) { const d = clone(sdoc(k)); qz.prev = bestS(k); d.h = [...d.h, [t, sc, n, ok]].slice(-20); putS(d); qz.up = qz.prev === null || sc > qz.prev; }
  qSave(); qSync(); qLog(); const bk = 'u:' + k; if (!(day(t).b || []).includes(bk)) { bonus(t, bk, true); qz.pt = 5; }
  // 計画に入れてあった単元なら、チェックをつける
  if (!rv) { const x = tasks().find(x => x.un === uOf(k).id && !x.done && (!x.date || x.date <= t)); if (x) { Store.put('tasks', { ...clone(x), done: true, doneAt: Date.now() }, true); bonus(t, 't:' + x.id, true); qz.tk = x.title; } }
}
function qEnd() {
  const z = qz, rv = z.key.startsWith('rv'), k = z.key, u = rv ? null : uOf(k), ng = z.it.filter(x => !x.ok), tg = {}; if (!rv) z.it.forEach(x => { const t = qOf(x).tag || 'その他'; (tg[t] ||= [0, 0])[1]++; if (x.ok) tg[t][0]++; });
  const cl = !rv && z.sc >= 70 && (z.prev === null || z.prev < 70), nx = u && !isAdv(k) && cl && u.adv, msg = z.sc >= 95 ? 'ぜんぶできたね。ぼく、感動しちゃった。' : z.sc >= 70 ? 'いい調子！ この単元はもう、きみの味方だよ。' : z.sc >= 40 ? 'まちがえたところが、のびるところ。解説を見て、もう1回。' : 'むずかしかったね。解説から、いっしょに見なおそう。', due = dueQ().length, te = z.tc ? tEnd(z) : null;
  const rest = ng.map(x => { const q = qOf(x); return `<li><div><b>${fm(q.w === 'fill' ? q.blanks.map(b => `（${b.k}）${b.a}${b.un || ''}`).join('　') : q.w === 'essay' ? '自由英作文' : withU(q, q.a))}</b><span>${fm(SG.plain(q.q).replace(/\n/g, ' ').slice(0, 60) + (SG.plain(q.q).length > 60 ? '…' : ''))}</span></div></li>`; }).join('');
  return `<header class="hd">${ibtn(u ? 'uopen:' + u.id : 'go:review', 'もどる', 'left')}<h1>${esc(z.name)}</h1></header>
  <section class="qre">${te ? te.top : rv ? `${fuwa(ng.length > z.ok ? 'fight' : 'sparkle', 'fl')}<h2>${z.n}問、おわり！</h2><p><b>${z.ok}問</b>できました。${z.grad ? `${z.grad}問が卒業です。` : ''}</p>` : `<div class="qrk">${rkb(z.sc, 'xl')}${z.sc >= 85 ? hana() : ''}</div><p class="qsc"><b>${z.sc}</b>点<small>${z.n}問のうち${z.ok}問正解${z.hi ? `・ヒント${z.hi}回` : ''}</small></p>${z.up && z.prev !== null ? `<p class="rd">自己ベスト！ 前は${z.prev}点</p>` : ''}`}
  ${rv ? '' : bubble(z.sc >= 85 ? 'love' : z.sc >= 70 ? 'sparkle' : 'fight', msg, 'sm')}
  <p class="mut">${[z.log ? `${esc(subj(z.lsj).name)}を${hm(z.log)}、記録しました。` : '', z.pt ? '＋5ポイント。' : '', z.tk ? `予定の「${esc(z.tk)}」にチェックをつけました。` : ''].join('')}</p>${nx ? `<p class="note grn"><b>クリア！</b> 応用問題に挑戦できるようになりました。</p>` : ''}
  <div class="act c">${rv ? (due ? btn('qdue', `のこりの${due}問も教える`, 'review', 'pri big') : '') + btn('go:review', '復習へ', 'left', due ? 'big' : 'pri big') : `${z.sc < 70 && u.les ? btn('les:' + u.id, '解説を読む', 'book', 'big') : nx ? btn('qgo:' + u.id + '@adv', '応用に挑戦', 'flag', 'big') : ''}${btn('qgo:' + k, 'もう1回', 'undo', 'pri big')}`}</div></section>
  <div class="unt">${te ? te.tips : ''}${!rv && Object.keys(tg).length > 1 ? `<section><h2>内容ごと</h2><table class="sbt tgt"><tbody>${Object.entries(tg).sort((a, b) => a[1][0] / a[1][1] - b[1][0] / b[1][1]).map(([t, [a, b]]) => `<tr><th>${esc(t)}</th><td><i><s style="width:${a / b * 100}%;background:${a < b ? 'var(--l2)' : 'var(--l4)'}"></s></i></td><td>${a}／${b}</td></tr>`).join('')}</tbody></table></section>` : ''}${ng.length ? `<section><h2>まちがえた問題</h2><ul class="cls">${rest}</ul>${rv ? '<p class="mut">明日、もう一度出てきます。</p>' : `<p class="mut">明日、フワリンが同じところでまちがえます。「復習」で教えてあげてね。</p><div class="act l">${btn('tnow', 'いま、フワリンに教える', 'review')}</div>`}</section>` : ''}</div>`;
}
document.addEventListener('visibilitychange', () => { if (document.hidden) { Lsn.stop(); if (view === 'quiz' && qBusy()) { qBeat(); tSave(qItem()); if (qz.dirty) qSync(); qSave(); } if (view === 'les') lsBeat(); } else { if (view === 'quiz' && qBusy()) qz.last = Date.now(); if (view === 'les' && lr.t) lr.t.last = Date.now(); } });
document.addEventListener('keydown', e => { if (view !== 'quiz' || !qBusy() || $('#sheet').open || e.metaKey || e.ctrlKey || e.altKey || e.isComposing || /INPUT|TEXTAREA|SELECT|BUTTON|SUMMARY/.test(e.target.tagName)) return; const it = qItem(); if (tWait(it)) { if (!/^[12]$/.test(e.key)) return; A.tj(null, e.key === '1' ? '1' : '0'); } else if (it.done && (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowRight')) A.qnext(); else if (it.m === 'ch' && !it.done && /^[1-4]$/.test(e.key)) A.qpick(null, e.key - 1); else return; e.preventDefault(); });

// ---- リスニング（端末の読み上げの声で流す。男の人と女の人で声をかえる） ----
const Lsn = {
  on: 0, tok: 0, vs: [],
  load() { try { this.vs = speechSynthesis.getVoices().filter(v => /^en[-_]/i.test(v.lang)); } catch (e) { } },
  pick(w) { const us = this.vs.filter(v => /en[-_]US/i.test(v.lang)), l = us.length ? us : this.vs, re = w === 'm' ? /\bmale\b|daniel|alex|fred|david|mark|guy|ryan|george|aaron|arthur|thomas|eric/i : /female|samantha|zira|susan|karen|moira|tessa|victoria|allison|ava|serena|fiona|aria|jenny/i; return w === 'n' ? l[0] : l.find(v => re.test(v.name)) || l[0]; },
  say(t, w) { return new Promise(ok => { try { const u = new SpeechSynthesisUtterance(t), v = this.pick(w), f = r => { clearTimeout(z); ok(r); }; u.lang = 'en-US'; u.rate = .9; if (v) u.voice = v; if (!v || this.pick('m') === this.pick('f')) u.pitch = w === 'm' ? .8 : w === 'f' ? 1.15 : 1; u.onend = () => f(true); u.onerror = e => f(/interrupted|canceled/.test(e.error)); const z = setTimeout(() => f(true), 3500 + t.length * 120); speechSynthesis.speak(u); } catch (e) { ok(false); } }); },
  stop() { this.tok++; if (this.on) { this.on = 0; try { speechSynthesis.cancel(); } catch (e) { } } },
  async play(l, tick) { this.stop(); this.load(); const my = this.tok; this.on = 1; for (const [who, w, t] of l) { if (w === 'n') await new Promise(r => setTimeout(r, 600)); if (my !== this.tok) return 'stop'; tick(who); if (!await this.say(t, w)) { this.on = 0; return 'fail'; } if (my !== this.tok) return 'stop'; await new Promise(r => setTimeout(r, 350)); } this.on = 0; return 'end'; }
};
if (canSay) try { speechSynthesis.addEventListener('voiceschanged', () => Lsn.load()); } catch (e) { }
const LMAX = 2;                                            // 本番と同じで、答える前に聞けるのは2回まで
const scriptHtml = q => { let p = ''; return `<div class="psg en">${q.speech.map(([w, , t]) => { const n = w && w !== p ? `<b>${esc(w)}: </b>` : ''; p = w; return `<p>${w === 'Question' ? '' : n}${esc(t)}</p>`; }).join('')}</div>`; };
function lsArea(it, q) {
  const n = it.pl || 0, no = !canSay || it.nos, ready = n > 0 || no || it.done, v = it.v || (it.v = []);
  return `${no && !it.done ? `<p class="mut">この端末では音声を出せないので、英文を読んで答えてね。</p>${scriptHtml(q)}` : canSay ? `<div class="lsp">${btn('lplay', Lsn.on ? '止める' : it.done ? 'もう一度聞く' : n ? n < LMAX ? 'もう一度聞く（あと1回）' : '音声は2回まで' : '音声を聞く（2回まで）', Lsn.on ? 'pause' : 'sound', `${Lsn.on || (n >= LMAX && !it.done) ? '' : 'pri'} ${!Lsn.on && n >= LMAX && !it.done ? 'off' : ''}`)}<b id="lwho" aria-live="polite"></b></div>${it.done ? '' : '<p class="mut">質問（Question）は、音声の最後に読まれます。</p>'}` : ''}
  ${q.qs.map((s, j) => `${q.qs.length > 1 ? `<h3>Question ${j + 1}</h3>` : ''}<div class="lch ${s.kind}">${SG.listen.K.map((c, i) => `<button type="button" data-a="lpick:${j}|${i}" aria-label="${esc(SG.listen.chName(s, i))}" aria-pressed="${v[j] === i}" class="${it.done ? i === s.a ? 'ok' : v[j] === i ? 'ng' : 'off' : ''}"${it.done || !ready ? ' disabled' : ''}><b>${c}</b>${SG.listen.chHtml(s, i)}</button>`).join('')}</div>`).join('')}`;
}
A.lplay = async () => {
  const it = qItem(), q = qOf(it); if (Lsn.on) { Lsn.stop(); draw(); return; } if (!it.done) { if ((it.pl || 0) >= LMAX) return; it.pl = (it.pl || 0) + 1; }
  const p = Lsn.play(q.speech, w => { const e = $('#lwho'); if (e) e.textContent = w; }); draw(); const r = await p; if (r === 'fail') { it.nos = 1; toast('音声を出せなかったので、英文を出すね'); } if (r !== 'stop' && view === 'quiz' && qItem() === it) draw();
};
A.lpick = (e, v) => { const it = qItem(), [j, i] = v.split('|').map(Number); if (!it || it.done) return; it.v[j] = i; $$('#view .lch')[j].querySelectorAll('button').forEach((b, k) => b.setAttribute('aria-pressed', k === i)); };

// ---- まちがえた問題を、AIにくわしく聞く（送るのは、学年と問題だけ） ----
const whyAsk = () => { const it = qItem(), q = qOf(it), u = uOf(qsp(it.id)[0]); return `${RULE.split('下の「記録」')[0]}\n${GR[P().grade]}の生徒が、次の問題をまちがえました。どうしてその答えになるのかを、とく順番にそって、${P().grade[0] === 'j' ? '中学生' : '高校生'}にわかる言葉で250〜400字で説明してください。きみの答えがあるときは、どこでまちがえやすいかにもふれてください。最後に、似た問題を1問だけ（答えはそのあとに）。\n\n教科: ${sjN(u.sj)}（${u.name}）\n${q.passage ? `本文: ${SG.plain(q.passage)}\n` : ''}問題: ${SG.plain(q.q)}${q.fig ? '\n（図がついている問題です。図は送れないので、わかる範囲で説明してください）' : ''}${q.w === 'fill' ? '\n' + q.blanks.map(b => `（${b.k}）${b.q ? SG.plain(b.q) : ''} 正しい答え: ${b.a}${b.un || ''} / きみの答え: ${it.v?.[b.k] || 'なし'}`).join('\n') : `\n正しい答え: ${SG.plain(withU(q, q.a))}\nきみの答え: ${it.u ? SG.plain(it.u) : 'わからなかった'}`}${q.exp ? `\n解説: ${SG.plain(q.exp)}` : ''}`; };
SH.why = () => {
  if (view !== 'quiz' || !qItem()?.done) return; const t = whyAsk(), warn = '<p class="mut">送るのは、学年とこの問題だけです。AIはまちがえることがあるので、教科書でもたしかめてね。</p>';
  if (WEB) return { title: 'AIにくわしく聞く', cls: 'tall', html: `<ol class="stp"><li><b>聞く文をコピーする</b>${btn('aicopy', '文をコピー', 'note', 'pri')}<details><summary>どんな文か見る</summary><textarea id="aiT" rows="8" readonly aria-label="AIに送る文">${esc(t)}</textarea></details></li><li><b>いつも使っているAIアプリに貼って送る</b><p class="mut">わからないところは、そのまま続けて聞けます。</p></li></ol>${warn}<p class="mut">AIアプリには年齢の決まりがあるので、はじめて使うときはおうちの人とたしかめてね。</p>` };
  if (!AI.on) return { title: 'AIにくわしく聞く', html: '<p class="note">このアカウントでは、いまAIを使えません。</p>' };
  return { title: 'フワリンの説明', cls: 'tall', html: `<div class="wyb" id="wyB" aria-live="polite"><p class="mut">考えています…</p></div>${warn}`, init: () => {
    const b = $('#wyB'), it = qItem(), put = x => { if (b.isConnected) b.innerHTML = x.split(/\n+/).filter(Boolean).map(p => `<p>${esc(p)}</p>`).join(''); }; if (it.why) { put(it.why); return; } if (AI.busy) { b.innerHTML = '<p>いま、ほかのことを考えています。少し待ってからどうぞ。</p>'; return; }
    AI.busy = 'why'; AI.call(t, { cache: false, onText: ({ text }) => put(text) }).then(({ text }) => { it.why = text; put(text); }, e => { AI.fail(e); if (b.isConnected) b.innerHTML = '<p>うまく聞けませんでした。もう一度ためしてみてね。</p>'; }).finally(() => { AI.busy = ''; });
  } };
};
// フワリンの作戦会議に送る、スタディーズのようす
const studyDigest = () => { const l = slog().map(d => [UN.get(d.id), d.h.at(-1), d.w]).sort((a, b) => a[1][1] - b[1][1]), f = x => `${subj(x[0].sj).name}「${x[0].short}」${x[1][1]}点`; return l.length ? `点の低い順 ${l.slice(0, 6).map(f).join('、')}${l.length > 6 ? ` / 点の高い単元 ${l.slice(-3).map(f).join('、')}` : ''} / まちがえた問題の今日の復習${dueQ().length}問${tcHabit().length ? ` / まちがいのくせ ${tcHabit().slice(0, 3).map(([c, n]) => `${c}${n}回`).join('、')}` : ''}` : 'まだやっていない'; };
