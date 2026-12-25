// ===== 過去問の記録（年度 × 科目の表） =====
// 1回といた分が 1つの文書：{ id, sc: 学校, y: 年度, sj: 科目, pt: 得点, full: 満点, line: 合格ライン(なければ null), d: といた日, memo }
const ALLP = '合計';
const pasts = () => [...M.past.values()].sort((a, b) => a.d < b.d ? -1 : a.d > b.d ? 1 : (a.at || 0) - (b.at || 0));
const pc = x => Math.round(x.pt / x.full * 100);
const shortN = n => n.replace(/^.{2,3}[都道府県]立(?=.)/, '').replace('高等学校', '高校');
const pastSchools = () => { const c = [...new Set(pasts().map(x => x.sc))], t = targets().filter(Boolean).map(t => t.n); return [...t.filter(n => c.includes(n)), ...c.filter(n => !t.includes(n))]; };
const pastSubj = () => { const t = targets().find(Boolean), u = t ? isU(t) : P().grade[0] !== 'j'; return [...new Set([ALLP, ...SJX(u), ...pasts().map(x => x.sj)])]; };
function pastTable(sc) {
  const l = pasts().filter(x => x.sc === sc), ys = [...new Set(l.map(x => x.y))].sort((a, b) => b - a), ord = pastSubj(), sj = [...new Set(l.map(x => x.sj))].sort((a, b) => ord.indexOf(a) - ord.indexOf(b)), all = l.filter(x => x.line !== null && x.line !== undefined && x.sj === ALLP);
  const last = all.at(-1), gap = last ? Math.round((last.line - last.pt) * 10) / 10 : null, t = targets().find(t => t?.n === sc), e = t && nextEx(t);
  return `<section class="pst"><div class="h2r"><h2>${esc(shortN(sc))}</h2>${pastSchools().length > 1 ? btn('padd:' + esc(sc), '記録する', 'plus') : ''}</div>
    <p class="pace">${ys.length}年分${e ? `／入試まで${diffD(today(), e.d)}日` : ''}${gap === null ? '' : gap > 0 ? `。いちばん新しい合計は、合格ラインまで<b>あと${gap}点</b>。` : `。いちばん新しい合計は、合格ラインを<b>${gap ? `${-gap}点こえました` : 'ちょうどこえました'}</b>。`}</p>
    <div class="ptw"><table class="pt2"><thead><tr><th scope="col">年度</th>${sj.map(s => `<th scope="col">${esc(s)}</th>`).join('')}</tr></thead><tbody>${ys.map(y => `<tr><th scope="row">${y}</th>${sj.map(s => { const c = l.filter(x => x.y === y && x.sj === s), z = c.at(-1); if (!z) return `<td><button type="button" class="no" data-a="padd:${esc(sc)}|${y}|${esc(s)}" aria-label="${y}年度の${esc(s)}を記録する">${ic('plus')}</button></td>`; const ok = z.line !== null && z.line !== undefined && z.pt >= z.line; return `<td><button type="button" class="${ok ? 'ok' : ''}" style="--p:${pc(z)}%" data-a="sheet:plist|${z.id}" aria-label="${y}年度 ${esc(s)} ${z.pt}点、${z.full}点満点${ok ? '、合格ラインをこえた' : ''}"><b>${pc(z)}<small>％</small></b><small>${z.pt}／${z.full}</small>${c.length > 1 ? `<em>${c.length}回</em>` : ''}${ok ? hana('mini') : ''}</button></td>`; }).join('')}</tr>`).join('')}</tbody></table></div></section>`;
}
V.past = {
  tab: 'school',
  html() {
    const l = pastSchools();
    return `<header class="hd">${ibtn('go:school', '志望校へ', 'left')}<h1>過去問の記録</h1>${btn('padd:', '記録する', 'plus', 'pri')}</header>${rowBtn('go:exam', 'timer', '本番タイマーでとく', '試験時間と、大問ごとの時間配分をはかります')}
    ${l.length ? l.map(pastTable).join('') + `<p class="mut src">数字は、いちばん新しい回の得点率です。合格ラインをこえると、はなまるがつきます。</p>` : empty('fight', '過去問をといたら、得点を入れてみよう。<br>年度と科目の表になって、合格ラインとのさが見えます。', btn('padd:', '最初の1回を記録する', 'plus', 'pri'))}`;
  }
};
const pastRow = () => { const l = pasts(), z = l.at(-1); return `<div class="h2r"><h2>過去問の記録</h2>${btn('go:past', l.length ? '表を見る' : '記録をはじめる', 'chart')}</div><p class="mut">${z ? `${pastSchools().length}校・${new Set(l.map(x => x.sc + '|' + x.y)).size}年分。さいごは${mdw(z.d)}、${esc(shortN(z.sc))}の${z.y}年度 ${esc(z.sj)}で${z.pt}／${z.full}点。` : '年度と科目の表で、とき進めた分と得点率がひと目でわかります。'}</p>`; };
A.padd = (e, a) => { const [sc, y, sj] = (a || '').split('|'); openSheet('pform', `|${sc || ''}|${y || ''}|${sj || ''}`); };
SH.plist = id => {
  const z = M.past.get(id); if (!z) return; const l = pasts().filter(x => x.sc === z.sc && x.y === z.y && x.sj === z.sj);
  return { title: `${z.y}年度 ${esc(z.sj)}`, html: `<p class="mut">${esc(z.sc)}</p><ul class="rl">${l.map((x, i) => `<li><button type="button" data-a="sheet:pform|${x.id}"><b>${i + 1}回目<em>${x.pt}<small>／${x.full}</small></em></b><small>${mdw(x.d)}・${pc(x)}％${x.line !== null && x.line !== undefined ? `・合格ライン${x.line}` : ''}${x.memo ? `<br>${esc(x.memo)}` : ''}</small>${ic('edit')}</button></li>`).join('')}</ul><div class="act">${btn(`padd:${esc(z.sc)}|${z.y}|${esc(z.sj)}`, 'もう1回分を記録する', 'plus', 'pri')}</div>` };
};
SH.pform = arg => {
  const [id, sc, y, sj] = arg.split('|'), x = id && M.past.get(id); if (id && !x) return;
  const l = pasts(), last = l.at(-1), s = x?.sc || sc || last?.sc || targets().find(Boolean)?.n || '', j = x?.sj || sj || ALLP, same = l.filter(k => k.sc === s && k.sj === j).at(-1), y0 = +today().slice(0, 4) + 1, yy = x?.y || +y || y0 - 1, ys = Array.from({ length: 21 }, (_, i) => y0 - i); if (!ys.includes(yy)) ys.push(yy);
  const names = [...new Set([...targets().filter(Boolean).map(t => t.n), ...pastSchools()])];
  return { title: x ? '過去問の記録をなおす' : '過去問を記録する', cls: 'tall', html: `<form data-f="past" class="form"><input type="hidden" name="id" value="${x ? x.id : ''}">${field('学校', `<input id="pfS" name="sc" required maxlength="50" value="${esc(s)}" placeholder="例：奈良高校" autocomplete="off">`)}${names.length > 1 || (names.length && !s) ? `<div class="qd">${names.slice(0, 5).map(n => `<button type="button" data-a="pfsc:${esc(n)}">${esc(shortN(n))}</button>`).join('')}</div>` : ''}
    <div class="g2">${field('年度', `<select id="pfY" name="y">${opt(ys.map(v => [v, v + '年度']), yy)}</select>`)}${field('科目', `<select id="pfJ" name="sj">${opt([...new Set([...pastSubj(), j])].map(v => [v, v]), j)}</select>`)}</div>
    <div class="g3">${field('得点', `<input id="pfP" name="pt" inputmode="decimal" required maxlength="6" value="${x?.pt ?? ''}">`)}${field('満点', `<input id="pfF" name="full" inputmode="decimal" required maxlength="6" value="${x?.full ?? same?.full ?? (j === ALLP ? 500 : 100)}">`)}${field('合格ライン', `<input id="pfL" name="line" inputmode="decimal" maxlength="6" value="${x?.line ?? ''}" placeholder="任意">`)}</div>
    ${field('といた日', `<input id="pfD" type="date" name="d" required max="${today()}" value="${x?.d || today()}">`)}${field('ふりかえり', `<textarea id="pfM" name="memo" rows="2" maxlength="300" placeholder="時間が足りなかった所、次にやること">${esc(x?.memo || '')}</textarea>`)}
    <div class="act">${x ? btn('pdel:' + x.id, '消す', 'trash', 'dng') : ''}<button class="btn pri">${x ? 'なおす' : '記録する'}</button></div></form>` };
};
A.pfsc = (e, n) => { $('#pfS').value = n; };
F.past = (f, o) => {
  const pt = num(o.pt), full = num(o.full), line = o.line.trim() ? num(o.line) : null, sc = o.sc.replace(/\|/g, ' ').trim();
  if (!sc) return; if (full === null || full <= 0 || full > 9999) { toast('満点をたしかめてね'); return; } if (pt === null || pt < 0 || pt > full) { toast('得点は、0から満点までで入れてね'); return; } if (o.line.trim() && (line === null || line < 0 || line > full)) { toast('合格ラインをたしかめてね'); return; } if (!isDate(o.d) || o.d > today()) { toast('日にちをたしかめてね'); return; }
  const old = o.id && M.past.get(o.id); Store.put('past', { id: old ? old.id : uid(), sc, y: +o.y, sj: o.sj, pt, full, line, d: o.d, memo: o.memo.trim(), at: old?.at || Date.now() }); closeSheet(); if (view === 'exam' && X.fin) { X = X0(); saveX(); } if (view !== 'past') go('past'); toast(old ? 'なおしました' : line !== null && pt >= line ? '合格ラインをこえた！ はなまる！' : `${Math.round(pt / full * 100)}％で記録しました`);
};
A.pdel = (e, id) => { const x = clone(M.past.get(id)); Store.del('past', id); closeSheet(); toast('記録を消しました', () => Store.put('past', x)); };
