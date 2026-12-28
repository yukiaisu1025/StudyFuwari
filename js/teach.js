// ===== フワリンに教える（まちがえた問題の復習） =====
// フワリンが、きみの前のまちがいと同じ答えを書いてくる。○か×で丸つけして、正しい答えを教え、コツをひとことで残す。
// コツは、同じ問題でまよったときに、ヒントとして返ってくる。
// 出し方と記録は js/learn.js のスタディーズと同じ。ここにあるのは、フワリンの答案（it.fw）にかかわるところだけ。
//   it.fw フワリンの答え（null なら「わからない」）・it.fg それが正しい答えか・it.me きみの前の答えか・it.wd いつの答えか・it.j 丸つけがすんだか
const TMAX = 7;                                            // 1回に出す復習。これに、フワリンが正しく答えたものが少しまざる
const CAUSE = {
  ma: ['符号', '計算', '公式', '考え方', '問題の読みちがい'], en: ['つづり', '語の形', '語順', '意味', '文法のきまり'], ja: ['漢字・かな', '意味', '文法のきまり', '読みとり', 'おぼえちがい'],
  sc: ['用語', '公式', '計算・単位', '図の見方', '問題の読みちがい'], so: ['用語', '年代・順番', '場所', 'にたものとのちがい', '問題の読みちがい']
};
const TEX = { ma: 'x² = 9 なら、x は ±3', en: 'since のうしろは「始まったとき」', ja: 'レ点は、下の字を先に読む', sc: '並列は、電圧がどこも同じ', so: '参勤交代を決めたのは家光' };
const TASK = [['smile', 'できた！ これであってる？'], ['question', 'ぼくは、こう考えたよ。どうかな？'], ['grin', '丸つけ、おねがいします！'], ['wink', '答えは、これだと思うんだ。']];   // あっているかどうかとは関係なく、順番に出す

// ---- 教えたコツ（単元の記録の tc に、問題の番号ごとに入れる） ----
const tcOf = id => { const [k, i] = qsp(id); return sdoc(k).tc?.[i]; };
const tcAll = () => [...M.study.values()].filter(d => UN.has(d.id.replace('_adv', ''))).flatMap(d => Object.entries(d.tc || {}).map(([i, x]) => ({ id: keyOf(d.id) + '-' + i, ...x }))).sort((a, b) => b.at - a.at);
const tcHabit = (l = tcAll()) => { const n = {}; l.forEach(x => { if (x.c) n[x.c] = (n[x.c] || 0) + (x.n || 1); }); return Object.entries(n).sort((a, b) => b[1] - a[1]); };
const tcHint = id => { const x = tcOf(id); return x?.t ? `前に、きみが教えてくれたコツ。「${x.t.replace(/「/g, '『').replace(/」/g, '』')}」` : x?.c ? `前は「${x.c}」でまちがえたって、教えてくれたよ。` : ''; };
function tSave(it) {
  if (!it?.done || !it.fw || (it.tp === undefined && it.tt === undefined)) return; const [k, i] = qsp(it.id), d = clone(sdoc(k)), o = d.tc?.[i] || {}, c = it.tp ?? o.c ?? '', t = (it.tt ?? o.t ?? '').trim().slice(0, 60); if (c === (o.c || '') && t === (o.t || '') && it.tn) return;
  d.tc = { ...d.tc }; if (c || t) { d.tc[i] = { at: Date.now(), c, t, n: (o.n || 0) + (it.tn ? 0 : 1) }; it.tn = 1; const l = Object.keys(d.tc); if (l.length > 60) delete d.tc[l.sort((a, b) => d.tc[a].at - d.tc[b].at)[0]]; } else delete d.tc[i];
  putS(d); if (qz) qz.dirty = true;
}
A.tcc = (e, c) => { const it = qItem(); if (!it?.done) return; it.tp = (it.tp ?? tcOf(it.id)?.c) === c ? '' : c; tSave(it); $$('.kotu .cs button').forEach(b => b.setAttribute('aria-pressed', b === e && it.tp === c)); };

