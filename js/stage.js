// ===== 演出：BGMと効果音・フワリンの声・ロード画面・着がえ・到着のカットイン・ロゴとタイトル =====
// media/ の音と動画は、StudyFuwariのために用意したもの。読みこめないときも、絵と動きだけで同じように進む。

// ---- BGMと効果音 ----
// 音の設定は端末ごと（学校のタブレットと家のスマホで変えられるように、プロフィールには入れない）
const NKEY = 'study-fuwari-sound', NDEF = { bgm: 1, se: 1, vo: 1, bv: 40 };
// フワリンの声は3つ（ふつう・なやんでいるとき・うれしいとき）。表情で決める
const VOICE = { question: 'fuwa2', sad: 'fuwa2', cry: 'fuwa2', panic: 'fuwa2', love: 'fuwa3', sparkle: 'fuwa3', grin: 'fuwa3' }, SONG = ['bgm', 'title', 'shop'];
const Snd = {
  o: { ...NDEF }, b: {}, q: {}, no: {}, src: null, g: null, k: 'bgm', v: 0, pos: { bgm: 0, title: 0, shop: 0 }, t0: 0, on: 0, dk: 0, cv: 0, tp: 0,
  init() { try { const o = JSON.parse(localStorage.getItem(NKEY) || '{}'); Object.assign(this.o, 'se' in o ? { vo: o.se } : {}, o); } catch (e) { } },     // 声ができる前に音を止めていた人には、声も止めておく
  set(o) { Object.assign(this.o, o); try { localStorage.setItem(NKEY, JSON.stringify(this.o)); } catch (e) { } this.sync(); },
  // ファイルを読んで、鳴らせる形にしておく。BGMは長いので、軽い形（32kHz）のままで持つ
  load(k) {
    if (this.q[k]) return this.q[k]; if (Date.now() - (this.no[k] || 0) < 3e4) return Promise.resolve(null);
    return this.q[k] = (async () => {
      const r = await fetch(`media/${k}.mp3`); if (!r.ok) throw new Error('media'); const d = await r.arrayBuffer(), OC = window.OfflineAudioContext || window.webkitOfflineAudioContext; let c; try { c = new OC(1, 1, SONG.includes(k) ? 32000 : 44100); } catch (e) { c = Amb.ctx(); }
      return this.b[k] = await new Promise((ok, ng) => { const p = c.decodeAudioData(d, ok, ng); if (p?.catch) p.catch(ng); });
    })().catch(() => { delete this.q[k]; this.no[k] = Date.now(); return null; });
  },
  // 効果音を1回。まだ用意できていないときは、鳴らさない
  hit(k, v = .5, at = 0, rate = 1) {
    if (!this.o[k.startsWith('fuwa') ? 'vo' : 'se'] || actx?.state !== 'running') return null; const b = this.b[k]; if (!b) { this.load(k); return null; }
    try { const s = actx.createBufferSource(), g = actx.createGain(); s.buffer = b; s.playbackRate.value = rate; g.gain.value = v; s.connect(g).connect(actx.destination); s.start(actx.currentTime + at); return { stop(sec = .5) { try { const t = actx.currentTime; g.gain.setValueAtTime(v, t); g.gain.linearRampToValueAtTime(0, t + sec); s.stop(t + sec + .1); } catch (e) { } } }; } catch (e) { return null; }
  },
  // ok：決めるボタン（はじめる・答える・保存・購入など）をおした音
  tap(ok) { const t = performance.now(); if (t - this.tp < 70) return; this.tp = t; this.la?.stop(.05); this.la = ok && this.hit('ok', .36) || this.hit('tap', .32); },
  // いま、勉強や英語の音声のじゃまになるか
  busy() { return !!(X?.run || T?.run && (T.mode === 'sw' || T.phase === 'focus') || Lsn.on || window.speechSynthesis?.speaking); },
  // フワリンの声。c は表情、at は何秒後か。前の声が残っていたら、そちらを止める。まだ読みこみ中なら、すぐ来たときだけ鳴らす
  say(c, at = 0) {
    if (!this.o.vo || actx?.state !== 'running' || document.hidden || this.busy()) return; const k = VOICE[c] || 'fuwa', t = performance.now(), n = this.vn = (this.vn || 0) + 1;
    this.load(k).then(b => { const w = (performance.now() - t) / 1e3; if (!b || n !== this.vn || w > at + .8 || document.hidden || this.busy()) return; this.lv?.stop(.06); this.lv = this.hit(k, .55, Math.max(0, at - w), .97 + Math.random() * .06); });
  },
  vol() { return (this.o.bv / 100) ** 1.6; },
  // いま、BGMを流してよいか（流す大きさ。0なら止める）。集中しているとき・本番タイマー・英語の音声のあいだは流さない
  want() {
    if (!actx) return 0; if (Amb.k === 'cafe') return this.cv || Amb.vol();
    if (!this.on || !this.o.bgm || document.hidden || Amb.src || Ttl.on && (Ttl.lg || Ttl.go) || this.busy()) return 0;
    return this.vol() * (this.dk ? .15 : 1);
  },
  sync() {        // 0.25秒ごと（timer.js の時計）と、設定をかえたときに呼ぶ。タイトル画面ではタイトルの曲、ショップではショップの曲にかわる
    const v = this.want(), k = Amb.k === 'cafe' ? 'bgm' : Ttl.on ? 'title' : view === 'shop' ? 'shop' : 'bgm'; this.free(v); if (v === this.v && (!v || this.src && k === this.k)) return;
    try {
      const t = actx.currentTime, to = (x, sec) => { const p = this.g.gain, n = p.value; p.cancelScheduledValues(t); p.setValueAtTime(n, t); p.linearRampToValueAtTime(x, t + sec); };
      if (this.src && (!v || k !== this.k)) { const o = this.k, z = document.hidden ? .5 : o === 'title' ? 1.1 : v ? .7 : .5; this.pos[o] = (this.pos[o] + t - this.t0) % this.src.buffer.duration; to(0, z); this.src.stop(t + z + .1); this.src = null; }
      if (v && !this.b[k]) { this.v = 0; if (!navigator.connection?.saveData) this.load(k); return; }
      if (v && this.src) to(v, .4);
      else if (v) { const s = this.src = actx.createBufferSource(); this.g = actx.createGain(); s.buffer = this.b[k]; s.loop = true; this.g.gain.value = 0; s.connect(this.g).connect(actx.destination); s.start(t, this.pos[k]); this.t0 = t; to(v, k === 'title' ? .3 : k === 'shop' ? .8 : 1.6); }
      this.k = k;
    } catch (e) { this.src = null; }
    this.v = v;
  },
  duck(v) { this.dk = v; this.sync(); },
  // 集中しているあいだは曲を流さないので、手ばなしておく（曲は大きい。iPadなどは、重いページを裏で勝手にとじることがある）。休けいになったら、また読む
  free(v) { if (v || !this.busy()) { this.fa = 0; return; } const t = performance.now(); if (!this.fa) { this.fa = t; return; } if (t - this.fa < 8000 || this.src) return; SONG.forEach(k => { delete this.b[k]; delete this.q[k]; }); Ld.free(); }
};
Snd.init();
// ブラウザの決まりで、最初にさわったときから音を出せる。電話などで止まったあとも、さわるともどる
const sndOn = () => { if (!sndAll() || actx?.state === 'running' && Snd.on) return; if (!Amb.ctx()) return; if (!Snd.on) { Snd.on = 1; ['tap', 'ok', 'fuwa', 'fuwa2', 'fuwa3'].forEach(k => Snd.load(k)); } Snd.sync(); };
['pointerup', 'keydown'].forEach(n => document.addEventListener(n, sndOn, { capture: true, passive: true }));
// タップ音：ボタンやリンクをおしたとき（自分でおしたときだけ。プログラムが進めたときは鳴らさない）
// 決めるボタン（青いボタンと、タイマーの「はじめる」）は、決定の音。何度もつづけておす「つぎへ」は、ふつうの音のまま
const isOk = b => b.matches('.btn.pri,.btn[data-a=trun]') && b.getAttribute('aria-disabled') !== 'true' && !/^(qnext|cnext|trnext|lmv)\b/.test(b.dataset.a || '');
document.addEventListener('click', e => {
  if (!e.isTrusted || !Snd.o.se) return; const b = e.target.closest?.('button,a[href],summary,label.sw,label.btn,.pick label,[data-a]'); if (!b || b.disabled) return;
  const k = isOk(b); if (actx?.state === 'running') Snd.tap(k); else Amb.ctx()?.resume().then(() => Snd.tap(k)).catch(() => { });
}, true);
document.addEventListener('visibilitychange', () => Snd.sync());
const sndAll = () => Snd.o.bgm || Snd.o.se || Snd.o.vo;
A.sndall = () => { const v = sndAll() ? 0 : 1; Snd.set({ bgm: v, se: v, vo: v }); if (v) { sndOn(); Snd.load('tap').then(() => Snd.tap()); } if (Ttl.on) Ttl.draw(); };
A.snd = e => { Snd.set({ [e.dataset.k]: e.checked ? 1 : 0 }); if (e.checked) sndOn(); if (view === 'config') draw(); if (e.dataset.k === 'vo') Snd.say('smile', .15); };
const sndHtml = () => { const sw = (id, k, t, n) => `<label class="sw"><input id="${id}" type="checkbox" data-c="snd" data-k="${k}"${Snd.o[k] ? ' checked' : ''}><span>${t}<small>${n}</small></span></label>`; return `${sw('sdB', 'bgm', 'BGMを流す', 'タイトルと、ふだんの画面で。集中しているあいだは、止まります')}${Snd.o.bgm ? `<label class="vol"><span>BGMの大きさ</span><input id="sdV" type="range" min="5" max="100" step="5" value="${Snd.o.bv}"></label>` : ''}${sw('sdS', 'se', 'タップ音と効果音を鳴らす', '決定の音、着がえと到着の音も')}${sw('sdF', 'vo', 'フワリンの声を出す', 'さわったときや、問題が終わったときに')}`; };
const sndInit = () => { const v = $('#sdV'); if (v) v.oninput = () => Snd.set({ bv: +v.value }); };

