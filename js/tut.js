// ===== チュートリアル：フワリンの質問と、画面の案内 =====
// 聞くのは、アプリの中で使うことだけ。使いみちは、このとおり。
//   name よびかた → セリフ／ grade 学年 → 問題とおすすめ／ aim いちばんの目標 → ホームのカウントダウン・AI／ 志望校・test 次のテスト → カウントダウンとセリフ
//   weak にがてな科目 → おすすめの順番・セリフ・AI／ goal と caps 時間とお休み → 目標、予定のふり分け、続いた日数
// 答えは P()（プロフィール）に入れる。とちゅうの答えは tu.d に持っておき、最後の「これではじめる」か「とばす」で書きこむ。
const AIM = {
  exam: { i: 'flag', t: g => `${g[0] === 'j' ? '高校' : '大学'}に合格したい`, s: '入試までの日数を、ホームに出すよ' },
  test: { i: 'edit', t: () => '学校のテストで点をとりたい', s: 'テストまでの日数を、ホームに出すよ' },
  weak: { i: 'bulb', t: () => 'にがてをなくしたい', s: 'にがてな科目から、おすすめを出すよ' },
  habit: { i: 'timer', t: () => '毎日の勉強を続けたい', s: 'むりのない目標から始めるよ' }
};
const aimT = p => AIM[p.aim]?.t(p.grade) || '';
const TNAME = ['中間テスト', '期末テスト', '学年末テスト', '実力テスト'];
const nextTest = () => { const t = P().test; return t && isDate(t.d) && t.d >= today() ? { d: diffD(today(), t.d), date: t.d, l: t.l || 'テスト' } : null; };
const isSr = g => ['j3', 'h3', 'ro'].includes(g);
const sjNames = l => l.map(sjN).join('と');

let tu = null;   // { k: いまの質問, re: やりなおしか, d: 答え, sc: えらんだ学校, pl: 最初の予定 }
function tuNew(re) {
  const p = P(), m = +today().slice(5, 7);
  tu = { k: re ? 'name' : 'hi', re, sc: null, pl: null, no: new Set(), d: { name: p.name || '', grade: re ? p.grade : '', aim: p.aim || '', weak: [...(p.weak || [])], tl: re && p.test?.d >= today() ? p.test.l : [5, 10].includes(m) ? TNAME[0] : m < 4 || m > 11 ? TNAME[2] : [4, 8, 9].includes(m) ? TNAME[3] : TNAME[1], td: re && p.test?.d >= today() ? p.test.d : '', wd: re ? p.goal : 0, we: re ? p.gw || p.goal : 0, off: re ? [0, 1, 2, 3, 4, 5, 6].filter(i => !p.caps[i]) : [] } };
  tu.t0 = tuTm(); fnd = { q: '', t: '', p: '' };
}
const tuTm = () => { const d = tu.d; return [d.wd, d.we, ...[...d.off].sort()].join(); };   // 時間の答えを変えたかどうか
// 質問の順番。学校かテストは、目標にあわせてどちらかだけ
const tuQs = () => ['name', 'grade', 'aim', tu.d.aim === 'exam' && !targets()[0] ? 'sch' : tu.d.aim === 'test' ? 'test' : '', 'weak', 'time'].filter(Boolean);
const tuGo = (k, m = '+') => { Mo.sh = m; tu.k = k; if (k === 'plan') tuPlan(); openSheet('hello'); };
const tuOff = d => tu.d.off.includes(d), tuDay = d => tuOff(d) ? 0 : d % 6 ? tu.d.wd : tu.d.we;
const chips = (a, l, on) => `<div class="tuc">${l.map(([v, t, c]) => `<button type="button" data-a="${a}:${v}" aria-pressed="${on(v)}"${c ? ` style="--c:${esc(c)}"` : ''}>${t}</button>`).join('')}</div>`;

