// ===== 問題集（進みぐあいと、1日の量） =====
// 1さつが 1つの文書：{ id, name, sj, un: 単位, a: はじめの番号, z: 終わりの番号, laps: 何周, by: いつまで, wd: やる曜日（日〜土の 1/0）, mn: 1つにかかる分, at: 入れた日, log: { 日付: 進んだ数 } }
// 1日の量は保存しない。のこりと、のこりの日数から、ひらくたびに計算する（おくれても、進みすぎても、自動で合う）。
const UNIT = { 'ページ': ['p.', ''], '問': ['問', ''], '番': ['', '番'], '課': ['第', '課'], '語': ['', '語め'], '枚': ['', '枚め'] };
const bLen = b => b.z - b.a + 1, bAll = b => bLen(b) * b.laps;
const bTo = (b, d) => Object.entries(b.log || {}).reduce((s, [k, n]) => k <= d ? s + n : s, 0);      // その日の終わりまでに進んだ数
const bDone = b => Math.max(0, Math.min(bAll(b), bTo(b, '9')));
const bFin = b => bDone(b) >= bAll(b);
const bDid = (b, d = today()) => (b.log || {})[d] || 0;
const books = () => [...M.books.values()].sort((a, b) => bFin(a) - bFin(b) || a.by.localeCompare(b.by) || (a.at || '').localeCompare(b.at || '') || a.id.localeCompare(b.id));
const bOn = (b, d) => !!b.wd[toD(d).getDay()];
const bDays = (b, from) => { let n = 0; for (let d = from; d <= b.by && n < 1500; d = addD(d, 1)) if (bOn(b, d)) n++; return n; };
// これからの日ごとの量 { 日付: 数 }。今日の分は、今日もう進んだ数にかかわらず同じ
function bPlan(b, last = b.by) {
  const t = today(), o = {}; let rem = bAll(b) - bTo(b, addD(t, -1)), n = bDays(b, t); if (rem <= 0 || b.by < t) return o;                                                       // しめきりをすぎたら、日にちを決めなおすまで出さない
  if (!n) { o[t] = rem; return o; }                        // もうやる曜日がないときは、今日ぜんぶ
  for (let d = t; d <= b.by && d <= last && rem > 0; d = addD(d, 1)) { if (!bOn(b, d)) { if (d === t) rem -= Math.max(0, bDid(b)); continue; } const q = Math.ceil(rem / n); o[d] = q; rem -= d === t ? Math.max(q, bDid(b)) : q; n--; }
  return o;
}
// その日の朝までに、終わっている（はずの）数
const bBase = (b, d) => { const t = today(); if (d <= t) return Math.max(0, bTo(b, addD(d, -1))); const p = bPlan(b, d); let n = Math.max(0, bTo(b, addD(t, -1))) + (p[t] ? 0 : Math.max(0, bDid(b))); for (const k in p) if (k < d) n += k === t ? Math.max(p[k], bDid(b)) : p[k]; return n; };
const quota = (b, d = today()) => bPlan(b, d)[d] || 0;
const bHit = b => bDid(b) >= quota(b) && quota(b) > 0;      // 今日の分は終わったか
const bLate = b => !bFin(b) && b.by < today();
const bookDay = d => { const t = today(); return books().filter(b => !plan.f || b.sj === plan.f).map(b => [b, d < t ? Math.max(0, bDid(b, d)) : quota(b, d)]).filter(x => x[1] > 0); };
// 1日の上限の計算に入れる分数。left を付けると、今日はのこりの分だけ
const bookMin = (d, left) => { const t = today(); let s = 0; for (const b of M.books.values()) s += (d < t ? Math.max(0, bDid(b, d)) : Math.max(0, quota(b, d) - (left && d === t ? Math.max(0, bDid(b)) : 0))) * b.mn; return Math.round(s); };
const bPos = (b, n) => { const l = bLen(b), i = Math.max(1, Math.min(bAll(b), n)) - 1; return [Math.floor(i / l) + 1, b.a + i % l]; };    // n こめは [何周め, 番号]
function bRange(b, from, n) {                              // from こ終わっていて、次の n こ
  const [p, s] = UNIT[b.un] || UNIT['ページ'], [l1, x] = bPos(b, from + 1), [l2, y] = bPos(b, from + n), lap = l => b.laps > 1 ? `${l}周めの` : '';
  return l1 === l2 ? `${lap(l1)}${p}${x === y ? x : `${x}〜${y}`}${s}` : `${lap(l1)}${p}${x}${s}から${lap(l2)}${p}${y}${s}`;
}
const cntU = (b, n) => n + b.un;
// 最近14日の速さから、終わる日を見つもる
function bPace(b) {
  const t = today(), from = [addD(t, -13), b.at || t].sort().at(-1), n = diffD(from, t) + (bDid(b) ? 1 : 0), v = n >= 2 ? (bDone(b) - Math.max(0, bTo(b, addD(from, -1)))) / n : 0;
  return v > 0 ? { v, end: addD(t, Math.ceil((bAll(b) - bDone(b)) / v)) } : null;
}
const jobOf = id => { if (!id) return null; if (id.startsWith('b:')) { const b = M.books.get(id.slice(2)); return b ? { title: b.name, sj: b.sj, b } : null; } if (id.startsWith('u:')) { const u = UN.get(id.slice(2)); return u ? { title: u.name, sj: u.sj } : null; } return M.tasks.get(id) || null; };
const bSec = id => { let s = 0; for (const d of M.days.values()) d.s.forEach(x => { if (x.t === 'b:' + id) s += x.sec; }); return s; };

