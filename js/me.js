// ===== プロフィール・関係ランク・コードの入力・毎日の確認 =====

// ---- 関係ランク（I〜X） ----
// ポイントは、記録から計算する。ひらいた日と、おやつだけ、me の bond に残す
//   lg：ひらいた日 { '2026-12': 日ごとの印（ビット） }、sn：おやつ { 日にち: { n, p } }、r：前に見たランク、g：ごほうびをもらったランク
const BP = [0, 30, 90, 180, 320, 520, 800, 1200, 1800, 2600], BN = ['はじめまして', '顔なじみ', 'おともだち', 'なかよし', '勉強なかま', 'いいコンビ', '大のなかよし', 'たよれる相棒', '心の友', 'ずっといっしょ'];
const BGIFT = { 2: 'candy', 3: 'boost1', 4: 'jump', 5: 'fr-heart', 6: 'guard', 7: 'boost7', 8: 'cake', 9: 'pt2', 10: 'boost7' };     // ランクが上がったときのプレゼント
const Bond = () => M.me.get('bond') || { id: 'bond' }, setBond = (o, q) => Store.put('me', { ...clone(Bond()), ...o }, q);
const cameOn = (b, d) => !!((b.lg?.[d.slice(0, 7)] || 0) >> (+d.slice(8) - 1) & 1);
const LOSE = 6, SAFE = BP[3] - 1;                            // 3日目から1日に6ずつ下がる。IIIより下には、下がらない
let bdC = null;
const bondPt0 = () => {
  const b = Bond(), t = today(), k = [t, b.u, M.days.size, totalMin(), dayMin(t)].join('|'); if (bdC?.k === k) return bdC.x;
  const l = [...M.days.values()].filter(d => d.s.length).map(d => d.id); for (const m in b.lg || {}) for (let i = 0; i < 31; i++) if (b.lg[m] >> i & 1) { l.push(`${m}-${pad(i + 1)}`); break; } l.sort();
  let x = 0, gap = 0; if (l.length) for (let d = l[0]; d <= t; d = addD(d, 1)) { const m = dayMin(d); if (m || cameOn(b, d)) { gap = 0; x += 5 + (m ? 3 : 0) + Math.min(25, Math.floor(m / 8)); } else if (d < t && ++gap >= 3 && x > SAFE) x = Math.max(SAFE, x - LOSE); x += b.sn?.[d]?.p || 0; }
  bdC = { k, x }; return x;
};
const bondPt = () => Math.max(0, bondPt0() + (adm()?.bx || 0));
const bondRank = (x = bondPt()) => { let r = 1; while (r < 10 && x >= BP[r]) r++; return r; };
const snack = p => { const b = Bond(), t = today(), s = b.sn?.[t] || { n: 0, p: 0 }; setBond({ sn: { ...b.sn, [t]: { n: s.n + 1, p: s.p + p } } }, true); setTimeout(bondSee); };
// ランクが変わったら知らせる。上がったときは、プレゼントも届く
const bondSee = () => {
  if (Store.demo || !P().done || !bondSee.on) return; const b = Bond(), r = bondRank(), o = b.r; if (o === r && (b.g || 1) >= r) return;
  for (let k = (b.g || 1) + 1; k <= r; k++) if (BGIFT[k] && !M.me.has('g-bd' + k)) gift(BGIFT[k], `関係ランク ${RN[k - 1]}のごほうび`, 1, 'bd' + k);
  setBond({ r, g: Math.max(b.g || 1, r) }); if (o === r || !o && r === 1) return;
  if (o && r < o) { notice('bd' + today(), `関係ランクが${RN[r - 1]}に下がったよ`, '会えない日がつづいて、ちょっとさみしかったな。\nまた勉強したり、顔を見せてくれたりすると、すぐにもどるよ。', { ic: 'heart', go: ['sheet:bond', '関係ランクを見る'] }); return; }
  notice('bu' + r, `関係ランクが${RN[r - 1]}になったよ！`, `ぼくたち、「${BN[r - 1]}」だね。${BGIFT[r] ? '\nごほうびを、プレゼントボックスに入れておいたよ。' : ''}`, { ic: 'heart', go: ['sheet:bond', '関係ランクを見る'] }); if (o) { toast(`関係ランクが「${RN[r - 1]} ${BN[r - 1]}」になったよ！`); Snd.say('love', .3); }
};
const HC = [['#ff9fbf', '#d6457c'], ['#ff7a9c', '#c42a5e'], ['#ff5a70', '#a81e3c'], ['#b07bf0', '#5b2fb0'], ['#ffc93c', '#b0700a']];
const heart = (r, cls = '') => { const [c, d] = HC[Math.min(4, Math.ceil(r / 2) - 1)], t = RN[r - 1]; return `<svg class="hrt ${cls}" viewBox="0 0 60 56" aria-hidden="true"><path d="M30 53C-2 33 3 5 18 4c7 0 11 5 12 10 1-5 5-10 12-10 15 1 20 29-12 49z" fill="${c}" stroke="#fff" stroke-width="4" stroke-linejoin="round" paint-order="stroke"/><path d="M12 16q1-6 7-6" stroke="#fff" stroke-width="3.5" fill="none" stroke-linecap="round" opacity=".8"/><text x="30" y="${t.length > 3 ? 32 : 34}" text-anchor="middle" font-size="${[21, 21, 18, 15][t.length - 1]}" font-weight="900" fill="#fff" stroke="${d}" stroke-width="3.5" stroke-linejoin="round" paint-order="stroke">${t}</text></svg>`; };
SH.bond = () => {
  const x = bondPt(), r = bondRank(x), a = BP[r - 1], z = BP[r]; return { title: 'フワリンとの関係ランク', cls: 'bnds', html: `<div class="bdt">${heart(r, 'xl')}<div><b>${BN[r - 1]}</b><small>${z ? `${RN[r]}まで、あと${z - x}ポイント` : 'いちばん上のランクだよ！'}</small><i class="bar2"><s style="width:${z ? (x - a) / (z - a) * 100 : 100}%"></s></i></div></div>
  <h3>上がるとき</h3><ul class="ptl"><li>${ic('home')}<span>その日はじめて、アプリをひらく</span><b>＋5</b></li><li>${ic('book')}<span>勉強した日</span><b>＋3</b></li><li>${ic('timer')}<span>勉強8分ごと（1日25まで）</span><b>＋1</b></li><li>${ic('heart')}<span>おやつをあげる（ショップの品）</span><b>＋15〜</b></li></ul>
  <h3>下がるとき</h3><p class="mut">3日つづけて会えないと、そこから1日に${LOSE}ずつ下がります。IIIまでは、下がりません。</p>
  <h3>ごほうび</h3><ol class="bdl">${BP.slice(1).map((_, i) => { const k = i + 2, g = itOf(BGIFT[k]); return `<li class="${r >= k ? 'on' : ''}">${heart(k)}<span>${BN[k - 1]}<small>${g ? g.name : ''}</small></span>${r >= k ? hana('mini') : ''}</li>`; }).join('')}</ol>` };
};

