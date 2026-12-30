// オフラインでも開けるように、アプリのファイルを端末に置いておく。
// VERSION・FILES・SG・BGM・TITLE・SHOP は tools/make-sw.mjs が書きかえる（手で直さない）。
// 問題データ（js/sg/）と、BGM・タイトルの曲・ショップの曲は大きいので別にして、使ったときに置く。アプリを直しても、中身が同じなら取りなおさない。
const VERSION = 'c30076484e';
const SG = 'c2dcdde453';
const BGM = '4789078fb4';
const TITLE = 'aea109850f';
const SHOP = '6549cad059';
const FILES = ["./","css/style.css","data/schools.json","img/cur-on.png","img/cur-on2.png","img/cur.png","img/cur2.png","img/fuwarin/angry.webp","img/fuwarin/cry.webp","img/fuwarin/fight.webp","img/fuwarin/grin.webp","img/fuwarin/love.webp","img/fuwarin/normal.webp","img/fuwarin/panic.webp","img/fuwarin/question.webp","img/fuwarin/sad.webp","img/fuwarin/shy.webp","img/fuwarin/sleepy.webp","img/fuwarin/smile.webp","img/fuwarin/smug.webp","img/fuwarin/sparkle.webp","img/fuwarin/surprise.webp","img/fuwarin/wink.webp","img/group.webp","img/icon-180.png","img/icon-192.png","img/icon-512.png","img/icon-64.png","img/icon-maskable.png","img/ranking.webp","js/acc.js","js/admin.js","js/ai.js","js/app.js","js/books.js","js/cards.js","js/cosmos.js","js/dress.js","js/exam.js","js/figs.js","js/fuwarin.js","js/learn.js","js/me.js","js/motion.js","js/notes.js","js/past.js","js/pics.js","js/plan.js","js/rank.js","js/schools.js","js/sg/units.js","js/share.js","js/shop.js","js/sound.js","js/stage.js","js/store.js","js/teach.js","js/timer.js","js/tut.js","js/ui.js","manifest.webmanifest","media/change.mp3","media/fuwa.mp3","media/fuwa2.mp3","media/fuwa3.mp3","media/glass.mp3","media/loading.mp4","media/loading.webp","media/ok.mp3","media/tap.mp3"];
// 同じ github.io にあるほかのアプリの保存には、さわらない
const PRE = 'studyfuwari-', APP = PRE + 'app-' + VERSION, FONT = PRE + 'font', DATA = PRE + 'sg-' + SG, MUSIC = PRE + 'bgm-' + BGM, OPEN = PRE + 'title-' + TITLE, SHOPM = PRE + 'shop-' + SHOP;

self.addEventListener('install', e => e.waitUntil(caches.open(APP).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith(PRE) && ![APP, FONT, DATA, MUSIC, OPEN, SHOPM].includes(k)).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET') return;
  if (u.hostname === 'fonts.googleapis.com' || u.hostname === 'fonts.gstatic.com') {
    e.respondWith(caches.open(FONT).then(async c => { const hit = await c.match(r); if (hit) return hit; const x = await fetch(r); if (x.ok) c.put(r, x.clone()); return x; }));
    return;
  }
  if (u.origin !== location.origin || !u.href.startsWith(self.registration.scope)) return;
  const mu = u.pathname.endsWith('/media/bgm.mp3') ? MUSIC : u.pathname.endsWith('/media/title.mp3') ? OPEN : u.pathname.endsWith('/media/shop.mp3') ? SHOPM : '';
  if (mu || u.pathname.includes('/js/sg/') && !u.pathname.endsWith('/units.js')) {
    e.respondWith(caches.open(mu || DATA).then(async c => { const hit = await c.match(u.href); if (hit) return hit; const x = await fetch(new Request(u.href, { cache: 'reload' })); if (x.ok) e.waitUntil(c.put(u.href, x.clone())); return x; }));
    return;
  }
  e.respondWith(caches.open(APP).then(async c => (await c.match(r.mode === 'navigate' ? './' : r, { ignoreSearch: true })) || fetch(r)));
});
