// アプリのファイルを直したら `node tools/make-sw.mjs` を実行する。
// sw.js のファイル一覧とバージョンが新しくなり、使っている人の端末にも次に開いたときに届く。
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
const root = fileURLToPath(new URL('..', import.meta.url)), files = ['index.html', 'manifest.webmanifest'];
const walk = d => readdirSync(join(root, d), { withFileTypes: true }).forEach(e => e.isDirectory() ? walk(`${d}/${e.name}`) : files.push(`${d}/${e.name}`));
['css', 'js', 'data', 'img', 'media'].forEach(walk);
// 問題データは別にかぞえる（目録の units.js は、アプリといっしょ）
// BGMと、タイトルの曲・ショップの曲は大きいので、使ったときに置く
const big = f => f.startsWith('js/sg/') && f !== 'js/sg/units.js', bgm = f => f === 'media/bgm.mp3', ttl = f => f === 'media/title.mp3', shp = f => f === 'media/shop.mp3', all = files.filter(f => !/og\.png$|\.md$/.test(f)).sort(), list = all.filter(f => !big(f) && !bgm(f) && !ttl(f) && !shp(f));
const hash = l => { const h = createHash('sha256'); l.forEach(f => h.update(f).update(readFileSync(join(root, f)))); return h.digest('hex').slice(0, 10); };
const p = join(root, 'sw.js'), v = hash(list), g = hash(all.filter(big)), m = hash(all.filter(bgm)), t = hash(all.filter(ttl)), s = hash(all.filter(shp));
writeFileSync(p, readFileSync(p, 'utf8').replace(/const VERSION = .*;/, `const VERSION = '${v}';`).replace(/const SG = .*;/, `const SG = '${g}';`).replace(/const BGM = .*;/, `const BGM = '${m}';`).replace(/const TITLE = .*;/, `const TITLE = '${t}';`).replace(/const SHOP = .*;/, `const SHOP = '${s}';`).replace(/const FILES = \[[^\]]*\];/, `const FILES = ${JSON.stringify(['./', ...list.filter(f => f !== 'index.html')])};`));
console.log(v, g, m, t, s, list.length + 'ファイル');
