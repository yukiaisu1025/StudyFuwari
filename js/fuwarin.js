// ===== フワリン（表情・小物・部屋・空のけしき・セリフ） =====
const FACES = ['normal', 'smile', 'grin', 'sparkle', 'surprise', 'question', 'sad', 'cry', 'angry', 'shy', 'sleepy', 'wink', 'panic', 'love', 'smug', 'fight'];
const face = f => `img/fuwarin/${FACES.includes(f) ? f : 'smile'}.webp`;

// 高度：勉強1分で 10m のぼる。宇宙ステーションより上は cosmos.js
const MARKS = [
  { m: 0, n: '地上' }, { m: 333, n: '東京タワー' }, { m: 634, n: '東京スカイツリー' }, { m: 3776, n: '富士山' }, { m: 8849, n: 'エベレスト' },
  { m: 10000, n: '旅客機が飛ぶ高さ' }, { m: 25000, n: 'オゾン層' }, { m: 50000, n: '成層圏のてっぺん' }, { m: 100000, n: '宇宙の入り口' }, { m: 400000, n: '国際宇宙ステーション' },
  ...COSMOS.map(c => ({ m: c.m, n: c.n }))
];
const altTxt = m => m > 4e5 ? kmTxt(realKm(m)) : m >= 10000 ? `${(m / 1000).toFixed(m >= 1e5 ? 0 : 1)}km` : `${m.toLocaleString()}m`;
const nextMark = m => MARKS.find(x => x.m > m) || null;
const lastMark = m => [...MARKS].reverse().find(x => x.m <= m);
const altLb = m => m > 4e5 ? '地球から' : '高度', altL = m => m > 4e5 ? `地球から約${altTxt(m)}` : `高度${altTxt(m)}`, altAt = m => m > 4e5 ? `${lastMark(m).n}に着くと登場` : `高度${altTxt(m)}で登場`;

// 着せかえ・部屋（k: 場所、p: ポイント、alt: 必要な高度）
const ITEMS = [
  { id: 'glasses', k: 'face', name: 'まんまるメガネ', p: 0 }, { id: 'ribbon', k: 'head', name: 'リボン', p: 250 }, { id: 'pencil', k: 'hand', name: 'えんぴつ', p: 250 },
  { id: 'scarf', k: 'neck', name: 'マフラー', p: 400 }, { id: 'hachi', k: 'head', name: '必勝はちまき', p: 600 }, { id: 'book', k: 'hand', name: '読みかけの本', p: 600 },
  { id: 'phones', k: 'head', name: 'ヘッドホン', p: 900 }, { id: 'beret', k: 'head', name: 'ベレー帽', p: 1200 }, { id: 'sakura', k: 'head', name: '桜のかみかざり', p: 1600 },
  { id: 'cap', k: 'head', name: '合格の帽子', p: 2000 }, { id: 'wizard', k: 'head', name: '魔法使いの帽子', p: 1500, alt: 3776 }, { id: 'crown', k: 'head', name: '王冠', p: 2500, alt: 8849 },
  { id: 'angel', k: 'back', name: '天使の羽', p: 3000, alt: 25000 }, { id: 'astro', k: 'head', name: '宇宙ヘルメット', p: 4000, alt: 100000 },
  { id: 'cloudberet', k: 'head', name: 'くもベレー', p: 200 }, { id: 'rainbow', k: 'neck', name: 'にじマフラー', p: 300 }, { id: 'starwand', k: 'hand', name: '星のステッキ', p: 350 }, { id: 'cocoa', k: 'hand', name: 'ホットココア', p: 400 },
  { id: 'starshade', k: 'face', name: '星のサングラス', p: 600 }, { id: 'cape', k: 'back', name: 'ヒーローマント', p: 1500 }, { id: 'meteor', k: 'head', name: '流れ星のかざり', p: 2000, alt: 430000 }, { id: 'saturn', k: 'back', name: '土星のわっか', p: 3000, alt: 600000 },
  { id: 'w:sky', k: 'w', name: 'そらいろの壁', p: 0 }, { id: 'w:mint', k: 'w', name: 'ミントのしま', p: 300 }, { id: 'w:sakura', k: 'w', name: 'さくらの壁', p: 600 }, { id: 'w:chalk', k: 'w', name: '黒板の壁', p: 900 }, { id: 'w:star', k: 'w', name: '星空の壁', p: 1500, alt: 634 }, { id: 'w:blue', k: 'w', name: '青空テーマ', p: 400 }, { id: 'w:space', k: 'w', name: '宇宙の壁', p: 2500, alt: 460000 },
  { id: 'f:cloud', k: 'f', name: '雲のゆか', p: 0 }, { id: 'f:wood', k: 'f', name: '木のゆか', p: 300 }, { id: 'f:tatami', k: 'f', name: 'たたみ', p: 500 }, { id: 'f:grass', k: 'f', name: 'しばふ', p: 700 }, { id: 'f:milky', k: 'f', name: '天の川のゆか', p: 2500, alt: 560000 },
  { id: 'l:plant', k: 'l', name: '観葉植物', p: 300 }, { id: 'l:books', k: 'l', name: '本だな', p: 600 }, { id: 'l:daruma', k: 'l', name: '合格だるま', p: 1000 }, { id: 'l:scope', k: 'l', name: '望遠鏡', p: 2000, alt: 634 }, { id: 'l:globe', k: 'l', name: '地球儀', p: 700 },
  { id: 'r:desk', k: 'r', name: '勉強づくえ', p: 500 }, { id: 'r:kotatsu', k: 'r', name: 'こたつ', p: 900 }, { id: 'r:tree', k: 'r', name: 'クリスマスツリー', p: 1000 }, { id: 'r:rocket', k: 'r', name: 'ロケット', p: 3000, alt: 10000 },
  { id: 'h:flag', k: 'h', name: 'ガーランド', p: 400 }, { id: 'h:star', k: 'h', name: '星のモビール', p: 800 }, { id: 'h:lantern', k: 'h', name: 'ちょうちん', p: 700 }, { id: 'h:planet', k: 'h', name: '惑星のモビール', p: 1800, alt: 430000 },
  ...ITEMS2                                                  // ふえた分は dress.js
];
const KN = { body: 'ふく', head: 'あたま', face: 'かお', neck: 'くび', hand: 'もちもの', back: 'せなか', w: '壁', f: 'ゆか', l: '左の家具', r: '右の家具', h: 'かざり' };
const WEAR_ORDER = ['back', 'body', 'neck', 'face', 'head', 'hand'];
const wearSvg = (w = Pet().wear) => { const g = WEAR_ORDER.map(k => w[k] && ACC[w[k]]).filter(Boolean).join(''); return g ? `<svg viewBox="0 0 100 100" aria-hidden="true">${g}</svg>` : ''; };
// 羽などは、フワリンのうしろに出す
const wearBk = (w = Pet().wear) => ACCB[w.back] ? `<svg class="bk" viewBox="0 0 100 100" aria-hidden="true">${ACCB[w.back]}</svg>` : '';
const fuwa = (f, cls = '', w) => `<span class="fuwa ${cls}">${wearBk(w)}<img src="${face(f)}" alt="フワリン" width="320" height="320" draggable="false">${wearSvg(w)}</span>`;

