// ===== 演出：BGMと効果音・ロード画面・着がえ・到着のカットイン・タイトル =====
// media/ の音と動画は、StudyFuwariのために用意したもの。読みこめないときも、絵と動きだけで同じように進む。

// ---- BGMと効果音 ----
// 音の設定は端末ごと（学校のタブレットと家のスマホで変えられるように、プロフィールには入れない）
const NKEY = 'study-fuwari-sound', NDEF = { bgm: 1, se: 1, bv: 40 };
const Snd = {
  o: { ...NDEF }, b: {}, q: {}, no: {}, src: null, g: null, v: 0, pos: 0, t0: 0, on: 0, dk: 0, cv: 0, tp: 0,
  init() { try { Object.assign(this.o, JSON.parse(localStorage.getItem(NKEY) || '{}')); } catch (e) { } },
  set(o) { Object.assign(this.o, o); try { localStorage.setItem(NKEY, JSON.stringify(this.o)); } catch (e) { } this.sync(); },
  // ファイルを読んで、鳴らせる形にしておく。BGMは長いので、軽い形（32kHz）のままで持つ
  load(k) {
    if (this.q[k]) return this.q[k]; if (Date.now() - (this.no[k] || 0) < 3e4) return Promise.resolve(null);
    return this.q[k] = (async () => {
      const r = await fetch(`media/${k}.mp3`); if (!r.ok) throw new Error('media'); const d = await r.arrayBuffer(), OC = window.OfflineAudioContext || window.webkitOfflineAudioContext; let c; try { c = new OC(1, 1, k === 'bgm' ? 32000 : 44100); } catch (e) { c = Amb.ctx(); }
      return this.b[k] = await new Promise((ok, ng) => { const p = c.decodeAudioData(d, ok, ng); if (p?.catch) p.catch(ng); });
    })().catch(() => { delete this.q[k]; this.no[k] = Date.now(); return null; });
  },
  // 効果音を1回。まだ用意できていないときは、鳴らさない
  hit(k, v = .5, at = 0) {
    if (!this.o.se || actx?.state !== 'running') return null; const b = this.b[k]; if (!b) { this.load(k); return null; }
    try { const s = actx.createBufferSource(), g = actx.createGain(); s.buffer = b; g.gain.value = v; s.connect(g).connect(actx.destination); s.start(actx.currentTime + at); return { stop(sec = .5) { try { const t = actx.currentTime; g.gain.setValueAtTime(v, t); g.gain.linearRampToValueAtTime(0, t + sec); s.stop(t + sec + .1); } catch (e) { } } }; } catch (e) { return null; }
  },
  tap() { const t = performance.now(); if (t - this.tp < 70) return; this.tp = t; this.la?.stop(.05); this.la = this.hit('tap', .32); },
  vol() { return (this.o.bv / 100) ** 1.6; },
  // いま、BGMを流してよいか（流す大きさ。0なら止める）。集中しているとき・本番タイマー・英語の音声のあいだは流さない
  want() {
    if (!actx) return 0; if (Amb.k === 'cafe') return this.cv || Amb.vol();
    if (!this.on || !this.o.bgm || document.hidden || Amb.src || X?.run || T?.run && (T.mode === 'sw' || T.phase === 'focus') || Lsn.on || window.speechSynthesis?.speaking) return 0;
    return this.vol() * (this.dk ? .15 : 1);
  },
  sync() {        // 0.25秒ごと（timer.js の時計）と、設定をかえたときに呼ぶ
    const v = this.want(); if (v === this.v && (!v || this.src)) return; if (v && !this.b.bgm) { if (!navigator.connection?.saveData) this.load('bgm'); return; }
    try {
      const t = actx.currentTime, to = (x, sec) => { const p = this.g.gain, n = p.value; p.cancelScheduledValues(t); p.setValueAtTime(n, t); p.linearRampToValueAtTime(x, t + sec); };
      if (!v) { if (this.src) { this.pos = (this.pos + t - this.t0) % this.b.bgm.duration; to(0, .5); this.src.stop(t + .6); this.src = null; } }
      else if (this.src) to(v, .4);
      else { const s = this.src = actx.createBufferSource(); this.g = actx.createGain(); s.buffer = this.b.bgm; s.loop = true; this.g.gain.value = 0; s.connect(this.g).connect(actx.destination); s.start(t, this.pos); this.t0 = t; to(v, 1.6); }
    } catch (e) { this.src = null; }
    this.v = v;
  },
  duck(v) { this.dk = v; this.sync(); }
};
Snd.init();
// ブラウザの決まりで、最初にさわったときから音を出せる。電話などで止まったあとも、さわるともどる
const sndOn = () => { if (!Snd.o.bgm && !Snd.o.se || actx?.state === 'running' && Snd.on) return; if (!Amb.ctx()) return; Snd.on = 1; Snd.sync(); };
['pointerup', 'keydown'].forEach(n => document.addEventListener(n, sndOn, { capture: true, passive: true }));
// タップ音：ボタンやリンクをおしたとき（自分でおしたときだけ。プログラムが進めたときは鳴らさない）
document.addEventListener('click', e => {
  if (!e.isTrusted || !Snd.o.se) return; const b = e.target.closest?.('button,a[href],summary,label.sw,label.btn,.pick label,[data-a]'); if (!b || b.disabled) return;
  if (actx?.state === 'running') Snd.tap(); else Amb.ctx()?.resume().then(() => Snd.tap()).catch(() => { });
}, true);
document.addEventListener('visibilitychange', () => Snd.sync());
const sndAll = () => Snd.o.bgm || Snd.o.se;
A.sndall = () => { const v = sndAll() ? 0 : 1; Snd.set({ bgm: v, se: v }); if (v) { sndOn(); Snd.load('tap').then(() => Snd.tap()); } if (Ttl.on) Ttl.draw(); };
A.snd = e => { Snd.set({ [e.dataset.k]: e.checked ? 1 : 0 }); if (e.checked) sndOn(); if (view === 'config') draw(); };
const sndHtml = () => { const sw = (id, k, t, n) => `<label class="sw"><input id="${id}" type="checkbox" data-c="snd" data-k="${k}"${Snd.o[k] ? ' checked' : ''}><span>${t}<small>${n}</small></span></label>`; return `${sw('sdB', 'bgm', 'BGMを流す', '集中しているあいだは、止まります')}${Snd.o.bgm ? `<label class="vol"><span>BGMの大きさ</span><input id="sdV" type="range" min="5" max="100" step="5" value="${Snd.o.bv}"></label>` : ''}${sw('sdS', 'se', 'タップ音と効果音を鳴らす', '着がえと、到着の音も')}`; };
const sndInit = () => { const v = $('#sdV'); if (v) v.oninput = () => Snd.set({ bv: +v.value }); };

