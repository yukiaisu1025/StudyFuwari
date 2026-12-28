// ===== ホーム・記録・部屋・設定・起動 =====
let hsay = null;
const far = m => m >= 600 ? `約${Math.round(m / 60).toLocaleString()}時間` : hm(Math.max(1, m));
V.home = {
  html() {
    if (!hsay) hsay = talk(); const t = today(), al = altitude(), nx = nextMark(al), ls = lastMark(al), cd = countdown(), p = P(), gl = goalOf(t), mn = dayMin(t), by = Object.entries(minsBySubj(t, t)).sort((a, b) => b[1] - a[1]), td = tasks().filter(x => x.date === t).sort((a, b) => !!a.done - !!b.done || byTime(a, b)), bks = homeBooks(), nb = bookDay(t).length, due = dueAll(), re = autoReflow.info, room = Math.max(3, 6 - nb), any = totalMin() > 0;
    const pc = nx ? (al - ls.m) / (nx.m - ls.m) * 100 : 100;
    return `<section class="hero">${scene(al)}<div class="hin"><div class="htop"><button type="button" class="cd${cd.no ? ' no' : ''}" data-a="${cd.a}">${cd.no ? `<small>${cd.no}を入れると</small><b class="s">カウントダウン</b><small>がここに出ます</small>` : `<small>${esc(cd.t)}</small><b>${cd.d === 0 ? '今日' : `<span>あと</span>${cd.d}<span>日</span>`}</b><small>${esc(cd.s)}</small>`}</button><div class="hbtn">${ibtn('go:room', 'フワリンの部屋', 'hanger')}${ibtn('go:config', '設定', 'gear')}</div></div>
      <button type="button" class="hs" data-a="hsay"><span class="sb">${esc(fwa(hsay.t))}</span>${fuwa(hsay.f, 'fl')}</button>
      <button type="button" class="alt" data-a="go:room"><span><small>高度</small><b>${altTxt(al)}</b></span><i><s style="width:${pc}%"></s></i><small>${nx ? `${nx.n}まで、あと${far((nx.m - al) / 10)}` : '宇宙ステーションまで来たよ！'}</small></button></div>
      <svg class="edge" viewBox="0 0 800 46" preserveAspectRatio="none" aria-hidden="true"><path d="M0 46V30a60 40 0 0 1 100-8 70 46 0 0 1 120-4 62 40 0 0 1 110 2 76 48 0 0 1 130-4 60 40 0 0 1 104 4 72 46 0 0 1 124-2 60 40 0 0 1 112 14v14z"/></svg></section>
    <div class="body">${Store.demo ? `<div class="note"><p>サンプルのデータで動いています。ここでの変更は保存されません。</p>${btn('demoEnd', '自分のデータにもどる', 'undo')}</div>` : ''}
    ${re ? `<div class="note"><p>終わらなかった<b>${re.mv.length}こ</b>を、これからの日にふり分けておいたよ。</p><div class="act l">${btn('sheet:reinfo', '見る', 'cal')}${btn('reundo', '元に戻す', 'undo')}</div></div>` : ''}
    ${!Store.demo && p.done && (p.nw || '') < '1.6' ? `<div class="note"><p><b>きみのことを教えて。</b>フワリンの質問に答えると、おすすめと予定が、きみ向けになります。1分で終わるよ。</p><div class="act l">${btn('newsX', 'あとで', '')}${btn('tustart', '答える', 'chat')}</div></div>` : ''}
    ${first3()}
    <div class="go"><div class="gl"><small>きょう</small><b>${hm(mn)}</b>${goalHit(t) ? hana() : `<small>／ ${isOff(t) ? '今日はお休みの日' : `目標 ${hm(gl)}`}</small>`}</div><div class="gb" role="img" aria-label="目標${hm(gl)}のうち${hm(mn)}">${by.map(([k, m]) => `<s style="width:${m / Math.max(gl, mn) * 100}%;background:${esc(subj(k).c)}"></s>`).join('')}</div>${by.length ? `<p class="gk">${by.map(([k, m]) => `<span>${chip(k)} ${hm(m)}</span>`).join('')}</p>` : ''}
    <div class="act l">${btn('go:timer', T && !fresh() ? 'タイマーにもどる' : 'タイマーをはじめる', 'play', 'pri big')}${goalHit(t) ? btn('go:share', 'カードにする', 'share', 'big') : ''}</div></div>
    ${due.all ? dueRow(due) : ''}
    <div class="two"><div><div class="h2r"><h2>今日のやること</h2>${btn('sheet:task||' + t, 'いれる', 'plus')}</div>${td.length || bks ? `<ul class="tasks">${bks}${td.slice(0, room).map(x => taskRow(x)).join('')}</ul>${td.length > room ? btn('go:plan', `ほかの${td.length - room}こも見る`, 'cal') : ''}` : `<p class="mut">まだ何も入っていません。${tasks().some(x => !x.done && x.date > t) ? '明日からの予定は「計画」にあります。' : 'まずは1つだけ、入れてみよう。'}</p>`}</div>
    <div>${any ? `<div class="h2r"><h2>この7日間</h2>${btn('go:stats', '記録', 'chart')}</div>${bars(Array.from({ length: 7 }, (_, i) => addD(t, i - 6)).map(d => ({ k: d, l: d === t ? '今日' : WD[toD(d).getDay()], by: minsBySubj(d, d), hit: goalHit(d) })))}` : ''}
    <div class="more2">${any ? rowBtn('go:ai', 'ai', 'フワリンの作戦会議', '記録からのアドバイス。AIにも相談できる') : ''}${rowBtn('go:guide', 'bulb', '使いかた', 'どこで、なにができるか')}</div></div></div></div>`;
  },
  init() { const al = altitude(); if (Mo.alt !== null && al > Mo.alt) Mo.num($('.alt b'), Mo.alt, al, altTxt); Mo.alt = al; }
};
const dueRow = a => `<button type="button" class="rvrow" data-a="go:review">${ic('review')}<span><b>今日の復習が${a.all}こ</b><small>${a.t}</small></span>${ic('right')}</button>`;
// はじめての人に、まずやること3つ。ぜんぶできるか、とじるか、4日使うと消える
const first3 = () => {
  const p = P(); if (!p.done || Store.demo || p.f3 || M.days.size > 3) return '';
  const l = [['sheet:task||' + today(), 'やることを1つ入れる', '宿題でも、ワークの1ページでも', tasks().length || books().length], ['go:timer', 'タイマーではかる', '1分で、フワリンが空を10mのぼる', totalMin() > 0], p.aim === 'test' ? ['sheet:test', '次のテストの日を入れる', 'ホームに、あと何日かが出る', !!p.test] : p.aim === 'weak' || p.aim === 'habit' ? ['go:learn', '問題を1回といてみる', '10問で、5分くらい', slog().length > 0] : ['sheet:find|0', '志望校をえらぶ', 'まだなら、あとでもだいじょうぶ', targets().some(Boolean)]], n = l.filter(x => x[3]).length;
  return n === 3 ? '' : `<section class="f3"><div class="h2r"><h2>はじめの3つ</h2>${btn('f3x', 'とじる', '', 'gh')}</div><ol>${l.map(([a, t, d, ok], i) => `<li class="${ok ? 'ok' : ''}"><button type="button" data-a="${a}"${ok ? ' disabled' : ''}>${ok ? hana('mini') : `<i>${i + 1}</i>`}<span><b>${t}</b><small>${ok ? 'できた！' : d}</small></span>${ok ? '' : ic('right')}</button></li>`).join('')}</ol></section>`;
};
A.f3x = () => setP({ f3: 1 });
// ホームの左上：入試か、次のテストまでの日数。目標が「テスト」の人は、テストを先に
const countdown = () => { const p = P(), e = nextExam(), s = nextTest(); if (s && (p.aim === 'test' || !e)) return { a: 'sheet:test', t: s.l, d: s.d, s: `${mdw(s.date)}から` }; if (e) return { a: 'go:school', t: e.n.replace(/^.{2,3}[都道府県]立/, '').replace('高等学校', '高校'), d: e.d, s: `${e.l}・${md(e.date)}` }; return p.aim === 'test' ? { a: 'sheet:test', no: 'テストの日' } : { a: 'go:school', no: '志望校' }; };
const homeBooks = () => { const f = plan.f; plan.f = ''; const r = bookRows(today()); plan.f = f; return r; };
// 新しくなったことの案内（1つの版につき1回だけホームに出す）
const NEWS = '2.0.6';
SH.news = () => { if (!Store.demo && P().nw !== NEWS) setP({ nw: NEWS }); return { title: '新しくなったこと', html: `<ul class="nws">${[['chat', 'フワリンの話しかた', 'フワリンのことばが、「ふわぁ、、」で始まるようになりました。', 'go:home', 'ホームで、フワリンと話す'], ['cloud', 'ロゴとタイトルの曲', 'ひらくと、はじめに「Fuwarin Group」のロゴが出ます。タップするか、3秒たつと、タイトル画面へ。タイトル画面には、専用の曲がつきました。', 'totitle', 'タイトルを見る'], ['sound', 'フワリンの声', 'フワリンが、しゃべるようになりました。ふつうの声・なやんでいる声・うれしい声の3つです。ホームや部屋でさわったとき、ヒントを見たとき、問題が終わったときなどに聞けます。集中しているあいだは、しずかにしています。', 'go:home', 'ホームで、フワリンをさわる'], ['check', '決定の音', '「はじめる」「答える」「保存」「購入」など、決めるボタンをおしたときの音が、ふつうのタップ音とべつになりました。', '', ''], ['gear', '音の設定', 'BGM・タップ音・フワリンの声は、設定の「音」で1つずつ止められます。タイトル画面の右上のボタンなら、まとめて止められます。', 'go:config', '音の設定へ']].map(([i, t, d, a, w]) => `<li>${ic(i)}<div><b>${t}</b><p>${d}</p>${a ? `<button type="button" class="lk" data-a="${a}">${w}</button>` : ''}</div></li>`).join('')}</ul>` }; };
A.newsX = () => setP({ nw: NEWS });
A.hsay = () => { hsay = talk(); draw(); Snd.say(hsay.f); };
SH.reinfo = () => ({ title: 'ふり分けた予定', html: `<p>大切なものから順に、1日の上限をこえない日へ入れました。</p>${moveList(autoReflow.info.mv.filter(m => M.tasks.has(m.id)))}<p class="mut">自動のふり分けは、設定で止められます。</p>` });
A.reundo = () => { autoReflow.info.undo(); autoReflow.info = null; draw(); toast('元の日に戻しました'); };