// ---- 空のけしき ----
const CLOUD = 'M-62 22a21 21 0 0 1 4-41 30 30 0 0 1 54-17 25 25 0 0 1 45 12 24 24 0 0 1 19 46z';
const cloud = (x, y, s, a = 1, c = '#fff', sh = '#cfe6fa') => `<g transform="translate(${x} ${y}) scale(${s})" opacity="${a}"><path d="${CLOUD}" fill="${c}"/><path d="M-62 22a21 21 0 0 1-17-15q20 9 58 5 44-6 90-5a24 24 0 0 1-9 15z" fill="${sh}"/></g>`;
const skyOf = h => h >= 5 && h < 8 ? 'am' : h >= 8 && h < 16 ? 'day' : h >= 16 && h < 19 ? 'pm' : 'night';
const SKY = { am: ['#4fb0f2', '#ffdcb5'], day: ['#1c8fe8', '#a6e2ff'], pm: ['#3f6fc9', '#ffb27d'], night: ['#0a1740', '#33579f'], high: ['#06276b', '#4aa8ee'], space: ['#030818', '#123a86'] };
const stars = (n, seed, H) => { let o = '', r = seed; const R = () => (r = (r * 16807) % 2147483647) / 2147483647; for (let i = 0; i < n; i++) o += `<circle cx="${(R() * 800) | 0}" cy="${(R() * H) | 0}" r="${(0.8 + R() * 1.8).toFixed(1)}" fill="#fff" opacity="${(0.4 + R() * 0.6).toFixed(2)}"/>`; return o; };
// 金星より先は、その場所の星や銀河が、下から大きく見える
const cosSky = (c, id, seed) => `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.sky[0]}"/><stop offset="1" stop-color="${c.sky[1]}"/></linearGradient></defs><rect width="800" height="520" fill="url(#${id})"/>${stars(120, seed, 520)}`;
function scene(alt, h = new Date().getHours()) {
  const co = cosOf(alt); if (co) return `<svg class="scene" viewBox="0 0 800 520" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${cosSky(co, 'skyc' + co.m, 7)}<g transform="translate(110 126) scale(1.45)">${co.art}</g></svg>`;
  const lv = alt >= 100000 ? 4 : alt >= 8849 ? 3 : alt >= 3776 ? 2 : alt >= 634 ? 1 : 0, t = skyOf(h), nt = t === 'night';
  const [a, b] = lv === 4 ? SKY.space : lv === 3 && !nt ? SKY.high : SKY[t];
  const cc = nt || lv === 4 ? '#8fa9dc' : t === 'pm' ? '#ffe9dc' : '#fff', cs = nt || lv === 4 ? '#6a86c4' : t === 'pm' ? '#f3b9a4' : '#cfe6fa';
  let s = '';
  if (nt || lv >= 4) s += stars(lv === 4 ? 110 : 60, 7, lv === 4 ? 480 : 300);
  if (lv < 4) s += nt ? `<g transform="translate(640 96)"><circle r="34" fill="#fff3c9"/><circle cx="13" cy="-9" r="29" fill="#0e1f50"/></g>` : `<circle cx="${t === 'am' ? 130 : t === 'pm' ? 660 : 620}" cy="${t === 'day' ? 80 : 215}" r="44" fill="#fff4bf"/><circle cx="${t === 'am' ? 130 : t === 'pm' ? 660 : 620}" cy="${t === 'day' ? 80 : 215}" r="70" fill="#fff4bf" opacity=".25"/>`;
  else s += `<circle cx="660" cy="100" r="40" fill="#d9dfea"/><circle cx="648" cy="90" r="8" fill="#b7c0d2"/><circle cx="674" cy="112" r="11" fill="#b7c0d2"/><circle cx="668" cy="84" r="5" fill="#b7c0d2"/>`;
  if (lv < 4) s += cloud(150, 118, .8, .75, cc, cs) + cloud(430, 70, .55, .55, cc, cs) + cloud(700, 190, .9, .85, cc, cs);
  const dk = nt ? 1 : 0;
  if (lv === 0) {
    const w = dk ? '#ffe08a' : '#dff3ff', win = (x, y) => `<rect x="${x}" y="${y}" width="9" height="11" fill="${w}"/>`;
    s += `<path d="M0 400q130-90 270-40t260-30 270 40v150H0z" fill="${dk ? '#1c3b6b' : '#7cc7a0'}"/>
      <g fill="${dk ? '#8ba4d6' : '#f2f6fb'}"><path d="M655 438l10-190h8l10 190z"/><path d="M662 300h14v10h-14zM659 345h20v12h-20z" fill="${dk ? '#c3d2f2' : '#c9d8ea'}"/><path d="M667.5 180h3v70h-3z"/></g>
      <path d="M0 440q190-60 400-22t400-14v116H0z" fill="${dk ? '#142c55' : '#4fae7f'}"/>
      <g><path d="M70 392h150v70H70z" fill="${dk ? '#54699c' : '#fff7ea'}"/><path d="M125 362h40v100h-40z" fill="${dk ? '#6379ad' : '#ffffff'}"/><path d="M119 362l26-20 26 20z" fill="#d8453f"/><circle cx="145" cy="378" r="9" fill="#fff" stroke="#27405f" stroke-width="2"/><path d="M145 372v6h4" stroke="#27405f" stroke-width="2" fill="none"/>${[80, 98, 172, 190, 206].map(x => win(x, 402) + win(x, 426)).join('')}<path d="M138 440h14v22h-14z" fill="#27405f"/></g>
      ${[[300, 418, '#e8804a'], [365, 426, '#3f86d6'], [520, 420, '#d8453f'], [585, 428, '#e8a33a'], [725, 420, '#3f86d6']].map(([x, y, c]) => `<path d="M${x} ${y}h48v38h-48z" fill="${dk ? '#5a6fa0' : '#fffaf0'}"/><path d="M${x - 6} ${y}l30-22 30 22z" fill="${c}"/>${win(x + 9, y + 12)}${win(x + 29, y + 12)}`).join('')}
      <path d="M0 470q240-34 460-8t340-8v66H0z" fill="${dk ? '#0f2244' : '#378f64'}"/>`;
  } else if (lv === 1) {
    s += `<path d="M0 420l120-70 90 40 100-60 120 70 150-80 120 60 100-40v180H0z" fill="${dk ? '#2b4a83' : '#8fc3e6'}"/>
      <path d="M60 470L330 214q20-14 42-8 26 8 50-2 20-8 34 10L740 470z" fill="${dk ? '#33548f' : '#4f83bd'}"/><path d="M456 214L740 470H470q30-120-14-256z" fill="${dk ? '#26427a' : '#3c6da6'}"/>
      <path d="M330 214q20-14 42-8 26 8 50-2 20-8 34 10l72 65-34 2-24 24-34-28-30 34-32-34-36 24-22-24-38 2z" fill="#fff"/><path d="M456 214l72 65-34 2-20 20q2-46-18-87z" fill="#d5e4f4"/>
      <path d="M0 460q200-50 420-20t380-20v100H0z" fill="${dk ? '#16305a' : '#3f9a70'}"/>`;
  } else if (lv === 2) {
    s += `<path d="M40 480L250 250l60 52 90-130 74 96 50-34 240 246z" fill="${dk ? '#4b659c' : '#6f93c0'}"/><path d="M400 172l74 96 50-34 240 246H440l30-120z" fill="${dk ? '#37518a' : '#547aab'}"/><path d="M400 172l74 96-26 20-24-26-22 40-30-36-34 28 62-122z" fill="#fff"/><path d="M400 172l74 96-26 20-22-24q4-50-26-92z" fill="#d6e3f2"/><path d="M250 250l60 52-20 16-24-20-26 26-16-16z" fill="#f2f7fc"/>`
      + [[60, 470, 1.7], [230, 486, 1.9], [420, 476, 2], [610, 488, 1.9], [770, 468, 1.7]].map(([x, y, k]) => cloud(x, y, k, 1, cc, cs)).join('');
  } else if (lv === 3) {
    s += `<path d="M-40 520q440-150 880 0z" fill="${dk ? '#23478f' : '#bfe6ff'}"/>` + [[90, 500, 1.1], [300, 476, 1.2], [520, 478, 1.1], [720, 502, 1.2]].map(([x, y, k]) => cloud(x, y, k, 1, cc, cs)).join('')
      + `<g transform="translate(150 250) rotate(-8) scale(1.15)"><path d="M-70 0q0-12 22-12h86q24 0 38 14-10 10-36 10h-90q-20 0-20-12z" fill="#fff"/><path d="M-62-10l-14-26h14l22 24z" fill="#d8453f"/><path d="M-6 4l-30 34h15l42-34z" fill="#c3d5ea"/><path d="M4-12L-10-32h11l24 20z" fill="#dce8f5"/><path d="M52-6h12l6 6H52z" fill="#27405f"/>${[-34, -20, -6, 8, 22, 36].map(x => `<circle cx="${x}" cy="-3" r="2.6" fill="#3f86d6"/>`).join('')}</g>`;
  } else {
    s += `<path d="M0 230q120-70 260-10t270-30 270 20v60q-140-40-270 0t-270 20T0 300z" fill="#3fe0a8" opacity=".28"/><path d="M0 260q150-50 290 0t280-20 230 20v30q-120-30-240 6t-270 6-290-6z" fill="#6ff0c4" opacity=".3"/>
      <path d="M-120 520q520-190 1040 0z" fill="#8fd2ff" opacity=".5"/><path d="M-120 534q520-190 1040 0z" fill="#2478d4"/><path d="M150 486q60-30 120-26t70 34-60 30H160zM430 470q70-10 140 12t70 40H470q-40-20-40-52z" fill="#46b07c"/>
      <g transform="translate(170 150) rotate(-12)"><path d="M-22-9h44v18h-44z" fill="#e8eef7"/><path d="M-8-22H8v44H-8z" fill="#c5d1e2"/><path d="M-92-15h62v30h-62zM30-15h62v30H30z" fill="#2f62b8"/><path d="M-76-15v30M-60-15v30M-45-15v30M46-15v30M61-15v30M76-15v30M-92 0h62M30 0h62" stroke="#a9c6f4" stroke-width="1.5"/></g>`;
  }
  return `<svg class="scene" viewBox="0 0 800 520" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="sky${lv}${t}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="800" height="520" fill="url(#sky${lv}${t})"/>${s}</svg>`;
}

