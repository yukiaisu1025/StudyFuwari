// アプリのファイルを直したら `node tools/make-sw.mjs` を実行する。
// sw.js のファイル一覧とバージョンが新しくなり、使っている人の端末にも次に開いたときに届く。
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
const root = fileURLToPath(new URL('..', import.meta.url)), files = ['index.html', 'manifest.webmanifest'];
const walk = d => readdirSync(join(root, d), { withFileTypes: true }).forEach(e => e.isDirectory() ? walk(`${d}/${e.name}`) : files.push(`${d}/${e.name}`));
['css', 'js', 'data', 'img'].forEach(walk);
const list = files.filter(f => !/og\.png$|\.md$/.test(f)).sort(), h = createHash('sha256');
list.forEach(f => h.update(f).update(readFileSync(join(root, f))));
const p = join(root, 'sw.js'), v = h.digest('hex').slice(0, 10);
writeFileSync(p, readFileSync(p, 'utf8').replace(/const VERSION = .*;/, `const VERSION = '${v}';`).replace(/const FILES = \[[^\]]*\];/, `const FILES = ${JSON.stringify(['./', ...list.filter(f => f !== 'index.html')])};`));
console.log(v, list.length + 'ファイル');
