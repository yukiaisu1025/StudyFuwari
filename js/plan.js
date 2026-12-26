// ===== 計画（日・週・月）と自動リスケジュール =====
const plan = { mode: 'day', d: today(), f: '' };
const byTime = (a, b) => (a.start ? 0 : 1) - (b.start ? 0 : 1) || (a.start || '').localeCompare(b.start || '') || (b.pr || 2) - (a.pr || 2) || a.id.localeCompare(b.id);
const onDay = d => tasks().filter(t => t.date === d && (!plan.f || t.sj === plan.f)).sort(byTime);
const overdue = () => tasks().filter(t => t.date && t.date < today() && !t.done);
const estSum = a => a.reduce((s, t) => s + (t.est || 0), 0);

// 未消化のタスクを、これからの日にふり分ける（計算だけ。保存はしない）
// 大切なものから順に、1日の上限に入るいちばん早い日へ。同じ科目は1日3つまで、しめきりはこえない。
function reflow(all, { now, caps, days = 14, studied = 0, base = {} }) {          // base：日ごとに、問題集で先に入っている分数
  const over = all.filter(t => t.date && t.date < now && !t.done).sort((a, b) => (a.due || '9') < (b.due || '9') ? -1 : (a.due || '9') > (b.due || '9') ? 1 : (b.pr || 2) - (a.pr || 2) || a.date.localeCompare(b.date));
  const load = {}, cnt = {}, cap = d => Math.max(0, caps[toD(d).getDay()] - (d === now ? studied : 0));
  all.forEach(t => { if (t.date >= now && !t.done) { load[t.date] = (load[t.date] || 0) + (t.est || 0); cnt[t.date + t.sj] = (cnt[t.date + t.sj] || 0) + 1; } });
  return over.map(t => {
    const last = t.due && t.due >= now ? Math.min(days, diffD(now, t.due)) : t.due ? 0 : days; let best = null, ratio = Infinity;
    for (let i = 0; i <= last; i++) {
      const d = addD(now, i), l = (load[d] || 0) + (base[d] || 0), c = cap(d);
      if (l + (t.est || 0) <= c && (cnt[d + t.sj] || 0) < 3) { best = d; break; }
      const r = c ? (l + (t.est || 0)) / c : Infinity; if (r < ratio) { ratio = r; best = d; }
    }
    best = best || now; load[best] = (load[best] || 0) + (t.est || 0); cnt[best + t.sj] = (cnt[best + t.sj] || 0) + 1;
    return { id: t.id, from: t.date, to: best };
  });
}
function applyMoves(moves, start = {}) {
  const old = moves.map(m => clone(M.tasks.get(m.id)));
  moves.forEach(m => { const t = clone(M.tasks.get(m.id)); t.date = m.to; t.mv = (t.mv || 0) + 1; if (m.start !== undefined) { if (m.start) t.start = m.start; else delete t.start; } Store.put('tasks', t, true); });
  Store.emit('tasks'); return () => { old.forEach(t => Store.put('tasks', t, true)); Store.emit('tasks'); };
}
const doReflow = () => reflow(tasks(), { now: today(), caps: P().caps, studied: dayMin(today()), base: M.books.size ? Object.fromEntries(Array.from({ length: 15 }, (_, i) => addD(today(), i)).map(d => [d, bookMin(d, 1)])) : {} });
function autoReflow() {   // 日付が変わって最初にひらいたとき
  const p = P(); if (!p.done || !p.auto || p.lastRe === today()) return;
  const mv = doReflow(); setP({ lastRe: today() }); if (!mv.length) return;
  const undo = applyMoves(mv); autoReflow.info = { mv, undo };
}