// ---- 部屋 ----
const ROOM = {
  'w:sky': '<rect width="400" height="210" fill="#a9defc"/><path d="M0 60a20 20 0 0 1 36-8 16 16 0 0 1 24 18H0zM330 130a18 18 0 0 1 32-8 14 14 0 0 1 22 16h-54z" fill="#fff" opacity=".7"/>',
  'w:mint': '<rect width="400" height="210" fill="#c9f2e2"/>' + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => `<rect x="${i * 40}" width="20" height="210" fill="#aee6d0"/>`).join(''),
  'w:sakura': '<rect width="400" height="210" fill="#ffdce8"/>' + [[30, 40], [90, 110], [60, 170], [330, 60], [370, 150], [140, 30], [300, 180], [250, 24]].map(([x, y]) => `<g transform="translate(${x} ${y})" fill="#ff9dbf">${[0, 72, 144, 216, 288].map(a => `<ellipse cy="-6" rx="3.6" ry="5.6" transform="rotate(${a})"/>`).join('')}<circle r="2" fill="#fff3b0"/></g>`).join(''),
  'w:chalk': '<rect width="400" height="210" fill="#2f6b57"/><rect y="196" width="400" height="14" fill="#a87443"/><g stroke="#e9fff5" stroke-width="2" fill="none" opacity=".75" stroke-linecap="round"><path d="M28 60h60M40 44v32M320 50l24 40h-48zM310 120q20-30 40 0t40 0"/><circle cx="60" cy="120" r="20"/></g>',
  'w:star': '<rect width="400" height="210" fill="#16275c"/>' + [[30, 30], [80, 70], [50, 130], [120, 40], [350, 40], [320, 100], [370, 160], [290, 30], [100, 170], [250, 20]].map(([x, y], i) => `<path transform="translate(${x} ${y}) scale(${i % 3 ? .7 : 1.1})" d="M0-8l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" fill="#ffe680"/>`).join(''),
  'w:blue': '<rect width="400" height="210" fill="#6cc0f7"/><path d="M0 110h400v100H0z" fill="#a4dcff"/><path d="M0 160h400v50H0z" fill="#cdeeff"/><g fill="none" stroke-width="9">' + ['#ff8f9f', '#ffc27a', '#ffe98a', '#9fe3a6', '#8fc0ff'].map((c, i) => `<path d="M${214 + i * 9} 178a${86 - i * 9} ${86 - i * 9} 0 0 1 ${172 - i * 18} 0" stroke="${c}"/>`).join('') + '</g>' + [[70, 60, .62], [196, 40, .42], [214, 176, .5], [384, 178, .56], [120, 150, .5], [352, 44, .4]].map(([x, y, s]) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-62 22a21 21 0 0 1 4-41 30 30 0 0 1 54-17 25 25 0 0 1 45 12 24 24 0 0 1 19 46z" fill="#fff"/></g>`).join(''),
  'w:space': '<rect width="400" height="210" fill="#0c1440"/><path d="M0 170Q120 90 230 130T400 60v60Q300 160 210 170T0 210z" fill="#3a2a78" opacity=".7"/>' + [[24, 30], [60, 90], [110, 24], [150, 74], [196, 40], [250, 26], [300, 84], [350, 30], [384, 100], [30, 150], [98, 134], [330, 150], [270, 120], [180, 150]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${1.2 + i % 3}" fill="#fff"/>`).join('') + '<circle cx="318" cy="66" r="24" fill="#f2dca6"/><path d="M280 76q38 18 76-22" stroke="#e3b56c" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="66" cy="60" r="15" fill="#d9633a"/><circle cx="60" cy="56" r="4" fill="#b2472a"/><circle cx="222" cy="86" r="10" fill="#6fa8ff"/>',
  'f:cloud': '<path d="M0 214a26 26 0 0 1 44-10 34 34 0 0 1 60-4 34 34 0 0 1 62 2 36 36 0 0 1 66-2 34 34 0 0 1 60 2 34 34 0 0 1 62 2 26 26 0 0 1 46 10v66H0z" fill="#fff"/><path d="M0 250q200-20 400 0v30H0z" fill="#dcedfb"/>',
  'f:wood': '<rect y="205" width="400" height="75" fill="#d9a566"/><path d="M0 230h400M0 256h400M80 205v25M210 205v25M340 205v25M140 230v26M280 230v26M60 256v24M220 256v24" stroke="#b98243" stroke-width="2"/>',
  'f:tatami': '<rect y="205" width="400" height="75" fill="#c9d48c"/><path d="M0 205h400M0 242h400M200 205v37M100 242v38M300 242v38" stroke="#4f6b3a" stroke-width="5"/>',
  'f:grass': '<rect y="205" width="400" height="75" fill="#5dbb74"/><path d="M0 207' + Array.from({ length: 25 }, (_, i) => `l8 ${i % 2 ? -12 : -8} 8 ${i % 2 ? 12 : 8}`).join('') + '" fill="#5dbb74"/><g fill="#fff">' + [[40, 240], [330, 256], [370, 232], [90, 264]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4"/>`).join('') + '</g>',
  'f:milky': '<rect y="205" width="400" height="75" fill="#1b2560"/><path d="M0 246q100-34 200-8t200-16v34q-100 12-200 2T0 280z" fill="#6f7fd8" opacity=".55"/><path d="M0 254q100-24 200-6t200-12v12q-100 12-200 2T0 270z" fill="#cfd8ff" opacity=".6"/>' + Array.from({ length: 40 }, (_, i) => `<circle cx="${i * 73 % 400}" cy="${210 + i * 37 % 66}" r="${1 + i % 3 * .8}" fill="${i % 4 ? '#fff' : '#ffe680'}"/>`).join(''),
  'l:globe': '<g transform="translate(72 152)"><path d="M-30 76h60v8h-60z" fill="#7d5227"/><path d="M-6 52H6v26H-6z" fill="#a87443"/><path d="M-26-42a50 50 0 1 0 66 62" fill="none" stroke="#c98b4a" stroke-width="7" stroke-linecap="round"/><circle r="38" fill="#3f9be8"/><path d="M-30-18q16-18 32-12t10 18-18 10-6 14-14-4-4-26zM10 6q14-8 24 0t-4 20-16 4-4-24z" fill="#4fae6f"/><path d="M8-37A38 38 0 0 1 8 37 46 46 0 0 0 8-37z" fill="#0a3b63" opacity=".18"/></g>',
  'l:plant': '<g transform="translate(66 150)"><path d="M0 40q-6-50-30-58 24-4 32 22Q0-34 12-52q10 22-4 56 10-26 32-24Q14-6 6 40z" fill="#2f9a5c"/><path d="M-20 38h46l-6 40h-34z" fill="#e07b4a"/><path d="M-23 34h52v10h-52z" fill="#c96437"/></g>',
  'l:books': '<g transform="translate(22 96)"><path d="M0 0h88v134H0z" fill="#a87443"/><path d="M6 6h76v36H6zM6 48h76v36H6zM6 90h76v38H6z" fill="#7d5227"/>' + ['#d63d74', '#2576d8', '#d07c00', '#12976b', '#8a5bd0', '#fff', '#2576d8', '#d63d74', '#ffe08a', '#12976b', '#d07c00', '#8a5bd0'].map((c, i) => `<rect x="${10 + (i % 6) * 11}" y="${(i < 6 ? 13 : 55) + (i % 3) * 3}" width="9" height="${29 - (i % 3) * 3}" fill="${c}"/>`).join('') + '<circle cx="28" cy="116" r="11" fill="#7cc7f5"/><path d="M52 104h22v24H52z" fill="#fff7ea"/></g>',
  'l:daruma': '<g transform="translate(70 178)"><ellipse cy="46" rx="40" ry="7" fill="#000" opacity=".12"/><path d="M-40 6q0-46 40-46T40 6q0 42-40 42T-40 6z" fill="#d8332f"/><path d="M-26-4q0-24 26-24T26-4 0 18-26-4z" fill="#ffe9d2"/><circle cx="-11" cy="-5" r="8" fill="#fff"/><circle cx="11" cy="-5" r="8" fill="#fff"/><circle cx="-11" cy="-5" r="4" fill="#1b2433"/><path d="M-20-16q8-6 16 0M4-16q8-6 16 0M-9 8q9 5 18 0" stroke="#1b2433" stroke-width="3" fill="none" stroke-linecap="round"/><text y="40" text-anchor="middle" font-size="17" font-weight="900" fill="#ffe08a">合格</text></g>',
  'l:scope': '<g transform="translate(70 150)"><path d="M0 14l-26 64M0 14l26 64M0 14v64" stroke="#7d5227" stroke-width="6" stroke-linecap="round"/><g transform="rotate(-32)"><path d="M-42-12h64v24h-64z" fill="#2f62b8"/><path d="M22-16h26v32H22z" fill="#1d4186"/><path d="M-54-7h12v14h-12z" fill="#ffe08a"/></g></g>',
  'r:desk': '<g transform="translate(282 150)"><path d="M0 30h104v10H0z" fill="#c98b4a"/><path d="M6 40h9v44H6zM89 40h9v44h-9z" fill="#a87443"/><path d="M58 40h31v28H58z" fill="#b67a3d"/><circle cx="73" cy="54" r="3" fill="#ffe08a"/><path d="M16 30V8l18-14" stroke="#27405f" stroke-width="4" fill="none"/><path d="M28-16l22 14-14 10z" fill="#e02f2a"/><path d="M48 22h34v8H48z" fill="#2576d8"/><path d="M52 14h30v8H52z" fill="#d63d74"/></g>',
  'r:kotatsu': '<g transform="translate(276 186)"><path d="M-8 60Q0 14 14 12h84q14 2 22 48z" fill="#e0565a"/><path d="M-8 60Q0 40 6 30h100q8 10 14 30z" fill="#c43c45"/><path d="M4 6h104v11H4z" fill="#b67a3d"/><circle cx="46" cy="-2" r="9" fill="#ff9a2e"/><circle cx="63" cy="-2" r="9" fill="#ffa94a"/><circle cx="54" cy="-12" r="9" fill="#ff8a1c"/><path d="M53-21l5-4" stroke="#2f9a5c" stroke-width="3"/></g>',
  'r:tree': '<g transform="translate(334 96)"><path d="M-7 104H7v30H-7z" fill="#7d5227"/><path d="M0 0l30 44H16l24 34H24l24 32h-96l24-32h-16l24-34h-14z" fill="#1f8a55"/><path d="M0 0l30 44H16l24 34H24l24 32H8q14-60-8-110z" fill="#176c42"/><path d="M0-14l4 9 10 1-8 7 2 10-8-5-8 5 2-10-8-7 10-1z" fill="#ffd44d"/>' + [[-10, 34, '#e02f2a'], [12, 50, '#ffd44d'], [-18, 70, '#4fb2ff'], [16, 84, '#e02f2a'], [-26, 100, '#ffd44d'], [4, 100, '#ff9dbf']].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="5" fill="${c}"/>`).join('') + '</g>',
  'r:rocket': '<g transform="translate(332 150)"><path d="M-26 56l-14 28h20zM26 56l14 28H20z" fill="#e02f2a"/><path d="M0-60q32 34 28 86l-6 46h-44l-6-46Q-32-26 0-60z" fill="#fff"/><path d="M0-60q32 34 28 86l-6 46H6Q18 0 0-60z" fill="#d3e0ef"/><path d="M0-60q17 18 23 40h-46q6-22 23-40z" fill="#e02f2a"/><circle cy="6" r="13" fill="#27405f"/><circle cy="6" r="9" fill="#7cc7f5"/></g>',
  'h:flag': '<path d="M0 8q200 60 400 0" stroke="#fff" stroke-width="3" fill="none"/>' + Array.from({ length: 11 }, (_, i) => { const x = 20 + i * 36, y = 8 + 30 * (1 - ((x - 200) / 200) ** 2); return `<path d="M${x - 13} ${y}h26l-13 24z" fill="${['#e02f2a', '#ffd44d', '#2576d8', '#12976b'][i % 4]}"/>`; }).join(''),
  'h:star': [[110, 44, 1], [150, 26, .7], [262, 34, .8], [300, 58, 1.1]].map(([x, y, k]) => `<path d="M${x} 0v${y - 10}" stroke="#fff" stroke-width="2"/><path transform="translate(${x} ${y}) scale(${k})" d="M0-15l4 10 11 1-8 7 3 11-10-6-10 6 3-11-8-7 11-1z" fill="#ffd44d" stroke="#e0a81c" stroke-width="1.5"/>`).join(''),
  'h:planet': [[74, 52, 15, '#f2b84b', 1], [140, 30, 9, '#d9633a'], [196, 44, 8, '#8fc7f2'], [262, 34, 17, '#e0b58a', 0, 1], [334, 54, 13, '#5a8bf0']].map(([x, y, r, c, sun, rg]) => `<path d="M${x} 0v${y - r}" stroke="#fff" stroke-width="2"/>${sun ? `<circle cx="${x}" cy="${y}" r="${r + 5}" fill="${c}" opacity=".35"/>` : ''}<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/><path d="M${x} ${y - r}a${r} ${r} 0 0 1 0 ${r * 2} ${r * 1.3} ${r * 1.3} 0 0 0 0 ${-r * 2}z" fill="#0a1230" opacity=".18"/>${rg ? `<path d="M${x - 27} ${y + 7}q27 12 54-14" stroke="#fff1d0" stroke-width="5" fill="none" stroke-linecap="round"/>` : ''}`).join(''),
  'h:lantern': [[70, 0], [136, 1], [268, 1], [334, 0]].map(([x, k]) => `<g transform="translate(${x} ${k ? 34 : 24})"><path d="M0-34v14" stroke="#27405f" stroke-width="2"/><ellipse rx="17" ry="20" fill="${k ? '#fff3d6' : '#e8443c'}"/><path d="M-15-8h30M-17 0h34M-15 8h30" stroke="#000" opacity=".12" stroke-width="2"/><path d="M-9-22H9v5H-9zM-9 17H9v5H-9z" fill="#27405f"/></g>`).join('')
};
Object.assign(ROOM, ROOM2);
const roomSvg = (r = Pet().room) => `<svg viewBox="0 0 400 280" class="roomsvg" aria-hidden="true">${ROOM[r.w] || ROOM['w:sky']}${ROOM[r.f] || ROOM['f:cloud']}${r.h ? ROOM[r.h] : ''}${r.l ? ROOM[r.l] : ''}${r.r ? ROOM[r.r] : ''}</svg>`;
// 着がえの品だけを見せるときの、絵のはんい
const SOLO = { cloudberet: '10 -17 78', rainbow: '17 52 66', starwand: '51 36 60', cocoa: '52 45 56', starshade: '14 33 56', meteor: '43 -7 56', cape: '-1 33 102', saturn: '-3 18 108', glasses: '15 35 53', phones: '5 -1 99', hachi: '10 1 88', beret: '13 4 76', cap: '14 -2 73', crown: '24 -3 52', wizard: '10 1 87', astro: '9 7 83', angel: '9 -3 81', sakura: '11 13 42', ribbon: '7 14 38', scarf: '14 42 72', pencil: '50 50 50', book: '14 48 72' };
Object.assign(SOLO, SOLO2);
const itemSvg = (it, solo) => GART[it.id] ? `<svg viewBox="0 0 100 100">${GART[it.id]}</svg>` : it.k.length > 1 ? `<svg viewBox="${solo ? `${SOLO[it.id]} ${SOLO[it.id].split(' ')[2]}` : '0 0 100 100'}">${(ACCB[it.id] || '') + (ACC[it.id] || '')}</svg>` : `<svg viewBox="${{ w: '0 0 400 210', f: '0 170 400 110', l: '0 80 150 170', r: '250 70 160 190', h: '40 0 320 90' }[it.k]}" preserveAspectRatio="xMidYMid slice">${ROOM[it.id]}</svg>`;

// ---- セリフ ----
// フワリンの話しかた：ことばは、かならず「ふわぁ、、」で始まる。もう付いているときや「ふぁ…」のときは、これにそろえる（AIの返事が1文字ずつ届いているあいだも、二重にならない）
const FW0 = 'ふわぁ、、', fwa = t => { t = String(t ?? '').trimStart(); return FW0.startsWith(t) ? t : FW0 + t.replace(/^ふわ?[ぁあ]+[、。，,.…・〜～ー！!\s]+/, ''); };
// c: そのときの状況（下の situation）。当てはまるものから、同じセリフが続かないように選ぶ
function situation() {
  const t = today(), h = new Date().getHours(), min = dayMin(t), p = P(), td = tasks().filter(x => x.date === t), ex = nextExam(), ts = nextTest(), bs = books().filter(b => quota(b)), bk = bs.filter(b => !bHit(b)).length;
  let gap = 0; if (!min) { gap = 1; while (gap < 30 && !daySec(addD(t, -gap))) gap++; if (gap >= 30) gap = M.days.size ? 30 : 0; }
  return { h, min, off: isOff(t), ts, wk: (p.weak || []).map(sjN), goal: goalOf(t), st: streak(), bk, left: td.filter(x => !x.done).length + bk, done: td.filter(x => x.done).length + bs.length - bk, due: dueAll().all, dq: dueQ().length, ex, gap, name: p.name, bd: bondRank(), rk: seaSt() === 'on' && myPts() ? ranking().r : 0 };
}
const LINES = [
  { w: 3, ok: c => c.h >= 23 || c.h < 4, l: [['sleepy', 'もうおそい時間だね。つづきは、よく寝てからにしよう？'], ['sleepy', 'ねむってるあいだに、今日おぼえたことが頭にのこるんだって。おやすみ…'], ['shy', 'あと1問だけ…って言ってない？ 明日のきみのために、そろそろ寝よう。']] },
  { w: 2, ok: c => c.h >= 5 && c.h < 9 && !c.min, l: [['smile', 'おはよう！ 朝の10分は、とってもぜいたくな時間だよ。'], ['sparkle', '朝いちばんの空気、気持ちいいね。軽いのから始めてみる？']] },
  { w: 3, ok: c => c.min >= c.goal && c.goal > 0, l: [['love', '今日の目標、達成！ はなまるをあげるね。'], ['sparkle', 'すごい…目標をこえたよ。ここからは休むのも勉強のうち！'], ['grin', '今日はもう、胸をはっていい日だよ。']] },
  { w: 2, ok: c => c.min > 0 && c.min < c.goal, l: [['fight', 'いいペース！ 目標まであと{rest}だよ。'], ['smile', 'もう{min}もがんばったんだね。ちゃんと見てたよ。'], ['wink', '{rest}って、25分を{pomo}回だよ。いけそうじゃない？']] },
  { w: 2, ok: c => !c.off && !c.min && c.h >= 9 && c.h < 23 && c.gap <= 2, l: [['question', '今日はなにから始める？ まよったら、5分で終わるものからどうぞ。'], ['smile', '机に向かうだけで、もう半分はじまってるよ。'], ['wink', 'まずはタイマーを押してみない？ ぼくもとなりにいるね。']] },
  { w: 4, ok: c => c.off && !c.min && c.h >= 5 && c.h < 23, l: [['smile', '今日はお休みの日だね。ゆっくりするのも、続けるコツだよ。'], ['shy', 'お休みの日は、続いた日数も切れないよ。ぼくも雲の上でごろごろしてるね。']] },
  { w: 3, ok: c => c.ts && c.ts.d > 0 && c.ts.d <= 21, l: [['fight', '{tl}まで、あと{ts}日。範囲のワークを、早めに1周しておこう。'], ['smile', '{tl}まで{ts}日あるよ。毎日すこしずつなら、まだまだ間に合う！']] },
  { w: 5, ok: c => c.ts && c.ts.d === 0, l: [['fight', '今日は{tl}だね。いつもどおりで、だいじょうぶ！']] },
  { w: 2, ok: c => c.wk.length > 0 && c.min < c.goal, l: [['wink', 'にがてな{wk}、今日は5分だけのぞいてみない？ 「勉強」に、おすすめを用意したよ。'], ['smile', '{wk}は、のびしろのかたまり。1問とけたら、もう昨日よりにがてじゃないよ。']] },
  { w: 4, ok: c => c.gap > 2 && c.gap < 30, l: [['love', 'おかえり！ また会えてうれしいな。今日は軽めにいこう。'], ['smile', 'ひさしぶり。休んだぶんは気にしなくていいよ。ここからまた、のぼっていこう。']] },
  { w: 2, ok: c => c.left > 0, l: [['fight', '今日のやることは、のこり{left}こ。ひとつずつだよ。'], ['normal', 'いちばん気が重いのを先にやると、あとがふわっと軽くなるよ。']] },
  { w: 2, ok: c => c.done > 0 && c.left === 0, l: [['sparkle', '今日のやること、ぜんぶ終わってる！ えらい！'], ['grin', 'ぜんぶはなまる。ぼく、見とれちゃった。']] },
  { w: 3, ok: c => c.due > 0, l: [['question', 'わすれかけの今が、復習のねらい目。{due}こ、待ってるよ。'], ['smile', 'ノートをひらく前に、まず思い出してみて。それがいちばん効くんだ。']] },
  { w: 3, ok: c => c.dq > 0, l: [['question', 'このまえのまちがい{dq}問、ぼくも同じところでまちがえちゃった。「復習」で教えて！'], ['fight', 'まちがえた問題ほど、点がのびるんだ。「復習」で{dq}問、待ってるよ。']] },
  { w: 3, ok: c => c.bk > 0, l: [['fight', '問題集、今日の分があと{bk}さつ。1ページずつ、いっしょに。'], ['wink', '問題集は、とけなかった問題に印をつけておくと、2周めがぐっとラクになるよ。']] },
  { w: 2, ok: c => c.st >= 3, l: [['sparkle', '{st}日つづいてるよ！ 雲もびっくりの積み重ね。'], ['smug', '{st}日連続。となりで見てたぼくも、鼻が高いよ。']] },
  { w: 3, ok: c => c.ex && c.ex.d <= 7 && c.ex.d > 0, l: [['fight', 'あと{ex}日。新しいことより、できることを確かめよう。'], ['smile', 'ここまで来たきみなら、だいじょうぶ。早めに寝て、本番の時間に起きる練習をしよう。']] },
  { w: 2, ok: c => c.ex && c.ex.d > 7 && c.ex.d <= 100, l: [['fight', '入試まであと{ex}日。今日の1日も、ちゃんと届くよ。'], ['normal', 'あと{ex}日。過去問の「まちがえ方」に、ヒントがかくれてるよ。']] },
  { w: 5, ok: c => c.ex && c.ex.d === 0, l: [['love', '今日は本番の日だね。深呼吸して、いってらっしゃい！'], ['fight', 'きみがのぼってきた高さは、本物だよ。いってらっしゃい！']] },
  { w: 1, ok: c => c.bd >= 4, l: [['love', 'ぼくたち、もう関係ランク{bd2}だね。会うたびに、うれしくなるよ。'], ['shy', 'きみのペンの音、すっかりおぼえちゃった。']] },
  { w: 1, ok: c => c.bd >= 7, l: [['love', 'つらい日も、いっしょにいるからね。だって、{bdn}だもん。'], ['smug', 'きみのいいところ、ぼく、いっぱい言えるよ？']] },
  { w: 2, ok: c => c.rk > 0, l: [['fight', 'ランキング、いま{rk}位だよ。1分ずつ、上にいこう！'], ['wink', 'ランキングは、勉強1分で1pt。{rk}位のつぎは、どこまでいけるかな？']] },
  { w: 1, ok: () => true, l: [['smile', 'わからないところが見つかったら、それは今日の宝物だよ。'], ['wink', '1分ごとに、ぼくたち、ちゃんとのぼってるよ。'], ['shy', 'つかれたら、窓の外の雲を見てみて。ぼくのなかまがいるかも。'], ['normal', '水、のんだ？ 頭も体も、うるおってるほうがよく動くよ。'], ['grin', '人とくらべるより、昨日のじぶんとくらべよ。']] }
];
let lastLine = '';
function fillLine(t, c) { return t.replace(/\{(\w+)\}/g, (_, k) => ({ rest: hm(Math.max(1, c.goal - c.min)), min: hm(c.min), pomo: Math.max(1, Math.ceil((c.goal - c.min) / 25)), left: c.left, due: c.due, dq: c.dq, bk: c.bk, st: c.st, ex: c.ex?.d, ts: c.ts?.d, tl: c.ts?.l, wk: c.wk[Math.floor(Math.random() * c.wk.length)], bd2: RN[c.bd - 1], bdn: BN[c.bd - 1], rk: c.rk })[k] ?? ''); }
function talk() {
  const c = situation(), pool = [];
  LINES.forEach(g => { if (g.ok(c)) g.l.forEach(x => { if (x[1] !== lastLine) for (let i = 0; i < g.w; i++) pool.push(x); }); });
  const [f, t] = pool[Math.floor(Math.random() * pool.length)]; lastLine = t;
  return { f, t: fillLine(t, c) };
}
const TLINES = {
  ready: [['fight', '科目をえらんで、いっしょにのぼろう。'], ['smile', '準備はいい？ スマホの通知は切っておこうね。']],
  focus: [['normal', '集中してるきみの横顔、かっこいいよ。'], ['smile', 'いいリズム。そのままそのまま。'], ['fight', '手が止まったら、問題文をもう一回読んでみて。'], ['normal', 'ちゃんと、のぼってるよ。'], ['wink', 'わからない問題には印をつけて、次へいこう。']],
  break: [['shy', 'おつかれさま。遠くを見て、目を休めよう。'], ['sleepy', '背のびすると気持ちいいよ。'], ['smile', '水をひとくち。立ち上がって、ちょっと歩こう。']],
  pause: [['question', 'ひとやすみ中？ 準備ができたら呼んでね。']],
  done: [['love', 'やりきったね！ 記録したよ。'], ['sparkle', 'はなまる！ また高くのぼれたよ。']]
};
const tline = k => { const a = TLINES[k]; return a[Math.floor(Math.random() * a.length)]; };