// ---- 使いかた：どこで、なにができるか ----
const GUIDE = [
  ['home', 'ホーム', '今日やることが、ここにそろう', [['go:room', 'フワリンの部屋', '着せかえと部屋づくり。のぼってきた空も見られる'], ['go:ai', 'フワリンの作戦会議', '記録からのアドバイス。AIにも相談できる'], ['go:config', '設定', '目標・科目・音・バックアップ']]],
  ['cal', '計画', 'いつ、なにをやるか', [['go:plan', '予定', '終わらなかった分は、自動で次の日へ'], ['go:books', '問題集', 'ワークを入れると、1日に進むページ数を計算']]],
  ['book', '勉強', 'といて、おぼえて、復習する', [['go:learn', '問題', '中学と高校の5教科。ヒントと解説つき'], ['go:cards', 'カード', '単語や年号を、めくっておぼえる'], ['go:notes', 'ノート', '文字・手書き・写真。答えをかくして、とき直せる'], ['go:review', '復習', 'まちがえた問題は、フワリンに教えて復習']]],
  ['timer', 'タイマー', '勉強した時間をはかる', [['go:timer', 'タイマー', '集中と休けいをくり返す。1分で10mのぼる'], ['go:exam', '本番タイマー', '過去問を、大問ごとの時間をはかりながらとく'], ['go:stats', '記録', 'グラフ、続いた日数、見せられるカード画像']]],
  ['flag', '志望校', 'めざす学校までの道のり', [['go:school', '志望校', '全国の高校・大学からさがす。入試までの日数も'], ['go:mocks', '模試', '偏差値のうつりかわりと、目標とのさ'], ['go:past', '過去問', '年度と科目の表で、得点率を見る']]]
];
V.guide = {
  tab: 'home',
  html() { return `<header class="hd">${ibtn('go:home', 'ホームへ', 'left')}<h1>使いかた</h1></header><p class="lead">下のメニューは5つ。ホームのほかは、画面の上のきりかえで中身をえらびます。</p><div class="act l">${btn('tour', '画面の案内を見る', 'play', 'pri')}${btn('tustart', 'フワリンの質問', 'chat')}</div><div class="gd">${GUIDE.map(([i, t, d, l]) => `<section><h2>${ic(i)}<span>${t}<small>${d}</small></span></h2><ul class="rl">${l.map(([a, n, x]) => `<li><button type="button" data-a="${a}"><b>${n}</b><small>${x}</small>${ic('right')}</button></li>`).join('')}</ul></section>`).join('')}</div>`; }
};

