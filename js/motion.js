// ===== 動きと、読みこみ中の表示 =====
// 中身はその場で入れかえて、見た目だけをなめらかに動かす。動いているとちゅうでも、そのまま操作できる。
// draw(mv, q)：mv は '+'（右から）'-'（左から）'^'（下から）。q があれば、その部分だけを動かす。
const RM = matchMedia('(prefers-reduced-motion:reduce)'), EO = 'cubic-bezier(.2,.75,.25,1)';
const DEEP2 = ['les', 'quiz', 'study'], TABS = ['home', 'plan', 'learn', 'timer', 'school'];
const Mo = {
  mv: '', q: '', at: 0, v: '', alt: null, sh: '',
  get calm() { return RM.matches || !!P().calm; },
  // どの画面からどの画面へ行くかで、向きを決める（深くなるときは右から、もどるときは左から）
  kind(a, b) {
    if (a === b) return ''; const d = v => v === 'home' || SUBOF[v] ? 0 : DEEP2.includes(v) ? 2 : 1, x = d(b) - d(a); if (x) return x > 0 ? '+' : '-'; if (d(a)) return '^';
    const s = SUBOF[a] && SUBOF[a] === SUBOF[b] ? SUBS[SUBOF[a]].map(y => y[0]) : 0; if (s) return s.indexOf(b) > s.indexOf(a) ? '+' : '-';
    return innerWidth >= 900 && document.documentElement.hasAttribute('data-tablet') ? '^' : TABS.indexOf(tabOf(b)) > TABS.indexOf(tabOf(a)) ? '+' : '-';
  },
  dir: (l, a, b) => l.indexOf(b) >= l.indexOf(a) ? '+' : '-',
  run(e, k, ms = 280, o = {}) { try { return e.animate(k, { duration: ms, easing: EO, ...o }); } catch (x) { } },
  // 描きかえる前に、いまの位置と長さをおぼえておく
  before(m) {
    if (this.calm) return null; const box = e => [e.offsetLeft, e.offsetTop, e.offsetWidth, e.offsetHeight], g = new Map(), li = new Map();
    m.querySelectorAll('.seg').forEach(s => { const p = s.querySelector('[aria-pressed=true]'); if (p) g.set(p.dataset.a.split(':')[0], box(p)); });
    const all = m.querySelectorAll('li'); if (all.length <= 90) all.forEach(l => { const k = l.querySelector('[data-a]')?.dataset.a; if (k && !li.has(k)) li.set(k, l.getBoundingClientRect().top); });
    const sb = m.querySelector('.sub'), su = sb?.querySelector('[aria-current]');
    return { v: this.v, y: scrollY, g, li, bar: [...m.querySelectorAll('i>s,.gb>s')].map(s => s.style.width), sub: su && [sb.getAttribute('aria-label'), ...box(su)] };
  },
  // 描きかえたあとに、前の位置から、いまの位置へ動かす
  after(m, b, mv, q, v) {
    const same = b && b.v === v, t = performance.now(); this.v = v; if (!b || $('#tour')) { this.mv = ''; return; }
    if (mv) { this.mv = mv; this.q = q || ''; this.at = t; } else if (!same) this.mv = '';
    const el = t - this.at, on = this.mv && el < 700;
    if (on) {     // 動いているとちゅうで描きなおしたときは、つづきから動かす
      const x = { '+': 1, '-': -1 }[this.mv] || 0; m.style.setProperty('--dx', x * (innerWidth > 700 ? 44 : 30) + 'px'); m.style.setProperty('--dy', x ? '0px' : '16px'); m.style.setProperty('--el', -Math.round(el) + 'ms');
      m.classList.add('mo'); if (this.q) m.querySelectorAll(this.q).forEach(e => e.classList.add('mos')); else m.classList.add('moa');
      clearTimeout(this.t); this.t = setTimeout(() => { this.mv = ''; m.classList.remove('mo', 'moa'); $$('.mos', m).forEach(e => e.classList.remove('mos')); }, 1000 - el);
    } else this.mv = '';
    this.segs(m, b.g);
    const su = b.sub && m.querySelector('.sub [aria-current]'); if (su && su.parentNode.getAttribute('aria-label') === b.sub[0] && su.offsetLeft !== b.sub[1]) this.run(su, [{ transform: `translateX(${b.sub[1] - su.offsetLeft}px) scaleX(${(b.sub[3] - 16) / Math.max(1, su.offsetWidth - 16)})` }, { transform: 'none' }], 300, { pseudoElement: '::after' });
    if (!same) return; this.bars(m, b.bar); if (on) return;
    const dy = scrollY - b.y; if (b.li.size) m.querySelectorAll('li').forEach(l => {
      const k = l.querySelector('[data-a]')?.dataset.a; if (!k || l.parentElement.closest('li')) return; const y0 = b.li.get(k); b.li.delete(k);
      if (y0 === undefined) { this.run(l, [{ opacity: 0, transform: 'translateY(-8px)' }, { opacity: 1, transform: 'none' }], 260); return; }
      const d = y0 - dy - l.getBoundingClientRect().top; if (Math.abs(d) > 2 && Math.abs(d) < innerHeight) this.run(l, [{ transform: `translateY(${d}px)` }, { transform: 'none' }], 340);
    });
  },
  segs(m, g) {
    m.querySelectorAll('.seg').forEach(s => {
      const p = s.querySelector('[aria-pressed=true]'), o = p && g.get(p.dataset.a.split(':')[0]); if (!o || (o[0] === p.offsetLeft && o[1] === p.offsetTop)) return;
      this.run(p, [{ transform: `translate(${o[0] - p.offsetLeft}px,${o[1] - p.offsetTop}px)`, width: o[2] + 'px' }, { transform: 'none', width: p.offsetWidth + 'px' }], 300, { pseudoElement: '::before' }); this.run(p, [{ color: getComputedStyle(s.firstChild === p ? s.lastChild : s.firstChild).color }, {}], 240);
    });
  },
  bars(m, old) { const l = m.querySelectorAll('i>s,.gb>s'); if (l.length === old.length) l.forEach((s, i) => { if (s.style.width !== old[i] && old[i]) this.run(s, [{ width: old[i] }, { width: s.style.width }], 480); }); },
  // 下のメニュー：まるい背景が、前の場所からすべってくる
  tab(a, b) {
    if (this.calm || !a || !b || a === b) return; const x = a.offsetLeft + a.offsetWidth / 2 - b.offsetLeft - b.offsetWidth / 2, y = a.offsetTop - b.offsetTop;
    this.run(b, [{ transform: `translate(${x}px,${y}px)` }, { transform: 'none' }], 340, { pseudoElement: '::before' }); this.run(b.querySelector('.ic'), [{ transform: 'scale(.78)' }, { transform: 'scale(1.12)', offset: .6 }, { transform: 'none' }], 360, { easing: 'ease-out' });
  },
  // 数字がのぼっていく
  num(e, a, b, f = String, ms = 900) { if (!e || this.calm || a === b) return; const t0 = performance.now(), z = e.innerHTML, go = t => { if (!e.isConnected) return; const k = Math.min(1, Math.max(0, (t - t0) / ms)); if (k === 1) { e.innerHTML = z; return; } e.textContent = f(Math.round(a + (b - a) * (1 - (1 - k) ** 3))); requestAnimationFrame(go); }; e.textContent = f(a); requestAnimationFrame(go); },
  flip(e) { if (e && !this.calm) this.run(e, [{ transform: 'perspective(900px) rotateY(-86deg)', opacity: .5 }, { transform: 'perspective(900px) rotateY(0)', opacity: 1 }], 340); },
  // 答えたカードが、横へとんでいく（うつしを作って動かす）
  fly(e, s, x = 0) {
    if (!e || this.calm) return; const r = e.getBoundingClientRect(), c = e.cloneNode(true); [c, ...c.querySelectorAll('*')].forEach(k => { k.removeAttribute('id'); k.removeAttribute('data-a'); }); c.setAttribute('aria-hidden', 'true'); c.inert = true; c.classList.add('fly');
    c.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`; document.body.append(c); this.run(c, [{ transform: `translateX(${x}px) rotate(${x / 40}deg)`, opacity: 1 }, { transform: `translateX(${x + s * Math.min(innerWidth, 700) * .75}px) rotate(${s * 13}deg)`, opacity: 0 }], 330, { easing: 'cubic-bezier(.35,0,.7,1)', fill: 'forwards' }); setTimeout(() => c.remove(), 340);
  },
  // シートの中身だけが入れかわるとき
  swap(d, s) { const x = { '+': 34, '-': -34 }[s] || 0; if (!this.calm) this.run($('.tuq', d) || $('.sbd', d), [{ opacity: 0, transform: `translate(${x}px,${x ? 0 : 10}px)` }, { opacity: 1, transform: 'none' }], 300); }
};
// ひらくところ（折りたたみ）は、中身がすっと出る
document.addEventListener('click', e => { const f = e.target.closest?.('.fold>summary')?.parentElement; if (f && !f.open && !Mo.calm) requestAnimationFrame(() => f.open && Mo.run(f.lastElementChild, [{ opacity: 0, transform: 'translateY(-10px)' }, { opacity: 1, transform: 'none' }], 260)); });
document.addEventListener('touchstart', () => { }, { passive: true });     // iPhone・iPadで、おした見た目（:active）を出すため

// ---- フワリンのマウスカーソル ----
// パソコンのカーソルは css（:root.fwcur）。iPadは丸いカーソルの形を変えられないので、マウスをつないで動かしているあいだだけ、横をフワリンがついていく
const Cur = {
  e: null, d: null, t: 0,
  hide() { if (Cur.e) Cur.e.hidden = true; },
  move(e) {
    if (e.pointerType !== 'mouse' || !document.documentElement.hasAttribute('data-tablet') || /Android/.test(navigator.userAgent) || P().cur === false) return Cur.hide();
    let c = Cur.e; if (!c) { c = Cur.e = document.createElement('div'); c.id = 'cur'; c.hidden = true; c.setAttribute('popover', 'manual'); c.setAttribute('aria-hidden', 'true'); c.innerHTML = ['grin', 'smile'].map(f => `<img src="img/fuwarin/${f}.webp" alt="">`).join(''); document.body.append(c); }
    const d = e.target.closest?.('dialog') || null; c.style.transform = `translate(${e.clientX}px,${e.clientY}px)`; c.classList.toggle('on', !!e.target.closest?.('button:not(:disabled),a,label,summary,select,[data-a]'));
    if (c.hidden || d !== Cur.d) { c.hidden = false; Cur.d = d; try { if (c.matches(':popover-open')) c.hidePopover(); c.showPopover(); } catch (x) { } }   // ひらいているシートより手前に出す
    clearTimeout(Cur.t); Cur.t = setTimeout(Cur.hide, 2500);
  }
};
document.addEventListener('pointermove', Cur.move, { passive: true });
document.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') Cur.hide(); }, { passive: true, capture: true });
document.documentElement.addEventListener('pointerleave', Cur.hide);

// ---- 読みこみ中 ----
// 読みこみ中のしるし：8つの点が、順に光ってまわる
const spin = (t = '', id = '') => `<span class="spn"${t ? ' role="status"' : ' aria-hidden="true"'}>${t ? `<span class="vh"${id ? ` id="${id}"` : ''}>${esc(t)}</span>` : ''}<svg viewBox="-23 -23 46 46" aria-hidden="true">${[.3, .4, .5, .6, .7, .8, .9, 1].map((o, i) => { const a = (i + 1) * Math.PI / 4; return `<circle r="4" cx="${(18.4 * Math.sin(a)).toFixed(2)}" cy="${(-18.4 * Math.cos(a)).toFixed(2)}" opacity="${o}"/>`; }).join('')}</svg></span>`;
let wb = null;
const ldBox = () => { let d = $('#ld'); if (!d) { d = document.createElement('dialog'); d.id = 'ld'; d.setAttribute('aria-labelledby', 'ldT'); document.body.append(d); d.addEventListener('cancel', e => { if (!wb?.stop) e.preventDefault(); }); d.addEventListener('close', () => { if (wb?.on && !d.open) wb.gone(); }); } return d; };
// 時間のかかる仕事を待つ。すぐ終われば何も出さず、0.25秒をこえたら、まわる点を、0.9秒をこえたら、フワリンのロード画面（stage.js の Ld）を出す（長いときは「やめる」も出る）。
// ng（失敗の文）があれば「もう一度」を出し、なければ失敗をそのまま返す。やめたら null
function waitBox(title, work, { ng = '', stop = !!ng } = {}) {
  if (wb) return Promise.resolve(null);
  return new Promise((ok, no) => {
    const me = wb = { stop }; let since = 0, t = 0, mv = 0, tv = 0;
    const end = f => { if (wb !== me) return; wb = null; clearTimeout(t); clearTimeout(tv); const d = $('#ld'); if (d?.open) d.close(); f(); };
    const show = bad => {
      if (wb !== me) return; const d = ldBox(); clearTimeout(tv); mv = 0; d.className = '';
      d.innerHTML = bad ? `<div class="ldc">${fuwa('sad')}<h2 id="ldT">${esc(fwa(ng))}</h2><div class="act c">${btn('ldx', 'やめる')}${btn('ldre', 'もう一度', 'undo', 'pri')}</div></div>` : spin(title, 'ldT') + (stop ? btn('ldx', 'やめる', '', 'gh') : '');
      me.on = 1; if (!d.open) { d.showModal(); since = Date.now(); } if (!bad) tv = setTimeout(() => { if (wb !== me) return; mv = 1; since = Date.now(); d.className = 'ldv'; d.innerHTML = Ld.html(title) + (stop ? btn('ldx', 'やめる', '', 'gh') : ''); Ld.run(d, 5200, 1); }, 650);
    };
    const run = again => { if (!again) t = setTimeout(show, 250); Promise.resolve().then(work).then(v => { if (wb !== me) return; clearTimeout(t); if (!since) return end(() => ok(v ?? true)); clearTimeout(tv); const w = Math.max(0, (mv ? 1200 : 450) - (Date.now() - since)); if (mv) setTimeout(() => { if (wb === me) Ld.fin($('#ld')); }, w); setTimeout(() => end(() => ok(v ?? true)), w + (mv ? 280 : 0)); }, e => { if (wb !== me) return; clearTimeout(t); if (ng) show(true); else end(() => no(e)); }); };
    me.gone = () => end(() => ok(null)); me.re = () => { show(); since = Date.now(); run(1); }; run();
  });
}
A.ldx = () => wb?.gone(); A.ldre = () => wb?.re();
// 文字の形（Webフォント）は、とどいてから当てる。待っているあいだに画面を止めない
{ const f = $('link[media=print]'), on = () => { f.media = 'all'; }; if (f) f.sheet ? on() : f.addEventListener('load', on); }
