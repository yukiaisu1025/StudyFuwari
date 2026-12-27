// ===== 集中できる音 =====
// 「カフェ」のほかは、音のファイルを使わず、その場で計算して作る。集中している間だけ流れ、休けいと一時停止で止まる。
// 「カフェ」はBGMと同じ曲で、流すのは stage.js の Snd（Amb.k が 'cafe' のあいだ流れる）。
const SOUNDS = [['off', 'なし'], ['rain', '雨'], ['sea', '波'], ['fire', 'たき火'], ['noise', 'ザー'], ['cafe', 'カフェ']];
const Amb = {
  k: 'off', g: null, src: null, buf: {}, pt: 0,
  ctx() { try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); if (actx.state !== 'running') actx.resume(); return actx; } catch (e) { return null; } },
  // 左右2チャンネル、くり返しても切れ目がわからない音のかたまりを作る
  make(k) {
    if (this.buf[k]) return this.buf[k];
    const x = actx, sr = x.sampleRate, sec = k === 'sea' ? 24 : 12, n = sr * sec, f = Math.round(sr * .5), b = x.createBuffer(2, n, sr);
    for (let c = 0; c < 2; c++) {
      const a = new Float32Array(n + f), rnd = () => Math.random() * 2 - 1; let b0 = 0, b1 = 0, b2 = 0, br = 0, lp = 0;
      for (let i = 0; i < a.length; i++) {
        const w = rnd(); b0 = .99765 * b0 + w * .099046; b1 = .963 * b1 + w * .2965164; b2 = .57 * b2 + w * 1.0526913; const pink = (b0 + b1 + b2 + w * .1848) * .16; br = (br + .02 * w) / 1.02;
        if (k === 'rain') { lp += .35 * (pink - lp); a[i] = (pink - lp * .55) * .85; }
        else if (k === 'noise') { lp += .5 * (pink - lp); a[i] = lp * .8; }
        else if (k === 'fire') a[i] = br * 1.5;
        else { const t = i / sr, v = .5 - .5 * Math.cos(t / 12 * 2 * Math.PI + c * .35), s = v * v * (.75 + .25 * Math.cos(t / 24 * 2 * Math.PI)); lp += (.04 + .3 * s) * (pink - lp); a[i] = lp * (.16 + 1.15 * s) + br * .5 * (.4 + s); }
      }
      const drop = (p, len, hz, v) => { for (let i = 0; i < len && p + i < n; i++) a[p + i] += Math.sin(i / sr * hz * 6.2832) * v * Math.exp(-i / len * 5); };
      if (k === 'rain') for (let i = 0; i < 420; i++) drop(Math.floor(f + Math.random() * (n - 2 * f)), Math.round(sr * (.004 + Math.random() * .012)), 1400 + Math.random() * 3600, .02 + Math.random() ** 3 * .1);
      if (k === 'fire') for (let i = 0; i < 110; i++) { const p = Math.floor(f + Math.random() * (n - 2 * f)), len = Math.round(sr * (.002 + Math.random() * .012)), v = .06 + Math.random() ** 4 * .5; for (let j = 0; j < len; j++) a[p + j] += rnd() * v * Math.exp(-j / len * 5); }
      const o = b.getChannelData(c); for (let i = 0; i < n; i++) { const r = i / f; o[i] = i < f ? a[i] * Math.sqrt(r) + a[n + i] * Math.sqrt(1 - r) : a[i]; }
    }
    return this.buf[k] = b;
  },
  play(k) {
    if (this.k === k && (this.src || k === 'cafe')) return; this.stop(); if (k === 'off' || !this.ctx()) return; if (k === 'cafe') { this.k = k; Snd.sync(); return; }
    try { const s = actx.createBufferSource(), g = actx.createGain(), t = actx.currentTime; s.buffer = this.make(k); s.loop = true; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(this.vol(), t + 1.2); s.connect(g).connect(actx.destination); s.start(); this.src = s; this.g = g; this.k = k; } catch (e) { this.src = null; }
  },
  stop() { clearTimeout(this.pt); const s = this.src, g = this.g; this.src = this.g = null; this.k = 'off'; if (!s) return; try { const t = actx.currentTime; g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(0, t + .5); s.stop(t + .6); } catch (e) { } },
  vol(v = P().vol ?? 50) { return (v / 100) ** 1.6 * .9; },
  live(v) { if (this.k === 'cafe') { Snd.cv = this.vol(v); Snd.sync(); } else if (this.g) try { this.g.gain.cancelScheduledValues(0); this.g.gain.value = this.vol(v); } catch (e) { } },
  want() { return T?.run && (T.mode === 'sw' || T.phase === 'focus') ? P().amb || 'off' : 'off'; },
  // タイマーの状態に合わせる。ためし聞きの間は、そのまま
  sync() { const w = this.want(); if (w === 'off') this.stop(); else this.play(w); },
  preview(k) { this.play(k); clearTimeout(this.pt); this.pt = setTimeout(() => this.sync(), 5000); }
};
const soundBox = () => { const k = P().amb || 'off'; return `<h2>集中できる音</h2><div class="snd" role="group" aria-label="集中できる音">${SOUNDS.map(([v, l]) => `<button type="button" data-a="amb:${v}" aria-pressed="${v === k}">${l}</button>`).join('')}</div>${k === 'off' ? '' : `<label class="vol"><span>音の大きさ</span><input id="amV" type="range" min="5" max="100" step="5" value="${P().vol ?? 50}"></label><p class="mut">集中している間だけ流れます。聞こえないときは、端末のマナーモードを切ってみてね。</p>`}`; };
A.amb = (e, k) => { Amb.ctx(); Store.put('me', { ...P(), amb: k }, true); if (k === 'off') Amb.stop(); else if (Amb.want() !== 'off') Amb.play(k); else Amb.preview(k); draw(); };
const soundInit = () => { const v = $('#amV'); if (!v) return; v.oninput = () => Amb.live(+v.value); v.onchange = () => { Store.put('me', { ...P(), vol: +v.value }, true); Snd.cv = 0; if (Amb.want() === 'off') Amb.preview(P().amb); }; };
// 開きなおしたあとは、最初にさわったときから音を出せる（ブラウザの決まり）
document.addEventListener('pointerdown', () => { if (Amb.want() !== 'off') { if (Amb.src || Amb.k === 'cafe') Amb.ctx(); else Amb.sync(); } });
