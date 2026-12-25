// ===== 本番タイマー（試験時間と、大問ごとの時間配分） =====
// X.ps[i] = { m: めやすの分, u: 使ったミリ秒 }。時刻から計算するので、画面を閉じてもずれない。
const XKEY = 'study-fuwari-exam', X0 = () => ({ on: false, run: false, fin: false, start: 0, acc: 0, began: 0, lim: 0, sj: '', sc: '', y: 0, ps: [], c: 0, cs: 0 });
let X = null, xset = null;
const saveX = () => { if (!Store.demo) try { localStorage.setItem(XKEY, JSON.stringify(X)); } catch (e) { } };
const exE = (now = Date.now()) => Math.min(X.lim, X.acc + (X.run ? Math.max(0, now - X.start) : 0));
const exUse = i => X.ps[i].u + (i === X.c && !X.fin ? Math.max(0, exE() - X.cs) : 0);
const exClock = ms => { const s = Math.max(0, Math.ceil(ms / 1000)), h = Math.floor(s / 3600); return `${h ? h + ':' : ''}${pad(Math.floor(s % 3600 / 60))}:${pad(s % 60)}`; };
const exMin = ms => Math.round(ms / 6e4), exSpan = ms => { const s = Math.round(ms / 1000); return `${Math.floor(s / 60)}:${pad(s % 60)}`; };
const exName = i => `大問${i + 1}`, exPlan = () => X.ps.reduce((a, p) => a + p.m, 0);
function initExam() {
  try { X = { ...X0(), ...JSON.parse(localStorage.getItem(XKEY) || '{}') }; } catch (e) { X = X0(); } if (!Array.isArray(X.ps) || X.on && !X.ps.length) X = X0();
  exTick();
}
function exTick() {                                        // timer.js の時計から呼ばれる
  if (!X?.run) return; if (exE() >= X.lim) { exEnd(true); return; } if (view === 'exam') exPaint(); else { const p = $('#pill b'); if (p) p.textContent = exClock(X.lim - exE()); } }
function exEnd(up) {                                       // 時間切れ、または「とき終わった」
  const e = exE(); if (X.c >= 0) X.ps[X.c].u += Math.max(0, e - X.cs); X.acc = e; X.run = false; X.fin = true; saveX(); wake(false);
  if (e >= 6e4) addLog(X.sj, e / 1000, X.began, 'e'); if (up) chime(true); if (view === 'exam') { draw(); scrollTo(0, 0); } else pill(); toast(up ? '試験終了！ えんぴつを置いて、深呼吸。' : e >= 6e4 ? `${hm(e / 6e4)}を記録しました` : '1分より短いので、記録しませんでした');
}
const exPre = () => M.me.get('exam') || { id: 'exam' };
function exSetup(sj) { const p = exPre()[sj]; xset = { sj, lim: p?.lim || 50, ps: p?.ps?.length ? [...p.ps] : [10, 10, 10, 10], sc: xset?.sc ?? (targets().find(Boolean)?.n || ''), y: xset?.y ?? +today().slice(0, 4) - (today().slice(5) < '04' ? 1 : 0) }; }
const xRest = () => xset.lim - xset.ps.reduce((a, b) => a + b, 0);
const XC = ['var(--l3)', 'var(--l4)'];
const exBar = (ps, lim, cur = -1) => `<div class="xbar" role="img" aria-label="${ps.map((m, i) => `大問${i + 1}は${m}分`).join('、')}">${ps.map((m, i) => `<s class="${i === cur ? 'on' : ''}" style="flex:${m} 1 0;background:${XC[i % 2]}"><b>${m / lim > .07 ? i + 1 : ''}</b></s>`).join('')}${lim > ps.reduce((a, b) => a + b, 0) ? `<s class="r" style="flex:${lim - ps.reduce((a, b) => a + b, 0)} 1 0"></s>` : ''}</div>`;