const planTabs = v => `<div class="ntb">${seg('go', v, [['plan', '予定'], ['books', '問題集']])}</div>`;
const bBar = (b, q = 0) => { const a = bAll(b), n = bDone(b), base = Math.max(0, bTo(b, addD(today(), -1))), to = Math.min(a, base + q); return `<i class="bbar" role="img" aria-label="${Math.floor(n / a * 100)}パーセントまで進んだ"><s style="width:${n / a * 100}%"></s>${q && to > n ? `<u style="left:${n / a * 100}%;width:${(to - n) / a * 100}%"></u>` : ''}${Array.from({ length: b.laps - 1 }, (_, i) => `<em style="left:${(i + 1) / b.laps * 100}%"></em>`).join('')}</i>`; };
// 「やること」と同じ形の1行（ホームと計画に出す）
function bookRow(b, n, d = today()) {
  const t = today(), past = d < t, now = d === t, hit = past || now && bHit(b), base = bBase(b, d);
  const half = now && !hit && bDid(b) > 0;
  return `<li class="task bk${hit ? ' done' : ''}" style="--c:${esc(subj(b.sj).c)}">${now ? `<button type="button" class="ck" data-a="btick:${b.id}" aria-pressed="${hit}" aria-label="${esc(b.name)}の今日の分を${hit ? '未完了にもどす' : '終わりにする'}">${hit ? hana() : ''}</button>` : '<span class="ck"></span>'}
  <button type="button" class="tb" data-a="sheet:book|${b.id}"><b>${esc(b.name)}　${half ? bRange(b, base + bDid(b), n - bDid(b)) : bRange(b, base, n)}</b><small>${chip(b.sj)}<span>${half ? `あと${cntU(b, n - bDid(b))}` : cntU(b, n)}・約${hm(Math.max(1, (half ? n - bDid(b) : n) * b.mn))}</span></small></button>
  ${now && !hit ? ibtn('bstart:' + b.id, `${esc(b.name)}でタイマーを始める`, 'play', 'q') : ''}</li>`;
}
const lateRow = b => `<li class="task bk" style="--c:${esc(subj(b.sj).c)}"><span class="ck"></span><button type="button" class="tb" data-a="sheet:bform|${b.id}"><b>${esc(b.name)}</b><small><span class="rd">${md(b.by)}のしめきりをすぎました。日にちを決めなおそう</span></small></button>${ibtn('sheet:bform|' + b.id, `${esc(b.name)}の日にちを決めなおす`, 'cal', 'q')}</li>`;
const bookRows = d => bookDay(d).map(([b, n]) => bookRow(b, n, d)).join('') + (d === today() ? books().filter(b => bLate(b) && (!plan.f || b.sj === plan.f)).map(lateRow).join('') : '');