// ---- グラフ（科目ごとの積み上げ） ----
function bars(rows) {
  const sum = r => Object.values(r.by).reduce((a, b) => a + b, 0), mx = Math.max(60, P().goal, ...rows.map(sum)), ord = P().subjects.map(s => s.id), used = new Set(rows.flatMap(r => Object.keys(r.by)));
  return `<div class="bars n${rows.length}"><div class="bg" style="bottom:calc(24px + (100% - 48px) * ${P().goal / mx})">${rows.length === 7 ? `<small>${P().gw && P().gw !== P().goal ? '平日の目標' : '目標'}</small>` : ''}</div>${rows.map(r => { const s = sum(r); return `<div class="bc" tabindex="0" data-tip="${esc(`${r.t || mdw(r.k)}　${hm(s)}\n${Object.entries(r.by).sort((a, b) => ord.indexOf(a[0]) - ord.indexOf(b[0])).map(([k, m]) => `${subj(k).name} ${hm(m)}`).join('\n')}`.trim())}"><em>${s >= 1 ? (s >= 60 ? (s / 60).toFixed(1).replace('.0', '') + 'h' : Math.round(s) + '分') : ''}</em><div class="bs" style="height:${s / mx * 100}%">${Object.entries(r.by).sort((a, b) => ord.indexOf(b[0]) - ord.indexOf(a[0])).map(([k, m]) => `<s style="flex:${m};background:${esc(subj(k).c)}"></s>`).join('')}</div><small>${r.l}</small></div>`; }).join('')}</div>${used.size ? `<p class="gk">${ord.filter(k => used.has(k)).concat([...used].filter(k => !ord.includes(k)).slice(0, 1)).map(chip).join('')}</p>` : ''}`;
}
const GOALS = v => [...new Set([30, 45, 60, 90, 120, 150, 180, 240, 300, 360, 480, 600, v])].sort((a, b) => a - b).map(m => [m, hm(m)]);
const stt = { r: 'w', d: '' };
V.stats = {
  html() {
    const t = today(), n = { w: 7, m: 30, q: 84 }[stt.r], from = addD(t, 1 - n), by = minsBySubj(from, t), tot = Object.values(by).reduce((a, b) => a + b, 0), pf = addD(from, -n), pt = Object.values(minsBySubj(pf, addD(from, -1))).reduce((a, b) => a + b, 0), ds = Array.from({ length: n }, (_, i) => addD(from, i)), act = ds.filter(d => daySec(d) >= 60).length;
    const rows = stt.r === 'w' ? ds.map(d => ({ k: d, l: d === t ? '今日' : WD[toD(d).getDay()], by: minsBySubj(d, d) })) : Array.from({ length: stt.r === 'm' ? 5 : 12 }, (_, i, L = stt.r === 'm' ? 5 : 12) => { const b = addD(t, -(L - 1 - i) * 7), a = addD(b, -6), m = minsBySubj(a, b), q = {}; Object.keys(m).forEach(k => q[k] = m[k] / 7); return { k: a, l: md(a), t: `${md(a)}〜${md(b)}の1日平均`, by: q }; });
    const st = addD(t, -((toD(t).getDay() + 6) % 7) - 15 * 7), lv = (m, d) => m <= 0 ? 0 : m < 30 ? 1 : m < goalOf(d) * .6 ? 2 : m < goalOf(d) ? 3 : 4; let hd = ''; for (let i = 0; i < 112; i++) { const d = addD(st, i), m = dayMin(d); hd += d > t ? '<i class="fu"></i>' : `<button type="button" class="l${lv(m, d)}" data-a="stday:${d}" data-tip="${mdw(d)}\n${m ? hm(m) : '記録なし'}" aria-label="${mdw(d)} ${hm(m)}" aria-pressed="${stt.d === d}"></button>`; }
    const sd = stt.d || t;
    if (!totalMin()) return subs('stats') + empty('smile', 'タイマーで勉強をはかると、<br>グラフや続いた日数が、ここに出るよ。', `<div class="act c">${btn('go:timer', 'タイマーへ', 'timer', 'pri')}${btn('sheet:log|' + t, 'あとから記録をたす', 'plus')}</div>`);
    return `${subs('stats')}<header class="hd">${seg('stp', stt.r, [['w', '7日'], ['m', '30日'], ['q', '12週']])}</header>
    <div class="nums"><p><small>合計</small><b>${hm(tot)}</b><small>${pt ? (tot >= pt ? `前より＋${hm(tot - pt)}` : `前より−${hm(pt - tot)}`) : ''}</small></p><p><small>勉強した日</small><b>${act}<span>／${n}日</span></b></p><p><small>連続</small><b>${streak()}<span>日</span></b></p><p><small>これまで</small><b>${hm(totalMin())}</b></p></div>
    <div class="two"><div><div class="h2r"><h2>${stt.r === 'w' ? '日ごと' : '週ごとの1日平均'}</h2>${btn('go:share', 'カードにする', 'share')}</div>${bars(rows)}<h2>科目ごと</h2>${tot ? `<table class="sbt"><tbody>${Object.entries(by).sort((a, b) => b[1] - a[1]).map(([k, m], _, a) => `<tr><th>${chip(k)}</th><td><i><s style="width:${m / a[0][1] * 100}%;background:${esc(subj(k).c)}"></s></i></td><td>${hm(m)}</td><td>${Math.round(m / tot * 100)}％</td></tr>`).join('')}</tbody></table>` : '<p class="mut">この期間の記録はありません。</p>'}</div>
    <div><h2>16週間のあしあと</h2><div class="heat">${hd}</div><p class="hk"><small>少ない</small><i class="l0"></i><i class="l1"></i><i class="l2"></i><i class="l3"></i><i class="l4"></i><small>目標達成</small></p><div class="dnv">${ibtn('stday:' + addD(sd, -1), '前の日', 'left')}<h2>${mdw(sd)}</h2>${sd < t ? ibtn('stday:' + addD(sd, 1), '次の日', 'right') : ''}<b>${hm(dayMin(sd))}</b></div>${day(sd).s.length ? logList(sd) : '<p class="mut">この日の記録はありません。</p>'}${btn('sheet:log|' + sd, 'あとから記録をたす', 'plus')}</div></div>`;
  }
};
A.stp = (e, v) => { const m = Mo.dir(['w', 'm', 'q'], stt.r, v); stt.r = v; draw(m, '.nums,.two>div:first-child'); }; A.stday = (e, d) => { const m = d >= (stt.d || today()) ? '+' : '-'; stt.d = d; draw(m, '.dnv~.logs,.dnv~.mut'); };