const TU = {
  hi: () => ({ html: `<div class="hh">${scene(1500, 10)}${fuwa('sparkle', 'fl', {})}</div><p class="lead">${FW0}はじめまして、フワリンだよ。きみが<b>1分勉強するたびに、ぼくは空を10mのぼれる</b>んだ。</p><p class="lead">のぼる前に、きみのことを少しだけ教えて。<b>1分で終わる</b>よ。</p><p class="mut">答えは、おすすめや予定をきみ向けにするために使います。${WEB ? 'この端末の中にだけ保存します' : 'この端末と、きみのClaudeアカウントにだけ保存します'}。本名は書かなくてだいじょうぶ。</p>`, ft: `${btn('tunext', 'はじめる', 'right', 'pri big')}<div class="tu2">${btn('tuskip', '質問をとばす', '', 'gh')}${btn('demo', 'サンプルで試す', '', 'gh')}</div>` }),
  name: () => ({ f: 'smile', t: 'まずは、きみのこと。なんてよべばいい？', html: `<form data-f="tuname">${field('よびかた', `<input id="tuN" name="n" maxlength="16" value="${esc(tu.d.name)}" placeholder="例：そら" autocomplete="off" enterkeyhint="next">`, 'ニックネームでOK。書かなくてもだいじょうぶ')}</form>`, init() { $('#tuN').oninput = tuKeep; } }),
  grade: () => ({ f: tu.d.name ? 'love' : 'grin', t: `${tu.d.name ? `${tu.d.name}、よろしくね！` : 'よろしくね！'} いま、何年生？`, html: `<div class="tug">${Object.entries(GR).map(([k, n]) => `<button type="button" data-a="tug:${k}" aria-pressed="${tu.d.grade === k}">${n}</button>`).join('')}</div>`, ft: tu.d.grade ? undefined : '' }),
  aim: () => { const g = tu.d.grade, l = isSr(g) ? ['exam', 'test', 'weak', 'habit'] : ['test', 'weak', 'habit', 'exam']; return { f: isSr(g) ? 'fight' : 'sparkle', t: `${g === 'ro' ? 'もう一度いどむんだね。' : isSr(g) ? `${GR[g]}、受験の年だね。` : `${GR[g]}だね。`}いちばんの目標は、どれ？`, html: `<div class="tul">${l.map(k => `<button type="button" data-a="tua:${k}" aria-pressed="${tu.d.aim === k}">${ic(AIM[k].i)}<span><b>${AIM[k].t(g)}</b><small>${AIM[k].s}</small></span></button>`).join('')}</div>`, ft: tu.d.aim ? undefined : '' }; },
  sch: () => {
    const s = tu.sc, e = s && preset(s)[0]; if (s) return { f: 'love', t: `${s.n.replace('高等学校', '高校')}！ いっしょにめざそう。`, html: `<div class="tuk"><b>${esc(s.n)}</b><small>${s.own ? '' : `${OWN[s.o]}${KIND[s.t]}・${PREF[s.p]}${esc(s.c)}<br>`}${e ? `${esc(e.l)}は${mdw(e.d)}。あと<b class="rd">${diffD(today(), e.d)}日</b>` : '入試日は、あとで「志望校」に入れられます'}</small></div>${btn('tusc:', 'えらびなおす', 'undo')}` };
    return { f: 'question', t: 'めざしている学校はある？ まだなら、あとで決めてもだいじょうぶ。', html: `<div class="bar"><label class="sr">${ic('search')}<input id="tuS" type="search" placeholder="例：${tu.d.grade[0] === 'j' ? '奈良高校、日比谷' : '東大、早稲田、奈良女子'}" value="${esc(fnd.q)}" autocomplete="off" aria-label="学校の名前"></label></div><ul class="rl tus" id="tuL"></ul>`, next: 'まだ決めていない', init() { const f = $('#tuS'); f.oninput = () => { fnd.q = f.value; tuHits(); }; f.onkeydown = e => { if (e.key === 'Enter') f.blur(); }; tuHits(); loadSchools().then(tuHits, () => { const r = $('#tuL'); if (r) r.innerHTML = '<li class="mut">学校の一覧を読みこめませんでした。あとで「志望校」から入れてね。</li>'; }); } };
  },
  test: () => ({ f: 'question', t: '次のテストは、いつ？ その日まで、いっしょに数えるよ。', html: `${chips('tutl', TNAME.map(n => [n, n]), v => v === tu.d.tl)}${field('テストの1日目', `<input id="tuD" type="date" min="${today()}" value="${tu.d.td}">`)}<p class="mut" id="tuT">${tuTd()}</p>`, next: tu.d.td ? 'つぎへ' : 'まだわからない', init() { $('#tuD').oninput = e => { tu.d.td = isDate(e.target.value) && e.target.value >= today() ? e.target.value : ''; $('#tuT').textContent = tuTd(); $('#sheet [data-a=tunext] span').textContent = tu.d.td ? 'つぎへ' : 'まだわからない'; }; } }),
  weak: () => {
    const s = tu.d.aim === 'exam' && (tu.sc ? preset(tu.sc)[0] : nextEx(targets()[0])), n = s ? diffD(today(), s.d) : tu.d.aim === 'test' && tu.d.td ? diffD(today(), tu.d.td) : null;
    return { f: 'wink', t: `${n !== null ? n ? `${s ? '入試' : tu.d.tl}まで、あと${n}日だね。` : `${s ? '入試' : tu.d.tl}は今日！ いってらっしゃい。` : ''}にがてな科目はある？ いくつえらんでもいいよ。`, html: chips('tuw', SJ5.map(([k, n]) => [k, n, subj(k).c]), v => tu.d.weak.includes(v)), next: tu.d.weak.length ? 'つぎへ' : 'とくにない' };
  },
  time: () => {
    const d = tu.d; if (!d.wd) [d.wd, d.we] = d.aim === 'habit' ? [30, 30] : isSr(d.grade) && d.aim === 'exam' ? [120, 240] : [60, 120]; const l = (a, v) => [...new Set([...a, v])].sort((x, y) => x - y).map(m => [m, hm(m).replace('30分', m > 30 ? '半' : '30分')]);
    return { f: 'smile', t: `${d.weak.length ? `${sjNames(d.weak)}だね。まかせて！ ` : ''}さいごの質問。1日に、どのくらいできそう？`, html: `<h3>月〜金</h3>${chips('tut:wd', l([30, 60, 90, 120, 180, 240], d.wd), v => v === d.wd)}<h3>土・日</h3>${chips('tut:we', l([30, 60, 120, 180, 240, 360, 480], d.we), v => v === d.we)}<h3>勉強をお休みする曜日<small>部活や習いごとの日など。なくてもOK</small></h3><div class="tuc tuo">${[1, 2, 3, 4, 5, 6, 0].map(i => `<button type="button" data-a="tuo:${i}" aria-pressed="${tuOff(i)}" aria-label="${WD[i]}曜日をお休みにする">${WD[i]}</button>`).join('')}</div>`, note: `<p class="tum" id="tuM">${tuSum()}</p>`, next: '作戦を見る' };
  },
  plan: () => {
    const d = tu.d, ex = tu.sc ? preset(tu.sc)[0] && { ...preset(tu.sc)[0], n: tu.sc.n } : d.aim === 'exam' && nextEx(targets()[0]), when = d.aim === 'test' && d.td ? [d.tl, d.td] : ex ? ['入試', ex.d] : null, w = [0, 1, 2, 3, 4, 5, 6].reduce((a, i) => a + tuDay(i), 0);
    return { f: 'sparkle', t: `${d.name ? `${d.name}の` : ''}作戦、できたよ！`, html: `<dl class="tup"><div><dt>目標</dt><dd>${esc(tu.sc ? tu.sc.n.replace('高等学校', '高校') + 'に合格' : AIM[d.aim].t(d.grade))}${when ? `<small>${esc(when[0])}まで、あと${diffD(today(), when[1])}日</small>` : ''}</dd></div><div><dt>1週間</dt><dd>${hm(w)}<small>${d.off.length ? `お休みは${[1, 2, 3, 4, 5, 6, 0].filter(tuOff).map(i => WD[i]).join('・')}曜日` : '毎日すこしずつ'}</small></dd></div></dl>${tu.pl.length ? `<h3>${d.weak.length ? `${sjNames(d.weak.slice(0, 3))}から始める、` : ''}最初の予定<small>いらないものは、おすと外せます</small></h3><ul class="tut3">${tu.pl.map((x, i) => `<li><button type="button" data-a="tupl:${i}" aria-pressed="${!tu.no.has(i)}" style="--c:${esc(subj(x.sj).c)}">${ic('check')}<span><b>${esc(x.nm)}</b><small>${chip(x.sj)}${x.date === today() ? '今日' : x.date === addD(today(), 1) ? '明日' : mdw(x.date)}・${hm(x.est)}</small></span></button></li>`).join('')}</ul>` : ''}<p class="mut">どれも、あとから「設定」で変えられます。</p>`, next: 'これではじめる' };
  }
};
const tuTd = () => tu.d.td ? `${mdw(tu.d.td)}まで、あと${diffD(today(), tu.d.td)}日` : '日にちがまだなら、このまま進んでOK';
const tuSum = () => { const w = [0, 1, 2, 3, 4, 5, 6].reduce((a, i) => a + tuDay(i), 0), k = lastMark(w * 10); return `1週間で<b>${hm(w)}</b>、<b>${altTxt(w * 10)}</b>のぼれるよ。${k.m ? `${k.n}より高い！` : ''}`; };
function tuHits() {
  const r = $('#tuL'); if (!r) return; const q = fnd.q.trim(); if (!q) { r.innerHTML = ''; return; } if (!SCH) { r.innerHTML = `<li class="ldl">${spin('学校の一覧を読みこんでいます')}</li>`; return; }
  fnd.t = tu.d.grade[0] === 'j' ? 'h' : 'u'; fnd.p = ''; const h = hits() || [];
  r.innerHTML = h.slice(0, 20).map(x => `<li><button type="button" data-a="tusc:${SCH.indexOf(x)}"><b>${esc(x.n)}</b><small>${OWN[x.o]}${KIND[x.t]}・${PREF[x.p]}${esc(x.c)}</small></button></li>`).join('') + (h.length > 20 ? `<li class="mut">ほかに${h.length - 20}校あります。ことばをたしてね。</li>` : h.length ? '' : `<li><button type="button" data-a="tusc:own"><b>「${esc(q)}」で入れる</b><small>一覧に見つからないとき</small></button></li>`);
}
// 最初の予定：おすすめの単元を、お休みではない日に1つずつ
function tuPlan() {
  const d = tu.d, l = suggest({ ...P(), grade: d.grade, weak: d.weak }), ds = []; for (let i = new Date().getHours() < 21 ? 0 : 1; ds.length < l.length && i < 30; i++) { const x = addD(today(), i); if (tuDay(toD(x).getDay())) ds.push(x); }
  tu.pl = l.slice(0, ds.length).map(([u], i) => ({ nm: `${u.les ? '解説とスタディーズ' : 'スタディーズ'}「${u.short || u.name}」`, sj: u.sj, est: Math.min(u.les ? 20 : 15, tuDay(toD(ds[i]).getDay())), date: ds[i], un: u.id })).filter(x => !tasks().some(t => t.un === x.un && !t.done)); tu.no = new Set(tu.re && tasks().some(t => !t.done) ? tu.pl.keys() : []);
}

