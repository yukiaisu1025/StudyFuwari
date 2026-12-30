// ===== 管理者モード（動きを確かめるための画面。コードを入力すると使える） =====
// コインを無制限にしたり、関係ランク・高さ・ランキングなどを動かしたりできる。
// はじめたときの品・コイン・ランク・お知らせを取っておいて、終わるときに、ぜんぶもとにもどす。勉強の記録や予定には、さわらない。
//   me の adm：{ ok：コードを入力した, on：動いている, co：コイン（inf 無制限・zero 0・'' ふつう）, bx：関係ランクにたす点, xm：たす勉強時間（分）,
//     st：連続の日数, se：ランキングの時期, rk：ランキングの順位, sv：はじめたときのもの（文字にしたもの） }
const admGame = d => d.id === 'pet' || d.id === 'bond' || ['gift', 'note', 'emb'].includes(d.k);
const admSet = o => Store.put('me', { ...M.me.get('adm'), ...o });
const admOn = () => {
  if (!adm()) { const p = P(); Store.put('me', { id: 'adm', ok: 1, on: 1, co: 'inf', bx: 0, xm: 0, st: null, se: '', rk: 0, sv: JSON.stringify({ l: [...M.me.values()].filter(admGame), em: p.em, ar: p.ar }) }); }
  go('adm'); toast('管理者モードをはじめたよ');
};
// はじめる前の me の中身。ひらいた日の印だけは、テスト中の分も残す（関係ランクが下がらないように）
const admBase = () => {
  const a = adm(), me = [...M.me.values()].filter(d => d.id !== 'adm'); if (!a) return me; const { l, em, ar } = JSON.parse(a.sv), lg = Bond().lg;
  if (lg && !l.some(d => d.id === 'bond')) l.push({ id: 'bond' });
  return [...me.filter(d => !admGame(d)).map(d => d.id === 'profile' ? (({ em: _, ar: __, ...r }) => ({ ...r, ...(em && { em }), ...(ar != null && { ar }) }))(d) : d), ...l.map(d => d.id === 'bond' && lg ? { ...d, lg } : d)];
};
const admBack = () => {
  if (!adm()) return; const l = admBase().map(clone), id = new Set(l.map(d => d.id)); Store.put('me', { id: 'adm', ok: 1, on: 0 }, true);
  for (const d of [...M.me.values()]) if (admGame(d) && !id.has(d.id)) Store.del('me', d.id);
  l.filter(d => admGame(d) || d.id === 'profile').forEach(d => Store.put('me', d, true)); Arr.base(); Mo.alt = null; hsay = null; Store.emit('me');
};
// どの画面でも、動いているあいだは左下に札を出す
const admTag = () => {
  let e = $('#admt'); const on = !!adm() && view !== 'adm'; if (!e) { if (!on) return; e = document.createElement('button'); e.type = 'button'; e.id = 'admt'; e.dataset.a = 'go:adm'; e.innerHTML = `${ic('gear')}<span>管理者モード</span>`; $('#pill').before(e); } e.hidden = !on;
};