// ---- フワリンの部屋 ----
const rm = { k: 'head', msg: null, s: '' };           // k：見ている場所、s：えらんだ品
V.room = {
  tab: 'home',
  html() {
    const pt = Pet(), po = points(), al = altitude(), l = ITEMS.filter(i => i.k === rm.k), own = itOwn, on = itOn, se = l.find(i => i.id === rm.s);
    return `<header class="hd">${ibtn('go:home', 'ホームへ', 'left')}<h1>フワリンの部屋</h1><b class="pt">${hana('mini')}${po.toLocaleString()}<small>pt</small></b></header>
    <div class="two rmv"><div class="rs"><div class="room">${roomSvg(pt.room)}<button type="button" data-a="rmsay" aria-label="フワリンに話しかける">${fuwa(rm.msg?.f || 'smile')}</button><p>${esc(fwa(rm.msg?.t || 'ここがぼくの部屋。きみが勉強したぶんだけ、にぎやかになるんだ。'))}</p></div><p class="mut">勉強1分で1ポイント。やることの完了と復習は、1つ5ポイント。</p></div>
    <div><div class="fos kt">${Object.entries(KN).map(([k, n]) => `<button type="button" data-a="rk:${k}" aria-pressed="${rm.k === k}">${n}</button>`).join('')}</div><div class="its">${l.map(i => { const o = own(i), lk = i.alt && al < i.alt; return `<button type="button" class="it${on(i) ? ' on' : ''}${o ? ' own' : ''}${i === se ? ' sel' : ''}" data-a="item:${i.id}" aria-pressed="${i === se}"${!o && lk ? ' aria-disabled="true"' : ''}><span class="${i.k.length > 1 ? 'w' : 'r'}">${i.k.length > 1 && i.k !== 'back' ? `<img src="${face('smile')}" alt="" width="320" height="320">` : ''}${itemSvg(i)}</span><b>${i.name}</b><small>${on(i) ? '使っているよ' : o ? 'もっている' : lk ? `高度${altTxt(i.alt)}で登場` : `${i.p}ポイント`}</small></button>`; }).join('')}</div>${se ? wbar(se, po) : ''}</div></div>
    <h2>のぼってきた空</h2><p class="mut">勉強1分で10m。いまの高度は<b>${altTxt(al)}</b>です。</p><ol class="lad">${[...MARKS].reverse().map(m => `<li class="${al >= m.m ? 'on' : ''}${nextMark(al) === m ? ' nx' : ''}"><b>${altTxt(m.m)}</b><span>${m.n}</span>${al >= m.m && m.m ? `<button type="button" class="lk" data-a="arv:${m.m}" aria-label="${m.n}に到着したところを見る">到着を見る</button>` : `<small>${al >= m.m ? '到着' : `あと${far((m.m - al) / 10)}`}</small>`}${al >= m.m ? hana('mini') : ''}</li>`).join('')}</ol>`;
  }
};
A.rk = (e, k) => { rm.k = k; rm.s = ''; draw(); }; V.room.init = () => { Snd.load('change'); Snd.load('glass'); Ld.get(); }; V.room.leave = () => { rm.s = ''; }; A.rmsay = () => { rm.msg = talk(); draw(); Snd.say(rm.msg.f); };
// えらんだ品と、次にすることのボタン。買う・着がえる流れは stage.js
const wbar = (i, po) => {
  const o = itOwn(i), on = itOn(i), w = isWear(i), lk = itLock(i), no = !o && po < i.p;
  return `<div class="wbar" role="group" aria-label="えらんだ品">${itPic(i)}<p><b>${i.name}</b><small>${on ? '使っているよ' : o ? 'もっている' : lk ? `高度${altTxt(i.alt)}で登場` : no ? `あと${(i.p - po).toLocaleString()}ポイント` : `${i.p}ポイント`}</small></p>${on ? (i.k === 'w' || i.k === 'f' ? '' : btn('unwear:' + i.id, w ? 'ぬぐ' : 'はずす')) : lk || no ? '' : btn('wearit:' + i.id, w ? '着替える' : 'かざる', '', 'pri')}</div>`;
};
A.item = (e, id) => {
  const it = itOf(id); rm.s = id; if (itLock(it)) rm.msg = { f: 'question', t: `これは、高度${altTxt(it.alt)}までのぼると手に入るよ。` }; else if (!itOwn(it) && points() < it.p) rm.msg = { f: 'shy', t: `あと${it.p - points()}ポイント。ゆっくりためよう。` }; else if (!itOn(it)) rm.msg = { f: 'grin', t: isWear(it) ? `${it.name}、にあうかな？` : `${it.name}、部屋に合いそう！` };
  draw();
};

