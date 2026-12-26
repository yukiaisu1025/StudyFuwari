// ===== ノートの写真（四角でかくして、タップで答え合わせ） =====
// M.pics には小さな見本と「かくす四角」だけを置く：{ id, note, w, h, s: 見本, m: [[x, y, 幅, 高さ]…（0〜1）], at }。
// 写真そのものは大きいので、この端末の IndexedDB の img/<id> にだけ置く（ほかの端末へは同期しない）。
const PIC_MAX = 1500, PIC_N = 12;
const picsOf = id => [...M.pics.values()].filter(p => p.note === id).sort((a, b) => a.at - b.at || (a.id < b.id ? -1 : 1));
const Pic = {
  mem: new Map(),
  req(mode, f) { return new Promise((ok, ng) => { if (!Store.idb) return ng(new Error('no idb')); const t = Store.idb.transaction('kv', mode), r = f(t.objectStore('kv')); t.oncomplete = () => ok(r?.result); t.onerror = t.onabort = () => ng(t.error); }); },
  async save(id, blob) {
    if (!Store.demo && Store.idb) { const b = await blob.arrayBuffer(); await this.req('readwrite', s => s.put({ t: blob.type, b }, 'img/' + id)); }
    this.drop(id); this.mem.set(id, URL.createObjectURL(blob));
  },
  async blob(id) { try { const r = await this.req('readonly', s => s.get('img/' + id)); return r ? new Blob([r.b], { type: r.t }) : null; } catch (e) { return null; } },
  async url(id) { if (!this.mem.has(id)) { const b = await this.blob(id); if (!b) return ''; if (!this.mem.has(id)) this.mem.set(id, URL.createObjectURL(b)); } return this.mem.get(id); },
  drop(id) { const u = this.mem.get(id); if (u?.startsWith('blob:')) setTimeout(() => URL.revokeObjectURL(u), 3000); this.mem.delete(id); },
  // 消した写真の中身を片づける（「元に戻す」のために、消したその場では残しておく）
  async sweep() { if (Store.demo || !Store.idb) return; for (const id of TOMB.pics.keys()) { this.drop(id); await this.req('readwrite', s => s.delete('img/' + id)).catch(() => { }); } }
};
const loadImg = src => new Promise((ok, ng) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ng(new Error('image')); i.src = src; });
const toJpeg = (c, q) => new Promise((ok, ng) => c.toBlob(b => b ? ok(b) : ng(new Error('blob')), 'image/jpeg', q));
function canvasOf(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); f(x); return c; }
const thumbOf = (src, w, h) => { const W = 300, H = 190, k = Math.max(W / w, H / h); return canvasOf(W, H, x => x.drawImage(src, (W - w * k) / 2, Math.min(0, (H - h * k) / 4), w * k, h * k)).toDataURL('image/jpeg', .6); };
async function addPic(note, file) {
  const u = URL.createObjectURL(file); let c;
  try { const im = await loadImg(u), k = Math.min(1, PIC_MAX / Math.max(im.naturalWidth, im.naturalHeight)), w = Math.max(1, Math.round(im.naturalWidth * k)), h = Math.max(1, Math.round(im.naturalHeight * k)); c = canvasOf(w, h, x => x.drawImage(im, 0, 0, w, h)); } finally { URL.revokeObjectURL(u); }
  const id = uid(); await Pic.save(id, await toJpeg(c, .74)); return Store.put('pics', { id, note, w: c.width, h: c.height, s: thumbOf(c, c.width, c.height), m: [], at: Date.now() }, true);
}
A.phAdd = async e => {
  const fs = [...e.files].filter(f => !f.type || f.type.startsWith('image/')), id = nt.id; e.value = ''; if (!fs.length) { toast('写真をえらんでね'); return; }
  V.note.flush?.(); const n0 = nt.last?.id === id ? nt.last : null; if (!M.notes.get(id) && n0) Store.put('notes', clone(n0), true);     // カメラを使っている間に閉じられたときのため
  let n = 0, bad = 0; const room = PIC_N - picsOf(id).length, l = fs.slice(0, Math.max(0, room));
  await waitBox(l.length > 1 ? `写真を${l.length}枚、入れているよ` : '写真を入れているよ', async set => { for (const f of l) { try { await addPic(id, f); n++; } catch (x) { bad = x?.name === 'QuotaExceededError' ? 2 : bad || 1; } set((n + (bad ? 1 : 0)) / l.length); } });
  const x = M.notes.get(id); if (x && n) { const y = clone(x); if (!y.title) y.title = md(today()) + 'の写真'; y.ed = Date.now(); Store.put('notes', y, true); }
  if (view === 'note' && nt.id === id) draw(); else redraw();
  toast(bad === 2 ? '端末の空きがたりず、写真を入れられませんでした' : bad ? '読めない写真がありました。別の写真でためしてね' : room < fs.length ? `1つのノートに${PIC_N}枚までです` : `${n}枚入れました。答えの上をなぞって、かくしてみよう`);
};
// 見る形（ノートの「写真」と、復習の両方で使う）
const maskHtml = (p, edit, show) => p.m.map((r, i) => `<button type="button" class="mk${edit ? ' ed' : show ? '' : ' hid'}" data-a="${edit ? `mkdel:${p.id}|${i}` : 'mk'}" style="left:${r[0] * 100}%;top:${r[1] * 100}%;width:${r[2] * 100}%;height:${r[3] * 100}%" aria-label="${edit ? 'この四角を消す' : 'かくした答え。おすと見える'}">${edit ? ic('x') : ''}</button>`).join('');
const phFig = (p, edit, show) => `<figure class="ph${edit ? ' ed' : ''}" data-pf="${p.id}" style="aspect-ratio:${p.w}/${p.h}"><img src="${esc(p.s)}"${Pic.mem.has(p.id) ? '' : ' class="ldg"'} data-ph="${p.id}" alt="ノートの写真" width="${p.w}" height="${p.h}">${maskHtml(p, edit, show)}</figure>`;
A.mk = e => { e.classList.toggle('hid'); e.setAttribute('aria-label', e.classList.contains('hid') ? 'かくした答え。おすと見える' : '見えている答え。おすとかくれる'); };
function loadPhs() { $$('#view [data-ph]').forEach(async i => { const u = await Pic.url(i.dataset.ph); if (!i.isConnected) return; if (u) { i.onload = i.onerror = () => i.classList.remove('ldg'); i.src = u; } else i.classList.remove('ldg'); if (!u && !i.closest('.ph').nextElementSibling?.matches('.nop')) i.closest('.ph').insertAdjacentHTML('afterend', '<p class="mut nop">大きい写真は、とった端末でだけ見られます。</p>'); }); }
function picHtml(n) {
  const l = picsOf(n.id), any = l.some(p => p.m.length);
  return `<div class="act l phb"><label class="btn pri">${ic('photo')}<span>写真を入れる</span><input type="file" id="phF" accept="image/*" multiple data-c="phAdd"></label>${any ? btn('rall:1', 'ぜんぶかくす', 'marker') + btn('rall:0', 'ぜんぶ見る', 'eye') : ''}</div>
  ${l.length ? l.map(p => { const ed = nt.ph === p.id; return `<section class="phs">${phFig(p, ed)}<div class="act l">${btn('phed:' + p.id, ed ? 'できた' : '答えをかくす', ed ? 'check' : 'marker', ed ? 'pri' : '')}${ed ? '' : ibtn('phturn:' + p.id, '右に回す', 'turn') + ibtn('phdel:' + p.id, 'この写真を消す', 'trash')}</div>${ed ? '<p class="mut">かくしたい答えの上を、ななめになぞってね。四角をおすと消えます。</p>' : ''}</section>`; }).join('') : empty('smile', 'まちがえた問題や、プリントの写真を入れよう。<br>答えを四角でかくすと、何回でもとき直せるよ。')}`;
}
A.phed = (e, id) => { nt.ph = nt.ph === id ? '' : id; reNote(); };
A.phdel = (e, id) => { const p = clone(M.pics.get(id)); Store.del('pics', id); reNote(); toast('写真を消しました', () => { Store.put('pics', p); if (view === 'note') draw(); }); };
A.mkdel = (e, a) => { const [id, i] = a.split('|'), p = clone(M.pics.get(id)); p.m.splice(+i, 1); Store.put('pics', p, true); reNote(); };
A.phturn = async (e, id) => {
  const u = await Pic.url(id), p = M.pics.get(id); if (!p) return; if (!u) { toast('この写真は、とった端末でだけ回せます'); return; }
  try { const im = await loadImg(u), c = canvasOf(p.h, p.w, x => { x.translate(p.h, 0); x.rotate(Math.PI / 2); x.drawImage(im, 0, 0, p.w, p.h); }); await Pic.save(id, await toJpeg(c, .8)); Store.put('pics', { ...clone(p), w: p.h, h: p.w, s: thumbOf(c, p.h, p.w), m: p.m.map(([x, y, w, h]) => [1 - y - h, x, h, w]) }, true); reNote(); } catch (x) { toast('回せませんでした。もう一度ためしてね'); }
};
// なぞって四角を作る
function initPics() {
  loadPhs(); const f = $('#view .ph.ed'); if (!f) return; let s = null, el = null; const at = e => { const r = f.getBoundingClientRect(); return [Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)), Math.max(0, Math.min(1, (e.clientY - r.top) / r.height))]; };
  f.onpointerdown = e => { if (e.target.closest('.mk') || s || e.button > 0) return; e.preventDefault(); s = at(e); f.setPointerCapture(e.pointerId); el = document.createElement('i'); el.className = 'mkn'; f.append(el); };
  const box = e => { const p = at(e); return [Math.min(s[0], p[0]), Math.min(s[1], p[1]), Math.abs(p[0] - s[0]), Math.abs(p[1] - s[1])]; };
  f.onpointermove = e => { if (!s) return; const b = box(e); el.style.cssText = `left:${b[0] * 100}%;top:${b[1] * 100}%;width:${b[2] * 100}%;height:${b[3] * 100}%`; };
  f.onpointercancel = () => { el?.remove(); s = el = null; };
  f.onpointerup = e => {
    if (!s) return; const b = box(e), r = f.getBoundingClientRect(); el.remove(); s = el = null; if (b[2] * r.width < 14 || b[3] * r.height < 10) return;
    const p = clone(M.pics.get(f.dataset.pf)); if (p.m.length >= 60) { toast('1枚に60こまでです'); return; } p.m.push(b.map(v => Math.round(v * 1e4) / 1e4)); Store.put('pics', p, true); reNote();
  };
}
// ---- バックアップ：写真の中身もいっしょに入れる ----
const b64 = b => new Promise((ok, ng) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = () => ng(r.error); r.readAsDataURL(b); });
async function backupBlob(set) {
  const o = JSON.stringify(Store.export()), out = [o.slice(0, -1), ',"img":{']; let k = 0;
  let i = 0; for (const id of M.pics.keys()) { set?.(i++ / M.pics.size); const b = await Pic.blob(id); if (b) out.push(`${k++ ? ',' : ''}${JSON.stringify(id)}:${JSON.stringify(await b64(b))}`); }
  out.push('}}'); return new Blob(out, { type: 'application/json' });
}
async function restorePics(img, set) {
  let ng = 0, i = 0; const l = Object.entries(img && typeof img === 'object' ? img : {}); for (const [id, u] of l) { set?.(i++ / l.length); const m = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(u); if (!m || !M.pics.has(id)) continue; try { await Pic.save(id, new Blob([Uint8Array.from(atob(m[2]), c => c.charCodeAt(0))], { type: m[1] })); } catch (e) { ng++; } } return ng;
}
// ---- サンプルの写真（プリントの絵をその場で描く。保存しない） ----
function demoPic(note) {
  const W = 1000, H = 760, f = '"Zen Maru Gothic","Hiragino Maru Gothic ProN",sans-serif', c = canvasOf(W, H, x => {
    x.fillStyle = '#fbfaf5'; x.fillRect(0, 0, W, H); const t = (s, a, b, z = 30, c = '#1b2433', w = 500) => { x.fillStyle = c; x.font = `${w} ${z}px ${f}`; x.fillText(s, a, b); }, l = (p, c = '#1b2433', w = 4) => { x.strokeStyle = c; x.lineWidth = w; x.lineJoin = 'round'; x.beginPath(); p.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.stroke(); };
    const B = [250, 470], C = [630, 470], A = [331, 219], D = [711, 219]; t('4', 60, 88, 44, '#1b2433', 900); t('平行四辺形ABCDで、∠xと∠yの大きさを', 120, 72); t('求めなさい。', 120, 116); l([A, B, C, D, A]); l([A, C]);
    t('A', 298, 210); t('B', 212, 500); t('C', 642, 500); t('D', 722, 214); t('72°', 278, 454, 26); t('40°', 520, 456, 26); t('x', 662, 256, 32, '#2576d8', 900); t('y', 612, 424, 32, '#2576d8', 900);
    t('∠x ＝ 72°（向かい合う角）', 120, 600, 34, '#e02f2a', 700); t('∠y ＝ 180−72−40 ＝ 68°（錯角）', 120, 676, 34, '#e02f2a', 700);
  });
  const id = uid(); Pic.mem.set(id, c.toDataURL('image/jpeg', .85)); Store.put('pics', { id, note, w: W, h: H, s: thumbOf(c, W, H), m: [[.2, .735, .4, .068], [.2, .835, .58, .068]], at: Date.now() }, true);
}
