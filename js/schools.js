// ===== 志望校と模試 =====
const PREF = ',北海道,青森県,岩手県,宮城県,秋田県,山形県,福島県,茨城県,栃木県,群馬県,埼玉県,千葉県,東京都,神奈川県,新潟県,富山県,石川県,福井県,山梨県,長野県,岐阜県,静岡県,愛知県,三重県,滋賀県,京都府,大阪府,兵庫県,奈良県,和歌山県,鳥取県,島根県,岡山県,広島県,山口県,徳島県,香川県,愛媛県,高知県,福岡県,佐賀県,長崎県,熊本県,大分県,宮崎県,鹿児島県,沖縄県'.split(',');
const KIND = { h: '高校', k: '高専', u: '大学', j: '短大' }, OWN = { 1: '国立', 2: '公立', 3: '私立' };
// 2027年度（2027年春）の公立高校 学力検査の最初の日。各教育委員会の発表をのせた記事などで 2026年12月に確認した。福島県と島根県は確認できていない。
const PUB27 = { 1: '03-03', 2: '03-04', 3: '03-04', 4: '03-03', 5: '03-04', 6: '03-07', 8: '02-25', 9: '02-24', 10: '02-16', 11: '02-25', 12: '02-16', 13: '02-21', 14: '02-16', 15: '02-25', 16: '03-09', 17: '03-09', 18: '02-18', 19: '03-03', 20: '03-09', 21: '03-03', 22: '03-03', 23: '02-24', 24: '03-09', 25: '03-03', 26: '02-18', 27: '03-10', 28: '03-11', 29: '02-24', 30: '03-10', 31: '03-04', 33: '03-09', 34: '02-24', 35: '03-09', 36: '03-03', 37: '03-09', 38: '03-04', 39: '03-03', 40: '03-09', 41: '03-02', 42: '02-16', 43: '03-04', 44: '03-03', 45: '03-03', 46: '03-03', 47: '03-03' };
const PUBN = { 6: '後期選抜', 19: '後期募集', 20: '後期選抜', 24: '後期選抜', 26: '前期選抜', 29: '一次選抜', 34: '一次選抜', 39: 'A日程' };
const KTEST = { l: '共通テスト', d: '2027-01-16' }, ZENKI = { l: '国公立 前期', d: '2027-02-25' };
const preset = s => (s.t === 'h' && s.o === 2 && PUB27[s.p] ? [{ l: PUBN[s.p] || '一般入試', d: '2027-' + PUB27[s.p] }] : s.t === 'u' && s.o < 3 ? [KTEST, ZENKI] : []).filter(e => e.d >= today()).map(e => ({ ...e }));

const isU = t => t && (t.t === 'u' || t.t === 'j');
const myDv = u => mocks().filter(m => !!m.un === !!u).at(-1);
const nextEx = t => (t?.exams || []).filter(e => isDate(e.d) && e.d >= today()).sort((a, b) => a.d < b.d ? -1 : 1)[0];
function nextExam() { const l = targets(); let best = null; l.forEach((t, i) => { const e = nextEx(t); if (e && (!best || i !== 0 && best.i !== 0 && e.d < best.date)) best = { d: diffD(today(), e.d), date: e.d, l: e.l, n: t.n, i }; }); return best; }
const num = v => { const n = parseFloat(String(v ?? '').replace(/[０-９．]/g, c => String.fromCharCode(c.charCodeAt(0) - 65248))); return isFinite(n) ? Math.round(n * 10) / 10 : null; };