// ---- 全画面の舞台（着がえ・到着） ----
// さわると次へ進む。出たばかりのときは、つづけておした指で飛ばさない
const Stg = {
  fn: null, at: 0, lk: 0,                                     // lk：さわっても進めない（ロード画面）
  open(cls, html, fn, lb) {
    let d = $('#stg'); if (!d) { d = document.createElement('dialog'); d.id = 'stg'; document.body.append(d); d.addEventListener('cancel', e => { e.preventDefault(); Stg.next(); }); d.addEventListener('keydown', noEsc); d.addEventListener('click', () => Stg.next()); d.addEventListener('close', () => { if (!d.open && Stg.fn) { if (Stg.lk) d.showModal(); else Stg.go(); } }); }
    clearTimeout(Stg.ct); d.classList.remove('out'); d.className = cls; d.setAttribute('aria-label', lb); d.innerHTML = html; Stg.fn = fn; Stg.lk = 0; Stg.at = performance.now(); if (!d.open) d.showModal(); return d;
  },
  next() { if (!Stg.lk && performance.now() - Stg.at > 450) Stg.go(); },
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
  free() { const v = this.v; if (v && !v.isConnected) { this.v = null; v.removeAttribute('src'); v.load(); } },
  fin(d) { const m = $('.ldm', d); m?.classList.add('fin'); const v = this.v; if (v?.isConnected) try { v.wt = 0; v.currentTime = Math.max(v.currentTime, LDS - .35); v.playbackRate = 1; } catch (e) { } }
};
// きまった時間だけ流す。さわっても、とばせない
const ldShow = (t, ms) => new Promise(ok => { let z = 0; const end = () => { clearTimeout(z); Stg.fn = null; ok(); }, d = Stg.open('ldf', Ld.html(t), end, t); Stg.lk = 1; if (Mo.calm) ms = Math.min(ms, 1100); Ld.run(d, ms); z = setTimeout(end, ms); });