V.books = {
  tab: 'plan',
  html() {
    const l = books(), t = today(), go1 = l.filter(b => quota(b) > 0), left = go1.filter(b => !bHit(b)), mn = bookMin(t, 1), cap = P().caps[toD(t).getDay()], all = bookMin(t);
    return `<header class="hd"><h1>問題集</h1>${btn('sheet:bform|', '問題集を入れる', 'plus', 'pri')}</header>${planTabs('books')}
    ${l.length ? `${go1.length ? `<p class="load"><b>今日のぶん</b><span>${left.length ? `のこり${left.length}さつ・約${hm(Math.max(1, mn))}` : 'ぜんぶ終わり！'}</span>${all > cap ? '<span class="rd">1日の上限をこえています。いつまでを、のばしてみてね</span>' : ''}</p><ul class="tasks">${go1.map(b => bookRow(b, quota(b))).join('')}</ul>` : ''}
    <h2>進みぐあい</h2><ul class="bks">${l.map(b => { const a = bAll(b), n = bDone(b), f = bFin(b), p = bPace(b), pl = bPlan(b), nx = Object.keys(pl).find(d => d >= t); return `<li style="--c:${esc(subj(b.sj).c)}"><button type="button" data-a="sheet:book|${b.id}"><span class="bt"><b>${esc(b.name)}</b><strong>${Math.floor(n / a * 100)}<small>％</small></strong></span>${bBar(b, quota(b))}<small>${f ? 'やりきった！' : `${chip(b.sj)}<span>のこり${cntU(b, a - n)}</span><span class="${bLate(b) ? 'rd' : ''}">${md(b.by)}まで${bLate(b) ? '（すぎています）' : ''}</span><span>1日${cntU(b, pl[nx] || 0)}</span>`}</small>${!f && p && !bLate(b) ? `<small class="${p.end <= b.by ? '' : 'rd'}">${p.end <= b.by ? `いまのペースなら、${md(p.end)}に終わるよ` : `いまのペースだと、${md(p.end)}までかかりそう`}</small>` : ''}${f ? hana() : ''}</button></li>`; }).join('')}</ul>`
      : empty('sparkle', 'ワークや参考書を入れると、<br>「1日何ページやれば間に合うか」を毎日計算するよ。', btn('sheet:bform|', '最初の1さつを入れる', 'plus', 'pri'))}`;
  }
};