V.exam = {
  tab: 'timer',
  html() {
    const head = b => `<header class="hd">${ibtn('go:timer', 'タイマーへ', 'left')}<h1>本番タイマー</h1>${b || ''}</header>`;
    if (X.on && X.fin) return head() + exResult(); if (X.on) return head() + exRun();
    if (!xset) exSetup(P().subjects[0].id); const s = xset, r = xRest(), lims = [30, 45, 50, 60, 80, 90, 100, 120], ys = Array.from({ length: 16 }, (_, i) => +today().slice(0, 4) + 1 - i), names = [...new Set([...targets().filter(Boolean).map(t => t.n), ...pastSchools(), ...(s.sc ? [s.sc] : [])])]; if (!lims.includes(s.lim)) lims.push(s.lim);
    return `${head(btn('go:past', '過去問', 'chart'))}<p class="lead">過去問を、本番と同じ時間でとこう。<b>大問ごとの時間</b>をはかって、使いすぎたところを見つけます。</p>
    <div class="two"><div><h2>科目</h2><div class="pick">${P().subjects.map(x => `<button type="button" data-a="xsj:${x.id}" style="--c:${esc(x.c)}" aria-pressed="${x.id === s.sj}"><span>${esc(x.name)}</span></button>`).join('')}</div>
    <h2>試験時間</h2><div class="qd xl">${lims.sort((a, b) => a - b).map(m => `<button type="button" data-a="xlim:${m}" aria-pressed="${m === s.lim}">${m}分</button>`).join('')}</div>
    <details class="more"${s.sc ? '' : ' open'}><summary>どの過去問？　${s.sc ? `${esc(shortN(s.sc))}　${s.y}年度` : 'えらんでいません'}</summary><div class="g2">${field('学校', `<select id="xS" data-c="xsc">${opt([['', 'えらばない'], ...names.map(n => [n, shortN(n)])], s.sc)}</select>`)}${field('年度', `<select id="xY" data-c="xy">${opt(ys.map(y => [y, y + '年度']), s.y)}</select>`)}</div><p class="mut">えらんでおくと、とき終わったあとに得点をすぐ記録できます。</p></details></div>
    <div><div class="h2r"><h2>時間の配分</h2>${btn('xeven', '同じ長さにする', 'move')}</div>${exBar(s.ps, Math.max(s.lim, s.lim - r))}<ol class="xps">${s.ps.map((m, i) => `<li><b>${exName(i)}</b>${ibtn(`xm:${i}|-1`, `${exName(i)}を1分へらす`, 'minus')}<strong>${m}<small>分</small></strong>${ibtn(`xm:${i}|1`, `${exName(i)}を1分ふやす`, 'plus')}</li>`).join('')}</ol>
    <p class="xr${r < 0 ? ' rd' : ''}">${r < 0 ? `試験時間より${-r}分多くなっています` : r ? `見なおしに <b>${r}分</b> のこる` : '見なおしの時間がありません'}</p><div class="act l">${s.ps.length < 12 ? btn('xadd', '大問をたす', 'plus') : ''}${s.ps.length > 1 ? btn('xcut', '1つへらす', 'minus') : ''}</div>
    <div class="act l xgo">${btn('xstart', 'はじめる', 'play', 'pri big')}</div></div></div>`;
  }, init() { pill(); if (X.run) exPaint(); }, leave() { setTimeout(pill); }
};
function exRun() {
  const end = new Date((X.run ? X.start - X.acc : Date.now() - X.acc) + X.lim);
  return `<section class="xrun${X.run ? '' : ' st'}"><p class="xh"><span>${chip(X.sj)}${X.sc ? `　${esc(shortN(X.sc))} ${X.y}年度` : ''}</span><span>${X.run ? `終わり ${end.getHours()}:${pad(end.getMinutes())}` : '停止中'}</span></p><div class="dig" id="xd" role="timer" aria-label="のこり時間"></div><div class="xbw">${exBar(X.ps.map(p => p.m), Math.max(X.lim / 6e4, exPlan()), X.c)}<i id="xn"></i></div><p class="xc" id="xc" aria-live="off"></p>
    <div class="tct">${X.c < 0 || X.c >= X.ps.length - 1 ? btn('xend', 'とき終わった', 'check', 'big') : btn('xto:' + (X.c + 1), `${exName(X.c + 1)}へ進む`, 'right', 'big')}${X.run ? btn('xpause', '一時停止', 'pause', 'gh') : btn('xgo', 'つづける', 'play', 'gh')}</div></section>
    <ol class="xl2">${X.ps.map((p, i) => `<li><button type="button" data-a="xto:${i}" aria-pressed="${i === X.c}"><b>${exName(i)}</b><i><s data-xs="${i}"></s></i><span data-xu="${i}"></span></button></li>`).join('')}<li><button type="button" data-a="xto:-1" aria-pressed="${X.c < 0}"><b>見なおし</b><i></i><span id="xmi"></span></button></li></ol><p class="mut">とく順番は自由です。いまといている大問をおすと、その大問の時間がはかられます。</p>
    <div class="act l">${X.c >= 0 && X.c < X.ps.length - 1 ? btn('xend', 'とき終わった', 'check') : ''}${btn('sheet:xstop', 'やめる', 'x')}</div>`;
}
const exMi = () => Math.max(0, exE() - X.ps.reduce((a, _, i) => a + exUse(i), 0));      // 見なおしに使った時間
function exPaint() {
  const d = $('#xd'); if (!d) return; const e = exE(); d.innerHTML = [...exClock(X.lim - e)].map(c => c === ':' ? '<i>:</i>' : `<b>${c}</b>`).join(''); d.classList.toggle('rd', X.lim - e < 3e5); $('#xn').style.left = Math.min(100, e / Math.max(X.lim, exPlan() * 6e4) * 100) + '%';
  const p = X.ps[X.c], u = p ? exUse(X.c) : 0, over = p ? u - p.m * 6e4 : 0, c = $('#xc'); c.classList.toggle('rd', over > 0); c.innerHTML = p ? `<b>${exName(X.c)}</b>${over > 0 ? `めやすを <strong>${exSpan(over)}</strong> すぎています` : `あと <strong>${exSpan(-over)}</strong>`}` : '<b>見なおし</b>さいごまで、おちついて';
  X.ps.forEach((p, i) => { const u = exUse(i), s = $(`[data-xs="${i}"]`), t = $(`[data-xu="${i}"]`); s.style.width = Math.min(100, u / (p.m * 6e4) * 100) + '%'; s.className = u > p.m * 6e4 ? 'ov' : ''; t.textContent = `${exSpan(u)}／${p.m}分`; }); $('#xmi').textContent = exSpan(exMi());
}
function exResult() {
  const e = X.acc, d = X.ps.map((p, i) => [i, p.u - p.m * 6e4]), w = [...d].sort((a, b) => b[1] - a[1])[0], no = X.ps.map((p, i) => [p, i]).filter(([p]) => p.u < 1000).map(([, i]) => exName(i)), mx = Math.max(...X.ps.map(p => Math.max(p.u, p.m * 6e4)), 1), mi = Math.max(0, e - X.ps.reduce((a, p) => a + p.u, 0));
  const say = no.length && e >= 6e4 ? ['question', `${no.join('と')}は、時間が0分だったよ。次は、先に全体を見わたしてからはじめてみよう。`] : w[1] >= 6e4 ? ['fight', `${exName(w[0])}で${exMin(w[1])}分使いすぎたみたい。めやすの時間が来たら、印をつけて次へ進んでみよう。`] : ['sparkle', '配分どおりにとけたね！ この感じを、本番でも。'];
  return `${bubble(...say)}<div class="nums xnm"><p><small>かかった時間</small><b>${hm(e / 6e4)}</b><small>／${hm(X.lim / 6e4)}</small></p><p><small>見なおし</small><b>${exSpan(mi)}</b></p></div><table class="xt"><thead><tr><th scope="col">大問</th><th scope="col">かかった時間</th><th scope="col">めやすとの差</th></tr></thead><tbody>${X.ps.map((p, i) => { const g = p.u - p.m * 6e4; return `<tr><th scope="row">${i + 1}</th><td><i><s class="${g > 3e4 ? 'ov' : ''}" style="width:${p.u / mx * 100}%"></s><u style="left:${p.m * 6e4 / mx * 100}%"></u></i><small>${exSpan(p.u)}（めやす${p.m}分）</small></td><td class="${g > 3e4 ? 'rd' : ''}">${Math.abs(g) < 3e4 ? 'ぴったり' : `${g > 0 ? '＋' : '−'}${Math.max(1, exMin(Math.abs(g)))}分`}</td></tr>`; }).join('')}</tbody></table>
    <div class="act l">${btn('xrec', '得点を記録する', 'edit', 'pri big')}${btn('xagain', 'もう一度はかる', 'review')}${btn('xclose', 'おわる', 'check')}</div>`;
}
A.xsj = (e, v) => { exSetup(v); draw(); }; A.xlim = (e, v) => { xset.lim = +v; draw(); }; A.xsc = (e, v) => { xset.sc = v; draw(); }; A.xy = (e, v) => { xset.y = +v; draw(); };
A.xm = (e, a) => { const [i, d] = a.split('|').map(Number); xset.ps[i] = Math.max(1, Math.min(120, xset.ps[i] + d)); draw(); }; A.xadd = () => { xset.ps.push(Math.max(5, Math.min(15, xRest()))); draw(); }; A.xcut = () => { xset.ps.pop(); draw(); };
A.xeven = () => { const n = xset.ps.length, v = Math.max(1, Math.floor(xset.lim * .9 / n)); xset.ps = Array(n).fill(v); draw(); };
A.xstart = () => {
  if (T.run) { toast('いま動いているタイマーを、先に止めてね'); go('timer'); return; } if (xRest() < 0) { toast('大問の合計が、試験時間より長くなっています'); return; }
  const s = xset, n = Date.now(); Store.put('me', { ...exPre(), [s.sj]: { lim: s.lim, ps: [...s.ps] } }, true); if (P().sound) try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); actx.resume(); } catch (e) { }
  X = { ...X0(), on: true, run: true, start: n, began: n, lim: s.lim * 6e4, sj: s.sj, sc: s.sc, y: s.y, ps: s.ps.map(m => ({ m, u: 0 })) }; saveX(); wake(true); draw(); scrollTo(0, 0);
};
A.xto = (e, v) => { if (X.fin || +v === X.c) return; const t = exE(); if (X.c >= 0) X.ps[X.c].u += Math.max(0, t - X.cs); X.c = +v; X.cs = t; saveX(); draw(); exPaint(); };
A.xpause = () => { X.acc = exE(); X.run = false; saveX(); wake(false); draw(); exPaint(); }; A.xgo = () => { X.run = true; X.start = Date.now(); saveX(); wake(true); draw(); }; A.xend = () => exEnd(false);
SH.xstop = () => ({ title: '試験をやめますか？', html: `<p>はかった時間は、記録しないで消えます。ここまでを残したいときは「とき終わった」をおしてね。</p><div class="act">${btn('close', 'つづける')}${btn('xquit', 'やめる', 'x', 'dng')}</div>` });
A.xquit = () => { closeSheet(); X = X0(); saveX(); wake(false); draw(); }; A.xclose = () => { X = X0(); saveX(); go('timer'); }; A.xagain = () => { xset = { sj: X.sj, lim: X.lim / 6e4, ps: X.ps.map(p => p.m), sc: X.sc, y: X.y }; X = X0(); saveX(); draw(); scrollTo(0, 0); };
A.xrec = () => {
  const o = X.ps.map((p, i) => [i, exMin(p.u - p.m * 6e4)]).filter(x => x[1] >= 1), m = o.length ? o.map(([i, g]) => `${exName(i)}で＋${g}分`).join('、') + '。' : '時間は配分どおり。'; openSheet('pform', `|${X.sc}|${X.y}|${subj(X.sj).name}`); $('#pfM').value = m;
};