const dayLoad = d => { const l = estSum(tasks().filter(t => t.date === d)) + bookMin(d), c = P().caps[toD(d).getDay()]; return { l, c, r: c ? Math.min(100, l / c * 100) : l ? 100 : 0, over: l > c }; };
const goalHit = d => goalOf(d) > 0 && dayMin(d) >= goalOf(d);
const taskRow = (t, o = {}) => { const s = subj(t.sj); return `<li class="task${t.done ? ' done' : ''}" style="--c:${esc(s.c)}"><button type="button" class="ck" data-a="tick:${t.id}" aria-pressed="${!!t.done}" aria-label="${esc(t.title)}を${t.done ? '未完了にもどす' : '完了にする'}">${t.done ? hana() : ''}</button>
  <button type="button" class="tb" data-a="sheet:task|${t.id}"><b>${esc(t.title)}</b><small>${chip(t.sj)}${t.est ? `<span>${hm(t.est)}</span>` : ''}${t.start && !o.notime ? `<span>${t.start}から</span>` : ''}${t.due ? `<span class="${t.due <= addD(today(), 1) && !t.done ? 'rd' : ''}">しめきり ${md(t.due)}</span>` : ''}${t.pr === 3 ? '<span class="rd">大切</span>' : ''}${t.mv ? `<span>移動${t.mv}回</span>` : ''}</small></button>
  ${t.done ? '' : o.go ? '' : t.un && UN.has(t.un) ? ibtn('uopen:' + t.un, 'この単元をひらく', 'right', 'q') : ibtn('startTask:' + t.id, 'このタスクでタイマーを始める', 'play', 'q')}</li>`; };
A.tick = (el, id) => {
  const t = clone(M.tasks.get(id)); t.done = !t.done; if (t.done) t.doneAt = Date.now(); else delete t.doneAt;
  const k = 't:' + id, d = M.days.size && [...M.days.values()].find(x => (x.b || []).includes(k))?.id || today();
  bonus(d, k, t.done); Store.put('tasks', t);
  if (t.done) toast('はなまる！ ＋5ポイント', () => A.tick(null, id));
};