// ---- 着がえ・もようがえ ----
// ショップで交換 → プレゼントボックスでうけとる（ここまで shop.js）→ 今着替えますか？ → 着替えています → おひろめ
const isWear = it => it.k.length > 1 && it.k in KN, setWear = it => Object.fromEntries(it.l.map(i => [itOf(i).k, i])), itPic = (it, solo) => isSet(it) ? `<span class="itp st">${fuwa('grin', '', setWear(it))}</span>` : it.k === 'body' || it.k === 'back' ? `<span class="itp fw${solo ? ' so' : ''}">${fuwa('smile', '', { [it.k]: it.id })}</span>` : `<span class="itp ${isWear(it) ? 'w' : it.k in KN ? 'r' : 'g'}${solo ? ' so' : ''}">${!solo && isWear(it) ? `<img src="${face('smile')}" alt="" width="320" height="320">` : ''}${itemSvg(it, solo)}</span>`;
const isSet = it => it.k === 'set', itOf = id => ITEMS.find(i => i.id === id) || GOODS.find(i => i.id === id) || SETS.find(i => i.id === id), itOwn = it => isSet(it) ? it.l.every(i => itOwn(itOf(i))) : it.p === 0 && !it.nb || Pet().own.includes(it.id), itOn = it => isSet(it) ? it.l.every(i => itOn(itOf(i))) : (it.k === 'fr' ? Pet().fr : (isWear(it) ? Pet().wear : Pet().room)[it.k]) === it.id, itLock = it => !itOwn(it) && !!it.alt && altitude() < it.alt;
A.wearit = (e, id) => { const it = itOf(id); if (it && itOwn(it) && !itOn(it)) A.dress(e, id); };
A.unwear = (e, id) => { const it = itOf(id), pt = clone(Pet()), w = isWear(it) ? pt.wear : pt.room; if (w[it.k] !== id || it.k === 'w' || it.k === 'f') return; delete w[it.k]; rm.msg = { f: 'smile', t: isWear(it) ? 'かるくなった！' : '部屋がすっきりしたね。' }; Store.put('me', pt); };
A.dress = async (e, id) => {
  const it = itOf(id); if (!it || !itOwn(it) || Stg.fn) return; const s1 = isSet(it), w = s1 || isWear(it), pt = clone(Pet()); closeSheet();
  Snd.duck(1); const s = Snd.hit('change', 1.7), p = ldShow(w ? '着替えています…' : 'もようがえをしています…', 4400);
  if (s1) pt.wear = setWear(it); else (w ? pt.wear : pt.room)[it.k] = id; rm.msg = { f: 'sparkle', t: w ? 'どう、にあう？' : '部屋のふんいきが変わったね！' }; Store.put('me', pt);     // 先に着せておく（とちゅうでとじても、着がえは終わっている）
  await p; s?.stop(1.2); Snd.say('sparkle', .35);
  await new Promise(ok => {
    Stg.open('rvl' + (w ? '' : ' rm'), `<i class="ray"></i><div class="rvf">${w ? fuwa('sparkle') : `<div class="room">${roomSvg()}${fuwa('sparkle')}</div>`}${spks(14)}</div><div class="rvt" role="status"><small>じゃーん！</small><b>${it.name}</b><p>${fwa(w ? 'どう、にあう？' : '部屋のふんいきが変わったね！')}</p>${btn('stgn', w ? 'にあう！' : 'いいね！', '', 'pri big')}</div><i class="flh"></i>`, ok, w ? '着がえたフワリン' : 'もようがえした部屋');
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
  const co = cosOf(m); if (co) return `<svg class="arsk" viewBox="0 0 800 520" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${cosSky(co, 'arS', 11)}</svg><svg class="arma" viewBox="0 0 400 420" preserveAspectRatio="xMidYMax meet" aria-hidden="true">${co.art}</svg><svg class="arfg" viewBox="0 0 800 160" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path d="M0 146h800v20H0z" fill="#6a86c4"/>${[[60, 118, 1.4], [226, 138, 1.6], [400, 122, 1.5], [572, 140, 1.6], [742, 116, 1.4]].map(([x, y, s]) => cloud(x, y, s, 1, '#8fa9dc', '#6a86c4')).join('')}</svg>`;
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
        <div class="bnd"><div><small>${m.m > 4e5 ? `地球から 約${altTxt(m.m)}` : `高度 ${altTxt(m.m)}`}</small><b style="--fs:${fs}vw">${name.map((c, i) => `<i style="--i:${i}">${c}</i>`).join('')}</b></div><em>到着！</em></div>
        <div class="arb" role="status"><p><span class="vh">${m.n}に到着！</span>${fwa([via.length && `${via.join('と、')}も通りすぎたよ。`, cosOf(m.m)?.t, it.length && `ショップに「${it[0].name}」${it.length > 1 ? 'など' : ''}が登場！`].filter(Boolean).join('<br>') || (m.m >= 1e5 ? '宇宙だ！' : 'やったね！ ここまでのぼれたよ。'))}</p>${btn('stgn', 'つづける', '', 'pri big')}</div><i class="flh"></i>`, ok, `${m.n}に到着`);
      if (!calm && im) this.crash(d, im, W, H); else { Snd.duck(1); Snd.say('sparkle', .3); }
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
      if (!t9) { t9 = t; d.classList.add('hit'); up?.finish(); up?.cancel(); Snd.say('sparkle', 1.35); }
      const s = (t - t9) / 1e3, L = 1.5; g.clearRect(0, 0, W, H); if (s > L) { cv.remove(); return; }
      for (const p of ps) { const x = p.x + p.vx * s, y = p.y + p.vy * s + .5 * far * 2.5 * s * s; if (y - p.h > H) continue; const z = Math.max(.1, 1 + p.z * s * 1.6); g.save(); g.globalAlpha = Math.max(0, Math.min(1, (L - s) * 1.7)); g.translate(x, y); g.rotate(p.va * s); g.scale(z * Math.cos(p.vf * s), z); g.drawImage(p.c, -p.w / 2, -p.h / 2, p.w, p.h); g.restore(); }
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
};
A.arv = (e, m) => { const x = MARKS.find(k => k.m === +m); if (x && altitude() >= x.m) Arr.show(x.m - 1, x.m); };          // 部屋の「のぼってきた空」から、もう一度見る

// ---- ロゴとタイトル画面 ----
// ひらいたときに出す（ロゴ→タイトル）。タイマーが動いているとき・はかった時間が残っているときと、30分以内にひらきなおしたときは出さない
const IKEY = 'study-fuwari-in';
// ロゴの文字（Noto Serif JP の字の形を、線にしたもの。どの端末でも同じに見える）
const GRP = `<svg viewBox="39 -814 7874 1077" aria-hidden="true"><path d="M43 0V-33L200 -49H244L403 -33V0ZM134 0Q136 -86 136 -173Q137 -260 137 -349V-394Q137 -483 136 -570Q136 -657 134 -744H296Q294 -658 294 -570Q293 -481 293 -389V-360Q293 -265 294 -176Q294 -87 296 0ZM215 -361V-397H465V-361ZM452 -254 437 -365V-395L452 -503H500V-254ZM43 -710V-744H215V-696H200ZM560 -548 507 -743 586 -705H215V-744H615V-548ZM885 17Q811 17 768 -29Q726 -75 727 -188L730 -501L761 -478L658 -497V-524L869 -551L882 -541L876 -391V-176Q876 -113 898 -88Q920 -64 959 -64Q1001 -64 1038 -90Q1074 -117 1102 -157L1138 -103H1085Q1048 -51 998 -17Q949 17 885 17ZM1076 13 1071 -108V-111L1074 -484L1005 -497V-519L1213 -551L1224 -541L1220 -391V-35L1286 -29V1ZM1539 3 1346 -541H1498L1630 -116L1615 -115L1619 -127L1756 -541H1830L1977 -115H1959L1963 -126L2087 -541H2134L1948 3H1884L1732 -443H1763L1755 -423L1602 3ZM1307 -511V-541H1592V-511L1461 -499H1411ZM1670 -511V-541H1924V-511L1817 -499H1778ZM1989 -511V-541H2194V-511L2109 -499H2092ZM2374 17Q2311 17 2270 -19Q2229 -55 2229 -118Q2229 -163 2248 -196Q2267 -229 2313 -254Q2359 -280 2437 -302Q2476 -313 2526 -326Q2577 -339 2617 -349V-323Q2577 -313 2537 -302Q2497 -291 2473 -282Q2421 -260 2394 -226Q2366 -191 2366 -138Q2366 -93 2388 -70Q2409 -48 2445 -48Q2459 -48 2476 -55Q2494 -62 2518 -81Q2541 -100 2573 -136L2590 -81H2552Q2524 -50 2499 -28Q2474 -6 2444 6Q2415 17 2374 17ZM2657 16Q2603 16 2576 -14Q2548 -43 2540 -92V-95V-387Q2540 -440 2530 -470Q2521 -499 2498 -511Q2476 -523 2438 -523Q2413 -523 2386 -518Q2360 -512 2323 -498L2390 -523L2381 -446Q2379 -398 2358 -378Q2338 -359 2311 -359Q2259 -359 2246 -408Q2254 -477 2316 -517Q2378 -557 2489 -557Q2593 -557 2639 -510Q2685 -463 2685 -357V-91Q2685 -60 2693 -48Q2701 -35 2716 -35Q2728 -35 2738 -43Q2748 -51 2761 -71L2779 -58Q2760 -19 2731 -2Q2702 16 2657 16ZM2828 0V-30L2935 -42H3033L3143 -30V0ZM2896 0Q2897 -26 2898 -68Q2898 -110 2898 -156Q2899 -202 2899 -236V-316Q2899 -366 2898 -398Q2898 -429 2896 -465L2820 -473V-497L3027 -556L3040 -547L3048 -404V-403V-236Q3048 -202 3048 -156Q3049 -110 3050 -68Q3050 -26 3051 0ZM3048 -321 3012 -383H3041Q3055 -440 3082 -479Q3109 -518 3142 -538Q3175 -557 3207 -557Q3242 -557 3268 -541Q3294 -525 3301 -484Q3300 -452 3284 -430Q3267 -407 3231 -407Q3205 -407 3186 -422Q3166 -437 3147 -464L3124 -491L3158 -485Q3118 -461 3092 -423Q3065 -385 3048 -321ZM3356 0V-30L3462 -41H3532L3640 -30V0ZM3423 0Q3424 -26 3424 -68Q3425 -110 3426 -156Q3426 -202 3426 -236V-313Q3426 -363 3426 -398Q3425 -433 3423 -468L3347 -475V-500L3566 -556L3578 -547L3575 -390V-236Q3575 -202 3576 -156Q3576 -110 3577 -68Q3578 -26 3579 0ZM3496 -655Q3463 -655 3439 -676Q3415 -698 3415 -733Q3415 -767 3439 -788Q3463 -810 3496 -810Q3530 -810 3554 -788Q3577 -767 3577 -733Q3577 -698 3554 -676Q3530 -655 3496 -655ZM3720 0V-30L3825 -41H3896L4003 -30V0ZM3788 0Q3789 -26 3790 -68Q3790 -110 3790 -156Q3791 -202 3791 -236V-316Q3791 -365 3790 -397Q3790 -429 3788 -465L3712 -473V-497L3919 -556L3932 -547L3940 -435V-432V-236Q3940 -202 3940 -156Q3941 -110 3942 -68Q3942 -26 3943 0ZM4067 0V-30L4170 -41H4240L4349 -30V0ZM4133 0Q4134 -26 4134 -68Q4135 -109 4136 -155Q4136 -201 4136 -236V-376Q4136 -437 4118 -462Q4099 -486 4063 -486Q4033 -486 3990 -462Q3947 -438 3904 -386L3900 -431H3916Q3973 -504 4023 -530Q4073 -557 4127 -557Q4197 -557 4240 -510Q4284 -464 4284 -365V-236Q4284 -201 4284 -155Q4285 -109 4286 -68Q4287 -26 4288 0ZM5092 19Q4975 19 4886 -28Q4798 -76 4748 -164Q4699 -252 4699 -374Q4699 -494 4750 -581Q4800 -668 4890 -716Q4980 -763 5098 -763Q5164 -763 5216 -749Q5269 -735 5315 -709L5312 -529H5253L5197 -736L5275 -707V-665Q5234 -698 5198 -712Q5163 -726 5118 -726Q5046 -726 4988 -687Q4930 -648 4896 -569Q4863 -490 4863 -372Q4863 -262 4896 -182Q4928 -103 4984 -60Q5039 -18 5109 -18Q5144 -18 5176 -25Q5208 -32 5239 -44L5187 -14V-100Q5187 -167 5186 -232Q5185 -296 5183 -364H5338Q5337 -300 5336 -234Q5334 -169 5334 -96V-46Q5276 -12 5219 4Q5162 19 5092 19ZM5076 -331V-364H5400V-331L5277 -315H5215ZM5464 0V-30L5571 -42H5669L5779 -30V0ZM5532 0Q5533 -26 5534 -68Q5534 -110 5534 -156Q5535 -202 5535 -236V-316Q5535 -366 5534 -398Q5534 -429 5532 -465L5456 -473V-497L5663 -556L5676 -547L5684 -404V-403V-236Q5684 -202 5684 -156Q5685 -110 5686 -68Q5686 -26 5687 0ZM5684 -321 5648 -383H5677Q5691 -440 5718 -479Q5745 -518 5778 -538Q5811 -557 5843 -557Q5878 -557 5904 -541Q5930 -525 5937 -484Q5936 -452 5920 -430Q5903 -407 5867 -407Q5841 -407 5822 -422Q5802 -437 5783 -464L5760 -491L5794 -485Q5754 -461 5728 -423Q5701 -385 5684 -321ZM6247 17Q6165 17 6102 -18Q6040 -54 6005 -120Q5970 -185 5970 -273Q5970 -362 6008 -426Q6045 -489 6108 -523Q6172 -557 6247 -557Q6324 -557 6387 -524Q6450 -490 6488 -426Q6526 -363 6526 -273Q6526 -184 6490 -119Q6455 -54 6392 -18Q6330 17 6247 17ZM6247 -18Q6305 -18 6336 -80Q6367 -143 6367 -271Q6367 -400 6336 -462Q6305 -523 6247 -523Q6191 -523 6160 -462Q6128 -400 6128 -271Q6128 -143 6160 -80Q6191 -18 6247 -18ZM6831 17Q6757 17 6714 -29Q6672 -75 6673 -188L6676 -501L6707 -478L6604 -497V-524L6815 -551L6828 -541L6822 -391V-176Q6822 -113 6844 -88Q6866 -64 6905 -64Q6947 -64 6984 -90Q7020 -117 7048 -157L7084 -103H7031Q6994 -51 6944 -17Q6895 17 6831 17ZM7022 13 7017 -108V-111L7020 -484L6951 -497V-519L7159 -551L7170 -541L7166 -391V-35L7232 -29V1ZM7302 259V230L7410 220H7501L7603 230V259ZM7371 259Q7372 215 7372 172Q7373 128 7374 86Q7374 45 7374 10V-314Q7374 -364 7374 -396Q7373 -429 7371 -465L7295 -473V-497L7499 -556L7512 -546L7521 -467L7523 -462V-75L7521 -61V10Q7521 44 7522 86Q7522 127 7522 171Q7523 215 7524 259ZM7669 17Q7620 17 7577 -7Q7534 -31 7498 -84H7486L7506 -96Q7531 -69 7556 -60Q7581 -50 7614 -50Q7654 -50 7684 -71Q7715 -92 7732 -141Q7750 -190 7750 -273Q7750 -393 7715 -442Q7680 -492 7620 -492Q7590 -492 7562 -480Q7534 -468 7498 -427L7483 -441H7490Q7528 -502 7580 -530Q7632 -557 7691 -557Q7753 -557 7802 -524Q7851 -492 7880 -428Q7909 -365 7909 -274Q7909 -184 7876 -119Q7844 -54 7790 -18Q7735 17 7669 17Z"/></svg>`;
const Ttl = {
  on: 0, lg: 0, p: Promise.resolve(), ok: null,
  need(st) { if (st || !fresh() || X?.on && !X.fin) return false; try { return !(Date.now() - (+sessionStorage.getItem(IKEY) || 0) < 18e5); } catch (e) { return true; } },
  mark() { if (!Ttl.on) try { sessionStorage.setItem(IKEY, Date.now()); } catch (e) { } },     // 1分ごと（timer.js）と、とじるときに
  // lg：先にロゴを出すか（「タイトルにもどる」では出さない）
  open(lg) {
    if (this.on) return this.p; let d = $('#ttl'); if (!d) { d = document.createElement('dialog'); d.id = 'ttl'; document.body.append(d); d.addEventListener('cancel', e => e.preventDefault()); d.addEventListener('keydown', e => { noEsc(e); if (this.lg && ['Enter', ' ', 'Escape'].includes(e.key)) { e.preventDefault(); this.skip(); } }); d.addEventListener('click', () => { if (this.lg) this.skip(); }); d.addEventListener('close', () => { if (this.on && !this.go) this.end(); }); }
    this.on = 1; this.go = 0; this.p = new Promise(r => { this.ok = r; }); Snd.pos.title = 0; Ld.get(); ['tap', 'ok', ...(Snd.o.bgm && !navigator.connection?.saveData ? ['title'] : [])].forEach(k => Snd.load(k));
    if (lg) this.logo(d); else this.body(d); d.showModal(); if (!lg) this.foc(d); return this.p;
  },
  // ロゴ：フェードインして、さわるとフェードアウト。3秒さわらなければ、自動でタイトルへ
  logo(d) {
    this.lg = 1; d.className = 'lg'; d.setAttribute('aria-label', 'Fuwarin Group'); d.innerHTML = `<div class="lgm" role="img" aria-label="Fuwarin Group"><img src="img/group.webp" alt="" width="719" height="752">${GRP}</div>`;
    const m = d.firstChild; Promise.race([$('img', m).decode().catch(() => { }), naps(1500)]).then(() => requestAnimationFrame(() => { if (this.lg !== 1) return; m.classList.add('in'); this.lz = setTimeout(() => this.skip(), 900 + 3000); }));
  },
  skip() {
    if (this.lg !== 1) return; this.lg = 2; clearTimeout(this.lz); const d = $('#ttl'), m = $('.lgm', d); m?.classList.add('out'); m?.classList.remove('in');
    setTimeout(() => { if (!this.on || this.lg !== 2) return; this.lg = 0; this.body(d, ' fw'); this.foc(d); }, 650);
  },
  foc(d) { $('#ttA .pri', d)?.focus({ preventScroll: true }); },
  body(d, cls = '') {
    const t = skyOf(new Date().getHours()), nt = t === 'night', [a, b] = SKY[t], cc = nt ? '#8fa9dc' : t === 'pm' ? '#ffe9dc' : '#fff', cs = nt ? '#6a86c4' : t === 'pm' ? '#f3b9a4' : '#cfe6fa', cl = (n, s, o) => `<svg class="ttc" viewBox="-85 -50 170 80" style="--y:${n[0]}%;--w:${n[1]}px;--t:${n[2]}s;--b:${n[3]}s;opacity:${o}">${cloud(0, 0, 1, 1, cc, cs)}</svg>`;
    d.className = (nt ? 'nt' : '') + cls; d.setAttribute('aria-label', 'StudyFuwari'); d.innerHTML = `<div class="ttb" style="background:linear-gradient(${a},${b})">${nt ? `<svg viewBox="0 0 800 520" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${stars(110, 5, 520)}</svg>` : ''}${[[[8, 150, 70, -12], 1, .8], [[25, 100, 95, -60], 1, .6], [[50, 190, 80, -44], 1, .75], [[68, 120, 110, -20], 1, .6]].map(x => cl(...x)).join('')}<svg class="ttg" viewBox="0 0 800 150" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${[[60, 88, 1.7], [215, 104, 1.8], [390, 86, 1.7], [560, 106, 1.8], [735, 88, 1.7]].map(([x, y, s]) => cloud(x, y, s, 1, cc, cs)).join('')}<path d="M0 116h800v34H0z" fill="${cs}"/></svg></div>
      <div class="ttw"><h1 id="ttN" aria-label="StudyFuwari">${['Study', 'Fuwari'].map((w, k) => `<span aria-hidden="true">${[...w].map((c, i) => `<i style="--i:${i + k * 5}">${c}</i>`).join('')}</span>`).join('')}</h1><p class="ttv">Ver Beta（${NEWS}）</p><div class="ttf">${fuwa('smile', 'fl')}</div><div id="ttA"></div></div><div id="ttS"></div><i class="flh"></i>`;
    this.h = ''; this.draw(); Snd.sync();
    // ふだんは、最初にさわるまで音を出せない。ブラウザがゆるしていれば、さわる前から曲が流れる
    if (Snd.o.bgm && !Snd.on) Amb.ctx()?.resume().then(() => { Snd.on = 1; Snd.sync(); }).catch(() => { });
  },
  draw() {
    const e = $('#ttA'); if (!e) return; const p = P(), y = p.done, s = Store.status, ac = !WEB && s !== 'local' && s !== 'memory';
    const h = y ? `<p class="ttu">${ac ? '' : 'ゲスト：'}<b>${p.name ? esc(p.name) + 'さん' : 'おかえりなさい'}</b><span>${altLb(altitude())} ${altTxt(altitude())}</span></p>${btn('ttin', 'つづきから', 'play', 'pri big')}<small>${ac ? 'Claudeアカウントに保存しています' : 'ゲストでログイン中。<br>記録はこの端末の中にあります'}</small>`
      : `${btn('ttin', ac ? 'はじめる' : 'ゲストログイン', 'play', 'pri big')}<small>${ac ? '記録は、あなたのClaudeアカウントに保存します' : '登録なしで、すぐに使えます。<br>記録はこの端末の中だけに保存します'}</small>`;
    if (h !== this.h) { this.h = h; e.innerHTML = h; } const o = sndAll(); $('#ttS').innerHTML = `<button type="button" class="btn" data-a="sndall" aria-pressed="${!!o}">${ic('sound')}<span>音 ${o ? 'オン' : 'オフ'}</span></button>`;
  },
  end() { const d = $('#ttl'); this.on = this.lg = 0; setTimeout(() => { if (!this.on) { delete Snd.b.title; delete Snd.q.title; } }, 4000); if (d?.open) d.close(); if (d) d.innerHTML = ''; this.mark(); this.ok?.(); }
};
A.ttin = async () => { if (!Ttl.on || Ttl.go) return; Ttl.go = 1; Snd.sync(); await ldShow('じゅんびしています…', 2600); scrollTo(0, 0); Ttl.end(); Stg.close(); if (P().done && hsay) Snd.say(hsay.f, .5); };
A.totitle = () => { closeSheet(); go('home'); Ttl.open(); };
addEventListener('pagehide', Ttl.mark); document.addEventListener('visibilitychange', () => { if (document.hidden) Ttl.mark(); });