// ---- 1さつの画面 ----
function bookLine(b) {                                     // 点線＝めやす、線＝じっさい
  const W = Math.max(270, Math.min(640, ($('#sheet').clientWidth || innerWidth) - 40)), H = 176, t = today(), s = b.at || t, end = [b.by, t, addD(s, 1)].sort().at(-1), n = Math.max(1, diffD(s, end)), all = bAll(b), X = d => 8 + diffD(s, d) / n * (W - 16), Y = v => 26 + (1 - Math.max(0, Math.min(1, v / all))) * (H - 54), base = bTo(b, addD(s, -1));
  let v = base, p = `M${X(s)} ${Y(base)}`; for (let d = s; d <= t; d = addD(d, 1)) { v += bDid(b, d); p += `L${X(d).toFixed(1)} ${Y(v).toFixed(1)}`; }
  const x = X(t), y = Y(v), r = x > W * .62, up = y > H - 62;
  return `<svg viewBox="0 0 ${W} ${H}" class="bl" role="img" aria-label="${mdw(s)}から今日までに${Math.floor(bDone(b) / all * 100)}パーセント進んだ。めやすの線は${mdw(b.by)}に100パーセント"><path d="M8 ${Y(0)}H${W - 8}" class="ax"/><path d="M8 ${Y(all)}H${W - 8}" class="ax"/><path d="M${X(s)} ${Y(base)}L${X(b.by < s ? end : b.by)} ${Y(all)}" class="gd"/><path d="${p}" class="ln"/><circle cx="${x}" cy="${y}" r="6"/><text x="${x + (r ? -11 : 11)}" y="${up ? y - 11 : y + 20}" text-anchor="${r ? 'end' : 'start'}" class="nw">いま ${Math.floor(bDone(b) / all * 100)}％</text><text x="8" y="${H - 8}">${md(s)}</text><text x="${W - 8}" y="${H - 8}" text-anchor="end">${md(end)}</text><text x="8" y="18">ぜんぶで${cntU(b, all)}</text></svg><p class="gk blk2"><span><i></i>じっさい</span><span><i class="g"></i>めやす</span></p>`;
}
SH.book = id => {
  const b = M.books.get(id); if (!b) return; const a = bAll(b), n = bDone(b), f = bFin(b), t = today(), q = quota(b), did = Math.max(0, bDid(b)), p = bPace(b), [lap, no] = n ? bPos(b, n) : [1, ''], sec = bSec(id), base = Math.max(0, bTo(b, addD(t, -1)));
  const next = Object.entries(bPlan(b)).find(([d]) => d > t);
  const say = f ? ['love', `やりきったね！ ${cntU(b, a)}、ぜんぶはなまる。`] : bLate(b) ? ['question', 'しめきりをすぎちゃったね。「なおす」から日にちをのばすと、1日の量を計算しなおすよ。'] : !q ? ['smile', `今日はお休みの日。次は${next ? mdw(next[0]) : '別の日'}だよ。`] : did >= q ? ['sparkle', `今日の分は終わり！${next ? ` 次は${mdw(next[0])}に${cntU(b, next[1])}だよ。` : ''}`] : p && p.end > b.by ? ['fight', `今日は${bRange(b, base + did, q - did)}。1日${cntU(b, q)}ずつなら、${md(b.by)}に間に合うよ。`] : ['smile', `今日は${bRange(b, base + did, q - did)}。このままいけば、${md(b.by)}に間に合うよ。`];
  return { title: esc(b.name), cls: 'tall', html: `<div class="bkh" style="--c:${esc(subj(b.sj).c)}">${chip(b.sj)}<b>${Math.floor(n / a * 100)}<small>％</small></b><small>${f ? `${b.laps > 1 ? `${b.laps}周、` : ''}ぜんぶ終わり` : `のこり${cntU(b, a - n)}`}${sec >= 60 ? `・勉強した時間 ${hm(sec / 60)}` : ''}</small></div>${bBar(b, q)}${bubble(...say)}
    ${f ? `<div class="act l">${btn('blap:' + b.id, 'もう1周する', 'review', 'pri')}</div>` : `<form data-f="bgo" class="bgo"><input type="hidden" name="id" value="${b.id}"><p><b>どこまで進んだ？</b></p><div>${b.laps > 1 ? `<select id="bgL" name="lap" aria-label="何周め">${opt(Array.from({ length: b.laps }, (_, i) => [i + 1, `${i + 1}周め`]), lap)}</select>` : ''}<label><span>${(UNIT[b.un] || UNIT['ページ'])[0]}</span><input id="bgN" name="no" type="number" inputmode="numeric" min="${b.a - 1}" max="${b.z}" required value="${no}" placeholder="${b.a}" aria-label="終わったところの番号"><span>${(UNIT[b.un] || UNIT['ページ'])[1]}まで</span></label><button class="btn pri">記録</button></div></form>
    <div class="act l">${q && did < q ? btn('btick:' + b.id, '今日の分を終えた', 'check') : ''}${btn('bstart:' + b.id, 'タイマー', 'play')}</div>`}
    <h3>これまで</h3><div id="blw"></div><p class="mut">${mdw(b.by)}まで・${b.wd.every(x => x) ? '毎日' : [1, 2, 3, 4, 5, 6, 0].filter(i => b.wd[i]).map(i => WD[i]).join('・') + '曜日'}${p && !f && !bLate(b) ? `。最近は1日に平均${Math.round(p.v * 10) / 10}${b.un}` : ''}</p>
    <div class="act">${btn('sheet:bform|' + b.id, 'なおす', 'edit')}</div>`, init() { $('#blw').innerHTML = bookLine(b); } };
};
// d の日までの合計が n になるように、今日の記録を入れる
function setBook(id, n) {
  const b = clone(M.books.get(id)), t = today(), old = clone(b), was = bFin(b), hit0 = bHit(b); b.log = b.log || {}; const v = Math.max(0, Math.min(bAll(b), n)) - bTo(b, addD(t, -1)); if (v) b.log[t] = v; else delete b.log[t];
  const hit = bHit(b), k = 'b:' + id; if (hit !== hit0) bonus(t, k, hit); Store.put('books', b);
  return { fin: bFin(b) && !was, hit: hit && !hit0, undo: () => { if (hit !== hit0) bonus(t, k, hit0); Store.put('books', old); } };
}
const bSay = (r, m) => toast(r.fin ? '1さつやりきった！ 大きなはなまる！' : r.hit ? '今日の分、はなまる！ ＋5ポイント' : m, () => { r.undo(); if (sheet?.[0] === 'book') openSheet(...sheet); });
A.btick = (e, id) => { const b = M.books.get(id), base = Math.max(0, bTo(b, addD(today(), -1))), on = !bHit(b), r = setBook(id, on ? base + quota(b) : base); if (sheet?.[0] === 'book') openSheet('book', id); bSay(r, on ? '記録しました' : '今日の分を取り消しました'); };
F.bgo = (f, o) => {
  const b = M.books.get(o.id), no = Math.round(+o.no), lap = +o.lap || 1; if (!(no >= b.a - 1 && no <= b.z)) { toast(`${b.a}から${b.z}までの番号で入れてね`); return; }
  const n = (lap - 1) * bLen(b) + no - b.a + 1, was = bDone(b); if (n === was) { toast('いまと同じところです'); return; } document.activeElement?.blur(); const r = setBook(b.id, n); openSheet('book', b.id); bSay(r, n > was ? `${cntU(b, n - was)}進みました` : '記録をなおしました');
};
A.bstart = (e, id) => startJob('b:' + id);
A.blap = (e, id) => { const b = clone(M.books.get(id)); b.laps++; const by = addD(today(), 30); if (b.by < by) b.by = by; Store.put('books', b); openSheet('bform', id); toast('1周ふやしました。いつまでにやるか決めてね'); };