function gauge() {
  const ts = targets().map((t, i) => t && t.dv ? { ...t, i } : null).filter(Boolean); if (!ts.length) return '';
  return [false, true].map(u => {
    const g = ts.filter(t => isU(t) === u), me = myDv(u); if (!g.length) return ''; const vs = [...g.map(t => t.dv), ...(me ? [me.dv] : [])], lo = Math.floor(Math.min(...vs) / 5) * 5 - 5, hi = Math.ceil(Math.max(...vs) / 5) * 5 + 5, X = v => (v - lo) / (hi - lo) * 100;
    return `<div class="gauge" role="img" aria-label="${me ? `今の偏差値${me.dv}。` : ''}${g.map(t => `第${t.i + 1}志望 ${esc(t.n)} ${t.dv}`).join('、')}">${scene(1500, 12).replace('xMidYMax', 'xMidYMid')}<div class="gin">${g.map(t => `<span class="gf g${t.i}${X(t.dv) > 60 ? ' r' : ''}" style="left:${X(t.dv)}%"><b>第${t.i + 1}志望 ${t.dv}</b></span>`).join('')}${me ? `<span class="gm" style="left:${X(me.dv)}%">${fuwa('fight')}<b>今 ${me.dv}</b></span>` : ''}<div class="gx">${Array.from({ length: (hi - lo) / 5 + 1 }, (_, i) => `<i style="left:calc(26px + (100% - 52px) * ${i * 5 / (hi - lo)})">${lo + i * 5}</i>`).join('')}</div></div></div>`;
  }).join('');
}
function tcard(t, i) {
  if (!t) return `<section class="tc no"><h2>第${i + 1}志望</h2><p class="mut">まだ決まっていなくてもだいじょうぶ。気になる学校を入れておこう。</p>${btn('sheet:find|' + i, '学校をさがす', 'search')}</section>`;
  const e = nextEx(t), me = myDv(isU(t)), gap = t.dv && me ? Math.round((t.dv - me.dv) * 10) / 10 : null, dl = e ? diffD(today(), e.d) : null, mo = dl > 20 && gap > 0 ? Math.round(gap / (dl / 30.4) * 10) / 10 : null;
  return `<section class="tc"><div class="tn"><small>第${i + 1}志望・${t.o ? OWN[t.o] : ''}${KIND[t.t] || '学校'}${t.p ? '・' + PREF[t.p] : ''}</small><h2>${esc(t.n)}</h2>${t.dept ? `<p>${esc(t.dept)}</p>` : ''}</div>
    <div class="tk"><p><small>偏差値</small><b>${t.dv ?? '―'}</b></p><p class="${gap === null ? '' : gap > 0 ? 'up' : 'ok'}"><small>${gap === null ? '今とのさ' : gap > 0 ? 'あと' : 'とどいてる'}</small><b>${gap === null ? '―' : gap > 0 ? gap : '＋' + Math.abs(gap)}</b></p><p><small>入試まで</small><b>${dl === null ? '―' : dl === 0 ? '今日' : dl}</b>${dl ? '<small>日</small>' : ''}</p></div>
    ${mo ? `<p class="pace">入試までに届くには、1か月に<b>＋${mo}</b>のペース。</p>` : gap !== null && gap <= 0 ? '<p class="pace">今の力をキープしながら、苦手をなくしていこう。</p>' : !me ? `<p class="pace">模試の結果を入れると、今とのさが出ます。</p>` : ''}
    ${t.exams?.length ? `<ul class="ex">${[...t.exams].sort((a, b) => a.d < b.d ? -1 : 1).map(x => `<li class="${x.d < today() ? 'past' : ''}">${x.d < today() ? hana('mini') : ic('flag')}<b>${isDate(x.d) ? mdw(x.d) : '日にち未定'}</b><span>${esc(x.l)}</span></li>`).join('')}</ul>` : '<p class="mut">入試日がまだ入っていません。</p>'}
    ${t.memo ? `<p class="bd">${esc(t.memo)}</p>` : ''}<div class="act">${i ? btn('tup:' + i, `第${i}志望にする`, 'move', 'gh') : ''}${btn('sheet:tform|' + i, 'なおす', 'edit')}</div></section>`;
}
const chartW = () => { const w = $('#view').clientWidth; return Math.max(290, Math.min(860, w - (wide() ? 80 : 32))); };
const SJX = u => u ? ['英語', '数学', '国語', '理科', '地歴公民', '情報'] : ['国語', '数学', '英語', '理科', '社会'];
function mockChart() {
  const ms = mocks(); if (!ms.length) return empty('question', 'まだ模試の記録がありません。<br>1つ入れると、志望校とのさが見えます。', btn('sheet:mock|', '模試を入れる', 'plus', 'pri'));
  const u = !!ms.at(-1).un, l = ms.filter(m => !!m.un === u).slice(-10), t1 = targets().find(t => t && t.dv && isU(t) === u), vs = [...l.map(m => m.dv), ...(t1 ? [t1.dv] : [])], lo = Math.floor(Math.min(...vs) / 5) * 5 - 2, hi = Math.ceil(Math.max(...vs) / 5) * 5 + 2, W = chartW(), H = 230, X = i => l.length < 2 ? W / 2 : 46 + i * (W - 100) / (l.length - 1), Y = v => 20 + (hi - v) / (hi - lo) * (H - 56); let g = '';
  for (let v = Math.ceil(lo / 5) * 5; v <= hi; v += 5) g += `<path d="M36 ${Y(v)}H${W - 10}" class="gr"/><text x="30" y="${Y(v) + 4}" text-anchor="end">${v}</text>`;
  if (t1) g += `<path d="M36 ${Y(t1.dv)}H${W - 10}" class="tg"/><text x="${W - 10}" y="${Y(t1.dv) - 7}" text-anchor="end" class="tgt">${esc(t1.n.slice(0, 14))} ${t1.dv}</text>`;
  g += `<path d="M${l.map((m, i) => `${X(i).toFixed(1)} ${Y(m.dv).toFixed(1)}`).join('L')}" class="ln"/>` + l.map((m, i) => `<g tabindex="0" data-tip="${esc(`${m.name || '模試'}（${md(m.date)}）\n偏差値 ${m.dv}`)}"><circle cx="${X(i)}" cy="${Y(m.dv)}" r="18" fill="transparent"/><circle cx="${X(i)}" cy="${Y(m.dv)}" r="5.5" class="pt"/></g>${i === l.length - 1 ? `<text x="${X(i)}" y="${Y(m.dv) + (t1 && t1.dv > m.dv && Y(m.dv) - Y(t1.dv) < 34 ? 24 : -12)}" text-anchor="middle" class="big">${m.dv}</text>` : ''}<text x="${X(i)}" y="${H - 8}" text-anchor="middle">${md(m.date)}</text>`).join('');
  return `<svg viewBox="0 0 ${W} ${H}" class="line" role="img" aria-label="偏差値のうつりかわり">${g}</svg><ul class="rl">${[...ms].reverse().map(m => `<li><button type="button" data-a="sheet:mock|${m.id}"><b>${esc(m.name || '模試')}<em>${m.dv}</em></b><small>${mdw(m.date)}・${m.un ? '大学' : '高校'}受験${Object.entries(m.sub || {}).map(([k, v]) => `　${esc(k)}${v}`).join('')}</small>${ic('edit')}</button></li>`).join('')}</ul>`;
}
V.school = {
  html() { const ts = targets(), nx = [0, 1, 2].find(i => !ts[i]); return `${subs('school')}${gauge()}<div class="tcs">${[0, 1, 2].filter(i => ts[i] || i === nx).map(i => tcard(ts[i], i)).join('')}</div><p class="mut src">偏差値はどれも目安で、模試や年によって変わります。入試日は、かならず募集要項でたしかめてね。学校の一覧は文部科学省「学校コード一覧」（2026年5月1日時点・暫定版）を加工して使っています。</p>`; }
};
V.mocks = {
  html() { return `${subs('mocks')}${mocks().length ? `<div class="h2r top"><h2>模試の記録</h2>${btn('sheet:mock|', '模試を入れる', 'plus', 'pri')}</div>` : ''}${mockChart()}`; }
};
A.tup = (e, i) => { i = +i; const l = [...targets()];[l[i - 1], l[i]] = [l[i] || null, l[i - 1] || null]; setTargets(l); };