// ---- 設定 ----
const SYNC = { local: 'この端末に保存しています。', sync: 'この端末と、あなたのClaudeアカウントに保存しています。ほかの端末で開いても続きから使えます。', connecting: '同期しています…', memory: 'この環境では保存できません。閉じると消えるので、バックアップを書き出してください。', full: '保存できる量がいっぱいです。使わない手書きノートを消すと、また同期できます。' };
V.config = {
  tab: 'home', still: () => /INPUT|SELECT/.test(document.activeElement?.tagName) && document.activeElement.type !== 'checkbox',
  html() {
    const p = P(), cw = [...new Set([1, 2, 3, 4, 5].map(i => p.caps[i]))]; return `<header class="hd">${ibtn('go:home', 'ホームへ', 'left')}<h1>設定</h1></header><div class="two"><div>
    <h2>あなたのこと</h2><div class="form"><div class="g2">${field('ニックネーム', `<input id="cN" data-c="cN" maxlength="16" value="${esc(p.name)}" placeholder="なくてもOK">`)}${field('学年', `<select id="cG" data-c="cG">${opt(Object.entries(GR), p.grade)}</select>`)}</div><div class="g2">${field('目標（月〜金）', `<select id="cT" data-c="cT">${opt(GOALS(p.goal), p.goal)}</select>`)}${field('目標（土・日）', `<select id="cW" data-c="cW">${opt(GOALS(p.gw || p.goal), p.gw || p.goal)}</select>`)}</div></div>
    <div class="folds">${fold('aim', '目標・テスト・にがて', [AIM[p.aim] ? aimT(p) : '目標はまだ', nextTest() ? `${esc(nextTest().l)}まで${nextTest().d}日` : '', p.weak?.length ? `にがて ${p.weak.map(sjN).join('・')}` : ''].filter(Boolean).join('／'), `<div class="form">${field('いちばんの目標', `<select id="cA" data-c="cA">${opt([...(AIM[p.aim] ? [] : [['', 'えらんでね']]), ...Object.keys(AIM).map(k => [k, AIM[k].t(p.grade)])], p.aim)}</select>`)}</div><div class="act l">${btn('sheet:test', nextTest() ? '次のテストをなおす' : '次のテストを入れる', 'cal')}</div><h3>にがてな科目</h3>${chips('cK', SJ5.map(([k, n]) => [k, n, subj(k).c]), k => (p.weak || []).includes(k))}`)}
    ${fold('caps', '1日に入れる予定の上限', cw.length > 1 ? '曜日ごとに決めています' : `平日 ${cw[0] ? hm(cw[0]) : 'なし'}・土 ${p.caps[6] ? hm(p.caps[6]) : 'なし'}・日 ${p.caps[0] ? hm(p.caps[0]) : 'なし'}`, `<div class="caps">${[1, 2, 3, 4, 5, 6, 0].map(i => `<label><span>${WD[i]}</span><select id="cap${i}" data-c="cap" data-i="${i}">${opt([0, 30, 60, 90, 120, 150, 180, 240, 300, 360, 480, 600].map(m => [m, m ? hm(m) : 'なし']), p.caps[i])}</select></label>`).join('')}</div>`)}
    ${fold('subj', '科目の名前と色', p.subjects.map(s => esc(s.name)).join('・'), `<ul class="ed">${p.subjects.map(s => `<li><input type="color" id="sc-${s.id}" value="${esc(s.c)}" data-c="sjc" data-id="${s.id}" aria-label="${esc(s.name)}の色"><input id="sn-${s.id}" value="${esc(s.name)}" maxlength="12" data-c="sjn" data-id="${s.id}" aria-label="科目の名前">${s.id === 'etc' ? '<span class="ib"></span>' : ibtn('sjd:' + s.id, `${esc(s.name)}を消す`, 'trash')}</li>`).join('')}</ul><form data-f="sja" class="qf"><input id="sjN" name="n" maxlength="12" placeholder="科目をたす（例：情報、日本史）" autocomplete="off"><button class="ib pri" aria-label="追加">${ic('plus')}</button></form>`)}</div>
    <div class="act l">${btn('tustart', 'フワリンの質問に答えなおす', 'chat')}</div><h2>動き</h2>${[['auto', '終わらなかった予定を、次の日に自動でふり分ける'], ['chain', '集中と休けいを、自動で切りかえる'], ['sound', 'タイマーの音を鳴らす'], ['calm', '画面の動きをひかえめにする'], ...(p.cur === false || matchMedia('(any-hover:hover) and (any-pointer:fine)').matches ? [['cur', 'マウスカーソルをフワリンにする']] : [])].map(([k, l]) => `<label class="sw"><input type="checkbox" id="c-${k}" data-c="csw" data-k="${k}"${p[k] || (k === 'cur' && p.cur !== false) ? ' checked' : ''}><span>${l}</span></label>`).join('')}<h2>音</h2>${sndHtml()}</div>
    <div><h2>データ</h2><p class="mut" id="sync">${Store.demo ? 'サンプルのデータを表示しています。' : WEB && Store.status === 'local' ? '記録は、この端末のこのブラウザの中だけに保存します。機種変更のときや、もしものときのために、ときどきバックアップを書き出しておいてね。写真もいっしょに入ります。' : SYNC[Store.status] || SYNC.local}</p><div class="act l">${btn('expo', 'バックアップを書き出す', 'save')}<label class="btn">${ic('undo')}<span>バックアップを読みこむ</span><input type="file" id="impo" accept=".json,application/json" data-c="impo"></label>${Store.demo ? btn('demoEnd', '自分のデータにもどる', 'undo') : btn('demo', 'サンプルで試す', 'ai')}${btn('sheet:wipe', 'すべて消す', 'trash', 'dng')}</div>
    <h2>このアプリについて</h2><div class="about"><img src="img/icon-192.png" alt="StudyFuwariのアイコン" width="192" height="192"><p><b>StudyFuwari</b><br>Ver Beta<small>（${NEWS}）</small><br><small>勉強した時間だけ、フワリンと空へのぼる学習管理アプリ。</small></p></div><div class="act l">${btn('go:guide', '使いかた', 'bulb')}${btn('sheet:news', '新しくなったこと', 'ai')}${btn('totitle', 'タイトルにもどる', 'cloud')}<a class="btn" href="https://yukiaisu1025.github.io/StudyFuwari-site/"${WEB ? ' target="_blank" rel="noopener"' : ''}>${ic('web')}<span>公式サイト</span></a></div>${WEB ? '' : '<claude-share></claude-share>'}
    <div class="folds">${WEB && !installed() ? fold('inst', 'アプリとして使う', 'ホーム画面に追加する', appHtml()) : ''}${fold('src', '学校の一覧と入試日について', '', `<p class="mut">学校の一覧は、文部科学省「学校コード一覧」（2026年5月1日時点・暫定版）を加工して作成。公立高校の入試日は2027年度のもので、2026年12月に確認しました（福島県と島根県は未確認）。変わることがあるので、募集要項でたしかめてください。</p>`)}</div></div></div>`;
  },
  init: sndInit
};
A.cN = (e, v) => setP({ name: v.trim() }); A.cG = (e, v) => setP({ grade: v }); A.cT = (e, v) => setP({ goal: +v, gw: P().gw || P().goal }); A.cW = (e, v) => setP({ gw: +v }); A.cA = (e, v) => setP({ aim: v }); A.cK = (e, k) => { const w = P().weak || []; setP({ weak: SJ5.map(x => x[0]).filter(x => x === k ? !w.includes(k) : w.includes(x)) }); }; A.cap = (e, v) => { const c = [...P().caps]; c[+e.dataset.i] = +v; setP({ caps: c }); }; A.csw = e => setP({ [e.dataset.k]: e.checked });
A.sjc = (e, v) => setP({ subjects: P().subjects.map(s => s.id === e.dataset.id ? { ...s, c: /^#[0-9a-f]{6}$/i.test(v) ? v : s.c } : s) }); A.sjn = (e, v) => { if (v.trim()) setP({ subjects: P().subjects.map(s => s.id === e.dataset.id ? { ...s, name: v.trim() } : s) }); };
F.sja = (f, o) => { const n = o.n.trim(); if (!n) return; const l = P().subjects, pal = ['#0f8a94', '#b5522b', '#5c6fd6', '#a63fa0', '#6c8a1e']; f.reset(); document.activeElement?.blur(); setP({ subjects: [...l.slice(0, -1), { id: uid(), name: n, c: pal[(l.length - 6 + 50) % 5] }, l.at(-1)] }); };
A.sjd = (e, id) => { const old = P().subjects; setP({ subjects: old.filter(s => s.id !== id) }); if (T.sj === id && fresh()) { T.sj = P().subjects[0].id; saveT(); } toast('科目を消しました。記録は「その他」として残ります', () => setP({ subjects: old })); };
A.expo = async () => { V.note.flush?.(); let d; if (!M.pics.size) d = JSON.stringify(Store.export()); else try { d = await waitBox('バックアップを作っているよ', backupBlob); } catch (e) { toast('バックアップを作れませんでした。もう一度ためしてね'); } if (d) saveFile(`studyfuwari-${today()}.json`, d, 'バックアップを保存しました'); };
A.impo = async e => { const f = e.files[0]; if (!f) return; try { const r = await waitBox('記録をもどしているよ', async () => { const o = JSON.parse(await f.text()), n = Store.import(o); return [n, await restorePics(o.img)]; }); if (!r) return; const [n, ng] = r; toast(`${n}件を読みこみました${ng ? `。写真${ng}枚は入りませんでした` : ''}`); } catch (x) { toast(x instanceof SyntaxError ? 'ファイルを読めませんでした' : x.message); } e.value = ''; draw(); };
SH.wipe = () => ({ title: 'すべて消しますか？', html: `<p>予定・問題集・記録・ノートと写真・スタディーズ・志望校・フワリンの部屋が、すべて消えます。元には戻せません。先にバックアップを書き出しておくと安心です。</p><div class="act">${btn('close', 'やめておく')}${btn('wipe', 'すべて消す', 'trash', 'dng')}</div>` });
A.wipe = async () => { closeSheet(); if (Store.demo) { demoEnd(); return; } await Store.wipe(); Pic.sweep(); try { localStorage.removeItem(TKEY); localStorage.removeItem(XKEY); localStorage.removeItem(QKEY); } catch (e) { } initTimer(); initExam(); xset = null; qz = null; autoReflow.info = null; tu = null; Arr.base(); go('home'); openSheet('hello'); };

// ---- ブラウザ版：ホーム画面への追加と、オフラインの準備 ----
let instEv = null;
const installed = () => matchMedia('(display-mode:standalone)').matches || navigator.standalone === true, isIOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const appHtml = () => `<p class="mut">ホーム画面に追加すると、アプリのように開けて、電波がないところでも使えます。記録も消えにくくなります。</p>${instEv ? `<div class="act l">${btn('inst', 'ホーム画面に追加', 'plus', 'pri')}</div>` : isIOS ? '<ol class="how"><li>Safariでこのページをひらく</li><li>共有ボタン（四角から上に矢印）をおす</li><li>「ホーム画面に追加」をえらぶ</li></ol><p class="mut">先にブラウザで記録をつけていたら、バックアップで移してね。ホーム画面のアプリとSafariでは、記録が別々になります。</p>' : '<p class="mut">ブラウザのメニューの「ホーム画面に追加」や「アプリをインストール」からできます。</p>'}`;
A.inst = async () => { const e = instEv; if (!e) return; instEv = null; e.prompt(); await e.userChoice; redraw(); };
if (WEB) {
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); instEv = e; if (view === 'config') redraw(); }); addEventListener('appinstalled', () => { instEv = null; toast('ホーム画面に追加しました'); if (view === 'config') redraw(); });
  if ('serviceWorker' in navigator) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => { }));
}

