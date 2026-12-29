// ===== SNS用カード（画像） =====
const shr = { size: 'post', d: '', ex: true, sch: false, msg: '' };
const SIZES = { post: [1080, 1350], story: [1080, 1920], sq: [1080, 1080] };
const imgOf = async src => { let u = src; if (!src.startsWith('data:')) { const r = await fetch(src); u = URL.createObjectURL(await r.blob()); } const i = new Image(); await new Promise((ok, ng) => { i.onload = ok; i.onerror = ng; i.src = u; }); return i; };
const svgImg = s => imgOf('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"')));
const comment = d => { const m = dayMin(d), g = goalOf(d), s = streak(); return fwa(!m ? 'きょうは、心と体のメンテナンスの日！' : m >= g && g ? '目標達成！ はなまるだよ。' : s >= 3 ? `${s}日つづいてるよ。すごい！` : m >= 60 ? 'しっかりがんばったね。えらい！' : '小さな一歩が、いちばん強い。'); };
async function card(cv) {
  const [W, H] = SIZES[shr.size], d = shr.d || today(), x = cv.getContext('2d'); cv.width = W; cv.height = H; const FN = '"Zen Maru Gothic","Hiragino Maru Gothic ProN","Yu Gothic",sans-serif', f = (w, s) => x.font = `${w} ${s}px ${FN}`;
  try { await Promise.all([document.fonts.load('900 80px "Zen Maru Gothic"', '勉強時間0123'), document.fonts.load('700 40px "Zen Maru Gothic"', shr.msg + '科目')]); } catch (e) { }
  const top = Math.round(H * (shr.size === 'story' ? .5 : shr.size === 'sq' ? .5 : .52)), bg = await svgImg(scene(altitude()).replace('class="scene"', `width="800" height="520"`)), k = Math.max(W / 800, top / 520);
  x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); x.save(); x.beginPath(); x.rect(0, 0, W, top); x.clip(); x.drawImage(bg, (W - 800 * k) / 2, top - 520 * k, 800 * k, 520 * k); x.restore();
  x.fillStyle = '#fff'; for (let i = 0; i < 7; i++) { x.beginPath(); x.arc(i * W / 6, top + 26, i % 2 ? 100 : 118, 0, 7); x.fill(); }
  // フワリン
  const mn = dayMin(d), fs = shr.size === 'sq' ? 340 : 430, fx = W - fs - 40, fy = top - fs * .84, fw = await imgOf(face(mn >= goalOf(d) && mn ? 'sparkle' : mn ? 'smile' : 'shy')); const wpt = async s => s && x.drawImage(await svgImg(s.replace(/<svg[^>]*>/, '<svg width="600" height="600" viewBox="-25 -25 150 150">')), fx - fs * .25, fy - fs * .25, fs * 1.5, fs * 1.5);
  await wpt(wearBk()); x.drawImage(fw, fx, fy, fs, fs); await wpt(wearSvg());
  // ふきだし
  const msg = shr.msg || comment(d), bw = W - fs - 100, bx = 50, L = []; f(700, 40); let l = ''; for (const c of msg) { if (!'、。！？」…'.includes(c) && x.measureText(l + c).width > bw - 80) { L.push(l); l = c; } else l += c; } L.push(l); const bh = L.length * 58 + 60, by = Math.max(70, fy + fs * .42 - bh / 2);
  x.fillStyle = '#fff'; x.beginPath(); x.roundRect(bx, by, bw, bh, 40); x.moveTo(bx + bw - 6, by + bh / 2 - 22); x.lineTo(bx + bw + 38, by + bh / 2 + 10); x.lineTo(bx + bw - 6, by + bh / 2 + 24); x.fill(); x.fillStyle = '#11284a'; x.textBaseline = 'middle'; L.forEach((s, i) => x.fillText(s, bx + 40, by + 60 + i * 58));
  // 時間
  let y = top + (shr.size === 'story' ? 130 : shr.size === 'sq' ? 70 : 84); x.fillStyle = '#4c6284'; f(700, 38); x.fillText(`${mdw(d)}の勉強時間`, 70, y); y += shr.size === 'sq' ? 90 : 112; x.fillStyle = '#11284a'; const h = Math.floor(mn / 60), big = shr.size === 'sq' ? 120 : 150; let cx = 66; const put = (n, u) => { f(900, big); x.fillText(n, cx, y); cx += x.measureText(n).width + 10; f(900, 52); x.fillText(u, cx, y + big * .22); cx += x.measureText(u).width + 22; }; if (h) put(String(h), '時間'); if (mn % 60 || !h) put(String(mn % 60), '分');
  if (goalHit(d)) { x.save(); x.translate(W - 250, y - 105); x.rotate(-.12); x.drawImage(await svgImg(hana().replace('<svg', '<svg width="400" height="400"').replace('fill="none"', 'fill="none" stroke="#e02f2a" stroke-width="5"')), 0, 0, 200, 200); x.restore(); }
  // 科目
  const by2 = Object.entries(minsBySubj(d, d)).sort((a, b) => b[1] - a[1]).slice(0, shr.size === 'story' ? 6 : shr.size === 'sq' ? 3 : 4), mx = by2[0]?.[1] || 1, rh = shr.size === 'sq' ? 58 : 66; y += shr.size === 'sq' ? 92 : 120;
  by2.forEach(([id, m]) => { const s = subj(id); x.fillStyle = '#11284a'; f(700, 36); x.fillText(s.name.slice(0, 6), 70, y); x.fillStyle = '#e3f1fc'; x.beginPath(); x.roundRect(270, y - 15, 560, 30, 15); x.fill(); x.fillStyle = s.c; x.beginPath(); x.roundRect(270, y - 15, Math.max(30, 560 * m / mx), 30, 15); x.fill(); x.fillStyle = '#11284a'; x.textAlign = 'right'; x.fillText(hm(m), W - 60, y); x.textAlign = 'left'; y += rh; });
  // 下の行
  const ex = nextExam(), bits = [altitude() > 4e5 ? altL(altitude()) : `高度 ${altTxt(altitude())}`, streak() > 1 ? `${streak()}日連続` : '', shr.ex && ex ? `${shr.sch ? ex.n : '入試'}まであと${ex.d}日` : ''].filter(Boolean); const fy2 = H - 100; x.fillStyle = '#1c8fe8'; x.fillRect(0, H - 150, W, 150); x.fillStyle = '#fff'; f(900, 40); let s = bits.join('　'); while (x.measureText(s).width > W - 120 && bits.length > 1) { bits.splice(1, 1); s = bits.join('　'); } x.fillText(s, 60, fy2); f(700, 30); x.fillText('StudyFuwari　#StudyFuwari #勉強垢', 60, fy2 + 52); 
}
V.share = {
  tab: 'timer',  still: () => document.activeElement?.id === 'shM',
  html() { const d = shr.d || today(); return `<header class="hd">${ibtn('go:stats', '記録へ', 'left')}<h1>きょうのカード</h1></header><div class="two shv"><div class="cvw ldg" style="aspect-ratio:${SIZES[shr.size].join('/')}"><canvas id="cv" role="img" aria-label="${mdw(d)}の勉強結果のカード"></canvas><img id="cvi" alt="${mdw(d)}の勉強結果のカード" hidden>${spin('カードを作っています')}</div><div>
    <fieldset class="fd"><legend>大きさ</legend>${seg('shz', shr.size, [['post', '投稿 4:5'], ['story', 'ストーリー'], ['sq', '正方形']])}</fieldset>${field('日にち', `<input id="shD" type="date" max="${today()}" value="${d}" data-c="shD">`)}${field('フワリンのひとこと', `<input id="shM" maxlength="40" value="${esc(shr.msg)}" placeholder="${esc(comment(d))}">`)}
    <label class="sw"><input type="checkbox" id="shE" data-c="shE"${shr.ex ? ' checked' : ''}><span>入試までの日数をのせる</span></label><label class="sw"><input type="checkbox" id="shS" data-c="shS"${shr.sch ? ' checked' : ''}><span>志望校の名前ものせる</span></label><p class="mut">名前は画像に入りません。学校名は、みんなに見られてもいいときだけのせてね。</p>
    <div class="act l">${btn('shsave', '画像を保存', 'save', 'pri')}${btn('shtext', '文章をコピー', 'share')}</div><p class="mut">画像を長おしして保存することもできます。</p></div></div>`; },
  init() { const g = async () => { const c = $('#cv'), i = $('#cvi'); if (!c) return; try { await card(c); const u = c.toDataURL('image/png'); i.src = u; i.hidden = false; c.hidden = true; } catch (e) { console.error(e); c.hidden = false; } $('.cvw')?.classList.remove('ldg'); }; g(); const m = $('#shM'); m.oninput = () => { shr.msg = m.value; clearTimeout(m._t); m._t = setTimeout(() => { $('#cv').hidden = false; $('#cvi').hidden = true; g(); }, 500); }; }
};
A.shz = (e, v) => { shr.size = v; draw(); }; A.shD = (e, v) => { shr.d = isDate(v) ? v : ''; draw(); }; A.shE = e => { shr.ex = e.checked; draw(); }; A.shS = e => { shr.sch = e.checked; draw(); };
A.shsave = () => $('#cv').toBlob(b => b ? saveFile(`studyfuwari-${shr.d || today()}.png`, b, '画像を保存しました') : toast('画像を作れませんでした'), 'image/png');
A.shtext = async () => { const d = shr.d || today(), t = `${mdw(d)}の勉強時間 ${hm(dayMin(d))}\n${Object.entries(minsBySubj(d, d)).sort((a, b) => b[1] - a[1]).map(([k, m]) => `${subj(k).name} ${hm(m)}`).join(' / ')}\nフワリン「${shr.msg || comment(d)}」\n#StudyFuwari #勉強垢`; try { await navigator.clipboard.writeText(t); toast('コピーしました'); } catch (e) { toast('コピーできませんでした'); } };