const examsOn = d => targets().flatMap((t, i) => t ? (t.exams || []).filter(e => e.d === d).map(e => ({ ...e, n: t.n, i })) : []);
function dayHtml() {
  const d = plan.d, list = onDay(d), bks = bookRows(d), timed = list.filter(t => t.start), rest = list.filter(t => !t.start), L = dayLoad(d), mo = addD(d, -((toD(d).getDay() + 6) % 7)), rv = d === today() ? [] : notes().filter(n => n.rev && n.rev.n === d), ra = d === today() && dueAll();
  let tl = '';
  if (timed.length) {
    const mins = t => +t.start.slice(0, 2) * 60 + +t.start.slice(3), a = Math.floor(Math.min(...timed.map(mins)) / 60), b = Math.min(24, Math.ceil(Math.max(...timed.map(t => mins(t) + (t.est || 30))) / 60)), H = 64, now = new Date(), nm = now.getHours() * 60 + now.getMinutes();
    // 時間が重なるものは横にならべる
    const cols = []; timed.forEach(t => { const s = mins(t); let c = cols.findIndex(e => e <= s); if (c < 0) c = cols.length; cols[c] = s + Math.max(30, t.est || 30); t._c = c; });
    tl = `<div class="tl" style="height:${(b - a) * H + 12}px">${Array.from({ length: b - a + 1 }, (_, i) => `<i style="top:${i * H}px"><span>${a + i}:00</span></i>`).join('')}
    ${timed.map(t => `<button type="button" class="blk${t.done ? ' done' : ''}" data-a="sheet:task|${t.id}" style="--c:${esc(subj(t.sj).c)};top:${(mins(t) / 60 - a) * H}px;height:${Math.max(30, (t.est || 30) / 60 * H - 3)}px;left:calc(52px + (100% - 52px) * ${t._c / cols.length});width:calc((100% - 52px) / ${cols.length} - 4px)"><b>${esc(t.title)}</b><small>${t.start}・${hm(t.est || 30)}</small>${t.done ? hana() : ''}</button>`).join('')}
    ${d === today() && nm >= a * 60 && nm <= b * 60 ? `<em style="top:${(nm / 60 - a) * H}px"></em>` : ''}</div>`;
    timed.forEach(t => delete t._c);
  }
  return `<div class="wk">${Array.from({ length: 7 }, (_, i) => { const x = addD(mo, i), l = dayLoad(x); return `<button type="button" data-a="pday:${x}" aria-pressed="${x === d}" class="${x === today() ? 'now' : ''}"><small>${WD[toD(x).getDay()]}</small><b>${toD(x).getDate()}</b><i><s style="width:${l.r}%" class="${l.over ? 'ov' : ''}"></s></i>${goalHit(x) ? hana() : ''}</button>`; }).join('')}</div>
  ${examsOn(d).map(e => `<p class="exam">${ic('flag')}<b>${esc(e.n)}</b> ${esc(e.l)}</p>`).join('')}
  <p class="load"><b>${mdw(d)}</b><span>予定 ${hm(L.l)}／1日の上限 ${hm(L.c)}</span>${L.over ? '<span class="rd">ちょっとつめこみすぎかも</span>' : ''}</p>
  ${tl}${bks || rest.length ? `<ul class="tasks">${bks}${rest.map(t => taskRow(t)).join('')}</ul>` : ''}
  ${timed.some(t => !t.done) ? `<details class="more"><summary>時間を決めた予定にチェックをつける</summary><ul class="tasks">${timed.map(t => taskRow(t)).join('')}</ul></details>` : timed.length ? `<ul class="tasks">${timed.map(t => taskRow(t)).join('')}</ul>` : ''}
  ${ra && ra.all ? dueRow(ra) : ''}${rv.length ? `<button type="button" class="rvrow" data-a="go:review">${ic('review')}<span><b>ノートの復習 ${rv.length}こ</b><small>${rv.slice(0, 3).map(n => esc(n.title || '無題')).join('、')}</small></span>${ic('right')}</button>` : ''}
  ${!list.length && !bks ? empty('question', plan.f ? 'この科目の予定はありません。' : 'この日の予定は、まだありません。<br>やることを1つだけ入れてみよう。', btn('sheet:task|', '予定をいれる', 'plus', 'pri')) : ''}`;
}
function weekHtml() {
  const mo = addD(plan.d, -((toD(plan.d).getDay() + 6) % 7)), ds = Array.from({ length: 7 }, (_, i) => addD(mo, i)), sum = ds.reduce((a, d) => a + estSum(onDay(d)) + (plan.f ? 0 : bookMin(d)), 0), did = ds.reduce((a, d) => a + dayMin(d), 0);
  return `<p class="load"><b>${md(ds[0])}〜${md(ds[6])}</b><span>予定 ${hm(sum)}／勉強した時間 ${hm(did)}</span></p><div class="week">${ds.map(d => { const l = dayLoad(d); return `<section class="${d === today() ? 'now' : ''}"><button type="button" class="wh" data-a="pday:${d}"><b>${toD(d).getDate()}</b><small>${WD[toD(d).getDay()]}</small>${goalHit(d) ? hana() : ''}<i><s style="width:${l.r}%" class="${l.over ? 'ov' : ''}"></s></i></button><div>${examsOn(d).map(e => `<p class="exam">${esc(e.n)} ${esc(e.l)}</p>`).join('')}${(n => n.length ? `<button type="button" class="wt wb" data-a="pday:${d}">${ic('book')}問題集 ${n.length}さつ</button>` : '')(bookDay(d))}${onDay(d).map(t => `<button type="button" class="wt${t.done ? ' done' : ''}" style="--c:${esc(subj(t.sj).c)}" data-a="sheet:task|${t.id}">${t.start ? `<small>${t.start}</small>` : ''}${esc(t.title)}</button>`).join('')}<button type="button" class="wa" data-a="sheet:task||${d}" aria-label="${mdw(d)}に予定をいれる">${ic('plus')}</button></div></section>`; }).join('')}</div>`;
}
function monthHtml() {
  const d = toD(plan.d), y = d.getFullYear(), m = d.getMonth(), first = new Date(y, m, 1), pre = (first.getDay() + 6) % 7, n = new Date(y, m + 1, 0).getDate(), pf = ymd(first).slice(0, 8);
  let min = 0, hit = 0; for (let i = 1; i <= n; i++) { const x = pf + pad(i); min += dayMin(x); if (goalHit(x)) hit++; }
  return `<p class="load"><b>${y}年${m + 1}月</b><span>勉強した時間 ${hm(min)}</span><span>目標達成 ${hit}日</span></p><div class="mon"><i>月</i><i>火</i><i>水</i><i>木</i><i>金</i><i>土</i><i>日</i>${'<u></u>'.repeat(pre)}${Array.from({ length: n }, (_, i) => { const x = pf + pad(i + 1), ts = onDay(x), ex = examsOn(x); return `<button type="button" data-a="pday:${x}" class="${x === today() ? 'now' : ''}${ex.length ? ' ex' : ''}" aria-label="${mdw(x)} 予定${ts.length}こ${ex.length ? ' 入試' : ''}"><b>${i + 1}</b>${goalHit(x) ? hana() : ''}${ex.length ? `<em>${esc(ex[0].l.slice(0, 5))}</em>` : ''}<span>${ts.slice(0, 5).map(t => `<s style="background:${esc(subj(t.sj).c)}"${t.done ? ' class="dn"' : ''}></s>`).join('')}</span></button>`; }).join('')}</div>`;
}
V.plan = {
  html() {
    const od = overdue().length, someday = tasks().filter(t => !t.date && !t.done);
    return `${subs('plan')}<header class="hd">${seg('pmode', plan.mode, [['day', '日'], ['week', '週'], ['month', '月']])}${btn('sheet:task||' + plan.d, 'いれる', 'plus', 'pri')}</header>
    <div class="bar">${ibtn('pstep:-1', '前へ', 'left')}<button type="button" class="lk" data-a="pday:${today()}">今日</button>${ibtn('pstep:1', '次へ', 'right')}<select id="pfil" data-c="pfil" aria-label="科目でしぼりこむ">${opt([['', 'すべての科目'], ...P().subjects.map(s => [s.id, s.name])], plan.f)}</select></div>
    ${od ? `<div class="note red"><p><b>${od}こ</b>が、終わらないまま残っています。</p>${btn('sheet:reflow', 'ふり分ける', 'move')}</div>` : ''}
    <div class="two"><div>${plan.mode === 'day' ? dayHtml() : plan.mode === 'week' ? weekHtml() : monthHtml()}</div>
    <aside><h2>いつかやる</h2>${someday.length ? `<ul class="tasks">${someday.map(t => taskRow(t)).join('')}</ul>` : '<p class="mut">日を決めていないことを、ここにためておけます。</p>'}
    <form data-f="quick" class="qf"><input id="qk" name="t" maxlength="60" placeholder="思いついたことをメモ" autocomplete="off" aria-label="いつかやることを追加"><button class="ib pri" aria-label="追加">${ic('plus')}</button></form>
    ${rowBtn(WEB ? 'sheet:aiask|opt' : 'go:ai', 'ai', 'AIにまかせる', '志望校と残り日数から、2週間の予定を組みなおす')}</aside></div>`;
  }
};
const PMV = '.two>div:first-child';
A.pmode = (e, v) => { const m = Mo.dir(['day', 'week', 'month'], plan.mode, v); plan.mode = v; draw(m, PMV); };
A.pday = (e, d) => { plan.d = d; plan.mode = 'day'; closeSheet(); view === 'plan' ? draw() : go('plan'); };
A.pstep = (e, n) => { n = +n; if (plan.mode === 'month') { const d = toD(plan.d); plan.d = ymd(new Date(d.getFullYear(), d.getMonth() + n, 1)); } else plan.d = addD(plan.d, plan.mode === 'week' ? n * 7 : n); draw(n > 0 ? '+' : '-', PMV); };
A.pfil = (e, v) => { plan.f = v; draw(); };
F.quick = (f, o) => { const t = o.t.trim(); if (!t) return; f.reset(); Store.put('tasks', { id: uid(), title: t, sj: P().subjects.at(-1).id, est: 30, pr: 2, date: '' }); toast('「いつかやる」に入れました'); };