// ---- 1回ぶんを作る ----
const canFw = q => q && !['fill', 'essay', 'listen'].includes(q.w);
const sameA = (q, a) => q.w === 'order' ? (q.sep ? a === String(q.a) : SG.normEn(a) === SG.normEn(q.a)) : okA(q, a) || a === String(q.a);
// 自分で打った答えは、問題集と同じ書き方にそろえる（書き方で、まちがいだとわからないように）
const tidy = (q, s) => (q.ch || []).map(String).includes(s) || ['en', 'ja', 'kana'].includes(q.inp) ? s : s.replace(/[！-～]/g, c => String.fromCharCode(c.charCodeAt(0) - 0xFEE0)).replace(/-/g, '−').replace(/\s*=\s*/g, ' = ').replace(/\s*,\s*/g, ', ').replace(/(√?\d+|[a-z])\/(√?\d+|[a-z])/g, '⟦$1|$2⟧');
function tItem(id) {
  const q = SG.byId(id), it = { ...qMode(q, false), rv: 1, fw: null }; if (!canFw(q)) return it;
  const [k, i] = qsp(id), w = sdoc(k).w[i]; let a = w?.a; if (a && !sameA(q, a)) Object.assign(it, { me: 1, wd: w.d }); else a = others(q)[0];
  return a ? { ...it, fw: tidy(q, String(a)) } : it;
}
// フワリンが正しく答える問題。いつも「ちがう」にならないようにまぜる。前にといた問題から先にえらぶ
function tRight(ks, n, ids) {
  const r = [], used = new Set(ids.map(i => SG.qKey(SG.byId(i))));
  for (let t = 0; t < 3 && r.length < n; t++) for (const k of mix(ks)) { if (r.length >= n) break; const d = sdoc(k), seen = new Set(d.seen), q = mix(SG.bank(k)).filter(q => canFw(q) && !used.has(SG.qKey(q)) && !d.w?.[qsp(q.id)[1]]).sort((a, b) => seen.has(+qsp(b.id)[1]) - seen.has(+qsp(a.id)[1]))[0]; if (q) { used.add(SG.qKey(q)); r.push({ id: q.id, m: 'in', rv: 1, fw: String(q.a), fg: 1 }); } }
  return r;
}
const tOpen = (ids, key) => { const ks = [...new Set(ids.map(q => qsp(q)[0]))]; withSG(ks, () => { const l = ids.filter(i => SG.byId(i)), it = l.map(tItem), n = it.filter(x => x.fw).length; qOpen(key, 'フワリンに教える', mix([...it, ...(n ? tRight(ks, Math.max(1, Math.round(n * .4)), l) : [])]), { tc: 1 }); }); };
A.qdue = () => { const l = dueQ().slice(0, TMAX); if (l.length) qNew(() => tOpen(l, 'rv')); };
A.qwr = (e, id) => { const t = today(), all = [...wrongs(id), ...wrongs(id + '@adv')], due = all.filter(q => { const [k, i] = qsp(q); return sdoc(k).w[i].n <= t; }), l = mix(due.length ? due : all).slice(0, TMAX); if (l.length) qNew(() => tOpen(l, 'rv:' + id)); };
A.tnow = () => { const l = (qz?.it || []).filter(x => x.done && !x.ok).map(x => x.id).slice(0, TMAX), u = l.length && uOf(qsp(l[0])[0]); if (u) qNew(() => tOpen(l, 'rv:' + u.id)); };