// ---- 全画面の舞台（着がえ・到着） ----
// さわると次へ進む。出たばかりのときは、つづけておした指で飛ばさない
const Stg = {
  fn: null, at: 0,
  open(cls, html, fn, lb) {
    let d = $('#stg'); if (!d) { d = document.createElement('dialog'); d.id = 'stg'; document.body.append(d); d.addEventListener('cancel', e => { e.preventDefault(); Stg.next(); }); d.addEventListener('keydown', noEsc); d.addEventListener('click', () => Stg.next()); d.addEventListener('close', () => { if (!d.open && Stg.fn) Stg.go(); }); }
    clearTimeout(Stg.ct); d.classList.remove('out'); d.className = cls; d.setAttribute('aria-label', lb); d.innerHTML = html; Stg.fn = fn; Stg.at = performance.now(); if (!d.open) d.showModal(); return d;
  },
  next() { if (performance.now() - Stg.at > 450) Stg.go(); },
  go() { const f = Stg.fn; Stg.fn = null; f?.(); },
  close() { const d = $('#stg'); Stg.fn = null; if (!d?.open) return; const z = () => { if (d.open) d.close(); d.innerHTML = ''; }; if (Mo.calm) return z(); d.classList.add('out'); Stg.ct = setTimeout(z, 260); }
};
const noEsc = e => { if (e.key === 'Escape') { e.preventDefault(); if (e.currentTarget.id === 'stg') Stg.next(); } };     // Escでとじるかわりに、次へ進む（タイトルでは何もしない）
const naps = ms => new Promise(r => setTimeout(r, ms));

// ---- ロード画面（もらった動画） ----
const LDS = 5.17;                                            // 動画の長さ（秒）
const Ld = {
  v: null, u: '', q: null,
  // 動画は1回読んで、手もとに持っておく（電波がなくなっても流せる）
  get() { return this.q || (this.q = fetch('media/loading.mp4').then(r => { if (!r.ok) throw 0; return r.blob(); }).then(b => { this.u = URL.createObjectURL(new Blob([b], { type: 'video/mp4' })); return 1; }).catch(() => { this.q = null; return 0; })); },
  html: (t, foot = '') => `<div class="ldm"><img src="media/loading.webp" alt="" width="540" height="945"><i class="lbr"></i><p class="ldt" id="ldT" role="status">${esc(t)}</p></div>${foot}`,
  // ms のあいだに、0%から100%まで進める。wait（終わりがわからないとき）は、おしまいの手前でゆっくりになる。
  // 動画を流せないとき（低電力モードなど）は、絵とバーだけで進む
  run(d, ms, wait) {
    const m = $('.ldm', d), t0 = performance.now(); m.style.setProperty('--ms', ms + 'ms'); m.classList.toggle('wy', !!wait); m.classList.add('nv'); if (Mo.calm) return;
    const go = () => {
      if (!m.isConnected) return; let v = this.v; if (!v) { v = this.v = document.createElement('video'); v.muted = v.playsInline = true; ['muted', 'playsinline', 'disablepictureinpicture', 'disableremoteplayback'].forEach(a => v.setAttribute(a, '')); v.setAttribute('aria-hidden', 'true'); v.tabIndex = -1; v.src = this.u; v.addEventListener('timeupdate', () => { if (v.wt && !v.paused) v.playbackRate = v.currentTime > 4.7 ? .1 : v.currentTime > 3.9 ? .35 : v.rt; }); }
      v.wt = wait; v.rt = Math.min(4, LDS * 1e3 / ms); $('img', m).after(v); try { v.playbackRate = v.rt; v.currentTime = Math.min(LDS - .3, (performance.now() - t0) / 1e3 * v.rt); } catch (e) { }
      v.play().then(() => m.classList.replace('nv', 'pv')).catch(() => { });
    };
    if (this.u) go(); else this.get().then(ok => { if (ok && performance.now() - t0 < ms * .6) go(); });
  },
  fin(d) { const m = $('.ldm', d); m?.classList.add('fin'); const v = this.v; if (v?.isConnected) try { v.wt = 0; v.currentTime = Math.max(v.currentTime, LDS - .35); v.playbackRate = 1; } catch (e) { } }
};
// きまった時間だけ流す。さわるととばせる
const ldShow = (t, ms) => new Promise(ok => { let z = 0; const end = () => { clearTimeout(z); Stg.fn = null; ok(); }, d = Stg.open('ldf', Ld.html(t, '<small class="skp">タップでとばす</small>'), end, t); if (Mo.calm) ms = Math.min(ms, 1100); Ld.run(d, ms); z = setTimeout(end, ms); });

