// Study Go（同じ作者のアプリ）の問題と解説を、教科ごとの束にして js/sg/ に置く。
// 使い方： node tools/make-sg.mjs <StudyGo.app のフォルダ>　→ そのあと node tools/make-sw.mjs
// js/sg/ の中は手で直さない。問題を直すときは Study Go のほうを直して、もう一度これを動かす。
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import vm from 'node:vm';
const src = process.argv[2], out = fileURLToPath(new URL('../js/sg/', import.meta.url));
if (!src) { console.error('StudyGo.app のフォルダを書いてください'); process.exit(1); }
mkdirSync(out, { recursive: true });
// あとから読んだ束が、先に読んだ束の問題を消さないように、入れ物は上書きではなく足す形にする
// もとのファイルにある、見つかったまちがいの直し（もとが直ったら、ここから消す）
const FIX = {
  figures: [['rays[m.pos[0]]', "rays[m.pos[0] === 'u' ? 'u' : 'd']"]],                                   // 平行線の図：線の下側の角の印が、線の上に重なっていた（l は「下」なのに「左」と読んでいた）
  maps: [['pl = 86, Hd', 'pl = Math.max(86, 14 + Math.max(...it.map(x => x[0].length)) * 10.5), Hd']],                       // 横の棒グラフ：長い名前（再生可能エネルギー）が、左で切れていた
  'data/math': [["（${xv === gv ? '' : '一直線は 180° も使うよ'}）", "${xv === gv ? '' : '（一直線は 180° も使うよ）'}"]],   // 解説のおわりの、空のかっこ
  'data/adv-math': [
    ['const a = R.int(20, 40) * 2; const x = (180 - a) / 2', 'const a0 = R.int(20, 40) * 2, a = a0 < 60 ? a0 : a0 - 26; const x = (180 - a) / 2'],   // ∠A が 60° 以上だと、点 D が辺 AC の上にとれない（答えがマイナスになっていた）
    ['bc = R.int(4, 12); if (ab === ac) return null;', 'bc = Math.max(Math.abs(ab - ac) + 1, Math.min(ab + ac - 1, R.int(4, 12))); if (ab === ac) return null;']   // 3辺の長さが、三角形にならないことがあった
  ]
};
const fix = (f, s) => (FIX[f] || []).reduce((s, [a, b]) => { if (s.split(a).length !== 2) throw new Error(`直すところが見つかりません：${f} ${a}`); return s.replace(a, () => b); }, s);
const rd = f => fix(f, readFileSync(join(src, 'js', f + '.js'), 'utf8')).replace(/^(\s*)SG\.(\w+Gen) = ([A-Za-z]\w*);$/gm, '$1SG.$2 = Object.assign(SG.$2 || {}, $3);');

// Study Go の保存のしくみ（パスワードとセーブデータ）は使わないので、外す
let core = rd('core');
const cut = (s, a, b) => { const i = s.indexOf(a), j = s.indexOf(b); if (i < 0 || j < i) throw new Error('core.js の形が変わっています：' + a); return s.slice(0, i) + s.slice(j); };
core = cut(core, '  // ---------- SHA-256', '  Object.assign(SG, {').replace(', store, sha256, pwHash, newSalt', '');
if (/localStorage|indexedDB|sha256/.test(core)) throw new Error('保存のしくみが残っています');

