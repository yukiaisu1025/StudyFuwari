// ===== ショップ・アイテム・プレゼントボックス・お知らせボックス =====
// 手に入れた品は、いったんプレゼントボックスに届き、うけとると使えるようになる。
// 保存（どれも me の中。端末をまたいでもまざるように、1つずつ別の文書にする）
//   g-…：届いているプレゼント { k:'gift', it:品のid, n:数, from:だれから, at }
//   n-…：お知らせ { k:'note', t, b, at, rd:読んだ, em:エンブレムのid, got:うけとった }

const RN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];       // 関係ランクの数字（me.js）
// ---- 使うアイテムと、プロフィールのわく ----
const GOODS = [
  { id: 'boost1', k: 'use', name: 'ブーストメーター 1\u2060日', p: 60, d: '使った日は、のぼる速さが2倍。勉強1分で、10mが<b>20m</b>になるよ。', ok: '今日は2倍！' },
  { id: 'boost7', k: 'use', name: 'ブーストメーター 1\u2060週\u2060間', p: 300, d: '7日のあいだ、のぼる速さが2倍。7日ぶんが、<b>5日ぶんのねだん</b>だよ。', tag: '2日ぶんおトク' },
  { id: 'jump', k: 'use', name: 'ジャンプ台', p: 80, d: 'その場でぴょーんと、勉強<b>50分ぶん</b>（500m）とびあがる。' },
  { id: 'skip', k: 'use', name: 'スキップパス', p: 3000, d: '次の目じるしまで、<b>1か所まるごと</b>ひとっとび。どんなに遠くても、すぐに着くよ。', tag: 'とくべつ' },
  { id: 'pt2', k: 'use', name: 'ポイント2倍券', p: 90, d: '使った日は、勉強1分で<b>2ポイント</b>。90分より長く勉強する日に、おトクだよ。' },
  { id: 'guard', k: 'use', name: '連続のおまもり', p: 150, d: '勉強できない日があっても、連続の日数を<b>1日ぶん守る</b>。持っているだけで、自動ではたらくよ。', auto: 1 },
  { id: 'candy', k: 'use', name: 'くもわたあめ', p: 50, d: 'フワリンのおやつ。関係ランクのポイントが<b>15</b>ふえる。', bd: 15 },
  { id: 'cake', k: 'use', name: '星のケーキ', p: 150, d: 'フワリンの大好物。関係ランクのポイントが<b>50</b>ふえる。', bd: 50 },
  { id: 'fr-cloud', k: 'fr', name: 'くものわく', p: 200 }, { id: 'fr-star', k: 'fr', name: '星のわく', p: 300 }, { id: 'fr-rainbow', k: 'fr', name: 'にじのわく', p: 500 }, { id: 'fr-gold', k: 'fr', name: '金のわく', p: 900 },
  { id: 'fr-heart', k: 'fr', name: 'ハートのわく', p: 0, nb: '関係ランク V でもらえる' }
];
// 絵（100×100）。わくは、まん中（半径38くらい）をあけておく
const GART = (() => {
  const st = (x, y, r, a = 0) => star5(x, y, r, a), ring = (n, f) => Array.from({ length: n }, (_, i) => { const t = i / n * 6.2832; return f(50 + 44 * Math.sin(t), 50 - 44 * Math.cos(t), i, t * 57.2958); }).join('');
  const meter = (c1, c2, t) => `<path d="M14 66a36 36 0 0 1 72 0z" fill="#fff" stroke="#2f4f86" stroke-width="4" stroke-linejoin="round"/><path d="M22 63a28 28 0 0 1 17-23l6 14a13 13 0 0 0-8 9z" fill="#8fd2ff"/><path d="M41 39a28 28 0 0 1 18 0l-5 14a13 13 0 0 0-8 0z" fill="#ffd44d"/><path d="M61 40a28 28 0 0 1 17 23H63a13 13 0 0 0-8-9z" fill="${c1}"/><path d="M50 62L68 42" stroke="#2f4f86" stroke-width="5" stroke-linecap="round"/><circle cx="50" cy="63" r="6" fill="#2f4f86"/><rect x="22" y="70" width="56" height="21" rx="10.500" fill="${c2}"/><text x="50" y="86" text-anchor="middle" font-size="15" font-weight="900" fill="#fff">${t}</text><path d="M80 12l-9 15h7l-4 13 13-17h-7l5-11z" fill="#ffd44d" stroke="#c98a12" stroke-width="1.800" stroke-linejoin="round"/>`;
  return {
    boost1: meter('#ff8a5c', '#2f7fe0', '1日'), boost7: meter('#ff5a70', '#d6457c', '7日'),
    jump: `<ellipse cx="50" cy="86" rx="38" ry="6" fill="#0a1230" opacity=".12"/><path d="M22 68l6 18M78 68l-6 18M50 72v14" stroke="#7f98bb" stroke-width="5" stroke-linecap="round"/><ellipse cx="50" cy="66" rx="37" ry="11" fill="#2f7fe0"/><ellipse cx="50" cy="63.500" rx="30" ry="7.500" fill="#8fd2ff"/><path d="M50 8l18 20H58v22H42V28H32z" fill="#ffd44d" stroke="#c98a12" stroke-width="2.500" stroke-linejoin="round"/>`,
    skip: `<g transform="rotate(-10 50 50)"><path d="M10 28h80v13a9 9 0 0 0 0 18v13H10V59a9 9 0 0 0 0-18z" fill="#7a5be0" stroke="#3f2a96" stroke-width="3" stroke-linejoin="round"/><path d="M70 32v36" stroke="#cdbfff" stroke-width="2.500" stroke-dasharray="3 5" stroke-linecap="round"/><path d="M24 39l12 11-12 11zM39 39l12 11-12 11zM54 39h5v22h-5z" fill="#fff"/><path d="${st(81, 50, 7)}" fill="#ffd44d"/></g>`,
    pt2: `<g transform="rotate(8 50 50)"><path d="M10 28h80v13a9 9 0 0 0 0 18v13H10V59a9 9 0 0 0 0-18z" fill="#ffc93c" stroke="#b97a0c" stroke-width="3" stroke-linejoin="round"/><circle cx="33" cy="50" r="13" fill="#f5a81c"/><path d="${st(33, 50, 9)}" fill="#fff3c4"/><text x="64" y="59" text-anchor="middle" font-size="25" font-weight="900" fill="#7a4a05">×2</text></g>`,
    guard: `<path d="M50 22q-14-16 0-16t0 16" fill="none" stroke="#e23a55" stroke-width="4"/><path d="M28 34q4-12 22-12t22 12l4 50q-26 10-52 0z" fill="#3f86d6" stroke="#1d4a8c" stroke-width="3" stroke-linejoin="round"/><path d="M28 34q22 9 44 0" stroke="#ffd44d" stroke-width="4" fill="none"/><path d="M36 46h28v30q-14 6-28 0z" fill="#fff"/><path d="M50 72c-11-7-12-15-6-17 4-1 6 3 6 5 0-2 2-6 6-5 6 2 5 10-6 17z" fill="#e23a55"/>`,
    candy: `<path d="M50 58l-5 36h10z" fill="#fff" stroke="#b98243" stroke-width="2.500" stroke-linejoin="round"/><g stroke="#c9709c" stroke-width="2.500"><path d="M24 58a15 15 0 0 1-3-28 19 19 0 0 1 33-16 17 17 0 0 1 27 15 14 14 0 0 1-4 27q-10 8-26 6-16 3-27-4z" fill="#ffc3dc"/></g><path d="M34 44q6-10 18-4M56 28q8 0 12 8" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/>`,
    cake: `<ellipse cx="50" cy="84" rx="40" ry="7" fill="#c8d8ea"/><path d="M16 50h68v28q-34 12-68 0z" fill="#ffe7b8" stroke="#a8743a" stroke-width="2.500"/><path d="M16 63q34 11 68 0" stroke="#ff8fa9" stroke-width="5" fill="none"/><path d="M16 50q0-13 34-13t34 13q0 8-8 8t-8-5q-4 9-9 9t-9-8q-4 8-9 8t-9-9q-4 7-9 6-9-1-9-9z" fill="#fff" stroke="#a8743a" stroke-width="2.500" stroke-linejoin="round"/><path d="${st(50, 24, 16)}" fill="#ffd44d" stroke="#c98a12" stroke-width="2.500" stroke-linejoin="round"/><circle cx="28" cy="43" r="5" fill="#e23a55"/><circle cx="72" cy="43" r="5" fill="#e23a55"/>`,
    'fr-cloud': `<g fill="#fff" stroke="#8fb4dc" stroke-width="1.600">${ring(12, (x, y, i) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${i % 2 ? 9 : 11}"/>`)}</g><circle cx="50" cy="50" r="42" fill="none" stroke="#fff" stroke-width="8"/>`,
    'fr-star': `<circle cx="50" cy="50" r="42.500" fill="none" stroke="#2f5fc6" stroke-width="8"/>${ring(8, (x, y, i, a) => `<path d="${st(x, y, i % 2 ? 6 : 9, a)}" fill="#ffd44d" stroke="#c98a12" stroke-width="1.200" stroke-linejoin="round"/>`)}`,
    'fr-rainbow': ['#ff8f9f', '#ffc27a', '#ffe36b', '#8fdc9a', '#7fb4ff'].map((c, i) => `<circle cx="50" cy="50" r="${48 - i * 2.4}" fill="none" stroke="${c}" stroke-width="2.600"/>`).join('') + `<g transform="translate(14 78) scale(.3)"><path d="${CLOUD}" fill="#fff"/></g><g transform="translate(86 78) scale(.3)"><path d="${CLOUD}" fill="#fff"/></g>`,
    'fr-gold': `<circle cx="50" cy="50" r="44" fill="none" stroke="#b97a0c" stroke-width="10"/><circle cx="50" cy="50" r="44" fill="none" stroke="#ffc93c" stroke-width="7"/><circle cx="50" cy="50" r="42" fill="none" stroke="#fff0b8" stroke-width="1.600"/><path d="M36 11l3-12 7 7 4-10 4 10 7-7 3 12z" fill="#ffc93c" stroke="#b97a0c" stroke-width="1.800" stroke-linejoin="round"/>`,
    'fr-heart': `<circle cx="50" cy="50" r="43" fill="none" stroke="#ff9fc4" stroke-width="7"/>${ring(8, (x, y, i, a) => `<path transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a.toFixed(0)}) scale(${i % 2 ? .75 : 1.1})" d="M0 8C-10 1-8-7-3-7c2 0 3 2 3 3 0-1 1-3 3-3 5 0 7 8-3 15z" fill="#ff5a87" stroke="#fff" stroke-width="1.200"/>`)}`
  };
})();
Object.keys(GART).forEach(k => GART[k] = GART[k].replace(/(\.\d)00\b/g, '$1'));
// 金のコイン（ポイント）
const coin = `<svg class="coin" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12.6" r="11" fill="#c98408"/><circle cx="12" cy="11.600" r="11" fill="#ffcf4a"/><circle cx="12" cy="11.600" r="8.400" fill="#f3ab22"/><path d="${star5(12, 11.8, 6.4)}" fill="#fff4cc"/></svg>`.replace(/(\.\d)00\b/g, '$1');
const giftSvg = (cls = '', c = '#4f8fe8') => `<svg class="gft ${cls}" viewBox="0 0 100 100" aria-hidden="true"><path d="M16 44h68v42a6 6 0 0 1-6 6H22a6 6 0 0 1-6-6z" fill="${c}"/><path d="M50 44h34v42a6 6 0 0 1-6 6H50z" fill="#0a1230" opacity=".12"/><g class="lid"><path d="M10 30h80v16H10z" fill="${c}"/><path d="M10 30h80v16H10z" fill="#fff" opacity=".22"/><path d="M42 30h16v16H42z" fill="#ffd44d"/><path d="M50 30Q28 34 24 20q2-14 18-6 6 6 8 16zM50 30q22 4 26-10-2-14-18-6-6 6-8 16z" fill="#ffd44d" stroke="#c98a12" stroke-width="2" stroke-linejoin="round"/></g><path d="M42 46h16v46H42z" fill="#ffd44d"/></svg>`;

const bagN = id => Pet().bag?.[id] || 0, gifts = () => [...M.me.values()].filter(x => x.k === 'gift' && itOf(x.it)).sort((a, b) => b.at - a.at), itBox = id => [...M.me.values()].some(x => x.k === 'gift' && x.it === id);
const notices = () => [...M.me.values()].filter(x => x.k === 'note').sort((a, b) => b.at - a.at), boxN = () => gifts().length + notices().filter(x => !x.rd || x.em && !x.got).length;
// プレゼントを届ける。id を決めておくと、2つの端末から届けても1つになる
const gift = (it, from, n = 1, id = uid()) => Store.put('me', { id: 'g-' + id, k: 'gift', it, n, from, at: Date.now() });
const notice = (id, t, b, o = {}) => Store.put('me', { id: 'n-' + id, k: 'note', t, b, at: Date.now(), ...o });
const sent = id => M.me.has(id) || TOMB.me.has(id);

// ---- ショップの画面 ----
const sp = { t: 'top', f: 'wear', back: 'home' };
A.shop = (e, t) => { sp.back = view === 'room' ? 'room' : 'home'; sp.t = t || 'top'; closeSheet(); go('shop'); };
A.shopx = () => go(sp.back); A.spt = (e, t) => { const l = ['top', 'wear', 'use'], m = Mo.dir(l, sp.t, t); sp.t = t; draw(m, '.spg,.sfd,.sph2,.fos'); }; A.spf = (e, f) => { sp.f = f; draw('^', '.spg'); };
const isFr = it => it.k === 'fr', canBuy = it => it.p > 0 && !itOwn(it) && !itLock(it) && !(it.k !== 'use' && itBox(it.id));
// 今日のおすすめ：日にちで決まる。まだ持っていない着がえを先に
const daily = (d = today()) => { const l = ITEMS.filter(i => i.p && !itOwn(i) && !itLock(i) && !itBox(i.id)), w = l.filter(isWear), z = w.length ? w : l.length ? l : [itOf('boost7')]; let h = 7; for (const c of d) h = (h * 31 + c.charCodeAt(0)) % 9973; return z[h % z.length]; };
const NEW21 = ['cloudberet', 'rainbow', 'starwand', 'w:blue', 'cocoa', 'starshade', 'l:globe', 'cape'];
const spCard = it => {
  const use = it.k === 'use', o = !use && itOwn(it), bx = !use && itBox(it.id), lk = itLock(it), n = use ? bagN(it.id) : 0, sm = o ? 'もっている' : bx ? 'ボックスに届いているよ' : lk ? altAt(it.alt) : it.nb || '';
  return `<li class="spc${o ? ' own' : ''}"><button type="button" class="spi" data-a="sheet:item|${it.id}">${itPic(it, 1)}<b>${it.name}</b>${it.tag ? `<em>${it.tag}</em>` : ''}${n ? `<em class="hv">${n}こ もっている</em>` : ''}</button><div class="spf">${sm ? `<small>${sm}</small>` : `<span class="prc">${coin}<b>${it.p.toLocaleString()}</b></span><button type="button" class="spx${points() < it.p ? ' no' : ''}" data-a="spbuy:${it.id}" aria-label="${it.name}を交換">交換</button>`}</div></li>`;
};
const spGrid = l => `<ul class="spg">${l.map(spCard).join('')}</ul>`;
const CLD = (x, y, s, c = '#fff', d = '#dbe8f8') => cloud(x, y, s, 1, c, d);
V.shop = {
  tab: 'home',
  html() {
    const po = points(), it = daily(), w = isWear(it), rest = NEW21.map(itOf).filter(i => !itOwn(i) && !itLock(i) && i !== it), more = ITEMS.filter(i => i.p && !itOwn(i) && !itLock(i) && i !== it && !rest.includes(i)).sort((a, b) => a.p - b.p), srt = l => [...l].sort((a, b) => (itOwn(a) - itOwn(b)) || (itLock(a) - itLock(b)) || a.p - b.p || (a.alt || 0) - (b.alt || 0));
    const body = sp.t === 'top' ? `<section class="sfd"><h2>今日のおすすめ</h2><svg class="spr" viewBox="0 0 140 80" aria-hidden="true"><g fill="none" stroke-width="6">${['#ff9fae', '#ffcf9a', '#ffeba0', '#b5e8bd', '#a9c9ff'].map((c, i) => `<path d="M${22 + i * 6} 62a${48 - i * 6} ${48 - i * 6} 0 0 1 ${96 - i * 12} 0" stroke="${c}"/>`).join('')}</g>${CLD(30, 62, .3)}${CLD(112, 62, .3)}</svg><div class="spdf"><svg viewBox="0 0 200 60" aria-hidden="true">${CLD(100, 34, 1.05)}</svg>${w ? fuwa('grin', '', { ...Pet().wear, [it.k]: it.id }) : `${fuwa('grin')}${itPic(it, 1)}`}</div><p><b>${it.name}</b></p><button type="button" class="btn pri" data-a="sheet:item|${it.id}">チェック</button><svg class="spdc" viewBox="0 0 400 90" preserveAspectRatio="none" aria-hidden="true">${CLD(18, 74, 1)}${CLD(86, 92, .8)}${CLD(388, 70, 1.05)}${CLD(312, 94, .8)}</svg></section>
      <h2 class="sph2">フワリンのアイテム</h2>${spGrid([...rest, ...more].slice(0, 4))}<h2 class="sph2">勉強がはかどるアイテム</h2>${spGrid(['boost1', 'boost7', 'guard', 'skip'].map(itOf))}`
      : sp.t === 'wear' ? `<div class="fos">${[['wear', '着がえ'], ['room', '部屋'], ['fr', 'アイコンのわく']].map(([k, n]) => `<button type="button" data-a="spf:${k}" aria-pressed="${sp.f === k}">${n}</button>`).join('')}</div>${spGrid(srt(sp.f === 'fr' ? GOODS.filter(isFr) : ITEMS.filter(i => i.p && isWear(i) === (sp.f === 'wear'))))}`
        : `<p class="spm">使いたいときに、「フワリンの部屋」の「アイテム」から使えるよ。</p>${spGrid(GOODS.filter(i => i.k === 'use'))}`;
    return `${skyBg()}<div class="skw"><header class="sph">${ibtn('shopx', 'とじる', 'x')}<h1>ショップ</h1><button type="button" class="cpl" data-a="sheet:pts" aria-label="${po}ポイント。ためかたを見る">${coin}<b>${po.toLocaleString()}</b></button></header><div class="spt" role="group" aria-label="品の種類">${[['top', 'おすすめ'], ['wear', 'きせかえ'], ['use', 'アイテム']].map(([k, n]) => `<button type="button" data-a="spt:${k}" aria-pressed="${sp.t === k}">${n}</button>`).join('')}</div>${body}</div>`;
  },
  init() { Snd.sync(); Snd.load('change'); Ld.get(); }, leave() { setTimeout(() => Snd.sync()); }
};
// ショップとプロフィールのうしろ：空と雲と、うすむらさきの丘
const skyBg = () => `<div class="skb" aria-hidden="true"><svg viewBox="0 0 480 900" preserveAspectRatio="xMidYMax slice"><g class="skc">${CLD(24, 250, .9)}${CLD(452, 130, .8)}${CLD(470, 520, 1.2)}${CLD(6, 640, 1.1)}</g><path class="sk1" d="M-10 800q120-70 260-40t240-20v170H-10z"/><path class="sk2" d="M-10 846q160-50 300-20t200-16v100H-10z"/></svg></div>`;
SH.pts = () => ({ title: 'ポイントのためかた', html: `<p class="cpb">${coin}<b>${points().toLocaleString()}</b><small>ポイント</small></p><ul class="ptl"><li>${ic('timer')}<span>勉強1分</span><b>1ポイント</b></li><li>${ic('check')}<span>やることの完了</span><b>5ポイント</b></li><li>${ic('review')}<span>復習</span><b>5ポイント</b></li></ul><p class="mut">ポイントで交換した品は、「プレゼントボックス」に届きます。お金はかかりません。</p>` });
// 品のくわしい画面。着がえは、着たところを見られる
SH.item = id => {
  const it = itOf(id); if (!it) return; const w = isWear(it), use = it.k === 'use', o = !use && itOwn(it), bx = !use && itBox(id), po = points(), lk = itLock(it), q = Pet();
  const pv = w ? `<div class="spv">${fuwa('sparkle', '', { ...q.wear, [it.k]: id })}</div>` : it.k in KN ? `<div class="room spv2">${roomSvg({ ...q.room, [it.k]: id })}${fuwa('smile')}</div>` : isFr(it) ? `<div class="spv">${avatar('xl', id)}</div>` : `<div class="spv">${itPic(it, 1)}</div>`;
  return { title: it.name, cls: 'buy', html: `<div class="byb">${pv}<p>${it.d || (w ? 'フワリンに着せられるよ。' : isFr(it) ? 'プロフィールのアイコンにつけられるよ。' : `フワリンの部屋の「${KN[it.k]}」にかざれるよ。`)}</p>${use && bagN(id) ? `<p class="mut">いま、${bagN(id)}こ もっているよ。</p>` : ''}${!o && !bx && !lk && it.p ? `<p class="byp">${coin}<b>${it.p.toLocaleString()}<small>ポイント</small></b></p>${po < it.p ? `<p class="mut">あと${(it.p - po).toLocaleString()}ポイントで交換できるよ。</p>` : ''}` : `<p class="mut">${o ? 'もう、もっているよ。' : bx ? 'プレゼントボックスに届いているよ。' : lk ? `${altAt(it.alt)}するよ。` : it.nb || ''}</p>`}</div><div class="act c">${btn('close', 'とじる')}${bx ? btn('box:gift', 'ボックスをひらく', '', 'pri big') : o ? (itOn(it) ? '' : btn(isFr(it) ? 'setfr:' + id : 'dress:' + id, w ? '着替える' : isFr(it) ? 'つける' : 'かざる', '', 'pri big')) : lk || !it.p || po < it.p ? '' : btn('sheet:buy|' + id, '交換する', '', 'pri big')}</div>` };
};
A.spbuy = (e, id) => { const it = itOf(id), po = points(); if (!canBuy(it)) return; if (po < it.p) { toast(`あと${(it.p - po).toLocaleString()}ポイント。勉強1分で、1ポイントたまるよ`); return; } openSheet('buy', id); };
SH.buy = id => { const it = itOf(id), p = points(); if (!it || !canBuy(it) || p < it.p) return; return { title: '本当に購入しますか？', cls: 'buy', html: `<div class="byb">${itPic(it)}<h3>${it.name}</h3><p class="byp"><span>${p.toLocaleString()}<small>pt</small></span>${ic('right')}<b>${(p - it.p).toLocaleString()}<small>pt</small></b></p><p class="mut">${it.p.toLocaleString()}ポイントを使います。</p></div><div class="act c">${btn('close', 'やめる')}${btn('buy:' + id, '購入する', '', 'pri big')}</div>` }; };
A.buy = (e, id) => { const it = itOf(id); if (!it || !canBuy(it) || points() < it.p) { closeSheet(); return; } Store.put('me', { ...clone(Pet()), spent: Pet().spent + it.p }, true); gift(id, 'ショップ'); Mo.sh = '+'; openSheet('bought', id); };
SH.bought = id => ({ title: '購入しました！', cls: 'buy got', html: `<div class="byb"><div class="gfb">${giftSvg()}${hana('byh')}</div><h3>${itOf(id).name}</h3><p class="byq">プレゼントボックスに届いたよ！</p></div><div class="act c">${btn('close', 'あとで')}${btn('box:gift', 'ボックスをひらく', '', 'pri big')}</div>` });

// ---- プレゼントボックスと、お知らせボックス ----
const bx = { t: '' };
A.box = (e, t) => { closeSheet(); bx.t = t || ''; go('box'); }; A.bxt = (e, t) => { const m = Mo.dir(['gift', 'news'], bx.t, t); bx.t = t; draw(m, '.bxl,.empty,.bxh'); };
const agoTxt = at => { const d = ymd(new Date(at)); return d === today() ? '今日' : d === addD(today(), -1) ? '昨日' : md(d); };
V.box = {
  tab: 'home',
  html() {
    const g = gifts(), n = notices(), u = n.filter(x => !x.rd || x.em && !x.got).length; if (!bx.t) bx.t = u && !g.length ? 'news' : 'gift'; const cnt = k => k ? `<em class="cnt">${k}</em>` : '';
    return `<header class="hd">${ibtn('go:home', 'ホームへ', 'left')}<h1>ボックス</h1></header><div class="bxs">${seg('bxt', bx.t, [['gift', `プレゼント${cnt(g.length)}`], ['news', `お知らせ${cnt(u)}`]])}</div>
    ${bx.t === 'gift' ? `<div class="h2r bxh"><h2>プレゼントボックス</h2>${g.length > 1 ? btn('recvall', 'ぜんぶうけとる', 'check') : ''}</div>${g.length ? `<ul class="bxl">${g.map(x => { const it = itOf(x.it); return `<li>${itPic(it, 1)}<p><b>${it.name}${x.n > 1 ? ` ×${x.n}` : ''}</b><small>${esc(x.from)}・${agoTxt(x.at)}</small></p>${btn('recv:' + x.id, 'うけとる', '', 'pri')}</li>`; }).join('')}</ul>` : empty('smile', 'いまは、からっぽだよ。<br>ショップで交換した品や、ごほうびが、ここに届くよ。', `<div class="act c">${btn('shop', 'ショップへ', 'bag', 'pri')}</div>`)}`
      : `<div class="h2r bxh"><h2>お知らせボックス</h2></div>${n.length ? `<ul class="bxl nw">${n.map(x => `<li class="${x.rd ? '' : 'un'}"><button type="button" data-a="sheet:notice|${x.id}">${x.em ? embSvg(x.em) : `<i>${ic(x.ic || 'bell')}</i>`}<p><b>${esc(x.t)}</b><small>${agoTxt(x.at)}${x.em && !x.got ? '・エンブレムがあるよ' : ''}</small></p>${ic('right')}</button></li>`).join('')}</ul>` : empty('smile', 'お知らせは、まだないよ。<br>ランキングの結果などが、ここに届くよ。')}`}`;
  }
};
const takeGift = g => { const it = itOf(g.it), q = clone(Pet()); if (it.k === 'use') q.bag = { ...q.bag, [it.id]: (q.bag?.[it.id] || 0) + (g.n || 1) }; else if (!q.own.includes(it.id)) q.own.push(it.id); Store.put('me', q, true); Store.del('me', g.id); return it; };
A.recv = (e, id) => { const g = M.me.get(id); if (!g || !itOf(g.it)) return; const it = takeGift(g); openSheet('got', it.id); Snd.say('sparkle', .3); };
A.recvall = () => { const l = gifts(); l.forEach(takeGift); toast(`${l.length}こ、うけとったよ`); Snd.say('sparkle', .1); };
SH.got = id => {
  const it = itOf(id), w = isWear(it), use = it.k === 'use', q = w ? '今着替えますか？' : use ? (it.auto ? '持っているだけで、はたらくよ。' : '今使いますか？') : isFr(it) ? '今アイコンにつけますか？' : '今かざりますか？';
  return { title: 'うけとったよ！', cls: 'buy got', html: `<div class="byb"><div class="gfb op">${giftSvg()}${itPic(it, isFr(it) || use)}${spks(10, 30, 60)}</div><h3>${it.name}</h3><p class="byq">${q}</p></div><div class="act c">${btn('close', it.auto ? 'わかった' : 'あとで')}${it.auto ? '' : use ? btn('sheet:use|' + id, '使う', '', 'pri big') : isFr(it) ? btn('setfr:' + id, 'つける', '', 'pri big') : btn('dress:' + id, w ? '着替える' : 'かざる', '', 'pri big')}</div>` };
};
SH.notice = id => { const n = M.me.get(id); if (!n) return; if (!n.rd) Store.put('me', { ...n, rd: 1 }); return { title: esc(n.t), cls: 'ntc', html: `${n.em ? `<div class="emb1">${embSvg(n.em)}<b>${embName(n.em)}</b></div>` : ''}<p>${esc(n.b).replace(/\n/g, '<br>')}</p><div class="act c">${n.em && !n.got ? btn('getem:' + id, 'エンブレムをうけとる', '', 'pri big') : n.go ? btn(n.go[0], n.go[1], '', 'pri') : btn('close', 'とじる')}</div>` }; };

// ---- アイテムを使う ----
// これから n 日ぶんの、まだ使っていない日
const freeDays = (l, n) => { const r = []; for (let d = today(); r.length < n; d = addD(d, 1)) if (!l.includes(d)) r.push(d); return r; };
const isBoost = (d = today()) => (Pet().bo || []).includes(d), runTo = l => { let d = today(); if (!l?.includes(d)) return ''; while (l.includes(addD(d, 1))) d = addD(d, 1); return d; };
const spanTxt = l => l.length === 1 ? (l[0] === today() ? '今日' : mdw(l[0])) : `${l[0] === today() ? '今日' : md(l[0])}から${md(l.at(-1))}まで`;
const SNACK = 3, snackN = () => M.me.get('bond')?.sn?.[today()]?.n || 0;
const USE = {
  boost1: q => { const d = freeDays(q.bo, 1); q.bo = [...q.bo, ...d]; return `${spanTxt(d)}は、1分で20mのぼるよ！`; }, boost7: q => { const d = freeDays(q.bo, 7); q.bo = [...q.bo, ...d]; return `${spanTxt(d)}、1分で20mのぼるよ！`; },
  pt2: q => { const d = freeDays(q.p2, 1); q.p2 = [...q.p2, ...d]; return `${spanTxt(d)}は、1分で2ポイントだよ！`; }, jump: q => { q.sk += 500; return '勉強50分ぶん、とびあがったよ！'; }, skip: q => { const a = altitude(), m = nextMark(a); q.sk += m.m - a; return `${m.n}まで、ひとっとび！`; },
  candy: () => { snack(15); return 'おいしい！ ありがとう。'; }, cake: () => { snack(50); return '大好物！ とってもうれしいな。'; }
};
const useNo = it => !bagN(it.id) ? 'もう、もっていないよ' : it.auto ? '持っているだけで、自動ではたらくよ' : it.id === 'skip' && !nextMark(altitude()) ? 'もう、いちばん遠くまで来ているよ' : it.bd && snackN() >= SNACK ? '今日はもう、おなかいっぱい。また明日！' : '';
SH.use = id => {
  const it = itOf(id); if (!it || !bagN(id)) return; const q = Pet(), no = useNo(it), al = altitude(), nx = nextMark(al), ds = it.id === 'boost1' ? freeDays(q.bo, 1) : it.id === 'boost7' ? freeDays(q.bo, 7) : it.id === 'pt2' ? freeDays(q.p2, 1) : null;
  const x = no || (ds ? `<b>${spanTxt(ds)}</b>、2倍になるよ。${ds[0] === today() ? '今日もう勉強した分も、2倍！' : ''}` : id === 'skip' ? `<b>${lastMark(al).n}</b>から<b>${nx.n}</b>へ。勉強${far((nx.m - al) / 10)}ぶんを、とびこえるよ。` : id === 'jump' ? `<b>${altL(al)}</b>から、500mぶん上へ。` : `関係ランクのポイントが、<b>${it.bd}</b>ふえるよ。`);
  return { title: no ? it.name : '今使いますか？', cls: 'buy', html: `<div class="byb">${itPic(it)}<h3>${it.name}</h3><p>${x}</p><p class="mut">いま、${bagN(id)}こ もっているよ。</p></div><div class="act c">${btn('close', no ? 'とじる' : 'やめる')}${no ? '' : btn('use:' + id, '使う', '', 'pri big')}</div>` };
};
A.use = (e, id) => {
  const it = itOf(id); if (!it || useNo(it)) { closeSheet(); return; } const al = altitude(), q = { ...clone(Pet()) }, t = USE[id](q); q.bag = { ...q.bag, [id]: q.bag[id] - 1 }; if (!q.bag[id]) delete q.bag[id];
  rm.msg = { f: it.bd ? 'love' : 'sparkle', t }; closeSheet(); Store.put('me', q); Arr.pass(al); toast(t); Snd.say(it.bd ? 'love' : 'sparkle', .2);
};
// もっているアイテム（部屋の「アイテム」）
const bagHtml = () => {
  const l = GOODS.filter(i => i.k === 'use' && bagN(i.id)), q = Pet(), b = runTo(q.bo), p = runTo(q.p2);
  return `${b || p ? `<ul class="act2">${b ? `<li>${ic('up')}<span><b>のぼる速さ 2倍</b><small>${b === today() ? '今日いっぱい' : `${mdw(b)}まで`}</small></span></li>` : ''}${p ? `<li>${coin}<span><b>ポイント 2倍</b><small>${p === today() ? '今日いっぱい' : `${mdw(p)}まで`}</small></span></li>` : ''}</ul>` : ''}${l.length ? `<ul class="bxl bg2">${l.map(i => `<li>${itPic(i)}<p><b>${i.name}</b><small>${bagN(i.id)}こ${i.auto ? '・自動ではたらく' : ''}</small></p>${i.auto ? btn('sheet:item|' + i.id, '説明') : btn('sheet:use|' + i.id, '使う', '', 'pri')}</li>`).join('')}</ul>` : `<p class="mut">アイテムは、まだありません。ブーストメーターなどを、ショップで交換できます。</p>`}<div class="act l">${btn('shop:use', 'アイテムをさがす', 'bag')}</div>`;
};