// ---- 答案と丸つけ ----
const hintT = (it, q) => tcHint(it.id) || fline(q.hint || 'まずは、問題文をゆっくり読んでみよう。');   // 答案があるときは、フワリンのふきだしがヒントに変わる（入力らんの下だと、ボタンにかくれるため）
const batu = '<svg class="btu" viewBox="0 0 100 100" fill="none" stroke-linecap="round" aria-hidden="true"><path pathLength="1" d="M20 22Q48 46 80 80"/><path pathLength="1" d="M80 18Q54 46 22 84"/></svg>';
const tWait = it => !!it.fw && !it.j && !it.done;
function tPaper(it, q) {
  if (it.fw === undefined || (it.done && it.fw === null)) return ''; if (it.fw === null) return bubble('sad', 'この問題、ぜんぜんわからないんだ。といて見せて！', 'sm');
  const w = tWait(it), ng = !w && !it.fg;
  return `<div class="fwr${w ? '' : ' j'}">${w ? fuwa(TASK[qz.i % 4][0]) : ''}<div class="fwp${ng ? ' ng' : ''}"><small>なまえ<b>フワリン</b></small><p>${fm(withU(q, it.fw))}</p>${w ? '' : ng ? batu : hana()}</div></div>${w || it.done ? '' : it.hint ? bubble('question', hintT(it, q), 'sm') : bubble('surprise', 'あれ、ちがった？ じゃあ、正しい答えを教えて！', 'sm')}`;
}
const tFoot = () => `<p>${qz.i ? fwa(TASK[qz.i % 4][1]) : 'フワリンの答案に、○か×をつけてね。'}</p><button type="button" class="btn tj" data-a="tj:1">${ic('maru')}<span>あってる</span></button><button type="button" class="btn tj" data-a="tj:0">${ic('x')}<span>ちがうよ</span></button>`;
A.tj = (e, v) => {
  const it = qItem(), y = v === '1'; if (!it || !tWait(it)) return; it.j = 1;
  const o = it.m === 'ch' ? it.o.filter(c => c !== it.fw) : [];   // 「正しい・正しくない」のような2択は、×をつけたら答えが決まる
  if (it.fg) qMark(it, y ? it.fw : '', y); else if (!y && o.length === 1) qMark(it, o[0], true); else if (y) qMark(it, it.fw, false); else { qSave(); draw(); const p = $('.fwp'); if (p) scrollTo({ top: Math.max(0, scrollY + p.getBoundingClientRect().top - 90), behavior: 'auto' }); }
};
// 答え合わせの見出しと、ひとこと
const agoT = d => { const n = d ? diffD(d, today()) : -1; return n < 0 ? 'このまえ' : n === 0 ? 'さっき' : n === 1 ? 'きのう' : `${n}日前`; };
function tHead(it) {
  if (!it.fw) return null; const same = it.u === it.fw && !it.ok;
  if (it.fg) return it.ok ? [fwa('あってた！ ありがとう'), ''] : [fwa('じつは、あってたんだ'), 'フワリンの答えが、正しい答えでした。'];
  return it.ok ? [fwa('よくわかったよ！'), it.me ? `じつはこれ、<b>${agoT(it.wd)}のきみの答え</b>でした。もう、教えられるようになったね。` : ''] : same ? [fwa('×をもらっちゃった…'), it.me ? `${agoT(it.wd)}のきみも、同じ答えでした。ここがわかると、ぐっとのびるよ。` : 'フワリンの答えは、ちがっていました。'] : null;
}
const tTip = it => { if (!it.fw || it.fg || !it.ok) return ''; const s = uOf(qsp(it.id)[0]).sj, o = tcOf(it.id) || {}, c = it.tp ?? o.c; return `<section class="kotu"><h2>フワリンに、コツを教える</h2><p class="mut">どこに気をつければいい？ 次にまよったとき、きみの言葉がヒントになって返ってきます。</p><div class="cs" role="group" aria-label="まちがいのもと">${CAUSE[s].map(x => `<button type="button" data-a="tcc:${x}" aria-pressed="${x === c}">${x}</button>`).join('')}</div><input id="tcT" data-q="tc" maxlength="60" value="${esc(it.tt ?? o.t ?? '')}" placeholder="例：${TEX[s]}" autocomplete="off" enterkeyhint="done" aria-label="コツを、ひとことで"></section>`; };

// ---- 結果と、教えたことの一覧 ----
const tcRow = x => { const u = uOf(qsp(x.id)[0]); return `<li><button type="button" data-a="uopen:${u.id}"><b>${esc(x.t || x.c)}</b><small>${esc(subj(u.sj).name)}・${esc(u.short)}${x.t && x.c ? `・${esc(x.c)}` : ''}</small>${ic('right')}</button></li>`; };
function tEnd(z) {
  const m = z.it.filter(x => x.fw && !x.fg), ok = m.filter(x => x.ok).length, l = z.it.filter(x => x.tn && tcOf(x.id)).map(x => ({ id: x.id, ...tcOf(x.id) }));
  return { top: `${fuwa(ok * 2 >= m.length ? 'love' : 'fight', 'fl')}<h2>${fwa(ok === m.length ? 'ぜんぶ教わったよ！' : 'ありがとう、先生！')}</h2><p>${m.length ? `まちがい${m.length}このうち、<b>${ok}こ</b>を教えました。` : `<b>${z.ok}問</b>できました。`}${z.grad ? `<br>${z.grad}問が卒業です。` : ''}</p>`,
    tips: l.length ? `<section><h2>今日教えたコツ</h2><ul class="rl">${l.map(tcRow).join('')}</ul><p class="mut">「復習」の「フワリンに教えたこと」から、いつでも見られます。</p></section>` : '' };
}
const tcFold = () => { const l = tcAll(), h = tcHabit(l).slice(0, 3); return l.length ? fold('tc', 'フワリンに教えたこと', `${l.length}こ・テストの前に見なおそう`, `${h.length ? `<p class="hab"><span>多かったまちがい</span>${h.map(([c, n]) => `<b>${esc(c)}<small>${n}回</small></b>`).join('')}</p>` : ''}<ul class="rl">${l.slice(0, 60).map(tcRow).join('')}</ul>`) : ''; };