const tuFocus = d => { const e = $('.say p', d) || $('h2', d); e.tabIndex = -1; e.focus({ preventScroll: true }); };   // 読み上げは質問から。キーボードは勝手に出さない
SH.hello = () => {
  if (!tu) tuNew(false); const k = tu.k, s = TU[k](), qs = tuQs(), n = k === 'plan' ? qs.length : qs.indexOf(k), nx = s.next || 'つぎへ';
  if (k === 'hi') return { title: 'StudyFuwariへようこそ<small class="beta">Ver Beta</small>', cls: 'hello', init(d) { tuFocus(d); Snd.say('sparkle', .3); }, html: `${s.html}<div class="tuf">${s.ft}</div>` };
  return { title: k === 'plan' ? 'きみの作戦' : 'フワリンの質問', cls: 'hello tall q', init(d) { tuFocus(d); s.init?.(d); if (k === 'plan') Snd.say(s.f, .2); }, html: `<div class="tut"><div class="tub">${n || !tu.re ? ibtn('tuback', 'ひとつ前へ', 'left') : ''}<i role="progressbar" aria-label="質問の進みぐあい" aria-valuemin="0" aria-valuemax="${qs.length}" aria-valuenow="${n}"><s style="width:${n / qs.length * 100}%"></s></i>${btn('tuskip', tu.re ? 'やめる' : 'とばす', '', 'gh')}</div>
    <div class="tuq">${bubble(s.f, s.t)}${s.html}</div>${s.ft === '' ? '' : `<div class="tuf">${s.note || ''}${btn('tunext', nx, k === 'plan' ? 'play' : 'right', 'pri big')}</div>`}</div>` };
};
const tuKeep = () => { const n = $('#tuN'); if (n) tu.d.name = n.value.trim(); };
A.tunext = () => { if (!tu) return; tuKeep(); if (tu.k === 'hi') return tuGo('name'); if (tu.k === 'plan') return tuDone(); const q = tuQs(), i = q.indexOf(tu.k); tuGo(q[i + 1] || 'plan'); };
A.tuback = () => { if (!tu) return; tuKeep(); const q = tuQs(), i = tu.k === 'plan' ? q.length : q.indexOf(tu.k); tuGo(q[i - 1] || 'hi', '-'); };
F.tuname = () => A.tunext();
A.tug = (e, v) => { tu.d.grade = v; A.tunext(); };
A.tua = (e, v) => { if (tu.d.aim !== v && !tu.re) tu.d.wd = 0; tu.d.aim = v; if (v !== 'exam') tu.sc = null; A.tunext(); };
A.tusc = (e, v) => { tu.sc = v === '' ? null : v === 'own' ? { n: fnd.q.trim(), t: tu.d.grade[0] === 'j' ? 'h' : 'u', o: 0, p: 0, own: 1 } : SCH[+v]; tuGo('sch'); };
const press = (e, on) => $$('button', e.parentElement).forEach(b => b.setAttribute('aria-pressed', on ? on(b) : b === e));
A.tutl = (e, v) => { tu.d.tl = v; press(e); };
A.tuw = (e, v) => { const w = tu.d.weak, i = w.indexOf(v); i < 0 ? w.push(v) : w.splice(i, 1); tu.d.weak = SJ5.map(x => x[0]).filter(k => w.includes(k)); e.setAttribute('aria-pressed', i < 0); $('#sheet [data-a=tunext] span').textContent = tu.d.weak.length ? 'つぎへ' : 'とくにない'; };
A.tut = (e, v) => { const [k, m] = v.split(':'); tu.d[k] = +m; press(e); $('#tuM').innerHTML = tuSum(); };
A.tuo = (e, v) => { const l = tu.d.off, i = l.indexOf(+v); if (i < 0 && l.length > 5) { toast('1日は、勉強する日をのこしてね'); return; } i < 0 ? l.push(+v) : l.splice(i, 1); e.setAttribute('aria-pressed', i < 0); $('#tuM').innerHTML = tuSum(); };
A.tupl = (e, i) => { i = +i; tu.no.has(i) ? tu.no.delete(i) : tu.no.add(i); e.setAttribute('aria-pressed', !tu.no.has(i)); };
// 答えを書きこむ。時間を聞いていないときは、いままでと同じ決めかた（目標60分、上限は少し多め）
function tuSave() {
  const d = tu.d, p = { ...P(), name: d.name, done: true, nw: NEWS }, first = !tu.re; if (first) { p.lastRe = today(); if (!Store.synced.me) p.fresh = 1; } if (d.grade) p.grade = d.grade;
  if (first && p.grade[0] !== 'j' && !M.me.get('profile')) p.subjects = [...p.subjects.slice(0, 4), { id: 'so', name: '地歴公民', c: '#8a5bd0' }, { id: 'jo', name: '情報', c: '#0f8a94' }, p.subjects.at(-1)];
  if (tu.k === 'plan') { Object.assign(p, { aim: d.aim, weak: d.weak }); if (tu.t0 !== tuTm()) Object.assign(p, { goal: d.wd, gw: d.we, caps: [0, 1, 2, 3, 4, 5, 6].map(tuDay) }); if (d.aim === 'test' && d.td) p.test = { l: d.tl, d: d.td }; }
  else if (first) { if (d.aim) p.aim = d.aim; if (d.weak.length) p.weak = d.weak; p.goal = 60; p.caps = p.caps.map((_, i) => i % 6 ? 60 : 90); }
  Store.put('me', p); if (tu.k === 'plan' && tu.sc) { const s = tu.sc, f = s.dv?.length === 1 ? s.dv[0] : null, l = targets(); setTargets([{ n: s.n, t: s.t, o: s.o, p: s.p, dept: f ? f[0] : '', dv: f ? Math.round((f[1] + f[2]) / 2) : null, exams: preset(s), memo: '', ...(s.dv ? { dvs: s.dv } : {}) }, l[1] || null, l[2] || null]); }
}
function tuEnd(say) { tu = null; fnd = { q: '', t: '', p: '' }; hsay = say; closeSheet(); go('home'); }
function tuDone() {
  tuSave(); tu.pl.forEach((x, i) => { if (!tu.no.has(i)) Store.put('tasks', { id: uid(), title: x.nm, sj: x.sj, est: x.est, pr: 2, date: x.date, un: x.un }); }); const re = tu.re, n = P().name;
  tuEnd({ f: 'sparkle', t: re ? `教えてくれてありがとう${n ? `、${n}` : ''}！ おすすめを、きみ向けに変えたよ。` : `よろしくね${n ? `、${n}` : ''}！ まずは25分、いっしょにのぼってみよう。` }); if (!re) A.tour(null, 1);
}
A.tuskip = () => { if (!tu) return; tuKeep(); if (tu.re) { tu = null; closeSheet(); return; } tuSave(); const n = P().name; tuEnd({ f: 'sparkle', t: `よろしくね${n ? `、${n}` : ''}！ まずは25分、いっしょにのぼってみよう。` }); };
A.tustart = () => { if (!Store.demo && P().nw !== NEWS) setP({ nw: NEWS }); tuNew(true); openSheet('hello'); };