// ---- 入れる・なおす ----
const nearDay = () => { const e = nextExam(); return [e && e.d > 14 ? [addD(e.date, -7), '入試の1週間前'] : null, [addD(today(), 13), '2週間'], [addD(today(), 29), '1か月'], [addD(today(), 59), '2か月']].filter(Boolean); };
SH.bform = id => {
  const x = id && M.books.get(id); if (id && !x) return; const b = x || { name: '', sj: plan.f || P().subjects[0].id, un: 'ページ', a: 1, z: '', laps: 1, by: nearDay()[0][0], wd: [1, 1, 1, 1, 1, 1, 1], mn: 3 }, W = [1, 2, 3, 4, 5, 6, 0], mns = [.5, 1, 2, 3, 4, 5, 7, 10, 15, 20, 30]; if (!mns.includes(b.mn)) mns.push(b.mn);
  return { title: x ? '問題集をなおす' : '問題集を入れる', cls: 'tall', html: `<form data-f="book" class="form" id="bf"><input type="hidden" name="id" value="${x ? x.id : ''}">${field('名前', `<input id="bfN" name="name" required maxlength="40" value="${esc(b.name)}" placeholder="例：数学 入試対策ワーク" autocomplete="off">`)}
    <fieldset class="fd"><legend>科目</legend><div class="pick">${P().subjects.map(s => `<label style="--c:${esc(s.c)}"><input type="radio" id="bfS-${s.id}" name="sj" value="${s.id}"${s.id === b.sj ? ' checked' : ''}><span>${esc(s.name)}</span></label>`).join('')}</div></fieldset>
    <div class="g3">${field('はじめ', `<input id="bfA" name="a" type="number" inputmode="numeric" min="1" max="9999" required value="${b.a}">`)}${field('終わり', `<input id="bfZ" name="z" type="number" inputmode="numeric" min="1" max="9999" required value="${b.z}" placeholder="120">`)}${field('数え方', `<select id="bfU" name="un">${opt(Object.keys(UNIT).map(u => [u, u]), b.un)}</select>`)}</div>
    <div class="g2">${field('何周する？', `<select id="bfL" name="laps">${opt([1, 2, 3, 4, 5].concat(b.laps > 5 ? [b.laps] : []).map(n => [n, n + '周']), b.laps)}</select>`)}${field('1つに何分？', `<select id="bfM" name="mn">${opt(mns.sort((p, q) => p - q).map(m => [m, m < 1 ? '30秒' : m + '分']), b.mn)}</select>`)}</div>
    ${field('いつまで', `<input id="bfB" name="by" type="date" required value="${b.by}">`)}<div class="qd">${nearDay().map(([d, l]) => `<button type="button" data-a="bby:${d}">${l}</button>`).join('')}</div>
    <fieldset class="fd"><legend>やる曜日</legend><div class="wds">${W.map(i => `<label><input type="checkbox" id="bfW${i}" name="w${i}"${b.wd[i] ? ' checked' : ''}><span>${WD[i]}</span></label>`).join('')}</div></fieldset>
    <p class="note bpv" id="bfP" aria-live="polite"></p><div class="act">${x ? btn('bdel:' + x.id, '消す', 'trash', 'dng') : ''}<button class="btn pri">${x ? 'なおす' : '入れる'}</button></div></form>`,
    init(d) { const f = $('#bf', d); f.oninput = () => bPrev(f); f.onchange = f.oninput; bPrev(f); } };
};
A.bby = (e, d) => { $('#bfB').value = d; bPrev($('#bf')); };
const bRead = o => ({ a: Math.round(+o.a), z: Math.round(+o.z), un: o.un, laps: +o.laps, mn: +o.mn, by: o.by, wd: [0, 1, 2, 3, 4, 5, 6].map(i => o['w' + i] ? 1 : 0) });
const bBad = b => !(b.a >= 1 && b.z >= b.a && b.z <= 9999) ? '「終わり」は「はじめ」より大きい番号にしてね' : !isDate(b.by) || diffD(today(), b.by) > 1100 ? 'いつまでにやるか、日にちをえらんでね' : !b.wd.some(x => x) ? 'やる曜日を、1つはえらんでね' : '';
function bPrev(f) {
  const o = Object.fromEntries(new FormData(f)), r = $('#bfP'); if (!r) return; const old = o.id && M.books.get(o.id), b = { ...(old ? clone(old) : { log: {} }), ...bRead(o) };
  if (!o.z || bBad(b)) { r.innerHTML = o.z ? esc(bBad(b)) : '「終わり」の番号を入れると、1日の量がここに出ます。'; return; } if (b.by < today()) { r.innerHTML = 'その日はもうすぎています。先の日にちをえらんでね。'; return; }
  const n = bDays(b, today()), q = Object.values(bPlan(b))[0] || 0; r.innerHTML = !n ? 'その日までに、やる曜日がありません。' : !q ? 'もう終わっています。' : `<span>1日 <b>${cntU(b, q)}</b>（約${hm(Math.max(1, q * b.mn))}）で間に合うよ。</span><span class="mut">のこり${cntU(b, bAll(b) - bDone(b))}・やる日は${n}日${q * b.mn > Math.max(...P().caps) ? '。<b class="rd">1日の上限をこえます</b>' : ''}</span>`;
}
F.book = (f, o) => {
  const name = o.name.trim(), v = bRead(o), bad = bBad(v), old = o.id && M.books.get(o.id); if (!name) return; if (bad) { toast(bad); return; } if (v.by < today() && v.by !== old?.by) { toast('先の日にちをえらんでね'); return; }
  const b = Store.put('books', { ...(old ? clone(old) : { id: uid(), at: today(), log: {} }), name, sj: o.sj, ...v }); closeSheet(); if (old) { toast('なおしました'); return; } if (view !== 'books') go('books'); toast(`入れました。今日の分は${quota(b) ? cntU(b, quota(b)) : 'お休み'}です`);
};
A.bdel = (e, id) => { const b = clone(M.books.get(id)); Store.del('books', id); closeSheet(); toast('問題集を消しました', () => Store.put('books', b)); };