// ---- 学校をさがす ----
let SCH = null, fnd = { q: '', t: '', p: '' }, dr = null;
const nrm = s => s.normalize('NFKC').toLowerCase().replace(/[ヶヵ]/g, 'ケ').replace(/慶応/g, '慶應').replace(/高校/g, '高等学校').replace(/高専/g, '高等専門学校');
const SHORT = { 東大: '東京大学', 京大: '京都大学', 阪大: '大阪大学', 名大: '名古屋大学', 北大: '北海道大学', 九大: '九州大学', 神大: '神戸大学', 東北大: '東北大学', 筑波大: '筑波大学', 千葉大: '千葉大学', 横国: '横浜国立大学', 早稲田: '早稲田大学', 早大: '早稲田大学', 慶応: '慶應義塾大学', 慶應: '慶應義塾大学', 上智: '上智大学', 東工大: '東京科学大学', 理科大: '東京理科大学', 明治: '明治大学', 中央: '中央大学', 法政: '法政大学', 立教: '立教大学', 青学: '青山学院大学', 関大: '関西大学', 関学: '関西学院大学', 同志社: '同志社大学', 立命館: '立命館大学', 近大: '近畿大学', 奈良女: '奈良女子大学', 阪公: '大阪公立大学' };
async function loadSchools() { if (SCH) return SCH; const r = await fetch('data/schools.json'); if (!r.ok) throw new Error(r.status); SCH = (await r.json()).map(([n, t, o, p, c, dv]) => ({ n, t, o, p, c, dv, k: nrm(n + ' ' + PREF[p] + c) })); return SCH; }
function hits() {
  const raw = fnd.q.trim(), ws = nrm(raw).split(/\s+/).filter(Boolean), s = SHORT[raw] && nrm(SHORT[raw]);
  if (!raw && !fnd.p) return null;
  return SCH.filter(x => (!fnd.t || (fnd.t === 'h' ? x.t === 'h' || x.t === 'k' : x.t === 'u' || x.t === 'j')) && (!fnd.p || x.p === +fnd.p) && (ws.every(w => x.k.includes(w)) || s && x.k.startsWith(s)))
    .map(x => [x, (s && x.k.startsWith(s) ? 0 : ws[0] && x.k.startsWith(ws[0]) ? 1 : ws[0] && x.k.replace(/^.{2,3}[都道府県]立/, '').startsWith(ws[0]) ? 1 : 2) + (x.t === 'j' || x.t === 'k' ? .3 : 0) + x.n.length / 1000]).sort((a, b) => a[1] - b[1]).map(x => x[0]);
}
const listHits = () => { const r = $('#frs'); if (!r) return; const h = hits(); r.innerHTML = h === null ? '<li class="mut">学校の名前か、都道府県でさがせます。</li>' : h.length ? h.slice(0, 60).map(x => `<li><button type="button" data-a="fpick:${SCH.indexOf(x)}"><b>${esc(x.n)}</b><small>${OWN[x.o]}${KIND[x.t]}・${PREF[x.p]}${esc(x.c)}${x.dv ? `・偏差値の目安 ${Math.min(...x.dv.map(d => d[1]))}〜${Math.max(...x.dv.map(d => d[2]))}` : ''}</small></button></li>`).join('') + (h.length > 60 ? `<li class="mut">ほかに${h.length - 60}校あります。ことばをたしてね。</li>` : '') : '<li class="mut">見つかりません。「自分で入力する」からも入れられます。</li>'; };
SH.find = i => {
  if (!fnd.t0) { fnd.t = P().grade[0] === 'j' ? 'h' : 'u'; fnd.t0 = 1; } fnd.i = +i;
  return { title: `第${+i + 1}志望をさがす`, cls: 'tall', html: `<div class="bar"><label class="sr">${ic('search')}<input id="fq" type="search" placeholder="例：奈良高校、東大、理科大 薬" value="${esc(fnd.q)}" autocomplete="off"></label></div><div class="g2"><select id="fty" aria-label="種類">${opt([['', 'すべて'], ['h', '高校・高専'], ['u', '大学・短大']], fnd.t)}</select><select id="fpr" aria-label="都道府県">${opt([['', '全国'], ...PREF.slice(1).map((p, k) => [k + 1, p])], fnd.p)}</select></div><ul class="rl" id="frs">${SCH ? '' : `<li class="ldl">${spin('学校の一覧を読みこんでいます')}</li>`}</ul>${btn('fown', '自分で入力する', 'edit')}`,
    init() { const up = () => { fnd.q = $('#fq').value; fnd.t = $('#fty').value; fnd.p = $('#fpr').value; if (SCH) listHits(); }; $('#fq').oninput = up; $('#fty').onchange = up; $('#fpr').onchange = up; loadSchools().then(listHits, () => { const r = $('#frs'); if (r) r.innerHTML = '<li class="mut">一覧を読みこめませんでした。「自分で入力する」から入れられます。</li>'; }); } };
};
A.fpick = (e, k) => { const s = SCH[+k], f = s.dv?.length === 1 ? s.dv[0] : null; dr = { i: fnd.i, n: s.n, t: s.t, o: s.o, p: s.p, dept: f ? f[0] : '', dv: f ? Math.round((f[1] + f[2]) / 2) : null, exams: preset(s), memo: '', dvs: s.dv || null }; openSheet('tform', ''); };
A.fown = () => { dr = { i: fnd.i, n: fnd.q.trim(), t: fnd.t || 'h', o: 0, p: 0, dept: '', dv: null, exams: [], memo: '' }; openSheet('tform', ''); };
const exRow = (e = {}, i = uid()) => `<li><input id="exl-${i}" class="xl" value="${esc(e.l || '')}" maxlength="24" placeholder="例：一般入試" aria-label="入試の名前"><input id="exd-${i}" class="xd" type="date" value="${e.d || ''}" aria-label="入試日">${ibtn('exdel', 'この入試日を消す', 'x')}</li>`;
SH.tform = arg => {
  if (arg !== '') { const t = targets()[+arg]; if (!t) return; dr = { ...clone(t), i: +arg, old: true }; } if (!dr) return; const d = dr;
  return { title: `第${d.i + 1}志望`, cls: 'tall', html: `<form data-f="target" class="form">${field('学校の名前', `<input id="tgN" name="n" required maxlength="50" value="${esc(d.n)}">`)}
    ${d.dvs ? field('学科・コース', `<select id="tgC" data-c="tgC">${opt([['', 'えらんでね'], ...d.dvs.map((x, i) => [i, `${x[0]}（${x[1]}${x[2] !== x[1] ? '〜' + x[2] : ''}）`])], d.dvs.length === 1 ? 0 : '')}</select>`, '近畿の高校は、偏差値の目安つきでえらべます') : ''}
    <div class="g2">${field(isU(d) ? '学部・学科' : '学科・コース', `<input id="tgD" name="dept" maxlength="40" value="${esc(d.dept)}">`)}${field('目標の偏差値', `<input id="tgV" name="dv" inputmode="decimal" maxlength="5" value="${d.dv ?? ''}" placeholder="例：62">`)}</div>
    ${WEB ? `<div class="note"><p>偏差値の目安と入試日を、いつも使っているAIアプリに聞けます。</p>${btn('tcopy', '聞く文をコピー', 'note')}<div id="tlk"></div></div>` : AI.on ? `<div class="note"><p>偏差値の目安と入試日を、AIがネットでさがします。</p>${btn('tlook', 'AIで調べる', 'ai')}<div id="tlk"></div></div>` : ''}
    <fieldset class="fd"><legend>入試日</legend><ul class="exs" id="exs">${d.exams.map((e, i) => exRow(e, i)).join('')}</ul><div class="qd"><button type="button" data-a="exadd">＋ 入試日をたす</button>${isU(d) ? [KTEST, ZENKI].filter(e => e.d >= today() && !d.exams.some(x => x.d === e.d)).map(e => `<button type="button" data-a="exadd:${e.l}|${e.d}">＋ ${e.l} ${md(e.d)}</button>`).join('') : ''}</div>${d.t === 'h' && d.o === 2 && PUB27[d.p] && d.exams.length ? '<small>2027年度の公立入試の、最初の検査日を入れてあります。</small>' : ''}</fieldset>
    ${field('メモ', `<textarea id="tgM" name="memo" rows="2" maxlength="300" placeholder="行きたい理由、部活、配点など">${esc(d.memo || '')}</textarea>`)}
    <div class="act">${d.old ? btn('tdel:' + d.i, '消す', 'trash', 'dng') : ''}<button class="btn pri">${d.old ? 'なおす' : '登録する'}</button></div></form>` };
};
A.tgC = (e, v) => { if (v === '') return; const x = dr.dvs[+v]; $('#tgD').value = x[0]; $('#tgV').value = Math.round((x[1] + x[2]) / 2); };
A.exadd = (e, a) => { const [l, d] = a ? a.split('|') : ['', '']; $('#exs').insertAdjacentHTML('beforeend', exRow({ l, d })); if (a) e.remove(); };
A.exdel = e => e.closest('li').remove();
F.target = (f, o) => { const dv = num(o.dv); if (dv !== null && (dv < 20 || dv > 90)) { toast('偏差値は20〜90で入れてね'); return; } const exams = $$('#exs li').map(li => ({ l: $('.xl', li).value.trim() || '入試', d: $('.xd', li).value })).filter(e => isDate(e.d)), { i, old, ...b } = dr, l = [targets()[0] || null, targets()[1] || null, targets()[2] || null]; l[i] = { ...b, n: o.n.trim(), dept: o.dept.trim(), dv, exams, memo: o.memo.trim() }; if (!l[i].dvs) delete l[i].dvs; setTargets(l); closeSheet(); toast(old ? 'なおしました' : `第${i + 1}志望に登録しました`); };
A.tdel = (e, i) => { const old = clone(targets()), l = [...old]; l[+i] = null; setTargets(l); closeSheet(); toast('志望校を消しました', () => setTargets(old)); };

