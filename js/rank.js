// ===== エンブレムと、フワリン学習ランキング =====

// ---- エンブレム ----
// ランキングのもの（s0-1 など）と管理者のものは、うけとると me に e-… として残る。のこりは、記録から計算する
const TIERS = [[1, 'No.1'], [2, 'No.2'], [3, 'No.3'], [10, 'Top10'], [50, 'Top50'], [100, 'Top100'], [500, 'Top500']];
const bestStreak = () => { const gd = Pet().gd || [], l = [...M.days.values()].filter(d => daySec(d.id) >= 60).map(d => d.id).sort(); let b = 0, n = 0, p = ''; for (const d of l) { let ok = !!p; for (let x = p && addD(p, 1), k = 0; ok && x < d; x = addD(x, 1)) if (!(isOff(x) || gd.includes(x)) || ++k > 6) ok = false; n = ok ? n + 1 : 1; b = Math.max(b, n); p = d; } return Math.max(b, adm()?.st || 0); };
const quizN = () => [...M.study.values()].reduce((a, u) => a + (u.h || []).reduce((s, x) => s + (x[2] || 0), 0), 0);
// g：なかま、v：いまの数、z：目標、f：数の見せかた、c：色、i：絵
const ACH = [
  ...[[7, 'st7'], [30, 'st30'], [100, 'st100']].map(([z, id], i) => ({ id, n: `${z}日連続`, g: 'st', z, u: '日', c: ['#ff9a5c', '#f0603f', '#d6336c'][i], i: 'fire', t: `${z}日つづけて勉強する` })),
  ...[[10, 'h10'], [50, 'h50'], [100, 'h100'], [300, 'h300'], [1000, 'h1000']].map(([z, id], i) => ({ id, n: `${z.toLocaleString()}時間`, g: 'h', z, u: '時間', c: ['#5bb8f0', '#3f8fe0', '#3a62d0', '#6a4bd0', '#2a2f86'][i], i: 'clock', t: `勉強した時間が、ぜんぶで${z.toLocaleString()}時間をこえる` })),
  ...[[100, 'q100'], [1000, 'q1000']].map(([z, id], i) => ({ id, n: `${z.toLocaleString()}問`, g: 'q', z, u: '問', c: ['#35b58a', '#14876a'][i], i: 'pen', t: `「問題」を、ぜんぶで${z.toLocaleString()}問とく` })),
  ...[[3776, 'fuji', '富士山', '#6d92c2'], [1e5, 'space', '宇宙', '#1f3f9c'], [430000, 'venus', '金星', '#d59a45'], [750000, 'pluto', '冥王星', '#8f6b8c'], [1500000, 'edge', '宇宙のはて', '#a0487e']].map(([z, id, n, c]) => ({ id, n, g: 'al', z, c, i: 'up', t: `フワリンといっしょに、${n === '宇宙' ? '宇宙の入り口' : n}に着く` })),
  ...[[5, 'bd5'], [10, 'bd10']].map(([z, id], i) => ({ id, n: `なかよし ${RN[z - 1]}`, g: 'bd', z, u: '', c: ['#ff7fa6', '#e0407c'][i], i: 'heart', t: `関係ランクが${RN[z - 1]}になる` }))
];
const ACHV = { st: bestStreak, h: () => Math.floor(totalMin() / 60), q: quizN, al: altitude, bd: () => Math.max(bondRank(), Bond().g || 1) };
const achOf = id => ACH.find(a => a.id === id), embRk = id => /^s(\d+)-(\d+)$/.exec(id || '');
const embName = id => { const r = embRk(id); return r ? `シーズン${r[1]} ${TIERS.find(t => t[0] === +r[2])?.[1] || ''}` : id === 'admin' ? '管理者' : achOf(id)?.n || ''; };
const embOwn = id => M.me.has('e-' + id) || (a => !!a && ACHV[a.g]() >= a.z)(achOf(id));
const embAll = () => [...new Set([...[...M.me.values()].filter(x => x.k === 'emb').sort((a, b) => a.at - b.at).map(x => x.id.slice(2)).filter(embName), ...(() => { const v = {}; return ACH.filter(a => (v[a.g] ??= ACHV[a.g]()) >= a.z).map(a => a.id); })()])];
const embShow = () => (P().em || []).filter(embOwn).slice(0, 5);
const embSvg = (() => {
  const T = (x, y, s, t, c = '#fff') => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${s}" font-weight="900" fill="${c}">${t}</text>`;
  const laurel = c => [-1, 1].map(k => Array.from({ length: 6 }, (_, i) => { const a = (.5 + i * .34) * k, x = 50 + 40 * Math.sin(Math.PI - a), y = 50 - 40 * Math.cos(Math.PI - a); return `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="4.600" ry="9" fill="${c}" transform="rotate(${((Math.PI - a) * 57.3 + 28 * k).toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})"/>`; }).join('')).join('');
  const rib = (t, c, d, tc = '#fff', z = 11) => `<path d="M14 78l12-3v13l-12 5 4-8zM86 78l-12-3v13l12 5-4-8z" fill="${d}"/><path d="M20 74q30 9 60 0v14q-30 9-60 0z" fill="${c}"/>${T(50, 88.5, z, t, tc)}`;
  const G = { fire: '<path d="M50 24q18 14 16 31-1 14-16 16-15-2-16-16 0-9 7-15 1 7 6 8-3-13 3-24z" fill="#fff"/>', clock: '<circle cx="50" cy="48" r="19" fill="#fff"/><path d="M50 36v13l9 6" stroke="var(--k)" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>', pen: '<path d="M33 65l3-13 23-24 11 11-24 23z" fill="#fff"/><path d="M54 33l11 11" stroke="var(--k)" stroke-width="3"/>', up: '<path d="M50 25l20 23H59v20H41V48H30z" fill="#fff"/>', heart: '<path d="M50 69C26 53 27 31 40 30c6 0 9 4 10 8 1-4 4-8 10-8 13 1 14 23-10 39z" fill="#fff"/>' };
  const MD = { 1: ['#ffc93c', '#b97a0c', '#fff0b8', '#e8a317'], 2: ['#cfd9e6', '#7488a3', '#ffffff', '#93a6bf'], 3: ['#e9a06a', '#96562a', '#ffdcc0', '#c97b45'] }, TP = { 10: ['#8a5be0', '#4b2a9c', '#d9c8ff'], 50: ['#3f7fe0', '#1d4a9c', '#c5defc'], 100: ['#2fae8a', '#146b54', '#c2f0e0'], 500: ['#6f8fb8', '#3c5679', '#dce8f6'] };
  return id => {
    const r = embRk(id), a = achOf(id); let s = '';
    if (r && MD[r[2]]) { const [c, d, l, b] = MD[r[2]]; s = `${laurel(c)}<circle cx="50" cy="48" r="29" fill="${d}"/><circle cx="50" cy="46.500" r="28" fill="${c}"/><circle cx="50" cy="46.500" r="22" fill="${l}"/><path d="${star5(50, 47, 21)}" fill="${c}" stroke="${d}" stroke-width="1.500" stroke-linejoin="round"/>${T(50, 55, 21, r[2], d)}${r[2] === '1' ? `<path d="M35 20l3-15 8 8 4-12 4 12 8-8 3 15z" fill="#ffd44d" stroke="${d}" stroke-width="2" stroke-linejoin="round"/>` : ''}${rib(`No.${r[2]}`, b, d)}`; }
    else if (r) { const [c, d, l] = TP[r[2]] || TP[500]; s = `<path d="M50 6l36 14v28q0 24-36 40-36-16-36-40V20z" fill="${d}"/><path d="M50 10l32 12.500V47q0 21-32 36-32-15-32-36V22.500z" fill="${c}"/><path d="M50 10v73q-32-15-32-36V22.500z" fill="#fff" opacity=".12"/><path d="${star5(50, 25, 9)}" fill="#ffd44d"/>${T(50, 47, 13, 'TOP', l)}${T(50, 67, r[2].length > 2 ? 21 : 24, r[2])}${rib(`シーズン${r[1]}`, d, '#0a1230')}`; }
    else if (id === 'admin') s = `<path d="M50 4l12 9 15-2 5 14 13 8-4 15 4 15-13 8-5 14-15-2-12 9-12-9-15 2-5-14-13-8 4-15-4-15 13-8 5-14 15 2z" fill="#ffc93c" stroke="#8a5a05" stroke-width="2" stroke-linejoin="round"/><circle cx="50" cy="47" r="31" fill="#17264f"/><circle cx="50" cy="47" r="27" fill="none" stroke="#ffd44d" stroke-width="1.800"/><g transform="translate(51 53) scale(.33)"><path d="${CLOUD}" fill="#fff"/></g><path d="M37 34l2-13 7 7 4-10 4 10 7-7 2 13z" fill="#ffd44d" stroke="#8a5a05" stroke-width="1.500" stroke-linejoin="round"/><circle cx="45" cy="50" r="2.200" fill="#17264f"/><circle cx="55" cy="50" r="2.200" fill="#17264f"/>${rib('管理者', '#e23a55', '#8e1e2a')}`;
    else if (a) s = `<circle cx="50" cy="50" r="46" fill="${a.c}"/><circle cx="50" cy="50" r="46" fill="#0a1230" opacity=".22"/><circle cx="50" cy="48" r="44" fill="${a.c}"/><circle cx="50" cy="48" r="38" fill="none" stroke="#fff" stroke-width="2" opacity=".55"/><g transform="translate(0 -4)">${G[a.i]}</g>${rib(a.n, '#fff', '#c8d8ea', '#17264f', a.n.length > 6 ? 9 : 11)}`;
    return `<svg class="emb" viewBox="0 0 100 100" aria-hidden="true"${a ? ` style="--k:${a.c}"` : ''}>${s.replace(/(\.\d)00\b/g, '$1')}</svg>`;
  };
})();

