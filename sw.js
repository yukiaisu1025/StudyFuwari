// オフラインでも開けるように、アプリのファイルを端末に置いておく。
// VERSION と FILES は tools/make-sw.mjs が書きかえる（手で直さない）。
const VERSION = '2ce1e3053a';
const FILES = ["./","css/style.css","data/schools.json","img/fuwarin/angry.webp","img/fuwarin/cry.webp","img/fuwarin/fight.webp","img/fuwarin/grin.webp","img/fuwarin/love.webp","img/fuwarin/normal.webp","img/fuwarin/panic.webp","img/fuwarin/question.webp","img/fuwarin/sad.webp","img/fuwarin/shy.webp","img/fuwarin/sleepy.webp","img/fuwarin/smile.webp","img/fuwarin/smug.webp","img/fuwarin/sparkle.webp","img/fuwarin/surprise.webp","img/fuwarin/wink.webp","img/icon-180.png","img/icon-192.png","img/icon-512.png","img/icon-64.png","img/icon-maskable.png","js/acc.js","js/ai.js","js/app.js","js/books.js","js/cards.js","js/exam.js","js/fuwarin.js","js/notes.js","js/past.js","js/pics.js","js/plan.js","js/schools.js","js/share.js","js/sound.js","js/store.js","js/timer.js","js/ui.js","manifest.webmanifest"];
// 同じ github.io にあるほかのアプリの保存には、さわらない
const PRE = 'studyfuwari-', APP = PRE + 'app-' + VERSION, FONT = PRE + 'font';

self.addEventListener('install', e => e.waitUntil(caches.open(APP).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith(PRE) && k !== APP && k !== FONT).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET') return;
  if (u.hostname === 'fonts.googleapis.com' || u.hostname === 'fonts.gstatic.com') {
    e.respondWith(caches.open(FONT).then(async c => { const hit = await c.match(r); if (hit) return hit; const x = await fetch(r); if (x.ok) c.put(r, x.clone()); return x; }));
    return;
  }
  if (u.origin !== location.origin || !u.href.startsWith(self.registration.scope)) return;
  e.respondWith(caches.open(APP).then(async c => (await c.match(r.mode === 'navigate' ? './' : r, { ignoreSearch: true })) || fetch(r)));
});