// ---- サンプル（保存しない） ----
let keep = null;
function demoStart() {
  if (Store.demo) return; keep = Object.fromEntries(COLS.map(c => [c, [new Map(M[c]), new Map(TOMB[c])]])); keep.T = T; keep.X = X; Store.demo = true; X = X0(); xset = null; qz = null; COLS.forEach(c => { M[c].clear(); TOMB[c].clear(); });
  let r = 20261225; const R = () => (r = r * 16807 % 2147483647) / 2147483647, t = today(), sj = ['ma', 'en', 'ja', 'sc', 'so'], put = (c, d) => Store.put(c, d, true);
  put('me', { ...PROFILE0(), name: 'そら', grade: 'j3', goal: 150, caps: [240, 150, 150, 150, 150, 150, 240], done: true, lastRe: t });
  for (let i = 96; i >= 0; i--) { const d = addD(t, -i), we = [0, 6].includes(toD(d).getDay()); if (R() < .1 && i > 9) continue; const s = []; let h = we ? 9.5 : 17 + R(); for (let k = 0; k < (i ? (we ? 5 : 3) + (R() > .5 ? 1 : 0) : 2); k++) { const m = Math.round([25, 40, 50, 30][Math.floor(R() * 4)] * (i > 50 ? .7 : 1)), at = toD(d); at.setHours(i ? Math.floor(h) : 8, i ? h % 1 * 60 : k * 45); s.push({ id: uid(), sj: sj[Math.floor(R() ** 1.4 * 5)], sec: m * 60, at: +at, k: 'p' }); h += m / 60 + .3; } put('days', { id: d, s, b: ['t:x' + i, 't:y' + i] }); }
  [['ワーク p.42〜45（二次関数）', 'ma', 40, 0, '17:30', 3], ['英単語 100こ', 'en', 20, 0, '', 2, 1], ['過去問 2024年度 理科', 'sc', 50, 0, '19:00', 3], ['漢字プリント 3枚', 'ja', 15, 0, '', 1], ['歴史 年表のまとめ', 'so', 30, 1, '', 2], ['関数のまちがい直し', 'ma', 30, 1, '18:00', 3], ['英作文 2題', 'en', 25, 2, '', 2], ['過去問 2024年度 数学', 'ma', 50, 3, '10:00', 3], ['古文の読み取り', 'ja', 30, 3, '', 2], ['電流の計算', 'sc', 30, 4, '', 2], ['リスニング 1回ぶん', 'en', 20, 5, '', 2], ['公民のまとめ', 'so', 40, 6, '', 2], ['作文の練習', 'ja', 30, -1, '', 2, 1], ['計算ドリル', 'ma', 20, -1, '', 2, 1], ['地理のワーク', 'so', 30, -2, '', 2, 1], ['数検の申しこみ', 'etc', 10, null, '', 1]].forEach(([title, s, est, d, start, pr, done]) => put('tasks', { id: uid(), title, sj: s, est, pr, date: d === null ? '' : addD(t, d), ...(start ? { start } : {}), ...(done ? { done: true } : {}) }));
  const nn = (title, body, fo, tags, a, rev, ink) => { const id = uid(); put('notes', { id, title, body, fo, tags, at: Date.now() - a * 864e5, ed: Date.now() - a * 864e5, ink: ink ? 1 : 0, ...(rev !== null ? { rev: { s: Math.max(0, rev), n: addD(t, [0, 2, 5][Math.max(0, rev)]), h: [] } } : {}) }); return id; };
  const n1 = nn('二次関数 変化の割合', '', 'f2', ['数学', WEAK], 1, 0, 1); nn('現在完了と過去形のちがい', 'have + 過去分詞は「今」とつながっている。\n[[yesterday]] や [[last week]] があったら[[過去形]]。\n\nまちがえた文：I have seen him yesterday.\n正しくは　：I saw him yesterday.', 'f2', ['英語', WEAK], 2, 0); nn('飽和水蒸気量の計算', '湿度(%) ＝ 空気1m³中の水蒸気量 ÷ その気温の飽和水蒸気量 × 100\n\n露点は、水蒸気が水滴に変わり始める温度。', 'f1', ['理科'], 4, 1); nn('江戸の三大改革', '享保（[[徳川吉宗]]）→ 寛政（[[松平定信]]）→ 天保（[[水野忠邦]]）\n「きょうかんてん」でおぼえる。', 'f1', ['社会'], 6, 2); nn('面接で聞かれそうなこと', '・志望した理由\n・中学校でがんばったこと\n・最近気になったニュース', '', ['面接'], 9, null);
  const S = (c, w, p, ty = 'p') => ({ t: ty, c, w, d: pack(p) }), cv = (f, a, b, n = 40) => Array.from({ length: n + 1 }, (_, i) => { const q = a + (b - a) * i / n; return [...f(q), .5]; });
  put('ink', { id: n1 + '-0', note: n1, pa: 'grid', k: [S('#8fd8ff', 34, [[90, 92, .5], [560, 92, .5]], 'm'), S('#1b2433', 5, [[120, 480, .5], [880, 480, .5]]), S('#1b2433', 5, [[860, 465, .5], [882, 480, .5], [860, 495, .5]]), S('#1b2433', 5, [[500, 560, .5], [500, 150, .5]]), S('#1b2433', 5, [[486, 170, .5], [500, 148, .5], [514, 170, .5]]), S('#2576d8', 7, cv(q => [500 + q * 60, 480 - q * q * 13], -4.8, 4.8)), S('#e02f2a', 6, [[380, 428, .5], [740, 272, .5]]), S('#e02f2a', 7, cv(q => [380 + 12 * Math.cos(q), 428 + 12 * Math.sin(q)], 0, 6.4)), S('#e02f2a', 7, cv(q => [740 + 12 * Math.cos(q), 272 + 12 * Math.sin(q)], 0, 6.4)), S('#1b2433', 5, [[110, 70, .5], [126, 96, .5], [146, 66, .5], [122, 122, .5]]), S('#1b2433', 5, [[180, 84, .5], [212, 84, .5]]), S('#1b2433', 5, [[180, 100, .5], [212, 100, .5]]), S('#1b2433', 5, cv(q => [262 + 16 * Math.cos(q), 98 + 16 * Math.sin(q)], -.6, 6.2)), S('#1b2433', 5, [[280, 80, .5], [284, 110, .5], [296, 114, .5]]), S('#1b2433', 5, [[320, 78, .5], [352, 116, .5]]), S('#1b2433', 5, [[352, 78, .5], [320, 116, .5]]), S('#1b2433', 4, [[364, 62, .5], [378, 58, .5], [380, 68, .5], [364, 82, .5], [384, 82, .5]])] });
  setTargets([{ n: '奈良県立奈良高等学校', t: 'h', o: 2, p: 29, c: '奈良市', dept: '普通科', dv: 70, exams: preset({ t: 'h', o: 2, p: 29 }), memo: '自転車で通える。オープンスクールの雰囲気がよかった。' }, { n: '奈良県立郡山高等学校', t: 'h', o: 2, p: 29, c: '大和郡山市', dept: '普通科', dv: 67, exams: preset({ t: 'h', o: 2, p: 29 }) }, null]);
  [[92, '第1回 実力テスト', 61.2, [60, 58, 64, 62, 61]], [58, '第2回 実力テスト', 63.8, [62, 61, 66, 63, 65]], [24, '第3回 実力テスト', 66.1, [64, 65, 68, 64, 67]]].forEach(([a, name, dv, s]) => put('mocks', { id: uid(), date: addD(t, -a), name, dv, un: 0, sub: Object.fromEntries(SJX(0).map((k, i) => [k, s[i]])) }));
  const dk = (name, sj, l, f) => put('decks', { id: uid(), name, sj, ed: Date.now() - f(0, 1) * 6e4, c: l.map(([a, b], i) => ({ i: uid(), f: a, b, ...f(i) })) });
  dk('英単語・熟語 入試レベル', 'en', [['improve', '改善する'], ['borrow', '借りる'], ['although', '〜だけれども'], ['decide to 〜', '〜することに決める'], ['be proud of 〜', '〜を誇りに思う'], ['environment', '環境'], ['increase', '増える'], ['look forward to 〜ing', '〜するのを楽しみに待つ'], ['experience', '経験'], ['necessary', '必要な'], ['as soon as 〜', '〜するとすぐに'], ['invent', '発明する'], ['protect', '守る'], ['each other', 'おたがいに']], (i, z) => z ? 1 : i < 5 ? { s: 1, n: t, x: i % 2 } : i < 10 ? { s: 3, n: addD(t, i - 4), x: 0 } : {}); dk('歴史の年号', 'so', [['645年', '大化の改新が始まる'], ['710年', '平城京に都を移す'], ['794年', '平安京に都を移す'], ['1467年', '応仁の乱が始まる'], ['1603年', '徳川家康が江戸幕府を開く'], ['1867年', '大政奉還'], ['1889年', '大日本帝国憲法の発布'], ['1904年', '日露戦争が始まる']], (i, z) => z ? 9 : i < 6 ? { s: 2 + i % 3, n: addD(t, 1 + i), x: 0 } : { s: 0, n: addD(t, 1), x: 2 });
  [[2025, [38, 34, 41, 36, 39], 8], [2024, [36, 31, 38, 33, 37], 20], [2023, [33, 29, 36, 30, 35], 34]].forEach(([y, s, a]) => { ['国語', '数学', '英語', '理科', '社会'].forEach((k, i) => put('past', { id: uid(), sc: '奈良県立奈良高等学校', y, sj: k, pt: s[i], full: 50, line: null, d: addD(t, -a), memo: '', at: i })); put('past', { id: uid(), sc: '奈良県立奈良高等学校', y, sj: ALLP, pt: s.reduce((p, q) => p + q), full: 250, line: 185, d: addD(t, -a), memo: y === 2024 ? '数学の大問3で時間を使いすぎた。先に大問4へ。' : '', at: 9 }); });
  const bk = (name, s, un, a, z, laps, by, wd, mn, ago, per, skip = 9) => { const log = {}; for (let i = ago; i >= 1; i--) if (wd[toD(addD(t, -i)).getDay()] && i % skip) log[addD(t, -i)] = per; put('books', { id: uid(), name, sj: s, un, a, z, laps, by: addD(t, by), wd, mn, at: addD(t, -ago), log }); }, all = [1, 1, 1, 1, 1, 1, 1], wk5 = [0, 1, 1, 1, 1, 1, 0];
  bk('数学 入試対策ワーク', 'ma', 'ページ', 1, 128, 1, 14, all, 4, 18, 4, 4); bk('英単語帳', 'en', '語', 1, 1200, 2, 48, all, .5, 30, 28); bk('理科 一問一答', 'sc', '問', 1, 400, 1, 24, wk5, 1, 14, 18, 5);
  const DW = { 'm2-geo-3': '135°', 'm3-qeq-11': '−7', 'm3-quad-5': '20m', 'e2-perf-8': 'Emma is lived in Tokyo since I was a child.', 'e3-rel-2': 'played', 'k-koten-19': '登る山に', 's2-elec-6': '直列回路', 'c-politics-4': '直接民主制' };
  const DT = { 's2-elec': [[6, '用語', '道が2つに分かれていたら並列。1本道なら直列', 1]], 'm3-qeq': [[11, '問題の読みちがい', '「正の数」と書いてあったら、マイナスの答えは消す', 2]], 'e2-perf': [[8, '語の形', 'have のうしろは、かならず過去分詞', 3]], 'm3-quad': [[5, '計算', '先に2乗。そのあとで5をかける', 2]] };
  [['m1-num', [[60, 85], [31, 96]]], ['m1-eq', [[52, 74], [30, 88]]], ['m1-func', [[44, 62], [20, 79]]], ['m2-lin', [[33, 55], [18, 68], [6, 81]]], ['m2-geo', [[12, 58], [4, 64]], [3, 17, 42]], ['m3-qeq', [[9, 66], [2, 86]], [11]], ['m3-quad', [[1, 52]], [5, 23, 31]], ['e1-verb', [[41, 95]]], ['e2-comp', [[15, 78]]], ['e2-perf', [[7, 63], [3, 90]], [8]], ['e3-rel', [[2, 48]], [2, 14]], ['k-kanji', [[22, 82], [5, 91]]], ['k-koten', [[10, 71]], [19]], ['s1-light', [[26, 84]]], ['s2-elec', [[8, 45], [1, 67]], [6, 27]], ['h-edo', [[13, 88]]], ['c-politics', [[3, 72]], [4]]].forEach(([id, h, w = []]) => put('study', { id, h: h.map(([a, s]) => [addD(t, -a), s, 10, Math.round(s / 10)]), seen: [], w: Object.fromEntries(w.map((i, k) => [i, { s: k % 2, n: addD(t, k % 3 ? 2 : 0), ...(DW[id + '-' + i] ? { a: DW[id + '-' + i], d: addD(t, -[1, 3, 4][(i + h.length) % 3]) } : {}) }])), ...(DT[id] ? { tc: Object.fromEntries(DT[id].map(([i, c, x, n], k) => [i, { at: Date.now() - (k + 2) * 9e7, c, t: x, n }])) } : {}) }));
  const n9 = uid(); put('notes', { id: n9, title: '平行四辺形の角度', body: '', fo: 'f2', tags: ['数学', WEAK], at: Date.now() - 6e4, ed: Date.now() - 6e4, ink: 0, rev: { s: 0, n: t, h: [] } }); demoPic(n9);
  put('me', { ...PET0(), own: ['glasses', 'w:sky', 'f:cloud', 'hachi', 'scarf', 'r:desk', 'l:books', 'h:flag', 'f:wood'], wear: { head: 'hachi' }, room: { w: 'w:sky', f: 'f:wood', l: 'l:books', r: 'r:desk', h: 'h:flag' }, spent: 1600 });
  T = T0(); hsay = null; autoReflow.info = null; Amb.sync(); Arr.base();
}
function demoEnd() { if (!keep) return; COLS.forEach(c => { M[c].clear(); TOMB[c].clear(); keep[c][0].forEach((v, k) => M[c].set(k, v)); keep[c][1].forEach((v, k) => TOMB[c].set(k, v)); }); T = keep.T; X = keep.X; xset = null; qz = null; lr.lv = lr.sj = null; keep = null; Store.demo = false; Mo.alt = null; const pk = Store.parked; Store.parked = null; if (pk) for (const c in pk) Store.merge(c, pk[c]); saveT(); Amb.sync(); Arr.base(); hsay = null; nt.id = null; cd.id = null; cs = null; nt.fo = nt.tag = nt.q = ''; prop = null; tu = null; go('home'); if (!P().done) openSheet('hello'); }
A.demo = () => { closeSheet(); demoStart(); Mo.alt = null; go('home'); }; A.demoEnd = demoEnd;

