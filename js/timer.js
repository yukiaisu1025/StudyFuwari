// ===== タイマー（ポモドーロ・ストップウォッチ） =====
// 時刻から計算するので、裏にまわしてもずれない。ポモドーロは、とじても進む。
// ストップウォッチは、タブをとじたら止まる（ほかのアプリを見ているあいだや、画面を消しているあいだは動く）。
// とじる合図（pagehide）がとどかない端末もあるので、動いていた時刻を SKEY に残しておき、次にひらいたとき、そこで止まったことにする。
// iPadなどは、裏にまわしたページを勝手に捨てて、もどったときに読みなおすことがある。同じタブのままなら SWK の印が残っているので、とじたことにせず、そのまま動かす。
const TKEY = 'study-fuwari-timer', SKEY = 'study-fuwari-seen', SWK = 'study-fuwari-sw';
const T0 = () => ({ mode: 'pomo', phase: 'focus', run: false, start: 0, acc: 0, began: 0, len: P().pomo[0] * 6e4, sj: P().subjects[0].id, task: '', round: 0, off: 0 });       // off：タブをとじて止まった時刻
let T = null, sAt = 0, sLock = null, tick = 0, tsay = null, lock = null, actx = null;
const swOn = () => T.run && T.mode === 'sw';
const seen = () => { try { if (swOn()) { sAt = Date.now(); localStorage.setItem(SKEY, sAt); sessionStorage.setItem(SWK, '1'); } else sessionStorage.removeItem(SWK); } catch (e) { } };
// 動かしているあいだだけ鍵を持つ。同じアプリをほかのタブでひらいたとき、動かしているタブがまだあるとわかる
const swHold = () => { if (!swOn()) { sLock?.(); sLock = null; } else if (!sLock && navigator.locks) { const p = new Promise(r => { sLock = r; }); navigator.locks.request('fuwari-sw', { mode: 'shared' }, () => p).catch(() => { }); } };
const swElse = () => Promise.race([(async () => { try { return (await navigator.locks.query()).held.some(l => l.name === 'fuwari-sw'); } catch (e) { return false; } })(), new Promise(r => setTimeout(() => r(false), 400))]);
const offSay = () => ['wink', 'タブをとじたから、止めておいたよ。つづきからできるよ。'];
const swStop = at => { T.acc += Math.max(0, at - T.start); T.run = false; T.off = at; saveT(); };
const saveT = () => { try { localStorage.setItem(TKEY, JSON.stringify(T)); } catch (e) { } seen(); swHold(); };
const elapsed = (now = Date.now()) => T.acc + (T.run ? Math.max(0, now - T.start) : 0);
const lenOf = ph => P().pomo[{ focus: 0, break: 1, long: 2 }[ph]] * 6e4;
const fresh = () => !T.run && !T.acc;

function chime(up) {
  if (!P().sound) return;
  try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); actx.resume(); (up ? [523, 659, 784, 1047] : [784, 659, 523]).forEach((f, i) => { const o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime + i * .17; o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.22, t + .02); g.gain.exponentialRampToValueAtTime(.001, t + .7); o.connect(g).connect(actx.destination); o.start(t); o.stop(t + .75); }); } catch (e) { }
}
const wake = async on => { try { if (on && !lock) lock = await navigator.wakeLock.request('screen'); else if (!on && lock) { await lock.release(); lock = null; } } catch (e) { lock = null; } };