SH.task = arg => {
  const [id, d] = (arg || '').split('|'), t = id ? M.tasks.get(id) : { title: '', sj: plan.f || P().subjects[0].id, est: 30, pr: 2, date: d || (view === 'plan' ? plan.d : today()) }; if (!t) return;
  const q = [[today(), '今日'], [addD(today(), 1), '明日'], [addD(today(), 7), '1週間後'], ['', 'いつか']];
  return { title: id ? '予定をなおす' : '予定をいれる', html: `<form data-f="task" class="form"><input type="hidden" name="id" value="${id || ''}">
    ${field('やること', `<input id="tkT" name="title" required maxlength="80" value="${esc(t.title)}" placeholder="例：ワーク p.42〜45" autocomplete="off">`)}
    <fieldset class="fd"><legend>科目</legend><div class="pick">${P().subjects.map(s => `<label style="--c:${esc(s.c)}"><input type="radio" id="tkS-${s.id}" name="sj" value="${s.id}"${s.id === t.sj ? ' checked' : ''}><span>${esc(s.name)}</span></label>`).join('')}</div></fieldset>
    ${field('日にち', `<input id="tkD" type="date" name="date" value="${t.date || ''}">`)}<div class="qd">${q.map(([v, l]) => `<button type="button" data-a="setd:${v}">${l}</button>`).join('')}</div>
    <div class="g2">${field('始める時刻', `<input id="tkH" type="time" name="start" value="${t.start || ''}">`, '決めなくてもOK')}${field('かかる時間', `<select id="tkE" name="est">${opt([10, 15, 20, 25, 30, 40, 45, 50, 60, 75, 90, 120, 150, 180].concat([10, 15, 20, 25, 30, 40, 45, 50, 60, 75, 90, 120, 150, 180].includes(t.est) ? [] : [t.est || 30]).sort((a, b) => a - b).map(m => [m, hm(m)]), t.est)}</select>`)}</div>
    <div class="g2">${field('しめきり', `<input id="tkU" type="date" name="due" value="${t.due || ''}">`)}${field('大切さ', `<select id="tkP" name="pr">${opt([[1, 'できたら'], [2, 'ふつう'], [3, '大切']], t.pr)}</select>`)}</div>
    ${id ? '' : field('くり返し', `<select id="tkR" name="rep">${opt([['', 'なし'], ['d7', '毎日（7日ぶん）'], ['w4', '毎週（4週ぶん）'], ['w8', '毎週（8週ぶん）']], '')}</select>`)}
    <div class="act">${id ? btn('delTask:' + id, '消す', 'trash', 'dng') : ''}<button class="btn pri">${id ? 'なおす' : 'いれる'}</button></div></form>` };
};
A.setd = (e, v) => { $('#tkD').value = v; };
F.task = (f, o) => {
  const old = o.id && M.tasks.get(o.id), title = o.title.trim(); if (!title) return;
  const b = { ...(old ? clone(old) : {}), title, sj: o.sj, est: +o.est, pr: +o.pr, date: o.date || '' };
  if (o.start && o.date) b.start = o.start; else delete b.start; if (o.due) b.due = o.due; else delete b.due;
  const n = { d7: 7, w4: 4, w8: 8 }[o.rep] || 1, st = o.rep === 'd7' ? 1 : 7;
  for (let i = 0; i < n; i++) Store.put('tasks', { ...b, id: old ? old.id : uid(), date: b.date ? addD(b.date, i * st) : '' }, true);
  Store.emit('tasks'); closeSheet(); if (!old && b.date) { plan.d = b.date; } toast(old ? 'なおしました' : n > 1 ? `${n}こ入れました` : '予定に入れました');
};
A.delTask = (e, id) => { const t = clone(M.tasks.get(id)); Store.del('tasks', id); closeSheet(); toast('予定を消しました', () => Store.put('tasks', t)); };

const moveList = mv => `<ul class="mv">${mv.map(m => { const t = M.tasks.get(m.id); return `<li style="--c:${esc(subj(t.sj).c)}"><b>${esc(t.title)}</b><span>${m.from ? md(m.from) : 'いつか'} ${ic('move')} <strong>${mdw(m.to)}</strong></span>${m.why ? `<small>${esc(m.why)}</small>` : ''}</li>`; }).join('')}</ul>`;
SH.reflow = () => { const mv = doReflow(); return { title: '残った予定をふり分ける', html: mv.length ? `<p>大切なものから順に、1日の上限をこえない日に入れます。</p>${moveList(mv)}<div class="act">${btn('close', 'やめておく')}${btn('reflow', 'これでOK', 'check', 'pri')}</div>` : '<p>ふり分ける予定はありません。</p>' }; };
A.reflow = () => { const mv = doReflow(), u = applyMoves(mv); closeSheet(); toast(`${mv.length}こをふり分けました`, u); };