// ---- ランキング：相手は全員Bot ----
// Botの点は、日にちとBotの番号だけで決まる。どの端末で見ても同じで、きみの点に合わせて変わったりはしない
const SEASON = { n: 0, a: '2026-12-30', z: '2027-01-08' }, BOTN = 999, RWAIT = 10;     // RWAIT：終わってから、結果がとどくまで（分）
const seaAt = (d, m = 0) => +toD(d) + m * 6e4, seaEnd = () => seaAt(addD(SEASON.z, 1)), seaDays = () => Array.from({ length: diffD(SEASON.a, SEASON.z) + 1 }, (_, i) => addD(SEASON.a, i));
const seaSt = (n = adm()?.se || Date.now()) => typeof n === 'string' ? n : n < seaAt(SEASON.a) ? 'pre' : n < seaEnd() ? 'on' : n < seaEnd() + RWAIT * 6e4 ? 'sum' : 'end';      // pre：始まる前、on：開催中、sum：集計中、end：結果発表
// Botの名前：いろいろな形をまぜる。同じ言葉で始まる名前は、少しだけにする
const botNames = g => {
  const S = t => t.split(','), mix = l => { for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(g() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
  const W = S('ペンギン,こぐま,ひつじ,らっこ,ハムスター,ふくろう,きつね,たぬき,うさぎ,いるか,カピバラ,こねこ,しばいぬ,りす,パンダ,かめ,あざらし,ひよこ,もぐら,くじら,すずめ,コアラ,やぎ,かわうそ,ドーナツ,おにぎり,プリン,メロンパン,たいやき,だいふく,みかん,とうふ,たこやき,からあげ,きのこ,サボテン,ロボット,キリン,ぞう,ラマ,アルパカ,カエル,クラゲ,タコ,ハリネズミ,モモンガ,ビーバー,ポニー,かもめ,つばめ');
  // 前の言葉1つにつき n こずつ、うしろの言葉をくじで選ぶ
  const pair = (a, b, n) => S(a).flatMap(x => mix([...b]).slice(0, n).map(y => x + y));
  const l = [
    ...pair('ねむい,もちもち,のんびり,はらぺこ,まじめな,ごきげん,しずかな,すばやい,よふかし,おっとり,わくわく,ひらめき,こつこつ,まんまる,てくてく,ほんきの,さすらいの,はりきり,すやすや,ぐんぐん,ちいさな,おおきな,まいごの,ひみつの,はやおき,うたう,おどる,空とぶ,走る,旅する,かしこい,くいしんぼ,てれやの,ゆうかんな,きまぐれ,ひるねの,まよなかの,ふしぎな,あおい,みどりの,きんいろ,めがねの,ぼうしの,ひげの,さむがり,あつがり,うっかり,しっかり,ちゃっかり,のっぽの,あわてんぼ,なぞの,むてきの,となりの,いつもの', W, 8),
    ...pair('図書室の,理科室の,音楽室の,屋上の,駅前の,公園の,月うらの,海辺の,森の,雪国の,南の島の,砂漠の,雲の上の,屋根うらの,本だなの,こたつの,窓ぎわの,放課後の,夏休みの,日曜日の,雨の日の,朝いちの,夕やけの,星空の,山の上の,川べりの,校庭の,バス停の', W, 8),
    ...pair('もち,まめ,くま,ねこ,いぬ,とり,ごま,あんこ,わさび,どんぐり,たんぽぽ,カステラ,ポテト,くも,ほし,にじ,えんぴつ,消しゴム,じしゃく,そろばん,やかん,スリッパ,まくら,カレー,うどん,ラムネ,ゼリー,チーズ,トマト,きゅうり', S('まる,すけ,隊長,博士,部長,2号,大王,名人,仙人,忍者,船長,見習い,店長,ファン,探検隊,マスター,研究所,日和'), 7),
    ...pair('mochi,neko,panda,mikan,purin,kuma,usagi,ramune,kapi,soda,melon,poko,pon,fuwa,tofu,maru,koala,latte,cocoa,penguin,kame,hiyoko,rakko,tanuki,udon', S('3,5,7,10,11,12,22,23,24,27,31,33,37,50,55,64,77,99,_01,_08,_15,_21,_30,100,101,123,314,365,777'), 6),
    ...S('わたあめ,べっこうあめ,みたらし,ところてん,くずもち,かしわもち,さくらもち,いちご大福,きんつば,どらやき,カスタード,シュークリーム,マカロン,エクレア,バームクーヘン,ホットケーキ,クロワッサン,あんパン,カレーパン,チョココロネ,焼きいも,とうもろこし,えだまめ,たけのこ,れんこん,だしまき卵,みそ汁,肉まん,ぎょうざ,しゅうまい,ちくわ,はんぺん,こんにゃく,ナポリタン,オムライス,グラタン,ひこうき雲,入道雲,うろこ雲,こもれび,ゆうだち,にわか雨,つむじ風,そよかぜ,しんきろう,オーロラ,流れ星,ほうき星,三日月,満月,一番星,天の川,春一番,かざぐるま,風りん,線香花火,雪だるま,かまくら,紙ひこうき,竹とんぼ,おりづる,ビー玉,シャボン玉,けん玉,すごろく,方眼紙,三角定規,分度器,コンパス,ふせん,赤シート,蛍光ペン,ふでばこ,ルーズリーフ,地球儀,けんび鏡,試験管,ビーカー,メトロノーム,リコーダー,タンバリン,カスタネット,ゆたんぽ,ざぶとん,のれん,灯台,ふみきり,各駅停車,始発電車,観覧車,気球,潜水艦,望遠鏡,羅針盤,トランポリン,プラネタリウム,まつぼっくり,ひまわり,あさがお,クローバー,ねこじゃらし,きんもくせい,ダンゴムシ,カブトムシ,てんとう虫,ほたる,トンボ'),
    ...S('あと5分だけ,めざせ満点,消しゴムどこ,早起きできた,ねむくない,おやつは後で,計算まちがえた,今日はここまで,もう一問だけ,単語おぼえた,古文がすき,数学と友だち,英語はまかせて,理科室に住みたい,朝型になりたい,寝ても覚めても,コツコツ貯金,一歩ずつ,まだいける,ラスト一問,見直しだいじ,途中式は書く,単位わすれた,漢字がんばる,月曜がんばる,ねこ飼いたい,おなかすいた,お茶どうぞ,深呼吸して,字はていねいに,公式わすれた,筆算は得意,地図帳すき,音読まいにち,休けい中,本気だす日,充電100%,スマホは別室,机かたづけた,カレーの日,晴れたらいいな,冬はこたつ,夏までに,春よこい,合格するぞ,目標は高く,ただいま勉強中,集中モード,二度寝はしない,ゆっくり急げ,ここからが本番,質問あります,たぶん正解,暗算が武器,赤ペンなくした,プリント山もり,宿題おわった,部活のあとで,帰ったらやる,三日坊主卒業,七転び八起き,石の上にも3年')
  ];
  return mix([...new Set(l)]).slice(0, BOTN);
};
const Bots = {
  l: null,
  make() {
    const R = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }, q = R(20261230 + SEASON.n), y = R(3008 + SEASON.n), D = seaDays().length;
    // さいごの点のめやす（順位：点）。1分で1点
    const C = [[1, 4950], [3, 4600], [10, 3900], [50, 2900], [100, 2300], [200, 1650], [350, 1080], [500, 660], [750, 230], [999, 20]], top = r => { let i = 1; while (r > C[i][0]) i++; const [a, x] = C[i - 1], [b, y] = C[i]; return x + (y - x) * Math.log(r / a) / Math.log(b / a); };
    for (let i = 1; i < 1024; i++) q();      // 名前の作り方を変えても、点が変わらないように、使っていた分だけ進める
    const g = R(777 + SEASON.n), nm = botNames(g);
    this.l = Array.from({ length: BOTN }, (_, i) => {
      const s = top(i + 1) * (.96 + q() * .08), k = i < 60 ? .3 : i < 300 ? .6 : 1, w = Array.from({ length: D }, () => q() < (i < 60 ? 0 : i < 300 ? .06 : .24) ? 0 : 1 - k / 2 + q() * k), t = w.reduce((a, b) => a + b, 0) || 1, x0 = q(), x1 = q(), ic = FACES[Math.floor(q() * 16)], d = w.map(x => Math.round(s * x / t));
      // Botが勉強するのは、朝8時ごろから夜中の3時まで（3時〜8時は、みんな寝ている）。o：0時をすぎても勉強する時間（分）、m：その日の点のうち夜中に取る分。1分に1点より速くはならないようにする
      const o = y() < (i < 300 ? .6 : .4) ? 180 - Math.round(150 * y() ** 2) : 0, m = o ? d.map(v => Math.min(Math.round(v * (.12 + .16 * x1)), Math.floor(o * .8))) : d.map(() => 0), len = Math.max(...d) / .8;
      let a = 480 + (i < 60 ? 60 : 480) * x0 ** 1.4, z = o ? 1440 : Math.min(1430, i < 60 ? 1350 + 80 * x1 : a + 180 + 480 * x1); if (z - a < len) { z = Math.min(1440, a + len); a = Math.max(480, z - len); }
      return { n: nm[i], k: g(), ic, a, z, o, m, d };
    });
  },
  // その時刻までの点。0時から夜中の分、朝からその日の残りの分が、少しずつふえる
  pts(b, now) {
    let p = 0; const ds = this.ds ||= seaDays().map(d => seaAt(d));
    for (let i = 0; i < ds.length; i++) { const t = (now - ds[i]) / 6e4; if (t <= 0) break; p += t >= b.z ? b.d[i] : (b.o ? Math.floor(b.m[i] * Math.min(1, t / b.o)) : 0) + (t <= b.a ? 0 : Math.floor((b.d[i] - b.m[i]) * (t - b.a) / (b.z - b.a))); }
    return p;
  }
};
const myPts = () => { let s = 0; for (const d of seaDays()) s += Math.min(86400, daySec(d)); return Math.floor(s / 60); };
// いまの順位表（1分に1回だけ計算する）。同じ点なら、きみが上。Botどうしは、名前の順ではなくばらばらにならべる
let rkC = null;
const ranking = (now = Date.now()) => {
  now = Math.min(now, seaEnd()); const tr = adm()?.rk || 0, k = Math.floor(now / 6e4) + '|' + (tr ? 'r' + tr : myPts()); let me = tr ? 0 : myPts(); if (rkC?.k === k) return rkC; if (!Bots.l) Bots.make();
  const l = Bots.l.map(b => ({ n: b.n, k: b.k, ic: b.ic, p: Bots.pts(b, now) })); if (!tr) l.push({ me: 1, p: me }); l.sort((a, b) => b.p - a.p || (b.me || 0) - (a.me || 0) || a.k - b.k); if (tr) { me = Math.max(1, l[tr - 1]?.p ?? l.at(-1).p - 1); l.splice(tr - 1, 0, { me: 1, p: me }); l.slice(0, tr - 1).forEach(x => x.p = Math.max(x.p, me)); } return rkC = { k, l, me, r: l.findIndex(x => x.me) + 1 };
};
const tierOf = r => TIERS.find(t => r <= t[0]);
const rkc = { t: 'me', n: 50 };
const rkRow = (x, i) => `<li class="${x.me ? 'me' : ''}${i < 3 ? ' r' + (i + 1) : ''}"><b>${i + 1}</b>${x.me ? avatar() : `<span class="av"><img src="${face(x.ic)}" alt="" width="320" height="320" loading="lazy"></span>`}<span>${x.me ? `${esc(P().name || 'きみ')}<em>きみ</em>` : `${x.n}<small>Bot</small>`}</span><i>${x.p.toLocaleString()}<small>pt</small></i></li>`;
V.rank = {
  tab: 'home',
  html() {
    const st = seaSt(), R = ranking(), t = tierOf(R.r), up = R.l[R.r - 2], ntc = M.me.get('n-s' + SEASON.n), left = Math.max(0, seaEnd() - Date.now()), d = Math.floor(left / 864e5), h = Math.floor(left / 36e5) % 24, nx = [...TIERS].reverse().find(x => x[0] < R.r), nd = nx && R.l[nx[0] - 1].p - R.me;
    const own = R.me ? `<b class="rkn">${R.r}<small>位</small></b>` : '<b class="rkn no">—</b>';
    const say = st === 'pre' ? `${mdw(SEASON.a)}の0時に、スタートするよ。` : st === 'sum' ? `シーズン${SEASON.n}は終わり！ いま、集計しているよ。<br>結果は、0時${RWAIT}分ごろ「お知らせボックス」に届くよ。` : st === 'end' ? `シーズン${SEASON.n}は終わったよ。おつかれさま！` : !R.me ? '勉強を1分はかると、参加できるよ。' : R.r === 1 ? 'いま、いちばん上！ このまま走りぬけよう。' : `${up && up.p > R.me ? `あと<b>${(up.p - R.me).toLocaleString()}pt</b>で${R.r - 1}位。` : ''}${nx && R.r > 4 ? `${nx[1]}まで、あと<b>${Math.max(1, nd).toLocaleString()}pt</b>だよ。` : ''}`;
    const list = rkc.t === 'me' ? R.l.slice(Math.max(0, R.r - 4), R.r + 3).map((x, i) => rkRow(x, Math.max(0, R.r - 4) + i)).join('') : R.l.slice(0, rkc.n).map(rkRow).join('');
    return `<header class="hd rkh">${ibtn('go:home', 'ホームへ', 'left')}<h1 class="vh">フワリン学習ランキング</h1></header><div class="rkl"><img src="img/ranking.webp" alt="フワリン学習ランキング" width="900" height="654"></div>
    <p class="rks"><b>シーズン${SEASON.n}</b><span>${md(SEASON.a)}〜${md(SEASON.z)}</span>${st === 'on' ? `<span class="lf">のこり${d ? `${d}日` : ''}${h}時間</span>` : `<span class="lf">${{ pre: 'もうすぐ', sum: '集計中', end: '終わり' }[st]}</span>`}</p>
    <div class="two"><div><section class="rkm">${avatar('lg')}<div><small>${st === 'end' || st === 'sum' ? 'さいごの順位' : 'きみの順位'}</small>${own}</div><p class="rkp"><b>${R.me.toLocaleString()}</b>pt</p><p class="rkt">${say}</p>${ntc && !ntc.got && ntc.em ? btn('box:news', 'お知らせボックスを見る', 'bell', 'pri') : st === 'on' ? btn('go:timer', '勉強をはじめる', 'play', 'pri') : ''}</section>
    <h2>もらえるエンブレム</h2><ul class="rke">${TIERS.map(([n, l]) => `<li class="${st !== 'pre' && R.me && t && t[0] === n ? 'on' : ''}">${embSvg(`s${SEASON.n}-${n}`)}<small>${l}</small></li>`).join('')}</ul>
    <div class="folds">${fold('rkr', 'ルール', '1分勉強で、1pt', `<ul class="dots2"><li><b>戦う相手は、全員Bot（コンピューター）です。</b>ほかの人の名前や点が、出ることはありません。</li><li>Botが勉強するのは、朝8時ごろから夜中の3時まで。そのあいだ、順位が動きます。</li><li>勉強1分で、1pt。タイマー・本番タイマー・問題・カードなど、記録に残った時間がぜんぶ入ります。</li><li>ブーストメーターを使っても、ランキングの点は変わりません。</li><li>期間は、${mdw(SEASON.a)}の0時から${mdw(SEASON.z)}の24時まで。終わってから${RWAIT}分後に、順位のエンブレムが「お知らせボックス」に届きます。</li><li>エンブレムは、いちばん上のものを1つもらえます。プロフィールにかざれます。</li></ul>`)}</div></div>
    <div><div class="h2r rkq"><h2>順位表</h2>${seg('rkt', rkc.t, [['me', '自分のまわり'], ['top', 'トップ']])}</div>${st === 'pre' ? '<p class="mut">スタートすると、ここに出るよ。</p>' : `<ol class="rko">${list}</ol>${rkc.t === 'top' && rkc.n < R.l.length ? `<div class="act c">${btn('rkmore', 'もっと見る', '')}</div>` : ''}<p class="mut">ぜんぶで${(BOTN + 1).toLocaleString()}人（きみと、Bot ${BOTN}）</p>`}</div></div>`;
  },
  init() { clearInterval(rkc.z); rkc.z = setInterval(() => { if (view === 'rank' && !document.hidden && rkC && rkC.k.split('|')[0] !== String(Math.floor(Math.min(Date.now(), seaEnd()) / 6e4))) redraw(); }, 5000); }, leave() { clearInterval(rkc.z); }
};
A.rkt = (e, t) => { rkc.t = t; rkc.n = 50; draw('^', '.rko'); }; A.rkmore = () => { rkc.n += 50; draw(); };
// 終わって10分たったら、結果をお知らせボックスへ（1回だけ）
const seaDone = () => {
  if (adm() || seaSt() !== 'end' || sent('n-s' + SEASON.n) || Store.demo) return; const R = ranking(); if (R.me) seaNote('s' + SEASON.n, R, seaEnd() + RWAIT * 6e4);
};
const seaNote = (id, R, at) => {
  const t = tierOf(R.r); notice(id, `ランキング シーズン${SEASON.n}の結果`, `きみの順位は、${R.r}位（${R.me.toLocaleString()}pt）でした。\n${t ? `${t[1]}のエンブレムを、どうぞ！ プロフィールにかざれるよ。` : 'さいごまで、おつかれさま！ 次のシーズンも、いっしょにがんばろう。'}`, { at, ic: 'trophy', ...(t ? { em: `s${SEASON.n}-${t[0]}` } : {}) }); if (P().done && !document.hidden) toast('ランキングの結果が、お知らせボックスに届いたよ');
};
const giveEmb = id => { if (!M.me.has('e-' + id)) Store.put('me', { id: 'e-' + id, k: 'emb', at: Date.now() }); };
A.getem = (e, id) => { const n = M.me.get(id); if (!n?.em) return; giveEmb(n.em); Store.put('me', { ...n, rd: 1, got: 1 }); openSheet('gotem', n.em); Snd.say('sparkle', .2); };
SH.gotem = id => { const l = P().em || [], on = l.includes(id); return { title: 'エンブレムをもらったよ！', cls: 'buy got', html: `<div class="byb"><div class="gfb emx">${embSvg(id)}${spks(12, 30, 60)}</div><h3>${embName(id)}</h3><p class="byq">${on ? 'プロフィールに、かざっているよ。' : 'プロフィールに、かざる？'}</p></div><div class="act c">${btn('close', on ? 'とじる' : 'あとで')}${on ? '' : l.filter(embOwn).length < 5 ? btn('emon:' + id, 'かざる', '', 'pri big') : btn('sheet:emset', 'えらびなおす', '', 'pri big')}</div>` }; };