function finish(at, live) {      // いまの区切りが終わった
  const was = T.phase;
  if (was === 'focus') { addLog(T.sj, T.len / 1000, T.began, 'p', T.task); T.round++; chime(true); tsay = tline('done'); T.phase = T.round % 4 ? 'break' : 'long'; }
  else { chime(false); T.phase = 'focus'; tsay = tline('ready'); }
  T.len = lenOf(T.phase); T.acc = 0; T.run = false; T.began = 0;
  if (live && P().chain) { T.run = true; T.start = at; T.began = at; } else wake(false);
  saveT();
  if (was === 'focus') toast(`${subj(T.sj).name}を${hm(P().pomo[0])}、記録しました`); else toast('休けいおわり！');
  Amb.sync(); if (view === 'timer') draw(); pill(); if (live && was === 'focus') Snd.say('love', P().sound ? 1.3 : .2);
}
function onTick() {
  if (!T.run) return;
  if (T.mode === 'pomo') { const e = elapsed(); if (e >= T.len) { const end = T.start + (T.len - T.acc); finish(end, Date.now() - end < 5000); return; } } else if (Date.now() - sAt > 4000) seen();
  paint();
}
async function initTimer(re) {        // re：アプリの更新で、ひらきなおしたとき
  try { T = { ...T0(), ...JSON.parse(localStorage.getItem(TKEY) || '{}') }; } catch (e) { T = T0(); }
  if (fresh() && T.mode === 'pomo') T.len = lenOf(T.phase);
  if (swOn()) { let s = 0, same = 0; try { s = +localStorage.getItem(SKEY) || 0; same = sessionStorage.getItem(SWK); } catch (e) { } if (!same && s >= T.start && !await swElse()) swStop(s); else saveT(); }
  if (T.off && Date.now() - T.off < 15000 && (re || performance.getEntriesByType?.('navigation')[0]?.type === 'reload')) { T.run = true; T.start = T.off; T.off = 0; tsay = null; saveT(); }     // ひらきなおし（再読みこみ）は、とじたことにしない
  if (T.off) tsay = offSay();
  clearInterval(tick); let mk = 0; tick = setInterval(() => { if (!document.hidden && Date.now() - mk > 6e4) { mk = Date.now(); Ttl.mark(); } onTick(); exTick(); Snd.sync(); Arr.tryIt(); }, 250); Amb.sync();
  addEventListener('pagehide', () => { if (swOn()) swStop(Date.now()); }); addEventListener('pageshow', e => { if (e.persisted && T.off) { tsay = offSay(); Amb.sync(); redraw(); pill(); } });
  document.addEventListener('visibilitychange', () => { if (document.hidden) seen(); else { onTick(); exTick(); if (T.run || X?.run) wake(true); } });
}
const digits = ms => { const s = Math.max(0, Math.ceil(ms / 1000)), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); return [...(h ? h + ':' : '') + pad(m) + ':' + pad(s % 60)].map(c => c === ':' ? '<i>:</i>' : `<b>${c}</b>`).join(''); };
const shown = () => T.mode === 'pomo' ? digits(T.len - elapsed()) : digits(Math.floor(elapsed() / 1000) * 1000);
const prog = () => T.mode === 'pomo' ? Math.min(1, elapsed() / T.len) : (elapsed() / 6e4 % 60) / 60;
function paint() {
  const d = $('#dig'); if (d) { d.innerHTML = shown(); $('#tsc').style.setProperty('--p', prog()); const g = $('#gain'); if (g) g.textContent = gainTxt(); }
  const p = $('#pill b'); if (p && !X?.run) p.innerHTML = shown();
}
// いまの計測で、のぼった分。ブーストメーターを使った日は2倍。金星より先は、本当のきょりで
const gainM = () => elapsed() / 6e3 * (isBoost(ymd(new Date(T.began || Date.now()))) ? 2 : 1), gainTxt = () => { if (T.phase !== 'focus' && T.mode !== 'sw') return 'ふわふわ休けい中'; const g = Math.floor(gainM() / 10) * 10, a = altitude(); return `＋${a + g > 4e5 ? kmTxt(realKm(a + g) - realKm(a)) : `${g.toLocaleString()}m`}`; };
function pill() {
  const p = $('#pill'); if (X?.on && !X.fin && view !== 'exam') { p.hidden = false; p.dataset.a = 'go:exam'; p.innerHTML = `${ic('timer')}<b>${exClock(X.lim - exE())}</b><span>本番タイマー${X.run ? '' : '・停止中'}</span>`; return; }
  const on = T && !fresh() && view !== 'timer'; p.hidden = !on; p.dataset.a = 'go:timer';
  if (on) p.innerHTML = `${ic('timer')}<b>${shown()}</b><span>${T.phase === 'focus' || T.mode === 'sw' ? esc(subj(T.sj).name) : '休けい'}${T.run ? '' : '・停止中'}</span>`;
}
V.timer = {
  still: () => false,
  html() {
    const pomo = T.mode === 'pomo', foc = !pomo || T.phase === 'focus', idle = fresh(), st = foc ? (T.run ? 'focus' : idle ? 'ready' : 'pause') : 'break';
    if (!tsay || idle && st === 'ready' && tsay.k !== 'ready') { tsay = tline(st); tsay.k = st; }
    const td = [...books().filter(b => 'b:' + b.id === T.task || quota(b) && !bHit(b)).map(b => ({ id: 'b:' + b.id, sj: b.sj, title: b.name })), ...tasks().filter(t => !t.done && (t.date === today() || t.id === T.task))], p = P().pomo, d = day(today()), pre = [[25, 5, 15], [50, 10, 20], [15, 3, 10]], cus = !pre.some(x => x.join() === p.join()), gone = !T.run && T.off ? Math.floor((Date.now() - T.off) / 6e4) : 0;
    return `${subs('timer')}<section class="tsc ${foc ? '' : 'brk'}${T.run ? ' run' : ''}" id="tsc" style="--p:${prog()}">${scene(altitude() + (foc ? gainM() : 0), foc ? new Date().getHours() : 17)}
      <div class="tin"><div class="tmode">${idle ? seg('tmode', T.mode, [['pomo', 'ポモドーロ'], ['sw', 'ストップウォッチ']]) : `<span class="tph">${foc ? esc(subj(T.sj).name) : T.phase === 'long' ? '長めの休けい' : '休けい'}</span>`}</div>
      <div id="dig" class="dig" role="timer" aria-label="${pomo ? 'のこり時間' : '経過時間'}">${shown()}</div>
      <div class="tct">${idle ? btn('trun', foc ? 'はじめる' : '休けいする', 'play', 'big') : T.run ? btn('tpause', '一時停止', 'pause', 'big') : btn('trun', 'つづける', 'play', 'big')}${idle ? (foc ? '' : btn('tskip', '休けいをとばす', 'right', 'gh')) : pomo && !foc ? btn('tskip', 'とばす', 'right', 'gh') : btn('tstop', pomo ? 'ここまでにする' : '終わって記録', 'stop', 'gh')}</div>${gone >= 1 && gone <= 180 ? `<button type="button" class="lk tbk" data-a="tback">とじていた${hm(gone)}も入れて、つづける</button>` : ''}</div>
      <div class="climb">${foc && isBoost() ? '<em class="x2">2倍中</em>' : ''}<span class="gain" id="gain">${gainTxt()}</span>${fuwa(st === 'break' ? 'sleepy' : tsay[0])}</div>
      <p class="tsay" data-a="tsay">${esc(fwa(tsay[1]))}</p></section>
    <div class="body">${pomo ? `<div class="dots" aria-label="今日のポモドーロ">${[0, 1, 2, 3].map(i => `<span class="${i < (T.phase === 'long' ? 4 : T.round % 4) ? 'on' : ''}">${hana()}</span>`).join('')}<small>4回で長めの休けい</small></div>` : ''}
    <div class="two"><div><h2>科目</h2><div class="pick" id="tsj">${P().subjects.map(s => `<button type="button" data-a="tsj:${s.id}" style="--c:${esc(s.c)}" aria-pressed="${s.id === T.sj}"><span>${esc(s.name)}</span></button>`).join('')}</div>
      ${td.length ? `<label class="fd"><span>今日の予定からえらぶ</span><select id="ttask" data-c="ttask">${opt([['', 'えらばない'], ...td.map(t => [t.id, `${subj(t.sj).name}：${t.title}`])], T.task)}</select></label>` : ''}
      ${pomo ? `<h2>時間</h2><div class="pre">${pre.map(x => `<button type="button" data-a="tpre:${x.join()}" aria-pressed="${x.join() === p.join()}" ${idle ? '' : 'disabled'}><b>${x[0]}</b>分<small>休けい${x[1]}分</small></button>`).join('')}<button type="button" data-a="sheet:pomo" aria-pressed="${cus}" ${idle ? '' : 'disabled'}>${cus ? `<b>${p[0]}</b>分<small>休けい${p[1]}分</small>` : '<b>自分で</b><small>決める</small>'}</button></div>` : ''}${soundBox()}</div>
    <div><div class="h2r"><h2>今日の記録</h2><b>${hm(dayMin(today()))}</b></div>${d.s.length ? logList(today()) : '<p class="mut">タイマーを止めると、ここに自動で残ります。</p>'}${btn('sheet:log|' + today(), 'あとから記録をたす', 'plus')}</div></div></div>`;
  }, init() { pill(); soundInit(); }, leave() { setTimeout(pill); }
};
const logList = d => `<ul class="logs">${[...day(d).s].sort((a, b) => a.at - b.at).map(x => { const s = new Date(x.at), t = jobOf(x.t); return `<li style="--c:${esc(subj(x.sj).c)}"><button type="button" data-a="sheet:log|${d}|${x.id}"><time>${pad(s.getHours())}:${pad(s.getMinutes())}</time><span>${esc(subj(x.sj).name)}${t ? `<small>${esc(t.title)}</small>` : ''}</span><b>${x.sec < 60 ? x.sec + '秒' : hm(x.sec / 60)}</b></button></li>`; }).join('')}</ul>`;
A.tmode = (e, v) => { T = { ...T0(), sj: T.sj, task: T.task, mode: v }; tsay = null; saveT(); draw(); };
A.trun = () => { if (X?.run) { toast('本番タイマーが動いています。先に終わらせてね'); go('exam'); return; } const n = Date.now(); if (P().sound) { try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); actx.resume(); } catch (e) { } } T.run = true; T.start = n; T.off = 0; if (!T.began) T.began = n; tsay = tline(T.mode === 'sw' || T.phase === 'focus' ? 'focus' : 'break'); saveT(); wake(true); Amb.sync(); draw(); };
A.tpause = () => { T.acc = elapsed(); T.run = false; tsay = tline('pause'); saveT(); wake(false); Amb.sync(); draw(); };
// とじていた時間も入れて、つづける（まちがえてとじたとき・端末が勝手にとじたとき）
A.tback = () => { if (!T.off || X?.run) return; T.run = true; T.start = T.off; T.off = 0; tsay = tline('focus'); saveT(); wake(true); Amb.sync(); draw(); };
A.tskip = () => { T = { ...T, phase: 'focus', len: lenOf('focus'), acc: 0, run: false, began: 0 }; tsay = null; saveT(); wake(false); Amb.sync(); draw(); };
A.tstop = () => {
  const ms = elapsed(), sec = Math.floor(ms / 1000), at = T.began, sj = T.sj, tk = T.task; T = { ...T, phase: 'focus', len: lenOf('focus'), acc: 0, run: false, began: 0, off: 0 }; saveT(); wake(false); Amb.sync();
  if (sec < 60) { toast('1分より短いので、記録しませんでした'); tsay = null; draw(); return; }
  addLog(sj, sec, at, T.mode === 'sw' ? 's' : 'p', tk); tsay = tline('done'); draw(); Snd.say('love', .2); toast(`${subj(sj).name}を${hm(sec / 60)}、記録しました`);
  const x = day(ymd(new Date(at))).s.at(-1), jb = jobOf(tk); if (sec > 3 * 3600) openSheet('log', `${ymd(new Date(at))}|${x.id}|long`); else if (jb?.b && !bFin(jb.b)) openSheet('book', jb.b.id);     // 問題集なら、どこまで進んだかを聞く
};
A.tsj = (e, v) => { T.sj = v; T.task = ''; saveT(); draw(); };
A.ttask = (e, v) => { T.task = v; if (v) T.sj = jobOf(v).sj; saveT(); draw(); };
A.tpre = (e, v) => { setP({ pomo: v.split(',').map(Number) }); T.len = lenOf(T.phase); saveT(); draw(); };
A.tsay = () => { const foc = T.mode === 'sw' || T.phase === 'focus'; tsay = tline(fresh() ? 'ready' : T.run ? foc ? 'focus' : 'break' : 'pause'); tsay.k = 'ready'; draw(); Snd.say(tsay[0]); };
const startJob = id => { const t = jobOf(id); if (!t) return; closeSheet(); if (X?.run) { toast('本番タイマーが動いています。先に終わらせてね'); go('exam'); return; } if (T.run) { toast('いま動いているタイマーを、先に止めてね'); go('timer'); return; } T = { ...T0(), mode: T.mode, sj: t.sj, task: id, round: T.round }; tsay = null; saveT(); go('timer'); };
A.startTask = (e, id) => startJob(id);
SH.pomo = () => ({ title: '時間を決める', html: `<form data-f="pomo" class="form"><div class="g3">${[['集中', 0, 120], ['休けい', 1, 60], ['長い休けい', 2, 90]].map(([l, i, mx]) => field(l + '（分）', `<input id="pm${i}" type="number" inputmode="numeric" name="p${i}" min="1" max="${mx}" required value="${P().pomo[i]}">`)).join('')}</div><div class="act"><button class="btn pri">決める</button></div></form>` });
F.pomo = (f, o) => { setP({ pomo: [0, 1, 2].map(i => Math.max(1, Math.min([120, 60, 90][i], Math.round(+o['p' + i]) || P().pomo[i]))) }); T.len = lenOf(T.phase); saveT(); closeSheet(); draw(); };