// ---- プロフィール ----
const LVK = 11, lvOf = (m = totalMin()) => 1 + Math.floor(Math.sqrt(m / LVK)), lvAt = l => LVK * (l - 1) ** 2;
// アイコン（フワリンの表情）と、わく
const avatar = (cls = '', k = Pet().fr, f = P().ic || 'smile') => `<span class="av ${cls}${k && GART[k] ? ' wf' : ''}"><img src="${face(f)}" alt="" width="320" height="320">${k && GART[k] ? `<svg viewBox="0 0 100 100" aria-hidden="true">${GART[k]}</svg>` : ''}</span>`;
const star = `<svg class="str" viewBox="0 0 24 24" aria-hidden="true"><path d="${star5(12, 12.6, 11)}" fill="#ffc93c" stroke="#c98408" stroke-width="1.4" stroke-linejoin="round"/></svg>`;
const embSlots = e => { const l = embShow(); return `<${e ? 'button type="button" data-a="sheet:emset"' : 'div'} class="ems" aria-label="かざっているエンブレム（${l.length}こ）">${Array.from({ length: 5 }, (_, i) => l[i] ? `<i title="${embName(l[i])}">${embSvg(l[i])}</i>` : `<i class="no">${e ? ic('plus') : ''}</i>`).join('')}</${e ? 'button' : 'div'}>`; };
V.me = {
  tab: 'home',
  html() {
    const p = P(), t = today(), m = totalMin(), lv = lvOf(m), nx = lvAt(lv + 1), a = lvAt(lv), on = T.run && (T.mode === 'sw' || T.phase === 'focus') || X?.run, ds = Array.from({ length: 7 }, (_, i) => addD(t, i - 6)), r = bondRank(), em = embAll().length, R = seaSt() === 'pre' ? null : ranking();
    return `${skyBg()}<div class="skw"><header class="sph">${ibtn('go:home', 'ホームへ', 'left')}<h1>プロフィール</h1>${ibtn('go:config', '設定', 'gear')}</header><div class="two"><div>
    <section class="pfc"><div class="pfa"><button type="button" data-a="sheet:pfe" aria-label="アイコンを変える">${avatar('xl')}</button><div><b class="pfn">${p.name ? `${esc(p.name)}<small>さん</small>` : 'ななしさん'}</b><button type="button" class="pfb" data-a="sheet:pfe">プロフィール編集</button></div></div>
      <div class="pfl">${star}<span>レベル</span><b>${lv}</b><em class="${on ? 'on' : ''}">${on ? '勉強中' : dayMin(t) ? '今日も勉強した' : 'ひとやすみ中'}</em></div><i class="bar2"><s style="width:${(m - a) / (nx - a) * 100}%"></s></i><small class="pfx">次のレベルまで、あと${hm(nx - m)}</small>
      ${embSlots(1)}</section>
    <section class="pfc"><div class="pf3"><p><small>累計学習</small><b>${m >= 60 ? `${Math.floor(m / 60).toLocaleString()}<span>時間</span>` : `${m}<span>分</span>`}</b></p><p><small>連続記録</small><b>${streak()}<span>日</span></b></p><p><small>この7日の勉強</small><b>${ds.filter(d => daySec(d) >= 60).length}<span>日</span></b></p></div>
      <div class="pf7">${ds.map(d => { const s = dayMin(d); return `<span class="${goalHit(d) ? 'go2' : s ? 'on' : ''}" title="${mdw(d)} ${s ? hm(s) : '記録なし'}"><i></i><small>${d === t ? '今日' : WD[toD(d).getDay()]}</small></span>`; }).join('')}</div><p class="pfk"><span><i class="on"></i>勉強した</span><span><i class="go2"></i>目標達成</span></p></section></div>
    <div><button type="button" class="pfr" data-a="sheet:bond">${heart(r)}<span>関係ランク<small>${BN[r - 1]}</small></span>${ic('right')}</button>
    <button type="button" class="pfr" data-a="go:stats">${ic('cal')}<span>学習記録</span>${ic('right')}</button>
    <button type="button" class="pfr" data-a="go:emb">${ic('medal')}<span>エンブレムコレクション<small>${em}こ もっている</small></span>${ic('right')}</button>
    <button type="button" class="pfr" data-a="go:rank">${ic('trophy')}<span>フワリン学習ランキング<small>${R ? R.me ? `シーズン${SEASON.n}・いま${R.r}位` : `シーズン${SEASON.n}・これから参加` : `${md(SEASON.a)}スタート`}</small></span>${ic('right')}</button></div></div></div>`;
  }
};
// 編集：名前・アイコン・わく
const pfe = { ic: '', fr: '' };
SH.pfe = () => {
  const p = P(); pfe.ic = p.ic || 'smile'; pfe.fr = Pet().fr || ''; const fr = GOODS.filter(i => isFr(i) && itOwn(i));
  return { title: 'プロフィール編集', cls: 'pfs', html: `<form data-f="pfe"><div id="pfp">${avatar('xl', pfe.fr, pfe.ic)}</div>${field('名前', `<input id="pfN" name="n" maxlength="16" value="${esc(p.name)}" placeholder="なくてもOK" autocomplete="off">`)}<h3>アイコン</h3><div class="pfi" role="group" aria-label="アイコン">${FACES.map(f => `<button type="button" data-a="pfic:${f}" aria-pressed="${f === pfe.ic}" aria-label="フワリン（${FNM[f]}）"><img src="${face(f)}" alt="" width="320" height="320"></button>`).join('')}</div>
    <h3>わく</h3><div class="pfi fr" role="group" aria-label="わく"><button type="button" data-a="pffr:" aria-pressed="${!pfe.fr}"><span>なし</span></button>${fr.map(i => `<button type="button" data-a="pffr:${i.id}" aria-pressed="${pfe.fr === i.id}" aria-label="${i.name}"><svg viewBox="0 0 100 100" aria-hidden="true">${GART[i.id]}</svg></button>`).join('')}</div>${fr.length < 5 ? '<p class="mut">わくは、ショップの「きせかえ」や、関係ランクのごほうびで手に入ります。</p>' : ''}<div class="act">${btn('close', 'やめる')}<button class="btn pri big">保存</button></div></form>` };
};
const FNM = { normal: 'ふつう', smile: 'にっこり', grin: 'わらう', sparkle: 'きらきら', surprise: 'びっくり', question: 'はてな', sad: 'しょんぼり', cry: 'なく', angry: 'ぷんぷん', shy: 'てれる', sleepy: 'ねむい', wink: 'ウインク', panic: 'あわあわ', love: 'だいすき', smug: 'どや顔', fight: 'やる気' };
const pfSee = () => { $('#pfp').innerHTML = avatar('xl', pfe.fr, pfe.ic); $$('#sheet [data-a^="pfic:"]').forEach(b => b.setAttribute('aria-pressed', b.dataset.a === 'pfic:' + pfe.ic)); $$('#sheet [data-a^="pffr:"]').forEach(b => b.setAttribute('aria-pressed', b.dataset.a === 'pffr:' + pfe.fr)); };
A.pfic = (e, v) => { pfe.ic = v; pfSee(); }; A.pffr = (e, v) => { pfe.fr = v; pfSee(); };
F.pfe = (f, o) => { document.activeElement?.blur(); if (Pet().fr !== pfe.fr) Store.put('me', { ...clone(Pet()), fr: pfe.fr }, true); setP({ name: o.n.trim(), ic: pfe.ic }); closeSheet(); toast('プロフィールを保存しました'); };
A.setfr = (e, id) => { const it = itOf(id); if (!it || !itOwn(it)) return; Store.put('me', { ...clone(Pet()), fr: id }); closeSheet(); toast(`「${it.name}」を、アイコンにつけたよ`); if (view !== 'me') go('me'); };

