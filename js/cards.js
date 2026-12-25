// ===== 暗記カード（めくる・4択・読み上げ・忘却曲線） =====
// カード帳 1さつが 1つの文書。カードは { i: id, f: 表, b: 裏, s: だんかい, n: 次の日, x: まちがえた回数 }。n がないカードは「まだ」。
const MAXC = 400, ONCE = 20;
const JA = /[ぁ-んァ-ヶ一-龠]/, EN = /[A-Za-z]{2,}/;
const decks = () => [...M.decks.values()].sort((a, b) => b.ed - a.ed);
const dueC = d => d.c.filter(c => c.n && c.n <= today());
const newC = d => d.c.filter(c => !c.n);
const dueDecks = () => decks().filter(d => dueC(d).length);
const dueCn = () => dueDecks().reduce((a, d) => a + dueC(d).length, 0);
const known = d => d.c.filter(c => c.n && c.s >= 2).length;
const cd = { id: null };                                  // ひらいているカード帳
const deck = () => M.decks.get(cd.id);
const upDeck = (o, quiet) => Store.put('decks', { ...clone(deck()), ...o, ed: Date.now() }, quiet);

// 「表 = 裏」を1行ずつ読む。AIの返事の番号・見出し・表の線がまざっていてもよい
function parseCards(t) {
  const out = [], seen = new Set();
  for (let l of String(t).split(/\r?\n/)) {
    l = l.replace(/\u00a0/g, ' ').trim().replace(/\*\*/g, '');
    if (!l || /^(```|#{1,6}\s)/.test(l)) continue;
    if (/^\|.*\|$/.test(l)) { const x = l.slice(1, -1).split('|').map(s => s.trim()); if (x.every(s => /^:?-*:?$/.test(s))) { out.pop(); continue; } l = x[0] + '\t' + x.slice(1).filter(Boolean).join(' '); }
    else l = l.replace(/^(?:[-*・•]\s*|[(（]?\d{1,3}[.)．）、]\s*)/, '');
    const m = [/\t+/, /\s+[=＝]\s+/, /\s*＝\s*/, /\s*(?:→|⇒)\s*/, /\s*：\s*|:\s+/, /\s*=\s*/, /\s*[,，]\s*/].map(r => r.exec(l)).find(x => x && x.index > 0 && x.index + x[0].length < l.length);
    if (!m) continue;
    const f = l.slice(0, m.index).trim().slice(0, 200), b = l.slice(m.index + m[0].length).trim().slice(0, 300), k = f + '\n' + b;
    if (f && b && !seen.has(k)) { seen.add(k); out.push({ f, b }); }
  }
  return out;
}
function addCards(id, list) {
  const d = clone(M.decks.get(id)), have = new Set(d.c.map(c => c.f + '\n' + c.b)), add = list.filter(c => !have.has(c.f + '\n' + c.b)).slice(0, MAXC - d.c.length).map(c => ({ i: uid(), f: c.f, b: c.b }));
  d.c.push(...add); d.ed = Date.now(); Store.put('decks', d); return add.length;
}

// ---- 読み上げ（英語の面だけ） ----
const canSay = 'speechSynthesis' in window;
const enOf = c => [c.f, c.b].find(t => EN.test(t) && !JA.test(t));
function say(t) { if (!t || !canSay) return; try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t.replace(/[〜~]/g, ' ')); u.lang = 'en-US'; u.rate = .92; speechSynthesis.speak(u); } catch (e) { } }
A.csay = (e, i) => say(enOf(deck()?.c.find(c => c.i === i) || { f: '', b: '' }));

// ---- 一覧 ----
const noteTabs = v => seg('go', v, [['notes', 'ノート'], ['cards', '暗記カード']]);
const meter = d => { const n = d.c.length || 1, k = known(d), g = d.c.filter(c => c.n).length - k; return `<i class="mtr" role="img" aria-label="${d.c.length}枚のうち、おぼえた${k}枚、れんしゅう中${g}枚"><s style="width:${k / n * 100}%"></s><s class="g" style="width:${g / n * 100}%"></s></i>`; };
V.cards = {
  tab: 'notes',
  html() {
    const l = decks(), n = dueCn();
    return `<header class="hd"><h1>暗記カード</h1><div class="hb">${btn('sheet:deck|', 'カード帳を作る', 'plus', 'pri')}</div></header><div class="ntb">${noteTabs('cards')}</div>
    ${n ? `<div class="note red"><p>わすれかけのカードが<b>${n}枚</b>あります。</p>${btn('cgo:' + dueDecks()[0].id, '復習する', 'review')}</div>` : ''}
    ${l.length ? `<ul class="dks">${l.map(d => { const u = dueC(d).length, w = newC(d).length; return `<li style="--c:${esc(subj(d.sj).c)}"><button type="button" class="dk" data-a="dopen:${d.id}"><b>${esc(d.name)}</b><small>${esc(subj(d.sj).name)}・${d.c.length}枚${w ? `・まだ${w}枚` : ''}${u ? `<em class="rd">今日${u}枚</em>` : ''}</small>${meter(d)}</button>${d.c.length ? ibtn('cgo:' + d.id, `${esc(d.name)}をはじめる`, 'play', u ? 'pri' : '') : ibtn('dopen:' + d.id, 'カードをたす', 'plus')}</li>`; }).join('')}</ul><p class="gk mtk"><span><i class="k"></i>おぼえた</span><span><i class="g"></i>れんしゅう中</span></p>`
      : empty('smile', '単語、年号、公式、古文の意味。<br>すきま時間に、めくっておぼえよう。', btn('sheet:deck|', '最初のカード帳を作る', 'plus', 'pri'))}`;
  }
};
SH.deck = id => {
  const d = id && M.decks.get(id);
  return { title: d ? 'カード帳をなおす' : 'カード帳を作る', html: `<form data-f="deck" class="form"><input type="hidden" name="id" value="${d ? d.id : ''}">${field('名前', `<input id="dkN" name="name" required maxlength="40" value="${esc(d?.name || '')}" placeholder="例：英単語 レベル1" autocomplete="off">`)}
    <fieldset class="fd"><legend>科目</legend><div class="pick">${P().subjects.map((s, i) => `<label style="--c:${esc(s.c)}"><input type="radio" id="dkS-${s.id}" name="sj" value="${s.id}"${(d ? d.sj === s.id : i === 0) ? ' checked' : ''}><span>${esc(s.name)}</span></label>`).join('')}</div></fieldset>
    <div class="act">${d ? btn('ddel:' + d.id, '消す', 'trash', 'dng') : ''}<button class="btn pri">${d ? 'なおす' : '作る'}</button></div></form>` };
};
F.deck = (f, o) => { const n = o.name.trim(); if (!n) return; const old = o.id && M.decks.get(o.id); if (old) { Store.put('decks', { ...clone(old), name: n, sj: o.sj, ed: Date.now() }); closeSheet(); return; } const d = Store.put('decks', { id: uid(), name: n, sj: o.sj, c: [], ed: Date.now() }, true); closeSheet(); A.dopen(null, d.id); };
A.ddel = (e, id) => { const old = clone(M.decks.get(id)); Store.del('decks', id); closeSheet(); go('cards'); toast('カード帳を消しました', () => Store.put('decks', old)); };
A.dopen = (e, id) => { if (!M.decks.has(id)) return; cd.id = id; cd.more = 0; go('deck'); };

// ---- カード帳 ----
V.deck = {
  tab: 'notes',
  html() {
    const d = deck(); if (!d) { setTimeout(() => go('cards')); return ''; }
    const u = dueC(d).length, w = newC(d).length, n = Math.min(ONCE, u + w), lim = 40 + (cd.more || 0), hasEn = canSay && d.c.some(enOf), up = d.c.filter(c => c.n > today()).map(c => c.n).sort()[0];
    return `<header class="hd">${ibtn('go:cards', 'カード帳の一覧へ', 'left')}<h1>${esc(d.name)}</h1>${ibtn('sheet:deck|' + d.id, '名前や科目をなおす', 'edit')}</header>
    ${d.c.length ? `<section class="dst"><div class="nums"><p><small>今日の復習</small><b>${u}<span>枚</span></b></p><p><small>まだのカード</small><b>${w}<span>枚</span></b></p><p><small>おぼえた</small><b>${known(d)}<span>／${d.c.length}枚</span></b></p></div>${meter(d)}
      <div class="dop">${seg('cmode', d.m || 'flip', [['flip', 'めくる'], ['quiz', '4択']])}${seg('cdir', d.r ? 'r' : 'f', [['f', '表から'], ['r', '裏から']])}${hasEn ? `<label class="sw"><input type="checkbox" id="c-say" data-c="cauto"${d.say ? ' checked' : ''}><span>英語を自動で読み上げる</span></label>` : ''}</div>
      <div class="act l">${n ? btn('cgo:' + d.id, `はじめる（${n}枚）`, 'play', 'pri big') : `<p class="pace">${up ? `今日の分は終わり。次は${mdw(up)}です。` : ''}</p>${btn('cfree', 'ぜんぶ見なおす', 'play', 'big')}`}</div></section>` : empty('question', 'カードがまだ入っていません。', '')}
    <h2>カードをたす</h2><div class="act l">${btn('sheet:cadd|', '自分で書く', 'edit', d.c.length ? '' : 'pri')}${btn('sheet:cai|', 'AIに作ってもらう', 'ai')}</div>
    ${d.c.length ? `<h2>入っているカード</h2><ul class="cls">${d.c.slice(0, lim).map(c => `<li><button type="button" data-a="sheet:card|${c.i}"><b>${esc(c.f)}</b><span>${esc(c.b)}</span><small>${!c.n ? 'まだ' : c.n <= today() ? '<em class="rd">今日</em>' : md(c.n)}</small></button></li>`).join('')}</ul>${d.c.length > lim ? btn('cmore', `あと${d.c.length - lim}枚見る`, 'plus') : ''}` : ''}`;
  }
};
A.cmore = () => { cd.more = (cd.more || 0) + 80; draw(); };
A.cmode = (e, v) => upDeck({ m: v }); A.cdir = (e, v) => upDeck({ r: v === 'r' ? 1 : 0 }); A.cauto = e => { upDeck({ say: e.checked ? 1 : 0 }); };
SH.cadd = () => ({ title: 'カードをたす', cls: 'tall', html: `<form data-f="cadd" class="form">${field('1行に1枚、「表 = 裏」で書く', `<textarea id="caT" name="t" rows="9" placeholder="improve = 改善する&#10;1603年 = 江戸幕府ができる&#10;いとをかし = とても趣がある"></textarea>`, '表計算アプリからコピーした2列の表も、そのまま貼れます')}<p id="caN" class="mut" aria-live="polite">0枚</p><div class="act"><button class="btn pri">たす</button></div></form>`, init: d => { const t = $('#caT', d), n = () => $('#caN', d).textContent = `${parseCards(t.value).length}枚`; t.oninput = n; n(); t.focus(); } });
const putCards = t => { const l = parseCards(t), d = deck(); if (!l.length) { toast('「表 = 裏」の形で、1行に1枚書いてね'); return; } const room = MAXC - d.c.length, n = addCards(d.id, l); closeSheet(); toast(n ? `${n}枚をたしました${l.length > room ? `（1さつは${MAXC}枚まで）` : ''}` : room <= 0 ? `1さつは${MAXC}枚までです。新しいカード帳を作ってね` : '同じカードがもう入っています'); };
F.cadd = (f, o) => putCards(o.t);
SH.card = i => { const c = deck()?.c.find(c => c.i === i); return c && { title: 'カードをなおす', html: `<form data-f="card" class="form"><input type="hidden" name="i" value="${c.i}">${field('表', `<textarea id="cdF" name="f" rows="2" maxlength="200" required>${esc(c.f)}</textarea>`)}${field('裏', `<textarea id="cdB" name="b" rows="3" maxlength="300" required>${esc(c.b)}</textarea>`)}${c.x ? `<p class="mut">これまでに${c.x}回まちがえました。</p>` : ''}<div class="act">${btn('cdel:' + c.i, '消す', 'trash', 'dng')}<button class="btn pri">なおす</button></div></form>` }; };
F.card = (f, o) => { const a = o.f.trim(), b = o.b.trim(); if (!a || !b) { toast('表と裏の両方を書いてね'); return; } upDeck({ c: deck().c.map(c => c.i === o.i ? { ...c, f: a, b } : c) }); closeSheet(); };
A.cdel = (e, i) => { const id = cd.id, old = clone(deck()); upDeck({ c: deck().c.filter(c => c.i !== i) }); closeSheet(); toast('カードを消しました', () => Store.put('decks', { ...clone(M.decks.get(id) || old), c: old.c })); };

// ---- AIに作ってもらう（たのむ文の中身は、範囲と学年だけ） ----
const cardAsk = (t, n, photo) => `暗記カードを作ってください。\n範囲: ${t || '写真の内容'}\n学年: ${GR[P().grade]}\n科目: ${subj(deck().sj).name}\n枚数: ${n}枚\n決まり:\n・1行に1枚、「表 = 裏」の形で書く（= の前後に半角スペース）。\n・表は短い問いか用語、裏は20字くらいまでの答え。\n・たしかでないことは入れない。同じ内容をくり返さない。${photo ? '\n・写真がついているときは、写真に書いてあることだけから作る。' : ''}\n・番号、見出し、説明の文はつけない。${photo ? '全体を1つのコードブロックに入れる。' : ''}`;
SH.cai = () => {
  const top = `${field('どこをカードにする？', '<input id="ciT" maxlength="120" placeholder="例：中3英語の不規則動詞、明治時代の年号" autocomplete="off">')}${field('枚数', `<select id="ciN">${opt([[10, '10枚'], [20, '20枚'], [30, '30枚'], [50, '50枚']], 20)}</select>`)}`;
  const last = `<textarea id="ciR" rows="6" placeholder="ここにカードが入ります" aria-label="AIの返事"></textarea><p id="ciC" class="mut" aria-live="polite">0枚</p><div class="act l">${btn('ciadd', 'カードにする', 'check', 'pri')}</div>`, warn = '<p class="mut">AIはまちがえることがあります。教科書とくらべて、たしかめてね。</p>';
  const init = d => { const r = $('#ciR', d); if (r) r.oninput = () => $('#ciC', d).textContent = `${parseCards(r.value).length}枚`; };
  if (WEB) return { title: 'AIに作ってもらう', cls: 'tall', init, html: `${top}<ol class="stp"><li><b>たのむ文をコピーする</b>${btn('cicopy', '文をコピー', 'note', 'pri')}</li><li><b>いつも使っているAIアプリに貼って送る</b><p class="mut">教科書やノートの写真をいっしょに送ると、その範囲から作れます。</p></li><li><b>返事をまるごとコピーして、ここに貼る</b>${last}</li></ol>${warn}` };
  if (!AI.on) return { title: 'AIに作ってもらう', html: '<p class="note">このアカウントでは、いまAIを使えません。「自分で書く」から入れられます。</p>' };
  return { title: 'AIに作ってもらう', cls: 'tall', init, html: `${top}<div class="act l">${btn('cimake', '作ってもらう', 'ai', 'pri')}</div><p id="ciS" class="mut" aria-live="polite"></p>${last}${warn}` };
};
A.cicopy = async () => { const t = cardAsk($('#ciT').value.trim(), $('#ciN').value, true); if (await copyText(t)) toast('コピーしました。AIアプリに貼ってね'); else { const r = $('#ciR'); r.value = t; r.select(); toast('この文を、長押しでコピーしてね'); } };
A.cimake = async b => {
  if (AI.busy) return; const t = $('#ciT').value.trim(); if (!t) { toast('どこをカードにするか書いてね'); $('#ciT').focus(); return; }
  AI.busy = 'card'; b.disabled = true; const s = $('#ciS'), r = $('#ciR'), c = $('#ciC'), up = x => { r.value = x; c.textContent = `${parseCards(x).length}枚`; }; s.textContent = '作っています…';
  try { const { text } = await AI.call(cardAsk(t, $('#ciN').value), { cache: false, onText: ({ text }) => up(text) }); up(text); s.textContent = 'できました。たしかめて、いらない行は消してね。'; } catch (e) { AI.fail(e); s.textContent = ''; } AI.busy = ''; b.disabled = false;
};
A.ciadd = () => putCards($('#ciR').value);

// ---- おぼえる ----
const mix = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
let cs = null;                                             // いまやっている1回ぶん
const cq = () => cs && deck()?.c.find(c => c.i === cs.q[0]);
const qa = c => deck().r ? [c.b, c.f] : [c.f, c.b];
function csStart(id, free) {
  cd.id = id; const d = deck(); if (!d?.c.length) { go('deck'); return; }
  const l = free ? mix(d.c) : [...mix(dueC(d)), ...newC(d)].slice(0, ONCE); if (!l.length) { go('deck'); return; }
  cs = { id, free, q: l.map(c => c.i), n: l.length, done: 0, ng: [], first: new Set(), open: false, pick: null, op: null, sec: 0, t0: Date.now(), last: Date.now() }; csNext(); go('study');
}
A.cgo = (e, id) => csStart(id); A.cfree = () => csStart(cd.id, true);
const beat = () => { const n = Date.now(); cs.sec += Math.min(45, Math.max(0, (n - cs.last) / 1000)); cs.last = n; };
function csNext() {
  cs.open = false; cs.pick = null; cs.op = null; while (cs.q.length && !cq()) cs.q.shift(); const c = cq(); if (!c) return; const d = deck();
  if (d.m === 'quiz') { const a = qa(c)[1], o = [...new Set(d.c.map(x => qa(x)[1]))].filter(x => x !== a); if (o.length >= 3) cs.op = mix([a, ...mix(o).slice(0, 3)]); }
  if (d.say && enOf(c) === qa(c)[0]) setTimeout(() => view === 'study' && cq() === c && say(qa(c)[0]), 150);
}
// 答えたら、そのカードの次の日を決める。同じ回の中で2度目からは、日にちを変えない
function csMark(ok) {
  const c = cq(); if (!c) return; beat(); const d = clone(deck()), x = d.c.find(k => k.i === c.i);
  if (!cs.first.has(c.i)) { cs.first.add(c.i); if (!ok) { x.s = 0; x.n = addD(today(), 1); x.x = (x.x || 0) + 1; cs.ng.push(c.i); } else if (!cs.free) { x.s = x.n ? Math.min((x.s || 0) + 1, STEPS.length - 1) : 0; x.n = addD(today(), STEPS[x.s]); } d.u = Math.max(Date.now(), (d.u || 0) + 1); Store.load('decks', d); Store.disk('decks', d); cs.dirty = true; }
  cs.q.shift(); if (ok) cs.done++; else cs.q.splice(Math.min(4, cs.q.length), 0, c.i);
  csNext(); if (!cs.q.length) csEnd(); draw();
}
// 終わったとき・とちゅうでやめたとき：同期と、勉強時間の記録
function csEnd() {
  if (!cs || cs.end) return; cs.end = true; if (cs.dirty) Store.queue('decks', cs.id); const d = M.decks.get(cs.id), k = 'c:' + cs.id;
  if (cs.first.size >= Math.min(5, cs.n) && !(day(today()).b || []).includes(k)) { bonus(today(), k, true); cs.pt = 5; }
  if (cs.sec >= 60 && !T.run && d) { addLog(d.sj, cs.sec, cs.t0, 'c'); cs.log = cs.sec / 60; }
}
V.study = {
  tab: 'notes', still: () => true,
  html() {
    const d = deck(); if (!cs || !d) { setTimeout(() => go(d ? 'deck' : 'cards')); return ''; }
    if (!cs.q.length) {
      const ng = cs.ng.map(i => d.c.find(c => c.i === i)).filter(Boolean), r = cs.first.size - ng.length, more = Math.min(ONCE, dueC(d).length + newC(d).length);
      return `<header class="hd">${ibtn('dopen:' + d.id, 'カード帳へ', 'left')}<h1>おつかれさま</h1></header><section class="cend">${fuwa(ng.length > r ? 'fight' : 'sparkle', 'fl')}<h2>${cs.first.size}枚、おわり！</h2><p>1回目でおぼえていたのは<b>${r}枚</b>。${ng.length ? 'まちがえたカードは、明日もう一度出します。' : 'ぜんぶ正解、はなまる！'}</p><p class="mut">${[cs.log ? `${esc(subj(d.sj).name)}を${hm(cs.log)}、記録しました。` : '', cs.pt ? '＋5ポイント。' : ''].join('')}</p><div class="act c">${more ? btn('cgo:' + d.id, `つづける（${more}枚）`, 'play', 'pri big') : ''}${btn('dopen:' + d.id, 'カード帳へ', 'left', more ? 'big' : 'pri big')}</div></section>${ng.length ? `<h2>もう一回見ておこう</h2><ul class="cls">${ng.map(c => `<li><div><b>${esc(c.f)}</b><span>${esc(c.b)}</span></div></li>`).join('')}</ul>` : ''}`;
    }
    const c = cq(), [q, a] = qa(c), en = canSay && enOf(c), see = cs.open || cs.pick !== null, big = t => t.length <= 12 ? 'xl' : t.length <= 30 ? 'lg' : '';
    return `<header class="hd">${ibtn('cquit', 'やめる', 'x')}<div class="cpr"><i><s style="width:${cs.done / cs.n * 100}%"></s></i><b>${cs.done}／${cs.n}</b></div>${en ? ibtn('csay:' + c.i, '英語を聞く', 'sound') : ''}</header>
    ${cs.op ? `<div class="cq"><p class="${big(q)}">${esc(q)}</p></div><div class="ops">${cs.op.map((o, i) => `<button type="button" data-a="cpick:${i}" class="${cs.pick === null ? '' : o === a ? 'ok' : i === cs.pick ? 'ng' : 'off'}"${cs.pick === null ? '' : ' disabled'}><span>${esc(o)}</span>${cs.pick !== null && o === a ? hana('mini') : ''}</button>`).join('')}</div>${cs.pick === null ? '' : `<div class="act c">${btn('cnext', 'つぎへ', 'right', 'pri big')}</div>`}`
      : `<button type="button" class="fc${see ? ' see' : ''}${(q + (see ? a : '')).length > 100 ? ' long' : ''}" id="fc" data-a="cflip" aria-label="${see ? '表と裏' : 'カードをめくる'}"><span class="${big(q)}">${esc(q)}</span>${see ? `<span class="an ${big(a)}">${esc(a)}</span>` : '<small>タップでめくる</small>'}</button>
    <div class="crt">${see ? `<button type="button" data-a="cmark:0"><b>もう一回</b><small>明日も出す</small></button><button type="button" class="y" data-a="cmark:1"><b>おぼえてた</b><small>${cs.free || cs.first.has(c.i) ? 'つぎへ' : c.n ? `${STEPS[Math.min((c.s || 0) + 1, STEPS.length - 1)]}日後に出す` : '明日出す'}</small></button>` : `<p class="mut">答えを思いうかべてから、めくってね。</p>`}</div>`}`;
  },
  init() {
    const f = $('#fc'); if (!f || !cs.open) return; let x0 = null, dx = 0;      // めくったあとは、横にはらっても答えられる
    f.onpointerdown = e => { x0 = e.clientX; dx = 0; }; f.onpointermove = e => { if (x0 === null) return; dx = e.clientX - x0; if (Math.abs(dx) > 8) { try { f.setPointerCapture(e.pointerId); } catch (x) { } f.style.transform = `translateX(${dx}px) rotate(${dx / 40}deg)`; } };
    f.onpointerup = f.onpointercancel = e => { if (x0 === null) return; x0 = null; f.style.transform = ''; if (Math.abs(dx) > 8) cs.swipe = Date.now(); if (e.type === 'pointerup' && Math.abs(dx) > 90) csMark(dx > 0); };
  },
  leave() { csEnd(); cs = null; if (canSay) try { speechSynthesis.cancel(); } catch (e) { } }
};
A.cflip = () => { if (!cs || Date.now() - (cs.swipe || 0) < 350 || cs.open) return; const c = cq(); cs.open = true; beat(); draw(); if (deck().say && enOf(c) === qa(c)[1]) say(enOf(c)); };
A.cmark = (e, v) => csMark(v === '1');
A.cpick = (e, i) => { if (!cs?.op || cs.pick !== null) return; const c = cq(); cs.pick = +i; beat(); draw(); if (deck().say && enOf(c) === qa(c)[1]) say(enOf(c)); };
A.cnext = () => { if (cs?.pick === null || !cs?.op) return; csMark(cs.op[cs.pick] === qa(cq())[1]); };
A.cquit = () => { const id = cs?.id, m = cs?.first.size && cs.sec >= 60 && !T.run ? `${subj(deck().sj).name}を${hm(cs.sec / 60)}、記録しました` : ''; A.dopen(null, id); if (m) toast(m); };
document.addEventListener('keydown', e => { if (view !== 'study' || !cs?.q.length || $('#sheet').open || e.metaKey || e.ctrlKey || e.altKey) return; const k = e.key; if (cs.op) { if (cs.pick === null && /^[1-4]$/.test(k)) A.cpick(null, k - 1); else if (cs.pick !== null && (k === 'ArrowRight' || k === ' ')) A.cnext(); else return; } else if (!cs.open && (k === ' ' || k === 'ArrowDown')) A.cflip(); else if (cs.open && (k === 'ArrowRight' || k === '2')) csMark(true); else if (cs.open && (k === 'ArrowLeft' || k === '1')) csMark(false); else return; e.preventDefault(); });
document.addEventListener('visibilitychange', () => { if (document.hidden && cs) { beat(); if (cs.dirty) Store.queue('decks', cs.id); } else if (cs) cs.last = Date.now(); });