// ---- 次のテスト（ホームのカウントダウンに出す） ----
SH.test = () => { const t = P().test?.d >= today() ? P().test : { l: '', d: '' }; return { title: '次のテスト', html: `<form data-f="test" class="form">${field('テストの名前', `<input id="teL" name="l" maxlength="20" value="${esc(t.l)}" placeholder="例：期末テスト" autocomplete="off">`)}<div class="qd">${TNAME.map(n => `<button type="button" data-a="tel:${n}">${n}</button>`).join('')}</div>${field('1日目の日にち', `<input id="teD" name="d" type="date" required min="${today()}" value="${t.d}">`)}<div class="act">${t.d ? btn('tedel', '消す', 'trash', 'dng') : ''}<button class="btn pri">保存</button></div></form>` }; };
A.tel = (e, v) => { $('#teL').value = v; };
F.test = (f, o) => { if (!isDate(o.d) || o.d < today()) { toast('今日より先の日にちを入れてね'); return; } setP({ test: { l: o.l.trim() || 'テスト', d: o.d } }); closeSheet(); toast(`${o.l.trim() || 'テスト'}まで、あと${diffD(today(), o.d)}日`); };
A.tedel = () => { const old = P().test; setP({ test: null }); closeSheet(); toast('テストの予定を消しました', () => setP({ test: old })); };