// ---- エンブレムコレクション ----
V.emb = {
  tab: 'home',
  html() {
    const all = embAll(), v = {}, sp0 = all.filter(id => !achOf(id)), sea = TIERS.map(([n]) => `s${SEASON.n}-${n}`), cell = (id, ok, s, nm = embName(id)) => `<li class="${ok ? '' : 'no'}"><button type="button" data-a="sheet:emi|${id}">${embSvg(id)}<b>${nm}</b><small>${s}</small></button></li>`;
    return `<header class="hd">${ibtn('go:me', 'プロフィールへ', 'left')}<h1>エンブレムコレクション</h1></header><div class="h2r"><h2>かざっているもの</h2>${btn('sheet:emset', 'えらぶ', 'edit')}</div>${embSlots(1)}
    ${(l => l.length ? `<h2>とくべつ</h2><ul class="emg">${l.map(id => cell(id, 1, 'もっている')).join('')}</ul>` : '')(sp0.filter(id => !sea.includes(id)))}<h2>ランキング シーズン${SEASON.n}</h2><ul class="emg">${sea.map((id, i) => cell(id, all.includes(id), all.includes(id) ? 'もっている' : seaSt() === 'end' ? '終わりました' : `${md(SEASON.z)}まで`, TIERS[i][1])).join('')}</ul>
    <h2>勉強のあしあと</h2><ul class="emg">${ACH.map(a => { const x = v[a.g] ??= ACHV[a.g](), ok = x >= a.z; return cell(a.id, ok, ok ? 'もっている' : a.g === 'al' ? `あと${far((a.z - x) / 10)}` : `${x.toLocaleString()}／${a.z.toLocaleString()}${a.u}`); }).join('')}</ul>`;
  }
};
SH.emi = id => { if (!embName(id)) return; const ok = embOwn(id), a = achOf(id), r = embRk(id), l = embShow(), on = l.includes(id); return { title: embName(id), cls: 'buy', html: `<div class="byb"><div class="emb1${ok ? '' : ' no'}">${embSvg(id)}</div><p>${a ? `${a.t}と、もらえるよ。` : r ? `フワリン学習ランキング シーズン${r[1]}の、${TIERS.find(t => t[0] === +r[2])[1]}のしるし。` : 'とくべつなコードで、もらったエンブレム。'}</p></div><div class="act c">${btn('close', 'とじる')}${!ok ? '' : on ? btn('emoff:' + id, 'はずす') : l.length < 5 ? btn('emon:' + id, 'プロフィールにかざる', '', 'pri') : btn('sheet:emset', 'えらびなおす', '', 'pri')}</div>` }; };
A.emon = (e, id) => { const l = embShow(); if (!embOwn(id) || l.includes(id) || l.length >= 5) return; setP({ em: [...l, id] }); closeSheet(); toast('プロフィールに、かざったよ'); };
A.emoff = (e, id) => { setP({ em: embShow().filter(x => x !== id) }); closeSheet(); };
// 5こまでえらぶ
let ems = [];
SH.emset = keep => { if (!keep) ems = embShow(); const all = embAll(); return { title: 'かざるエンブレム', cls: 'pfs', html: all.length ? `<p class="mut">5こまで。おした順にならびます。<b id="emC">${ems.length}／5</b></p><ul class="emg pk">${all.map(id => `<li><button type="button" data-a="empk:${id}" aria-pressed="${ems.includes(id)}">${embSvg(id)}<b>${embName(id)}</b><em>${ems.includes(id) ? ems.indexOf(id) + 1 : ''}</em></button></li>`).join('')}</ul><div class="act">${btn('close', 'やめる')}${btn('emsave', '保存', '', 'pri big')}</div>` : `${empty('smile', 'エンブレムは、まだないよ。<br>7日つづけて勉強したり、ランキングに参加したりすると、もらえるよ。')}<div class="act c">${btn('go:emb', 'どんなものがあるか見る', 'medal')}</div>` }; };
A.empk = (e, id) => { if (ems.includes(id)) ems = ems.filter(x => x !== id); else if (ems.length >= 5) { toast('かざれるのは、5こまでだよ'); return; } else ems = [...ems, id]; $('#emC').textContent = `${ems.length}／5`; $$('#sheet [data-a^="empk:"]').forEach(b => { const i = ems.indexOf(b.dataset.a.slice(5)); b.setAttribute('aria-pressed', i >= 0); $('em', b).textContent = i >= 0 ? i + 1 : ''; }); };
A.emsave = () => { setP({ em: ems }); closeSheet(); toast('エンブレムを保存しました'); };