SH.mock = id => {
  const m = id && mocks().find(x => x.id === id), un = m ? !!m.un : P().grade[0] !== 'j';
  return { title: m ? '模試をなおす' : '模試を入れる', html: `<form data-f="mock" class="form"><input type="hidden" name="id" value="${m ? m.id : ''}"><input type="hidden" name="un" value="${un ? 1 : ''}">${field('模試の名前', `<input id="mkN" name="name" maxlength="40" value="${esc(m?.name || '')}" placeholder="例：第3回 実力テスト">`)}<div class="g2">${field('受けた日', `<input id="mkD" type="date" name="date" required max="${today()}" value="${m?.date || today()}">`)}${field('総合の偏差値', `<input id="mkV" name="dv" inputmode="decimal" required maxlength="5" value="${m?.dv ?? ''}" placeholder="例：56.4">`)}</div><fieldset class="fd"><legend>科目の偏差値（入れなくてもOK）</legend><div class="g3">${SJX(un).map((s, i) => `<label class="fd"><span>${s}</span><input id="mks${i}" name="s_${s}" inputmode="decimal" maxlength="5" value="${m?.sub?.[s] ?? ''}"></label>`).join('')}</div></fieldset><div class="act">${m ? btn('mdel:' + m.id, '消す', 'trash', 'dng') : ''}<button class="btn pri">${m ? 'なおす' : '入れる'}</button></div></form>` };
};
F.mock = (f, o) => { const dv = num(o.dv); if (dv === null || dv < 20 || dv > 90) { toast('偏差値は20〜90で入れてね'); return; } const sub = {}; for (const k in o) if (k.startsWith('s_')) { const v = num(o[k]); if (v !== null && v >= 20 && v <= 90) sub[k.slice(2)] = v; } Store.put('mocks', { id: o.id || uid(), name: o.name.trim(), date: o.date, dv, sub, un: o.un ? 1 : 0 }); closeSheet(); toast('模試を記録しました'); };
A.mdel = (e, id) => { const m = clone(M.mocks.get(id)); Store.del('mocks', id); closeSheet(); toast('模試を消しました', () => Store.put('mocks', m)); };