// ---- 画面の案内：本物の画面の上で、1か所ずつ明るくする ----
let tr = null;
const TOUR = first => {
  const p = P(), n = first && tasks().some(x => !x.done && x.un), tb = t => `.tabs [data-a="tab:${t}"]`, ex = nextExam();
  return [
    ['home', '.hero .alt', 'smile', '<b>ぼくの高さ</b>1分の勉強で、10mのぼるよ。いまの高さは、ここに出るんだ。'],
    ['plan', tb('plan'), 'wink', `<b>計画</b>いつ、なにをやるかを決めるところ。${n ? 'さっきの予定も、もう入ってるよ。' : ''}終わらなかった分は、ぼくが次の日にずらしておくね。`],
    ['learn', tb('learn'), 'grin', `<b>勉強</b>${p.grade[0] === 'j' ? '中学' : '高校'}の問題と、カードやノートがあるよ。きみがまちがえた問題は、あとでぼくもまちがえるから、教えてね。`],
    ['timer', tb('timer'), 'fight', `<b>タイマー</b>集中${p.pomo[0]}分と休けい${p.pomo[1]}分のくり返し。はかった時間が、ぼくの高さになるよ。`],
    ['school', tb('school'), 'sparkle', `<b>志望校</b>学校さがしと、模試と過去問はここ。${ex ? `入試まで、あと${ex.d}日だよ。` : '決まっていなくても、のぞいてみてね。'}`],
    ['home', '.go .btn.pri', 'love', '<b>じゅんび完了！</b>勉強するときは、ここをおしてね。いっしょにのぼろう！']
  ];
};
A.tour = (e, first) => { closeSheet(); if (tr) return; const el = document.createElement('div'); el.id = 'tour'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', '画面の案内'); document.body.append(el); tr = { i: 0, l: TOUR(first), el, ob: new MutationObserver(trPut) }; trBg(true); tr.ob.observe($('#view'), { childList: true }); addEventListener('resize', trPut); addEventListener('scroll', trPut, { passive: true }); trShow(); };
const trBg = v => ['#view', '.tabs', '#pill'].forEach(s => { $(s).inert = v; });
function trShow() {
  const [v, , f, t] = tr.l[tr.i], n = tr.l.length, last = tr.i === n - 1; if (view !== v) go(v); else scrollTo(0, 0);
  tr.el.innerHTML = `<div class="hole"></div><div class="trb"><div class="say">${fuwa(f)}<p role="status">${t.replace('</b>', '</b>' + FW0)}</p></div><div class="trf"><span class="trd" role="img" aria-label="${tr.i + 1}／${n}">${tr.l.map((_, i) => `<i${i === tr.i ? ' class="on"' : ''}></i>`).join('')}</span>${last ? btn('trend', 'あとで', '', 'gh') + btn('trgo', 'タイマーへ', 'play', 'pri') : btn('trend', 'とばす', '', 'gh') + btn('trnext', 'つぎへ', 'right', 'pri')}</div></div>`;
  trPut(); $('.trf .pri', tr.el).focus({ preventScroll: true }); if (last) Snd.say(f, .2);
}
function trPut() {
  if (!tr) return; const g = $(tr.l[tr.i][1]), b = $('.trb', tr.el), h = $('.hole', tr.el); if (!g || !b) return;
  let r = g.getBoundingClientRect(); const H = innerHeight; if (g.closest('#view') && (r.top < 70 || r.bottom > H - 90)) { scrollTo(0, Math.max(0, scrollY + r.top - H * .45)); r = g.getBoundingClientRect(); }
  const m = 6, W = document.documentElement.clientWidth, L = $('.tabs').offsetHeight > $('.tabs').offsetWidth ? $('.tabs').offsetWidth : 0, a = document.body.getBoundingClientRect(), bw = Math.min(460, a.width - 24), v = L && g.closest('.tabs');   // iPadの横向きは、メニューが左にある
  const x0 = Math.max(5, r.left - m), x1 = Math.min(W - 5, r.right + m), y1 = Math.min(H - 5, r.bottom + m); Object.assign(h.style, { left: x0 + 'px', top: r.top - m + 'px', width: x1 - x0 + 'px', height: y1 - r.top + m + 'px' }); b.style.width = bw + 'px'; const bh = b.offsetHeight, up = r.top > H / 2;
  b.style.left = (v ? r.right + 22 : Math.max(a.left + L + 12, Math.min(Math.min(W, a.right) - bw - 12, r.left + r.width / 2 - bw / 2))) + 'px'; b.style.top = (v ? Math.max(12, Math.min(H - bh - 12, r.top - 8)) : up ? Math.max(12, r.top - bh - 20) : Math.min(H - bh - 12, r.bottom + 20)) + 'px';
}
A.trnext = () => { if (tr) { tr.i++; trShow(); } };
A.trend = () => { if (!tr) return; tr.ob.disconnect(); removeEventListener('resize', trPut); removeEventListener('scroll', trPut); tr.el.remove(); tr = null; trBg(false); if (view !== 'home') go('home'); else scrollTo(0, 0); };
A.trgo = () => { A.trend(); go('timer'); };
document.addEventListener('keydown', e => { if (!tr) return; if (e.key === 'Escape') { e.preventDefault(); A.trend(); } else if (e.key === 'ArrowRight' && tr.i < tr.l.length - 1) A.trnext(); });