// ---- 着がえ・もようがえ ----
// 品をえらぶ → 着替える → 本当に購入しますか？ → 購入しました！ 今着替えますか？ → 着替えています → おひろめ
const isWear = it => it.k.length > 1, itPic = it => `<span class="itp ${isWear(it) ? 'w' : 'r'}">${isWear(it) && it.k !== 'back' ? `<img src="${face('smile')}" alt="" width="320" height="320">` : ''}${itemSvg(it)}</span>`;
const itOf = id => ITEMS.find(i => i.id === id), itOwn = it => it.p === 0 || Pet().own.includes(it.id), itOn = it => (isWear(it) ? Pet().wear : Pet().room)[it.k] === it.id, itLock = it => !itOwn(it) && !!it.alt && altitude() < it.alt;
SH.buy = id => { const it = itOf(id), p = points(); if (!it || itOwn(it) || itLock(it) || p < it.p) return; return { title: '本当に購入しますか？', cls: 'buy', html: `<div class="byb">${itPic(it)}<h3>${it.name}</h3><p class="byp"><span>${p.toLocaleString()}<small>pt</small></span>${ic('right')}<b>${(p - it.p).toLocaleString()}<small>pt</small></b></p><p class="mut">${it.p}ポイントを使います。</p></div><div class="act c">${btn('close', 'やめる')}${btn('buy:' + id, '購入する', '', 'pri big')}</div>` }; };
SH.bought = id => { const it = itOf(id), w = isWear(it); return { title: '購入しました！', cls: 'buy got', html: `<div class="byb">${itPic(it)}${hana('byh')}<h3>${it.name}</h3><p class="byq">${w ? '今着替えますか？' : '今かざりますか？'}</p></div><div class="act c">${btn('close', 'あとで')}${btn('dress:' + id, w ? '着替える' : 'かざる', '', 'pri big')}</div>` }; };
A.buy = (e, id) => { const it = itOf(id); if (!it || itOwn(it) || itLock(it) || points() < it.p) { closeSheet(); return; } const pt = clone(Pet()); pt.own.push(id); pt.spent += it.p; Store.put('me', pt); rm.msg = { f: 'love', t: `わあ、${it.name}だ！ ありがとう。` }; Mo.sh = '+'; openSheet('bought', id); };
// 「着替える」：まだ持っていない品は、先に買うかをきく
A.wearit = (e, id) => { const it = itOf(id); if (!it || itOn(it)) return; if (itOwn(it)) A.dress(e, id); else openSheet('buy', id); };
A.unwear = (e, id) => { const it = itOf(id), pt = clone(Pet()), w = isWear(it) ? pt.wear : pt.room; if (w[it.k] !== id || it.k === 'w' || it.k === 'f') return; delete w[it.k]; rm.msg = { f: 'smile', t: isWear(it) ? 'かるくなった！' : '部屋がすっきりしたね。' }; Store.put('me', pt); };
A.dress = async (e, id) => {
  const it = itOf(id); if (!it || !itOwn(it) || Stg.fn) return; const w = isWear(it), pt = clone(Pet()); closeSheet();
  Snd.duck(1); const s = Snd.hit('change', 1.7), p = ldShow(w ? '着替えています…' : 'もようがえをしています…', 4400);
  (w ? pt.wear : pt.room)[it.k] = id; rm.msg = { f: 'sparkle', t: w ? 'どう、にあう？' : '部屋のふんいきが変わったね！' }; Store.put('me', pt);     // 先に着せておく（とちゅうでとじても、着がえは終わっている）
  await p; s?.stop(1.2);
  await new Promise(ok => {
    Stg.open('rvl' + (w ? '' : ' rm'), `<i class="ray"></i><div class="rvf">${w ? fuwa('sparkle') : `<div class="room">${roomSvg()}${fuwa('sparkle')}</div>`}${spks(14)}</div><div class="rvt" role="status"><small>じゃーん！</small><b>${it.name}</b><p>${w ? 'どう、にあう？' : '部屋のふんいきが変わったね！'}</p>${btn('stgn', w ? 'にあう！' : 'いいね！', '', 'pri big')}</div><i class="flh"></i>`, ok, w ? '着がえたフワリン' : 'もようがえした部屋');
  });
  Stg.close(); Snd.duck(0); if (view === 'room') scrollTo({ top: 0, behavior: Mo.calm ? 'auto' : 'smooth' });
};
A.stgn = () => { };                                          // 舞台のボタン。おした合図は、舞台（#stg）のほうで受ける
// まわりにちらばる、きらきら
const spks = (n, r0 = 34, r1 = 58) => `<span class="spks" aria-hidden="true">${Array.from({ length: n }, (_, i) => { const a = (i + .5) / n * 6.283, r = r0 + (r1 - r0) * ((i * 7 % n) / n); return `<svg viewBox="-10 -10 20 20" style="left:${(50 + r * Math.cos(a)).toFixed(1)}%;top:${(50 + r * Math.sin(a)).toFixed(1)}%;--s:${(.55 + (i * 5 % 7) / 7).toFixed(2)};--d:${(i * 5 % n) * 90}ms"><path d="M0-10q1.6 8.4 10 10-8.4 1.6-10 10-1.6-8.4-10-10 8.4-1.6 10-10z" fill="${['#fff', '#ffe680', '#fff', '#bfe0fb'][i % 4]}"/></svg>`; }).join('')}</span>`;