// ---- コードの入力 ----
// コードそのものは、どこにも書いていない。入力した文字を、元にもどせない形（PBKDF2）にして、下のしるしとくらべる
const CODES = [{ s: '95e8e16cc7415c7ba117d82021504a76', h: 'a4c2afc4be723eb5abf080f10bc54c383b0c372d9de69107c0d54b56f0cdeaab', n: 600000, em: 'admin' },
  { s: '089d3f1e9761242fb56169f649f89848', h: '4cc817afdaef46a686dba595d23741123085b43ec569d0e519919bc8117c6417', n: 600000, adm: 1 }];                 // adm：管理者モード（admin.js）
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''), unhex = s => new Uint8Array(s.match(/../g).map(x => parseInt(x, 16)));
const codeOf = async t => { t = t.normalize('NFKC').replace(/[\s\-‐-―ー]/g, '').toUpperCase(); if (!t || t.length > 64) return null; const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(t), 'PBKDF2', false, ['deriveBits']); for (const c of CODES) if (hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: unhex(c.s), iterations: c.n }, k, 256)) === c.h) return c; return null; };
let cdN = 0, cdT = 0;
SH.code = () => ({ title: 'コードを入力', html: `<form data-f="code" autocomplete="off">${field('コード', '<input id="cdI" name="c" maxlength="40" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" placeholder="もらったコードを入れてね">')}<p class="rd" id="cdE" role="alert"></p><div class="act">${btn('close', 'やめる')}<button class="btn pri big">決定</button></div></form>` });
F.code = async (f, o) => {
  const er = t => { const e = $('#cdE'); if (e) e.textContent = t; }, b = $('.pri', f); if (!o.c.trim()) return er('コードを入れてね'); if (Date.now() < cdT) return er('何回もちがったので、少し待ってからためしてね');
  b.disabled = true; er(''); let c = null, ng = 0; try { c = await codeOf(o.c); } catch (e) { ng = 1; } b.disabled = false; if (!f.isConnected) return; if (ng) return er('この画面では、たしかめられませんでした');
  if (!c) { if (++cdN >= 5) { cdN = 0; cdT = Date.now() + 6e4; } return er('このコードは、つかえません。もう一度たしかめてね'); }
  document.activeElement?.blur(); cdN = 0; if (c.adm) { closeSheet(); admOn(); return; } if (M.me.has('e-' + c.em)) return er('このコードは、もう使っているよ'); giveEmb(c.em); openSheet('gotem', c.em); Snd.say('sparkle', .2);
};