// 解説は1つのファイルに何教科も入っているので、単元ごとに取りだして教科の束へ入れる
const world = files => { const c = vm.createContext({ console }); files.forEach(([n, t]) => vm.runInContext(t, c, { filename: n })); return c.SG; };
const KIT = ['essay', 'figures', 'maps', 'catalog'], D = l => l.map(f => 'data/' + f);
const G = {
  'j-ja': D(['kokugo']), 'j-ma': D(['math']), 'j-en': D(['english', 'listening']), 'j-sc': D(['science', 'science1', 'science2', 'science3']),
  'j-so': D(['social', 'social-geo', 'social-hist1', 'social-hist2', 'social-civ', 'social-nyushi']),
  'h-ja': D(['hs-kit', 'hs-ja', 'hs2-ja']), 'h-ma': D(['hs-ma', 'hs-ma2', 'hs-ma3', 'hs-kit', 'hs2-ma', 'hs2-ma2']), 'h-en': D(['hs-kit', 'hs-en', 'hs2-en']),
  'h-sc': D(['hs-kit', 'hs-sc', 'hs2-sc']), 'h-so': D(['hs-kit', 'hs-so', 'hs2-so', 'hs2-so2'])
};
const LES = D(['lessons', 'lessons-sc', 'lessons-so', 'lessons-hs', 'lessons-hs2']), ADV = { adv: D(['adv-math', 'adv']) };
const t = f => [f, f === 'core' ? core : rd(f)], base = ['core', ...KIT].map(t);
const LS = 'data/listening', full = world([...base, ...[...new Set(Object.values(G).flat())].filter(f => f !== LS).map(t), ...LES.map(t), t(LS), ...Object.values(ADV).flat().map(t)]);
const units = full.UNITS.filter(u => !u.elem && !u.speak), of = u => (u.hs ? 'h-' : 'j-') + u.sub;
// 解説のことば：Study Go だけの言い方を、このアプリに合わせる
const say = s => String(s || '').replace(/^ふぁ(\.{3}|…)\s*/, '').replace(/(\.{3}|…)+$/, '').replace(/(\.{3}|…)/g, '、').replace(/！、/g, '！').replace(/？、/g, '？').replace(/([^！？。」）])$/, '$1。');
const size = {};
const put = (n, s) => { writeFileSync(join(out, n + '.js'), s); size[n] = Math.round(s.length / 1024); };
put('kit', '/* Study Go から作ったファイル（tools/make-sg.mjs）。手で直さない */\n' + base.map(x => x[1]).join('\n'));
for (const [g, files] of Object.entries(G)) {
  const les = Object.fromEntries(units.filter(u => of(u) === g && full.LESSONS[u.id]).map(u => [u.id, full.LESSONS[u.id].map(s => [s[0], s[1], s[2] || '', say(s[3]), ...(s[4] ? [s[4]] : [])])]));
  put(g, files.map(rd).join('\n') + `\nObject.assign(SG.LESSONS = SG.LESSONS || {}, ${JSON.stringify(les)});\n`);
}
for (const [g, files] of Object.entries(ADV)) put(g, files.map(rd).join('\n'));
// はじめに読む目録（単元の名前と問題の数だけ。小さい）
const hasAdv = u => !!full.UNIT[u.id + '@adv'];
put('units', `// 単元の目録（tools/make-sg.mjs が作る）： [id, 教科, 学年(0=中学共通 1〜3 8=高校 9=入試), 名前, 短い名前, 問題の数, 解説の枚数, 分野, 応用があるか]\nconst UL = ${JSON.stringify(units.map(u => [u.id, u.sub, u.grade, u.name, u.short || '', full.bank(u.id).length, (full.LESSONS[u.id] || []).length, u.field || '', hasAdv(u) ? 1 : 0])).replace(/\],\[/g, '],\n[')};\n`);

// たしかめ：束だけを読んだときも、全部を読んだときと同じ問題になるか
const n = units.reduce((a, u) => a + full.bank(u.id).length + (hasAdv(u) ? full.bank(u.id + '@adv').length : 0), 0); let bad = 0; const same = (w, id) => { const a = JSON.stringify(full.bank(id)), b = JSON.stringify(w.bank(id)); if (a !== b || a === '[]') { bad++; console.log('ちがう', id); } };
const file = g => [g, readFileSync(join(out, g + '.js'), 'utf8')];
for (const g of Object.keys(G)) { const w = world([file('kit'), file(g)]), us = units.filter(u => of(u) === g); us.forEach(u => same(w, u.id)); if (g[0] === 'j') { const w2 = world([file('kit'), file(g), file('adv')]); us.filter(hasAdv).forEach(u => same(w2, u.id + '@adv')); } }
// どの順番で読んでも同じか（高校の復習のあとで中学の単元をひらく、など）
const gs = [...Object.keys(G), 'adv']; for (const o of [[...gs].reverse(), ['h-so', 'adv', 'j-ma', 'h-ma', 'h-en', 'j-ja', 'h-ja', 'j-sc', 'h-sc', 'j-en', 'j-so']]) { const w = world(['kit', ...o].map(file)); units.forEach(u => { same(w, u.id); if (hasAdv(u)) same(w, u.id + '@adv'); }); }
console.log(units.length + '単元', n + '問', bad ? `NG ${bad}` : '全部同じ', size);
if (bad) process.exit(1);