SH.log = arg => {
  const [d, id, long] = arg.split('|'), x = id && day(d).s.find(s => s.id === id), n = x ? new Date(x.at) : new Date(); if (id && !x) return;
  return { title: x ? '記録をなおす' : '記録をたす', html: `${long ? '<p class="note">長い時間でした。止めわすれていたら、ここでなおせます。</p>' : ''}<form data-f="log" class="form"><input type="hidden" name="d0" value="${d}"><input type="hidden" name="id" value="${id || ''}">
    <fieldset class="fd"><legend>科目</legend><div class="pick">${P().subjects.map((s, i) => `<label style="--c:${esc(s.c)}"><input type="radio" id="lgS-${s.id}" name="sj" value="${s.id}"${(x ? x.sj === s.id : i === 0) ? ' checked' : ''}><span>${esc(s.name)}</span></label>`).join('')}</div></fieldset>
    ${field('日にち', `<input id="lgD" type="date" name="d" required max="${today()}" value="${d}">`)}<div class="g2">${field('はじめた時刻', `<input id="lgH" type="time" name="h" required value="${pad(n.getHours())}:${pad(n.getMinutes())}">`)}${field('時間（分）', `<input id="lgM" type="number" inputmode="numeric" name="m" min="1" max="960" required value="${x ? Math.max(1, Math.round(x.sec / 60)) : 30}">`)}</div>
    <div class="act">${x ? btn(`delLog:${d}|${id}`, '消す', 'trash', 'dng') : ''}<button class="btn pri">${x ? 'なおす' : '記録する'}</button></div></form>` };
};
const cutLog = (d, id) => { const x = clone(day(d)); x.s = x.s.filter(s => s.id !== id); Store.put('days', x); };
F.log = (f, o) => { if (!isDate(o.d) || o.d > today()) { toast('日にちをたしかめてね'); return; } const old = o.id && clone(day(o.d0).s.find(s => s.id === o.id)), min = Math.min(960, Math.max(1, +o.m || 1)), at = toD(o.d); at.setHours(+o.h.slice(0, 2), +o.h.slice(3)); if (old) cutLog(o.d0, o.id); const sec = old && Math.round(old.sec / 60) === min ? old.sec : min * 60; addLog(o.sj, sec, +at, old ? old.k : 'm', old?.t); closeSheet(); toast(old ? 'なおしました' : '記録しました'); };
A.delLog = (e, a) => { const [d, id] = a.split('|'), old = clone(day(d)); cutLog(d, id); closeSheet(); toast('記録を消しました', () => Store.put('days', old)); };