// ---- 到着のカットイン ----
// 目じるし（MARKS）の高さをこえたら、いままでの空がガラスのように割れて、新しい場所に着く
const AW = '#fff', ART = {       // 0 0 400 420。下の40くらいは、地面や雲にかくれる
  333: `<defs><clipPath id="arT"><path d="M200 6l3 70 8 84 12 90 52 170h-34q-41-96-82 0h-34l52-170 12-90 8-84z"/></clipPath></defs><g clip-path="url(#arT)"><path d="M100 0h200v420H100z" fill="#e2492f"/><path d="M100 92h200v30H100zM100 176h200v30H100zM100 292h200v36H100z" fill="${AW}"/><path d="M200 0h100v420H200z" fill="#7a1710" opacity=".16"/><path d="M170 420l46-92-34-36 32-42M230 420l-46-92 34-36-32-42M190 206l20-44-14-40M210 206l-20-44 14-40" stroke="#8d2216" stroke-width="3" fill="none" opacity=".5"/></g><rect x="168" y="238" width="64" height="24" rx="5" fill="#f7fbff"/><path d="M173 246h54v7h-54z" fill="#5b7fa8"/><rect x="185" y="146" width="30" height="14" rx="4" fill="#f7fbff"/><path d="M189 151h22v4h-22z" fill="#5b7fa8"/>`,
  634: `<path d="M198.500 4h3l1 82h-5z" fill="#dfe9f4"/><path d="M194 82h12l2 48h-16z" fill="#f4f8fc"/><path d="M181 128h38l-5 24h-28z" fill="#fff"/><path d="M182.500 134h35l-2 8h-31z" fill="#6d93bd"/><path d="M190 152h20l7 60h-34z" fill="#eef4fa"/><path d="M168 208h64l-8 30h-48z" fill="#fff"/><path d="M170 215h60l-3 10h-54z" fill="#6d93bd"/><path d="M181 238h38l22 182h-82z" fill="#eef4fa"/><path d="M200 82h6l2 48h11l-5 24h-4l7 56h15l-8 30h-5l22 180h-41z" fill="#9fb9d6" opacity=".5"/><path d="M183 238l37 40-45 44 53 50-62 48M217 238l-37 40 45 44-53 50 62 48M190 152l22 28-26 28M210 152l-22 28 26 28" stroke="#8fadcc" stroke-width="2.500" fill="none"/>`,
  3776: `<path d="M-130 420L132 140q14-16 36-12 32 9 64 0 22-4 36 12l262 280z" fill="#4f82bd"/><path d="M232 128q22-4 36 12l262 280H262q20-140-30-292z" fill="#3c6ba6"/><path d="M62 215l70-75q14-16 36-12 32 9 64 0 22-4 36 12l70 75-34 4-26 26-36-34-34 44-36-40-34 28-24-26z" fill="${AW}"/><path d="M232 128q22-4 36 12l70 75-34 4-26 26-26-25q0-50-20-92z" fill="#d5e4f4"/>`,
  8849: `<path d="M-120 420L70 236l60 50 90-186 74 120 52-44 194 244z" fill="#6d92c2"/><path d="M220 100l74 120 52-44 194 244H250q34-160-30-320z" fill="#5178ab"/><path d="M220 100l48 78-22-6-14 34-20-26-34 24z" fill="${AW}"/><path d="M220 100l48 78-22-6-6 14q0-50-20-86zM70 236l34 28-20 4-12 18-16-14-20 6z" fill="#dbe8f6"/><path d="M220 102V58" stroke="#7a5530" stroke-width="4"/><path d="M222 58q16-8 30 2 12 6 20-2v24q-10 8-22 2-12-8-28 0z" fill="#e02f2a"/>`,
  10000: `<g transform="translate(200 236) rotate(-7)"><path d="M-30 6l-54 78h26L34 10z" fill="#c8d8ea"/><path d="M-176-14l-30-54h26l46 50z" fill="#e02f2a"/><path d="M-186-8q20-16 60-18H120q46 2 68 28 6 10-10 14-30 8-76 8h-190q-70-6-98-32z" fill="${AW}"/><path d="M-186-8q28 20 98 24h190q46 0 76-8 9-2 11-6-2 16-24 22-26 6-66 6H-84Q-160 26-186-8z" fill="#c8d8ea"/><path d="M130-24q28 4 44 18h-34q-10-6-10-18z" fill="#27405f"/>${[-104, -78, -52, -26, 0, 26, 52, 78, 104].map(x => `<rect x="${x}" y="-14" width="12" height="13" rx="4" fill="#4f82bd"/>`).join('')}<path d="M-8 14l-40 84h30L62 16z" fill="#e8f0f8"/><rect x="-14" y="52" width="38" height="15" rx="7" fill="#7f9bbd"/></g>`,
  25000: `<g fill="none" stroke-linecap="round"><path d="M-60 372Q200 250 460 372" stroke="#8ff0e0" stroke-width="46" opacity=".32"/><path d="M-60 338Q200 216 460 338" stroke="#a9f7c9" stroke-width="30" opacity=".34"/><path d="M-60 312Q200 190 460 312" stroke="#cfe9ff" stroke-width="12" opacity=".5"/></g>${[[96, 214, 1], [306, 196, .8], [200, 282, .72]].map(([x, y, s]) => `<g transform="translate(${x} ${y}) scale(${s})"><circle cx="-24" cy="14" r="22" fill="#4fd0e8"/><circle cx="24" cy="14" r="22" fill="#4fd0e8"/><circle cy="-12" r="25" fill="#8cecf6"/><circle cx="-8" cy="-20" r="6" fill="#fff" opacity=".8"/><text y="-4" text-anchor="middle" font-size="22" font-weight="900" fill="#0a3b63">O₃</text></g>`).join('')}`,
  50000: `<path d="M200 52c62 0 104 42 104 94 0 48-44 84-84 110h-40c-40-26-84-62-84-110 0-52 42-94 104-94z" fill="#f4f8fc"/><path d="M200 52c62 0 104 42 104 94 0 48-44 84-84 110h-20c30-30 46-72 46-110 0-40-16-76-46-94z" fill="#c3d6ea"/><ellipse cx="158" cy="112" rx="20" ry="28" fill="#fff" opacity=".9" transform="rotate(24 158 112)"/><path d="M182 256h36l-8 14h-20zM200 270v60" stroke="#27405f" stroke-width="3" fill="#e02f2a"/><rect x="176" y="328" width="48" height="36" rx="7" fill="#fff"/><path d="M176 340h48v10h-48z" fill="#e02f2a"/><path d="M224 338l24-12" stroke="#27405f" stroke-width="3"/>`,
  100000: `<g transform="translate(200 214) rotate(10)"><path d="M-16 118q16 84 16 92 0-8 16-92z" fill="#ffb02e"/><path d="M-9 118q9 50 9 56 0-6 9-56z" fill="#fff3c9"/><path d="M-40 60l-34 56 34-10zM40 60l34 56-34-10z" fill="#e02f2a"/><path d="M0-130c36 36 44 86 44 140 0 44-8 78-18 108h-52c-10-30-18-64-18-108 0-54 8-104 44-140z" fill="${AW}"/><path d="M0-130c36 36 44 86 44 140 0 44-8 78-18 108H4c14-60 18-170-4-248z" fill="#cddcec"/><path d="M0-130c16 16 27 36 34 58h-68c7-22 18-42 34-58z" fill="#e02f2a"/><circle cy="-22" r="20" fill="#27405f"/><circle cy="-22" r="14" fill="#7fc4f6"/><path d="M-27 112h54v10h-54z" fill="#7f9bbd"/></g>`,
  400000: `<g transform="translate(200 236) rotate(-9)"><path d="M-190-5h380v10h-380z" fill="#b9c9dc"/>${[-190, -128, 78, 140].map(x => `<g transform="translate(${x} 0)"><path d="M0-92h50v80H0zM0 12h50v80H0z" fill="#2f63c4"/><path d="M0-65h50M0-39h50M25-92v80M0 39h50M0 65h50M25 12v80" stroke="#9cc0f6" stroke-width="2.500"/></g>`).join('')}<rect x="-62" y="-20" width="124" height="40" rx="14" fill="${AW}"/><path d="M-62 0h124v6q0 14-14 14h-96q-14 0-14-14z" fill="#c8d8ea"/><rect x="-17" y="-62" width="34" height="124" rx="13" fill="#f2f6fb"/><path d="M0-62h4q13 0 13 13v98q0 13-13 13H0z" fill="#c8d8ea"/><circle cy="-34" r="7" fill="#4f82bd"/><circle cy="34" r="7" fill="#4f82bd"/><path d="M-40-20h6v40h-6zM34-20h6v40h-6z" fill="#e0a33a"/></g>`
};
// 着いた場所のけしき：空・目じるし・手前の地面や雲や地球
function arScene(m, h = new Date().getHours()) {
  const t = skyOf(h), nt = t === 'night', sp = m >= 1e5, hi = m >= 8849, [a, b] = sp ? SKY.space : hi && !nt ? SKY.high : SKY[t], cc = nt || sp ? '#8fa9dc' : t === 'pm' ? '#ffe9dc' : '#fff', cs = nt || sp ? '#6a86c4' : t === 'pm' ? '#f3b9a4' : '#cfe6fa';
  const bg = `<svg class="arsk" viewBox="0 0 800 520" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="arS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="800" height="520" fill="url(#arS)"/>${nt || sp || m >= 25000 ? stars(sp ? 120 : 70, 11, sp ? 520 : 340) : ''}${sp ? '' : cloud(276, 92, .5, .6, cc, cs) + cloud(520, 170, .62, .7, cc, cs) + cloud(130, 210, .8, .7, cc, cs) + cloud(690, 90, .8, .7, cc, cs)}</svg>`;
  const G = nt ? ['#1c3b6b', '#142c55'] : ['#7cc7a0', '#3f9b6b'], fg = m < 8849 ? `<path d="M0 60q200-52 420-18t380-14v132H0z" fill="${G[0]}"/><path d="M0 92q220-38 440-10t360-10v88H0z" fill="${G[1]}"/>${m < 3776 ? Array.from({ length: 26 }, (_, i) => { const x = i * 31 + 4, y = 24 + i * 37 % 34; return `<rect x="${x}" y="${y}" width="24" height="${110 - y}" rx="2" fill="${nt ? '#41568c' : i % 3 ? '#eaf2fa' : '#cfdfef'}"/><path d="M${x + 5} ${y + 8}h5v6h-5zM${x + 14} ${y + 8}h5v6h-5zM${x + 5} ${y + 20}h5v6h-5zM${x + 14} ${y + 20}h5v6h-5z" fill="${nt ? '#ffe08a' : '#8fb4d8'}"/>`; }).join('') + `<path d="M0 104q220-26 440-6t360-8v70H0z" fill="${G[1]}"/>` : ''}`
    : m >= 25000 ? `<path d="M-40 160Q400-34 840 160z" fill="#7cc4ff" opacity=".45"/><path d="M-40 176Q400-10 840 176z" fill="#2379d6"/><path d="M150 112q70-46 170-34 44 16-6 34-70 10-60 48h-150q-10-30 46-48zM470 84q90-6 150 34 40 30 10 42h-130q-10-34-40-44-20-18 10-32z" fill="#46b57c"/>`
      : [[70, 74, 1.5], [230, 92, 1.7], [400, 70, 1.6], [560, 94, 1.7], [730, 72, 1.6]].map(([x, y, s]) => cloud(x, y, s, 1, cc, cs)).join('') + `<path d="M0 100h800v60H0z" fill="${cs}"/>`;
  return bg + `<svg class="arma" viewBox="0 0 400 420" preserveAspectRatio="xMidYMax meet" aria-hidden="true">${ART[m] || ''}</svg><svg class="arfg" viewBox="0 0 800 160" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${fg}</svg>`;
}
const Arr = {
  q: null, top: 0, at: 0,
  base() { this.top = lastMark(altitude()).m; this.q = null; },          // 起動したとき・サンプルに切りかえたとき：もう着いている場所
  // 記録がふえたとき（store.js の addLog から）。前に着いた場所は、記録を消してからたしても、もう出さない
  pass(a) { const b = altitude(), m = lastMark(b).m, z = Math.max(this.top, P().ar || 0, lastMark(a).m); if (m <= z) return; this.top = m; this.q = { a: this.q ? this.q.a : Math.min(a, m - 1), b }; this.at = Date.now() + 900; Snd.load('glass'); },
  // 問題をといているとき・ノートを書いているとき・ほかの画面がひらいているときは、じゃまをしないで待つ
  tryIt() { if (!this.q || Date.now() < this.at || document.hidden || X?.run || $('dialog[open]') || $('#tour') || ['note', 'quiz', 'study'].includes(view) || document.activeElement?.matches('input:not([type=checkbox]):not([type=radio]),textarea,select')) return; const { a, b } = this.q; this.q = null; setP({ ar: Math.max(P().ar || 0, lastMark(b).m) }); this.show(a, b); },
  // 前の空を1まいの絵にする
  pic(a, W, H) { return new Promise(ok => { const im = new Image(), z = setTimeout(() => ok(null), 900); im.onload = () => { clearTimeout(z); ok(im); }; im.onerror = () => { clearTimeout(z); ok(null); }; im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(scene(a).replace('<svg ', `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" `)); }); },
  async show(a, b) {
    const m = lastMark(b), via = MARKS.filter(x => x.m > a && x.m < m.m && x.m).map(x => x.n), it = ITEMS.filter(i => i.alt > a && i.alt <= m.m && !itOwn(i)), calm = Mo.calm, W = innerWidth, H = innerHeight; if (this.on) return; this.on = 1;
    let im = null; if (!calm) [im] = await Promise.all([this.pic(a, W, H), Promise.race([Snd.load('glass'), naps(900)])]);
    const name = [...m.n], fs = Math.min(8.4, 78 / name.length);
    await new Promise(ok => {
      const d = Stg.open('arv' + (calm || !im ? ' hit still' : ''), `<div class="arn">${arScene(m.m)}</div><canvas aria-hidden="true"></canvas><i class="spd"></i><div class="arf">${fuwa('sparkle')}${spks(12, 40, 66)}</div>
        <div class="bnd"><div><small>高度 ${altTxt(m.m)}</small><b style="--fs:${fs}vw">${name.map((c, i) => `<i style="--i:${i}">${c}</i>`).join('')}</b></div><em>到着！</em></div>
        <div class="arb" role="status"><p><span class="vh">${m.n}に到着！</span>${[via.length && `${via.join('と、')}も通りすぎたよ。`, it.length && `部屋に「${it[0].name}」${it.length > 1 ? 'など' : ''}が登場！`].filter(Boolean).join('<br>') || (m.m >= 1e5 ? 'うわあ、宇宙だ！' : 'やったね！ ここまでのぼれたよ。')}</p>${btn('stgn', 'つづける', '', 'pri big')}</div><i class="flh"></i>`, ok, `${m.n}に到着`);
      if (!calm && im) this.crash(d, im, W, H); else Snd.duck(1);
    });
    this.on = 0; Stg.close(); Snd.duck(0); if (view === 'home' || view === 'room') redraw();
  },
  // ひびが入って、割れて、飛びちる。音の頂点（はじめから約0.3秒）に、割れるしゅんかんを合わせる
  crash(d, im, W, H) {
    const cv = $('canvas', d), k = Math.min(devicePixelRatio || 1, Math.sqrt(1.5e6 / (W * H))), g = cv.getContext('2d'), cx = W / 2, cy = H * .21, T1 = 520, T2 = 830, far = Math.hypot(Math.max(cx, W - cx), Math.max(cy, H - cy)); cv.width = W * k; cv.height = H * k; g.scale(k, k); g.drawImage(im, 0, 0, W, H);
    // ひび：まん中から外へのびる線と、輪。その間のひとつひとつが、かけらになる
    const N = W > 700 ? 15 : 12, R = [0, .1, .24, .44, .7, 1.12].map(x => x * far), an = Array.from({ length: N }, (_, i) => (i + (Math.random() - .5) * .62) / N * 6.2832), pt = R.map((r, j) => an.map(q => { const u = r * (1 + (j && j < 5 ? (Math.random() - .5) * .34 : 0)), w = q + (Math.random() - .5) * .12; return [cx + u * Math.cos(w), cy + u * Math.sin(w)]; }));
    const sh = []; for (let j = 0; j < 5; j++) for (let i = 0; i < N; i++) { const n = (i + 1) % N, A0 = pt[j][i], B0 = pt[j][n], C0 = pt[j + 1][n], D0 = pt[j + 1][i]; if (!j) sh.push([A0, C0, D0]); else if ((i + j) % 2) sh.push([A0, B0, C0], [A0, C0, D0]); else sh.push([A0, B0, D0], [B0, C0, D0]); }
    let ps = null; const cut = () => sh.map(l => {       // かけらを、先に1まいずつの小さな絵にしておく（動きがなめらかになる）
      const xs = l.map(p => p[0]), ys = l.map(p => p[1]), x0 = Math.max(-4, Math.min(...xs)), y0 = Math.max(-4, Math.min(...ys)), x1 = Math.min(W + 4, Math.max(...xs)), y1 = Math.min(H + 4, Math.max(...ys)), w = x1 - x0, h = y1 - y0; if (w < 3 || h < 3) return null;
      const c = document.createElement('canvas'), q = c.getContext('2d'); c.width = Math.ceil(w * k); c.height = Math.ceil(h * k); q.scale(k, k); q.translate(-x0, -y0); q.beginPath(); l.forEach((p, i) => i ? q.lineTo(...p) : q.moveTo(...p)); q.closePath(); q.save(); q.clip(); q.drawImage(im, 0, 0, W, H); q.fillStyle = `rgba(255,255,255,${(Math.random() * .3).toFixed(2)})`; q.fillRect(x0, y0, w, h); q.restore(); q.strokeStyle = 'rgba(255,255,255,.85)'; q.lineWidth = 1.6; q.stroke();
      const mx = x0 + w / 2, my = y0 + h / 2, dx = mx - cx, dy = my - cy, r = Math.hypot(dx, dy) || 1, sp = (.55 + Math.random() * .9) * far * (1.15 - .5 * Math.min(1, r / far));
      return { c, w, h, x: mx, y: my, vx: dx / r * sp + (Math.random() - .5) * 120, vy: dy / r * sp - far * .22, a: 0, va: (Math.random() - .5) * 9, f: 0, vf: (Math.random() - .5) * 11, z: (Math.random() - .25) * 1.1 };
    }).filter(Boolean);
    const fw = $('.arf', d), up = Mo.run(fw, [{ transform: `translate(-50%,${H * .72}px) scale(.5)` }, { transform: `translate(-50%,${H * .1}px) scale(.86)`, offset: .62, easing: 'cubic-bezier(.6,0,1,.6)' }, { transform: 'translate(-50%,-50%) scale(1.12)' }], T2, { easing: 'cubic-bezier(.2,.7,.4,1)', fill: 'both' });
    let t0 = 0, t9 = 0; Snd.duck(1); let snd = Snd.hit('glass', .75, T1 / 1e3);
    const line = (p, q, n, w) => { g.beginPath(); g.moveTo(...p); g.lineTo(p[0] + (q[0] - p[0]) * n, p[1] + (q[1] - p[1]) * n); g.lineWidth = w; g.stroke(); };
    const step = t => {
      if (!cv.isConnected || !d.open) { snd?.stop(.4); return; } if (!t0) t0 = t; const e = t - t0;
      if (e < T1) { requestAnimationFrame(step); return; } if (!ps) ps = cut();
      if (e < T2) {                                          // ひびがひろがる
        const n = (e - T1) / (T2 - T1) * 5.4; g.drawImage(im, 0, 0, W, H); for (const [c, o, w] of [['rgba(10,40,90,.4)', 1.4, 3.4], ['#fff', 0, 2.2]]) { g.strokeStyle = c; g.save(); g.translate(o, o); for (let j = 0; j < 5; j++) { const f = Math.min(1, n - j * .9); if (f <= 0) break; for (let i = 0; i < N; i++) { line(pt[j][i], pt[j + 1][i], f, w); if (f >= 1) line(pt[j + 1][i], pt[j + 1][(i + 1) % N], Math.min(1, n - j * .9 - 1 + .4), w * .7); } } g.restore(); }
        requestAnimationFrame(step); return;
      }
      if (!t9) { t9 = t; d.classList.add('hit'); up?.finish(); up?.cancel(); }
      const s = (t - t9) / 1e3, L = 1.5; g.clearRect(0, 0, W, H); if (s > L) { cv.remove(); return; }
      for (const p of ps) { const x = p.x + p.vx * s, y = p.y + p.vy * s + .5 * far * 2.5 * s * s; if (y - p.h > H) continue; const z = Math.max(.1, 1 + p.z * s * 1.6); g.save(); g.globalAlpha = Math.max(0, Math.min(1, (L - s) * 1.7)); g.translate(x, y); g.rotate(p.va * s); g.scale(z * Math.cos(p.vf * s), z); g.drawImage(p.c, -p.w / 2, -p.h / 2, p.w, p.h); g.restore(); }
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
};
A.arv = (e, m) => { const x = MARKS.find(k => k.m === +m); if (x && altitude() >= x.m) Arr.show(x.m - 1, x.m); };          // 部屋の「のぼってきた空」から、もう一度見る

// ---- タイトル画面 ----
// ひらいたときに出す。タイマーが動いているときと、30分以内にひらきなおしたときは出さない
const IKEY = 'study-fuwari-in';
const Ttl = {
  on: 0, p: Promise.resolve(), ok: null,
  need(st) { if (st || T.run || X?.run) return false; try { return !(Date.now() - (+sessionStorage.getItem(IKEY) || 0) < 18e5); } catch (e) { return true; } },
  mark() { if (!Ttl.on) try { sessionStorage.setItem(IKEY, Date.now()); } catch (e) { } },
  open() {
    if (this.on) return this.p; let d = $('#ttl'); if (!d) { d = document.createElement('dialog'); d.id = 'ttl'; d.setAttribute('aria-labelledby', 'ttN'); document.body.append(d); d.addEventListener('cancel', e => e.preventDefault()); d.addEventListener('keydown', noEsc); d.addEventListener('close', () => { if (this.on && !this.go) this.end(); }); }
    this.on = 1; this.go = 0; this.p = new Promise(r => { this.ok = r; }); const t = skyOf(new Date().getHours()), nt = t === 'night', [a, b] = SKY[t], cc = nt ? '#8fa9dc' : t === 'pm' ? '#ffe9dc' : '#fff', cs = nt ? '#6a86c4' : t === 'pm' ? '#f3b9a4' : '#cfe6fa', cl = (n, s, o) => `<svg class="ttc" viewBox="-85 -50 170 80" style="--y:${n[0]}%;--w:${n[1]}px;--t:${n[2]}s;--b:${n[3]}s;opacity:${o}">${cloud(0, 0, 1, 1, cc, cs)}</svg>`;
    d.className = nt ? 'nt' : ''; d.innerHTML = `<div class="ttb" style="background:linear-gradient(${a},${b})">${nt ? `<svg viewBox="0 0 800 520" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${stars(110, 5, 520)}</svg>` : ''}${[[[8, 150, 70, -12], 1, .8], [[25, 100, 95, -60], 1, .6], [[50, 190, 80, -44], 1, .75], [[68, 120, 110, -20], 1, .6]].map(x => cl(...x)).join('')}<svg class="ttg" viewBox="0 0 800 150" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${[[60, 88, 1.7], [215, 104, 1.8], [390, 86, 1.7], [560, 106, 1.8], [735, 88, 1.7]].map(([x, y, s]) => cloud(x, y, s, 1, cc, cs)).join('')}<path d="M0 116h800v34H0z" fill="${cs}"/></svg></div>
      <div class="ttw"><h1 id="ttN" aria-label="StudyFuwari">${['Study', 'Fuwari'].map((w, k) => `<span aria-hidden="true">${[...w].map((c, i) => `<i style="--i:${i + k * 5}">${c}</i>`).join('')}</span>`).join('')}</h1><p class="ttv">Ver Beta（${NEWS}）</p><div class="ttf">${fuwa('smile', 'fl')}</div><div id="ttA"></div></div><div id="ttS"></div>`;
    this.h = ''; this.draw(); d.showModal(); $('#ttA .pri', d)?.focus({ preventScroll: true }); Ld.get(); Snd.load('tap'); return this.p;
  },
  draw() {
    const e = $('#ttA'); if (!e) return; const p = P(), y = p.done, s = Store.status, ac = !WEB && s !== 'local' && s !== 'memory';
    const h = y ? `<p class="ttu">${ac ? '' : 'ゲスト：'}<b>${p.name ? esc(p.name) + 'さん' : 'おかえりなさい'}</b><span>高度 ${altTxt(altitude())}</span></p>${btn('ttin', 'つづきから', 'play', 'pri big')}<small>${ac ? 'Claudeアカウントに保存しています' : 'ゲストでログイン中。<br>記録はこの端末の中にあります'}</small>`
      : `${btn('ttin', ac ? 'はじめる' : 'ゲストログイン', 'play', 'pri big')}<small>${ac ? '記録は、あなたのClaudeアカウントに保存します' : '登録なしで、すぐに使えます。<br>記録はこの端末の中だけに保存します'}</small>`;
    if (h !== this.h) { this.h = h; e.innerHTML = h; } const o = sndAll(); $('#ttS').innerHTML = `<button type="button" class="btn" data-a="sndall" aria-pressed="${!!o}">${ic('sound')}<span>音 ${o ? 'オン' : 'オフ'}</span></button>`;
  },
  end() { const d = $('#ttl'); this.on = 0; if (d?.open) d.close(); if (d) d.innerHTML = ''; this.mark(); this.ok?.(); }
};
A.ttin = async () => { if (!Ttl.on || Ttl.go) return; Ttl.go = 1; await ldShow('じゅんびしています…', 2600); scrollTo(0, 0); Ttl.end(); Stg.close(); };
A.totitle = () => { closeSheet(); go('home'); Ttl.open(); };
addEventListener('pagehide', Ttl.mark); document.addEventListener('visibilitychange', () => { if (document.hidden) Ttl.mark(); });