// ---- 毎日の確認（ひらいたとき・日がかわったとき・30秒ごと） ----
const daily2 = () => {
  if (Store.demo || !P().done || Store.remote && !(Store.synced.me && Store.synced.days)) return; const t = today(), b = Bond(), k = t.slice(0, 7);      // ほかの端末の記録がそろってから
  if (!cameOn(b, t)) setBond({ lg: { ...b.lg, [k]: (b.lg?.[k] || 0) | 1 << (+t.slice(8) - 1) } }, true);
  if (!sent('g-v210') && !adm()) gift('boost1', 'Ver 2.1.0のプレゼント', 1, 'v210');
  guardUse(); bondSee.on = 1; bondSee(); seaDone(); notices().slice(40).forEach(n => n.rd && (!n.em || n.got) && Store.del('me', n.id));      // 古いお知らせは、40こまで
};
// 連続のおまもり：きのうまでに勉強できなかった日があって、おまもりがたりるなら、自動で使う
const guardUse = () => {
  const n = bagN('guard'); if (!n || adm()) return; const q = clone(Pet()), miss = []; let d = addD(today(), -1), z = 0; for (; !(daySec(d) >= 60); d = addD(d, -1)) { if (!isOff(d) && !q.gd.includes(d)) miss.push(d); if (miss.length > n || ++z > 6) return; }
  if (!miss.length) return; const s = streak(d); if (s < 2) return; q.gd = [...q.gd, ...miss]; q.bag.guard -= miss.length; if (!q.bag.guard) delete q.bag.guard; Store.put('me', q, true);
  notice('gd' + miss[0], 'おまもりが、連続をまもったよ', `${miss.reverse().map(md).join('・')}はお休みだったけど、「連続のおまもり」のおかげで、${s}日連続のままだよ。\nおまもりは、のこり${bagN('guard')}こ。`, { ic: 'guard', go: ['shop:use', 'ショップへ'] });
};