// ---- 画面 ----
V.adm = {
  tab: 'home', still: () => document.activeElement?.tagName === 'SELECT',
  html() {
    const a = adm(), hd = `<header class="hd">${ibtn('go:config', '設定へ', 'left')}<h1>管理者モード</h1></header>`;
    if (!M.me.get('adm')?.ok) return hd + empty('question', 'コードを入力すると、使えるよ。', `<div class="act c">${btn('sheet:code', 'コードを入力', 'key', 'pri')}</div>`);
    if (!a) return `${hd}<p class="mut">コインや関係ランクなどを動かして、アプリの動きを確かめるための画面です。</p><div class="act l">${btn('admon', '管理者モードをはじめる', 'play', 'pri big')}${btn('admdel', '管理者モードを消す', 'trash')}</div>`;
    const x = bondPt(), r = bondRank(x), al = altitude(), lm = lastMark(al), nx = nextMark(al), m = totalMin(), R = ranking(), st = seaSt(), row = (t, now, body) => `<section class="ads"><h2>${t}</h2><p class="adn">${now}</p>${body}</section>`;
    return `${hd}<div class="note"><p>テストで変わったものは、終わるときに、はじめる前にもどります。勉強の記録と予定には、さわりません。</p>${btn('sheet:admend', 'テストを終える', 'check', 'pri')}</div><div class="two"><div>
    ${row('コイン', `いま <b>${a.co === 'inf' ? '無制限' : points().toLocaleString()}</b>`, `${seg('admco', a.co, [['inf', '無制限'], ['zero', '0'], ['', 'ふつう']])}<div class="act l">${btn('shop', 'ショップへ', 'bag')}</div>`)}
    ${row('フワリンとの関係ランク', `いま <b>${RN[r - 1]}</b>「${BN[r - 1]}」 ${x.toLocaleString()}ポイント`, `<div class="adr" role="group" aria-label="関係ランク">${RN.map((n, i) => `<button type="button" data-a="admbd:${BP[i]}" aria-pressed="${r === i + 1}" aria-label="ランク${n}にする">${heart(i + 1)}</button>`).join('')}</div>${admStep('admbp', [-100, -10, 10, 100], 'ポイント')}<p class="mut">上げると、お知らせとごほうびも届きます。下げてから上げると、もう一度もらえます。</p><div class="act l">${btn('sheet:bond', '関係ランクを見る', 'heart')}${btn('admsn', 'おやつの回数を0に', 'undo')}</div>`)}
    ${row('高さ', `いま <b>${altL(al)}</b><span>（${lm.n}${nx ? '' : '・いちばん遠く'}）</span>`, `<div class="adf"><select id="admal" aria-label="行く場所">${opt(MARKS.map(k => [k.m, `${k.n}${k.m ? `（${altTxt(k.m)}）` : ''}`]), lm.m)}</select>${btn('admgo', 'ここへ行く', '', 'pri')}</div><div class="act l">${nx ? btn('admal:' + nx.m, `次の「${nx.n}」へ`, 'up') : ''}${lm.m ? btn('arv:' + lm.m, '到着を見る', 'play') : ''}</div>`)}
    ${row('レベルと、勉強した時間', `いま レベル<b>${lvOf(m)}</b>・ぜんぶで${hm(m)}`, `${admStep('admxm', [60, 600, 6000], '時間', 60)}${a.xm ? `<div class="act l">${btn('admxm:0', 'たした時間を0に', 'undo')}</div>` : ''}<p class="mut">高さもいっしょに上がります。グラフやランキングには、入りません。</p>`)}
    </div><div>
    ${row('連続の日数', `いま <b>${streak()}</b>日`, chips('admst', [['', '本当の数'], [0, '0日'], [1, '1日'], [7, '7日'], [30, '30日'], [100, '100日'], [365, '365日']], v => String(a.st ?? '') === String(v)))}
    ${row('ランキング', `いま <b>${{ pre: 'はじまる前', on: '開催中', sum: '集計中', end: '終わったあと' }[st]}</b>・${R.me ? `${R.r}位（${R.me.toLocaleString()}pt）` : 'まだ参加していない'}`, `<h3>時期</h3>${chips('admse', [['', '本当の時期'], ['pre', 'はじまる前'], ['on', '開催中'], ['sum', '集計中'], ['end', '終わったあと']], v => a.se === v)}<h3>順位</h3>${chips('admrk', [[0, '本当の順位'], ...[1, 2, 3, 10, 50, 100, 500, 1000].map(n => [n, `${n.toLocaleString()}位`])], v => a.rk === v)}<div class="act l">${btn('go:rank', 'ランキングを見る', 'trophy')}${btn('admres', '結果のお知らせを届ける', 'bell')}</div>`)}
    ${row('品・プレゼント・エンブレム', `ボックスに <b>${boxN()}</b>こ`, `<div class="adb">${btn('admgv:use', '使うアイテムを、10こずつもらう', 'plus')}${btn('admgv:own', '着がえ・部屋・わくを、ぜんぶもらう', 'plus')}${btn('admgv:emb', 'エンブレムを、ぜんぶもらう', 'medal')}${btn('admgv:gift', 'プレゼントを、3こ届ける', 'gift')}${btn('admgv:note', 'お知らせを、1つ届ける', 'bell')}${btn('admgv:none', '品を、はじめての状態にする', 'undo')}</div>`)}
    </div></div>`;
  }
};
// −100・−10・＋10・＋100 のボタン（k：見せるときに割る数）
const admStep = (a, l, u, k = 1) => `<div class="adp" role="group">${l.map(n => `<button type="button" data-a="${a}:${n}">${n > 0 ? '＋' : '−'}${Math.abs(n / k)}</button>`).join('')}<span>${u}</span></div>`;
SH.admend = () => ({ title: 'テストを終えますか？', html: `<p>コイン・品・関係ランク・高さ・エンブレム・お知らせを、管理者モードをはじめる前にもどします。</p><p class="mut">テスト中にタイマーなどで記録した勉強は、そのまま残ります。</p><div class="act">${btn('close', 'つづける')}${btn('admend', '終えて、もとにもどす', '', 'pri big')}</div>` });
A.admon = admOn; A.admend = () => { closeSheet(); admBack(); go('config'); toast('はじめる前の状態に、もどしたよ'); };
A.admdel = () => { if (adm()) return; Store.del('me', 'adm'); go('config'); toast('管理者モードを消したよ。使うときは、コードを入力してね'); };
A.admco = (e, v) => admSet({ co: v });
// 関係ランク：下げたときは、その上のごほうびを「まだ」にもどす。知らせるのは、ふだんと同じ bondSee
const admBond = v => {
  if (!adm()) return; const o = bondRank(); admSet({ bx: Math.max(0, Math.min(9999, v)) - bondPt0() }); const r = bondRank();
  if (r < o) { for (let k = r + 1; k <= 10; k++) for (const i of ['g-bd' + k, 'n-bu' + k]) if (M.me.has(i)) Store.del('me', i); setBond({ r: o, g: r }, true); } bondSee.on = 1; bondSee();
};
A.admbd = (e, v) => admBond(+v); A.admbp = (e, v) => admBond(bondPt() + +v);
A.admsn = () => { const b = clone(Bond()); if (b.sn) delete b.sn[today()]; const x = bondPt(); Store.put('me', b, true); admSet({ bx: x - bondPt0() }); toast('今日のおやつを、またあげられるよ'); };
// 高さ：のぼったときは、到着のカットインも出す
const admAlt = m => {
  if (!adm()) return; const o = altitude(), q = clone(Pet()); q.sk = (q.sk || 0) + m - o; document.activeElement?.blur(); Store.put('me', q, true); setP({ ar: 0 });
  if (m > o) { Arr.top = lastMark(Math.min(o, m - 1)).m; Arr.pass(Math.min(o, m - 1)); } else Arr.base(); toast(m ? `${lastMark(m).n}に来たよ` : '地上にもどったよ');
};
A.admgo = () => admAlt(+$('#admal').value); A.admal = (e, v) => admAlt(+v);
A.admxm = (e, v) => { const o = altitude(); admSet({ xm: +v ? adm().xm + +v : 0 }); if (altitude() > o) Arr.pass(o); else Arr.base(); };
A.admst = (e, v) => admSet({ st: v === '' ? null : +v }); A.admse = (e, v) => admSet({ se: v }); A.admrk = (e, v) => admSet({ rk: +v });
A.admres = () => { const R = ranking(); if (!R.me) { toast('先に、順位をえらんでね'); return; } seaNote('admr' + uid(), R, Date.now()); toast('お知らせボックスに届いたよ'); };
A.admgv = (e, k) => {
  if (!adm()) return; const q = clone(Pet()), use = GOODS.filter(i => i.k === 'use');
  if (k === 'use') { use.forEach(i => q.bag[i.id] = (q.bag[i.id] || 0) + 10); Store.put('me', q); toast(`アイテム${use.length}種類を、10こずつもらったよ`); }
  if (k === 'own') { const l = [...ITEMS, ...GOODS.filter(isFr)].map(i => i.id); q.own = [...new Set([...q.own, ...l])]; Store.put('me', q); toast(`${l.length}この品を、もらったよ`); }
  if (k === 'emb') { [...TIERS.map(([n]) => `s${SEASON.n}-${n}`), ...ACH.map(a => a.id)].forEach(id => { if (!M.me.has('e-' + id)) Store.put('me', { id: 'e-' + id, k: 'emb', at: Date.now() }, true); }); Store.emit('me'); toast('エンブレムを、ぜんぶもらったよ'); }
  if (k === 'gift') { ['candy', 'boost1', 'guard'].forEach(i => gift(i, '管理者モードのテスト')); toast('プレゼントボックスに届いたよ'); }
  if (k === 'note') { notice('admt' + uid(), 'テストのお知らせ', '管理者モードから届いた、テストのお知らせだよ。\nここをおすと、プレゼントボックスがひらくよ。', { ic: 'bell', go: ['box:gift', 'プレゼントボックスを見る'] }); toast('お知らせボックスに届いたよ'); }
  if (k === 'none') { gifts().forEach(g => Store.del('me', g.id)); const z = PET0(); Store.put('me', { ...q, own: z.own, wear: z.wear, room: z.room, bag: {}, bo: [], p2: [], tb: [], gd: [], fr: '', wx: null }); toast('はじめての状態にしたよ'); }
};