// ---- グラフの説明（さわる・乗せる・キーボード） ----
const tip = document.createElement('div'); tip.className = 'tip'; tip.hidden = true; document.body.append(tip);
const showTip = e => { const el = e.target.closest?.('[data-tip]'); if (!el) { tip.hidden = true; return; } tip.textContent = el.dataset.tip; tip.hidden = false; const r = el.getBoundingClientRect(), w = tip.offsetWidth, h = tip.offsetHeight; tip.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2)) + 'px'; tip.style.top = (r.top - h - 8 < 4 ? r.bottom + 8 : r.top - h - 8) + 'px'; };
document.addEventListener('pointerover', showTip); document.addEventListener('focusin', showTip); addEventListener('scroll', () => tip.hidden = true, { passive: true });

// ---- 起動 ----
async function boot(st) {
  const toastEl = $('#toast');
  await Store.open(); await initTimer(!!st); initExam(); Pic.sweep();
  $('#sheet').addEventListener('close', () => { if ($('#sheet').open) return; sheet = null; if (P().done) tu = null; document.body.append(toastEl); if (!P().done && !Store.demo) setTimeout(() => { if (!P().done && !Store.demo && !$('#sheet').open) openSheet('hello'); }, 0); });
  $('#sheet').addEventListener('click', e => { if (e.target.id === 'sheet' && P().done) closeSheet(); });
  Store.onChange(c => { if (c === 'me' && P().done && sheet?.[0] === 'hello' && !tu?.re) closeSheet(); redraw(); if (Ttl.on && c === 'me') Ttl.draw(); });
  const v = location.hash.slice(1); view = V[v] && v !== 'note' ? v : 'home'; draw(); pill(); if (!Arr.q) Arr.base(); if (Ttl.need(st)) Ttl.open(1); document.body.classList.add('on');
  // 向きを変えたとき。幅が変わったときだけ（キーボードが出ただけでは描きなおさない）
  let ww = innerWidth, wt; addEventListener('resize', () => { if (innerWidth === ww) return; ww = innerWidth; clearTimeout(wt); wt = setTimeout(() => { setTablet(); if (!document.activeElement?.matches('#view input, #view textarea, #view select')) redraw(); }, 150); });
  addEventListener('hashchange', () => { const h = location.hash.slice(1); if (V[h] && h !== view) go(h); });
  addEventListener('pagehide', () => { V[view]?.leave?.(); }); document.addEventListener('visibilitychange', () => { if (document.hidden && view === 'note') { V.note.flush?.(); Ink.save(); } });
  if (st?.view && V[st.view] && st.view !== 'note') go(st.view); if (st?.note && M.notes.has(st.note)) A.open(null, st.note);
  if (st?.sheet && SH[st.sheet[0]] && P().done) { if (st.dr) dr = st.dr; openSheet(st.sheet[0], st.dr ? '' : st.sheet[1], st.vals); }
  AI.init(); const linked = await Promise.race([Store.connect(), new Promise(r => setTimeout(() => r(null), 4000))]);
  // ほかの端末の記録がとどくのを少し待ってから、はじめての画面やふり分けを出す
  const ready = () => linked === false || (Store.synced.me && Store.synced.tasks && Store.synced.days); for (let i = 0; i < 30 && !ready(); i++) await new Promise(r => setTimeout(r, 200));
  if (Ttl.on) Ttl.draw(); await Ttl.p;                       // タイトル画面で「つづきから」をおすまで待つ
  if (!P().done && !Store.demo && !$('#sheet').open) openSheet('hello');
  if (P().done && !Store.demo) { autoReflow(); redraw(); if (WEB) navigator.storage?.persist?.().catch(() => { }); }
  let dd = today(); setInterval(() => { if (today() !== dd) { dd = today(); hsay = null; plan.d = dd; if (!Store.demo) autoReflow(); redraw(); } }, 30000);
}
const hot = window.claude?.hot;
hot?.snapshot?.(() => { V.note.flush?.(); Ink.save(); const vals = {}; $$('#sheet input:not([type=file]):not([type=hidden]),#sheet select,#sheet textarea').forEach(e => { if (e.id) vals[e.id] = /checkbox|radio/.test(e.type) ? e.checked : e.value; }); return { view, note: view === 'note' ? nt.id : null, sheet, vals, dr: sheet?.[0] === 'tform' ? dr : null }; });
hot?.ready ? hot.ready(boot) : boot(hot?.data);
