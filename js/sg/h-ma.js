/* Study Go — 高校数学：数学Ⅰ・A・Ⅱ・B・Ⅲ・C
   単元は catalog.js の grade 8（高校）。問題数は下の COUNT で決まる */
(function (SG) {
  'use strict';
  const MG = SG.mathGen = SG.mathGen || {};
  const { gcd, F, N, fd, ex, sqrtSimp, sqrtStr } = SG;
  const MI = SG.MINUS;
  const COUNT = {};

  const uniq = a => Array.from(new Set(a));
  const nrm = s => SG.norm(SG.ascii(String(s)), 'math');
  // まちがいの選択肢：答えと同じ意味のものを除き、足りなければ数字を少し変えて3つにする
  function pad(a, ch, acc) {
    const seen = new Set([nrm(a)].concat((acc || []).map(nrm))); const out = [];
    (ch || []).map(String).forEach(c => { if (!c || /NaN|Infinity|undefined/.test(c)) return; const k = nrm(c); if (!seen.has(k)) { seen.add(k); out.push(c); } });
    const s = String(a), nums = [...s.matchAll(/\d+/g)];
    for (const t of [1, -1, 2, 'x2', 3, -2]) {
      for (const mm of nums) {
        if (out.length >= 3) break;
        const v = +mm[0], nv = t === 'x2' ? v * 2 : v + t; if (nv <= 0 && v !== 0) continue;
        const c = s.slice(0, mm.index) + nv + s.slice(mm.index + mm[0].length); const k = nrm(c);
        // 約分できる分数や √1・√4 のような形は、選択肢にしない
        if ([...c.matchAll(/⟦(\d+)\|(\d+)⟧/g)].some(f => gcd(+f[1], +f[2]) > 1) || [...c.matchAll(/√(\d+)/g)].some(f => sqrtSimp(+f[1]).k > 1 || +f[1] < 2)) continue;
        if (!seen.has(k)) { seen.add(k); out.push(c); }
      }
    }
    return out;
  }
  // 記述式でも答えられる問題（数字・式をキーで入力）
  const S = v => (typeof v === 'number' ? N(+v.toFixed(4)) : String(v));
  const M = o => { const a = S(o.a); return Object.assign({ inp: 'math' }, o, { a, ch: pad(a, (o.ch || []).map(S), o.acc) }); };
  // 選ぶだけの問題
  const C = o => { const a = S(o.a); return Object.assign({ inp: 'math' }, o, { mode: 'choice', a, ch: pad(a, (o.ch || []).map(S), o.acc) }); };
  const SUP = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹', '-': '⁻', '−': '⁻', n: 'ⁿ' };
  const sup = n => String(n).split('').map(c => SUP[c] || c).join('');
  const pw = (v, n) => (n === 0 ? '' : n === 1 ? v : v + sup(n));
  const lin = (a, b, v) => ex([[a, v || 'x'], [b, '']]);
  const pr = (s) => (/^[−-]|[ +−]/.test(s.trim()) ? `(${s})` : s);
  // 有理数の係数つきの式
  function rterm(n, d, v, first) {
    const f = F(n, d); if (f.n === 0) return '';
    const neg = f.n < 0, an = Math.abs(f.n);
    const c = f.d === 1 ? ((an === 1 && v) ? '' : String(an)) : `⟦${an}|${f.d}⟧`;
    if (first) return (neg ? MI : '') + c + v;
    return (neg ? ' ' + MI + ' ' : ' + ') + c + v;
  }
  function rpoly(terms) { let s = ''; terms.forEach(([n, d, v]) => { s += rterm(n, d, v, s === ''); }); return s || '0'; }
  // (num/den)√r を表示
  function rad(num, den, r) {
    if (!num || !r) return '0';
    const s = sqrtSimp(r); num *= s.k; r = s.r;
    const f = F(num, den); const neg = f.n < 0, an = Math.abs(f.n);
    if (r === 1) return fd(f.n, f.d);
    const top = (an === 1 ? '' : an) + '√' + r;
    return (neg ? MI : '') + (f.d === 1 ? top : `⟦${top}|${f.d}⟧`);
  }
  const fact = n => (n <= 1 ? 1 : n * fact(n - 1));
  const nPr = (n, r) => { let v = 1; for (let k = 0; k < r; k++) v *= n - k; return v; };
  const nCr = (n, r) => (r < 0 || r > n ? 0 : nPr(n, r) / fact(r));
  const sortN = a => a.slice().sort((x, y) => x - y);
  const setStr = a => (a.length ? `{${sortN(a).join(', ')}}` : '∅');
  const pt = (x, y) => `(${N(x)}, ${N(y)})`;
  const dec = v => N(+(+v).toFixed(4));
  // 上つき・下つきの文字（累乗・積分の上端下端など）
  const SUPM = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹', '-': '⁻', '−': '⁻', '+': '⁺', n: 'ⁿ', x: 'ˣ', k: 'ᵏ', e: 'ᵉ', t: 'ᵗ', '(': '⁽', ')': '⁾', ' ': '' };
  const SUBM = { 0: '₀', 1: '₁', 2: '₂', 3: '₃', 4: '₄', 5: '₅', 6: '₆', 7: '₇', 8: '₈', 9: '₉', '-': '₋', '−': '₋', '+': '₊', '=': '₌', n: 'ₙ', k: 'ₖ', x: 'ₓ', e: 'ₑ', ' ': '' };
  const sp = s => String(s).split('').map(c => (c in SUPM ? SUPM[c] : c)).join('');
  const sb = s => String(s).split('').map(c => (c in SUBM ? SUBM[c] : c)).join('');
  const pe = (base, e) => (e === 1 ? base : base + sp(N(e)));
  // (n/d)π の表示と、入力で認める書き方
  function pf(n, d) { const f = F(n, d); if (f.n === 0) return '0'; const sg = f.n < 0 ? MI : '', an = Math.abs(f.n), top = (an === 1 ? '' : an) + 'π'; return sg + (f.d === 1 ? top : `⟦${top}|${f.d}⟧`); }
  function pacc(n, d) { const f = F(n, d), sg = f.n < 0 ? '-' : '', an = Math.abs(f.n); if (f.d === 1) return [sg + an + 'π']; return [`${sg}${an}/${f.d}π`, `${sg}${an}π/${f.d}`]; }
  // 複素数 p + qi
  function cx(p, q) { if (q === 0) return N(p); const qs = (Math.abs(q) === 1 ? '' : Math.abs(q)) + 'i'; if (p === 0) return (q < 0 ? MI : '') + qs; return N(p) + (q < 0 ? ' − ' : ' + ') + qs; }
  // c√r（r は平方因数なし）
  function rn(c, r) { if (c === 0) return '0'; if (r === 1) return N(c); return (c === 1 ? '' : c === -1 ? MI : N(c)) + '√' + r; }
  // (a√ra) + (b√rb)i
  function cxr(a, ra, b, rb) {
    const re = a === 0 ? '' : rn(a, ra); if (b === 0) return re || '0';
    const ab = Math.abs(b), ims = (ab === 1 ? '' : ab) + (rb === 1 ? '' : '√' + rb + ' ') + 'i';
    if (!re) return (b < 0 ? MI : '') + ims; return re + (b < 0 ? ' − ' : ' + ') + ims;
  }
  const pk = (arr, m) => arr[m % arr.length];
  const reg = (id, K, n, fn) => { MG[id] = function (i, R) { return fn(i % K, Math.floor(i / K), R, i); }; COUNT[id] = n; };

  // ================= 数学Ⅰ =================
  reg('h-m1-num', 10, 60, (k, m, R) => {
    if (k === 0) {
      const a = R.int(1, 4), c = R.int(1, 3), b = R.nz(-7, 7), d = R.nz(-7, 7);
      const A = a * c, B = a * d + b * c, Cc = b * d;
      const q = `(${lin(a, b)})(${lin(c, d)})`;
      return M({ tag: '展開', q: `次の式を展開しなさい。\n${q}`, a: ex([[A, 'x²'], [B, 'x'], [Cc, '']]), ch: [ex([[A, 'x²'], [a * d - b * c, 'x'], [Cc, '']]), ex([[A, 'x²'], [B, 'x'], [-Cc, '']]), ex([[A, 'x²'], [-B, 'x'], [Cc, '']]), ex([[A + 1, 'x²'], [B, 'x'], [Cc, '']])], hint: '分配法則で、4つのかけ算をたそう…', exp: `${q} = ${ex([[A, 'x²'], [B, 'x'], [Cc, '']])}（x の係数は ${a} × ${pr(N(d))} + ${pr(N(b))} × ${c} = ${N(B)}）` });
    }
    if (k === 1) {
      let a, b, c, d;
      do { a = R.int(1, 3); c = R.int(2, 3); b = R.nz(-5, 5); d = R.nz(-5, 5); } while (gcd(a, b) !== 1 || gcd(c, d) !== 1 || a * d + b * c === 0);
      const A = a * c, B = a * d + b * c, Cc = b * d;
      const f1 = `(${lin(a, b)})`, f2 = `(${lin(c, d)})`;
      return M({ tag: '因数分解（たすきがけ）', q: `次の式を因数分解しなさい。\n${ex([[A, 'x²'], [B, 'x'], [Cc, '']])}`, a: f1 + f2, acc: [f2 + f1], ch: [`(${lin(a, -b)})(${lin(c, -d)})`, `(${lin(a, d)})(${lin(c, b)})`, `(${lin(a, -d)})(${lin(c, -b)})`], hint: 'x² の係数と定数項を、たすきがけで組み合わせよう…', exp: `${f1}${f2} を展開すると ${ex([[A, 'x²'], [B, 'x'], [Cc, '']])} になる。` });
    }
    if (k === 2) {
      if (m % 2 === 0) {
        const a = R.nz(-4, 4);
        const ans = ex([[1, 'x³'], [3 * a, 'x²'], [3 * a * a, 'x'], [a * a * a, '']]);
        return M({ tag: '3乗の展開', q: `次の式を展開しなさい。\n(${lin(1, a)})³`, a: ans, ch: [ex([[1, 'x³'], [a, 'x²'], [a * a, 'x'], [a * a * a, '']]), ex([[1, 'x³'], [a * a * a, '']]), ex([[1, 'x³'], [-3 * a, 'x²'], [3 * a * a, 'x'], [-a * a * a, '']])], hint: '(a + b)³ = a³ + 3a²b + 3ab² + b³ を使おう…', exp: `(a + b)³ = a³ + 3a²b + 3ab² + b³ より ${ans}` });
      }
      const p = R.int(2, 5), s = R.sign();
      const q = `x³ ${s > 0 ? '+' : MI} ${p * p * p}`;
      const ans = s > 0 ? `(x + ${p})(x² ${MI} ${p}x + ${p * p})` : `(x ${MI} ${p})(x² + ${p}x + ${p * p})`;
      return C({ tag: '3乗の因数分解', q: `次の式を因数分解しなさい。\n${q}`, a: ans, ch: s > 0 ? [`(x + ${p})(x² + ${p}x + ${p * p})`, `(x ${MI} ${p})(x² + ${p}x + ${p * p})`, `(x + ${p})³`] : [`(x ${MI} ${p})(x² ${MI} ${p}x + ${p * p})`, `(x + ${p})(x² ${MI} ${p}x + ${p * p})`, `(x ${MI} ${p})³`], hint: 'a³ + b³ = (a + b)(a² − ab + b²)、a³ − b³ = (a − b)(a² + ab + b²) だよ…', exp: `${p * p * p} = ${p}³ だから、公式より ${ans}` });
    }
    if (k === 3) {
      if (m % 2 === 0) {
        const p = R.pick([2, 3, 5, 6, 7]), kk = R.int(1, 4) * R.pick([1, p]);
        const ans = rad(kk, p, p);
        return M({ tag: '分母の有理化', q: `次の式の分母を有理化しなさい。\n⟦${kk}|√${p}⟧`, a: ans, ch: [`√${p}`, rad(kk, 1, p), rad(1, p, p), rad(kk + 1, p, p)], hint: '分母と分子に √ をかけよう…', exp: `⟦${kk}|√${p}⟧ = ⟦${kk === 1 ? '' : kk}√${p}|${p}⟧${ans === `⟦${kk === 1 ? '' : kk}√${p}|${p}⟧` ? '' : ` = ${ans}`}` });
      }
      const b = R.pick([2, 3, 5, 6]), a = b + 1;
      const A = sqrtStr(a), B = sqrtStr(b);
      return C({ tag: '分母の有理化', q: `次の式の分母を有理化しなさい。\n⟦1|${A} ${MI} ${B}⟧`, a: `${A} + ${B}`, ch: [`${A} ${MI} ${B}`, `⟦${A} + ${B}|2⟧`, `${B} ${MI} ${A}`], hint: '分母と分子に、分母の符号を変えた式をかけよう…', exp: `分母と分子に ${A} + ${B} をかけると、分母は ${a} − ${b} = 1 になる。答えは ${A} + ${B}` });
    }
    if (k === 4) {
      const a = R.nz(-5, 5), b = R.int(1, 6);
      if (m % 2 === 0) {
        return M({ tag: '絶対値を含む方程式', q: `方程式 |${lin(1, -a)}| = ${b} を解きなさい。`, a: `x = ${N(a - b)}, ${N(a + b)}`, cmp: 'set', ch: [`x = ${N(a + b)}`, `x = ${N(-a - b)}, ${N(b - a)}`, `x = ${N(a - b)}`], hint: '|A| = b のとき A = ±b だよ…', exp: `${lin(1, -a)} = ±${b} より x = ${N(a - b)}, ${N(a + b)}` });
      }
      return M({ tag: '絶対値を含む不等式', q: `不等式 |${lin(1, -a)}| < ${b} を解きなさい。`, a: `${N(a - b)} < x < ${N(a + b)}`, ch: [`x < ${N(a - b)}, ${N(a + b)} < x`, `${N(-a - b)} < x < ${N(b - a)}`, `x < ${N(a + b)}`], hint: '|A| < b は −b < A < b と同じ…', exp: `${MI}${b} < ${lin(1, -a)} < ${b} より ${N(a - b)} < x < ${N(a + b)}` });
    }
    if (k === 5) {
      let a, c; do { a = R.nz(-5, 6); c = R.nz(-5, 6); } while (a === c);
      const e = a - c, ans = R.nz(-6, 6), b = R.int(-9, 9), d = b + e * ans;
      const strict = R.chance(0.5);
      const op = strict ? '>' : '≧', flip = strict ? '<' : '≦';
      const ansStr = e > 0 ? `x ${op} ${N(ans)}` : `x ${flip} ${N(ans)}`;
      const other = e > 0 ? `x ${flip} ${N(ans)}` : `x ${op} ${N(ans)}`;
      return M({ tag: '一次不等式', q: `不等式 ${lin(a, b)} ${op} ${lin(c, d)} を解きなさい。`, a: ansStr, ch: [other, e > 0 ? `x ${op} ${N(-ans)}` : `x ${flip} ${N(-ans)}`, e > 0 ? `x ${flip} ${N(-ans)}` : `x ${op} ${N(-ans)}`], hint: '負の数で両辺をわると、不等号の向きが変わるよ…', exp: `${ex([[e, 'x']])} ${op} ${N(d - b)} より ${ansStr}${e < 0 ? '（負の数でわったので不等号の向きが変わる）' : ''}` });
    }
    if (k === 6) {
      if (m % 2 === 0) {
        const pairs = [[2, 3], [2, 5], [3, 5], [2, 7], [3, 7], [5, 7], [2, 6], [3, 6], [5, 6], [6, 7]];
        const [a, b] = R.pick(pairs);
        const s = sqrtSimp(a * b);
        const ans = `${a + b} + ${2 * s.k === 1 ? '' : 2 * s.k}√${s.r}`;
        return M({ tag: '根号の計算', q: `次の式を計算しなさい。\n(√${a} + √${b})²`, a: ans, ch: [`${a + b}`, `${a + b} + √${a * b}`, `${a * b} + ${2 * s.k}√${s.r}`], hint: '(a + b)² = a² + 2ab + b² を使おう…', exp: `${a} + 2√${a * b} + ${b} = ${ans}` });
      }
      const r = R.pick([2, 3, 5]); let k1, k2, k3, c;
      do { k1 = R.int(1, 5); k2 = R.int(1, 5); k3 = R.int(1, 5); c = k1 + k2 - k3; } while (c === 0 || k1 === k2 || k3 === k1 || k3 === k2);
      const show = kk => (kk === 1 ? '' : kk) + '√' + r;
      const ans = c === 1 ? `√${r}` : c === -1 ? `${MI}√${r}` : `${N(c)}√${r}`;
      return M({ tag: '根号の計算', q: `次の式を計算しなさい。\n√${k1 * k1 * r} + √${k2 * k2 * r} ${MI} √${k3 * k3 * r}`, a: ans, ch: [`${N(k1 + k2 + k3)}√${r}`, `${N(c + 1)}√${r}`, `√${(k1 * k1 + k2 * k2 - k3 * k3) * r}`], hint: '√ の中を「□² × r」の形にして外に出そう…', exp: `${show(k1)} + ${show(k2)} − ${show(k3)} = ${ans}` });
    }
    if (k === 7) {
      if (m % 2 === 0) {
        const pairs = [[3, 2], [5, 3], [7, 5], [5, 2], [7, 3], [6, 5], [7, 2], [6, 2]];
        const [a, b] = R.pick(pairs);
        return M({ tag: '対称式', q: `x = √${a} + √${b}、y = √${a} ${MI} √${b} のとき、x² + y² の値を求めなさい。`, a: 2 * (a + b), ch: [a + b, 4 * a, 2 * (a - b), 4 * (a + b)], hint: 'x² + y² = (x + y)² − 2xy を使おう…', exp: `x + y = 2√${a}、xy = ${a} − ${b} = ${a - b}。x² + y² = 4·${a} − 2·${a - b} = ${2 * (a + b)}` });
      }
      const t = R.int(3, 7);
      return M({ tag: '対称式', q: `x + ⟦1|x⟧ = ${t} のとき、x² + ⟦1|x²⟧ の値を求めなさい。`, a: t * t - 2, ch: [t * t, t * t + 2, 2 * t], hint: '(x + 1/x)² = x² + 2 + 1/x² だよ…', exp: `x² + 1/x² = (x + 1/x)² − 2 = ${t * t} − 2 = ${t * t - 2}` });
    }
    if (k === 8) {
      let ab; do { ab = R.int(10, 98); } while (ab % 11 === 0);
      const s = String(ab);
      return M({ tag: '循環小数', q: `循環小数 0.${s}${s}${s}…（${s} のくり返し）を分数で表しなさい。`, a: fd(ab, 99), ch: [fd(ab, 100), fd(ab, 90), fd(ab + 1, 99), fd(ab, 999)], hint: 'x = 0.' + s + s + '… とおいて、100x − x を考えよう…', exp: `100x − x = ${ab} より 99x = ${ab}。x = ${fd(ab, 99)}` });
    }
    const p = R.int(-4, 3), q = p + R.int(2, 6);
    const a1 = R.int(2, 4), b1 = R.int(-6, 6), c1 = a1 * p + b1;
    const a2 = R.pick([2, 3, 5]), b2 = R.int(-6, 6), c2 = a2 * q + b2;
    if (m % 2 === 0) {
      return M({ tag: '連立不等式', q: `連立不等式 ${lin(a1, b1)} > ${N(c1)}、${lin(a2, b2)} ≦ ${N(c2)} を同時に満たす整数 x の個数を求めなさい。`, a: q - p, ch: [q - p + 1, q - p - 1, q - p + 2], hint: 'それぞれ解いて、共通部分を数直線で考えよう…', exp: `x > ${N(p)} かつ x ≦ ${N(q)}。整数は ${N(p + 1)} から ${N(q)} までの ${q - p} 個` });
    }
    return M({ tag: '連立不等式', q: `連立不等式 ${lin(a1, b1)} > ${N(c1)}、${lin(a2, b2)} ≦ ${N(c2)} を解きなさい。`, a: `${N(p)} < x ≦ ${N(q)}`, ch: [`${N(p)} ≦ x < ${N(q)}`, `x < ${N(p)}`, `x ≦ ${N(q)}`], hint: 'それぞれの不等式を解いて、共通部分をとろう…', exp: `1つ目から x > ${N(p)}、2つ目から x ≦ ${N(q)}。共通部分は ${N(p)} < x ≦ ${N(q)}` });
  });

  const NS = ['必要条件であるが十分条件でない', '十分条件であるが必要条件でない', '必要十分条件である', '必要条件でも十分条件でもない'];
  const NSP = [
    ['x = 2', 'x² = 4', 1, 'x = 2 ⇒ x² = 4 は真。x² = 4 ⇒ x = 2 は偽（x = −2）'],
    ['x² = 9', 'x = 3', 0, 'x = 3 ⇒ x² = 9 は真。逆は偽（x = −3）'],
    ['x > 3', 'x > 1', 1, 'x > 3 ⇒ x > 1 は真。x > 1 ⇒ x > 3 は偽（x = 2）'],
    ['x > 1', 'x > 3', 0, 'x > 3 ⇒ x > 1 は真なので、p は q の必要条件'],
    ['xy = 0', 'x = 0', 0, 'x = 0 ⇒ xy = 0 は真。xy = 0 ⇒ x = 0 は偽（x = 1, y = 0）'],
    ['x = 0 かつ y = 0', 'x² + y² = 0', 2, '実数なら x² + y² = 0 ⇔ x = y = 0'],
    ['四角形が正方形', '四角形がひし形', 1, '正方形はすべてひし形。ひし形は正方形とは限らない'],
    ['四角形が長方形', '四角形が正方形', 0, '正方形はすべて長方形なので、q ⇒ p が真'],
    ['x + y > 0', 'x > 0 かつ y > 0', 0, 'q ⇒ p は真。p ⇒ q は偽（x = 3, y = −1）'],
    ['|x| < 1', 'x < 1', 1, '|x| < 1 ⇒ x < 1 は真。逆は偽（x = −5）'],
    ['n は 6 の倍数', 'n は 3 の倍数', 1, '6 の倍数は 3 の倍数。3 の倍数は 6 の倍数とは限らない（n = 3）'],
    ['x² > 0', 'x > 0', 0, 'x > 0 ⇒ x² > 0 は真。x² > 0 ⇒ x > 0 は偽（x = −1）'],
    ['△ABC が正三角形', '△ABC の3つの角が等しい', 2, '正三角形 ⇔ 3つの角が等しい'],
    ['x と y がともに有理数', 'x + y が有理数', 1, '逆は偽（x = √2, y = −√2）'],
    ['a = b', 'a² = b²', 1, '逆は偽（a = 1, b = −1）'],
    ['x = 1 または x = 2', 'x² − 3x + 2 = 0', 2, 'x² − 3x + 2 = (x − 1)(x − 2) = 0 ⇔ x = 1 または x = 2'],
    ['x ≦ 2', 'x < 2', 0, 'x < 2 ⇒ x ≦ 2 は真。x ≦ 2 ⇒ x < 2 は偽（x = 2）'],
    ['整数 n が奇数', 'n² が奇数', 2, 'n が奇数 ⇔ n² が奇数'],
    ['x > 2', 'x² > 4', 1, '逆は偽（x = −3）'],
    ['ac = bc', 'a = b', 0, 'a = b ⇒ ac = bc は真。逆は偽（c = 0 のとき）'],
    ['x > 0 かつ y > 0', 'xy > 0', 1, '逆は偽（x = −1, y = −1）'],
    ['x² + y² < 1', '|x| < 1', 1, 'x² + y² < 1 なら x² < 1。逆は偽（x = 0, y = 2）']
  ];
  const IFP = [
    ['x = 3', 'x ≠ 3', 'x² = 9', 'x² ≠ 9'],
    ['x > 2', 'x ≦ 2', 'x > 1', 'x ≦ 1'],
    ['n が 4 の倍数', 'n が 4 の倍数でない', 'n が偶数', 'n が奇数'],
    ['a = 0 かつ b = 0', 'a ≠ 0 または b ≠ 0', 'ab = 0', 'ab ≠ 0'],
    ['△ABC が正三角形', '△ABC が正三角形でない', '△ABC が二等辺三角形', '△ABC が二等辺三角形でない'],
    ['x < 1', 'x ≧ 1', 'x < 2', 'x ≧ 2'],
    ['n² が偶数', 'n² が奇数', 'n が偶数', 'n が奇数'],
    ['x = 1 かつ y = 2', 'x ≠ 1 または y ≠ 2', 'x + y = 3', 'x + y ≠ 3']
  ];
  const CEX = [
    ['x² = 4 ならば x = 2', 'x = −2', ['x = 2', 'x = 4', 'x = 0']],
    ['x² > 1 ならば x > 1', 'x = −2', ['x = 2', 'x = 1', 'x = 0']],
    ['xy > 0 ならば x > 0', 'x = −1, y = −1', ['x = 1, y = 1', 'x = 1, y = −1', 'x = 0, y = 2']],
    ['x + y が偶数ならば、x も y も偶数', 'x = 1, y = 3', ['x = 2, y = 4', 'x = 2, y = 3', 'x = 0, y = 0']],
    ['n が素数ならば、n は奇数', 'n = 2', ['n = 3', 'n = 9', 'n = 1']],
    ['x > 1 ならば x² > 4', 'x = 2', ['x = 3', 'x = 0', 'x = −3']],
    ['a² = b² ならば a = b', 'a = 1, b = −1', ['a = 1, b = 1', 'a = 2, b = 4', 'a = 0, b = 0']],
    ['x が有理数、y が無理数ならば、xy は無理数', 'x = 0, y = √2', ['x = 1, y = √2', 'x = 2, y = π', 'x = 1, y = 1']],
    ['四角形の4つの辺が等しいならば、その四角形は正方形', '1つの角が60°のひし形', ['正方形', '長方形', '台形']]
  ];
  const NEG = [
    ['すべての実数 x について x² ≧ 0', 'ある実数 x について x² < 0', ['すべての実数 x について x² < 0', 'ある実数 x について x² ≧ 0', 'すべての実数 x について x² ≦ 0']],
    ['ある自然数 n について n² = 2n', 'すべての自然数 n について n² ≠ 2n', ['ある自然数 n について n² ≠ 2n', 'すべての自然数 n について n² = 2n', 'ある自然数 n について n² < 2n']],
    ['x > 2 かつ y > 2', 'x ≦ 2 または y ≦ 2', ['x ≦ 2 かつ y ≦ 2', 'x < 2 または y < 2', 'x > 2 または y > 2']],
    ['x = 1 または y = 1', 'x ≠ 1 かつ y ≠ 1', ['x ≠ 1 または y ≠ 1', 'x = 1 かつ y = 1', 'x ≠ 1 かつ y = 1']],
    ['0 < x < 1', 'x ≦ 0 または x ≧ 1', ['x < 0 または x > 1', 'x ≦ 0 かつ x ≧ 1', '0 ≦ x ≦ 1']],
    ['すべての x について x + 1 > x', 'ある x について x + 1 ≦ x', ['すべての x について x + 1 ≦ x', 'ある x について x + 1 > x', 'すべての x について x + 1 < x']],
    ['ある x について x² − 2x + 2 ≦ 0', 'すべての x について x² − 2x + 2 > 0', ['ある x について x² − 2x + 2 > 0', 'すべての x について x² − 2x + 2 ≦ 0', 'ある x について x² − 2x + 2 < 0']]
  ];
  const SETC = [
    ['√2 が無理数であることを証明するとき、よく使う証明法はどれか。', '背理法', ['数学的帰納法', '具体例を1つ示す', '場合の数で数える']],
    ['命題「p ならば q」が真のとき、必ず真になるものはどれか。', '対偶「q でないならば p でない」', ['逆「q ならば p」', '裏「p でないならば q でない」', '逆と裏の両方']],
    ['命題が偽であることを示すには、どうすればよいか。', '反例を1つ示せばよい', ['すべての場合を調べる', '対偶が真であることを示す', '逆が偽であることを示す']],
    ['集合 A の要素がすべて集合 B の要素であるとき、記号でどう表すか。', 'A ⊂ B', ['A ∈ B', 'B ⊂ A', 'A ∩ B = ∅']],
    ['要素を1つももたない集合を何というか。', '空集合', ['全体集合', '部分集合', '補集合']],
    ['「n² が偶数ならば n は偶数」を、「n が奇数ならば n² は奇数」を示して証明する方法を何というか。', '対偶を利用した証明', ['背理法', '数学的帰納法', '反例']],
    ['有理数の説明として正しいものはどれか。', '整数 m と 0 でない整数 n で ⟦m|n⟧ と表せる数', ['小数で表せる数', '√ を使わずに書ける数', '正の数と 0']]
  ];
  reg('h-m1-set', 10, 60, (k, m, R) => {
    if (k === 0) {
      const U = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
      const A = R.sample(U, R.int(4, 5)), B = R.sample(U, R.int(4, 5));
      const inter = A.filter(x => B.includes(x)), uni = uniq(A.concat(B)), Ac = U.filter(x => !A.includes(x));
      const AcB = Ac.filter(x => B.includes(x));
      const t = m % 3;
      const ask = ['A ∩ B', 'A ∪ B', 'A の補集合 ∩ B'][t], ans = [inter, uni, AcB][t];
      return C({ tag: '集合', q: `全体集合 U = {1, 2, 3, …, 10} の部分集合 A = ${setStr(A)}、B = ${setStr(B)} について、${ask} を求めなさい。`, a: setStr(ans), ch: [setStr(inter), setStr(uni), setStr(AcB), setStr(Ac), setStr(B.filter(x => !A.includes(x)))], hint: '∩ は「どちらにも入っている」、∪ は「少なくとも一方に入っている」…', exp: `${ask} = ${setStr(ans)}` });
    }
    if (k === 1) {
      const [a, b] = R.pick([[2, 3], [3, 5], [2, 5], [3, 4], [4, 5], [3, 7], [2, 7]]);
      const n = R.pick([50, 60, 100, 120, 200]);
      const na = Math.floor(n / a), nb = Math.floor(n / b), nab = Math.floor(n / (a * b));
      if (m % 2 === 0) return M({ tag: '要素の個数', q: `1 から ${n} までの整数のうち、${a} の倍数または ${b} の倍数であるものは何個あるか。`, a: na + nb - nab, ch: [na + nb, nab, na + nb + nab], hint: 'n(A ∪ B) = n(A) + n(B) − n(A ∩ B) だよ…', exp: `${na} + ${nb} − ${nab} = ${na + nb - nab}（${a * b} の倍数を2回数えないようにひく）` });
      return M({ tag: '要素の個数', q: `1 から ${n} までの整数のうち、${a} の倍数でも ${b} の倍数でもないものは何個あるか。`, a: n - (na + nb - nab), ch: [na + nb - nab, n - na - nb, n - nab], hint: 'まず「a の倍数または b の倍数」の個数を求めて、全体からひこう…', exp: `${a} または ${b} の倍数は ${na} + ${nb} − ${nab} = ${na + nb - nab} 個。${n} − ${na + nb - nab} = ${n - (na + nb - nab)}` });
    }
    if (k === 2) {
      const [p, q, ans, why] = NSP[(m * 3 + 1) % NSP.length];
      return C({ tag: '必要条件・十分条件', q: `x, y, n は実数または整数とする。\np：${p}、q：${q}\np は q であるための何か。`, a: NS[ans], ch: NS, hint: '「p ⇒ q」が真なら、p は q の十分条件、q は p の必要条件…', exp: why + `。よって p は q であるための${NS[ans]}。` });
    }
    if (k === 3) {
      const [p, np, q, nq] = IFP[m % IFP.length];
      const forms = { 逆: `${q} ならば ${p}`, 裏: `${np} ならば ${nq}`, 対偶: `${nq} ならば ${np}` };
      const which = ['逆', '裏', '対偶'][(m + Math.floor(m / IFP.length)) % 3];
      return C({ tag: '逆・裏・対偶', q: `命題「${p} ならば ${q}」の${which}はどれか。`, a: forms[which], ch: Object.values(forms).concat([`${p} ならば ${q}`]), hint: '逆は入れかえ、裏は否定、対偶は入れかえて否定…', exp: `逆：${forms.逆}\n裏：${forms.裏}\n対偶：${forms.対偶}` });
    }
    if (k === 4) {
      const [s, a, ch] = CEX[m % CEX.length];
      return C({ tag: '反例', q: `命題「${s}」は偽である。反例として正しいものはどれか。`, a, ch, hint: '仮定は満たすのに、結論が成り立たない例をさがそう…', exp: `${a} のとき、仮定は成り立つが結論が成り立たない。` });
    }
    if (k === 5) {
      const [s, a, ch] = NEG[m % NEG.length];
      return C({ tag: '命題の否定', q: `「${s}」の否定はどれか。`, a, ch, hint: '「すべて」と「ある」、「かつ」と「または」が入れかわるよ…', exp: `否定は「${a}」。` });
    }
    if (k === 6) {
      const a = R.int(15, 30), b = R.int(12, 28), ab = R.int(4, Math.min(a, b) - 3), n = R.pick([50, 60, 80, 100].filter(x => x >= a + b - ab + 3));
      return M({ tag: 'ド・モルガンの法則', q: `全体集合 U の要素が ${n} 個、n(A) = ${a}、n(B) = ${b}、n(A ∩ B) = ${ab} のとき、「A の補集合 ∩ B の補集合」の要素の個数を求めなさい。`, a: n - (a + b - ab), ch: [n - a - b, a + b - ab, n - ab], hint: 'A の補集合 ∩ B の補集合 は、A ∪ B の補集合と同じ（ド・モルガンの法則）…', exp: `n(A ∪ B) = ${a} + ${b} − ${ab} = ${a + b - ab}。${n} − ${a + b - ab} = ${n - (a + b - ab)}` });
    }
    if (k === 7) {
      const n = R.int(3, 7);
      return M({ tag: '部分集合の個数', q: `要素が ${n} 個の集合の部分集合は、空集合と自分自身もふくめて何個あるか。`, a: 2 ** n, ch: [2 ** n - 1, n * n, 2 * n, 2 ** (n + 1)], hint: '1つ1つの要素について「入れる・入れない」の2通り…', exp: `2 を ${n} 回かけて 2${sup(n)} = ${2 ** n} 個` });
    }
    if (k === 8) {
      const a1 = R.int(-6, -1), b1 = a1 + R.int(2, 4), a2 = b1 + R.int(2, 4), b2 = a2 + R.int(2, 4);
      const inter = `${N(b1)} ≦ x ≦ ${N(a2)}`, uni = `${N(a1)} < x < ${N(b2)}`;
      const t = m % 2;
      return C({ tag: '集合と不等式', q: `A = {x | ${N(a1)} < x ≦ ${N(a2)}}、B = {x | ${N(b1)} ≦ x < ${N(b2)}} のとき、${t ? 'A ∪ B' : 'A ∩ B'} を求めなさい。`, a: t ? `{x | ${uni}}` : `{x | ${inter}}`, ch: [`{x | ${inter}}`, `{x | ${uni}}`, `{x | ${N(b1)} < x < ${N(a2)}}`, `{x | ${N(a1)} ≦ x ≦ ${N(b2)}}`], hint: '数直線に A と B をかいて考えよう…端の点が入るかどうかに注意…', exp: `A ∩ B = {x | ${inter}}、A ∪ B = {x | ${uni}}` });
    }
    const [q, a, ch] = SETC[m % SETC.length];
    return C({ tag: '命題と証明', q, a, ch, hint: '命題と証明のことばを思い出そう…', exp: `答え：${a}` });
  });

  reg('h-m1-quad', 10, 60, (k, m, R) => {
    const a = R.pick([1, 1, -1, 2, -2, 3]), p = R.nz(-5, 5), q = R.int(-6, 6);
    const f = ex([[a, 'x²'], [-2 * a * p, 'x'], [a * p * p + q, '']]);
    if (k === 0) return M({ tag: '頂点', q: `放物線 y = ${f} の頂点の座標を求めなさい。`, a: pt(p, q), ch: [pt(-p, q), pt(p, -q), pt(q, p), pt(-p, -q)], hint: '平方完成して y = a(x − p)² + q の形にしよう…', exp: `y = ${a === 1 ? '' : a === -1 ? MI : N(a)}(x ${p > 0 ? MI : '+'} ${Math.abs(p)})² ${q < 0 ? MI : '+'} ${Math.abs(q)} より、頂点は ${pt(p, q)}` });
    if (k === 1) return M({ tag: '軸', q: `放物線 y = ${f} の軸の方程式を求めなさい。`, a: `x = ${N(p)}`, ch: [`x = ${N(-p)}`, `x = ${N(q)}`, `x = ${N(2 * p)}`, `x = ${N(-q)}`], hint: '平方完成すると軸がわかるよ…', exp: `頂点は ${pt(p, q)} なので、軸は x = ${N(p)}` });
    if (k === 2) {
      const s = R.int(-4, 2), t = s + R.int(2, 5), c = R.int(-5, 5);
      const g = x => x * x - 2 * p * x + c;
      const inR = p >= s && p <= t;
      const mn = inR ? g(p) : Math.min(g(s), g(t)), mx = Math.max(g(s), g(t));
      const ask = m % 2 === 0;
      return M({ tag: '最大・最小', q: `関数 y = ${ex([[1, 'x²'], [-2 * p, 'x'], [c, '']])}（${N(s)} ≦ x ≦ ${N(t)}）の${ask ? '最小値' : '最大値'}を求めなさい。`, a: ask ? mn : mx, ch: [g(s), g(t), g(p), g(p) - 1].filter(v => v !== (ask ? mn : mx)), hint: '軸 x = ' + N(p) + ' が範囲の中にあるかどうかを見よう…', exp: `軸は x = ${N(p)}。${inR ? '軸は範囲の中にある。' : '軸は範囲の外にある。'}x = ${N(s)} のとき ${N(g(s))}、x = ${N(t)} のとき ${N(g(t))}${inR ? `、x = ${N(p)} のとき ${N(g(p))}` : ''}。${ask ? '最小値' : '最大値'}は ${N(ask ? mn : mx)}` });
    }
    if (k === 3) {
      let b = R.nz(-6, 6), c;
      if (m % 3 === 0) { b = 2 * R.nz(-3, 3); c = b * b / 4; } else c = R.int(-8, 10);
      const D = b * b - 4 * c, ans = D > 0 ? '2個' : D === 0 ? '1個' : '0個';
      return C({ tag: '判別式', q: `放物線 y = ${ex([[1, 'x²'], [b, 'x'], [c, '']])} と x 軸の共有点の個数を求めなさい。`, a: ans, ch: ['0個', '1個', '2個', '3個'], hint: '判別式 D = b² − 4ac の符号で決まるよ…', exp: `D = ${b * b} ${4 * c < 0 ? '+' : '−'} ${Math.abs(4 * c)} = ${N(D)}${D > 0 ? ' > 0 なので2個' : D === 0 ? ' なので1個（接する）' : ' < 0 なので0個'}` });
    }
    if (k === 4) {
      let b, c, d; do { b = R.nz(-4, 4); c = R.int(-6, 6); d = b * b - c; } while (d <= 1 || Number.isInteger(Math.sqrt(d)));
      const rt = sqrtStr(d);
      return M({ tag: '解の公式', q: `二次方程式 ${ex([[1, 'x²'], [2 * b, 'x'], [c, '']])} = 0 を解きなさい。`, a: `x = ${N(-b)} ± ${rt}`, ch: [`x = ${N(b)} ± ${rt}`, `x = ${N(-b)} ± ${d}`, `x = ${N(-2 * b)} ± ${rt}`], hint: 'x の係数が偶数のときは、x = −b′ ± √(b′² − ac) が使えるよ…', exp: `x = ${N(-b)} ± √(${b * b} − (${N(c)})) = ${N(-b)} ± ${rt}` });
    }
    if (k === 5) {
      let al = R.int(-5, 3), be = al + R.int(1, 6);
      const e = ex([[1, 'x²'], [-(al + be), 'x'], [al * be, '']]);
      const t = m % 4, ops = ['<', '>', '≦', '≧'], op = ops[t];
      const inside = t === 0 ? `${N(al)} < x < ${N(be)}` : t === 2 ? `${N(al)} ≦ x ≦ ${N(be)}` : null;
      const outside = t === 1 ? `x < ${N(al)}, ${N(be)} < x` : t === 3 ? `x ≦ ${N(al)}, ${N(be)} ≦ x` : null;
      const ans = inside || outside;
      return C({ tag: '二次不等式', q: `二次不等式 ${e} ${op} 0 を解きなさい。`, a: ans, ch: [`${N(al)} < x < ${N(be)}`, `x < ${N(al)}, ${N(be)} < x`, `${N(al)} ≦ x ≦ ${N(be)}`, `x ≦ ${N(al)}, ${N(be)} ≦ x`, `${N(-be)} < x < ${N(-al)}`], hint: '左辺を因数分解して、グラフが x 軸より上か下かを考えよう…', exp: `${al === 0 ? `x(${lin(1, -be)})` : be === 0 ? `x(${lin(1, -al)})` : `(${lin(1, -al)})(${lin(1, -be)})`} ${op} 0 より ${ans}` });
    }
    if (k === 6) {
      const A = R.pick([1, 2, 3, -1, -2]), P = R.nz(-4, 4), Q = R.nz(-5, 5);
      const vf = (pp, qq) => `y = ${A === 1 ? '' : A === -1 ? MI : N(A)}(x ${pp > 0 ? MI : '+'} ${Math.abs(pp)})² ${qq < 0 ? MI : '+'} ${Math.abs(qq)}`;
      return C({ tag: '平行移動', q: `放物線 y = ${A === 1 ? '' : A === -1 ? MI : N(A)}x² を、x 軸方向に ${N(P)}、y 軸方向に ${N(Q)} だけ平行移動した放物線の式はどれか。`, a: vf(P, Q), ch: [vf(-P, Q), vf(P, -Q), vf(-P, -Q)], hint: 'x 軸方向に p 動かすと x が x − p に変わるよ…', exp: `頂点が (0, 0) から ${pt(P, Q)} に移るので ${vf(P, Q)}` });
    }
    if (k === 7) {
      const A = R.nz(-3, 3), P = R.int(-3, 3), Q = R.int(-5, 5), r = P + R.nz(-2, 2), s = A * (r - P) ** 2 + Q;
      return M({ tag: '二次関数の決定', q: `頂点が ${pt(P, Q)} で、点 ${pt(r, s)} を通る放物線を y = a(x − p)² + q と表すとき、a の値を求めなさい。`, a: A, ch: [-A, A + 1, A * 2, s - Q], hint: 'y = a(x − p)² + q に頂点と通る点を代入しよう…', exp: `${N(s)} = a(${N(r)} − (${N(P)}))² + (${N(Q)}) より ${N(s - Q)} = ${(r - P) ** 2}a。a = ${N(A)}` });
    }
    if (k === 8) {
      let al = R.int(-6, 4), be = al + R.int(1, 7);
      return M({ tag: 'x 軸との共有点', q: `放物線 y = ${ex([[1, 'x²'], [-(al + be), 'x'], [al * be, '']])} と x 軸の共有点の x 座標を求めなさい。`, a: `x = ${N(al)}, ${N(be)}`, cmp: 'set', ch: [`x = ${N(-al)}, ${N(-be)}`, `x = ${N(al)}`, `x = ${N(al + be)}, ${N(al * be)}`], hint: 'y = 0 として二次方程式を解こう…', exp: `(${lin(1, -al)})(${lin(1, -be)}) = 0 より x = ${N(al)}, ${N(be)}` });
    }
    const b = R.nz(-5, 5);
    if (m % 2 === 0) return M({ tag: '重解の条件', q: `二次方程式 ${ex([[1, 'x²'], [2 * b, 'x']])} + k = 0 が重解をもつような定数 k の値を求めなさい。`, a: b * b, ch: [-b * b, 2 * b, 4 * b * b], hint: '判別式 D = 0 のとき重解…', exp: `D/4 = ${b * b} − k = 0 より k = ${b * b}` });
    return M({ tag: '常に成り立つ不等式', q: `すべての実数 x について ${ex([[1, 'x²'], [2 * b, 'x']])} + k > 0 が成り立つような定数 k の値の範囲を求めなさい。`, a: `k > ${b * b}`, ch: [`k < ${b * b}`, `k ≧ ${b * b}`, `k > ${N(-b * b)}`], hint: 'グラフが x 軸より常に上にある条件 → 判別式 D < 0…', exp: `D/4 = ${b * b} − k < 0 より k > ${b * b}` });
  });

  const TV = {
    sin: { 0: '0', 30: '⟦1|2⟧', 45: '⟦1|√2⟧', 60: '⟦√3|2⟧', 90: '1', 120: '⟦√3|2⟧', 135: '⟦1|√2⟧', 150: '⟦1|2⟧', 180: '0' },
    cos: { 0: '1', 30: '⟦√3|2⟧', 45: '⟦1|√2⟧', 60: '⟦1|2⟧', 90: '0', 120: MI + '⟦1|2⟧', 135: MI + '⟦1|√2⟧', 150: MI + '⟦√3|2⟧', 180: MI + '1' },
    tan: { 0: '0', 30: '⟦1|√3⟧', 45: '1', 60: '√3', 120: MI + '√3', 135: MI + '1', 150: MI + '⟦1|√3⟧', 180: '0' }
  };
  const TVALL = uniq(Object.values(TV.sin).concat(Object.values(TV.cos), Object.values(TV.tan)));
  const ALT = { '⟦1|√2⟧': ['√2/2'], [MI + '⟦1|√2⟧']: ['-√2/2'], '⟦1|√3⟧': ['√3/3'], [MI + '⟦1|√3⟧']: ['-√3/3'] };
  reg('h-m1-trig', 10, 60, (k, m, R) => {
    if (k === 0) {
      const fn = R.pick(['sin', 'cos', 'tan']); const angs = Object.keys(TV[fn]); const t = R.pick(angs);
      const a = TV[fn][t];
      return C({ tag: '三角比の値', q: `${fn} ${t}° の値を求めなさい。`, a, ch: R.shuffle(TVALL.filter(v => v !== a)).slice(0, 5), hint: '単位円や、30°・45°・60° の直角三角形を思い出そう…', exp: `${fn} ${t}° = ${a}` });
    }
    if (k === 1) {
      const [x, y, r] = R.pick([[4, 3, 5], [3, 4, 5], [12, 5, 13], [5, 12, 13], [15, 8, 17], [8, 15, 17], [24, 7, 25]]);
      const obt = m % 3 === 2;
      const ask = m % 2 === 0 ? 'cos' : 'tan';
      const ans = ask === 'cos' ? fd(obt ? -x : x, r) : fd(obt ? -y : y, x);
      return M({ tag: '三角比の相互関係', q: `${obt ? '90° < θ < 180°' : '0° < θ < 90°'} で sin θ = ${fd(y, r)} のとき、${ask} θ の値を求めなさい。`, a: ans, acc: [], ch: [fd(obt ? x : -x, r), fd(y, x), fd(x, y), fd(obt ? y : -y, x), fd(x, r)], hint: 'sin²θ + cos²θ = 1 を使おう…θ が鈍角なら cos θ は負…', exp: `cos²θ = 1 − ${fd(y * y, r * r)} = ${fd(x * x, r * r)}。cos θ = ${fd(obt ? -x : x, r)}、tan θ = sin θ / cos θ = ${fd(obt ? -y : y, x)}` });
    }
    if (k === 2) {
      const b = R.int(2, 8), c = R.int(2, 8), A = R.pick([60, 120]);
      const a2 = A === 60 ? b * b + c * c - b * c : b * b + c * c + b * c;
      const wrong = A === 60 ? b * b + c * c + b * c : b * b + c * c - b * c;
      return M({ tag: '余弦定理', q: `△ABC で b = ${b}、c = ${c}、A = ${A}° のとき、a を求めなさい。`, a: sqrtStr(a2), ch: [sqrtStr(wrong), sqrtStr(b * b + c * c), String(b + c), sqrtStr(a2 + 1)], hint: 'a² = b² + c² − 2bc cos A だよ…', exp: `a² = ${b * b} + ${c * c} − 2·${b}·${c}·cos ${A}° = ${a2}。a = ${sqrtStr(a2)}` });
    }
    if (k === 3) {
      const A = R.pick([30, 45, 60, 90, 120, 135, 150]), Rr = R.int(2, 9);
      const side = A === 30 || A === 150 ? String(Rr) : A === 45 || A === 135 ? rad(Rr, 1, 2) : A === 60 || A === 120 ? rad(Rr, 1, 3) : String(2 * Rr);
      if (m % 2 === 0) return M({ tag: '正弦定理', q: `△ABC で a = ${side}、A = ${A}° のとき、外接円の半径 R を求めなさい。`, a: Rr, ch: [2 * Rr, rad(Rr, 1, 2), rad(Rr, 1, 3), Rr + 1], hint: '⟦a|sin A⟧ = 2R（正弦定理）…', exp: `2R = ${side} ÷ sin ${A}° = ${2 * Rr}。R = ${Rr}` });
      return M({ tag: '正弦定理', q: `△ABC の外接円の半径が ${Rr}、A = ${A}° のとき、辺 a の長さを求めなさい。`, a: side, ch: [String(Rr), String(2 * Rr), rad(2 * Rr, 1, 3), rad(2 * Rr, 1, 2), rad(Rr, 1, 3)], hint: 'a = 2R sin A だよ…', exp: `a = 2·${Rr}·sin ${A}° = ${side}` });
    }
    if (k === 4) {
      const A = R.pick([30, 45, 60, 90, 120, 135, 150]), b = R.int(2, 9), c = R.int(2, 9);
      const S = A === 30 || A === 150 ? fd(b * c, 4) : A === 90 ? fd(b * c, 2) : A === 45 || A === 135 ? rad(b * c, 4, 2) : rad(b * c, 4, 3);
      return M({ tag: '三角形の面積', q: `△ABC で b = ${b}、c = ${c}、A = ${A}° のとき、面積 S を求めなさい。`, a: S, ch: [fd(b * c, 2), String(b * c), rad(b * c, 4, 3), rad(b * c, 4, 2), fd(b * c, 4)], hint: 'S = ⟦1|2⟧bc sin A だよ…', exp: `S = ⟦1|2⟧·${b}·${c}·sin ${A}° = ${S}` });
    }
    if (k === 5) {
      const [a, b, c, A] = R.pick([[7, 5, 8, 60], [7, 3, 8, 60], [7, 3, 5, 120], [13, 7, 8, 120], [13, 8, 15, 60], [19, 5, 16, 120], [14, 6, 10, 120], [5, 3, 4, 90], [13, 5, 12, 90]]);
      const cosv = A === 60 ? '⟦1|2⟧' : A === 120 ? MI + '⟦1|2⟧' : '0';
      return M({ tag: '余弦定理（角）', q: `△ABC で a = ${a}、b = ${b}、c = ${c} のとき、角 A の大きさを求めなさい。`, a: `${A}°`, ch: ['30°', '45°', '60°', '90°', '120°', '135°', '150°'], hint: 'cos A = ⟦b² + c² − a²|2bc⟧ を計算しよう…', exp: `cos A = (${b * b} + ${c * c} − ${a * a}) ÷ ${2 * b * c} = ${cosv}。A = ${A}°` });
    }
    if (k === 6) {
      const [p, q] = R.pick([[1, 2], [1, 3], [2, 3], [1, 5], [3, 4], [1, 4], [2, 5], [4, 5]]);
      const ans = fd(p * p - q * q, 2 * q * q);
      return M({ tag: 'sin θ + cos θ', q: `sin θ + cos θ = ${fd(p, q)} のとき、sin θ cos θ の値を求めなさい。`, a: ans, ch: [fd(p * p + q * q, 2 * q * q), fd(p * p - q * q, q * q), fd(q * q - p * p, 2 * q * q)], hint: '両辺を2乗して、sin²θ + cos²θ = 1 を使おう…', exp: `1 + 2 sin θ cos θ = ${fd(p * p, q * q)} より sin θ cos θ = ${ans}` });
    }
    if (k === 7) {
      const t = R.pick([2, 3, 4]), s = 1 + t * t;
      const ask = m % 2 === 0;
      const cosA = `⟦1|√${s}⟧`, sinA = `⟦${t}|√${s}⟧`;
      return C({ tag: '1 + tan²θ', q: `0° < θ < 90° で tan θ = ${t} のとき、${ask ? 'cos θ' : 'sin θ'} の値を求めなさい。`, a: ask ? cosA : sinA, ch: [ask ? sinA : cosA, `⟦1|${s}⟧`, `⟦${t}|${s}⟧`, `⟦1|${t}⟧`], hint: '1 + tan²θ = ⟦1|cos²θ⟧ を使おう…', exp: `⟦1|cos²θ⟧ = 1 + ${t * t} = ${s} より cos θ = ${cosA}、sin θ = tan θ cos θ = ${sinA}` });
    }
    if (k === 8) {
      const ph = R.pick([100, 110, 130, 140, 160, 170]), fn = R.pick(['sin', 'cos', 'tan']), b = 180 - ph;
      const ans = fn === 'sin' ? `sin ${b}°` : `${MI}${fn} ${b}°`;
      return C({ tag: '180° − θ の三角比', q: `${fn} ${ph}° を、0° から 90° までの角の三角比で表しなさい。`, a: ans, ch: [`sin ${b}°`, `${MI}sin ${b}°`, `cos ${b}°`, `${MI}cos ${b}°`, `tan ${b}°`, `${MI}tan ${b}°`], hint: 'sin(180° − θ) = sin θ、cos(180° − θ) = −cos θ、tan(180° − θ) = −tan θ…', exp: `${fn} ${ph}° = ${fn}(180° − ${b}°) = ${ans}` });
    }
    const [a, b, c, r] = R.pick([[3, 4, 5, 1], [5, 12, 13, 2], [8, 15, 17, 3], [7, 24, 25, 3], [6, 8, 10, 2], [9, 12, 15, 3], [20, 21, 29, 6]]);
    return M({ tag: '内接円の半径', q: `3辺の長さが ${a}、${b}、${c} の直角三角形の内接円の半径 r を求めなさい。`, a: r, ch: [r + 1, fd(a * b, 2), fd(c, 2)], hint: '面積 S = ⟦1|2⟧r(a + b + c) を使おう…', exp: `S = ⟦1|2⟧ × ${a} × ${b} = ${a * b / 2}。${a * b / 2} = ⟦1|2⟧ × r × ${a + b + c} より r = ${r}` });
  });

  reg('h-m1-data', 10, 60, (k, m, R) => {
    if (k === 0) {
      const n = R.pick([5, 6, 8]), mean = R.int(55, 80); let v, last;
      do { v = Array.from({ length: n - 1 }, () => R.int(mean - 20, mean + 20)); last = mean * n - v.reduce((s, x) => s + x, 0); } while (last < 30 || last > 100);
      v.push(last);
      const avg = v.reduce((s, x) => s + x, 0) / n;
      return M({ tag: '平均値', q: `次のデータの平均値を求めなさい。\n${v.join('、')}`, a: dec(avg), ch: [dec(avg + 1), dec(avg - 1), dec(sortN(v)[Math.floor(n / 2)])], hint: '合計 ÷ 個数…', exp: `合計 ${v.reduce((s, x) => s + x, 0)} ÷ ${n} = ${dec(avg)}` });
    }
    if (k === 1) {
      const n = R.pick([7, 8, 10]); const v = Array.from({ length: n }, () => R.int(1, 30)); const s = sortN(v);
      const med = n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2;
      return M({ tag: '中央値', q: `次のデータの中央値を求めなさい。\n${v.join('、')}`, a: dec(med), ch: [dec(s[Math.floor(n / 2)] + 1), dec(v.reduce((a, b) => a + b, 0) / n), dec(s[Math.floor(n / 2) - 1])], hint: '小さい順に並べて、真ん中の値を見よう…個数が偶数なら真ん中2つの平均…', exp: `並べると ${s.join('、')}。中央値は ${dec(med)}` });
    }
    if (k === 2) {
      const mu = R.int(5, 20); let d;
      do { d = Array.from({ length: 4 }, () => R.int(-4, 4)); d.push(-d.reduce((a, b) => a + b, 0)); } while (Math.abs(d[4]) > 5 || d.every(x => x === 0));
      const v = d.map(x => mu + x); const varr = d.reduce((s, x) => s + x * x, 0) / 5;
      return M({ tag: '分散', q: `次の5個のデータの分散を求めなさい。\n${v.join('、')}`, a: dec(varr), ch: [dec(varr * 5 / 4), String(d.reduce((s, x) => s + x * x, 0)), dec(varr + 1)], hint: '平均を出して、（値 − 平均）² の平均を求めよう…', exp: `平均は ${mu}。偏差は ${d.map(N).join('、')}。偏差の2乗の合計 ${d.reduce((s, x) => s + x * x, 0)} ÷ 5 = ${dec(varr)}` });
    }
    if (k === 3) {
      const P = R.pick([[-2, -2, 2, 2], [-3, -1, 1, 3], [-2, 0, 0, 2], [-4, 0, 0, 4], [-2, -1, 0, 1, 2], [-3, -1, 0, 1, 3], [-4, -2, 0, 2, 4], [-6, -2, 0, 2, 6], [-3, -3, -3, 3, 3, 3], [-1, -1, -1, 1, 1, 1]]);
      const mu = R.int(10, 50); const v = R.shuffle(P).map(x => mu + x); const varr = P.reduce((s, x) => s + x * x, 0) / P.length;
      return M({ tag: '標準偏差', q: `次のデータの標準偏差を求めなさい。\n${v.join('、')}`, a: sqrtStr(varr), ch: [String(varr), sqrtStr(varr + 1), sqrtStr(varr * 2)], hint: '標準偏差 = √分散…', exp: `平均は ${mu}、分散は ${varr}。標準偏差は ${sqrtStr(varr) === `√${varr}` ? '' : `√${varr} = `}${sqrtStr(varr)}` });
    }
    if (k === 4) {
      const n = R.pick([8, 9]); const s = sortN(Array.from({ length: n }, () => R.int(1, 40)));
      const h = Math.floor(n / 2); const lo = s.slice(0, h), hi = s.slice(n - h);
      const md = a => (a.length % 2 ? a[(a.length - 1) / 2] : (a[a.length / 2 - 1] + a[a.length / 2]) / 2);
      const q1 = md(lo), q3 = md(hi);
      return M({ tag: '四分位範囲', q: `次のデータの四分位範囲を求めなさい。\n${s.join('、')}`, a: dec(q3 - q1), ch: [dec(s[n - 1] - s[0]), dec(q3), dec((q3 - q1) / 2)], hint: '四分位範囲 = 第3四分位数 − 第1四分位数…', exp: `第1四分位数 ${dec(q1)}、第3四分位数 ${dec(q3)}。${dec(q3)} − ${dec(q1)} = ${dec(q3 - q1)}` });
    }
    if (k === 5) {
      const [r, ans] = R.pick([[0.92, '強い正の相関がある'], [0.85, '強い正の相関がある'], [-0.9, '強い負の相関がある'], [-0.86, '強い負の相関がある'], [0.03, 'ほとんど相関がない'], [-0.05, 'ほとんど相関がない'], [0.4, '弱い正の相関がある'], [-0.38, '弱い負の相関がある']]);
      return C({ tag: '相関係数', q: `2つの変量 x, y の相関係数が ${N(r)} であった。x と y の関係として最も適切なものはどれか。`, a: ans, ch: ['強い正の相関がある', '強い負の相関がある', 'ほとんど相関がない', '弱い正の相関がある', '弱い負の相関がある'], hint: '相関係数は −1 から 1。1 に近いほど強い正、−1 に近いほど強い負の相関…', exp: `r = ${N(r)} なので「${ans}」` });
    }
    if (k === 6) {
      const sx = R.int(2, 10), sy = R.int(2, 10), r = R.pick([0.2, 0.4, 0.5, 0.6, 0.8, -0.5, -0.8, -0.4]);
      const sxy = +(r * sx * sy).toFixed(2);
      return M({ tag: '相関係数の計算', q: `変量 x, y の標準偏差がそれぞれ ${sx}、${sy}、共分散が ${N(sxy)} のとき、相関係数を求めなさい。`, a: dec(r), ch: [dec(-r), dec(sxy / sx), dec(r / 2)], hint: '相関係数 r = ⟦共分散|(x の標準偏差)(y の標準偏差)⟧…', exp: `r = ${N(sxy)} ÷ (${sx} × ${sy}) = ${dec(r)}` });
    }
    if (k === 7) {
      const a = R.nz(-4, 5), b = R.int(-10, 10), mx = R.int(10, 60), vx = R.pick([4, 9, 16, 25]);
      const t = m % 3;
      if (t === 0) return M({ tag: '変量の変換', q: `変量 x の平均値が ${mx} のとき、y = ${lin(a, b)} で定まる変量 y の平均値を求めなさい。`, a: a * mx + b, ch: [a * mx, mx + b, a * mx - b], hint: 'y = ax + b なら、平均も a 倍して b をたす…', exp: `${a} × ${mx} ${b < 0 ? '−' : '+'} ${Math.abs(b)} = ${N(a * mx + b)}` });
      if (t === 1) return M({ tag: '変量の変換', q: `変量 x の分散が ${vx} のとき、y = ${lin(a, b)} で定まる変量 y の分散を求めなさい。`, a: a * a * vx, ch: [Math.abs(a) * vx, a * a * vx + b, a * vx + b], hint: '分散は a² 倍になり、b をたしても変わらない…', exp: `${a}² × ${vx} = ${a * a * vx}` });
      return M({ tag: '変量の変換', q: `変量 x の標準偏差が ${Math.sqrt(vx)} のとき、y = ${lin(a, b)} で定まる変量 y の標準偏差を求めなさい。`, a: Math.abs(a) * Math.sqrt(vx), ch: [a * a * Math.sqrt(vx), a * Math.sqrt(vx) + b, Math.sqrt(vx)].filter(x => x !== Math.abs(a) * Math.sqrt(vx)), hint: '標準偏差は |a| 倍…', exp: `|${N(a)}| × ${Math.sqrt(vx)} = ${Math.abs(a) * Math.sqrt(vx)}` });
    }
    if (k === 8) {
      const q1 = R.int(20, 40), iqr = 2 * R.int(4, 12), q3 = q1 + iqr;
      const up = m % 2 === 0;
      return M({ tag: '外れ値', q: `第1四分位数が ${q1}、第3四分位数が ${q3} のデータで、「(第1四分位数) − 1.5 ×（四分位範囲）以下、または (第3四分位数) + 1.5 ×（四分位範囲）以上」の値を外れ値とする。${up ? '上側' : '下側'}の外れ値の基準となる値を求めなさい。`, a: up ? q3 + 1.5 * iqr : q1 - 1.5 * iqr, ch: up ? [q3 + iqr, q3 + 2 * iqr, q3 + 1.5 * q1] : [q1 - iqr, q1 - 2 * iqr, q1 - 0.5 * iqr], hint: '四分位範囲 = Q3 − Q1 から始めよう…', exp: `四分位範囲は ${iqr}。${up ? `${q3} + 1.5 × ${iqr} = ${N(q3 + 1.5 * iqr)}` : `${q1} − 1.5 × ${iqr} = ${N(q1 - 1.5 * iqr)}`}` });
    }
    const T = [
      ['ある主張が正しいかどうかを、確率をもとに判断する方法を何というか。', '仮説検定', ['標本調査', '全数調査', '相関']],
      ['「表と裏の出る確率は等しい」という仮説のもとで、実際の結果が起こる確率が基準の5%より小さかった。どう判断するか。', '仮説は正しくなかったと判断する', ['仮説は正しいと判断する', '何も判断できない', '基準を10%に変える']],
      ['実際の結果が起こる確率が基準の5%より大きかった。どう判断するか。', '仮説が正しくないとはいえない', ['仮説は正しくないと判断する', '仮説は必ず正しい', '基準を1%に変える']],
      ['データの散らばりの大きさを表す値はどれか。', '標準偏差', ['平均値', '中央値', '最頻値']],
      ['2つの変量の間に、一方が増えるともう一方も増える傾向があることを何というか。', '正の相関', ['負の相関', '外れ値', '分散']]
    ];
    if (m % 2 === 0) { const n = R.int(4, 8); return M({ tag: '仮説検定', q: `表と裏が出る確率がどちらも ⟦1|2⟧ のコインを ${n} 回投げるとき、${n} 回とも表が出る確率を求めなさい。`, a: fd(1, 2 ** n), ch: [fd(1, 2 * n), fd(1, 2 ** (n - 1)), fd(n, 2 ** n)], hint: '⟦1|2⟧ を何回かけるかな…', exp: `(⟦1|2⟧)${sup(n)} = ${fd(1, 2 ** n)}` }); }
    const [q, a, ch] = T[Math.floor(m / 2) % T.length];
    return C({ tag: '仮説検定・データ', q, a, ch, hint: 'データの分析のことばを思い出そう…', exp: `答え：${a}` });
  });

  // ================= 数学A =================
  const CENTERS = [['3つの辺の垂直二等分線の交点', '外心'], ['3つの内角の二等分線の交点', '内心'], ['3つの中線の交点', '重心'], ['3つの頂点から対辺に引いた垂線の交点', '垂心'], ['外接円の中心', '外心'], ['内接円の中心', '内心'], ['1つの内角の二等分線と、他の2つの外角の二等分線の交点', '傍心']];
  const POLY = [['正四面体', 4, 6, 4], ['立方体（正六面体）', 8, 12, 6], ['正八面体', 6, 12, 8], ['正十二面体', 20, 30, 12], ['正二十面体', 12, 30, 20], ['三角柱', 6, 9, 5], ['五角柱', 10, 15, 7], ['四角錐', 5, 8, 5], ['六角錐', 7, 12, 7], ['六角柱', 12, 18, 8]];
  reg('h-ma-geo', 10, 60, (k, m, R) => {
    if (k === 0) {
      let a, b, c, t;
      for (let tr = 0; tr < 40; tr++) {
        b = R.int(3, 12); c = R.int(3, 12); if (b === c) continue;
        t = (b + c) / gcd(c, b + c); const cand = []; for (let x = t; x < b + c; x += t) if (x > Math.abs(b - c)) cand.push(x);
        if (cand.length) { a = R.pick(cand); break; }
      }
      if (!a) { b = 6; c = 3; a = 6; }
      const bd = a * c / (b + c);
      return M({ tag: '角の二等分線と比', q: `△ABC で AB = ${c}、AC = ${b}、BC = ${a} とする。∠A の二等分線と辺 BC の交点を D とするとき、BD の長さを求めなさい。`, a: dec(bd), ch: [dec(a * b / (b + c)), dec(a / 2), dec(bd + 1)], hint: 'BD : DC = AB : AC だよ…', exp: `BD : DC = ${c} : ${b} より BD = ${a} × ⟦${c}|${b + c}⟧ = ${dec(bd)}` });
    }
    if (k === 1) {
      const t = R.int(2, 9), askAG = m % 2 === 0;
      return M({ tag: '重心', q: `△ABC の重心を G、辺 BC の中点を M とする。AM = ${3 * t} のとき、${askAG ? 'AG' : 'GM'} の長さを求めなさい。`, a: askAG ? 2 * t : t, ch: askAG ? [t, fd(3 * t, 2), 3 * t] : [2 * t, fd(3 * t, 2), 3 * t], hint: '重心は中線を 2 : 1 に内分するよ…', exp: `AG : GM = 2 : 1 より AG = ${2 * t}、GM = ${t}` });
    }
    if (k === 2) {
      const [d, n] = CENTERS[m % CENTERS.length];
      if (Math.floor(m / CENTERS.length) % 2 === 0) return C({ tag: '三角形の五心', q: `三角形の「${d}」を何というか。`, a: n, ch: ['外心', '内心', '重心', '垂心', '傍心'], hint: '外心・内心・重心・垂心・傍心のちがいを整理しよう…', exp: `${d}は${n}。` });
      return C({ tag: '三角形の五心', q: `三角形の${n}の説明として正しいものはどれか。`, a: d, ch: CENTERS.filter(x => x[1] !== n).map(x => x[0]), hint: '名前と作り方をセットで覚えよう…', exp: `${n}は「${d}」。` });
    }
    if (k === 3) {
      const x = R.int(55, 125);
      if (m % 2 === 0) return M({ tag: '円に内接する四角形', q: `円に内接する四角形 ABCD で ∠A = ${x}° のとき、∠C の大きさを求めなさい。`, a: `${180 - x}°`, ch: [`${x}°`, `${360 - x}°`, `${90 - Math.floor(x / 2)}°`], hint: '円に内接する四角形の向かい合う角の和は 180°…', exp: `∠A + ∠C = 180° より ∠C = ${180 - x}°` });
      return M({ tag: '円に内接する四角形', q: `円に内接する四角形 ABCD で ∠A = ${x}° のとき、頂点 C における外角の大きさを求めなさい。`, a: `${x}°`, ch: [`${180 - x}°`, `${2 * x > 180 ? 360 - 2 * x : 2 * x}°`, `${90}°`], hint: '内接四角形の外角は、それととなり合う内角の対角に等しい…', exp: `∠C = ${180 - x}° なので外角は ${x}°（∠A と等しい）` });
    }
    if (k === 4) {
      const x = R.int(25, 80);
      return M({ tag: '接弦定理', q: `円に点 A で接する直線 AT と弦 AB のつくる角 ∠BAT が ${x}° である。∠BAT の内側にある弧 AB に対する円周角 ∠ACB の大きさを求めなさい（C は弧 AB 以外の円周上の点）。`, a: `${x}°`, ch: [`${2 * x}°`, `${180 - x}°`, `${90 - x}°`], hint: '接線と弦のつくる角は、その角の内部にある弧に対する円周角に等しい（接弦定理）…', exp: `接弦定理より ∠ACB = ∠BAT = ${x}°` });
    }
    if (k === 5) {
      if (m % 2 === 0) {
        let pa, pb, pc, pd; do { pa = R.int(2, 9); pb = R.int(2, 12); pc = R.int(2, 9); pd = pa * pb / pc; } while (!Number.isInteger(pd) || pc === pa || pd > 30);
        return M({ tag: '方べきの定理', q: `円の2つの弦 AB、CD が点 P で交わっている。PA = ${pa}、PB = ${pb}、PC = ${pc} のとき、PD の長さを求めなさい。`, a: pd, ch: [pa + pb - pc, pc * pb / pa, pd + 1].map(v => dec(v)), hint: 'PA · PB = PC · PD（方べきの定理）…', exp: `${pa} × ${pb} = ${pc} × PD より PD = ${pd}` });
      }
      let a, b, c, pd; do { a = R.int(2, 8); b = R.int(2, 10); c = R.int(2, 9); pd = a * (a + b) / c; } while (!Number.isInteger(pd) || pd <= c || pd > 40);
      return M({ tag: '方べきの定理', q: `円の外の点 P から引いた2本の直線が、円とそれぞれ A, B および C, D で交わる（PA < PB、PC < PD）。PA = ${a}、AB = ${b}、PC = ${c} のとき、PD の長さを求めなさい。`, a: pd, ch: [dec(a * b / c), dec(pd - c), dec(pd + 1)], hint: 'PA · PB = PC · PD。PB = PA + AB だよ…', exp: `PB = ${a + b}。${a} × ${a + b} = ${c} × PD より PD = ${pd}` });
    }
    if (k === 6) {
      const pa = R.int(2, 9), ab = R.int(1, 12), pb = pa + ab;
      return M({ tag: '接線と方べき', q: `円の外の点 P から円に引いた接線の接点を T、P を通る直線が円と A, B で交わる（PA < PB）。PA = ${pa}、AB = ${ab} のとき、PT の長さを求めなさい。`, a: sqrtStr(pa * pb), ch: [sqrtStr(pa * ab), String(pa + ab), sqrtStr(pa * pb + 1)], hint: 'PT² = PA · PB…', exp: `PT² = ${pa} × ${pb} = ${pa * pb}。PT = ${sqrtStr(pa * pb)}` });
    }
    if (k === 7) {
      const thm = m % 2 === 0 ? 'チェバ' : 'メネラウス';
      let p, q, r, s; do { p = R.int(1, 5); q = R.int(1, 5); r = R.int(1, 5); s = R.int(1, 5); } while (gcd(p, q) !== 1 || gcd(r, s) !== 1 || (thm === 'メネラウス' && r === s));
      const A = q * s, B = p * r, g = gcd(A, B);
      const setting = thm === 'チェバ' ? `△ABC の内部の点 O と頂点を結ぶ直線が、辺 BC、CA、AB と交わる点をそれぞれ D、E、F とする` : `直線 ℓ が △ABC の辺 AB、CA とそれぞれ点 F、E で交わり、辺 BC の延長と点 D で交わる`;
      return M({ tag: thm + 'の定理', q: `${setting}。AF : FB = ${p} : ${q}、BD : DC = ${r} : ${s} のとき、CE : EA を求めなさい。`, a: `${A / g} : ${B / g}`, ch: [`${B / g} : ${A / g}`, `${p * s} : ${q * r}`, `${q * r} : ${p * s}`], hint: `⟦AF|FB⟧ · ⟦BD|DC⟧ · ⟦CE|EA⟧ = 1（${thm}の定理）…`, exp: `⟦${p}|${q}⟧ · ⟦${r}|${s}⟧ · ⟦CE|EA⟧ = 1 より ⟦CE|EA⟧ = ⟦${A}|${B}⟧。CE : EA = ${A / g} : ${B / g}` });
    }
    if (k === 8) {
      const [nm, v, e, f] = POLY[m % POLY.length]; const t = Math.floor(m / POLY.length) % 3;
      const ask = ['頂点', '辺', '面'][t], ans = [v, e, f][t];
      const given = [['辺', e], ['面', f]], given2 = [['頂点', v], ['面', f]], given3 = [['頂点', v], ['辺', e]];
      const gv = [given, given2, given3][t];
      return M({ tag: 'オイラーの多面体定理', q: `${nm}は、${gv[0][0]}の数が ${gv[0][1]}、${gv[1][0]}の数が ${gv[1][1]} である。${ask}の数を求めなさい。`, a: ans, ch: [ans + 2, ans - 2, ans + 1], hint: '（頂点の数）−（辺の数）+（面の数）= 2…', exp: `${v} − ${e} + ${f} = 2 より、${ask}の数は ${ans}` });
    }
    if (m % 2 === 0) {
      const b = R.int(2, 9), c = R.int(2, 9);
      return M({ tag: '三角形の成立条件', q: `3辺の長さが ${b}、${c}、x である三角形が存在するような x の値の範囲を求めなさい。`, a: `${Math.abs(b - c)} < x < ${b + c}`, ch: [`${Math.abs(b - c)} ≦ x ≦ ${b + c}`, `0 < x < ${b + c}`, `x > ${Math.abs(b - c)}`], hint: '|b − c| < a < b + c…', exp: `${Math.abs(b - c)} < x < ${b + c}` });
    }
    const [a, b, c] = R.pick([[4, 5, 6], [5, 12, 13], [4, 5, 7], [6, 8, 10], [3, 5, 7], [5, 6, 7], [2, 3, 4], [7, 24, 25], [6, 7, 8], [5, 5, 8]]);
    const d = c * c - (a * a + b * b); const ans = d < 0 ? '鋭角三角形' : d === 0 ? '直角三角形' : '鈍角三角形';
    return C({ tag: '三角形の形', q: `3辺の長さが ${a}、${b}、${c} の三角形は、どんな三角形か。`, a: ans, ch: ['鋭角三角形', '直角三角形', '鈍角三角形'], hint: 'いちばん長い辺 c について、c² と a² + b² を比べよう…', exp: `${c}² = ${c * c}、${a}² + ${b}² = ${a * a + b * b}。${d < 0 ? 'c² < a² + b² なので鋭角三角形' : d === 0 ? 'c² = a² + b² なので直角三角形' : 'c² > a² + b² なので鈍角三角形'}` });
  });

  const GROUPS = [
    ['6人を2人ずつ3つの組に分ける（組に区別はない）', 15, '₆C₂ × ₄C₂ ÷ 3! = 15 × 6 ÷ 6 = 15'],
    ['6人を A, B, C の3つの部屋に2人ずつ入れる', 90, '₆C₂ × ₄C₂ × ₂C₂ = 15 × 6 × 1 = 90'],
    ['4人を2人ずつ2つの組に分ける（組に区別はない）', 3, '₄C₂ ÷ 2! = 6 ÷ 2 = 3'],
    ['8人を4人ずつ2つの組に分ける（組に区別はない）', 35, '₈C₄ ÷ 2! = 70 ÷ 2 = 35'],
    ['6人を3人ずつ2つの組に分ける（組に区別はない）', 10, '₆C₃ ÷ 2! = 20 ÷ 2 = 10'],
    ['9人を3人ずつ3つの組に分ける（組に区別はない）', 280, '₉C₃ × ₆C₃ ÷ 3! = 84 × 20 ÷ 6 = 280'],
    ['9人を4人、3人、2人の3つの組に分ける', 1260, '₉C₄ × ₅C₃ = 126 × 10 = 1260'],
    ['7人を3人と4人の2つの組に分ける', 35, '₇C₃ = 35']
  ];
  const subN = n => String(n).split('').map(c => '₀₁₂₃₄₅₆₇₈₉'[c]).join('');
  reg('h-ma-prob', 12, 72, (k, m, R) => {
    if (k === 0) { const n = R.int(5, 9), r = R.int(2, 4); return M({ tag: '順列', q: `異なる ${n} 個のものから ${r} 個を選んで1列に並べる方法は何通りあるか。`, a: nPr(n, r), ch: [nCr(n, r), n ** r, nPr(n, r - 1)], hint: `${subN(n)}P${subN(r)} = ${n} × ${n - 1} × …（${r}個）…`, exp: `${subN(n)}P${subN(r)} = ${Array.from({ length: r }, (_, j) => n - j).join(' × ')} = ${nPr(n, r)}` }); }
    if (k === 1) { const n = R.int(6, 12), r = R.int(2, 4); return M({ tag: '組合せ', q: `${n} 人の中から ${r} 人の委員を選ぶ方法は何通りあるか。`, a: nCr(n, r), ch: [nPr(n, r), nCr(n, r - 1), nCr(n, r) * 2], hint: `${subN(n)}C${subN(r)} = ⟦${subN(n)}P${subN(r)}|${r}!⟧…`, exp: `${subN(n)}C${subN(r)} = ${nPr(n, r)} ÷ ${fact(r)} = ${nCr(n, r)}` }); }
    if (k === 2) {
      const n = R.int(4, 8);
      if (m % 2 === 0) return M({ tag: '円順列', q: `${n} 人が円形のテーブルのまわりに座る方法は何通りあるか（回転して同じになるものは同じとみなす）。`, a: fact(n - 1), ch: [fact(n), fact(n - 1) / 2, fact(n - 2)], hint: '1人を固定して、残りを並べよう…', exp: `(${n} − 1)! = ${fact(n - 1)}` });
      return M({ tag: 'じゅず順列', q: `色の異なる ${n} 個の玉を糸でつないで首かざりを作る方法は何通りあるか（回転や裏返しで同じになるものは同じとみなす）。`, a: fact(n - 1) / 2, ch: [fact(n - 1), fact(n) / 2, fact(n - 2)], hint: '円順列を、裏返しの分の2でわろう…', exp: `(${n} − 1)! ÷ 2 = ${fact(n - 1) / 2}` });
    }
    if (k === 3) {
      if (m % 2 === 0) { const n = R.int(3, 7); return M({ tag: '重複順列', q: `${n} 人を A、B の2つの部屋に分ける方法は何通りあるか（全員が同じ部屋でもよい）。`, a: 2 ** n, ch: [2 ** n - 2, n * 2, 2 ** (n - 1)], hint: '1人ずつ「A か B」の2通り…', exp: `2${sup(n)} = ${2 ** n}` }); }
      const d = R.int(3, 5), L = R.int(3, 4); return M({ tag: '重複順列', q: `1 から ${d} までの数字を使って、${L} けたの整数をつくる。同じ数字を何回使ってもよいとき、整数は何個できるか。`, a: d ** L, ch: [nPr(d, Math.min(L, d)), L ** d, d * L], hint: '各けたに' + d + '通りずつ入れられる…', exp: `${d}${sup(L)} = ${d ** L}` });
    }
    if (k === 4) {
      const p = R.int(2, 3), q = R.int(1, 3), r = R.int(1, 2), n = p + q + r;
      const w = 'a'.repeat(p) + 'b'.repeat(q) + 'c'.repeat(r);
      return M({ tag: '同じものを含む順列', q: `${w.split('').join('、')} の ${n} 文字を1列に並べる方法は何通りあるか。`, a: fact(n) / (fact(p) * fact(q) * fact(r)), ch: [fact(n), fact(n) / fact(p), nCr(n, p)], hint: '⟦n!|p! q! r!⟧ を使おう…', exp: `⟦${n}!|${p}! ${q}! ${r}!⟧ = ${fact(n) / (fact(p) * fact(q) * fact(r))}` });
    }
    if (k === 5) {
      const a = R.int(2, 5), b = R.int(2, 4);
      if (m % 2 === 0) return M({ tag: '最短経路', q: `東へ ${a} 区画、北へ ${b} 区画の碁盤の目の道で、南西の角 A から北東の角 B まで遠回りしないで行く道順は何通りあるか。`, a: nCr(a + b, a), ch: [nPr(a + b, a), a * b, nCr(a + b, a) + 1], hint: '→ を ' + a + ' 個、↑ を ' + b + ' 個並べる方法…', exp: `${subN(a + b)}C${subN(a)} = ${nCr(a + b, a)}` });
      const c = R.int(1, 3), d = R.int(1, 3);
      return M({ tag: '最短経路', q: `碁盤の目の道で、A から P までは東へ ${a} 区画・北へ ${b} 区画、P から B までは東へ ${c} 区画・北へ ${d} 区画である。A から P を通って B まで遠回りしないで行く道順は何通りあるか。`, a: nCr(a + b, a) * nCr(c + d, c), ch: [nCr(a + b, a) + nCr(c + d, c), nCr(a + b + c + d, a + c), nCr(a + b, a)], hint: 'A → P と P → B の道順をかけよう…', exp: `${nCr(a + b, a)} × ${nCr(c + d, c)} = ${nCr(a + b, a) * nCr(c + d, c)}` });
    }
    if (k === 6) { const [q, a, e] = GROUPS[m % GROUPS.length]; return M({ tag: '組分け', q: `${q}方法は何通りあるか。`, a, ch: [a * 2, a * 6, Math.round(a / 2) || 1], hint: '組に区別がないときは、組の数の階乗でわるよ…', exp: e }); }
    if (k === 7) {
      const s = R.int(3, 11); const cnt = 6 - Math.abs(7 - s);
      return M({ tag: 'さいころの確率', q: `2個のさいころを同時に投げるとき、出た目の和が ${s} になる確率を求めなさい。`, a: fd(cnt, 36), ch: [fd(cnt + 1, 36), fd(1, 6), fd(cnt, 12), fd(s, 36)], hint: '36通りのうち、和が ' + s + ' になる組を数えよう…', exp: `和が ${s} になるのは ${cnt} 通り。${fd(cnt, 36)}` });
    }
    if (k === 8) {
      if (m % 2 === 0) { const n = R.int(4, 6), kk = R.int(1, n - 1); return M({ tag: '反復試行', q: `1枚の硬貨を ${n} 回投げるとき、表がちょうど ${kk} 回出る確率を求めなさい。`, a: fd(nCr(n, kk), 2 ** n), ch: [fd(1, 2 ** n), fd(kk, n), fd(nCr(n, kk), 2 ** (n - 1))], hint: 'ₙCₖ (⟦1|2⟧)ⁿ を使おう…', exp: `${subN(n)}C${subN(kk)} × (⟦1|2⟧)${sup(n)} = ${nCr(n, kk)} ÷ ${2 ** n} = ${fd(nCr(n, kk), 2 ** n)}` }); }
      const n = R.int(3, 4), kk = R.int(1, 2);
      const num = nCr(n, kk) * 5 ** (n - kk), den = 6 ** n;
      return M({ tag: '反復試行', q: `1個のさいころを ${n} 回投げるとき、6 の目がちょうど ${kk} 回出る確率を求めなさい。`, a: fd(num, den), ch: [fd(5 ** (n - kk), den), fd(kk, 6), fd(nCr(n, kk), den)], hint: 'ₙCₖ (⟦1|6⟧)ᵏ (⟦5|6⟧)ⁿ⁻ᵏ…', exp: `${subN(n)}C${subN(kk)} × (⟦1|6⟧)${sup(kk)} × (⟦5|6⟧)${sup(n - kk)} = ${fd(num, den)}` });
    }
    if (k === 9) {
      if (m % 2 === 0) { const n = R.int(2, 3); return M({ tag: '余事象', q: `1個のさいころを ${n} 回投げるとき、少なくとも1回は 6 の目が出る確率を求めなさい。`, a: fd(6 ** n - 5 ** n, 6 ** n), ch: [fd(5 ** n, 6 ** n), fd(n, 6), fd(1, 6 ** n)], hint: '「1回も 6 が出ない」確率を 1 からひこう…', exp: `1 − (⟦5|6⟧)${sup(n)} = ${fd(6 ** n - 5 ** n, 6 ** n)}` }); }
      const n = R.int(3, 5); return M({ tag: '余事象', q: `${n} 枚の硬貨を同時に投げるとき、少なくとも1枚は表が出る確率を求めなさい。`, a: fd(2 ** n - 1, 2 ** n), ch: [fd(1, 2 ** n), fd(1, 2), fd(n, 2 ** n)], hint: '「すべて裏」の確率を 1 からひこう…', exp: `1 − ${fd(1, 2 ** n)} = ${fd(2 ** n - 1, 2 ** n)}` });
    }
    if (k === 10) {
      const r = R.int(3, 7), w = R.int(2, 6);
      return M({ tag: '条件付き確率', q: `袋の中に赤玉 ${r} 個、白玉 ${w} 個が入っている。A が1個取り出し、もとにもどさずに B が1個取り出す。A が赤玉を取り出したとき、B も赤玉を取り出す条件付き確率を求めなさい。`, a: fd(r - 1, r + w - 1), ch: [fd(r, r + w), fd(r - 1, r + w), fd(r * (r - 1), (r + w) * (r + w - 1))], hint: 'A が赤を取ったあと、袋に残っている玉を考えよう…', exp: `残りは赤 ${r - 1} 個、全部で ${r + w - 1} 個。${fd(r - 1, r + w - 1)}` });
    }
    if (m % 2 === 0) { const u = R.pick([10, 50, 100]); return M({ tag: '期待値', q: `1個のさいころを投げて、出た目の数の ${u} 倍の金額（円）をもらえるゲームがある。もらえる金額の期待値を求めなさい（単位は円）。`, a: dec(3.5 * u), ch: [dec(3 * u), dec(6 * u), dec(4 * u)], hint: '（金額）×（確率）をすべてたそう…', exp: `(1 + 2 + … + 6) × ${u} × ⟦1|6⟧ = ${dec(3.5 * u)}円` }); }
    const p1 = R.pick([1000, 2000, 5000]), n1 = 1, p2 = R.pick([100, 200, 500]), n2 = R.int(2, 5), tot = R.pick([20, 25, 50]);
    const E = (p1 * n1 + p2 * n2) / tot;
    return M({ tag: '期待値', q: `${tot} 本のくじのうち、${p1} 円の当たりが ${n1} 本、${p2} 円の当たりが ${n2} 本で、残りははずれ（0円）である。1本引くときにもらえる金額の期待値を求めなさい（単位は円）。`, a: dec(E), ch: [dec((p1 + p2) / 2), dec((p1 + p2) / tot), dec(E * 2)], hint: '（金額）×（確率）をすべてたそう…', exp: `${p1} × ⟦1|${tot}⟧ + ${p2} × ⟦${n2}|${tot}⟧ = ${dec(E)}円` });
  });

  reg('h-ma-int', 10, 60, (k, m, R) => {
    if (k === 0) {
      let g, x, y; do { g = R.int(7, 37); x = R.int(7, 60); y = R.int(7, 60); } while (gcd(x, y) !== 1 || x === y);
      const a = g * x, b = g * y;
      return M({ tag: 'ユークリッドの互除法', q: `${a} と ${b} の最大公約数を求めなさい。`, a: g, ch: [g * 2, a * b / g, Math.abs(a - b)], hint: '大きい方を小さい方でわった余りで、くり返しわっていこう…', exp: `互除法をくり返すと最大公約数は ${g}（${a} = ${g} × ${x}、${b} = ${g} × ${y}）` });
    }
    if (k === 1) {
      let g, x, y; do { g = R.int(2, 12); x = R.int(2, 15); y = R.int(2, 15); } while (gcd(x, y) !== 1 || x === y);
      return M({ tag: '最小公倍数', q: `${g * x} と ${g * y} の最小公倍数を求めなさい。`, a: g * x * y, ch: [g * g * x * y, g, g * x + g * y], hint: '最小公倍数 =（2数の積）÷（最大公約数）…', exp: `最大公約数は ${g}。${g * x} × ${g * y} ÷ ${g} = ${g * x * y}` });
    }
    if (k === 2) {
      let a, b, c, n; do { a = R.int(1, 4); b = R.int(0, 3); c = R.int(0, 2); n = 2 ** a * 3 ** b * 5 ** c; } while (n > 5000 || n < 24);
      const parts = [`2${sup(a)}`].concat(b ? [`3${sup(b)}`] : [], c ? [`5${sup(c)}`] : []).join(' × ').replace(/¹/g, '');
      return M({ tag: '約数の個数', q: `${n} の正の約数の個数を求めなさい。`, a: (a + 1) * (b + 1) * (c + 1), ch: [a * b * c || a + b + c, (a + 1) * (b + 1) * (c + 1) - 1, a + b + c + 1], hint: '素因数分解して、（指数 + 1）をかけ合わせよう…', exp: `${n} = ${parts}。(${a} + 1)(${b} + 1)(${c} + 1) = ${(a + 1) * (b + 1) * (c + 1)}` });
    }
    if (k === 3) {
      const a = R.int(1, 4), b = R.int(1, 2), n = 2 ** a * 3 ** b;
      const S = (2 ** (a + 1) - 1) * (3 ** (b + 1) - 1) / 2;
      return M({ tag: '約数の総和', q: `${n} の正の約数の総和を求めなさい。`, a: S, ch: [S - n, S + 1, (a + 1) * (b + 1)], hint: '(1 + 2 + … + 2ᵃ)(1 + 3 + … + 3ᵇ) を計算しよう…', exp: `${n} = 2${sup(a)} × 3${sup(b)}。(${Array.from({ length: a + 1 }, (_, j) => 2 ** j).join(' + ')})(${Array.from({ length: b + 1 }, (_, j) => 3 ** j).join(' + ')}) = ${S}` });
    }
    if (k === 4) {
      const v = R.int(9, 120), s = v.toString(2);
      return M({ tag: 'n進法', q: `2進法で表された数 ${s}₍₂₎ を10進法で表しなさい。`, a: v, ch: [v + 1, parseInt(s, 3), v * 2], hint: '右から 1、2、4、8、… の位だよ…', exp: `${s.split('').map((d, j) => d === '1' ? 2 ** (s.length - 1 - j) : null).filter(x => x !== null).join(' + ')} = ${v}` });
    }
    if (k === 5) {
      const base = R.pick([2, 3, 5]), v = R.int(10, base === 2 ? 60 : 120), s = v.toString(base);
      return M({ tag: 'n進法', q: `10進法で表された数 ${v} を ${base} 進法で表しなさい。`, a: s, ch: [(v + 1).toString(base), s.split('').reverse().join(''), (v - 1).toString(base)], hint: `${base} でわった余りを下から読もう…`, exp: `${v} を ${base} でわり続けて、余りを下から並べると ${s}₍${subN(base)}₎` });
    }
    if (k === 6) {
      let a, b; do { a = R.int(2, 9); b = R.int(2, 9); } while (gcd(a, b) !== 1 || a === b);
      const x0 = R.int(-3, 3), y0 = R.int(-3, 3), c = a * x0 + b * y0;
      const sol = (X, Y, p, q) => `x = ${p > 0 ? `${p}k` : `${MI}${-p}k`}${X === 0 ? '' : X > 0 ? ` + ${X}` : ` ${MI} ${-X}`}、y = ${q > 0 ? `${q}k` : `${MI}${-q}k`}${Y === 0 ? '' : Y > 0 ? ` + ${Y}` : ` ${MI} ${-Y}`}`;
      const ans = sol(x0, y0, b, -a);
      return C({ tag: '一次不定方程式', q: `方程式 ${a}x + ${b}y = ${N(c)} の整数解をすべて求めなさい（k は整数）。`, a: ans, ch: [sol(x0, y0, a, -b), sol(y0, x0, b, -a), sol(x0, y0, -b, -a)], hint: '1組の解を見つけて、引き算して ax + by = 0 の形にしよう…', exp: `x = ${N(x0)}、y = ${N(y0)} が1組の解。${a}(x − ${pr(N(x0))}) = −${b}(y − ${pr(N(y0))}) より ${ans}` });
    }
    if (k === 7) {
      const a = R.int(2, 9), md = R.pick([3, 4, 5, 7, 10]), n = R.int(20, 99);
      let r = 1; for (let j = 0; j < n; j++) r = (r * a) % md;
      return M({ tag: '余り（合同式）', q: md === 10 ? `${a}${sup(n)} の一の位の数を求めなさい。` : `${a}${sup(n)} を ${md} でわった余りを求めなさい。`, a: r, ch: [(r + 1) % md, (r + 2) % md, (a % md)].filter(v => v !== r).concat([md === 10 ? (r + 5) % 10 : md - 1 === r ? 0 : md - 1]), hint: md === 10 ? '一の位だけをかけていくと、くり返しがあらわれるよ…' : `${a} の累乗を ${md} でわった余りの、くり返しを見つけよう…`, exp: `${a} の累乗の余りは周期的にくり返す。${a}${sup(n)} の余りは ${r}` });
    }
    if (k === 8) {
      let a, b, c, d, n; do { a = R.int(1, 4); b = R.int(0, 3); c = R.int(0, 2); d = R.int(0, 1); n = 2 ** a * 3 ** b * 5 ** c * 7 ** d; } while (n > 5000 || n < 30 || b + c + d === 0);
      const show = (A, B, Cc, D) => [[2, A], [3, B], [5, Cc], [7, D]].filter(x => x[1]).map(([p, e]) => e === 1 ? String(p) : p + sup(e)).join(' × ');
      return C({ tag: '素因数分解', q: `${n} を素因数分解しなさい。`, a: show(a, b, c, d), ch: [show(a + 1, b, c, d), show(a, b + 1, c, d), show(Math.max(1, a - 1), b, c + 1, d), show(a, b, c, d + 1)], hint: '小さい素数から順にわっていこう…', exp: `${n} = ${show(a, b, c, d)}` });
    }
    if (m % 2 === 0) {
      const md = R.pick([5, 6, 7, 9]), r1 = R.int(1, md - 1), r2 = R.int(1, md - 1), ask = R.chance(0.5);
      const ans = ask ? (r1 + r2) % md : (r1 * r2) % md;
      return M({ tag: '余りの性質', q: `整数 a を ${md} でわると ${r1} 余り、整数 b を ${md} でわると ${r2} 余る。${ask ? 'a + b' : 'ab'} を ${md} でわった余りを求めなさい。`, a: ans, ch: [ask ? r1 + r2 : r1 * r2, (ans + 1) % md, (ans + md - 1) % md].filter(v => v !== ans), hint: '余りどうしを計算して、もう一度 ' + md + ' でわろう…', exp: `${ask ? `${r1} + ${r2} = ${r1 + r2}` : `${r1} × ${r2} = ${r1 * r2}`} を ${md} でわった余りは ${ans}` });
    }
    const d1 = R.int(1, 9), d3 = R.int(0, 9), d4 = R.int(0, 9); const s = d1 + d3 + d4; const x = (9 - s % 9) % 9;
    return M({ tag: '倍数の判定', q: `4けたの整数 ${d1}□${d3}${d4} が 9 の倍数になるとき、□に入る数を求めなさい（0〜8 とする）。`, a: x, ch: [(x + 3) % 9, (x + 1) % 9, (x + 5) % 9], hint: '9 の倍数は、各位の数の和が 9 の倍数…', exp: `${d1} + □ + ${d3} + ${d4} = ${s} + □ が 9 の倍数になるので □ = ${x}` });
  });

  Object.keys(COUNT).forEach(id => { if (SG.UNIT[id]) SG.UNIT[id].n = COUNT[id]; });
  SG.HS_MA = { COUNT, M, C, rad, rpoly, rterm, sup, pw, lin, pr, fact, nCr, nPr, dec, pt, reg, subN, sp, sb, pe, pf, pacc, cx, rn, cxr, pk, uniq };
})(SG);

/* Study Go — 高校数学：数学Ⅱ・数学B
   hs-ma.js の道具（SG.HS_MA）を使う。問題数は COUNT で決まる */
(function (SG) {
  'use strict';
  const H = SG.HS_MA; if (!H) return;
  const { COUNT, M, C, rad, rpoly, lin, fact, nCr, nPr, dec, pt, reg, subN, sp, sb, pe, pf, pacc, cx, pk } = H;
  const { gcd, F, N, P, fd, ex, sqrtStr } = SG;
  const MI = SG.MINUS;
  const sgn = (v, s) => (v < 0 ? ' − ' : ' + ') + (s === undefined ? Math.abs(v) : s);
  const sq = (v, a) => (a === 0 ? v + '²' : `(${lin(1, -a, v)})²`);
  const isSq = n => n >= 0 && Number.isInteger(Math.sqrt(n));

  // ================= 数学Ⅱ =================
  // 式と証明
  reg('h-m2-poly', 10, 60, (k, m, R) => {
    if (k === 0) {
      const n = R.int(4, 7), a = R.nz(-3, 3), r = R.int(1, n - 1), c = nCr(n, r) * a ** (n - r);
      return M({ tag: '二項定理', q: `(${lin(1, a)})${sp(n)} を展開したときの ${pe('x', r)} の係数を求めなさい。`, a: c, ch: [nCr(n, r), nCr(n, r) * a ** r, -c], hint: `一般項は ${subN(n)}Cᵣ xʳ・${P(a)}${sp('n')}⁻ʳ だよ…`, exp: `${pe('x', r)} の項は ${subN(n)}C${subN(r)} ${pe('x', r)}・${pe(P(a), n - r)}。係数は ${nCr(n, r)} × ${N(a ** (n - r))} = ${N(c)}` });
    }
    if (k === 1) {
      const n = R.int(3, 6), a = R.int(2, 3), b = R.nz(-2, 2), r = R.int(1, n - 1), c = nCr(n, r) * a ** r * b ** (n - r);
      return M({ tag: '二項定理', q: `(${lin(a, b)})${sp(n)} を展開したときの ${pe('x', r)} の係数を求めなさい。`, a: c, ch: [nCr(n, r) * a ** r, nCr(n, r) * b ** (n - r), -c, nCr(n, r) * a * b], hint: `(${a}x)ʳ と ${P(b)} の残りの個数の累乗をかける…`, exp: `${subN(n)}C${subN(r)} × ${pe(String(a), r)} × ${pe(P(b), n - r)} = ${nCr(n, r)} × ${a ** r} × ${N(b ** (n - r))} = ${N(c)}` });
    }
    if (k === 2) {
      const p = R.int(-4, 4), q = R.int(-6, 6), r0 = R.int(-8, 8), a = R.nz(-3, 3);
      const Pf = x => x ** 3 + p * x * x + q * x + r0;
      return M({ tag: '剰余の定理', q: `整式 P(x) = ${ex([[1, 'x³'], [p, 'x²'], [q, 'x'], [r0, '']])} を ${lin(1, -a)} でわった余りを求めなさい。`, a: Pf(a), ch: [Pf(-a), Pf(a) + 2, r0], hint: `x − a でわった余りは P(a) だよ（剰余の定理）…`, exp: `剰余の定理より、余りは P(${N(a)}) = ${N(Pf(a))}` });
    }
    if (k === 3) {
      const p = R.int(-4, 4), q = R.int(-6, 6), a = R.nz(-3, 3), v = a ** 3 + p * a * a + q * a, kk = -v;
      return M({ tag: '因数定理', q: `整式 ${ex([[1, 'x³'], [p, 'x²'], [q, 'x']])} + k が ${lin(1, -a)} でわり切れるとき、定数 k の値を求めなさい。`, a: kk, ch: [-kk, kk + 1, kk - 2], hint: `x − a でわり切れる ⇔ P(a) = 0（因数定理）…`, exp: `P(${N(a)}) = ${N(v)} + k = 0 より k = ${N(kk)}` });
    }
    if (k === 4) {
      const p = R.int(-4, 4), q = R.int(-6, 6), r0 = R.int(-8, 8), a = R.nz(-3, 3);
      const div = c => { const b1 = p + c, b0 = q + c * b1, rem = r0 + c * b0; return [b1, b0, rem]; };
      const [b1, b0, rem] = div(a), [w1, w0, wr] = div(-a);
      const fm = (x1, x0, rr) => `商 ${ex([[1, 'x²'], [x1, 'x'], [x0, '']])}、余り ${N(rr)}`;
      return C({ tag: '整式の割り算', q: `${ex([[1, 'x³'], [p, 'x²'], [q, 'x'], [r0, '']])} を ${lin(1, -a)} でわったときの商と余りを求めなさい。`, a: fm(b1, b0, rem), ch: [fm(w1, w0, wr), fm(b1, b0, -rem), fm(b1, b0 + 1, rem), fm(p, q, r0)], hint: '筆算（または組立除法）で、x³ の項から順にわっていこう…', exp: `組立除法より ${fm(b1, b0, rem)}` });
    }
    if (k === 5) {
      const c = R.int(1, 3), p = R.int(-5, 5), q = R.int(-6, 6), A = p + 2 * c, B = q - c * c + A * c;
      const ans = `a = ${N(A)}, b = ${N(B)}`;
      return M({ tag: '恒等式', q: `等式 ${ex([[1, 'x²'], [p, 'x'], [q, '']])} = ${sq('x', c)} + a(${lin(1, -c)}) + b が x についての恒等式となるように、定数 a, b の値を定めなさい。`, a: ans, cmp: 'xy', ch: [`a = ${N(A)}, b = ${N(B + 1)}`, `a = ${N(p - 2 * c)}, b = ${N(B)}`, `a = ${N(B)}, b = ${N(A)}`, `a = ${N(-A)}, b = ${N(B)}`], hint: '右辺を展開して、両辺の係数を比べよう…', exp: `右辺 = ${ex([[1, 'x²'], [-2 * c, 'x'], [c * c, '']])} + ax ${MI} ${c}a + b = x² + (a ${MI} ${2 * c})x + (${c * c} ${MI} ${c}a + b)。係数を比べて a = ${N(A)}、b = ${N(B)}` });
    }
    if (k === 6) {
      const a = R.int(1, 4), b = R.int(1, 9), ans = sqrtStr(4 * a * b);
      const ax = (a === 1 ? '' : a) + 'x';
      return M({ tag: '相加平均と相乗平均', q: `x > 0 のとき、${ax} + ⟦${b}|x⟧ の最小値を求めなさい。`, a: ans, ch: [sqrtStr(a * b), String(a + b), sqrtStr(4 * a * b + 4), String(2 * a * b)], hint: 'A > 0, B > 0 のとき A + B ≧ 2√(AB) …', exp: `相加平均と相乗平均の関係より ${ax} + ⟦${b}|x⟧ ≧ 2√(${ax} × ⟦${b}|x⟧) = 2√${a * b}${ans === '2√' + a * b ? '' : ' = ' + ans}（等号は ${ax} = ⟦${b}|x⟧ のとき）` });
    }
    if (k === 7) {
      const vals = R.shuffle([-3, -2, -1, 1, 2, 3]); const u = vals[0], v = vals[1];
      const p = R.nz(-4, 4), q = R.int(-5, 5), A = p * u + q, B = p * v + q;
      return M({ tag: '余りの決定', q: `整式 P(x) を ${lin(1, -u)} でわると余りが ${N(A)}、${lin(1, -v)} でわると余りが ${N(B)} である。P(x) を (${lin(1, -u)})(${lin(1, -v)}) でわった余りを求めなさい。`, a: lin(p, q), ch: [lin(q, p), lin(-p, q), lin(p, -q), lin(A, B)], hint: '2次式でわった余りは1次以下。ax + b とおいて P(u), P(v) を考えよう…', exp: `余りを ax + b とおくと、P(${N(u)}) = ${ex([[u, 'a'], [1, 'b']])} = ${N(A)}、P(${N(v)}) = ${ex([[v, 'a'], [1, 'b']])} = ${N(B)}。これを解いて a = ${N(p)}、b = ${N(q)}` });
    }
    if (k === 8) {
      const vals = R.shuffle([-3, -2, -1, 1, 2, 3, 4]); const a = vals[0], b = vals[1];
      const den = `(${lin(1, -a)})(${lin(1, -b)})`;
      const fr = (num, neg) => (neg ? MI : '') + `⟦${num}|${den}⟧`;
      if (m % 2 === 0) {
        const d = a - b;
        return C({ tag: '分数式の計算', q: `次の計算をしなさい。\n⟦1|${lin(1, -a)}⟧ − ⟦1|${lin(1, -b)}⟧`, a: fr(Math.abs(d), d < 0), ch: [fr(Math.abs(d), d > 0), fr(lin(2, -a - b), false), fr('1', false)], hint: '通分して分子を計算しよう…', exp: `通分すると ⟦(${lin(1, -b)}) − (${lin(1, -a)})|${den}⟧ = ${fr(Math.abs(d), d < 0)}` });
      }
      return C({ tag: '分数式の計算', q: `次の計算をしなさい。\n⟦1|${lin(1, -a)}⟧ + ⟦1|${lin(1, -b)}⟧`, a: fr(lin(2, -a - b), false), ch: [fr(Math.abs(a - b), false), fr('2', false), fr(lin(2, a + b), false)], hint: '通分して分子を計算しよう…', exp: `通分すると ⟦(${lin(1, -b)}) + (${lin(1, -a)})|${den}⟧ = ${fr(lin(2, -a - b), false)}` });
    }
    if (m % 2 === 0) {
      const n = R.int(4, 9);
      return M({ tag: '二項係数の和', q: `${subN(n)}C₀ + ${subN(n)}C₁ + ${subN(n)}C₂ + … + ${subN(n)}C${subN(n)} の値を求めなさい。`, a: 2 ** n, ch: [2 ** n - 1, n * n, 2 ** (n + 1)], hint: '(1 + x)ⁿ の展開式で x = 1 とおくと…', exp: `(1 + 1)${sp(n)} = ${2 ** n}` });
    }
    let p, q, r, n; do { n = R.int(4, 7); p = R.int(1, n - 2); q = R.int(1, n - p - 1); r = n - p - q; } while (r < 1);
    const v = fact(n) / (fact(p) * fact(q) * fact(r));
    return M({ tag: '多項定理', q: `(a + b + c)${sp(n)} を展開したときの ${pe('a', p)}${pe('b', q)}${pe('c', r)} の係数を求めなさい。`, a: v, ch: [nCr(n, p), fact(n), fact(n) / (fact(p) * fact(q)), v * 2], hint: '係数は ⟦n!|p! q! r!⟧ だよ…', exp: `⟦${n}!|${p}! ${q}! ${r}!⟧ = ${v}` });
  });

  // 複素数と方程式
  const OMG = ['1', 'ω', 'ω²'];
  const OMS = { '00': '2', '01': MI + 'ω²', '02': MI + 'ω', '11': '2ω', '12': MI + '1', '22': '2ω²' };
  reg('h-m2-cplx', 10, 60, (k, m, R) => {
    if (k === 0) {
      const n = R.int(5, 60), v = ['1', 'i', MI + '1', MI + 'i'][n % 4];
      return C({ tag: '虚数単位の累乗', q: `i${sp(n)} の値を求めなさい。`, a: v, ch: ['1', 'i', MI + '1', MI + 'i'].filter(x => x !== v), hint: 'i² = −1、i⁴ = 1 だよ…', exp: `i⁴ = 1。${n} を 4 でわった余りは ${n % 4} なので、i${sp(n)} = ${n % 4 === 0 ? '(i⁴)' + sp(n / 4) + ' = 1' : 'i' + (n % 4 === 1 ? '' : sp(n % 4)) + ' = ' + v}` });
    }
    if (k === 1) {
      const a = R.nz(-4, 5), b = R.nz(-4, 4), c = R.nz(-4, 5), d = R.nz(-4, 4);
      if (m % 3 === 0) {
        const plus = R.chance(0.5), re = plus ? a + c : a - c, im = plus ? b + d : b - d;
        if (re === 0 && im === 0) return null;
        return M({ tag: '複素数の計算', q: `次の計算をしなさい。\n(${cx(a, b)}) ${plus ? '+' : '−'} (${cx(c, d)})`, a: cx(re, im), ch: [cx(plus ? a - c : a + c, im), cx(re, plus ? b - d : b + d), cx(-re, im)], hint: '実部どうし、虚部どうしを計算しよう…', exp: `実部 ${N(re)}、虚部 ${N(im)} より ${cx(re, im)}` });
      }
      const re = a * c - b * d, im = a * d + b * c;
      return M({ tag: '複素数の計算', q: `次の計算をしなさい。\n(${cx(a, b)})(${cx(c, d)})`, a: cx(re, im), ch: [cx(a * c + b * d, im), cx(re, a * d - b * c), cx(a * c, b * d), cx(-re, im)], hint: '展開して i² = −1 とおきかえよう…', exp: `${N(a * c)} ${a * d < 0 ? '−' : '+'} ${Math.abs(a * d)}i ${b * c < 0 ? '−' : '+'} ${Math.abs(b * c)}i ${b * d < 0 ? '−' : '+'} ${Math.abs(b * d)}i² = ${cx(re, im)}` });
    }
    if (k === 2) {
      const p = R.nz(-3, 3), q = R.nz(-3, 3), c = R.nz(-3, 3), d = R.nz(-3, 3);
      const n1 = p * c - q * d, n2 = p * d + q * c;
      if (n1 === 0 && n2 === 0) return null;
      return M({ tag: '複素数の割り算', q: `次の計算をしなさい。\n⟦${cx(n1, n2)}|${cx(c, d)}⟧`, a: cx(p, q), ch: [cx(q, p), cx(p, -q), cx(-p, q), cx(n1, n2)], hint: `分母と分子に、分母の共役な複素数 ${cx(c, -d)} をかけよう…`, exp: `分母と分子に ${cx(c, -d)} をかけると、分母は ${c * c + d * d}、分子は ${cx(p * (c * c + d * d), q * (c * c + d * d))}。よって ${cx(p, q)}` });
    }
    if (k === 3) {
      const h = R.int(-3, 3), s = R.pick([1, 2, 3, 4, 5, 8, 9]), c = h * h + s, b = 2 * h;
      const im = sqrtStr(s), ims = im === '1' ? '' : (/√/.test(im) ? im + ' ' : im);
      const root = (hh, z) => `x = ${hh === 0 ? '' : N(-hh) + ' '}± ${z}i`;
      const ans = root(h, ims);
      return C({ tag: '虚数解', q: `2次方程式 ${ex([[1, 'x²'], [b, 'x'], [c, '']])} = 0 を解きなさい。`, a: ans, ch: [root(-h, ims), `x = ${h === 0 ? '' : N(-h) + ' '}± ${im === '1' ? '1' : im}`, root(h, s === 1 ? '2' : String(s) + ' '), root(h, sqrtStr(s + 1) === '1' ? '' : sqrtStr(s + 1) + ' ')], hint: '解の公式で、√ の中が負なら i を使って表そう…', exp: `x = ${N(-h)} ± √(${N(h * h - c)}) = ${ans.slice(4)}` });
    }
    if (k === 4) {
      if (m % 3 === 2) {
        let r1, r2; do { r1 = R.int(-4, 5); r2 = R.int(-4, 5); } while (r1 === r2 || r1 + r2 === 0);
        const s = r1 + r2, p = r1 * r2;
        return M({ tag: '判別式', q: `2次方程式 x² − 2kx + ${ex([[s, 'k'], [-p, '']])} = 0 が重解をもつとき、定数 k の値を求めなさい。`, a: `k = ${N(Math.min(r1, r2))}, ${N(Math.max(r1, r2))}`, cmp: 'set', ch: [`k = ${N(-r1)}, ${N(-r2)}`, `k = ${N(s)}, ${N(p)}`, `k = ${N(r1)}`], hint: '重解 ⇔ 判別式 D = 0（D/4 = k² − (定数項)）…', exp: `⟦D|4⟧ = k² − (${ex([[s, 'k'], [-p, '']])}) = ${ex([[1, 'k²'], [-s, 'k'], [p, '']])} = (${lin(1, -r1, 'k')})(${lin(1, -r2, 'k')}) = 0 より k = ${N(r1)}, ${N(r2)}` });
      }
      const t = R.int(2, 6), c = t * t;
      if (m % 3 === 0) return M({ tag: '判別式', q: `2次方程式 x² + kx + ${c} = 0 が虚数解をもつような、定数 k の値の範囲を求めなさい。`, a: `${MI}${2 * t} < k < ${2 * t}`, ch: [`k < ${MI}${2 * t}, ${2 * t} < k`, `${MI}${t} < k < ${t}`, `${MI}${2 * t} ≦ k ≦ ${2 * t}`], hint: '虚数解 ⇔ 判別式 D < 0 …', exp: `D = k² − ${4 * c} < 0 より ${MI}${2 * t} < k < ${2 * t}` });
      return C({ tag: '判別式', q: `2次方程式 x² + kx + ${c} = 0 が異なる2つの実数解をもつような、定数 k の値の範囲を求めなさい。`, a: `k < ${MI}${2 * t}, ${2 * t} < k`, ch: [`${MI}${2 * t} < k < ${2 * t}`, `k < ${MI}${t}, ${t} < k`, `k ≦ ${MI}${2 * t}, ${2 * t} ≦ k`], hint: '異なる2つの実数解 ⇔ 判別式 D > 0 …', exp: `D = k² − ${4 * c} > 0 より k < ${MI}${2 * t}, ${2 * t} < k` });
    }
    if (k === 5) {
      const a = R.int(1, 3), b = R.nz(-7, 7), c = R.nz(-6, 6);
      const S = F(-b, a), Pp = F(c, a), base = `α + β = ${fd(-b, a)}、αβ = ${fd(c, a)}`;
      const eq = `2次方程式 ${ex([[a, 'x²'], [b, 'x'], [c, '']])} = 0 の2つの解を α, β とするとき、`;
      const t = m % 4;
      if (t === 0) return M({ tag: '解と係数の関係', q: eq + 'α + β の値を求めなさい。', a: fd(-b, a), ch: [fd(b, a), fd(c, a), fd(-c, a)], hint: 'α + β = −⟦b|a⟧ …', exp: base });
      if (t === 1) return M({ tag: '解と係数の関係', q: eq + 'αβ の値を求めなさい。', a: fd(c, a), ch: [fd(-c, a), fd(-b, a), fd(b, a)], hint: 'αβ = ⟦c|a⟧ …', exp: base });
      if (t === 2) { const n = S.n * S.n * Pp.d - 2 * Pp.n * S.d * S.d, d = S.d * S.d * Pp.d; return M({ tag: '解と係数の関係', q: eq + 'α² + β² の値を求めなさい。', a: fd(n, d), ch: [fd(S.n * S.n, S.d * S.d), fd(n + 4 * Pp.n * S.d * S.d, d), fd(-n, d)], hint: 'α² + β² = (α + β)² − 2αβ …', exp: `${base}。α² + β² = (α + β)² − 2αβ = ${fd(n, d)}` }); }
      return M({ tag: '解と係数の関係', q: eq + '⟦1|α⟧ + ⟦1|β⟧ の値を求めなさい。', a: fd(-b, c), ch: [fd(b, c), fd(c, -b), fd(-b * c, a * a)], hint: '⟦1|α⟧ + ⟦1|β⟧ = ⟦α + β|αβ⟧ …', exp: `${base}。⟦1|α⟧ + ⟦1|β⟧ = ⟦α + β|αβ⟧ = ${fd(-b, c)}` });
    }
    if (k === 6) {
      const t = m % 3; let S, Pp, two;
      if (t === 0) { let r, s; do { r = R.int(-6, 6); s = R.int(-6, 6); } while (r === s || r + s === 0 || r * s === 0); S = r + s; Pp = r * s; two = `${N(r)}, ${N(s)}`; }
      else if (t === 1) { const p = R.nz(-4, 4), q = R.pick([2, 3, 5, 6, 7]); S = 2 * p; Pp = p * p - q; two = `${N(p)} + √${q}, ${N(p)} − √${q}`; }
      else { const p = R.nz(-4, 4), q = R.int(1, 4); S = 2 * p; Pp = p * p + q * q; two = `${cx(p, q)}, ${cx(p, -q)}`; }
      const fm = (s, pp) => `${ex([[1, 'x²'], [-s, 'x'], [pp, '']])} = 0`;
      return M({ tag: '2数を解とする方程式', q: `2つの数 ${two} を解とする2次方程式を1つ求めなさい（x² の係数は 1）。`, a: fm(S, Pp), ch: [fm(-S, Pp), fm(S, -Pp), fm(Pp, S)], hint: '2数の和と積を求めて、x² −（和）x +（積）= 0 …', exp: `和 = ${N(S)}、積 = ${N(Pp)} より ${fm(S, Pp)}` });
    }
    if (k === 7) {
      if (m % 3 === 2) {
        const a = R.int(1, 3);
        const cr = a === 2 ? `${MI}1 ± √3 i` : `⟦${MI}${a} ± ${a === 1 ? '' : a}√3 i|2⟧`;
        const wr = a === 2 ? `1 ± √3 i` : `⟦${a} ± ${a === 1 ? '' : a}√3 i|2⟧`;
        return C({ tag: '高次方程式', q: `方程式 x³ = ${a ** 3} を解きなさい。`, a: `x = ${a}, ${cr}`, ch: [`x = ${a}`, `x = ${a}, ${wr}`, `x = ±${a}`, `x = ${a}, ${MI}${a} ± √3 i`], hint: `x³ − ${a ** 3} = (x − ${a})(x² + ${a === 1 ? '' : a}x + ${a * a}) と因数分解しよう…`, exp: `(x − ${a})(${ex([[1, 'x²'], [a, 'x'], [a * a, '']])}) = 0 より x = ${a}, ${cr}` });
      }
      let rs; do { rs = R.sample([-3, -2, -1, 1, 2, 3, 4], 3); } while (!rs.some(x => Math.abs(x) === 1));
      const [r1, r2, r3] = rs, s1 = r1 + r2 + r3, s2 = r1 * r2 + r2 * r3 + r3 * r1, s3 = r1 * r2 * r3;
      const srt = rs.slice().sort((x, y) => x - y), ans = `x = ${srt.map(N).join(', ')}`;
      return M({ tag: '高次方程式', q: `方程式 ${ex([[1, 'x³'], [-s1, 'x²'], [s2, 'x'], [-s3, '']])} = 0 を解きなさい。`, a: ans, cmp: 'set', ch: [`x = ${srt.map(x => N(-x)).reverse().join(', ')}`, `x = ${srt.slice(0, 2).map(N).join(', ')}`, `x = ${N(srt[0])}, ${N(srt[1])}, ${N(srt[2] + 1)}`], hint: '因数定理で、x = ±1, ±2, … を代入して 0 になるものを探そう…', exp: `(${lin(1, -srt[0])})(${lin(1, -srt[1])})(${lin(1, -srt[2])}) = 0 と因数分解できるので ${ans}` });
    }
    if (k === 8) {
      let a, b; do { a = R.int(2, 20); b = R.int(2, 20); } while (a === b);
      const ra = a % 3, rb = b % 3, key = [ra, rb].sort().join(''), v = OMS[key];
      return C({ tag: 'ω の計算', q: `ω を方程式 x³ = 1 の虚数解の1つとするとき、ω${sp(a)} + ω${sp(b)} の値を求めなさい。`, a: v, ch: Object.values(OMS).filter(x => x !== v).concat(['0']).slice(0, 5), hint: 'ω³ = 1、ω² + ω + 1 = 0 を使おう…', exp: `ω³ = 1 より ω${sp(a)} = ${OMG[ra]}、ω${sp(b)} = ${OMG[rb]}。ω² + ω + 1 = 0 も使うと ${v}` });
    }
    const b = R.int(1, 5), d = R.nz(-4, 4);
    if (m % 2 === 0) {
      let c; do { c = R.nz(-5, 5); } while ((b * c) % d !== 0);
      const a = b * c / d;
      return M({ tag: '複素数の相等', q: `(a + ${b === 1 ? '' : b}i)(${cx(c, -d)}) が実数となるような実数 a の値を求めなさい。`, a, ch: [-a, a + 1, b * c], hint: '展開して、虚部 = 0 とおこう…', exp: `展開すると (${ex([[c, 'a'], [b * d, '']])}) + (${ex([[b * c, ''], [-d, 'a']])})i。虚部 = 0 より a = ${N(a)}` });
    }
    let c; do { c = R.nz(-5, 5); } while ((b * d) % c !== 0);
    const a = -b * d / c;
    return M({ tag: '複素数の相等', q: `(a + ${b === 1 ? '' : b}i)(${cx(c, -d)}) が純虚数となるような実数 a の値を求めなさい。`, a, ch: [-a, a + 1, b * d], hint: '純虚数 ⇔ 実部 = 0（虚部 ≠ 0）…', exp: `展開すると (${ex([[c, 'a'], [b * d, '']])}) + (${ex([[b * c, ''], [-d, 'a']])})i。実部 = 0 より a = ${N(a)}（このとき虚部は 0 でない）` });
  });

  // 図形と方程式
  const LINEPAIRS = [[3, 4], [4, 3], [4, -3], [3, -4], [5, 12], [12, 5], [1, 1], [1, -1], [1, 2], [2, 1], [1, 3], [2, -1]];
  reg('h-m2-coord', 10, 60, (k, m, R) => {
    if (k === 0) {
      let x1, y1, x2, y2; do { x1 = R.int(-5, 5); y1 = R.int(-5, 5); x2 = R.int(-5, 6); y2 = R.int(-5, 6); } while (x1 === x2 && y1 === y2);
      const dx = x2 - x1, dy = y2 - y1, d2 = dx * dx + dy * dy;
      return M({ tag: '2点間の距離', q: `2点 A${pt(x1, y1)}、B${pt(x2, y2)} の間の距離を求めなさい。`, a: sqrtStr(d2), ch: [String(Math.abs(dx) + Math.abs(dy)), sqrtStr(d2 + 2), String(d2)], hint: 'AB = √{(x₂ − x₁)² + (y₂ − y₁)²} …', exp: `AB = √(${dx * dx} + ${dy * dy}) = √${d2}${sqrtStr(d2) !== '√' + d2 ? ' = ' + sqrtStr(d2) : ''}` });
    }
    if (k === 1) {
      const ext = m % 2 === 1; let mm, nn, x1, y1, x2, y2, px, py, tries = 0;
      do {
        mm = R.int(1, 4); nn = R.int(1, 4); x1 = R.int(-5, 5); y1 = R.int(-5, 5); x2 = R.int(-5, 6); y2 = R.int(-5, 6); tries++;
        const den = ext ? mm - nn : mm + nn; if (den === 0 || gcd(mm, nn) !== 1) { px = NaN; continue; }
        px = ((ext ? -nn : nn) * x1 + mm * x2) / den; py = ((ext ? -nn : nn) * y1 + mm * y2) / den;
      } while ((!Number.isInteger(px) || !Number.isInteger(py) || (x1 === x2 && y1 === y2) || (ext && mm === nn)) && tries < 200);
      const alt = [];
      const dIn = mm + nn, dEx = mm - nn;
      const ix = (nn * x1 + mm * x2) / dIn, iy = (nn * y1 + mm * y2) / dIn;
      if (ext && Number.isInteger(ix) && Number.isInteger(iy)) alt.push(pt(ix, iy));
      if (!ext && dEx && Number.isInteger((-nn * x1 + mm * x2) / dEx) && Number.isInteger((-nn * y1 + mm * y2) / dEx)) alt.push(pt((-nn * x1 + mm * x2) / dEx, (-nn * y1 + mm * y2) / dEx));
      alt.push(pt(-px, py), pt(px, -py), pt(py, px));
      const kind = ext ? '外分' : '内分';
      return M({ tag: kind + '点', q: `2点 A${pt(x1, y1)}、B${pt(x2, y2)} を結ぶ線分 AB を ${mm} : ${nn} に${kind}する点の座標を求めなさい。`, a: pt(px, py), cmp: 'xy', ch: alt, hint: ext ? `${mm} : ${nn} に外分する点は ⟦−${nn}A + ${mm}B|${mm} − ${nn}⟧ …` : `${mm} : ${nn} に内分する点は ⟦${nn}A + ${mm}B|${mm} + ${nn}⟧ …`, exp: ext ? `x = ⟦${MI}${nn} × ${P(x1)} + ${mm} × ${P(x2)}|${mm} − ${nn}⟧ = ${N(px)}、y = ⟦${MI}${nn} × ${P(y1)} + ${mm} × ${P(y2)}|${mm} − ${nn}⟧ = ${N(py)}` : `x = ⟦${nn} × ${P(x1)} + ${mm} × ${P(x2)}|${mm} + ${nn}⟧ = ${N(px)}、y = ⟦${nn} × ${P(y1)} + ${mm} × ${P(y2)}|${mm} + ${nn}⟧ = ${N(py)}` });
    }
    if (k === 2) {
      const [sn, sd] = R.pick([[1, 1], [2, 1], [3, 1], [-1, 1], [-2, 1], [-3, 1], [1, 2], [-1, 2], [3, 2]]);
      const b = R.int(-5, 5); let x1, x2; do { x1 = sd * R.int(-3, 3); x2 = sd * R.int(-3, 3); } while (x1 === x2);
      const y = x => sn * x / sd + b;
      const eq = (n, d, bb) => `y = ${rpoly([[n, d, 'x'], [bb, 1, '']])}`;
      const acc = sd === 1 ? [] : [`y = ${sn < 0 ? '-' : ''}${Math.abs(sn) === 1 ? '' : Math.abs(sn)}x/${sd}${b ? (b < 0 ? '-' : '+') + Math.abs(b) : ''}`];
      return M({ tag: '直線の方程式', q: `2点 ${pt(x1, y(x1))}、${pt(x2, y(x2))} を通る直線の方程式を求めなさい。`, a: eq(sn, sd, b), acc, ch: [eq(-sn, sd, b), eq(sn, sd, -b), eq(sd, sn, b)], hint: `傾き = ⟦y₂ − y₁|x₂ − x₁⟧ を求めて、y − y₁ = m(x − x₁) …`, exp: `傾きは ${x2 > x1 ? `⟦${N(y(x2) - y(x1))}|${x2 - x1}⟧` : `⟦${N(y(x1) - y(x2))}|${x1 - x2}⟧`} = ${fd(sn, sd)}。${eq(sn, sd, b)}` });
    }
    if (k === 3) {
      const [a, b] = pk(LINEPAIRS, m + R.int(0, 11)); const s = a * a + b * b;
      let p, q, c, v; do { p = R.int(-4, 4); q = R.int(-4, 4); c = R.int(-9, 9); v = a * p + b * q + c; } while (v === 0);
      const av = Math.abs(v), ans = isSq(s) ? fd(av, Math.sqrt(s)) : rad(av, s, s);
      return M({ tag: '点と直線の距離', q: `点 ${pt(p, q)} と直線 ${ex([[a, 'x'], [b, 'y'], [c, '']])} = 0 の距離を求めなさい。`, a: ans, ch: [String(av), fd(av, s), isSq(s) ? fd(av + 1, Math.sqrt(s)) : rad(av + 1, s, s)], hint: 'd = ⟦|ax₁ + by₁ + c||√(a² + b²)⟧ …', exp: `d = ⟦|${N(v)}||√${s}⟧ = ${ans}` });
    }
    if (k === 4) {
      const a = R.int(-4, 4), b = R.int(-4, 4), r = R.int(1, 6);
      if (m % 2 === 0) {
        const fm = (aa, bb, rr) => `${sq('x', aa)} + ${sq('y', bb)} = ${rr}`;
        return C({ tag: '円の方程式', q: `中心が点 ${pt(a, b)}、半径が ${r} の円の方程式を求めなさい。`, a: fm(a, b, r * r), ch: [fm(-a, -b, r * r), fm(a, b, r), fm(b, a, r * r), fm(-a, b, r * r)], hint: '中心 (a, b)、半径 r の円は (x − a)² + (y − b)² = r² …', exp: fm(a, b, r * r) });
      }
      const p = -2 * a, q = -2 * b, s = a * a + b * b - r * r;
      if (p === 0 && q === 0) return null;
      const fm = (x, y, rr) => `中心 ${pt(x, y)}、半径 ${rr}`;
      return C({ tag: '円の方程式', q: `円 ${ex([[1, 'x²'], [1, 'y²'], [p, 'x'], [q, 'y'], [s, '']])} = 0 の中心と半径を求めなさい。`, a: fm(a, b, r), ch: [fm(-a, -b, r), fm(a, b, r * r), fm(p, q, r), fm(b, a, r)], hint: 'x、y それぞれについて平方完成しよう…', exp: `${sq('x', a)} + ${sq('y', b)} = ${r * r} より ${fm(a, b, r)}` });
    }
    if (k === 5) {
      const [sn, sd] = R.pick([[1, 1], [2, 1], [3, 1], [-1, 1], [-2, 1], [1, 2], [-1, 3], [2, 3]]);
      const par = m % 2 === 0, p = R.int(-4, 4), q = R.int(-4, 4), c = R.int(-5, 5);
      const [tn, td] = par ? [sn, sd] : [-sd * Math.sign(sn), Math.abs(sn)];
      const bn = q * td - tn * p, bd = td, bf = F(bn, bd);
      const eq = `y = ${rpoly([[tn, td, 'x'], [bn, bd, '']])}`;
      const wrong1 = `y = ${rpoly([[par ? -sd * Math.sign(sn) : sn, par ? Math.abs(sn) : sd, 'x'], [bn, bd, '']])}`;
      const wrong2 = `y = ${rpoly([[tn, td, 'x'], [-bn, bd, '']])}`, wrong3 = `y = ${rpoly([[tn, td, 'x'], [q, 1, '']])}`;
      const o = { tag: par ? '平行な直線' : '垂直な直線', q: `点 ${pt(p, q)} を通り、直線 y = ${rpoly([[sn, sd, 'x'], [c, 1, '']])} に${par ? '平行' : '垂直'}な直線の方程式を求めなさい。`, a: eq, ch: [wrong1, wrong2, wrong3], hint: par ? '平行な直線は傾きが等しい…' : '垂直な2直線は、傾きの積が −1 …', exp: `傾きは ${fd(tn, td)}。y − ${P(q)} = ${fd(tn, td)}(x − ${P(p)}) より ${eq}` };
      return (td === 1 && bf.d === 1) ? M(o) : C(o);
    }
    if (k === 6) {
      if (m % 2 === 0) {
        const [a, b] = R.pick([[3, 4], [4, 3], [3, -4], [4, -3]]), r = R.int(1, 5), t = R.int(0, 2);
        const c = t === 0 ? 5 * r : t === 1 ? 5 * r - R.int(1, 4) : 5 * r + R.int(1, 4);
        const ans = ['1個', '2個', '0個（共有点なし）'][t];
        return C({ tag: '円と直線の位置関係', q: `円 x² + y² = ${r * r} と直線 ${ex([[a, 'x'], [b, 'y']])} = ${c} の共有点の個数を求めなさい。`, a: ans, ch: ['1個', '2個', '0個（共有点なし）', '3個'].filter(x => x !== ans), hint: '円の中心と直線の距離 d と、半径 r を比べよう…', exp: `中心 (0, 0) と直線の距離は d = ⟦${c}|5⟧、半径は ${r}。${t === 0 ? 'd = r なので接する（1個）' : t === 1 ? 'd < r なので2点で交わる（2個）' : 'd > r なので共有点はない'}` });
      }
      const s = R.int(1, 3), r = R.int(1, 4), w = 1 + s * s;
      const ans = `k = ±${rad(r, 1, w)}`;
      return C({ tag: '円の接線の条件', q: `円 x² + y² = ${r * r} と直線 y = ${s === 1 ? '' : s}x + k が接するとき、定数 k の値を求めなさい。`, a: ans, ch: [`k = ±${r}`, `k = ±${r * w}`, `k = ±${rad(r, 1, s * s)}`.replace('±' + MI, '±'), `k = ${rad(r, 1, w)}`], hint: '円の中心と直線の距離 = 半径 …', exp: `直線 ${s === 1 ? '' : s}x − y + k = 0 と原点の距離は ⟦|k||√${w}⟧。これが ${r} に等しいので |k| = ${rad(r, 1, w)}` });
    }
    if (k === 7) {
      let x1, y1; do { x1 = R.int(-4, 4); y1 = R.int(-4, 4); } while (x1 === 0 && y1 === 0);
      const r2 = x1 * x1 + y1 * y1, fm = (a, b, c) => `${ex([[a, 'x'], [b, 'y']])} = ${N(c)}`;
      const ch = [fm(y1, x1, r2), fm(x1, y1, sqrtStr(r2) === String(Math.sqrt(r2)) ? Math.sqrt(r2) : r2 * 2), fm(x1, -y1, r2), fm(-x1, -y1, r2)];
      return C({ tag: '円の接線', q: `円 x² + y² = ${r2} 上の点 ${pt(x1, y1)} における接線の方程式を求めなさい。`, a: fm(x1, y1, r2), ch, hint: '円 x² + y² = r² 上の点 (x₁, y₁) における接線は x₁x + y₁y = r² …', exp: `x₁x + y₁y = r² に x₁ = ${N(x1)}、y₁ = ${N(y1)}、r² = ${r2} を代入して ${fm(x1, y1, r2)}` });
    }
    if (k === 8) {
      let x1, y1, x2, y2, A, B, Cc; do { x1 = R.int(-4, 4); y1 = R.int(-4, 4); x2 = R.int(-4, 4); y2 = R.int(-4, 4); A = 2 * (x2 - x1); B = 2 * (y2 - y1); Cc = x2 * x2 + y2 * y2 - x1 * x1 - y1 * y1; } while (A === 0 && B === 0);
      let g = gcd(gcd(Math.abs(A), Math.abs(B)), Math.abs(Cc)) || 1; if (A < 0 || (A === 0 && B < 0)) g = -g;
      A /= g; B /= g; Cc /= g;
      const fm = (a, b, c) => `${ex([[a, 'x'], [b, 'y']])} = ${N(c)}`;
      return C({ tag: '軌跡', q: `2点 A${pt(x1, y1)}、B${pt(x2, y2)} から等しい距離にある点 P の軌跡の方程式を求めなさい。`, a: fm(A, B, Cc), ch: [fm(A, B, -Cc), fm(B, A, Cc), fm(A, -B, Cc), fm(-B, A, Cc)], hint: 'P(x, y) として AP² = BP² を整理しよう（線分 AB の垂直二等分線）…', exp: `AP² = BP² を整理すると ${fm(A, B, Cc)}（線分 AB の垂直二等分線）` });
    }
    const p = R.int(1, 5), q = R.int(1, 5), [u, v] = pk([[1, 1], [3, 2], [2, 3], [4, 3], [3, 4]], m + R.int(0, 4));
    const obj = ex([[u, 'x'], [v, 'y']]), ans = u * p + v * q;
    return M({ tag: '領域と最大・最小', q: `x、y が4つの不等式 x ≧ 0、y ≧ 0、x + 2y ≦ ${p + 2 * q}、2x + y ≦ ${2 * p + q} を満たすとき、${obj} の最大値を求めなさい。`, a: ans, ch: [fd(u * (2 * p + q), 2), fd(v * (p + 2 * q), 2), u * p + v * q + 1], hint: '領域の頂点での値を調べよう…（2直線の交点がカギ）', exp: `領域は4点 (0, 0)、(${fd(2 * p + q, 2)}, 0)、(${p}, ${q})、(0, ${fd(p + 2 * q, 2)}) を頂点とする四角形。${obj} = k が点 (${p}, ${q}) を通るとき最大で ${ans}` });
  });

  // 三角関数
  const SINV = { 0: '0', 30: '⟦1|2⟧', 45: '⟦√2|2⟧', 60: '⟦√3|2⟧', 90: '1', 120: '⟦√3|2⟧', 135: '⟦√2|2⟧', 150: '⟦1|2⟧', 180: '0', 210: MI + '⟦1|2⟧', 225: MI + '⟦√2|2⟧', 240: MI + '⟦√3|2⟧', 270: MI + '1', 300: MI + '⟦√3|2⟧', 315: MI + '⟦√2|2⟧', 330: MI + '⟦1|2⟧' };
  const TANV = { 0: '0', 30: '⟦1|√3⟧', 45: '1', 60: '√3', 120: MI + '√3', 135: MI + '1', 150: MI + '⟦1|√3⟧', 180: '0', 210: '⟦1|√3⟧', 225: '1', 240: '√3', 300: MI + '√3', 315: MI + '1', 330: MI + '⟦1|√3⟧' };
  const TRV = fn => { const o = {}; Object.keys(SINV).forEach(d => { d = +d; if (fn === 'sin') o[d] = SINV[d]; else if (fn === 'cos') o[d] = SINV[(d + 90) % 360]; else if (d in TANV) o[d] = TANV[d]; }); return o; };
  const VSC = H.uniq(Object.values(SINV)), VT = H.uniq(Object.values(TANV));
  const ADD = [
    ['sin', 75, '⟦√6 + √2|4⟧', 'sin(45° + 30°) = sin 45° cos 30° + cos 45° sin 30°'],
    ['cos', 75, '⟦√6 − √2|4⟧', 'cos(45° + 30°) = cos 45° cos 30° − sin 45° sin 30°'],
    ['sin', 15, '⟦√6 − √2|4⟧', 'sin(45° − 30°) = sin 45° cos 30° − cos 45° sin 30°'],
    ['cos', 15, '⟦√6 + √2|4⟧', 'cos(45° − 30°) = cos 45° cos 30° + sin 45° sin 30°'],
    ['sin', 105, '⟦√6 + √2|4⟧', 'sin(60° + 45°) = sin 60° cos 45° + cos 60° sin 45°'],
    ['cos', 105, '⟦√2 − √6|4⟧', 'cos(60° + 45°) = cos 60° cos 45° − sin 60° sin 45°'],
    ['tan', 75, '2 + √3', 'tan(45° + 30°) = ⟦tan 45° + tan 30°|1 − tan 45° tan 30°⟧'],
    ['tan', 15, '2 − √3', 'tan(45° − 30°) = ⟦tan 45° − tan 30°|1 + tan 45° tan 30°⟧'],
    ['sin', 165, '⟦√6 − √2|4⟧', 'sin(120° + 45°) = sin 120° cos 45° + cos 120° sin 45°'],
    ['cos', 165, MI + '⟦√6 + √2|4⟧', 'cos(120° + 45°) = cos 120° cos 45° − sin 120° sin 45°']
  ];
  const ADDV = ['⟦√6 + √2|4⟧', '⟦√6 − √2|4⟧', '⟦√2 − √6|4⟧', MI + '⟦√6 + √2|4⟧', '⟦√3 + 1|2⟧', '⟦√3 − 1|2⟧'];
  const ADDT = ['2 + √3', '2 − √3', MI + '2 − √3', '√3 − 2', '1 + √3', '⟦√3 + 1|2⟧'];
  const TRIP = [[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [8, 15, 17], [15, 8, 17]];
  const GOU = [['√3 sin θ + cos θ', 2, '', 30], ['sin θ + cos θ', '√2', '', 45], ['sin θ − cos θ', '√2', '', -45], ['sin θ + √3 cos θ', 2, '', 60], ['sin θ − √3 cos θ', 2, '', -60], ['√3 sin θ − cos θ', 2, '', -30], [MI + 'sin θ + cos θ', '√2', '', 135], [MI + '√3 sin θ + cos θ', 2, '', 150], [MI + 'sin θ − √3 cos θ', 2, '', -120]];
  const gform = (r, deg) => `${r} sin(θ ${deg < 0 ? '−' : '+'} ${pf(Math.abs(deg), 180)})`;
  const TINEQ = [
    ['sin θ > ⟦1|2⟧', '⟦π|6⟧ < θ < ⟦5π|6⟧'], ['sin θ < ⟦1|2⟧', '0 ≦ θ < ⟦π|6⟧, ⟦5π|6⟧ < θ < 2π'], ['cos θ > ⟦1|2⟧', '0 ≦ θ < ⟦π|3⟧, ⟦5π|3⟧ < θ < 2π'],
    ['cos θ ≦ ' + MI + '⟦1|2⟧', '⟦2π|3⟧ ≦ θ ≦ ⟦4π|3⟧'], ['sin θ ≧ ⟦√2|2⟧', '⟦π|4⟧ ≦ θ ≦ ⟦3π|4⟧'], ['sin θ < 0', 'π < θ < 2π'], ['cos θ < 0', '⟦π|2⟧ < θ < ⟦3π|2⟧'],
    ['sin θ ≦ ' + MI + '⟦√3|2⟧', '⟦4π|3⟧ ≦ θ ≦ ⟦5π|3⟧'], ['cos θ ≧ ⟦√3|2⟧', '0 ≦ θ ≦ ⟦π|6⟧, ⟦11π|6⟧ ≦ θ < 2π'], ['tan θ > 1', '⟦π|4⟧ < θ < ⟦π|2⟧, ⟦5π|4⟧ < θ < ⟦3π|2⟧']
  ];
  reg('h-m2-trig', 10, 60, (k, m, R) => {
    if (k === 0) {
      const deg = R.pick([15, 18, 30, 36, 45, 60, 72, 75, 90, 105, 120, 135, 150, 210, 225, 240, 270, 300, 315, 330]);
      if (m % 2 === 0) return M({ tag: '弧度法', q: `${deg}° を弧度法で表しなさい。`, a: pf(deg, 180), acc: pacc(deg, 180), ch: [pf(deg, 360), pf(deg * 2, 180), pf(180, deg), pf(deg + 30, 180)], hint: '180° = π ラジアン …', exp: `${deg}° = ${deg} × ⟦π|180⟧ = ${pf(deg, 180)}` });
      return M({ tag: '弧度法', q: `${pf(deg, 180)} を度数法で表しなさい。`, a: `${deg}°`, ch: [`${deg * 2}°`, `${N(180 - deg)}°`, `${deg + 30}°`], hint: 'π ラジアン = 180° …', exp: `${pf(deg, 180)} = ${pf(deg, 180).replace('π', '')}${/⟦/.test(pf(deg, 180)) ? '' : ''} × 180° = ${deg}°`.replace(/= [^=]* × 180°/, `= ${fd(deg, 180)} × 180°`) });
    }
    if (k === 1) {
      const fn = R.pick(['sin', 'cos', 'tan']), tb = TRV(fn), d = +R.pick(Object.keys(tb)), j = R.pick([0, 0, 1, -1]);
      const th = pf(d + 360 * j, 180), v = tb[d], pool = fn === 'tan' ? VT : VSC;
      return C({ tag: '三角関数の値', q: `${fn} ${th === '0' ? '0' : th.startsWith(MI) ? '(' + th + ')' : th} の値を求めなさい。`, a: v, ch: R.shuffle(pool.filter(x => x !== v)).slice(0, 5), hint: '単位円で、動径の位置を考えよう…', exp: `${th} の動径は ${d}° の動径と同じ。${fn} ${d}° = ${v}` });
    }
    if (k === 2) {
      if (m % 2 === 0) {
        const [fn, deg, v, how] = ADD[R.int(0, ADD.length - 1)];
        return C({ tag: '加法定理', q: `加法定理を使って、${fn} ${deg}° の値を求めなさい。`, a: v, ch: R.shuffle((fn === 'tan' ? ADDT : ADDV).filter(x => x !== v)).slice(0, 4), hint: '75° = 45° + 30° のように、知っている角の和や差に分けよう…', exp: `${how} = ${v}` });
      }
      const [a1, a2, c1] = R.pick(TRIP); let b1, b2, c2; do { [b1, b2, c2] = R.pick(TRIP); } while (b1 === a1 && c2 === c1); const t = R.int(0, 3);
      const nm = ['sin(α + β)', 'cos(α + β)', 'sin(α − β)', 'cos(α − β)'][t];
      const num = [a1 * b2 + a2 * b1, a2 * b2 - a1 * b1, a1 * b2 - a2 * b1, a2 * b2 + a1 * b1][t], den = c1 * c2;
      const form = ['sin α cos β + cos α sin β', 'cos α cos β − sin α sin β', 'sin α cos β − cos α sin β', 'cos α cos β + sin α sin β'][t];
      const wrongs = [a1 * b2 + a2 * b1, a2 * b2 - a1 * b1, a1 * b2 - a2 * b1, a2 * b2 + a1 * b1].filter(x => x !== num).map(x => fd(x, den));
      return M({ tag: '加法定理', q: `0 < α < ⟦π|2⟧、0 < β < ⟦π|2⟧ で、sin α = ${fd(a1, c1)}、cos β = ${fd(b2, c2)} のとき、${nm} の値を求めなさい。`, a: fd(num, den), ch: wrongs, hint: `${nm} = ${form} …`, exp: `cos α = ${fd(a2, c1)}、sin β = ${fd(b1, c2)}。${nm} = ${form} = ${fd(num, den)}` });
    }
    if (k === 3) {
      const [y, x, r] = R.pick(TRIP), obt = m % 3 === 2, cx_ = obt ? -x : x, t = R.int(0, 2);
      const rng = obt ? '⟦π|2⟧ < α < π' : '0 < α < ⟦π|2⟧';
      const vals = [fd(2 * y * cx_, r * r), fd(cx_ * cx_ - y * y, r * r), fd(2 * y * cx_, cx_ * cx_ - y * y)];
      const nm = ['sin 2α', 'cos 2α', 'tan 2α'][t];
      const form = ['2 sin α cos α', 'cos²α − sin²α', '⟦2 tan α|1 − tan²α⟧'][t];
      if (t === 2 && cx_ * cx_ === y * y) return null;
      return M({ tag: '2倍角の公式', q: `${rng} で sin α = ${fd(y, r)} のとき、${nm} の値を求めなさい。`, a: vals[t], ch: vals.filter((_, j) => j !== t).concat([fd(-2 * y * cx_, r * r), fd(2 * y, r)]), hint: `${nm} = ${form} …`, exp: `cos α = ${fd(cx_, r)}。${nm} = ${form} = ${vals[t]}` });
    }
    if (k === 4) {
      if (m % 2 === 0) {
        let a, b; do { a = R.nz(-5, 5); b = R.nz(-5, 5); } while (Math.abs(a) === Math.abs(b) && R.chance(0.5));
        const mx = m % 4 === 0, s2 = a * a + b * b, v = sqrtStr(s2);
        return M({ tag: '三角関数の合成', q: `関数 y = ${ex([[a, 'sin θ'], [b, 'cos θ']])} の${mx ? '最大値' : '最小値'}を求めなさい。`, a: mx ? v : MI + v, ch: [mx ? MI + v : v, String(Math.abs(a) + Math.abs(b)), mx ? String(s2) : MI + s2], hint: 'a sin θ + b cos θ = √(a² + b²) sin(θ + α) と合成しよう…', exp: `y = √${s2} sin(θ + α) と合成できるので、${mx ? '最大値は ' + v : '最小値は ' + MI + v}` });
      }
      const [ex_, r, , deg] = pk(GOU, m + R.int(0, 8)), ans = gform(r, deg);
      const wr = [gform(r, -deg), gform(r === 2 ? '√2' : 2, deg), gform(r, deg > 0 ? 90 - deg : -90 - deg), gform(r, deg + (deg > 0 ? -15 : 15) * 2)];
      return C({ tag: '三角関数の合成', q: `${ex_} を r sin(θ + α) の形に変形しなさい（r > 0、−π < α ≦ π）。`, a: ans, ch: wr, hint: 'r = √(a² + b²)。点 (a, b) の偏角が α …', exp: `r = ${r}、α = ${pf(deg, 180)} より ${ans}` });
    }
    if (k === 5) {
      const fn = R.pick(['sin', 'cos', 'tan']), tb = TRV(fn);
      const vals = H.uniq(Object.values(tb)).filter(v => Object.keys(tb).filter(d => tb[d] === v).length === 2);
      const v = R.pick(vals), sols = Object.keys(tb).filter(d => tb[d] === v).map(Number).sort((x, y) => x - y);
      const fmS = ds => `θ = ${ds.map(d => pf(d, 180)).join(', ')}`;
      const other = R.pick(vals.filter(x => x !== v)), so = Object.keys(tb).filter(d => tb[d] === other).map(Number).sort((x, y) => x - y);
      const neg = v.startsWith(MI) ? v.slice(1) : MI + v, sn = Object.keys(tb).filter(d => tb[d] === neg).map(Number).sort((x, y) => x - y);
      const ch = [fmS(so), fmS([sols[0]]), sn.length ? fmS(sn) : fmS(sols.map(d => (d + 90) % 360).sort((x, y) => x - y))];
      return C({ tag: '三角方程式', q: `0 ≦ θ < 2π のとき、方程式 ${fn} θ = ${v} を解きなさい。`, a: fmS(sols), ch, hint: '単位円をかいて、条件に合う動径を2つ探そう…', exp: `単位円より ${fmS(sols)}` });
    }
    if (k === 6) {
      const fn = R.pick(['sin', 'cos', 'tan']), kk = R.int(2, 6), amp = R.pick([1, 2, 3]);
      const per = fn === 'tan' ? [1, kk] : [2, kk];
      return M({ tag: '周期', q: `関数 y = ${amp === 1 ? '' : amp + ' '}${fn} ${kk}θ の正の周期のうち最小のものを求めなさい。`, a: pf(per[0], per[1]), acc: pacc(per[0], per[1]), ch: [pf(per[0] * 2, per[1]), pf(per[0] * kk, 1), pf(per[0], per[1] * 2), pf(2 * amp, kk)], hint: fn === 'tan' ? 'tan θ の周期は π。tan kθ の周期は ⟦π|k⟧ …' : `${fn} θ の周期は 2π。${fn} kθ の周期は ⟦2π|k⟧ …`, exp: `周期は ${fn === 'tan' ? '⟦π|' + kk + '⟧' : '⟦2π|' + kk + '⟧'} = ${pf(per[0], per[1])}` });
    }
    if (k === 7) {
      const q = R.int(2, 5); let p; do { p = R.nz(-q + 1, q - 1); } while (gcd(Math.abs(p), q) !== 1);
      const sn = p * p - q * q, sd = 2 * q * q;
      if (m % 2 === 0) return M({ tag: '三角関数の式の値', q: `sin θ + cos θ = ${fd(p, q)} のとき、sin θ cos θ の値を求めなさい。`, a: fd(sn, sd), ch: [fd(p * p, q * q), fd(-sn, sd), fd(p * p + q * q, sd)], hint: '両辺を2乗して、sin²θ + cos²θ = 1 を使おう…', exp: `両辺を2乗すると 1 + 2 sin θ cos θ = ${fd(p * p, q * q)}。sin θ cos θ = ${fd(sn, sd)}` });
      const s = F(sn, sd), vn = p * (s.d - s.n), vd = q * s.d;
      return M({ tag: '三角関数の式の値', q: `sin θ + cos θ = ${fd(p, q)} のとき、sin³θ + cos³θ の値を求めなさい。`, a: fd(vn, vd), ch: [fd(p * p * p, q * q * q), fd(p * (s.d + s.n), vd), fd(-vn, vd)], hint: 'sin³θ + cos³θ = (sin θ + cos θ)(1 − sin θ cos θ) …', exp: `sin θ cos θ = ${fd(sn, sd)}。sin³θ + cos³θ = ${fd(p, q)} × (1 ${sn < 0 ? '+' : '−'} ${fd(Math.abs(sn), sd)}) = ${fd(vn, vd)}` });
    }
    if (k === 8) {
      const q = R.int(2, 5); let p; do { p = R.nz(-q + 1, q - 1); } while (gcd(Math.abs(p), q) !== 1);
      const t = m % 3;
      if (t === 0) return M({ tag: '2倍角・半角の公式', q: `cos θ = ${fd(p, q)} のとき、cos 2θ の値を求めなさい。`, a: fd(2 * p * p - q * q, q * q), ch: [fd(2 * p, q), fd(q * q - 2 * p * p, q * q), fd(p * p, q * q)], hint: 'cos 2θ = 2cos²θ − 1 …', exp: `cos 2θ = 2 × ${fd(p * p, q * q)} − 1 = ${fd(2 * p * p - q * q, q * q)}` });
      if (t === 1) return M({ tag: '2倍角・半角の公式', q: `sin θ = ${fd(p, q)} のとき、cos 2θ の値を求めなさい。`, a: fd(q * q - 2 * p * p, q * q), ch: [fd(2 * p * p - q * q, q * q), fd(2 * p, q), fd(q * q - p * p, q * q)], hint: 'cos 2θ = 1 − 2sin²θ …', exp: `cos 2θ = 1 − 2 × ${fd(p * p, q * q)} = ${fd(q * q - 2 * p * p, q * q)}` });
      return M({ tag: '2倍角・半角の公式', q: `cos θ = ${fd(p, q)} のとき、sin²⟦θ|2⟧ の値を求めなさい。`, a: fd(q - p, 2 * q), ch: [fd(q + p, 2 * q), fd(q - p, q), fd(p * p, q * q)], hint: 'sin²⟦θ|2⟧ = ⟦1 − cos θ|2⟧ …', exp: `sin²⟦θ|2⟧ = ⟦1 − cos θ|2⟧ = ${fd(q - p, 2 * q)}` });
    }
    const it = TINEQ[R.int(0, TINEQ.length - 1)];
    return C({ tag: '三角不等式', q: `0 ≦ θ < 2π のとき、不等式 ${it[0]} を解きなさい。`, a: it[1], ch: R.shuffle(TINEQ.filter(x => x[1] !== it[1]).map(x => x[1])).slice(0, 3), hint: '単位円で、まず等号が成り立つ θ を求めよう…', exp: `単位円より ${it[1]}` });
  });

  // 指数関数・対数関数
  const DIGL = { 2: 0.3010, 3: 0.4771, 6: 0.7782, 5: 0.6990 };
  const CMP = [
    [['√2', '∛4', '⁴√8'], '√2 < ∛4 < ⁴√8'], [['√3', '∛9', '⁴√27'], '√3 < ∛9 < ⁴√27'], [['log₂ 3', 'log₄ 8', '1'], '1 < log₄ 8 < log₂ 3'],
    [['2³⁰', '3²⁰', '10⁹'], '10⁹ < 2³⁰ < 3²⁰'], [['(⟦1|2⟧)⁻³', '4', '√32'], '4 < √32 < (⟦1|2⟧)⁻³'], [['log₃ 5', '⟦3|2⟧', 'log₉ 20'], 'log₉ 20 < log₃ 5 < ⟦3|2⟧'],
    [['⁶√6', '√2', '∛3'], '⁶√6 < √2 < ∛3'], [['0.5²', '0.5⁻¹', '0.5⁰'], '0.5² < 0.5⁰ < 0.5⁻¹']
  ];
  reg('h-m2-exp', 10, 60, (k, m, R) => {
    if (k === 0) {
      const [c, q] = R.pick([[2, 2], [3, 2], [4, 2], [5, 2], [6, 2], [7, 2], [2, 3], [3, 3], [4, 3], [5, 3], [2, 4], [3, 4]]);
      let p; do { p = R.nz(-3, 3); } while (p % q === 0);
      const base = c ** q, val = p > 0 ? String(c ** p) : fd(1, c ** -p);
      const ex_ = p < 0 ? `(${MI}⟦${-p}|${q}⟧)` : `⟦${p}|${q}⟧`;
      return M({ tag: '指数の計算', q: `${base} の ${ex_} 乗の値を求めなさい。`, a: val, ch: [p > 0 ? fd(1, c ** p) : String(c ** -p), String(c ** (Math.abs(p) + 1)), fd(base * p, q).replace(/^[−-]/, ''), String(c * Math.abs(p))], hint: `${base} = ${c}${sp(q)} と表してから、指数法則を使おう…`, exp: `${base} = ${c}${sp(q)} より、${c}${sp(q)} の ${ex_} 乗 = ${c}${sp(N(p))} = ${val}` });
    }
    if (k === 1) {
      const four = m % 3 === 2, e = four ? 4 : 3, c = four ? R.int(2, 3) : R.int(2, 6), tot = c ** e;
      const divs = []; for (let d = 2; d < tot; d++) if (tot % d === 0 && Math.round(d ** (1 / e)) ** e !== d && Math.round((tot / d) ** (1 / e)) ** e !== tot / d) divs.push(d);
      if (!divs.length) return null;
      const a = R.pick(divs), b = tot / a, rt = four ? '⁴√' : '∛';
      return M({ tag: '累乗根', q: `${rt}${a} × ${rt}${b} を計算しなさい。`, a: c, ch: [c * c, a + b, c + 1], hint: `${rt}a × ${rt}b = ${rt}(ab) …`, exp: `${rt}${a} × ${rt}${b} = ${rt}${tot} = ${rt}(${c}${sp(e)}) = ${c}` });
    }
    if (k === 2) {
      const p = R.pick([2, 3, 5]), lim = { 2: 9, 3: 6, 5: 4 }[p], u = R.int(1, p === 5 ? 2 : 3);
      let v; do { v = R.int(-3, lim); } while (v === 0 || v === u);
      const xs = v > 0 ? String(p ** v) : `⟦1|${p ** -v}⟧`;
      return M({ tag: '対数の値', q: `log${sb(p ** u)} ${xs} の値を求めなさい。`, a: fd(v, u), ch: [fd(u, v), String(v), fd(-v, u), String(p ** v / u)], hint: `log_a M = p ⇔ aᵖ = M。${p ** u} と ${v > 0 ? p ** v : p ** -v} を ${p} の累乗で表そう…`, exp: `${u === 1 ? '' : `${p ** u} = ${pe(String(p), u)}、`}${xs} = ${p}${sp(N(v))} より、値は ${fd(v, u)}` });
    }
    if (k === 3) {
      const t = m % 3;
      if (t === 0) {
        const a = R.pick([6, 10, 12, 15, 14, 20]), kk = R.pick([2, 3]), tot = a ** kk;
        const isPow = x => { let y = x; while (y % a === 0) y /= a; return y === 1; };
        const divs = []; for (let d = 2; d * d <= tot * 4 && d < tot; d++) if (tot % d === 0 && !isPow(d) && !isPow(tot / d) && tot / d <= 1000 && d < tot / d) divs.push(d);
        if (!divs.length) return null;
        const x = R.pick(divs), y = tot / x;
        return M({ tag: '対数の計算', q: `log${sb(a)} ${x} + log${sb(a)} ${y} を計算しなさい。`, a: kk, ch: [kk + 1, x + y, kk * 2], hint: 'log_a M + log_a N = log_a MN …', exp: `log${sb(a)} (${x} × ${y}) = log${sb(a)} ${tot} = ${kk}` });
      }
      if (t === 1) {
        const a = R.pick([2, 3, 5]), x = R.pick([3, 5, 6, 7, 10, 11].filter(v => v % a !== 0 || v === 6 && a !== 2 && a !== 3)), kk = R.int(1, 3);
        if (a ** kk * x > 600) return null;
        return M({ tag: '対数の計算', q: `log${sb(a)} ${a ** kk * x} − log${sb(a)} ${x} を計算しなさい。`, a: kk, ch: [kk + 1, a ** kk, kk * x], hint: 'log_a M − log_a N = log_a ⟦M|N⟧ …', exp: `log${sb(a)} ⟦${a ** kk * x}|${x}⟧ = log${sb(a)} ${a ** kk} = ${kk}` });
      }
      const a = R.pick([2, 3, 5]), mm = R.pick([2, 3]); let tt; do { tt = R.pick([2, 3, 5, 7]); } while (tt === a);
      if ((a * tt) ** 1 > 50 || tt ** mm > 400) return null;
      return M({ tag: '対数の計算', q: `${mm} log${sb(a)} ${a * tt} − log${sb(a)} ${tt ** mm} を計算しなさい。`, a: mm, ch: [mm + 1, mm * 2, a], hint: 'k log_a M = log_a Mᵏ にまとめよう…', exp: `log${sb(a)} ${a * tt}${sp(mm)} − log${sb(a)} ${tt ** mm} = log${sb(a)} ⟦${(a * tt) ** mm}|${tt ** mm}⟧ = log${sb(a)} ${a ** mm} = ${mm}` });
    }
    if (k === 4) {
      const [a, b] = R.sample([2, 3, 5], 2);
      if (m % 2 === 0) {
        const mm = R.int(1, a === 5 || b === 5 ? 2 : 3), nn = R.int(1, a === 5 || b === 5 ? 2 : 3);
        if (mm === 1 && nn === 1) return null;
        return M({ tag: '底の変換', q: `log${sb(a)} ${b ** mm} × log${sb(b)} ${a ** nn} を計算しなさい。`, a: mm * nn, ch: [mm + nn, fd(mm, nn), mm * nn + 1], hint: 'log_a b = ⟦log_c b|log_c a⟧ で底をそろえよう…', exp: `⟦${mm === 1 ? '' : mm + ' '}log ${b}|log ${a}⟧ × ⟦${nn === 1 ? '' : nn + ' '}log ${a}|log ${b}⟧ = ${mm * nn}` });
      }
      const u = R.int(0, 3), v = R.int(1, 2); if (u === 0 && v === 1) return null;
      const x = a ** u * b ** v; if (x > 600) return null;
      return M({ tag: '対数の計算', q: `log${sb(a)} ${b} = t とするとき、log${sb(a)} ${x} を t を使って表しなさい。`, a: ex([[v, 't'], [u, '']]), ch: [ex([[u, 't'], [v, '']]), ex([[v + u, 't']]), ex([[v, 't'], [u + 1, '']])], hint: `${x} = ${[u ? pe(String(a), u) : '', pe(String(b), v)].filter(Boolean).join(' × ')} と分けよう…`, exp: `${x} = ${[u ? pe(String(a), u) : '', pe(String(b), v)].filter(Boolean).join(' × ')} より log${sb(a)} ${x} = ${u ? u + ' + ' : ''}${v === 1 ? '' : v + ' '}log${sb(a)} ${b} = ${ex([[v, 't'], [u, '']])}` });
    }
    if (k === 5) {
      if (m % 3 === 2) {
        const u = R.int(1, 3), A = 2 ** u, b = R.int(1, 4), co = b - A, cst = -A * b;
        const mid = co === 0 ? '' : `${co < 0 ? ' − ' : ' + '}${Math.abs(co) === 1 ? '' : Math.abs(co) + '·'}2ˣ`;
        return M({ tag: '指数方程式', q: `方程式 4ˣ${mid} ${cst < 0 ? '−' : '+'} ${Math.abs(cst)} = 0 を解きなさい。`, a: `x = ${u}`, ch: [`x = ${A}`, `x = ${u + 1}`, `x = ${u}, ${MI}${b}`], hint: '2ˣ = t（t > 0）とおくと、t の2次方程式になる…', exp: `2ˣ = t とおくと t² ${co === 0 ? '' : (co < 0 ? '− ' : '+ ') + (Math.abs(co) === 1 ? '' : Math.abs(co)) + 't '}− ${A * b} = 0、(t − ${A})(t + ${b}) = 0。t > 0 より t = ${A}、x = ${u}` });
      }
      const r = R.pick([2, 3, 5]), u = R.int(1, r === 5 ? 2 : 3), c = R.int(-2, 2);
      let w; do { w = R.int(-3, r === 2 ? 7 : 4); } while (w === 0);
      const B = r ** u, T = w > 0 ? String(r ** w) : `⟦1|${r ** -w}⟧`;
      const exs = 'x' + (c === 0 ? '' : (c > 0 ? '+' : '−') + Math.abs(c));
      const xv = F(w - u * c, u);
      return M({ tag: '指数方程式', q: `方程式 ${B}${sp(exs)} = ${T} を解きなさい。`, a: `x = ${fd(xv.n, xv.d)}`, ch: [`x = ${fd(w + u * c, u)}`, `x = ${fd(w, u)}`, `x = ${fd(-(w - u * c), u)}`], hint: `両辺を ${r} の累乗で表して、指数を比べよう…`, exp: `${pe(String(r), u)}${u === 1 ? '' : ''} の (${exs}) 乗 = ${r}${sp(N(w))} より ${u === 1 ? '' : u}(${lin(1, c)}) = ${N(w)}。x = ${fd(xv.n, xv.d)}` });
    }
    if (k === 6) {
      if (m % 2 === 0) {
        const a = R.pick([2, 3, 5]), kk = R.int(1, a === 2 ? 5 : 3), c = R.nz(-5, 5);
        return M({ tag: '対数方程式', q: `方程式 log${sb(a)} (${lin(1, c)}) = ${kk} を解きなさい。`, a: `x = ${N(a ** kk - c)}`, ch: [`x = ${N(a ** kk + c)}`, `x = ${N(a * kk - c)}`, `x = ${N(kk ** a - c)}`], hint: 'log_a M = k ⇔ M = aᵏ …（真数 > 0 も確認）', exp: `${lin(1, c)} = ${a}${sp(kk)} = ${a ** kk} より x = ${N(a ** kk - c)}（真数は正なので適する）` });
      }
      const [a, kk] = R.pick([[2, 2], [2, 3], [2, 4], [3, 2], [3, 3], [2, 5], [5, 2]]), tot = a ** kk;
      const opts = []; for (let r = 2; r <= tot; r++) if (tot % r === 0 && r - tot / r > 0) opts.push(r);
      if (!opts.length) return null;
      const r = R.pick(opts), s = tot / r, d = r - s;
      return M({ tag: '対数方程式', q: `方程式 log${sb(a)} x + log${sb(a)} (x − ${d}) = ${kk} を解きなさい。`, a: `x = ${r}`, ch: [`x = ${r}, ${MI}${s}`, `x = ${MI}${s}`, `x = ${r + 1}`], hint: '真数条件を確認してから、左辺を1つの log にまとめよう…', exp: `真数条件より x > ${d}。x(x − ${d}) = ${tot} より (x − ${r})(x + ${s}) = 0。x > ${d} より x = ${r}` });
    }
    if (k === 7) {
      const [items, ans] = CMP[R.int(0, CMP.length - 1)];
      const perms = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]].map(p => p.map(j => items[j]).join(' < ')).filter(s => s !== ans);
      return C({ tag: '大小比較', q: `${items.join('、')} を小さい順に並べなさい。`, a: ans, ch: R.shuffle(perms).slice(0, 3), hint: '底をそろえて指数を比べる、または累乗して比べよう…', exp: `比べると ${ans}` });
    }
    if (k === 8) {
      const b = R.pick([2, 3, 2, 3, 6]), L = DIGL[b]; let n, f, real;
      for (let t = 0; t < 30; t++) { n = R.int(15, 60); const pw = (BigInt(b) ** BigInt(n)).toString(); real = pw.length; f = Math.floor(n * L); if (f + 1 === real && Math.abs(n * L - Math.round(n * L)) > 0.02) break; real = 0; }
      if (!real) return null;
      const lg = b === 6 ? 'log₁₀ 2 = 0.3010、log₁₀ 3 = 0.4771' : `log₁₀ ${b} = ${L.toFixed(4)}`;
      if (m % 2 === 0) return M({ tag: '桁数', q: `${b}${sp(n)} は何桁の整数か。ただし、${lg} とする。`, a: real, ch: [real - 1, real + 1, f + 2], hint: `log₁₀ ${b}${sp(n)} を計算して、10ᵏ ≦ N < 10ᵏ⁺¹ の形にしよう…`, exp: `log₁₀ ${b}${sp(n)} = ${n} × ${L.toFixed(4)} = ${(n * L).toFixed(4)}。10${sp(f)} ≦ ${b}${sp(n)} < 10${sp(f + 1)} より ${real} 桁` });
      return M({ tag: '小数首位', q: `(⟦1|${b}⟧)${sp(n)} を小数で表すと、小数第何位に初めて 0 でない数字が現れるか。ただし、${lg} とする。`, a: real, ch: [real - 1, real + 1, f + 2], hint: `log₁₀ (⟦1|${b}⟧)${sp(n)} = −${n} log₁₀ ${b} …`, exp: `log₁₀ (⟦1|${b}⟧)${sp(n)} = ${MI}${(n * L).toFixed(4)}。10${sp(N(-(f + 1)))} ≦ (⟦1|${b}⟧)${sp(n)} < 10${sp(N(-f))} より 小数第 ${real} 位` });
    }
    if (m % 2 === 0) {
      const r = R.pick([2, 3]), u = R.int(1, 2), inv = R.chance(0.5); let w; do { w = R.int(-3, r === 2 ? 6 : 4); } while (w === 0);
      const gt = R.chance(0.5), Bs = inv ? `(⟦1|${r ** u}⟧)` : String(r ** u), T = w > 0 ? String(r ** w) : `⟦1|${r ** -w}⟧`;
      const flip = inv, op = (gt !== flip) ? '>' : '<', v = fd(inv ? -w : w, u), opp = op === '>' ? '<' : '>';
      return M({ tag: '指数不等式', q: `不等式 ${Bs}ˣ ${gt ? '>' : '<'} ${T} を解きなさい。`, a: `x ${op} ${v}`, ch: [`x ${opp} ${v}`, `x ${op} ${fd(inv ? w : -w, u)}`, `x ${opp} ${fd(inv ? w : -w, u)}`], hint: inv ? '底が 1 より小さいときは、不等号の向きが逆になる…' : '底が 1 より大きいので、指数の大小と同じ向き…', exp: `両辺を ${r} の累乗で表すと ${r} の ${inv ? MI : ''}${u === 1 ? '' : u}x 乗 ${gt ? '>' : '<'} ${r}${sp(N(w))}。${inv ? MI : ''}${u === 1 ? '' : u}x ${gt ? '>' : '<'} ${N(w)} より x ${op} ${v}` });
    }
    const a = R.pick([2, 3]), kk = R.int(1, a === 2 ? 5 : 3), c = R.int(-3, 3);
    if (c === 0) return M({ tag: '対数不等式', q: `不等式 log${sb(a)} x < ${kk} を解きなさい。`, a: `0 < x < ${a ** kk}`, ch: [`x < ${a ** kk}`, `0 < x < ${a * kk}`, `x > ${a ** kk}`], hint: '真数条件 x > 0 を忘れずに…', exp: `真数条件 x > 0。log${sb(a)} x < log${sb(a)} ${a ** kk} より x < ${a ** kk}。よって 0 < x < ${a ** kk}` });
    return M({ tag: '対数不等式', q: `不等式 log${sb(a)} (${lin(1, -c)}) < ${kk} を解きなさい。`, a: `${N(c)} < x < ${N(c + a ** kk)}`, ch: [`x < ${N(c + a ** kk)}`, `${N(c)} < x < ${N(a ** kk - c)}`, `0 < x < ${N(c + a ** kk)}`], hint: '真数条件 x − c > 0 も合わせて考えよう…', exp: `真数条件より x > ${N(c)}。${lin(1, -c)} < ${a ** kk} より x < ${N(c + a ** kk)}。よって ${N(c)} < x < ${N(c + a ** kk)}` });
  });

  // 微分法・積分法
  const intg = (lo, hi, f, v) => `∫${sb(N(lo))}${sp(N(hi))} (${f}) d${v || 'x'}`;
  reg('h-m2-calc', 10, 60, (k, m, R) => {
    if (k === 0) {
      const a = R.nz(-3, 4), b = R.int(-5, 5), c = R.int(-6, 6), d = R.int(-6, 6);
      const ans = ex([[3 * a, 'x²'], [2 * b, 'x'], [c, '']]);
      return M({ tag: '導関数', q: `関数 f(x) = ${ex([[a, 'x³'], [b, 'x²'], [c, 'x'], [d, '']])} の導関数 f′(x) を求めなさい。`, a: ans, ch: [ex([[a, 'x²'], [b, 'x'], [c, '']]), ex([[3 * a, 'x²'], [2 * b, 'x'], [c + d, '']]), ex([[3 * a, 'x²'], [b, 'x'], [c, '']])], hint: '(xⁿ)′ = nxⁿ⁻¹、定数の微分は 0 …', exp: `f′(x) = ${ans}` });
    }
    if (k === 1) {
      const a = R.nz(-3, 3), b = R.int(-5, 5), c = R.int(-5, 5), p = R.nz(-3, 3), cub = m % 2 === 1;
      const v = cub ? 3 * a * p * p + 2 * b * p + c : 2 * a * p + b;
      const f = cub ? ex([[a, 'x³'], [b, 'x²'], [c, 'x']]) : ex([[a, 'x²'], [b, 'x'], [c, '']]);
      const fx = cub ? a * p ** 3 + b * p * p + c * p : a * p * p + b * p + c;
      return M({ tag: '微分係数', q: `関数 f(x) = ${f} について、x = ${N(p)} における微分係数 f′(${N(p)}) を求めなさい。`, a: v, ch: [fx, -v, v + 2], hint: 'まず導関数 f′(x) を求めて、x = ' + N(p) + ' を代入しよう…', exp: `f′(x) = ${cub ? ex([[3 * a, 'x²'], [2 * b, 'x'], [c, '']]) : ex([[2 * a, 'x'], [b, '']])} より f′(${N(p)}) = ${N(v)}` });
    }
    if (k === 2) {
      const a = R.nz(-2, 2), b = R.int(-4, 4), c = R.int(-4, 4), p = R.int(-2, 3), cub = m % 2 === 1;
      const f = cub ? ex([[1, 'x³'], [b, 'x'], [c, '']]) : ex([[a, 'x²'], [b, 'x'], [c, '']]);
      const y0 = cub ? p ** 3 + b * p + c : a * p * p + b * p + c, s = cub ? 3 * p * p + b : 2 * a * p + b, n0 = y0 - s * p;
      const eq = (ss, nn) => `y = ${ex([[ss, 'x'], [nn, '']])}`;
      return M({ tag: '接線の方程式', q: `曲線 y = ${f} 上の点 ${pt(p, y0)} における接線の方程式を求めなさい。`, a: eq(s, n0), ch: [eq(s, y0), eq(-s, y0 + s * p), eq(s, -n0)], hint: '接線の傾きは f′(a)。y − f(a) = f′(a)(x − a) …', exp: `y′ = ${cub ? ex([[3, 'x²'], [b, '']]) : ex([[2 * a, 'x'], [b, '']])} より傾きは ${N(s)}。y − ${P(y0)} = ${N(s)}(x − ${P(p)}) より ${eq(s, n0)}` });
    }
    if (k === 3) {
      let p, q; do { p = R.int(-2, 2); q = R.int(-1, 3); } while (p >= q);
      const c = R.int(-5, 5), B = -3 * (p + q), Cc = 6 * p * q, f = x => 2 * x ** 3 + B * x * x + Cc * x + c, mx = m % 2 === 0;
      return M({ tag: '極値', q: `関数 f(x) = ${ex([[2, 'x³'], [B, 'x²'], [Cc, 'x'], [c, '']])} の${mx ? '極大値' : '極小値'}を求めなさい。`, a: mx ? f(p) : f(q), ch: [mx ? f(q) : f(p), mx ? p : q, (mx ? f(p) : f(q)) + 2], hint: 'f′(x) = 0 となる x を求め、増減表をかこう…', exp: `f′(x) = 6${p === 0 ? `x(${lin(1, -q)})` : q === 0 ? `x(${lin(1, -p)})` : `(${lin(1, -p)})(${lin(1, -q)})`}。x = ${N(p)} で極大値 ${N(f(p))}、x = ${N(q)} で極小値 ${N(f(q))}` });
    }
    if (k === 4) {
      const a = R.nz(-3, 4) * (R.chance(0.5) ? 3 : 1), b = R.int(-6, 6), c = R.int(-6, 6);
      const ans = rpoly([[a, 3, 'x³'], [b, 2, 'x²'], [c, 1, 'x']]) + ' + C';
      return C({ tag: '不定積分', q: `不定積分 ∫(${ex([[a, 'x²'], [b, 'x'], [c, '']])}) dx を求めなさい（C は積分定数）。`, a: ans, ch: [ex([[2 * a, 'x'], [b, '']]) + ' + C', rpoly([[a, 1, 'x³'], [b, 1, 'x²'], [c, 1, 'x']]) + ' + C', rpoly([[a, 3, 'x³'], [b, 1, 'x²'], [c, 1, 'x']]) + ' + C', rpoly([[a, 2, 'x³'], [b, 2, 'x²'], [c, 1, 'x']]) + ' + C'], hint: '∫xⁿ dx = ⟦1|n + 1⟧xⁿ⁺¹ + C …', exp: `∫(${ex([[a, 'x²'], [b, 'x'], [c, '']])}) dx = ${ans}` });
    }
    if (k === 5) {
      const a = R.nz(-3, 3) * (R.chance(0.6) ? 3 : 1), b = R.int(-4, 4) * 2, c = R.int(-5, 5); let lo, hi; do { lo = R.int(-2, 1); hi = R.int(0, 3); } while (lo >= hi);
      const num = 2 * a * (hi ** 3 - lo ** 3) + 3 * b * (hi * hi - lo * lo) + 6 * c * (hi - lo);
      const Fs = rpoly([[a, 3, 'x³'], [b, 2, 'x²'], [c, 1, 'x']]);
      return M({ tag: '定積分', q: `定積分 ${intg(lo, hi, ex([[a, 'x²'], [b, 'x'], [c, '']]))} を求めなさい。`, a: fd(num, 6), ch: [fd(-num, 6), fd(num + 6, 6), fd(2 * a * hi ** 3 + 3 * b * hi * hi + 6 * c * hi, 6)], hint: '原始関数 F(x) を求めて F(上端) − F(下端) …', exp: `[${Fs}]${sb(N(lo))}${sp(N(hi))} = ${fd(num, 6)}` });
    }
    if (k === 6) {
      let al, be; do { al = R.int(-3, 2); be = R.int(-1, 4); } while (al >= be);
      const w = be - al;
      if (m % 2 === 0) {
        const a = R.pick([1, -1, 2, -2, 3]);
        return M({ tag: '面積', q: `放物線 y = ${ex([[a, 'x²'], [-a * (al + be), 'x'], [a * al * be, '']])} と x 軸で囲まれた部分の面積を求めなさい。`, a: fd(Math.abs(a) * w ** 3, 6), ch: [fd(Math.abs(a) * w ** 3, 3), fd(Math.abs(a) * w ** 2, 2), fd(Math.abs(a) * w ** 3 + 6, 6)], hint: `∫ᵅᵝ (x − α)(x − β) dx = −⟦1|6⟧(β − α)³ …`, exp: `x 軸との交点は x = ${N(al)}, ${N(be)}。面積は ⟦${Math.abs(a) === 1 ? '' : Math.abs(a)}|6⟧ × ${w}³ = ${fd(Math.abs(a) * w ** 3, 6)}`.replace('⟦|6⟧', '⟦1|6⟧') });
      }
      const mm = al + be, nn = -al * be;
      return M({ tag: '面積', q: `放物線 y = x² と直線 y = ${ex([[mm, 'x'], [nn, '']])} で囲まれた部分の面積を求めなさい。`, a: fd(w ** 3, 6), ch: [fd(w ** 3, 3), fd(w ** 2, 2), fd(w ** 3 + 6, 6)], hint: '交点の x 座標 α, β を求めて、⟦1|6⟧(β − α)³ …', exp: `交点の x 座標は ${N(al)}, ${N(be)}。面積は ⟦1|6⟧ × ${w}³ = ${fd(w ** 3, 6)}` });
    }
    if (k === 7) {
      const a = R.int(1, 2), c = R.int(-3, 3), lo = R.int(-3, -1), hi = R.int(1, 4), f = x => x ** 3 - 3 * a * a * x + c;
      const cands = [lo, hi].concat([-a, a].filter(x => x > lo && x < hi)), vals = cands.map(f), mx = m % 2 === 0;
      const ans = mx ? Math.max(...vals) : Math.min(...vals);
      return M({ tag: '最大・最小', q: `関数 f(x) = ${ex([[1, 'x³'], [-3 * a * a, 'x'], [c, '']])}（${N(lo)} ≦ x ≦ ${hi}）の${mx ? '最大値' : '最小値'}を求めなさい。`, a: ans, ch: [mx ? Math.min(...vals) : Math.max(...vals), f(mx ? -a : a), ans + 1], hint: '極値と、区間の両端の値を比べよう…', exp: `${[-a, a].filter(x => x > lo && x < hi).length ? '極値は ' + [-a, a].filter(x => x > lo && x < hi).map(x => `f(${N(x)}) = ${N(f(x))}`).join('、') + '。' : ''}両端は f(${N(lo)}) = ${N(f(lo))}、f(${hi}) = ${N(f(hi))}。${mx ? '最大値' : '最小値'}は ${N(ans)}` });
    }
    if (k === 8) {
      const t = R.int(1, 3), s = 3 * t;
      if (m % 2 === 0) return C({ tag: '増減と導関数', q: `関数 f(x) = x³ + ax² + ${3 * t * t}x が常に増加するような、定数 a の値の範囲を求めなさい。`, a: `${MI}${s} ≦ a ≦ ${s}`, ch: [`${MI}${s} < a < ${s}`, `a ≦ ${MI}${s}, ${s} ≦ a`, `${MI}${t} ≦ a ≦ ${t}`], hint: 'f′(x) ≧ 0 がつねに成り立つ ⇔ f′(x) = 0 の判別式 D ≦ 0 …', exp: `f′(x) = 3x² + 2ax + ${3 * t * t}。⟦D|4⟧ = a² − ${9 * t * t} ≦ 0 より ${MI}${s} ≦ a ≦ ${s}` });
      return C({ tag: '増減と導関数', q: `関数 f(x) = x³ + ax² + ${3 * t * t}x が極値をもつような、定数 a の値の範囲を求めなさい。`, a: `a < ${MI}${s}, ${s} < a`, ch: [`${MI}${s} < a < ${s}`, `a ≦ ${MI}${s}, ${s} ≦ a`, `a < ${MI}${t}, ${t} < a`], hint: '極値をもつ ⇔ f′(x) = 0 が異なる2つの実数解をもつ（D > 0）…', exp: `f′(x) = 3x² + 2ax + ${3 * t * t}。⟦D|4⟧ = a² − ${9 * t * t} > 0 より a < ${MI}${s}, ${s} < a` });
    }
    const a = R.int(1, 3), p = R.nz(-5, 5), kk = -(a * a + p * a);
    const rhs = `${ex([[1, 'x²'], [p, 'x']])} + k`;
    if (m % 2 === 0) return M({ tag: '定積分で表された関数', q: `等式 ∫${sb(a)}${sp('x')} f(t) dt = ${rhs} を満たす定数 k の値を求めなさい。`, a: kk, ch: [-kk, a * a, kk + p], hint: '両辺に x = ' + a + ' を代入すると、左辺は 0 …', exp: `x = ${a} を代入すると 0 = ${a * a} ${p < 0 ? '−' : '+'} ${Math.abs(p * a)} + k より k = ${N(kk)}` });
    return M({ tag: '定積分で表された関数', q: `等式 ∫${sb(a)}${sp('x')} f(t) dt = ${rhs} を満たす関数 f(x) を求めなさい（k は定数）。`, a: lin(2, p), ch: [lin(1, p), lin(2, -p), ex([[1, 'x²'], [p, 'x']])], hint: '両辺を x で微分すると、左辺は f(x) …', exp: `両辺を x で微分して f(x) = ${lin(2, p)}` });
  });

  // ================= 数学B =================
  const sig = (n, body) => `Σₖ₌₁${sp(n)} (${body})`;
  reg('h-mb-seq', 10, 60, (k, m, R) => {
    if (k === 0) {
      let a, d;
      if (m % 2 === 0) { a = R.int(-8, 10); d = R.nz(-5, 6); }
      else { a = R.int(-8, 10); d = R.nz(-5, 6); }
      const ans = ex([[d, 'n'], [a - d, '']]);
      const q = m % 2 === 0 ? `初項 ${N(a)}、公差 ${N(d)} の等差数列 {aₙ} の一般項を求めなさい。` : `第3項が ${N(a + 2 * d)}、第7項が ${N(a + 6 * d)} である等差数列 {aₙ} の一般項を求めなさい。`;
      return M({ tag: '等差数列', q, a: ans, acc: [`aₙ = ${ans}`], ch: [ex([[d, 'n'], [a, '']]), ex([[a, 'n'], [d - a, '']]), ex([[d, 'n'], [a + d, '']])], hint: 'aₙ = a + (n − 1)d …', exp: m % 2 === 0 ? `aₙ = ${N(a)} + (n − 1) × ${P(d)} = ${ans}` : `4d = ${N(4 * d)} より d = ${N(d)}、a = ${N(a)}。aₙ = ${ans}` });
    }
    if (k === 1) {
      if (m % 3 === 2) {
        const Nn = R.pick([50, 60, 80, 100, 120]), kk = R.pick([3, 4, 6, 7]), t = Math.floor(Nn / kk), s = kk * t * (t + 1) / 2;
        return M({ tag: '等差数列の和', q: `1 から ${Nn} までの整数のうち、${kk} の倍数の和を求めなさい。`, a: s, ch: [t * (t + 1) / 2, kk * t * (t - 1) / 2, s + kk], hint: `${kk}, ${kk * 2}, …, ${kk * t} は初項 ${kk}、公差 ${kk}、項数 ${t} の等差数列…`, exp: `⟦1|2⟧ × ${t} × (${kk} + ${kk * t}) = ${s}` });
      }
      const a = R.int(-5, 10), d = R.nz(-4, 5), n = R.int(8, 20), s = n * (2 * a + (n - 1) * d) / 2;
      return M({ tag: '等差数列の和', q: `初項 ${N(a)}、公差 ${N(d)} の等差数列の、初項から第 ${n} 項までの和を求めなさい。`, a: s, ch: [n * (2 * a + n * d) / 2, s + d, a + (n - 1) * d], hint: 'Sₙ = ⟦1|2⟧n{2a + (n − 1)d} …', exp: `S = ⟦1|2⟧ × ${n} × {2 × ${P(a)} + ${n - 1} × ${P(d)}} = ${N(s)}` });
    }
    if (k === 2) {
      const a = R.nz(-3, 5), r = R.pick([2, 3, -2, -3, 5]);
      const fm = (aa, rr, e) => `${aa === 1 ? '' : aa === -1 ? MI : N(aa) + ' · '}${P(rr)}${sp(e)}`;
      const ans = fm(a, r, 'n−1');
      if (m % 2 === 0) return C({ tag: '等比数列', q: `初項 ${N(a)}、公比 ${N(r)} の等比数列 {aₙ} の一般項を求めなさい。`, a: ans, ch: [fm(a, r, 'n'), fm(r, a, 'n−1'), fm(a, -r, 'n−1')], hint: 'aₙ = arⁿ⁻¹ …', exp: `aₙ = ${ans}` });
      return C({ tag: '等比数列', q: `第2項が ${N(a * r)}、第5項が ${N(a * r ** 4)} である等比数列 {aₙ} の一般項を求めなさい（公比は実数）。`, a: ans, ch: [fm(a, r, 'n'), fm(a * r, r, 'n−1'), fm(r, a, 'n−1')], hint: '第5項 ÷ 第2項 = r³ …', exp: `r³ = ${N(r ** 3)} より r = ${N(r)}、a = ${N(a)}。aₙ = ${ans}` });
    }
    if (k === 3) {
      const a = R.int(1, 5), r = R.pick([2, 3, -2]), n = R.int(4, r === 3 ? 6 : 8), s = a * (r ** n - 1) / (r - 1);
      return M({ tag: '等比数列の和', q: `初項 ${a}、公比 ${N(r)} の等比数列の、初項から第 ${n} 項までの和を求めなさい。`, a: s, ch: [a * (r ** (n + 1) - 1) / (r - 1), a * r ** (n - 1), a * (r ** n - 1)], hint: 'Sₙ = ⟦a(rⁿ − 1)|r − 1⟧ …', exp: `S = ⟦${a}(${P(r)}${sp(n)} − 1)|${N(r)} − 1⟧ = ${N(s)}` });
    }
    if (k === 4) {
      const t = m % 4, n = R.int(5, 20);
      if (t === 0) { const a = R.nz(-3, 4), b = R.int(-5, 5), v = a * n * (n + 1) / 2 + b * n; return M({ tag: 'Σ の計算', q: `${sig(n, lin(a, b, 'k'))} を計算しなさい。`, a: v, ch: [a * n * (n - 1) / 2 + b * n, a * n * (n + 1) / 2 + b, v + a], hint: 'Σk = ⟦1|2⟧n(n + 1)、Σc = cn …', exp: `${N(a)} × ⟦1|2⟧ × ${n} × ${n + 1} ${b < 0 ? '−' : '+'} ${Math.abs(b)} × ${n} = ${N(v)}`.replace(/^1 × /, '') }); }
      if (t === 1) { const v = n * (n + 1) * (2 * n + 1) / 6; return M({ tag: 'Σ の計算', q: `Σₖ₌₁${sp(n)} k² を計算しなさい。`, a: v, ch: [(n * (n + 1) / 2) ** 2, n * (n + 1) / 2, v + n], hint: 'Σk² = ⟦1|6⟧n(n + 1)(2n + 1) …', exp: `⟦1|6⟧ × ${n} × ${n + 1} × ${2 * n + 1} = ${v}` }); }
      if (t === 2) { const nn = R.int(4, 12), v = nn * (nn + 1) * (nn + 2) / 3; return M({ tag: 'Σ の計算', q: `Σₖ₌₁${sp(nn)} k(k + 1) を計算しなさい。`, a: v, ch: [nn * (nn + 1) * (2 * nn + 1) / 6, v + nn, nn * (nn + 1)], hint: 'k(k + 1) = k² + k と分けよう…', exp: `Σk² + Σk = ${nn * (nn + 1) * (2 * nn + 1) / 6} + ${nn * (nn + 1) / 2} = ${v}` }); }
      const a = R.nz(-3, 4), b = R.int(-4, 4), ans = rpoly([[a, 2, 'n²'], [a + 2 * b, 2, 'n']]);
      return C({ tag: 'Σ の計算', q: `${sig('n', lin(a, b, 'k'))} を n の式で表しなさい。`, a: ans, ch: [rpoly([[a, 2, 'n²'], [2 * b - a, 2, 'n']]), rpoly([[a, 1, 'n²'], [b, 1, 'n']]), rpoly([[a, 2, 'n²'], [a, 2, 'n'], [b, 1, '']])], hint: 'Σk = ⟦1|2⟧n(n + 1)、Σc = cn …', exp: `${a === 1 ? '' : N(a) + ' × '}⟦1|2⟧n(n + 1) ${b < 0 ? '−' : '+'} ${Math.abs(b)}n = ${ans}` });
    }
    if (k === 5) {
      const s = R.int(-3, 5), b = R.int(-2, 4), c = R.nz(1, 3);
      const term = n => s + b * (n - 1) + c * (n - 1) * (n - 2) / 2, seq = [1, 2, 3, 4, 5].map(term);
      if (m % 2 === 0) { const n = R.int(8, 12); return M({ tag: '階差数列', q: `数列 ${seq.map(N).join(', ')}, … の第 ${n} 項を求めなさい。`, a: term(n), ch: [term(n - 1), term(n + 1), term(n) + c], hint: '隣どうしの差（階差数列）を調べよう…', exp: `階差数列は ${[1, 2, 3, 4].map(n => N(term(n + 1) - term(n))).join(', ')}, …（公差 ${c} の等差数列）。aₙ = ${N(s)} + Σₖ₌₁ⁿ⁻¹ (${lin(c, b - c, 'k')}) より 第 ${n} 項は ${N(term(n))}` }); }
      const ans = rpoly([[c, 2, 'n²'], [2 * b - 3 * c, 2, 'n'], [s - b + c, 1, '']]);
      return C({ tag: '階差数列', q: `数列 ${seq.map(N).join(', ')}, … の一般項 aₙ を求めなさい。`, a: ans, ch: [rpoly([[c, 2, 'n²'], [2 * b - c, 2, 'n'], [s - b, 1, '']]), rpoly([[c, 1, 'n²'], [b - c, 1, 'n'], [s - b, 1, '']]), rpoly([[c, 2, 'n²'], [2 * b - 3 * c, 2, 'n'], [s, 1, '']])], hint: 'n ≧ 2 のとき aₙ = a₁ + Σₖ₌₁ⁿ⁻¹ bₖ …', exp: `階差数列 bₙ = ${lin(c, b - c, 'n')}。aₙ = ${N(s)} + Σₖ₌₁ⁿ⁻¹ (${lin(c, b - c, 'k')}) = ${ans}（n = 1 でも成り立つ）` });
    }
    if (k === 6) {
      if (m % 2 === 0) {
        const r = R.pick([2, 3]), al = R.nz(-3, 3), c = al * (1 - r); let p; do { p = R.int(-2, 5); } while (p === al);
        const term = n => (p - al) * r ** (n - 1) + al, n = R.int(4, 6);
        return M({ tag: '漸化式', q: `a₁ = ${N(p)}、aₙ₊₁ = ${ex([[r, 'aₙ'], [c, '']])} で定まる数列 {aₙ} の第 ${n} 項を求めなさい。`, a: term(n), ch: [term(n - 1), term(n + 1), term(n) - al], hint: '順に代入するか、aₙ₊₁ − α = r(aₙ − α) の形にしよう…', exp: `${[2, 3, 4, 5, 6].slice(0, n - 1).map(j => `a${sb(j)} = ${N(term(j))}`).join('、')}` });
      }
      const p = R.int(-3, 5), b = R.nz(1, 3), c = R.int(-3, 3), n = R.int(5, 7);
      const term = nn => p + b * (nn - 1) * nn / 2 + c * (nn - 1);
      return M({ tag: '漸化式', q: `a₁ = ${N(p)}、aₙ₊₁ = aₙ + ${lin(b, c, 'n') === 'n' ? 'n' : '(' + lin(b, c, 'n') + ')'} で定まる数列 {aₙ} の第 ${n} 項を求めなさい。`, a: term(n), ch: [term(n - 1), term(n + 1), term(n) + b], hint: '階差数列が ' + lin(b, c, 'n') + ' の数列だよ…', exp: `${[2, 3, 4, 5, 6, 7].slice(0, n - 1).map(j => `a${sb(j)} = ${N(term(j))}`).join('、')}` });
    }
    if (k === 7) {
      const r = R.pick([2, 3]), al = R.nz(-3, 3), c = al * (1 - r); let p; do { p = R.int(-2, 5); } while (p === al);
      const fm = (A, rr, e, B) => `aₙ = ${A === 1 ? '' : A === -1 ? MI : N(A) + ' · '}${rr}${sp(e)}${B === 0 ? '' : (B < 0 ? ' − ' : ' + ') + Math.abs(B)}`;
      const ans = fm(p - al, r, 'n−1', al);
      return C({ tag: '漸化式', q: `a₁ = ${N(p)}、aₙ₊₁ = ${ex([[r, 'aₙ'], [c, '']])} で定まる数列 {aₙ} の一般項を求めなさい。`, a: ans, ch: [fm(p - al, r, 'n', al), fm(p + al, r, 'n−1', -al), fm(p, r, 'n−1', al)], hint: `aₙ₊₁ − α = ${r}(aₙ − α) となる α を求めよう（α = ${r}α ${c < 0 ? '−' : '+'} ${Math.abs(c)}）…`, exp: `α = ${N(al)}。aₙ₊₁ ${al < 0 ? '+' : '−'} ${Math.abs(al)} = ${r}(aₙ ${al < 0 ? '+' : '−'} ${Math.abs(al)})。数列 {aₙ ${al < 0 ? '+' : '−'} ${Math.abs(al)}} は初項 ${N(p - al)}、公比 ${r} の等比数列なので ${ans}` });
    }
    if (k === 8) {
      const t = m % 3;
      if (t === 0) return C({ tag: '数学的帰納法', q: '数学的帰納法で「すべての自然数 n について命題 P(n) が成り立つ」ことを示すとき、n = 1 のとき成り立つことを示したあと、次に示すことは何か。', a: 'n = k のとき成り立つと仮定すると、n = k + 1 のときも成り立つこと', ch: ['n = k + 1 のとき成り立つと仮定すると、n = k のときも成り立つこと', 'n = 2 のときに成り立つこと', 'n がどんな値でも成り立つと仮定すること'], hint: 'ドミノ倒しのイメージ…', exp: '「n = 1 で成り立つ」と「n = k で成り立つなら n = k + 1 でも成り立つ」を示せば、すべての n で成り立つ。' });
      if (t === 1) { let a, b; do { a = R.int(-6, 10); b = R.int(-6, 14); } while ((a + b) % 2 !== 0 || a === b); return M({ tag: '等差中項', q: `3つの数 ${N(a)}, x, ${N(b)} がこの順に等差数列となるとき、x の値を求めなさい。`, a: (a + b) / 2, ch: [b - a, (b - a) / 2, a + b], hint: '等差数列 a, b, c ⇔ 2b = a + c …', exp: `2x = ${N(a)} + ${P(b)} より x = ${N((a + b) / 2)}` }); }
      const g = R.int(2, 6), u = R.int(1, 3); let v; do { v = R.int(1, 4); } while (v === u);
      const a = g * u * u, b = g * v * v, x = g * u * v;
      return M({ tag: '等比中項', q: `3つの数 ${a}, x, ${b} がこの順に等比数列となるとき、正の数 x の値を求めなさい。`, a: x, ch: [(a + b) / 2, a * b, x + 1], hint: '等比数列 a, b, c ⇔ b² = ac …', exp: `x² = ${a} × ${b} = ${a * b}、x > 0 より x = ${x}` });
    }
    const a = R.int(1, 3), b = R.int(-4, 4), Sn = ex([[a, 'n²'], [b, 'n']]), ans = ex([[2 * a, 'n'], [b - a, '']]);
    return M({ tag: '和と一般項', q: `数列 {aₙ} の初項から第 n 項までの和 Sₙ が Sₙ = ${Sn} で表されるとき、一般項 aₙ を求めなさい。`, a: ans, acc: [`aₙ = ${ans}`], ch: [ex([[2 * a, 'n'], [b + a, '']]), ex([[a, 'n'], [b, '']]), ex([[2 * a, 'n'], [b, '']])], hint: 'n ≧ 2 のとき aₙ = Sₙ − Sₙ₋₁、a₁ = S₁ …', exp: `n ≧ 2 のとき aₙ = Sₙ − Sₙ₋₁ = ${ans}。a₁ = S₁ = ${N(a + b)} も満たす。` });
  });

  // 統計的な推測
  const ZT = { 0.5: 0.1915, 1: 0.3413, 1.5: 0.4332, 2: 0.4772, 2.5: 0.4938, 3: 0.4987 };
  const zg = zs => H.uniq(zs).sort((a, b) => a - b).map(z => `P(0 ≦ Z ≦ ${z}) = ${ZT[z].toFixed(4)}`).join('、');
  const d4 = v => String(+v.toFixed(4));
  reg('h-mb-stat', 10, 60, (k, m, R) => {
    if (k === 0) {
      const d = R.pick([4, 5, 6, 8, 10]); let c1, c2, c3; do { c1 = R.int(1, d - 2); c2 = R.int(1, d - c1 - 1); c3 = d - c1 - c2; } while (c3 < 1);
      const xs = R.sample([0, 1, 2, 3, 4, 5, 10], 3).sort((a, b) => a - b), cs = [c1, c2, c3];
      const tbl = `X の値：${xs.join('、')}\n確率　：${cs.map(c => fd(c, d)).join('、')}`;
      const E = F(xs[0] * c1 + xs[1] * c2 + xs[2] * c3, d);
      if (m % 2 === 0) return M({ tag: '期待値', q: `確率変数 X の確率分布が次のようになるとき、X の期待値（平均）を求めなさい。\n${tbl}`, a: fd(E.n, E.d), ch: [fd(xs[0] + xs[1] + xs[2], 3), fd(E.n + E.d, E.d), fd(xs[0] * c3 + xs[1] * c2 + xs[2] * c1, d)], hint: 'E(X) = Σ xₖ pₖ …', exp: `E(X) = ${xs.map((x, j) => `${x} × ${fd(cs[j], d)}`).join(' + ')} = ${fd(E.n, E.d)}` });
      const E2 = F(xs[0] ** 2 * c1 + xs[1] ** 2 * c2 + xs[2] ** 2 * c3, d), Vn = E2.n * E.d * E.d - E.n * E.n * E2.d, Vd = E2.d * E.d * E.d;
      return M({ tag: '分散', q: `確率変数 X の確率分布が次のようになるとき、X の分散を求めなさい。\n${tbl}`, a: fd(Vn, Vd), ch: [fd(E2.n, E2.d), fd(E.n, E.d), fd(Vn + Vd, Vd)], hint: 'V(X) = E(X²) − {E(X)}² …', exp: `E(X) = ${fd(E.n, E.d)}、E(X²) = ${fd(E2.n, E2.d)}。V(X) = ${fd(E2.n, E2.d)} − (${fd(E.n, E.d)})² = ${fd(Vn, Vd)}` });
    }
    if (k === 1) {
      const [pn, pd] = R.pick([[1, 2], [1, 3], [1, 4], [1, 5], [1, 6], [2, 3], [3, 4], [2, 5]]), n = pd * R.int(2, 12);
      if (m % 2 === 0) return M({ tag: '二項分布', q: `確率変数 X が二項分布 B(${n}, ${fd(pn, pd)}) に従うとき、X の期待値（平均）を求めなさい。`, a: fd(n * pn, pd), ch: [fd(n * pn * (pd - pn), pd * pd), String(n), fd(n * (pd - pn), pd)], hint: 'B(n, p) の期待値は np …', exp: `E(X) = ${n} × ${fd(pn, pd)} = ${fd(n * pn, pd)}` });
      return M({ tag: '二項分布', q: `確率変数 X が二項分布 B(${n}, ${fd(pn, pd)}) に従うとき、X の分散を求めなさい。`, a: fd(n * pn * (pd - pn), pd * pd), ch: [fd(n * pn, pd), fd(n * pn * pn, pd * pd), fd(n * (pd - pn), pd)], hint: 'B(n, p) の分散は np(1 − p) …', exp: `V(X) = ${n} × ${fd(pn, pd)} × ${fd(pd - pn, pd)} = ${fd(n * pn * (pd - pn), pd * pd)}` });
    }
    if (k === 2) {
      const mu = R.int(-3, 10), s = R.int(1, 5), a = R.nz(-4, 5), b = R.int(-6, 8), t = m % 3;
      const Y = `${lin(a, b, 'X')}`;
      if (t === 0) return M({ tag: '確率変数の変換', q: `確率変数 X の期待値が ${N(mu)} のとき、Y = ${Y} の期待値を求めなさい。`, a: a * mu + b, ch: [a * mu, mu + b, a * mu - b], hint: 'E(aX + b) = aE(X) + b …', exp: `E(Y) = ${a} × ${P(mu)} ${b < 0 ? '−' : '+'} ${Math.abs(b)} = ${N(a * mu + b)}` });
      if (t === 1) return M({ tag: '確率変数の変換', q: `確率変数 X の分散が ${s * s} のとき、Y = ${Y} の分散を求めなさい。`, a: a * a * s * s, ch: [Math.abs(a) * s * s, a * a * s * s + b, a * s * s], hint: 'V(aX + b) = a²V(X) …', exp: `V(Y) = ${P(a)}² × ${s * s} = ${a * a * s * s}` });
      return M({ tag: '確率変数の変換', q: `確率変数 X の標準偏差が ${s} のとき、Y = ${Y} の標準偏差を求めなさい。`, a: Math.abs(a) * s, ch: [a * a * s, Math.abs(a) * s + b, s], hint: 'σ(aX + b) = |a|σ(X) …', exp: `σ(Y) = |${N(a)}| × ${s} = ${Math.abs(a) * s}` });
    }
    if (k === 3) {
      const [ctx, pn, pd] = R.pick([['1個のさいころを投げて 1 の目が出る', 1, 6], ['1枚の硬貨を投げて表が出る', 1, 2], ['1個のさいころを投げて 3 の倍数の目が出る', 1, 3], ['1個のさいころを投げて 2 以下の目が出る', 1, 3]]);
      const n = R.int(3, 5), kk = R.int(1, n - 1), num = nCr(n, kk) * pn ** kk * (pd - pn) ** (n - kk), den = pd ** n;
      return M({ tag: '反復試行の確率', q: `「${ctx}」という試行を ${n} 回くり返すとき、ちょうど ${kk} 回起こる確率を求めなさい。`, a: fd(num, den), ch: [fd(pn ** kk * (pd - pn) ** (n - kk), den), fd(nCr(n, kk), den), fd(num * 2, den)], hint: `${subN(n)}C${subN(kk)} pᵏ(1 − p)ⁿ⁻ᵏ …`, exp: `${subN(n)}C${subN(kk)} × (${fd(pn, pd)})${sp(kk)} × (${fd(pd - pn, pd)})${sp(n - kk)} = ${fd(num, den)}` });
    }
    if (k === 4) {
      const mu = R.pick([50, 60, 100, 160, 170]), s = R.pick([2, 4, 5, 10]), t = m % 3;
      if (t === 0) { const z = R.pick([1, 2, 1.5, 0.5]), x = mu + z * s; return M({ tag: '正規分布', q: `確率変数 X が正規分布 N(${mu}, ${s}²) に従うとき、P(X ≧ ${x}) を求めなさい。ただし ${zg([z])} とする。`, a: d4(0.5 - ZT[z]), ch: [d4(ZT[z]), d4(0.5 + ZT[z]), d4(1 - ZT[z])], hint: 'Z = ⟦X − m|σ⟧ で標準化しよう…', exp: `Z = ⟦X − ${mu}|${s}⟧ とおくと P(X ≧ ${x}) = P(Z ≧ ${z}) = 0.5 − ${ZT[z].toFixed(4)} = ${d4(0.5 - ZT[z])}` }); }
      if (t === 1) { const [z1, z2] = R.sample([0.5, 1, 1.5, 2], 2); const lo = mu - z1 * s, hi = mu + z2 * s; return M({ tag: '正規分布', q: `確率変数 X が正規分布 N(${mu}, ${s}²) に従うとき、P(${lo} ≦ X ≦ ${hi}) を求めなさい。ただし ${zg([z1, z2])} とする。`, a: d4(ZT[z1] + ZT[z2]), ch: [d4(Math.abs(ZT[z2] - ZT[z1])), d4(1 - ZT[z1] - ZT[z2]), d4(ZT[z2])], hint: '標準化して、Z = 0 の左右に分けよう…', exp: `P(${MI}${z1} ≦ Z ≦ ${z2}) = ${ZT[z1].toFixed(4)} + ${ZT[z2].toFixed(4)} = ${d4(ZT[z1] + ZT[z2])}` }); }
      let z1, z2; do { [z1, z2] = R.sample([0.5, 1, 1.5, 2], 2).sort((a, b) => a - b); } while (z1 >= z2);
      return M({ tag: '正規分布', q: `確率変数 X が正規分布 N(${mu}, ${s}²) に従うとき、P(${mu + z1 * s} ≦ X ≦ ${mu + z2 * s}) を求めなさい。ただし ${zg([z1, z2])} とする。`, a: d4(ZT[z2] - ZT[z1]), ch: [d4(ZT[z2] + ZT[z1]), d4(0.5 - ZT[z1]), d4(ZT[z2])], hint: '標準化すると P(z₁ ≦ Z ≦ z₂) …', exp: `P(${z1} ≦ Z ≦ ${z2}) = ${ZT[z2].toFixed(4)} − ${ZT[z1].toFixed(4)} = ${d4(ZT[z2] - ZT[z1])}` });
    }
    if (k === 5) {
      const n = R.pick([16, 25, 36, 49, 64, 100, 144]), rt = Math.sqrt(n), s = R.int(1, 6) * (R.chance(0.6) ? rt : R.int(1, 4)), mu = R.int(20, 80);
      if (m % 2 === 0) return M({ tag: '標本平均', q: `母平均 ${mu}、母標準偏差 ${s} の母集団から、大きさ ${n} の無作為標本を抽出する。標本平均 X̄ の標準偏差を求めなさい。`, a: fd(s, rt), ch: [fd(s, n), String(s), fd(s * s, n)], hint: 'σ(X̄) = ⟦σ|√n⟧ …', exp: `σ(X̄) = ⟦${s}|√${n}⟧ = ${fd(s, rt)}` });
      return M({ tag: '標本平均', q: `母平均 ${mu}、母標準偏差 ${s} の母集団から、大きさ ${n} の無作為標本を抽出する。標本平均 X̄ の期待値を求めなさい。`, a: mu, ch: [fd(mu, rt), fd(mu, n), mu + s], hint: '標本平均の期待値は母平均と同じ…', exp: `E(X̄) = ${mu}（母平均と等しい）` });
    }
    if (k === 6) {
      const [n, e] = R.pick([[100, 1], [400, 1], [25, 2], [100, 2], [64, 0.5], [36, 1.5], [144, 0.5], [400, 0.5]]), s = e * Math.sqrt(n), xb = R.int(40, 80) + R.pick([0, 0.5]);
      const iv = w => `${d4(xb - w)} ≦ m ≦ ${d4(xb + w)}`;
      return C({ tag: '母平均の推定', q: `ある母集団（母標準偏差 ${s}）から大きさ ${n} の標本を取り出したところ、標本平均は ${xb} であった。母平均 m に対する信頼度 95% の信頼区間を求めなさい。`, a: iv(1.96 * e), ch: [iv(1.96 * s), iv(2.58 * e), iv(0.98 * e)], hint: '信頼度 95% の信頼区間は X̄ ± 1.96 × ⟦σ|√n⟧ …', exp: `1.96 × ⟦${s}|√${n}⟧ = ${d4(1.96 * e)} より ${iv(1.96 * e)}` });
    }
    if (k === 7) {
      const POOL = [
        ['仮説検定で、はじめに立てる「差がない・効果がない」という仮説を何というか。', '帰無仮説', ['対立仮説', '有意水準', '棄却域']],
        ['仮説検定で、帰無仮説に反する「主張したいこと」を表す仮説を何というか。', '対立仮説', ['帰無仮説', '有意水準', '信頼区間']],
        ['帰無仮説を棄却するかどうかの基準となる確率（5% など）を何というか。', '有意水準', ['信頼度', '標準偏差', '期待値']],
        ['帰無仮説が正しいとすると、有意水準より小さい確率でしか起こらないことが起きた。帰無仮説をどうするか。', '棄却する', ['採択して正しいと証明する', 'そのまま正しいと決める', '有意水準を大きくする']],
        ['母集団の一部を取り出して調べ、全体の性質を推測する調査を何というか。', '標本調査', ['全数調査', '仮説検定', '国勢調査']],
        ['母集団から標本を、かたよりなく選ぶ方法を何というか。', '無作為抽出', ['全数調査', '有意抽出', '仮説検定']],
        ['母平均の推定で、標本の大きさ n を大きくすると、信頼区間の幅はどうなるか。', 'せまくなる', ['広くなる', '変わらない', 'ちょうど2倍になる']],
        ['信頼度 95% の信頼区間 X̄ ± 1.96 ⟦σ|√n⟧ で、1.96 は何から決まる数か。', '標準正規分布で P(|Z| ≦ 1.96) = 0.95 となること', ['母平均の値', '標本の大きさ', '有意水準 1%']]
      ];
      const [q, a, ch] = POOL[(m + R.int(0, 7)) % POOL.length];
      return C({ tag: '推定と検定の用語', q, a, ch, hint: '仮説検定と推定のことばを思い出そう…', exp: `答えは「${a}」。` });
    }
    if (k === 8) {
      const c = R.pick([2, 3, 4]), t = m % 3, an = 2, ad = c * c;
      if (t === 0) return M({ tag: '確率密度関数', q: `確率変数 X の確率密度関数が f(x) = ax（0 ≦ x ≦ ${c}）で表されるとき、定数 a の値を求めなさい。`, a: fd(an, ad), ch: [fd(1, c), fd(1, ad), fd(2, c)], hint: '∫₀ᶜ f(x) dx = 1（全確率は 1）…', exp: `∫₀${sp(c)} ax dx = ${fd(ad, 2)}a = 1 より a = ${fd(an, ad)}` });
      if (t === 1) { const tt = R.int(1, c - 1); return M({ tag: '確率密度関数', q: `確率変数 X の確率密度関数が f(x) = ${fd(an, ad)}x（0 ≦ x ≦ ${c}）で表されるとき、P(0 ≦ X ≦ ${tt}) を求めなさい。`, a: fd(tt * tt, ad), ch: [fd(tt, c), fd(2 * tt, ad), fd(tt * tt, c)], hint: 'P(a ≦ X ≦ b) = ∫ₐᵇ f(x) dx …', exp: `∫₀${sp(tt)} ${fd(an, ad)}x dx = ${fd(tt * tt, ad)}` }); }
      return M({ tag: '確率密度関数', q: `確率変数 X の確率密度関数が f(x) = ${fd(an, ad)}x（0 ≦ x ≦ ${c}）で表されるとき、X の期待値を求めなさい。`, a: fd(2 * c, 3), ch: [fd(c, 2), fd(c, 3), fd(c * c, 3)], hint: 'E(X) = ∫ x f(x) dx …', exp: `E(X) = ∫₀${sp(c)} x × ${fd(an, ad)}x dx = ${fd(2 * c, 3)}` });
    }
    const [ctx, n, pn, pd, sd] = R.pick([['1枚の硬貨を', 100, 1, 2, 5], ['1枚の硬貨を', 400, 1, 2, 10], ['1枚の硬貨を', 900, 1, 2, 15], ['1個のさいころを', 720, 1, 6, 10], ['1個のさいころを', 180, 1, 6, 5], ['1個のさいころを', 450, 1, 3, 10]]);
    const ev = pd === 2 ? '表が出る' : pd === 6 ? '1 の目が出る' : '3 の倍数の目が出る', mu = n * pn / pd, z = R.pick([1, 2, 1.5]), x = mu + z * sd;
    return M({ tag: '二項分布と正規分布', q: `${ctx} ${n} 回投げるとき、${ev}回数 X が ${x} 回以上となる確率を、正規分布で近似して求めなさい。ただし ${zg([z])} とする。`, a: d4(0.5 - ZT[z]), ch: [d4(ZT[z]), d4(0.5 + ZT[z]), d4(1 - ZT[z])], hint: `X は B(${n}, ${fd(pn, pd)}) に従う。平均 np、標準偏差 √(np(1 − p)) …`, exp: `平均 ${mu}、標準偏差 √(${n} × ${fd(pn, pd)} × ${fd(pd - pn, pd)}) = ${sd}。P(X ≧ ${x}) ≒ P(Z ≧ ${z}) = 0.5 − ${ZT[z].toFixed(4)} = ${d4(0.5 - ZT[z])}` });
  });

  Object.keys(COUNT).forEach(id => { if (SG.UNIT[id]) SG.UNIT[id].n = COUNT[id]; });
})(SG);

/* Study Go — 高校数学：数学Ⅲ・数学C
   hs-ma.js の道具（SG.HS_MA）を使う。問題数は COUNT で決まる */
(function (SG) {
  'use strict';
  const H = SG.HS_MA; if (!H) return;
  const { COUNT, M, C, rad, rpoly, lin, nCr, dec, pt, reg, sp, sb, pe, pf, pacc, cx, rn, cxr, pk } = H;
  const { gcd, F, N, P, fd, ex, sqrtStr } = SG;
  const MI = SG.MINUS;
  const isSq = n => n >= 0 && Number.isInteger(Math.sqrt(n));
  const fadd = (a, b) => F(a.n * b.d + b.n * a.d, a.d * b.d);
  const ffd = f => fd(f.n, f.d);
  const others = (pool, a, R, n) => R.shuffle(pool.filter(x => x !== a)).slice(0, n || 3);
  // π の分数倍（入力用の書き方つき）
  const piq = (n, d) => ({ a: pf(n, d), acc: pacc(n, d) });

  // ================= 数学Ⅲ =================
  // 極限
  const ELIM = [
    ['n → ∞ のとき、(1 + ⟦1|n⟧)ⁿ', 'e'], ['n → ∞ のとき、(1 + ⟦2|n⟧)ⁿ', 'e²'], ['n → ∞ のとき、(1 − ⟦1|n⟧)ⁿ', '⟦1|e⟧'], ['n → ∞ のとき、(1 + ⟦3|n⟧)ⁿ', 'e³'],
    ['n → ∞ のとき、(1 + ⟦1|2n⟧)ⁿ', '√e'], ['x → 0 のとき、⟦eˣ − 1|x⟧', '1'], ['x → 0 のとき、⟦log(1 + x)|x⟧', '1'], ['x → 0 のとき、(1 + 2x) の ⟦1|x⟧ 乗', 'e²']
  ];
  const EV = ['e', 'e²', 'e³', '1', '⟦1|e⟧', '√e', '0', '∞'];
  reg('h-m3-lim', 10, 60, (k, m, R) => {
    if (k === 0) {
      const a = R.nz(-5, 6), b = R.int(-5, 5), c = R.int(-5, 5), d = R.nz(1, 5), e = R.int(-5, 5);
      if (m % 3 === 2) return M({ tag: '数列の極限', q: `n → ∞ のとき、⟦${ex([[a, 'n'], [b, '']])}|${ex([[d, 'n²'], [e, '']])}⟧ の極限値を求めなさい。`, a: '0', ch: [fd(a, d), fd(b, e || 1), '1'], hint: '分母の最高次の項 n² で、分母・分子をわろう…', exp: `分母・分子を n² でわると、分子 → 0、分母 → ${d} なので 0` });
      return M({ tag: '数列の極限', q: `n → ∞ のとき、⟦${ex([[a, 'n²'], [b, 'n'], [c, '']])}|${ex([[d, 'n²'], [e, 'n']])}⟧ の極限値を求めなさい。`, a: fd(a, d), ch: [fd(d, a), fd(b, e || 1), fd(c, d), '0'], hint: '分母の最高次の項 n² で、分母・分子をわろう…', exp: `分母・分子を n² でわると、分子 → ${N(a)}、分母 → ${d} なので ${fd(a, d)}` });
    }
    if (k === 1) {
      const a = R.nz(-6, 8);
      if (m % 2 === 0) return M({ tag: '数列の極限（無理式）', q: `n → ∞ のとき、√(${ex([[1, 'n²'], [a, 'n']])}) − n の極限値を求めなさい。`, a: fd(a, 2), ch: [a, fd(-a, 2), '0'], hint: '分子の有理化：⟦(√A − n)(√A + n)|√A + n⟧ …', exp: `有理化すると ⟦${ex([[a, 'n']])}|√(${ex([[1, 'n²'], [a, 'n']])}) + n⟧。分母・分子を n でわると ${fd(a, 2)}` });
      let b; do { b = R.int(-6, 8); } while (b === a);
      return M({ tag: '数列の極限（無理式）', q: `n → ∞ のとき、√(${ex([[1, 'n²'], [a, 'n']])}) − √(${ex([[1, 'n²'], [b, 'n']])}) の極限値を求めなさい。`, a: fd(a - b, 2), ch: [a - b, fd(a + b, 2), fd(b - a, 2), '0'], hint: '分子の有理化をしよう…', exp: `有理化すると ⟦${ex([[a - b, 'n']])}|√(…) + √(…)⟧。分母・分子を n でわると ${fd(a - b, 2)}` });
    }
    if (k === 2) {
      let a, b; do { a = R.int(2, 5); b = R.int(2, 5); } while (a === b);
      const ans = a > b ? a : 1;
      return M({ tag: '数列の極限（指数）', q: `n → ∞ のとき、⟦${a}${sp('n+1')} + ${b}ⁿ|${a}ⁿ + ${b}ⁿ⟧ の極限値を求めなさい。`, a: ans, ch: [a > b ? 1 : a, b, a + b, 0], hint: `大きいほうの ${Math.max(a, b)}ⁿ で分母・分子をわろう…`, exp: a > b ? `分母・分子を ${a}ⁿ でわると、(⟦${b}|${a}⟧)ⁿ → 0 なので、分子 → ${a}、分母 → 1。極限値は ${a}` : `分母・分子を ${b}ⁿ でわると、(⟦${a}|${b}⟧)ⁿ → 0 なので、分子 → 1、分母 → 1。極限値は 1` });
    }
    if (k === 3) {
      if (m % 3 === 2) {
        const ab = R.int(1, 98), g = gcd(ab, 99), dig = String(ab).padStart(2, '0');
        if (ab % 11 === 0) return null;
        return M({ tag: '循環小数', q: `循環小数 0.${dig}${dig}${dig}…（${dig} のくり返し）を分数で表しなさい。`, a: fd(ab, 99), ch: [fd(ab, 100), fd(ab, 90), fd(ab + 1, 99)], hint: 'x = 0.${dig}${dig}… とおいて、100x − x を考えよう…'.replace('${dig}${dig}', dig + dig), exp: `100x − x = ${ab} より x = ⟦${ab}|99⟧${g > 1 ? ' = ' + fd(ab, 99) : ''}` });
      }
      const [p, q] = R.pick([[1, 2], [1, 3], [-1, 2], [2, 3], [-1, 3], [1, 4], [3, 4], [-2, 3], [1, 5]]), a = R.nz(-4, 6);
      const t2 = F(a * p, q), t3 = F(a * p * p, q * q);
      return M({ tag: '無限等比級数', q: `無限等比級数 ${N(a)} + ${t2.n < 0 ? '(' + ffd(t2) + ')' : ffd(t2)} + ${t3.n < 0 ? '(' + ffd(t3) + ')' : ffd(t3)} + … の和を求めなさい。`, a: fd(a * q, q - p), ch: [fd(a * q, q + p), fd(a, q - p), fd(a * p, q - p)], hint: '公比 r が |r| < 1 のとき、和は ⟦a|1 − r⟧ …', exp: `初項 ${N(a)}、公比 ${fd(p, q)}（|r| < 1 なので収束）。和は ${N(a)} ÷ {1 − ${p < 0 ? '(' + fd(p, q) + ')' : fd(p, q)}} = ${fd(a * q, q - p)}` });
    }
    if (k === 4) {
      const d = R.pick([1, 2, 3]), inf = m % 2 === 0;
      const term = j => `⟦1|${j}·${j + d}⟧`;
      if (inf) {
        let s = F(0, 1); for (let j = 1; j <= d; j++) s = fadd(s, F(1, j)); s = F(s.n, s.d * d);
        return M({ tag: '無限級数', q: `無限級数 ${term(1)} + ${term(2)} + ${term(3)} + … の和を求めなさい。`, a: ffd(s), ch: [fd(1, d + 1), fd(s.n, s.d * 2), fd(s.n + s.d, s.d)], hint: `⟦1|k(k + ${d})⟧ = ⟦1|${d}⟧(⟦1|k⟧ − ⟦1|k + ${d}⟧) と部分分数に分けよう…`.replace('⟦1|1⟧', '1 × '), exp: `部分分数に分けると、消えずに残るのは ${d === 1 ? '1 だけ。和は 1' : `⟦1|${d}⟧(${Array.from({ length: d }, (_, j) => j === 0 ? '1' : `⟦1|${j + 1}⟧`).join(' + ')}) = ${ffd(s)}`}` });
      }
      const n = R.int(5, 20);
      return M({ tag: '無限級数', q: `${term(1)} + ${term(2)} + ${term(3)} + … + ${term(n)} を計算しなさい。`, a: d === 1 ? fd(n, n + 1) : (() => { let s = F(0, 1); for (let j = 1; j <= n; j++) s = fadd(s, F(1, j * (j + d))); return ffd(s); })(), ch: [fd(n, n + d), fd(1, n + d), fd(n + 1, n + 2)], hint: `⟦1|k(k + ${d})⟧ = ⟦1|${d}⟧(⟦1|k⟧ − ⟦1|k + ${d}⟧) と部分分数に分けよう…`, exp: `部分分数に分けて、となりどうしで消し合うと ${d === 1 ? `1 − ⟦1|${n + 1}⟧ = ${fd(n, n + 1)}` : (() => { let s = F(0, 1); for (let j = 1; j <= n; j++) s = fadd(s, F(1, j * (j + d))); return ffd(s); })()}` });
    }
    if (k === 5) {
      const t = m % 3;
      if (t === 0) { const a = R.nz(-4, 4); let s; do { s = R.int(-5, 5); } while (s === a); return M({ tag: '関数の極限', q: `x → ${N(a)} のとき、⟦${ex([[1, 'x²'], [-(a + s), 'x'], [a * s, '']])}|${lin(1, -a)}⟧ の極限値を求めなさい。`, a: a - s, ch: [a + s, s - a, 0], hint: '分子を因数分解して、x − a を約分しよう…', exp: `⟦(${lin(1, -a)})(${lin(1, -s)})|${lin(1, -a)}⟧ = ${lin(1, -s)} → ${N(a)} ${s < 0 ? '+' : '−'} ${Math.abs(s)} = ${N(a - s)}` }); }
      if (t === 1) { const a = R.nz(-3, 3); return M({ tag: '関数の極限', q: `x → ${N(a)} のとき、⟦x³ ${a < 0 ? '+' : '−'} ${Math.abs(a ** 3)}|${lin(1, -a)}⟧ の極限値を求めなさい。`, a: 3 * a * a, ch: [a * a, 2 * a * a, a ** 3], hint: 'x³ − a³ = (x − a)(x² + ax + a²) …', exp: `x² ${a < 0 ? '−' : '+'} ${Math.abs(a) === 1 ? '' : Math.abs(a)}x + ${a * a} → ${3 * a * a}` }); }
      const q = R.int(1, 4), p = R.int(-3, 6); const c = q * q - p;
      return M({ tag: '関数の極限', q: `x → ${N(c)} のとき、⟦√(${lin(1, p)}) − ${q}|${lin(1, -c)}⟧ の極限値を求めなさい。`, a: fd(1, 2 * q), ch: [fd(1, q), String(2 * q), fd(q, 2)], hint: '分子を有理化しよう（√A + q をかける）…', exp: `⟦(${lin(1, p)}) − ${q * q}|(${lin(1, -c)})(√(${lin(1, p)}) + ${q})⟧ = ⟦1|√(${lin(1, p)}) + ${q}⟧ → ${fd(1, 2 * q)}` });
    }
    if (k === 6) {
      const a = R.int(1, 6), b = R.int(1, 6), t = m % 4;
      if (t === 0) return M({ tag: '三角関数の極限', q: `x → 0 のとき、⟦sin ${a === 1 ? '' : a}x|${b === 1 ? '' : b}x⟧ の極限値を求めなさい。`, a: fd(a, b), ch: [fd(b, a), String(a * b), '1', '0'], hint: 'x → 0 のとき ⟦sin x|x⟧ → 1 …', exp: `⟦sin ${a}x|${a}x⟧ × ⟦${a}|${b}⟧ → ${fd(a, b)}` });
      if (t === 1) { if (a === b) return null; return M({ tag: '三角関数の極限', q: `x → 0 のとき、⟦sin ${a === 1 ? '' : a}x|sin ${b === 1 ? '' : b}x⟧ の極限値を求めなさい。`, a: fd(a, b), ch: [fd(b, a), '1', '0'], hint: '⟦sin ax|ax⟧ と ⟦bx|sin bx⟧ を作ろう…', exp: `⟦sin ${a}x|${a}x⟧ × ⟦${b}x|sin ${b}x⟧ × ⟦${a}|${b}⟧ → ${fd(a, b)}` }); }
      if (t === 2) return M({ tag: '三角関数の極限', q: `x → 0 のとき、⟦1 − cos ${a === 1 ? '' : a}x|x²⟧ の極限値を求めなさい。`, a: fd(a * a, 2), ch: [String(a * a), fd(a, 2), '0'], hint: '分母・分子に 1 + cos ax をかけると sin² が出てくる…', exp: `⟦sin²${a}x|x²(1 + cos ${a}x)⟧ → ${a * a} × ⟦1|2⟧ = ${fd(a * a, 2)}` });
      return M({ tag: '三角関数の極限', q: `x → 0 のとき、⟦tan ${a === 1 ? '' : a}x|x⟧ の極限値を求めなさい。`, a, ch: [fd(1, a), '1', '0'], hint: 'tan ax = ⟦sin ax|cos ax⟧ …', exp: `⟦sin ${a}x|${a}x⟧ × ⟦${a}|cos ${a}x⟧ → ${a}` });
    }
    if (k === 7) {
      const [q, a] = ELIM[(m + R.int(0, 7)) % ELIM.length];
      return C({ tag: 'e に関する極限', q: `${q} の極限値を求めなさい。`, a, ch: others(EV, a, R), hint: 'n → ∞ のとき (1 + ⟦1|n⟧)ⁿ → e。形を合わせよう…', exp: `答えは ${a}` });
    }
    if (k === 8) {
      const t = m % 3, a = R.nz(-6, 8);
      if (t === 0) { const c = R.nz(1, 4), b = R.int(-5, 5), d = R.int(-5, 5); return M({ tag: '関数の極限（x → ∞）', q: `x → ∞ のとき、⟦${ex([[a, 'x²'], [b, '']])}|${ex([[c, 'x²'], [d, 'x']])}⟧ の極限値を求めなさい。`, a: fd(a, c), ch: [fd(c, a), fd(b, d || 1), '0'], hint: '分母・分子を x² でわろう…', exp: `分母・分子を x² でわると → ${fd(a, c)}` }); }
      if (t === 1) return M({ tag: '関数の極限（x → ∞）', q: `x → ∞ のとき、x{√(${ex([[1, 'x²'], [a, '']])}) − x} の極限値を求めなさい。`, a: fd(a, 2), ch: [a, fd(-a, 2), '0'], hint: '{ } の中を有理化しよう…', exp: `⟦${ex([[a, 'x']])}|√(x² ${a < 0 ? '−' : '+'} ${Math.abs(a)}) + x⟧ → ${fd(a, 2)}` });
      return M({ tag: '関数の極限（x → ∞）', q: `x → ∞ のとき、√(${ex([[1, 'x²'], [a, 'x']])}) − x の極限値を求めなさい。`, a: fd(a, 2), ch: [a, fd(-a, 2), '0'], hint: '有理化しよう…', exp: `⟦${ex([[a, 'x']])}|√(…) + x⟧ → ${fd(a, 2)}` });
    }
    let r, L; do { r = R.nz(-3, 4); L = R.nz(-4, 5); } while (r - L === r);
    const s = r - L, a = -(r + s), b = r * s;
    return M({ tag: '極限値から係数の決定', q: `x → ${N(r)} のとき、⟦x² + ax + b|${lin(1, -r)}⟧ の極限値が ${N(L)} となるように、定数 a, b の値を定めなさい。`, a: `a = ${N(a)}, b = ${N(b)}`, cmp: 'xy', ch: [`a = ${N(-a)}, b = ${N(b)}`, `a = ${N(a)}, b = ${N(-b)}`, `a = ${N(b)}, b = ${N(a)}`], hint: '分母 → 0 なので、分子 → 0 が必要。まず b を a で表そう…', exp: `分子 → 0 より ${N(r * r)} ${r < 0 ? '−' : '+'} ${Math.abs(r)}a + b = 0。このとき分子 = (${lin(1, -r)})(x ${a + r < 0 ? '−' : '+'} … ) となり、極限値 ${N(r)} + (${N(r)} + a) = ${N(L)} より a = ${N(a)}、b = ${N(b)}`.replace(/\(x [−+] … \)/, `(${lin(1, -s)})`) });
  });

  // 微分法
  const DBAS = [['sin x', 'cos x'], ['cos x', MI + 'sin x'], ['tan x', '⟦1|cos²x⟧'], ['eˣ', 'eˣ'], ['log x', '⟦1|x⟧'], ['√x', '⟦1|2√x⟧'], ['⟦1|x⟧', MI + '⟦1|x²⟧'], ['2ˣ', '2ˣ log 2'], ['e²ˣ', '2e²ˣ'], ['sin 2x', '2 cos 2x'], ['cos 3x', MI + '3 sin 3x'], ['log 2x', '⟦1|x⟧']];
  const DPROD = [
    ['x eˣ', '(x + 1)eˣ', ['eˣ', 'x eˣ', '(x − 1)eˣ']], ['x² eˣ', '(x² + 2x)eˣ', ['2x eˣ', '(x² + 1)eˣ', '(x² − 2x)eˣ']], ['x sin x', 'sin x + x cos x', ['cos x', 'sin x − x cos x', 'x cos x']],
    ['x cos x', 'cos x − x sin x', [MI + 'sin x', 'cos x + x sin x', MI + 'x sin x']], ['x log x', 'log x + 1', ['⟦1|x⟧', 'log x', 'x + log x']], ['x² log x', '2x log x + x', ['2x log x', '⟦2|x⟧', 'x log x + 2x']],
    ['eˣ sin x', 'eˣ(sin x + cos x)', ['eˣ cos x', 'eˣ(sin x − cos x)', 'eˣ(cos x − sin x)']], ['eˣ cos x', 'eˣ(cos x − sin x)', [MI + 'eˣ sin x', 'eˣ(cos x + sin x)', 'eˣ(sin x − cos x)']], ['x e⁻ˣ', '(1 − x)e⁻ˣ', ['e⁻ˣ', '(x − 1)e⁻ˣ', '(1 + x)e⁻ˣ']]
  ];
  const DEXT = [
    ['f(x) = x e⁻ˣ', '極大値', '⟦1|e⟧', 'x = 1'], ['f(x) = x log x', '極小値', MI + '⟦1|e⟧', 'x = ⟦1|e⟧'], ['f(x) = ⟦log x|x⟧', '極大値', '⟦1|e⟧', 'x = e'], ['f(x) = x² e⁻ˣ', '極大値', '⟦4|e²⟧', 'x = 2'],
    ['f(x) = x + ⟦4|x⟧（x > 0）', '極小値', '4', 'x = 2'], ['f(x) = eˣ − x', '極小値', '1', 'x = 0'], ['f(x) = x − log x', '極小値', '1', 'x = 1'], ['f(x) = x − 2√x', '極小値', MI + '1', 'x = 1'], ['f(x) = ⟦x|x² + 1⟧', '極大値', '⟦1|2⟧', 'x = 1']
  ];
  const DEV = ['⟦1|e⟧', MI + '⟦1|e⟧', 'e', '1', '⟦4|e²⟧', '4', '0', MI + '1', '⟦1|2⟧', '2'];
  reg('h-m3-diff', 10, 60, (k, m, R) => {
    if (k === 0) {
      const [f, d] = DBAS[(m + R.int(0, 11)) % DBAS.length];
      return C({ tag: '導関数の公式', q: `関数 y = ${f} を微分しなさい。`, a: `y′ = ${d}`, ch: others(H.uniq(DBAS.map(x => x[1])), d, R, 4).map(x => `y′ = ${x}`), hint: '基本的な関数の導関数を思い出そう…', exp: `(${f})′ = ${d}` });
    }
    if (k === 1) {
      const a = R.int(2, 4), b = R.nz(-5, 5);
      if (m % 2 === 0) {
        const n = R.int(2, 5), in_ = lin(a, b), pw = e => (e === 1 ? `(${in_})` : `(${in_})${sp(e)}`);
        return C({ tag: '合成関数の微分', q: `関数 y = (${in_})${sp(n)} を微分しなさい。`, a: `y′ = ${n * a}${pw(n - 1)}`, ch: [`y′ = ${n}${pw(n - 1)}`, `y′ = ${n * a}${pw(n)}`, `y′ = ${a}${pw(n - 1)}`], hint: '{f(g(x))}′ = f′(g(x))・g′(x) …', exp: `y′ = ${n}${pw(n - 1)} × ${a} = ${n * a}${pw(n - 1)}` });
      }
      const t = R.int(0, 3), bb = Math.abs(b), in_ = lin(a, t >= 2 ? bb : b);
      const items = [[`sin(${in_})`, `${a} cos(${in_})`, [`cos(${in_})`, `${MI}${a} cos(${in_})`, `${a} sin(${in_})`]], [`e${sp(a + 'x')}`, `${a}e${sp(a + 'x')}`, [`e${sp(a + 'x')}`, `${a}xe${sp(a + 'x')}`, `e${sp((a - 1) + 'x')}`]], [`log(${in_})`, `⟦${a}|${in_}⟧`, [`⟦1|${in_}⟧`, `⟦${a}|x⟧`, `${a} log(${in_})`]], [`√(${in_})`, `⟦${a}|2√(${in_})⟧`, [`⟦1|2√(${in_})⟧`, `⟦${a}|√(${in_})⟧`, `2√(${in_})`]]];
      const [f, d, w] = items[t];
      return C({ tag: '合成関数の微分', q: `関数 y = ${f} を微分しなさい。`, a: `y′ = ${d}`, ch: w.map(x => `y′ = ${x}`), hint: '中身の微分 g′(x) をかけ忘れないように…', exp: `y′ = ${d}` });
    }
    if (k === 2) {
      const [f, d, w] = DPROD[(m + R.int(0, 8)) % DPROD.length];
      return C({ tag: '積の微分', q: `関数 y = ${f} を微分しなさい。`, a: `y′ = ${d}`, ch: w.map(x => `y′ = ${x}`), hint: '(fg)′ = f′g + fg′ …', exp: `積の微分法より y′ = ${d}` });
    }
    if (k === 3) {
      if (m % 2 === 0) {
        let a, c; do { a = R.int(-5, 5); c = R.nz(-5, 5); } while (a === c);
        const p = R.int(1, 3), num = p * c - a, den = `(${lin(1, c)})²`;
        const f = `⟦${lin(p, a)}|${lin(1, c)}⟧`;
        return C({ tag: '商の微分', q: `関数 y = ${f} を微分しなさい。`, a: `y′ = ${num < 0 ? MI : ''}⟦${Math.abs(num)}|${den}⟧`, ch: [`y′ = ${num < 0 ? '' : MI}⟦${Math.abs(num)}|${den}⟧`, `y′ = ⟦${p}|${lin(1, c)}⟧`, `y′ = ⟦${Math.abs(p * c + a) || 1}|${den}⟧`], hint: '(⟦f|g⟧)′ = ⟦f′g − fg′|g²⟧ …', exp: `y′ = ⟦${p}(${lin(1, c)}) − (${lin(p, a)})|${den}⟧ = ${num < 0 ? MI : ''}⟦${Math.abs(num)}|${den}⟧` });
      }
      const it = R.pick([['⟦log x|x⟧', '⟦1 − log x|x²⟧', ['⟦1|x²⟧', '⟦log x − 1|x²⟧', '⟦1 + log x|x²⟧']], ['⟦eˣ|x⟧', '⟦(x − 1)eˣ|x²⟧', ['⟦eˣ|x²⟧', '⟦(x + 1)eˣ|x²⟧', '⟦(1 − x)eˣ|x²⟧']], ['⟦x|eˣ⟧', '⟦1 − x|eˣ⟧', ['⟦x − 1|eˣ⟧', '⟦1|eˣ⟧', '⟦1 + x|eˣ⟧']], ['⟦1|x² + 1⟧', MI + '⟦2x|(x² + 1)²⟧', ['⟦2x|(x² + 1)²⟧', MI + '⟦1|(x² + 1)²⟧', '⟦1|2x⟧']]]);
      return C({ tag: '商の微分', q: `関数 y = ${it[0]} を微分しなさい。`, a: `y′ = ${it[1]}`, ch: it[2].map(x => `y′ = ${x}`), hint: '(⟦f|g⟧)′ = ⟦f′g − fg′|g²⟧ …', exp: `商の微分法より y′ = ${it[1]}` });
    }
    if (k === 4) {
      const a = R.int(1, 3), b = R.nz(-3, 3), n = R.int(2, 4), p = R.int(-1, 2), v = n * a * (a * p + b) ** (n - 1);
      return M({ tag: '微分係数', q: `関数 f(x) = (${lin(a, b)})${sp(n)} について、f′(${N(p)}) を求めなさい。`, a: v, ch: [n * (a * p + b) ** (n - 1), (a * p + b) ** n, v + a], hint: 'f′(x) = n・a(ax + b)ⁿ⁻¹ …', exp: `f′(x) = ${n * a}(${lin(a, b)})${n - 1 === 1 ? '' : sp(n - 1)} より f′(${N(p)}) = ${n * a} × ${P(a * p + b)}${n - 1 === 1 ? '' : sp(n - 1)} = ${N(v)}` });
    }
    if (k === 5) {
      const t = m % 3;
      if (t === 0) { const p = R.int(1, 4), s = R.chance(0.5) ? 1 : -1, pp = p * s; const eq = `y = ${rpoly([[-1, pp * pp, 'x'], [2, pp, '']])}`; return C({ tag: '接線の方程式', q: `曲線 y = ⟦1|x⟧ 上の点 (${N(pp)}, ${fd(1, pp)}) における接線の方程式を求めなさい。`, a: eq, ch: [`y = ${rpoly([[1, pp * pp, 'x'], [2, pp, '']])}`, `y = ${rpoly([[-1, pp * pp, 'x'], [1, pp, '']])}`, `y = ${rpoly([[-1, pp, 'x'], [2, pp, '']])}`], hint: 'y′ = −⟦1|x²⟧ で傾きを求めよう…', exp: `傾きは ${fd(-1, pp * pp)}。y − ${P(fd(1, pp))} = ${fd(-1, pp * pp)}(x − ${P(pp)}) より ${eq}`.replace(/− \(−([^)]*)\)/g, '+ $1') }); }
      if (t === 1) { const p = R.int(1, 4); const eq = `y = ${rpoly([[1, 2 * p, 'x'], [p, 2, '']])}`; return C({ tag: '接線の方程式', q: `曲線 y = √x 上の点 (${p * p}, ${p}) における接線の方程式を求めなさい。`, a: eq, ch: [`y = ${rpoly([[1, p, 'x'], [p, 2, '']])}`, `y = ${rpoly([[1, 2 * p, 'x'], [p, 1, '']])}`, `y = ${rpoly([[1, 2 * p, 'x'], [-p, 2, '']])}`], hint: 'y′ = ⟦1|2√x⟧ …', exp: `傾きは ⟦1|2√${p * p}⟧ = ${fd(1, 2 * p)}。y − ${p} = ${fd(1, 2 * p)}(x − ${p * p}) より ${eq}` }); }
      const it = R.pick([['y = eˣ', 'x = 0', 'y = x + 1', ['y = x', 'y = ex', 'y = x − 1']], ['y = log x', 'x = 1', 'y = x − 1', ['y = x + 1', 'y = x', 'y = ex − 1']], ['y = sin x', 'x = 0', 'y = x', ['y = x + 1', 'y = −x', 'y = 1']], ['y = log x', 'x = e', 'y = ⟦1|e⟧x', ['y = ex', 'y = ⟦1|e⟧x + 1', 'y = x − e']], ['y = eˣ', 'x = 1', 'y = ex', ['y = x + e', 'y = ex + 1', 'y = ex − e']], ['y = cos x', 'x = ⟦π|2⟧', 'y = −x + ⟦π|2⟧', ['y = x − ⟦π|2⟧', 'y = −x', 'y = −x − ⟦π|2⟧']]]);
      return C({ tag: '接線の方程式', q: `曲線 ${it[0]} の、${it[1]} の点における接線の方程式を求めなさい。`, a: it[2].replace('−', MI), ch: it[3].map(x => x.replace(/−/g, MI)), hint: '接線：y − f(a) = f′(a)(x − a) …', exp: `答えは ${it[2]}` });
    }
    if (k === 6) {
      const [f, kind, v, at] = DEXT[(m + R.int(0, 8)) % DEXT.length];
      return C({ tag: '極値', q: `関数 ${f} の${kind}を求めなさい。`, a: v, ch: others(DEV, v, R), hint: 'f′(x) = 0 となる x を求め、増減表をかこう…', exp: `${at} で${kind} ${v} をとる。` });
    }
    if (k === 7) {
      if (m % 2 === 0) {
        const a = R.int(1, 3), c = R.int(-5, 5);
        return M({ tag: '変曲点', q: `曲線 y = ${ex([[1, 'x⁴'], [-6 * a * a, 'x²'], [c, '']])} の変曲点の x 座標をすべて求めなさい。`, a: `x = ±${a}`, cmp: 'set', ch: [`x = ±${a * 2}`, `x = ${a}`, `x = 0, ±${a}`], hint: 'y″ = 0 となり、その前後で y″ の符号が変わる点…', exp: `y″ = 12x² − ${12 * a * a} = 12(x + ${a})(x − ${a})。x = ±${a} の前後で y″ の符号が変わる。` });
      }
      const a = R.nz(-3, 3), b = R.int(-4, 4), c = R.int(-4, 4), p = R.int(-2, 3), v = 6 * a * p + 2 * b;
      return M({ tag: '第2次導関数', q: `関数 f(x) = ${ex([[a, 'x³'], [b, 'x²'], [c, 'x']])} について、f″(${N(p)}) を求めなさい。`, a: v, ch: [3 * a * p * p + 2 * b * p + c, 6 * a * p + b, -v], hint: 'f′(x) を求めて、もう一度微分しよう…', exp: `f″(x) = ${ex([[6 * a, 'x'], [2 * b, '']])} より f″(${N(p)}) = ${N(v)}` });
    }
    if (k === 8) {
      const b = R.int(-6, 3), c = R.int(-5, 9), t = R.int(1, 4), vel = m % 2 === 0;
      const v = 3 * t * t + 2 * b * t + c, a = 6 * t + 2 * b;
      return M({ tag: '速度と加速度', q: `数直線上を動く点 P の時刻 t における座標が x = ${ex([[1, 't³'], [b, 't²'], [c, 't']])} であるとき、t = ${t} における P の${vel ? '速度' : '加速度'}を求めなさい。`, a: vel ? v : a, ch: vel ? [t ** 3 + b * t * t + c * t, a, v + 2] : [v, 6 * t, a + 2], hint: '速度 v = ⟦dx|dt⟧、加速度 α = ⟦dv|dt⟧ …', exp: `v = ${ex([[3, 't²'], [2 * b, 't'], [c, '']])}、α = ${ex([[6, 't'], [2 * b, '']])}。t = ${t} で ${vel ? '速度 ' + N(v) : '加速度 ' + N(a)}` });
    }
    const it = R.pick([[2, '1.01²', 0.01], [3, '1.01³', 0.01], [5, '1.002⁵', 0.002], [4, '1.003⁴', 0.003], [0.5, '√1.04', 0.04], [0.5, '√1.02', 0.02], [1 / 3, '∛1.03', 0.03], [1 / 3, '∛1.06', 0.06], [10, '1.001¹⁰', 0.001], [0.5, '√0.98', -0.02]]);
    const [n, disp, h] = it, v = dec(1 + n * h);
    return M({ tag: '1次の近似式', q: `1次の近似式 (1 + x)ᵖ ≒ 1 + px（|x| が小さいとき）を使って、${disp} の近似値を求めなさい。`, a: v, ch: [dec(1 + h), dec(1 + 2 * n * h), dec(1 - n * h)], hint: '(1 + x)ᵖ ≒ 1 + px …', exp: `${disp} = (1 ${h < 0 ? '−' : '+'} ${Math.abs(h)}) の ${n === 0.5 ? '⟦1|2⟧' : n === 1 / 3 ? '⟦1|3⟧' : n} 乗 ≒ 1 ${h < 0 ? '−' : '+'} ${dec(Math.abs(n * h))} = ${v}` });
  });

  // 積分法
  const IBAS = [['eˣ', 'eˣ + C'], ['⟦1|x⟧', 'log|x| + C'], ['cos x', 'sin x + C'], ['sin x', MI + 'cos x + C'], ['⟦1|cos²x⟧', 'tan x + C'], ['√x', '⟦2|3⟧x√x + C'], ['2ˣ', '⟦2ˣ|log 2⟧ + C'], ['e²ˣ', '⟦1|2⟧e²ˣ + C'], ['⟦1|x²⟧', MI + '⟦1|x⟧ + C'], ['cos 2x', '⟦1|2⟧sin 2x + C'], ['sin 3x', MI + '⟦1|3⟧cos 3x + C'], ['⟦1|2x + 1⟧', '⟦1|2⟧log|2x + 1| + C']];
  const IPART = [['∫₀¹ x eˣ dx', '1'], ['∫₀^π x sin x dx', 'π'], ['∫₁ᵉ log x dx', '1'], ['x cos x を 0 から ⟦π|2⟧ まで積分した値', '⟦π|2⟧ − 1'], ['∫₁ᵉ x log x dx', '⟦e² + 1|4⟧'], ['∫₀¹ x e⁻ˣ dx', '1 − ⟦2|e⟧'], ['x sin x を 0 から ⟦π|2⟧ まで積分した値', '1']];
  const IPV = ['1', 'π', '⟦π|2⟧ − 1', '⟦e² + 1|4⟧', '1 − ⟦2|e⟧', '⟦π|2⟧', 'e − 1', '2', '0', '⟦e²|4⟧', '⟦π|2⟧ + 1'];
  const IDEF = [['cos x を 0 から ⟦π|2⟧ まで積分した値', '1'], ['sin x を 0 から π まで積分した値', '2'], ['∫₁ᵉ ⟦1|x⟧ dx', '1'], ['∫₀¹ eˣ dx', 'e − 1'], ['⟦1|cos²x⟧ を 0 から ⟦π|4⟧ まで積分した値', '1'], ['sin 2x を 0 から ⟦π|2⟧ まで積分した値', '1'], ['eˣ を 0 から log 2 まで積分した値', '1'], ['∫₀¹ e²ˣ dx', '⟦e² − 1|2⟧']];
  const IDV = ['1', '2', 'e − 1', '⟦e² − 1|2⟧', 'e', '0', '⟦1|2⟧', 'π', 'e + 1'];
  reg('h-m3-int', 10, 60, (k, m, R) => {
    if (k === 0) {
      const [f, a] = IBAS[(m + R.int(0, 11)) % IBAS.length];
      return C({ tag: '不定積分の公式', q: `不定積分 ∫ ${f} dx を求めなさい（C は積分定数）。`, a, ch: others(IBAS.map(x => x[1]), a, R), hint: '微分すると中身にもどるものを選ぼう…', exp: `∫ ${f} dx = ${a}` });
    }
    if (k === 1) {
      const t = m % 3;
      if (t === 0) { const b = R.int(1, 3); return M({ tag: '定積分', q: `定積分 ∫₀${sp(b * b)} √x dx を求めなさい。`, a: fd(2 * b ** 3, 3), ch: [fd(b ** 3, 3), fd(b * b, 2), fd(2 * b * b, 3)], hint: '∫ √x dx = ⟦2|3⟧x√x + C …', exp: `[⟦2|3⟧x√x]₀${sp(b * b)} = ⟦2|3⟧ × ${b * b} × ${b} = ${fd(2 * b ** 3, 3)}` }); }
      if (t === 1) { const a = R.int(2, 6); return M({ tag: '定積分', q: `定積分 ∫₁${sp(a)} ⟦1|x²⟧ dx を求めなさい。`, a: fd(a - 1, a), ch: [fd(1, a), fd(a + 1, a), fd(a * a - 1, a * a)], hint: '∫ ⟦1|x²⟧ dx = −⟦1|x⟧ + C …', exp: `[−⟦1|x⟧]₁${sp(a)} = −⟦1|${a}⟧ + 1 = ${fd(a - 1, a)}` }); }
      const [q, a] = IDEF[(m + R.int(0, 7)) % IDEF.length];
      return C({ tag: '定積分', q: `${/^∫/.test(q) ? '定積分 ' + q : q} を求めなさい。`, a, ch: others(IDV, a, R), hint: '原始関数を求めて、上端 − 下端 …', exp: `答えは ${a}` });
    }
    if (k === 2) {
      if (m % 2 === 0) {
        const a = R.int(1, 3), b = R.int(1, 3), n = R.int(2, 4), num = (a + b) ** (n + 1) - b ** (n + 1), den = a * (n + 1);
        return M({ tag: '置換積分', q: `定積分 ∫₀¹ (${lin(a, b)})${sp(n)} dx を求めなさい。`, a: fd(num, den), ch: [fd(num, n + 1), fd((a + b) ** (n + 1), den), fd(num, a * n)], hint: `∫(ax + b)ⁿ dx = ⟦1|a⟧ × ⟦(ax + b)ⁿ⁺¹|n + 1⟧ + C …`, exp: `[⟦(${lin(a, b)})${sp(n + 1)}|${den}⟧]₀¹ = ⟦${(a + b) ** (n + 1)} − ${b ** (n + 1)}|${den}⟧ = ${fd(num, den)}` });
      }
      const n = R.int(1, 4), num = 2 ** (n + 1) - 1, den = 2 * (n + 1);
      return M({ tag: '置換積分', q: `定積分 ∫₀¹ x(x² + 1)${n === 1 ? '' : sp(n)} dx を求めなさい。`, a: fd(num, den), ch: [fd(num, n + 1), fd(2 ** (n + 1), den), fd(num, 2 * n)], hint: 'x² + 1 = t とおくと、2x dx = dt …', exp: `t = x² + 1 とおくと ∫₁² ⟦1|2⟧t${n === 1 ? '' : sp(n)} dt = [⟦t${sp(n + 1)}|${den}⟧]₁² = ${fd(num, den)}` });
    }
    if (k === 3) {
      const [q, a] = IPART[(m + R.int(0, 6)) % IPART.length];
      return C({ tag: '部分積分', q: `${/^∫/.test(q) ? '定積分 ' + q : q} を求めなさい。`, a, ch: others(IPV, a, R), hint: '∫ f g′ dx = fg − ∫ f′g dx …', exp: `部分積分法で計算すると ${a}` });
    }
    if (k === 4) {
      if (m % 3 === 2) { const kk = R.int(1, 4); return M({ tag: '面積', q: `曲線 y = ⟦1|x⟧ と x 軸、2直線 x = 1、x = e${sp(kk)} で囲まれた部分の面積を求めなさい。`, a: kk, ch: [kk + 1, `e${sp(kk)}`, kk * 2], hint: '∫ ⟦1|x⟧ dx = log x …', exp: `⟦1|x⟧ を 1 から e${sp(kk)} まで積分すると、log e${sp(kk)} − log 1 = ${kk}` }); }
      const pool = [[[1, 2], 'y = √x'], [[1, 1], 'y = x'], [[2, 1], 'y = x²'], [[3, 1], 'y = x³'], [[4, 1], 'y = x⁴']];
      const [A, B] = R.sample(pool, 2).sort((p, q) => p[0][0] / p[0][1] - q[0][0] / q[0][1]);
      const ia = F(A[0][1], A[0][0] + A[0][1]), ib = F(B[0][1], B[0][0] + B[0][1]), ar = F(ia.n * ib.d - ib.n * ia.d, ia.d * ib.d);
      return M({ tag: '面積', q: `0 ≦ x ≦ 1 の範囲で、2つの曲線 ${A[1]} と ${B[1]} で囲まれた部分の面積を求めなさい。`, a: ffd(ar), ch: [ffd(fadd(ia, ib)), ffd(ia), ffd(ib)], hint: '0 ≦ x ≦ 1 では、指数の小さいほうが上にある…', exp: `∫₀¹ {(${A[1].slice(4)}) − (${B[1].slice(4)})} dx = ${ffd(ia)} − ${ffd(ib)} = ${ffd(ar)}` });
    }
    if (k === 5) {
      const a = R.int(1, 3), t = m % 4;
      if (t === 3) { const r = R.int(1, 4); const v = piq(4 * r ** 3, 3); return M({ tag: '回転体の体積', q: `円 x² + y² = ${r * r} を x 軸のまわりに1回転してできる立体（球）の体積を求めなさい。`, a: v.a, acc: v.acc, ch: [pf(4 * r * r, 1), pf(2 * r ** 3, 3), pf(r ** 3, 1)], hint: 'V = π∫₋ᵣʳ (r² − x²) dx …', exp: `V = π∫ (${r * r} − x²) dx（${MI}${r} から ${r} まで）= ${v.a}` }); }
      const [num, den, f] = [[a ** 3, 3, 'y = x'], [a ** 5, 5, 'y = x²'], [a * a, 2, 'y = √x']][t];
      const v = piq(num, den);
      return M({ tag: '回転体の体積', q: `曲線 ${f}（0 ≦ x ≦ ${a}）と x 軸、直線 x = ${a} で囲まれた部分を、x 軸のまわりに1回転してできる立体の体積を求めなさい。`, a: v.a, acc: v.acc, ch: [pf(num, den * 2), pf(num, 1), pf(num * 2, den)], hint: 'V = π∫ y² dx …', exp: `V = π∫₀${sp(a)} ${['x²', 'x⁴', 'x'][t]} dx = ${v.a}` });
    }
    if (k === 6) {
      const p = R.int(1, 4);
      if (m % 2 === 0) return M({ tag: '区分求積法', q: `n → ∞ のとき、⟦1|n⟧{(⟦1|n⟧)${sp(p)} + (⟦2|n⟧)${sp(p)} + … + (⟦n|n⟧)${sp(p)}} の極限値を求めなさい。`.replace(/\)¹/g, ')'), a: fd(1, p + 1), ch: [fd(1, p), fd(p, p + 1), '1'], hint: '⟦1|n⟧Σ f(⟦k|n⟧) → ∫₀¹ f(x) dx …', exp: `∫₀¹ x${p === 1 ? '' : sp(p)} dx = ${fd(1, p + 1)}` });
      const pp = R.int(1, 3), num = 2 ** (pp + 1) - 1;
      return M({ tag: '区分求積法', q: `n → ∞ のとき、⟦1|n⟧{(1 + ⟦1|n⟧)${sp(pp)} + (1 + ⟦2|n⟧)${sp(pp)} + … + (1 + ⟦n|n⟧)${sp(pp)}} の極限値を求めなさい。`.replace(/\)¹/g, ')'), a: fd(num, pp + 1), ch: [fd(1, pp + 1), fd(2 ** (pp + 1), pp + 1), fd(num, pp)], hint: '⟦1|n⟧Σ f(1 + ⟦k|n⟧) → ∫₁² f(x) dx …', exp: `∫₁² x${pp === 1 ? '' : sp(pp)} dx = ⟦${2 ** (pp + 1)} − 1|${pp + 1}⟧ = ${fd(num, pp + 1)}` });
    }
    if (k === 7) {
      if (m % 2 === 0) {
        const a = R.nz(-3, 4), b = R.int(-5, 5), c = R.int(-5, 5), lo = R.int(0, 2);
        const ft = ex([[a, 't²'], [b, 't'], [c, '']]), fx = ex([[a, 'x²'], [b, 'x'], [c, '']]);
        return M({ tag: '微分と積分の関係', q: `⟦d|dx⟧ ∫${sb(lo)}${sp('x')} (${ft}) dt を計算しなさい。`, a: fx, ch: [ex([[2 * a, 'x'], [b, '']]), ex([[a, 'x²'], [b, 'x']]), rpoly([[a, 3, 'x³'], [b, 2, 'x²'], [c, 1, 'x']])], hint: '⟦d|dx⟧ ∫ₐˣ f(t) dt = f(x) …', exp: `⟦d|dx⟧ ∫ₐˣ f(t) dt = f(x) より ${fx}` });
      }
      const it = R.pick([['cos t', 'cos x', ['sin x', MI + 'sin x', 'cos t']], ['log t', 'log x', ['⟦1|x⟧', 'x log x − x', 'log t']], ['eᵗ²', 'eˣ²', ['2xeˣ²', 'eˣ', 'eᵗ²']], ['sin t', 'sin x', [MI + 'cos x', 'cos x', 'sin t']]]);
      const f = it[0];
      return C({ tag: '微分と積分の関係', q: `⟦d|dx⟧ ∫₁${sp('x')} ${f} dt を計算しなさい。`, a: it[1], ch: it[2], hint: '⟦d|dx⟧ ∫ₐˣ f(t) dt = f(x) …', exp: `f(t) の t を x にかえて ${it[1]}` });
    }
    if (k === 8) {
      const a = R.int(1, 3), p = R.nz(-3, 3), q = R.int(-3, 3), r = R.int(-4, 4), s = R.int(-4, 4);
      const num = 2 * (q * a ** 3 + 3 * s * a), den = 3;
      return M({ tag: '偶関数・奇関数の定積分', q: `定積分 ∫${sb(N(-a))}${sp(a)} (${ex([[p, 'x³'], [q, 'x²'], [r, 'x'], [s, '']])}) dx を求めなさい。`, a: fd(num, den), ch: [fd(num / 2, den), fd(num + 6, den), '0'], hint: '奇関数（x³, x）の部分は 0、偶関数の部分は 2∫₀ᵃ …', exp: `奇関数の部分は 0。2∫₀${sp(a)} (${ex([[q, 'x²'], [s, '']])}) dx = ${fd(num, den)}` });
    }
    const c = R.int(1, 3), T = c + R.int(1, 3), a = R.int(1, 2), dist = m % 2 === 0;
    const dn = a * (c * c + (T - c) ** 2), disp = a * (T * T - 2 * c * T);
    return M({ tag: '道のり', q: `数直線上を動く点 P の時刻 t における速度が v = ${a === 1 ? `t − ${c}` : `${a}(t − ${c})`} で表される。t = 0 から t = ${T} までの、P の${dist ? '動いた道のり' : '位置の変化量（移動後の座標 − 移動前の座標）'}を求めなさい。`, a: dist ? fd(dn, 2) : fd(disp, 2), ch: dist ? [fd(disp, 2), fd(a * T * T, 2), fd(dn + 2, 2)] : [fd(dn, 2), fd(-disp, 2), fd(a * T * T, 2)], hint: dist ? '道のりは ∫|v| dt（v の符号が変わるところで分ける）…' : '位置の変化量は ∫ v dt …', exp: dist ? `v は t = ${c} で符号が変わる。∫₀${sp(c)} (−v) dt + ∫${sb(c)}${sp(T)} v dt = ${fd(a * c * c, 2)} + ${fd(a * (T - c) ** 2, 2)} = ${fd(dn, 2)}` : `∫₀${sp(T)} ${a === 1 ? '' : a}(t − ${c}) dt = ${fd(disp, 2)}` });
  });

  // ================= 数学C =================
  const VA = 'a⃗', VB = 'b⃗', VC = 'c⃗';
  const vec = (x, y, z) => (z === undefined ? `(${N(x)}, ${N(y)})` : `(${N(x)}, ${N(y)}, ${N(z)})`);
  const ANG = [[[1, 2], [3, 1], 45], [[2, 1], [1, 3], 45], [[1, -2], [3, -1], 45], [[2, -1], [-1, 3], 135], [[1, 2], [-3, -1], 135], [[2, 3], [-3, 2], 90], [[1, 4], [4, -1], 90], [[1, 0], [1, 1], 45], [[1, 1], [-1, 0], 135], [[3, 1], [1, 2], 45], [[1, 3], [-1, -2], 135]];
  reg('h-mc-vec', 10, 60, (k, m, R) => {
    if (k === 0) {
      const a1 = R.int(-4, 4), a2 = R.int(-4, 4), b1 = R.int(-4, 4), b2 = R.int(-4, 4), p = R.nz(-3, 3), q = R.nz(-3, 3);
      const x = p * a1 + q * b1, y = p * a2 + q * b2;
      return M({ tag: 'ベクトルの成分', q: `${VA} = ${vec(a1, a2)}、${VB} = ${vec(b1, b2)} のとき、${ex([[p, VA], [q, VB]])} を成分で表しなさい。`, a: vec(x, y), cmp: 'xy', ch: [vec(p * a1 - q * b1, p * a2 - q * b2), vec(y, x), vec(x + 1, y)], hint: '成分ごとに計算しよう…', exp: `(${p * a1 === 0 ? 0 : N(p * a1)} ${q * b1 < 0 ? '−' : '+'} ${Math.abs(q * b1)}, ${N(p * a2)} ${q * b2 < 0 ? '−' : '+'} ${Math.abs(q * b2)}) = ${vec(x, y)}` });
    }
    if (k === 1) {
      const a1 = R.int(-4, 4), a2 = R.int(-4, 4), b1 = R.int(-4, 4), b2 = R.int(-4, 4), p = R.nz(-2, 2), q = R.nz(-2, 2);
      const x = p * a1 + q * b1, y = p * a2 + q * b2, s = x * x + y * y; if (!s) return null;
      return M({ tag: 'ベクトルの大きさ', q: `${VA} = ${vec(a1, a2)}、${VB} = ${vec(b1, b2)} のとき、|${ex([[p, VA], [q, VB]])}| を求めなさい。`, a: sqrtStr(s), ch: [String(Math.abs(x) + Math.abs(y)), String(s), sqrtStr(s + 1)], hint: `(x, y) の大きさは √(x² + y²) …`, exp: `${ex([[p, VA], [q, VB]])} = ${vec(x, y)}。大きさは √(${x * x} + ${y * y}) = ${sqrtStr(s)}` });
    }
    if (k === 2) {
      const three = m % 2 === 1, a = [R.int(-4, 4), R.int(-4, 4), R.int(-4, 4)], b = [R.int(-4, 4), R.int(-4, 4), R.int(-4, 4)];
      const n = three ? 3 : 2, dot = a.slice(0, n).reduce((s, v, j) => s + v * b[j], 0);
      return M({ tag: '内積', q: `${VA} = ${three ? vec(...a) : vec(a[0], a[1])}、${VB} = ${three ? vec(...b) : vec(b[0], b[1])} のとき、内積 ${VA}・${VB} を求めなさい。`, a: dot, ch: [-dot, dot + 1, a.slice(0, n).reduce((s, v, j) => s + v + b[j], 0)], hint: '(a₁, a₂)・(b₁, b₂) = a₁b₁ + a₂b₂ …', exp: `${a.slice(0, n).map((v, j) => `${P(v)} × ${P(b[j])}`).join(' + ')} = ${N(dot)}` });
    }
    if (k === 3) {
      if (m % 2 === 0) {
        const [a, b, deg] = ANG[R.int(0, ANG.length - 1)];
        return M({ tag: 'ベクトルのなす角', q: `${VA} = ${vec(...a)}、${VB} = ${vec(...b)} のなす角 θ を求めなさい（0° ≦ θ ≦ 180°）。`, a: `${deg}°`, ch: [45, 60, 90, 120, 135, 150, 30].filter(x => x !== deg).slice(0, 4).map(x => x + '°'), hint: 'cos θ = ⟦a⃗・b⃗||a⃗||b⃗|⟧ …', exp: `${VA}・${VB} = ${N(a[0] * b[0] + a[1] * b[1])}、|${VA}| = ${sqrtStr(a[0] ** 2 + a[1] ** 2)}、|${VB}| = ${sqrtStr(b[0] ** 2 + b[1] ** 2)}。cos θ = ${['⟦1|√2⟧', '0', MI + '⟦1|√2⟧'][[45, 90, 135].indexOf(deg)]} より θ = ${deg}°` });
      }
      const deg = R.pick([60, 120, 45, 135, 30, 150]); let A, Bs, D;
      if (deg === 60 || deg === 120) { let a, b; do { a = R.int(1, 6); b = R.int(1, 6); } while ((a * b) % 2); A = a; Bs = String(b); D = (deg === 60 ? 1 : -1) * a * b / 2; }
      else if (deg === 45 || deg === 135) { A = R.int(1, 5); Bs = '√2'; D = (deg === 45 ? 1 : -1) * A; }
      else { A = 2 * R.int(1, 3); Bs = '√3'; D = (deg === 30 ? 1 : -1) * A / 2 * 3; }
      return M({ tag: 'ベクトルのなす角', q: `|${VA}| = ${A}、|${VB}| = ${Bs}、${VA}・${VB} = ${N(D)} のとき、${VA} と ${VB} のなす角 θ を求めなさい（0° ≦ θ ≦ 180°）。`, a: `${deg}°`, ch: [30, 45, 60, 90, 120, 135, 150].filter(x => x !== deg && x !== 180 - deg).slice(0, 3).concat([180 - deg]).map(x => x + '°'), hint: 'cos θ = ⟦a⃗・b⃗||a⃗||b⃗|⟧ …', exp: `cos θ = ⟦${N(D)}|${A} × ${Bs}⟧ = ${{ 60: '⟦1|2⟧', 120: MI + '⟦1|2⟧', 45: '⟦1|√2⟧', 135: MI + '⟦1|√2⟧', 30: '⟦√3|2⟧', 150: MI + '⟦√3|2⟧' }[deg]} より θ = ${deg}°` });
    }
    if (k === 4) {
      const A = R.int(1, 5), B = R.int(1, 5), D = R.int(-A * B + 1, A * B - 1), t = m % 3;
      const [nm, s, form] = [[`|${VA} + ${VB}|`, A * A + 2 * D + B * B, `|${VA}|² + 2${VA}・${VB} + |${VB}|²`], [`|${VA} − ${VB}|`, A * A - 2 * D + B * B, `|${VA}|² − 2${VA}・${VB} + |${VB}|²`], [`|2${VA} − ${VB}|`, 4 * A * A - 4 * D + B * B, `4|${VA}|² − 4${VA}・${VB} + |${VB}|²`]][t];
      if (s <= 0) return null;
      return M({ tag: 'ベクトルの大きさと内積', q: `|${VA}| = ${A}、|${VB}| = ${B}、${VA}・${VB} = ${N(D)} のとき、${nm} を求めなさい。`, a: sqrtStr(s), ch: [String(s), sqrtStr(A * A + B * B), String(t === 0 ? A + B : Math.abs(A - B) || A + B + 1)], hint: `${nm}² を展開しよう…`, exp: `${nm}² = ${form} = ${s} より ${nm} = ${sqrtStr(s)}` });
    }
    if (k === 5) {
      let p, q, r; do { p = R.nz(-4, 4); q = R.nz(-4, 4); r = R.nz(-6, 6); } while ((p * q) % r !== 0);
      const kk = -p * q / r;
      return M({ tag: 'ベクトルの垂直', q: `${VA} = (${N(p)}, k)、${VB} = ${vec(q, r)} が垂直になるように、k の値を定めなさい。`, a: kk, ch: [-kk, fd(r, q), kk + 1], hint: '垂直 ⇔ 内積 = 0 …', exp: `${VA}・${VB} = ${ex([[p * q, ''], [r, 'k']])} = 0 より k = ${N(kk)}` });
    }
    if (k === 6) {
      let p, q, r; do { p = R.nz(-4, 4); q = R.nz(-4, 4); r = R.nz(-6, 6); } while ((p * r) % q !== 0);
      const kk = p * r / q;
      return M({ tag: 'ベクトルの平行', q: `${VA} = (${N(p)}, k)、${VB} = ${vec(q, r)} が平行になるように、k の値を定めなさい。`, a: kk, ch: [-kk, -p * q / r === kk ? kk + 2 : fd(-p * q, r), kk + 1], hint: `平行 ⇔ ${VA} = t${VB} となる実数 t がある（a₁b₂ − a₂b₁ = 0）…`, exp: `${N(p)} × ${P(r)} − k × ${P(q)} = 0 より k = ${N(kk)}` });
    }
    if (k === 7) {
      const t = m % 3;
      if (t === 2) return C({ tag: '位置ベクトル', q: `3点 A(${VA})、B(${VB})、C(${VC}) を頂点とする △ABC の重心 G の位置ベクトルを求めなさい。`, a: `⟦${VA} + ${VB} + ${VC}|3⟧`, ch: [`${VA} + ${VB} + ${VC}`, `⟦${VA} + ${VB} + ${VC}|2⟧`, `⟦${VA} + ${VB}|2⟧ + ${VC}`], hint: '重心は3頂点の平均…', exp: `重心 G は ⟦${VA} + ${VB} + ${VC}|3⟧` });
      let mm, nn; do { mm = R.int(1, 5); nn = R.int(1, 5); } while (gcd(mm, nn) !== 1 || (t === 1 && mm === nn));
      const ext = t === 1, den = ext ? mm - nn : mm + nn;
      const fm = (x, y, d) => rpoly([[x, d, VA], [y, d, VB]]);
      const ans = fm(ext ? -nn : nn, mm, den);
      return C({ tag: '位置ベクトル', q: `2点 A(${VA})、B(${VB}) を結ぶ線分 AB を ${mm} : ${nn} に${ext ? '外分' : '内分'}する点 P の位置ベクトルを求めなさい。`, a: ans, ch: [fm(ext ? -mm : mm, nn, ext ? nn - mm : den), fm(ext ? nn : -nn, mm, mm + nn), fm(mm, nn, mm + nn) === ans ? fm(1, 1, 2) : fm(mm, nn, mm + nn)], hint: ext ? `外分点は ⟦−n a⃗ + m b⃗|m − n⟧ …` : `内分点は ⟦n a⃗ + m b⃗|m + n⟧ …`, exp: `${ext ? `⟦−${nn}${VA} + ${mm}${VB}|${mm} − ${nn}⟧` : `⟦${nn}${VA} + ${mm}${VB}|${mm} + ${nn}⟧`} = ${ans}`.replace(/⟦−1a⃗/, '⟦−a⃗').replace(/⟦1a⃗/, '⟦a⃗').replace(/\+ 1b⃗/, '+ b⃗') });
    }
    if (k === 8) {
      const a = [R.int(-4, 4), R.int(-4, 4), R.int(-4, 4)];
      if (m % 2 === 0) { const s = a[0] ** 2 + a[1] ** 2 + a[2] ** 2; if (!s) return null; return M({ tag: '空間ベクトル', q: `空間のベクトル ${VA} = ${vec(...a)} の大きさを求めなさい。`, a: sqrtStr(s), ch: [String(Math.abs(a[0]) + Math.abs(a[1]) + Math.abs(a[2])), String(s), sqrtStr(s + 1)], hint: '|a⃗| = √(a₁² + a₂² + a₃²) …', exp: `√(${a.map(v => v * v).join(' + ')}) = ${sqrtStr(s)}` }); }
      const b = [R.int(-4, 4), R.int(-4, 4), R.int(-4, 4)], s = a.reduce((t, v, j) => t + (v - b[j]) ** 2, 0); if (!s) return null;
      return M({ tag: '空間の2点間の距離', q: `2点 A${vec(...a)}、B${vec(...b)} 間の距離を求めなさい。`, a: sqrtStr(s), ch: [String(a.reduce((t, v, j) => t + Math.abs(v - b[j]), 0)), String(s), sqrtStr(s + 2)], hint: 'AB = √{(x₂ − x₁)² + (y₂ − y₁)² + (z₂ − z₁)²} …', exp: `AB = √(${a.map((v, j) => (v - b[j]) ** 2).join(' + ')}) = ${sqrtStr(s)}` });
    }
    const P3 = () => [R.int(-5, 5), R.int(-5, 5), R.int(-5, 5)];
    if (m % 2 === 0) {
      let A, B, Cc; do { A = P3(); B = P3(); Cc = P3(); } while ([0, 1, 2].some(j => (A[j] + B[j] + Cc[j]) % 3 !== 0));
      const g = [0, 1, 2].map(j => (A[j] + B[j] + Cc[j]) / 3);
      return M({ tag: '重心の座標', q: `空間の3点 A${vec(...A)}、B${vec(...B)}、C${vec(...Cc)} を頂点とする △ABC の重心 G の座標を求めなさい。`, a: vec(...g), cmp: 'xy', ch: [vec(...g.map(v => -v)), vec(...[0, 1, 2].map(j => A[j] + B[j] + Cc[j])), vec(g[1], g[0], g[2])], hint: '重心は (⟦x₁ + x₂ + x₃|3⟧, …) …', exp: `G = (${[0, 1, 2].map(j => `⟦${N(A[j] + B[j] + Cc[j])}|3⟧`).join(', ')}) = ${vec(...g)}` });
    }
    let A, B; do { A = P3(); B = P3(); } while ([0, 1, 2].some(j => (A[j] + B[j]) % 2 !== 0) || A.join() === B.join());
    const mid = [0, 1, 2].map(j => (A[j] + B[j]) / 2);
    return M({ tag: '中点の座標', q: `空間の2点 A${vec(...A)}、B${vec(...B)} を結ぶ線分 AB の中点の座標を求めなさい。`, a: vec(...mid), cmp: 'xy', ch: [vec(...[0, 1, 2].map(j => A[j] + B[j])), vec(...[0, 1, 2].map(j => (B[j] - A[j]) / 2)).replace(/\.5/g, '.5'), vec(...mid.map(v => -v))], hint: '中点は (⟦x₁ + x₂|2⟧, …) …', exp: `(${[0, 1, 2].map(j => `⟦${N(A[j] + B[j])}|2⟧`).join(', ')}) = ${vec(...mid)}` });
  });

  // 平面上の曲線と複素数平面
  const ARGS = [[1, 1, 1, 1, 45], [-1, 1, 1, 1, 135], [-1, 1, -1, 1, 225], [1, 1, -1, 1, 315], [1, 1, 1, 3, 60], [-1, 1, 1, 3, 120], [-1, 1, -1, 3, 240], [1, 1, -1, 3, 300], [1, 3, 1, 1, 30], [-1, 3, 1, 1, 150], [-1, 3, -1, 1, 210], [1, 3, -1, 1, 330], [0, 1, 1, 1, 90], [-1, 1, 0, 1, 180], [0, 1, -1, 1, 270]];
  const COSH = { 0: [2, 1], 30: [1, 3], 45: [1, 2], 60: [1, 1], 90: [0, 1], 120: [-1, 1], 135: [-1, 2], 150: [-1, 3], 180: [-2, 1], 210: [-1, 3], 225: [-1, 2], 240: [-1, 1], 270: [0, 1], 300: [1, 1], 315: [1, 2], 330: [1, 3] };
  const cosH = d => { const [c, r] = COSH[d]; return [d === 210 || d === 150 ? -1 : c, r]; };
  const sinH = d => cosH((d + 270) % 360);
  reg('h-mc-curve', 10, 60, (k, m, R) => {
    if (k === 0) {
      const p = R.nz(-4, 4), xy = m % 2 === 0, foc = m % 4 < 2;
      const eqs = xy ? `y² = ${ex([[4 * p, 'x']])}` : `x² = ${ex([[4 * p, 'y']])}`;
      if (foc) return M({ tag: '放物線', q: `放物線 ${eqs} の焦点の座標を求めなさい。`, a: xy ? pt(p, 0) : pt(0, p), cmp: 'xy', ch: [xy ? pt(-p, 0) : pt(0, -p), xy ? pt(4 * p, 0) : pt(0, 4 * p), xy ? pt(0, p) : pt(p, 0)], hint: xy ? '放物線 y² = 4px の焦点は (p, 0) …' : '放物線 x² = 4py の焦点は (0, p) …', exp: `${eqs} = 4・${P(p)}・${xy ? 'x' : 'y'} より焦点は ${xy ? pt(p, 0) : pt(0, p)}` });
      const v = xy ? 'x' : 'y';
      return M({ tag: '放物線', q: `放物線 ${eqs} の準線の方程式を求めなさい。`, a: `${v} = ${N(-p)}`, ch: [`${v} = ${N(p)}`, `${v} = ${N(-4 * p)}`, `${v} = ${N(-2 * p)}`], hint: xy ? '放物線 y² = 4px の準線は x = −p …' : '放物線 x² = 4py の準線は y = −p …', exp: `p = ${N(p)} より準線は ${v} = ${N(-p)}` });
    }
    if (k === 1) {
      const [a, b] = R.pick([[5, 4], [5, 3], [13, 12], [13, 5], [3, 2], [4, 2], [3, 1], [4, 3], [10, 6], [10, 8]]), sw = R.chance(0.4);
      const A2 = sw ? b * b : a * a, B2 = sw ? a * a : b * b, c = sqrtStr(a * a - b * b), eq = `⟦x²|${A2}⟧ + ⟦y²|${B2}⟧ = 1`;
      if (m % 3 === 2) return M({ tag: '楕円', q: `楕円 ${eq} の長軸の長さを求めなさい。`, a: 2 * a, ch: [2 * b, a, a * a], hint: '長軸の長さは 2 ×（大きいほうの半径）…', exp: `長軸の半分は ${a} なので、長さは ${2 * a}` });
      const fm = (s, y) => (y ? `(0, ${s}), (0, ${MI}${s})` : `(${s}, 0), (${MI}${s}, 0)`);
      return C({ tag: '楕円', q: `楕円 ${eq} の焦点の座標を求めなさい。`, a: fm(c, sw), ch: [fm(c, !sw), fm(sqrtStr(a * a + b * b), sw), fm(String(a), sw)], hint: '焦点は長軸上にあり、c = √(a² − b²) …', exp: `√(${a * a} − ${b * b}) = ${c} より、焦点は ${fm(c, sw)}` });
    }
    if (k === 2) {
      const a = R.int(1, 5), b = R.int(1, 5), eq = `⟦x²|${a * a}⟧ − ⟦y²|${b * b}⟧ = 1`.replace('⟦x²|1⟧', 'x²').replace('⟦y²|1⟧', 'y²');
      if (m % 2 === 0) { const c = sqrtStr(a * a + b * b), fm = s => `(${s}, 0), (${MI}${s}, 0)`; return C({ tag: '双曲線', q: `双曲線 ${eq} の焦点の座標を求めなさい。`, a: fm(c), ch: [fm(sqrtStr(Math.abs(a * a - b * b)) || '1'), `(0, ${c}), (0, ${MI}${c})`, fm(String(a + b))].filter(x => x !== fm(c)), hint: '双曲線の焦点は c = √(a² + b²) …', exp: `√(${a * a} + ${b * b}) = ${c} より、焦点は ${fm(c)}` }); }
      if (a === b && R.chance(0.5)) return null;
      const sl = (n, d) => { const f = F(n, d); return f.n === f.d ? 'x' : `${fd(f.n, f.d)}x`; };
      return C({ tag: '双曲線', q: `双曲線 ${eq} の漸近線の方程式を求めなさい。`, a: `y = ±${sl(b, a)}`, ch: H.uniq([`y = ±${sl(a, b)}`, `y = ±${sl(b * b, a * a)}`, `y = ${sl(b, a)}`, `y = ±${sl(2 * b, a)}`, `y = ±${sl(b, 2 * a)}`]).filter(x => x !== `y = ±${sl(b, a)}`).slice(0, 3), hint: '⟦x²|a²⟧ − ⟦y²|b²⟧ = 1 の漸近線は y = ±⟦b|a⟧x …', exp: `y = ±${fd(b, a)}x`.replace('±1x', '±x') });
    }
    if (k === 3) {
      const a = R.int(-6, 6), b = R.nz(-6, 6), t = m % 3;
      if (t === 0) return M({ tag: '複素数の絶対値', q: `複素数 ${cx(a, b)} の絶対値を求めなさい。`, a: sqrtStr(a * a + b * b), ch: [String(Math.abs(a) + Math.abs(b)), String(a * a + b * b), sqrtStr(Math.abs(a * a - b * b) || 2)], hint: '|a + bi| = √(a² + b²) …', exp: `√(${a * a} + ${b * b}) = ${sqrtStr(a * a + b * b)}` });
      const c = R.int(-4, 4), d = R.nz(-4, 4), s1 = a * a + b * b, s2 = c * c + d * d;
      if (t === 1) return M({ tag: '複素数の絶対値', q: `z = ${cx(a, b)}、w = ${cx(c, d)} のとき、|zw| を求めなさい。`, a: sqrtStr(s1 * s2), ch: [sqrtStr(s1 + s2), String(s1 * s2), sqrtStr(s1 * s2 + 1)], hint: '|zw| = |z||w| …', exp: `|z| = ${sqrtStr(s1)}、|w| = ${sqrtStr(s2)} より |zw| = ${sqrtStr(s1 * s2)}` });
      return M({ tag: '2点間の距離', q: `複素数平面上の2点 A(${cx(a, b)})、B(${cx(c, d)}) 間の距離を求めなさい。`, a: sqrtStr((a - c) ** 2 + (b - d) ** 2), ch: [sqrtStr(s1 + s2), String(Math.abs(a - c) + Math.abs(b - d)), String((a - c) ** 2 + (b - d) ** 2)], hint: '距離は |β − α| …', exp: `|(${cx(c, d)}) − (${cx(a, b)})| = |${cx(c - a, d - b)}| = ${sqrtStr((a - c) ** 2 + (b - d) ** 2)}` });
    }
    if (k === 4) {
      const [ac, ar, bc, br, deg] = ARGS[R.int(0, ARGS.length - 1)], s = R.int(1, 3);
      const z = cxr(ac * s, ar, bc * s, br), mod2 = ac * ac * ar + bc * bc * br, r = rad(s, 1, mod2);
      if (m % 2 === 0) { const v = piq(deg, 180); return C({ tag: '偏角', q: `複素数 ${z} の偏角 θ を求めなさい（0 ≦ θ < 2π）。`, a: `θ = ${v.a}`, ch: [pf(180 - deg, 180), pf((deg + 180) % 360, 180), pf((360 - deg) % 360, 180), pf((deg + 90) % 360, 180)].filter(x => x !== v.a).slice(0, 3).map(x => `θ = ${x}`), hint: '複素数平面に点をとって、実軸の正の向きからの角を考えよう…', exp: `|z| = ${r}。偏角は ${v.a}` }); }
      const fm = (rr, d) => `${rr === '1' ? '' : rr}(cos ${pf(d, 180)} + i sin ${pf(d, 180)})`;
      return C({ tag: '極形式', q: `複素数 ${z} を極形式で表しなさい（偏角 θ は 0 ≦ θ < 2π）。`, a: fm(r, deg), ch: [fm(r, (deg + 180) % 360), fm(String(s * mod2) === r ? String(s) : String(s * mod2), deg), fm(r, (360 - deg) % 360)].filter(x => x !== fm(r, deg)), hint: 'r = |z|、θ は偏角…', exp: `|z| = ${r}、偏角 ${pf(deg, 180)} より ${fm(r, deg)}` });
    }
    if (k === 5) {
      const t = m % 3;
      if (t === 0) {
        const n = R.int(2, 10); let re = 1, im = 0; for (let j = 0; j < n; j++) { const nr = re - im, ni = re + im; re = nr; im = ni; }
        return M({ tag: 'ド・モアブルの定理', q: `(1 + i)${sp(n)} を計算しなさい。`, a: cx(re, im), ch: [cx(-re, im), cx(re, -im), cx(2 ** n, 0) === cx(re, im) ? cx(-(2 ** n), 0) : cx(2 ** n, 0)], hint: `1 + i = √2(cos ⟦π|4⟧ + i sin ⟦π|4⟧) …`, exp: `(√2)${sp(n)}(cos ${pf(n, 4)} + i sin ${pf(n, 4)}) = ${cx(re, im)}` });
      }
      if (t === 1) {
        const n = R.int(2, 6), d = (60 * n) % 360, [cc] = cosH(d), [scc, sr] = sinH(d);
        const re = 2 ** (n - 1) * cc, imc = 2 ** (n - 1) * scc;
        const ans = cxr(re, 1, imc, sr === 1 ? 1 : 3);
        return C({ tag: 'ド・モアブルの定理', q: `(1 + √3 i)${sp(n)} を計算しなさい。`, a: ans, ch: [cxr(-re, 1, imc, sr === 1 ? 1 : 3), cxr(re, 1, -imc, sr === 1 ? 1 : 3), cxr(2 ** n, 1, 0, 1) === ans ? cxr(-(2 ** n), 1, 0, 1) : cxr(2 ** n, 1, 0, 1), cxr(re, 1, imc, 1)].filter(x => x !== ans), hint: '1 + √3 i = 2(cos ⟦π|3⟧ + i sin ⟦π|3⟧) …', exp: `2${sp(n)}(cos ${pf(n, 3)} + i sin ${pf(n, 3)}) = ${ans}` });
      }
      const kk = R.pick([3, 4, 6, 8, 12]), n = kk / 2 * R.pick([1, 2, 3]) / (kk % 2 ? 1 : 1);
      const nn = Math.round(n), tot = (nn / kk) % 2, v = Math.abs(tot) < 1e-9 ? '1' : Math.abs(tot - 0.5) < 1e-9 ? 'i' : Math.abs(tot - 1) < 1e-9 ? MI + '1' : Math.abs(tot - 1.5) < 1e-9 ? MI + 'i' : null;
      if (!v || !Number.isInteger(n)) return null;
      return C({ tag: 'ド・モアブルの定理', q: `(cos ${pf(1, kk)} + i sin ${pf(1, kk)})${sp(nn)} を計算しなさい。`, a: v, ch: ['1', 'i', MI + '1', MI + 'i'].filter(x => x !== v), hint: '(cos θ + i sin θ)ⁿ = cos nθ + i sin nθ …', exp: `cos ${pf(nn, kk)} + i sin ${pf(nn, kk)} = ${v}` });
    }
    if (k === 6) {
      const a = R.nz(-5, 5), b = R.nz(-5, 5), t = R.int(0, 3);
      const res = [[-b, a], [b, -a], [-a, -b], [a - b, a + b]][t], how = ['⟦π|2⟧ 回転', MI + '⟦π|2⟧ 回転', 'π 回転', '⟦π|4⟧ 回転して √2 倍'][t], mul = ['i', MI + 'i', MI + '1', '1 + i'][t];
      return M({ tag: '複素数平面と回転', q: `複素数平面上で、点 z = ${cx(a, b)} を原点のまわりに ${how}した点を表す複素数を求めなさい。`, a: cx(...res), ch: [cx(res[1], res[0]), cx(-res[0], -res[1]), cx(b, a)], hint: `${how.replace('回転', '')}の回転は、${mul} をかけること…`, exp: `(${cx(a, b)}) × (${mul}) = ${cx(...res)}` });
    }
    if (k === 7) {
      const a = R.int(-6, 6), b = R.nz(-6, 6), t = m % 3;
      if (t === 0) return M({ tag: '共役複素数', q: `z = ${cx(a, b)} のとき、z z̄ の値を求めなさい（z̄ は z の共役複素数）。`, a: a * a + b * b, ch: [a * a - b * b, 2 * a, sqrtStr(a * a + b * b)], hint: 'z z̄ = |z|² = a² + b² …', exp: `(${cx(a, b)})(${cx(a, -b)}) = ${a * a} + ${b * b} = ${a * a + b * b}` });
      if (t === 1) return M({ tag: '共役複素数', q: `z = ${cx(a, b)} のとき、z + z̄ の値を求めなさい（z̄ は z の共役複素数）。`, a: 2 * a, ch: [cx(0, 2 * b), a * a + b * b, -2 * a], hint: 'z̄ = a − bi …', exp: `(${cx(a, b)}) + (${cx(a, -b)}) = ${N(2 * a)}` });
      return M({ tag: '共役複素数', q: `z = ${cx(a, b)} のとき、z − z̄ を求めなさい（z̄ は z の共役複素数）。`, a: cx(0, 2 * b), ch: [String(2 * a), cx(0, -2 * b), cx(2 * a, 2 * b)], hint: 'z̄ = a − bi …', exp: `(${cx(a, b)}) − (${cx(a, -b)}) = ${cx(0, 2 * b)}` });
    }
    if (k === 8) {
      let a, b, c, d; do { a = R.int(-6, 6); b = R.int(-6, 6); c = R.int(-6, 6); d = R.int(-6, 6); } while ((a + c) % 2 || (b + d) % 2 || (a === c && b === d));
      return M({ tag: '中点', q: `複素数平面上の2点 A(${cx(a, b)})、B(${cx(c, d)}) を結ぶ線分 AB の中点を表す複素数を求めなさい。`, a: cx((a + c) / 2, (b + d) / 2), ch: [cx(a + c, b + d), cx((c - a) / 2, (d - b) / 2), cx((b + d) / 2, (a + c) / 2)], hint: '中点は ⟦α + β|2⟧ …', exp: `⟦(${cx(a, b)}) + (${cx(c, d)})|2⟧ = ${cx((a + c) / 2, (b + d) / 2)}` });
    }
    const t = m % 3;
    if (t === 0) {
      const a = R.int(2, 5); let b; do { b = R.int(1, 5); } while (b === a);
      const fm = (A, B) => `⟦x²|${A}⟧ + ⟦y²|${B}⟧ = 1`;
      return C({ tag: '媒介変数表示', q: `媒介変数表示 x = ${a} cos θ、y = ${b === 1 ? '' : b + ' '}sin θ で表される曲線の方程式を求めなさい。`, a: fm(a * a, b * b), ch: [fm(a, b), fm(b * b, a * a), `⟦x²|${a * a}⟧ − ⟦y²|${b * b}⟧ = 1`], hint: 'cos²θ + sin²θ = 1 を使おう…', exp: `cos θ = ⟦x|${a}⟧、sin θ = ⟦y|${b}⟧ を cos²θ + sin²θ = 1 に代入して ${fm(a * a, b * b)}`.replace('⟦y|1⟧', 'y') });
    }
    if (t === 1) {
      const p = R.nz(-3, 3), q = R.int(-4, 4), ans = `y = ${ex([[1, 'x²'], [-2 * p, 'x'], [p * p + q, '']])}`;
      return M({ tag: '媒介変数表示', q: `媒介変数表示 x = ${lin(1, p, 't')}、y = ${ex([[1, 't²'], [q, '']])} で表される曲線の方程式を、y = (x の式) の形で求めなさい。`, a: ans, ch: [`y = ${ex([[1, 'x²'], [2 * p, 'x'], [p * p + q, '']])}`, `y = ${ex([[1, 'x²'], [-2 * p, 'x'], [q, '']])}`, `y = ${ex([[1, 'x²'], [-p, 'x'], [p * p + q, '']])}`], hint: 't を消去しよう（t = x の式）…', exp: `t = ${lin(1, -p)} を代入して y = (${lin(1, -p)})² ${q < 0 ? '−' : '+'} ${Math.abs(q)} = ${ans.slice(4)}` });
    }
    const r = R.pick([2, 4, 6]), deg = R.pick([30, 45, 60, 120, 135, 150, 210, 240, 300, 315, 330]);
    const [cc, cr] = cosH(deg), [sc, sr] = sinH(deg), h = r / 2;
    const ans = `(${rn(h * cc, cr)}, ${rn(h * sc, sr)})`;
    return C({ tag: '極座標', q: `極座標が (${r}, ${pf(deg, 180)}) である点の直交座標を求めなさい。`, a: ans, ch: [`(${rn(h * sc, sr)}, ${rn(h * cc, cr)})`, `(${rn(-h * cc, cr)}, ${rn(h * sc, sr)})`, `(${rn(h * cc, cr)}, ${rn(-h * sc, sr)})`].filter(x => x !== ans), hint: 'x = r cos θ、y = r sin θ …', exp: `x = ${r} cos ${pf(deg, 180)} = ${rn(h * cc, cr)}、y = ${r} sin ${pf(deg, 180)} = ${rn(h * sc, sr)}` });
  });

  Object.keys(COUNT).forEach(id => { if (SG.UNIT[id]) SG.UNIT[id].n = COUNT[id]; });
})(SG);

/* Study Go — 高校の知識問題の共通部品
   SG.HS.more(教科, 単元id, spec) … 同じ書き方で、前からある問題の後ろに足す（番号は変わらない）
   SG.HS.unit(教科, 単元id, { sets, facts, calc, tag, hint })
   sets  : 用語と説明のペア。[用語, 説明, 読み（あれば記述でも答えられる）, グループ]
           qa（用語 → 説明）と qb（説明 → 用語）の2方向で出す。dir: 'a' / 'r' で片方だけ
   facts : [問題, 答え, [まちがい], 解説, 読み, ヒント] か、問題オブジェクトそのもの
   calc  : [[(R) => 問題, 回数], …] 数値を変えて出す計算問題 */
(function (SG) {
  'use strict';
  const uniq = a => Array.from(new Set(a));
  const GEN = { ja: 'kokuGen', en: 'engGen', sc: 'sciGen', so: 'socGen', ma: 'mathGen' };
  const fill = (t, o) => String(t).replace(/\{(\w)\}/g, (m, k) => (o[k] === undefined ? m : o[k]));
  const COUNT = {};

  function pickOthers(list, j, field, R) {
    const me = list[j], grp = me[3];
    const same = list.filter((x, k) => k !== j && grp !== undefined && x[3] === grp);
    const rest = list.filter((x, k) => k !== j && !(grp !== undefined && x[3] === grp));
    const out = [];
    R.shuffle(same).concat(R.shuffle(rest)).forEach(x => { const v = String(x[field]); if (v !== String(me[field]) && !out.includes(v) && out.length < 3) out.push(v); });
    return out;
  }

  function build(it, R) {
    if (it.k === 'g') { const o = it.fn(R); if (o && !o.tag) o.tag = it.tag; return o; }
    if (it.k === 'f' && !Array.isArray(it.f)) {
      // そのまま使う問題オブジェクト（英語の記述・並べかえなど）
      const o = Object.assign({}, it.f);
      o.tag = o.tag || it.tag; o.hint = o.hint || it.hint;
      o.ch = R.shuffle(uniq((o.ch || []).map(String)).filter(c => c !== String(o.a))).slice(0, 3);
      if (!o.inp && !o.w && !o.mode) o.mode = 'choice';
      return o;
    }
    if (it.k === 'f') {
      const [q, a, ch, exp, kana, hint] = it.f;
      const o = { tag: it.f[6] || it.tag, q, a: String(a), ch: R.shuffle(uniq(ch.map(String)).filter(c => c !== String(a))).slice(0, 3), exp: exp || `答え：${a}`, hint: hint || it.hint };
      if (kana) { o.inp = 'kana'; o.acc = [].concat(kana); if (!hint) o.hint = `最初の文字は「${[].concat(kana)[0][0]}」だよ…`; } else o.mode = 'choice';
      return o;
    }
    const { set, j, dir } = it, [t, d, kana] = set.list[j], v = { t, d };
    const exp = set.exp ? fill(set.exp, v) : `${t}：${d}`;
    if (dir === 0) {
      const o = { tag: set.tag || it.tag, q: fill(set.qa, v), a: String(d), ch: pickOthers(set.list, j, 1, R), exp, hint: set.hint || it.hint };
      if (set.inA) { o.inp = 'kana'; o.acc = [String(d)]; o.hint = `最初の文字は「${String(d)[0]}」だよ…`; } else o.mode = 'choice';
      return o;
    }
    const o = { tag: set.tag || it.tag, q: fill(set.qb, v), a: String(t), ch: pickOthers(set.list, j, 0, R), exp, hint: set.hint || it.hint };
    if (kana && set.kana !== false) { o.inp = 'kana'; o.acc = [].concat(kana); o.hint = `最初の文字は「${[].concat(kana)[0][0]}」だよ…`; } else o.mode = 'choice';
    return o;
  }

  function itemsOf(id, spec) {
    const tag = spec.tag || (SG.UNIT[id] && (SG.UNIT[id].short || SG.UNIT[id].name)) || '', hint = spec.hint || '学んだことを思い出そう…';
    const items = [];
    (spec.sets || []).forEach(set => set.list.forEach((p, j) => {
      if (set.dir !== 'r') items.push({ k: 'p', set, j, dir: 0, tag, hint });
      if (set.dir !== 'a') items.push({ k: 'p', set, j, dir: 1, tag, hint });
    }));
    (spec.facts || []).forEach(f => items.push({ k: 'f', f, tag, hint }));
    (spec.calc || []).forEach(([fn, times, tg]) => { for (let n = 0; n < (times || 1); n++) items.push({ k: 'g', fn, tag: tg || tag }); });
    return items;
  }

  function unit(sub, id, spec) {
    const map = SG[GEN[sub]] = SG[GEN[sub]] || {}, items = itemsOf(id, spec);
    const order = SG.makeR(SG.hashStr(id + ':hs')).shuffle(items.map((_, k) => k));
    const L = items.length;
    map[id] = (i, R) => build(items[order[i % L]], R);
    COUNT[id] = L;
    if (SG.UNIT[id]) SG.UNIT[id].n = L;
    return L;
  }

  function more(sub, id, spec) {
    const map = SG[GEN[sub]], n = COUNT[id] || SG.UNIT[id].n, base = map[id], items = itemsOf(id, spec), L = n + items.length, B = items.length;
    const order = SG.makeR(SG.hashStr(id + ':hs2')).shuffle(items.map((_, k) => k));
    // bank() は同じ問題が出たとき i + 2520 でつくり直す。前からある番号は、前とまったく同じ問題になるように base へそのままわたす
    map[id] = (i, R) => (i % 2520 < n ? base(i, R) : build(items[order[(i - n) % B]], R));
    COUNT[id] = L;
    if (SG.UNIT[id]) SG.UNIT[id].n = L;
    return L;
  }

  SG.HS = { unit, more, COUNT, uniq, fill };
})(SG);

/* Study Go — 高校数学の問題の追加 その1（v1.5.0）：数学Ⅰ・A・Ⅱ。文章題と、条件を組み合わせて考える問題
   道具は hs-ma.js の SG.HS_MA、足すしくみは hs-kit.js の SG.HS.more */
(function (SG) {
  'use strict';
  const H = SG.HS_MA; if (!H || !SG.HS) return;
  const { M, C, rad, lin, fact, nCr, nPr, dec, pt, sp, pf, pacc, pr, uniq } = H;
  const { gcd, N, P, fd, ex, sqrtStr, sqrtSimp } = SG;
  const A = (id, spec) => SG.HS.more('ma', id, spec);
  // m = 数字や式をキーで入力しても答えられる問題、c = 選ぶだけの問題
  const m = (tag, q, a, ch, hint, exp, x) => M(Object.assign({ tag, q, a, ch, hint, exp }, x));
  const c = (tag, q, a, ch, hint, exp, x) => C(Object.assign({ tag, q, a, ch, hint, exp }, x));
  const tab = (head, rows) => ({ t: 'table', head, rows });
  const sq = k => (k < 0 ? '−' : '+') + ' ' + Math.abs(k);     // 「+ 3」「− 3」
  const sh = (v, p) => (p === 0 ? v : `(${lin(1, -p, v)})`);     // (x − p)
  const sh2 = (v, p) => sh(v, p) + '²';
  const fl = Math.floor, ab = Math.abs;
  const divs = n => { const o = []; for (let k = 1; k <= n; k++) if (n % k === 0) o.push(k); return o; };
  const nonSq = (R, a, b) => { let v; do v = R.int(a, b); while (Number.isInteger(Math.sqrt(v))); return v; };

  // ================= 数学Ⅰ =================
  A('h-m1-num', { calc: [
    [R => { const n = nonSq(R, 5, 60), a = fl(Math.sqrt(n)); return m('整数部分と小数部分', `√${n} の整数部分を a、小数部分を b とするとき、b² + 2ab の値を求めなさい。`, n - a * a, [n, a * a, n + a], 'b = √n − a。b² + 2ab = (a + b)² − a² と考えよう…', `${a} < √${n} < ${a + 1} より a = ${a}、b = √${n} − ${a}。b² + 2ab = (a + b)² − a² = ${n} − ${a * a} = ${n - a * a}`); }, 3],
    [R => { const k = R.int(3, 7), t = R.int(0, 1); return t ? m('式の値', `x + ⟦1|x⟧ = ${k} のとき、x³ + ⟦1|x³⟧ の値を求めなさい。`, k ** 3 - 3 * k, [k ** 3, k ** 3 - 3, k ** 3 + 3 * k], 'x³ + y³ = (x + y)³ − 3xy(x + y)。x × ⟦1|x⟧ = 1 …', `${k}³ − 3 × 1 × ${k} = ${k ** 3 - 3 * k}`) : m('式の値', `x + ⟦1|x⟧ = ${k} のとき、x² + ⟦1|x²⟧ の値を求めなさい。`, k * k - 2, [k * k, k * k + 2, 2 * k], '両辺を2乗すると x² + 2 + ⟦1|x²⟧ …', `(x + ⟦1|x⟧)² − 2 = ${k * k} − 2 = ${k * k - 2}`); }, 4],
    [R => { const [a, b] = R.pick([[3, 2], [5, 2], [5, 3], [7, 2], [7, 3], [7, 5], [11, 2], [6, 5]]); return c('二重根号', `√(${a + b} + 2√${a * b}) を簡単にしなさい。`, `√${a} + √${b}`, [`√${a} − √${b}`, `√${a + b} + √${a * b}`, `√${a + b + 2}`], '和が前の数、積が根号の中の数になる2つの数をさがそう…', `和が ${a + b}、積が ${a * b} になる2数は ${a} と ${b}。√(${a} + ${b} + 2√(${a} × ${b})) = √${a} + √${b}`); }, 3],
    [R => { const a = R.int(1, 3), b = R.int(a + 1, 5); return c('4次式の因数分解', `次の式を因数分解しなさい。\nx⁴ − ${a * a + b * b}x² + ${a * a * b * b}`, `(x + ${a})(x − ${a})(x + ${b})(x − ${b})`, [`(x² + ${a * a})(x² + ${b * b})`, `(x + ${a})²(x − ${b})²`, `(x + ${a * a})(x − ${a * a})(x + ${b * b})(x − ${b * b})`.replace('(x + 1)(x − 1)(x + 1)', '(x + 1)(x + 1)(x + 1)')], 'x² を1つの文字とみよう…', `x² = X とおくと X² − ${a * a + b * b}X + ${a * a * b * b} = (X − ${a * a})(X − ${b * b})。さらに因数分解して (x + ${a})(x − ${a})(x + ${b})(x − ${b})`); }, 3],
    [R => { const k = R.int(1, 6), s = R.pick([1, -1]); const f = (u, v, w) => `a² + b² ${u < 0 ? '−' : '+'} 2ab ${v < 0 ? '−' : '+'} ${2 * k}a ${w < 0 ? '−' : '+'} ${2 * k}b + ${k * k}`; return c('おきかえを使う展開', `次の式を展開しなさい。\n(a ${s < 0 ? '−' : '+'} b + ${k})²`, f(s, 1, s), [f(-s, 1, -s), f(s, -1, -s), `a² + b² + ${k * k}`], 'a と b の部分を1つの文字とみよう…', `(a ${s < 0 ? '−' : '+'} b)² + 2 × ${k}(a ${s < 0 ? '−' : '+'} b) + ${k}² = ${f(s, 1, s)}`); }, 3],
    [R => { const p = R.pick([120, 150, 180]), q = R.pick([60, 80, 90]), n = R.pick([15, 20, 25]), k = R.int(4, n - 5), B = q * n + (p - q) * k + R.int(1, p - q - 1); return m('不等式の文章題', `1個 ${p} 円のりんごと1個 ${q} 円のみかんを、合わせて ${n} 個買う。代金を ${B} 円以下にするとき、りんごは最大で何個買えるか。`, k, [k + 1, k - 1, fl(B / p)], 'りんごを x 個として、代金の不等式をつくろう…', `りんごを x 個とすると ${p}x + ${q}(${n} − x) ≦ ${B}。${p - q}x ≦ ${B - q * n} より x ≦ ${dec((B - q * n) / (p - q)).slice(0, 5)}…。最大で ${k} 個`); }, 3],
    [R => { const n = nonSq(R, 3, 40), r = Math.sqrt(n), a = R.chance(0.5) ? fl(r) + R.int(1, 2) : fl(r) - R.int(0, 1), neg = r < a; return c('絶対値をはずす', `|√${n} − ${a}| を、絶対値記号を使わないで表しなさい。`, neg ? `${a} − √${n}` : `√${n} − ${a}`, [neg ? `√${n} − ${a}` : `${a} − √${n}`, `√${n} + ${a}`, `−√${n} − ${a}`], '√ と整数の大きさをくらべて、中が正か負かを考えよう…', `√${n} ${neg ? '<' : '>'} ${a} なので、中は${neg ? '負。符号を変えて' : '正。そのまま'} ${neg ? `${a} − √${n}` : `√${n} − ${a}`}`); }, 3],
    [R => { const [a, b] = R.pick([[3, 2], [5, 3], [7, 5], [6, 5], [5, 4], [7, 6], [3, 1], [5, 1]]), d = a - b, s = sqrtSimp(a * b), g = gcd(gcd(a + b, 2 * s.k), d), f = (sg) => { const u = (a + b) / g, v = 2 * s.k / g, top = `${u} ${sg} ${v === 1 ? '' : v}√${s.r}`; return d / g === 1 ? top : `⟦${top}|${d / g}⟧`; }; const S = v => (Number.isInteger(Math.sqrt(v)) ? String(Math.sqrt(v)) : '√' + v); return c('分母の有理化（和と差）', `次の式の分母を有理化しなさい。\n⟦${S(a)} + ${S(b)}|${S(a)} − ${S(b)}⟧`, f('+'), [f('−'), `${a + b} + 2√${a * b}`, `√${a * b}`], '分母と分子に、分母の符号を変えた式をかけよう…', `分母は ${a} − ${b} = ${d}、分子は (${S(a)} + ${S(b)})² = ${a + b} + 2√${a * b}。答えは ${f('+')}`); }, 3]
  ] });

  A('h-m1-set', { calc: [
    [R => { const n = R.pick([60, 90, 100, 120, 150, 200]), [p, q, r] = R.pick([[2, 3, 5], [2, 3, 7], [3, 4, 5], [2, 5, 7]]); let v = 0; for (let k = 1; k <= n; k++) if (k % p && k % q && k % r) v++; const f = d => fl(n / d), s1 = f(p) + f(q) + f(r), l = (x, y) => x * y / gcd(x, y), s2 = f(l(p, q)) + f(l(q, r)) + f(l(p, r)), s3 = f(l(l(p, q), r)); return m('3つの集合の要素の個数', `1 から ${n} までの整数のうち、${p} の倍数でも ${q} の倍数でも ${r} の倍数でもないものは何個あるか。`, v, [n - v, v + s3, n - s1 > 0 ? n - s1 : v + 3], 'n(A ∪ B ∪ C) = 1つずつの和 − 2つずつの重なり + 3つの重なり …', `いずれかの倍数は ${s1} − ${s2} + ${s3} = ${s1 - s2 + s3} 個。${n} − ${s1 - s2 + s3} = ${v}`); }, 4],
    [R => { const n = R.pick([40, 50, 80, 100]), a = R.int(fl(n * 0.5), fl(n * 0.7)), b = R.int(fl(n * 0.4), fl(n * 0.6)), z = R.int(2, fl(n * 0.08) + 2), v = a + b - (n - z); return m('アンケートと集合', `${n} 人にアンケートをとったところ、犬が好きな人は ${a} 人、猫が好きな人は ${b} 人、どちらも好きでない人は ${z} 人だった。犬も猫も好きな人は何人か。`, v, [a + b - n > 0 ? a + b - n : v + 1, v + z * 2, a - b > 0 ? a - b : v + 2], '「少なくとも一方が好き」な人の数を先に求めよう…', `少なくとも一方が好きな人は ${n} − ${z} = ${n - z} 人。${a} + ${b} − ${n - z} = ${v} 人`); }, 4],
    [R => { const n = R.pick([50, 60, 80, 100]), a = R.int(fl(n * 0.6), fl(n * 0.8)), b = R.int(fl(n * 0.5), fl(n * 0.58)); return m('共通部分の最小値', `${n} 人のうち、数学が好きな人は ${a} 人、英語が好きな人は ${b} 人である。数学も英語も好きな人は、最も少なくて何人か。`, a + b - n, [b, a - b, n - a], '全員が「少なくとも一方が好き」のとき、重なりが最も小さくなるよ…', `n(A ∩ B) = ${a} + ${b} − n(A ∪ B)。n(A ∪ B) が最大の ${n} のとき最小で ${a + b - n} 人（最大は ${b} 人）`); }, 3],
    [R => { const [a, b] = R.pick([[12, 18], [24, 36], [20, 30], [16, 24], [30, 45], [28, 42], [18, 45]]), x = divs(a), y = divs(b), w = x.filter(k => y.includes(k)), t = R.int(0, 1), u = x.length + y.length - w.length; return m('約数の集合', `${a} の正の約数の集合を A、${b} の正の約数の集合を B とする。${t ? 'A ∪ B' : 'A ∩ B'} の要素の個数を求めなさい。`, t ? u : w.length, [t ? w.length : u, x.length + y.length, t ? x.length : y.length], 'A ∩ B は、最大公約数の約数の集合になるよ…', `A は ${x.length} 個、B は ${y.length} 個。A ∩ B = {${w.join(', ')}} の ${w.length} 個${t ? `。A ∪ B は ${x.length} + ${y.length} − ${w.length} = ${u} 個` : ''}`); }, 3],
    [R => { const b = R.nz(-6, 6), t = R.int(0, 1); return c('条件と定数の範囲', `x は実数とする。「x > a」が「x > ${N(b)}」であるための${t ? '必要条件' : '十分条件'}となるような、定数 a の値の範囲を求めなさい。`, t ? `a ≦ ${N(b)}` : `a ≧ ${N(b)}`, [t ? `a ≧ ${N(b)}` : `a ≦ ${N(b)}`, t ? `a < ${N(b)}` : `a > ${N(b)}`, `a = ${N(b)}`], '集合の包含関係を、数直線で考えよう。十分条件は「小さいほうの集合」…', t ? `「x > ${N(b)} ならば x > a」が真になればよいので a ≦ ${N(b)}` : `「x > a ならば x > ${N(b)}」が真になればよいので a ≧ ${N(b)}`); }, 3]
  ], facts: [
    ['次の命題のうち、真であるものはどれか（x, y は実数）。', 'x > 0 かつ y > 0 ならば xy > 0', ['xy > 0 ならば x > 0 かつ y > 0', 'x² = y² ならば x = y', 'x + y > 0 ならば xy > 0'], 'ほかの反例は、順に x = y = −1、x = 1 と y = −1、x = 3 と y = −1。'],
    ['次の命題のうち、偽であるものはどれか（n は整数）。', 'n が 6 の倍数でないならば、n は 3 の倍数でない', ['n が 6 の倍数ならば、n は 3 の倍数である', 'n² が偶数ならば、n は偶数である', 'n が奇数ならば、n² は奇数である'], '反例は n = 3。6 の倍数でないが、3 の倍数である。'],
    ['「x ≠ 1 または y ≠ 1」の否定はどれか。', 'x = 1 かつ y = 1', ['x = 1 または y = 1', 'x ≠ 1 かつ y ≠ 1', 'x + y = 2'], 'ド・モルガンの法則で「または」は「かつ」に変わる。'],
    ['命題「x + y が無理数ならば、x, y の少なくとも一方は無理数である」を証明するとき、対偶として正しいものはどれか。', 'x, y がともに有理数ならば、x + y は有理数である', ['x, y がともに無理数ならば、x + y は無理数である', 'x + y が有理数ならば、x, y はともに有理数である', 'x, y の一方が有理数ならば、x + y は有理数である'], '「少なくとも一方は無理数」の否定は「ともに有理数」。対偶は真なので、もとの命題も真。'],
    ['空集合 ∅ について正しいものはどれか。', 'どんな集合の部分集合でもある', ['要素が1個ある', '要素は 0 である', '部分集合をもたない'], '∅ の部分集合は ∅ 自身。{0} は要素が1個ある集合なので、空集合ではない。'],
    ['四角形について、「ひし形である」ことは「平行四辺形である」ための何か。', '十分条件であるが必要条件でない', ['必要条件であるが十分条件でない', '必要十分条件である', '必要条件でも十分条件でもない'], 'ひし形はすべて平行四辺形だが、平行四辺形がひし形とは限らない。'],
    ['三角形について、「3つの角が等しい」ことは「3つの辺が等しい」ための何か。', '必要十分条件である', ['必要条件であるが十分条件でない', '十分条件であるが必要条件でない', '必要条件でも十分条件でもない'], 'どちらも正三角形であることを表している。']
  ] });

  A('h-m1-quad', { calc: [
    [R => { const k = R.int(3, 12), L = 4 * k; return m('最大値の文章題', `長さ ${L} cm のひもで長方形をつくる。面積の最大値は何 cm² か。`, k * k, [L * L, 2 * k * k, (2 * k) ** 2], '縦を x cm とすると、横は（ひもの半分）− x …', `縦を x とすると、面積は x(${2 * k} − x) = −(x − ${k})² + ${k * k}。x = ${k} のとき最大で ${k * k} cm²`, { un: 'cm²' }); }, 3],
    [R => { const u = R.int(8, 14), v = u + 2 * R.int(1, 5), p = 5 * (u + v); return m('売り上げの最大', `ある商品は、1個 ${10 * u} 円で売ると1日に ${10 * v} 個売れる。1個の値段を 10 円上げるごとに、売れる数は 10 個ずつ減る。1日の売り上げが最大になるのは、1個何円のときか。`, p, [p - 10, p + 10, 10 * v], '値段を 10x 円上げたとして、売り上げを x の二次関数で表そう…', `10x 円上げると、売り上げは (${10 * u} + 10x)(${10 * v} − 10x) = −100(x − ${(v - u) / 2})² + ${100 * ((u + v) / 2) ** 2}。x = ${(v - u) / 2} のとき最大なので、${p} 円`); }, 3],
    [R => { const k = R.int(1, 6), v = 10 * k, t = R.int(0, 1); return m('投げ上げと二次関数', `地上から秒速 ${v} m で真上に投げ上げたボールの、t 秒後の高さを h = ${v}t − 5t²（m）とする。${t ? 'ボールが最も高くなるのは何秒後か。' : 'ボールの最高の高さは何 m か。'}`, t ? k : 5 * k * k, t ? [2 * k, k + 1, 5 * k] : [10 * k * k, 5 * k, v], '平方完成して、頂点を求めよう…', `h = −5(t − ${k})² + ${5 * k * k}。${k} 秒後に最高の高さ ${5 * k * k} m になる`); }, 4],
    [R => { const a = R.int(1, 3), b = R.nz(-5, 5), k = R.nz(-6, 6), f = (x, y, z) => 'y = ' + ex([[x, 'x²'], [y, 'x'], [z, '']]), t = R.int(0, 2), ans = [f(-a, -b, -k), f(a, -b, k), f(-a, b, -k)][t]; return c('対称移動', `放物線 ${f(a, b, k)} を、${['x 軸', 'y 軸', '原点'][t]}に関して対称移動した放物線の式はどれか。`, ans, [f(-a, -b, -k), f(a, -b, k), f(-a, b, -k), f(-a, b, k)].filter(s => s !== ans), 'x 軸対称は y を −y に、y 軸対称は x を −x に、原点対称は両方をおきかえよう…', `${['y を −y', 'x を −x', 'x を −x、y を −y'][t]} におきかえて整理すると ${ans}`); }, 3],
    [R => { const k = R.int(1, 6), t = R.int(0, 1); return c('解の符号と定数', `二次方程式 x² − 2kx + ${k * k} = 0 が、異なる2つの${t ? '負' : '正'}の解をもつような、定数 k の値の範囲を求めなさい。`, t ? `k < −${k}` : `k > ${k}`, [t ? `k > ${k}` : `k < −${k}`, `k < −${k}, ${k} < k`, `−${k} < k < ${k}`], '判別式 D > 0 と、軸の位置、f(0) > 0 の3つを確かめよう…', `D/4 = k² − ${k * k} > 0 より k < −${k}, ${k} < k。軸 x = k が${t ? '負' : '正'}であることと f(0) = ${k * k} > 0 を合わせて ${t ? `k < −${k}` : `k > ${k}`}`); }, 3],
    [R => { const a = R.nz(-2, 2), b = R.int(-3, 3), k = R.int(-4, 4), f = x => a * x * x + b * x + k, e = (x, y, z) => 'y = ' + ex([[x, 'x²'], [y, 'x'], [z, '']]); return m('3点を通る放物線', `3点 ${pt(0, k)}、${pt(1, f(1))}、${pt(-1, f(-1))} を通る放物線をグラフとする二次関数を求めなさい。`, e(a, b, k), [e(a, -b, k), e(-a, b, k), e(a, b, -k)], 'y = ax² + bx + c に3点の座標を代入しよう…', `y = ax² + bx + c とおくと c = ${N(k)}、a + b + c = ${N(f(1))}、a − b + c = ${N(f(-1))}。これを解いて a = ${N(a)}、b = ${N(b)}`); }, 3],
    [R => { const p = R.int(-3, 3), d = R.pick([2, 3, 5, 6, 7, 8, 10, 12]), b = -2 * p, k = p * p - d; return m('x 軸から切り取る線分', `放物線 y = ${ex([[1, 'x²'], [b, 'x'], [k, '']])} が x 軸から切り取る線分の長さを求めなさい。`, rad(2, 1, d), [rad(1, 1, d), String(2 * d), rad(4, 1, d)], 'x 軸との2つの共有点の x 座標の差だよ…', `x = ${p === 0 ? '' : N(p) + ' '}± √${d}。差は 2√${d}${rad(2, 1, d) === `2√${d}` ? '' : ` = ${rad(2, 1, d)}`}`); }, 3],
    [R => { const p = R.int(-3, 4), d = R.pick([2, 3, 5, 6, 7, 8, 10, 12, 15]), r = fl(Math.sqrt(d)); return m('二次不等式の整数解', `二次不等式 ${ex([[1, 'x²'], [-2 * p, 'x'], [p * p - d, '']])} < 0 を満たす整数 x の個数を求めなさい。`, 2 * r + 1, [2 * r, 2 * r + 2, d], '解の公式で両端を求めて、およその値を考えよう…', `${p === 0 ? '−' : N(p) + ' − '}√${d} < x < ${p === 0 ? '' : N(p) + ' + '}√${d}。${r} < √${d} < ${r + 1} なので、整数は ${N(p - r)} から ${N(p + r)} までの ${2 * r + 1} 個`); }, 3]
  ] });

  A('h-m1-trig', { calc: [
    [R => { const d = R.pick([10, 12, 15, 20, 30]), t = R.pick([30, 45, 60]), a = t === 45 ? String(d) : t === 60 ? rad(d, 1, 3) : rad(d, 3, 3); return m('高さの測量', `木の根もとから ${d} m はなれた地点で、木の先端を見上げた角（仰角）を測ると ${t}° だった。目の高さを考えないとき、木の高さは何 m か。`, a, [t === 60 ? rad(d, 3, 3) : rad(d, 1, 3), rad(d, 2, 3), t === 45 ? rad(d, 1, 2) : String(d)], '高さ = 距離 × tan（仰角）…', `${d} × tan ${t}° = ${a} m`); }, 3],
    [R => { const e = R.pick([2, 3, 6, 9, 12]), t = R.int(0, 1), hh = rad(e, 3, 6), v = rad(e ** 3, 12, 2); return m('正四面体', `1辺の長さが ${e} の正四面体の${t ? '体積' : '高さ'}を求めなさい。`, t ? v : hh, t ? [rad(e ** 3, 4, 2), rad(e ** 3, 12, 3), rad(e ** 3, 6, 2)] : [rad(e, 2, 3), rad(e, 3, 3), rad(e, 2, 6)], '頂点から底面に下ろした垂線の足は、底面の正三角形の外接円の中心だよ…', t ? `底面積は ${rad(e * e, 4, 3)}、高さは ${hh}。体積は ⟦1|3⟧ × 底面積 × 高さ = ${v}` : `底面の外接円の半径は ${rad(e, 3, 3)}。高さは √(${e}² − (${rad(e, 3, 3)})²) = ${hh}`); }, 3],
    [R => { const [a, b, x, y] = R.pick([[8, 5, 3, 5], [8, 5, 5, 3], [8, 3, 3, 5], [8, 3, 5, 3], [8, 7, 1, 7], [8, 7, 7, 1], [7, 5, 2, 5]].filter(s => s[0] ** 2 + s[1] ** 2 - s[0] * s[1] === s[2] ** 2 + s[3] ** 2 + s[2] * s[3])), e = a * a + b * b - a * b; return m('円に内接する四角形と余弦定理', `円に内接する四角形 ABCD で、AB = ${a}、BC = ${b}、CD = ${x}、∠B = 60° のとき、DA の長さを求めなさい。`, y, [y + 1, y + 3, a + b - x], '対角線 AC を求めて、∠D = 180° − 60° = 120° を使おう…', `AC² = ${a * a} + ${b * b} − ${a * b} = ${e}。∠D = 120° なので、DA = x とすると x² + ${x * x} + ${x === 1 ? '' : x}x = ${e}。x > 0 より x = ${y}`); }, 3],
    [R => { const [a, b, d] = R.pick([[13, 14, 15], [5, 6, 7], [7, 8, 9], [4, 5, 7], [5, 7, 8], [3, 5, 7], [4, 5, 6], [6, 7, 11]]), s2 = a + b + d, K = s2 * (s2 - 2 * a) * (s2 - 2 * b) * (s2 - 2 * d), S = rad(1, 4, K); return m('3辺と面積', `3辺の長さが ${a}、${b}、${d} の三角形の面積を求めなさい。`, S, [rad(1, 2, K), rad(1, 8, K), rad(1, 4, K * 2)], '余弦定理で cos を求めて sin を出すか、ヘロンの公式を使おう…', `s = ⟦${a} + ${b} + ${d}|2⟧ = ${fd(s2, 2)} とすると、S = √(s(s − ${a})(s − ${b})(s − ${d})) = ${S}`); }, 3],
    [R => { const b = R.pick([3, 4, 6]), k = R.pick([6, 8, 12].filter(v => v !== b)), t = R.int(0, 1), ans = t ? fd(b * k, b + k) : rad(b * k, b + k, 3); return m('角の二等分線の長さ', `△ABC で AB = ${b}、AC = ${k}、∠A = ${t ? 120 : 60}° とする。∠A の二等分線と辺 BC の交点を D とするとき、AD の長さを求めなさい。`, ans, [t ? rad(b * k, b + k, 3) : fd(b * k, b + k), fd(b + k, 2), t ? fd(2 * b * k, b + k) : rad(2 * b * k, b + k, 3)], '△ABD と △ACD の面積の和が △ABC の面積になるよ…', `AD = x とすると ⟦1|2⟧ × (${b} + ${k}) × x × sin ${t ? 60 : 30}° = ⟦1|2⟧ × ${b} × ${k} × sin ${t ? 120 : 60}°。x = ${ans}`); }, 3],
    [R => { const [p, q, r, g] = R.pick([[3, 5, 7, 120], [7, 8, 13, 120], [5, 16, 19, 120], [1, 1, 1, 60], [3, 4, 5, 90], [5, 12, 13, 90]].filter(s => s[3] !== 60)); return c('正弦の比と最大の角', `△ABC で sin A : sin B : sin C = ${p} : ${q} : ${r} のとき、最も大きい角の大きさを求めなさい。`, `${g}°`, ['60°', '90°', '120°', '135°', '150°'].filter(s => s !== `${g}°`), '正弦定理より a : b : c = sin A : sin B : sin C …', `3辺を ${p}k、${q}k、${r}k とすると cos C = ⟦${p * p} + ${q * q} − ${r * r}|2 × ${p} × ${q}⟧ = ${fd(p * p + q * q - r * r, 2 * p * q)}。最大の角は ${g}°`); }, 3],
    [R => { const t = R.int(11, 40), k = R.int(0, 2); return c('余角の公式', [`sin² ${t}° + sin² ${90 - t}° の値を求めなさい。`, `tan ${t}° × tan ${90 - t}° の値を求めなさい。`, `sin ${t}° cos ${90 - t}° + cos ${t}° sin ${90 - t}° の値を求めなさい。`][k], '1', ['0', '⟦1|2⟧', '2'], 'sin(90° − θ) = cos θ、tan(90° − θ) = ⟦1|tan θ⟧ …', [`sin ${90 - t}° = cos ${t}° なので sin² ${t}° + cos² ${t}° = 1`, `tan ${90 - t}° = ⟦1|tan ${t}°⟧ なので 1`, `cos ${90 - t}° = sin ${t}°、sin ${90 - t}° = cos ${t}° なので sin² ${t}° + cos² ${t}° = 1`][k]); }, 3],
    [R => { const [a, b, d, S] = R.pick([[13, 14, 15, 84], [5, 5, 6, 12], [10, 13, 13, 60], [5, 5, 8, 12], [10, 17, 21, 84], [9, 10, 17, 36]]), t = R.int(0, 1); return t ? m('外接円の半径', `3辺の長さが ${a}、${b}、${d}、面積が ${S} の三角形の外接円の半径 R を求めなさい。`, fd(a * b * d, 4 * S), [fd(a * b * d, 2 * S), fd(2 * S, a + b + d), fd(a * b * d, 8 * S)], 'S = ⟦abc|4R⟧ …', `R = ⟦abc|4S⟧ = ⟦${a * b * d}|${4 * S}⟧ = ${fd(a * b * d, 4 * S)}`) : m('内接円の半径（一般の三角形）', `3辺の長さが ${a}、${b}、${d}、面積が ${S} の三角形の内接円の半径 r を求めなさい。`, fd(2 * S, a + b + d), [fd(S, a + b + d), fd(4 * S, a + b + d), fd(a * b * d, 4 * S)], 'S = ⟦1|2⟧r(a + b + c) …', `${S} = ⟦1|2⟧ × r × ${a + b + d} より r = ${fd(2 * S, a + b + d)}`); }, 3]
  ] });

  A('h-m1-data', { calc: [
    [R => { const n = R.pick([20, 30]), k = R.pick([10, 20]), a = R.int(55, 75), b = a + R.pick([-6, 3, 6, 9, 12]), v = (n * a + k * b) / (n + k); return m('合わせた平均', `A 組 ${n} 人の平均点は ${a} 点、B 組 ${k} 人の平均点は ${b} 点だった。2つの組を合わせた ${n + k} 人の平均点を求めなさい。`, dec(v), n === k ? [dec(v + 1), dec(v - 1), dec(v + 2)] : [dec((a + b) / 2), dec((k * a + n * b) / (n + k)), dec(v + 2)], '合計点を求めてから、人数でわろう…', `(${n} × ${a} + ${k} × ${b}) ÷ ${n + k} = ${n * a + k * b} ÷ ${n + k} = ${dec(v)}`); }, 3],
    [R => { const n = R.pick([4, 9, 19]), a = R.int(50, 70), e = R.pick([1, 2, 3, -1]), x = a + e * (n + 1); return m('データを加えたときの平均', `${n} 個のデータの平均値は ${a} だった。ここに ${x} を1個加えると、平均値はいくらになるか。`, a + e, [dec((a + x) / 2), a, a + 2 * e], '合計がどれだけ増えるかを考えよう…', `(${n} × ${a} + ${x}) ÷ ${n + 1} = ${n * a + x} ÷ ${n + 1} = ${a + e}`); }, 3],
    [R => { const dx = R.pick([[-2, -1, 0, 1, 2], [-4, -2, 0, 2, 4], [-3, -1, 0, 1, 3]]), dy = R.shuffle(R.pick([[-2, -1, 0, 1, 2], [-3, 0, 1, 1, 1], [-4, -2, 0, 2, 4]])), mx = R.int(6, 12), my = R.int(6, 14), s = dx.reduce((t, v, i) => t + v * dy[i], 0); return m('共分散', `表は、5人の小テスト x と y の得点である。x と y の共分散を求めなさい。`, dec(s / 5), [dec(s), dec(-s / 5), dec(s / 4)], '共分散 = (x の偏差 × y の偏差) の平均 …', `x の平均は ${mx}、y の平均は ${my}。偏差の積の合計は ${N(s)}。${N(s)} ÷ 5 = ${dec(s / 5)}`, { fig: tab(['', '1', '2', '3', '4', '5'], [['x', ...dx.map(v => String(mx + v))], ['y', ...dy.map(v => String(my + v))]]) }); }, 4],
    [R => { const a = R.int(3, 12), v = R.pick([1, 2, 4, 5, 6, 9, 16]), t = R.int(0, 1); return t ? m('分散の公式', `あるデータの平均値は ${a}、分散は ${v} である。このデータの値を2乗したものの平均値を求めなさい。`, a * a + v, [a * a, a * a - v, a + v], '分散 =（2乗の平均）−（平均の2乗）…', `${v} = （2乗の平均）− ${a}² より ${a * a + v}`) : m('分散の公式', `あるデータの平均値は ${a}、データの値を2乗したものの平均値は ${a * a + v} である。分散を求めなさい。`, v, [a * a + v - a, a * a, v * 2], '分散 =（2乗の平均）−（平均の2乗）…', `${a * a + v} − ${a}² = ${v}`); }, 3],
    [R => { const f = R.pick([[2, 5, 8, 4, 1], [1, 4, 6, 6, 3], [3, 6, 7, 3, 1], [1, 3, 8, 5, 3], [2, 4, 7, 5, 2]]), cl = [5, 15, 25, 35, 45], s = f.reduce((t, v, i) => t + v * cl[i], 0); return m('度数分布表の平均', '表は、20人の通学時間の度数分布表である（「0〜10」は0分以上10分未満を表す）。階級値を使って平均値を求めなさい（単位は分）。', dec(s / 20), [dec(s / 20 + 2.5), 25, dec(s / 20 - 5)].filter(v => String(v) !== dec(s / 20)), '（階級値 × 度数）の合計を、人数でわろう…', `(${f.map((v, i) => `${cl[i]} × ${v}`).join(' + ')}) ÷ 20 = ${s} ÷ 20 = ${dec(s / 20)}`, { fig: tab(['時間（分）', '0〜10', '10〜20', '20〜30', '30〜40', '40〜50'], [['人数（人）', ...f.map(String)]]) }); }, 3],
    [R => { const base = R.int(2, 6), md = R.int(base, base + 6), o = R.shuffle([0, 1, 2, 3, 4, 5, 6].map(v => v + base).filter(v => v !== md)).slice(0, 5), k = R.int(3, 4), d = R.shuffle(o.concat(o[0], Array(k).fill(md))); return m('最頻値', `次のデータの最頻値を求めなさい。\n${d.join('、')}`, md, [o[0], k, Math.max(...d)].filter(v => v !== md), '最も多く出てくる値だよ…', `${md} が ${k} 回で最も多い`); }, 3]
  ], facts: [
    ['散布図の点が、右下がりの直線の近くに集まっているとき、相関係数 r の値として最も近いものはどれか。', '−0.9', ['0.9', '0', '−0.1'], '右下がりは負の相関。直線に近いほど −1 に近づく。'],
    ['相関係数について正しいものはどれか。', '−1 以上 1 以下の値をとる', ['0 以上の値をとる', 'どんな大きさの値もとる', '1 に近いほど、相関が弱い'], '絶対値が 1 に近いほど、相関が強い。'],
    ['アイスクリームの売り上げと、水の事故の件数に正の相関があった。考え方として正しいものはどれか。', '気温という別の要因が、両方に影響していると考えられる', ['アイスクリームを食べると、水の事故が起こる', '水の事故が起こると、アイスクリームが売れる', '相関があるので、必ず因果関係がある'], '相関関係があっても、因果関係があるとは限らない。'],
    ['箱ひげ図からは読み取れないものはどれか。', 'データの最頻値', ['中央値', '四分位範囲', '最大値と最小値'], '箱ひげ図は、最小値・第1四分位数・中央値・第3四分位数・最大値の5つを表す。平均値は「＋」で示すことがある。'],
    ['データの中に極端に大きい値が1つふくまれている。その値の影響を最も受けにくい代表値はどれか。', '中央値', ['平均値', '合計', '範囲'], '平均値や範囲は、外れ値の影響を大きく受ける。'],
    ['すべてのデータの値を 10 ずつ大きくしたとき、変わらないものはどれか。', '標準偏差', ['平均値', '中央値', '最大値'], '散らばりぐあいは変わらないので、分散・標準偏差・四分位範囲は変わらない。']
  ] });

  // ================= 数学A =================
  A('h-ma-geo', { calc: [
    [R => { const a = 2 * R.int(15, 65), t = R.int(0, 1); return t ? m('外心と角', `鋭角三角形 ABC の外心を O とする。∠A = ${a / 2 + 10}° のとき、∠BOC の大きさは何度か。`, `${a + 20}°`, [`${a / 2 + 10}°`, `${90 + (a / 2 + 10) / 2}°`, `${180 - (a / 2 + 10)}°`], '∠BOC は中心角、∠A は同じ弧の円周角…', `∠BOC = 2 × ${a / 2 + 10}° = ${a + 20}°`) : m('内心と角', `△ABC の内心を I とする。∠A = ${a}° のとき、∠BIC の大きさは何度か。`, `${90 + a / 2}°`, [`${2 * a > 180 ? 180 - a : 2 * a}°`, `${180 - a}°`, `${90 - a / 2}°`], '∠IBC + ∠ICB = (∠B + ∠C) の半分…', `∠B + ∠C = ${180 - a}°。その半分は ${90 - a / 2}° なので ∠BIC = 180° − ${90 - a / 2}° = ${90 + a / 2}°`); }, 4],
    [R => { const r = R.int(4, 9), s = R.int(1, r - 2), t = R.int(0, 4), d = [r + s + R.int(1, 3), r + s, r - s + 1, r - s, Math.max(0, r - s - 1)][t], L = ['離れている', '外接する', '異なる2点で交わる', '内接する', '一方が他方の内部にある']; return c('2つの円の位置関係', `半径が ${r} と ${s} の2つの円があり、中心間の距離は ${d} である。2つの円の位置関係として正しいものはどれか。`, L[t], L.filter((_, i) => i !== t), '半径の和・差と、中心間の距離をくらべよう…', `半径の和は ${r + s}、差は ${r - s}。中心間の距離 ${d} は${['和より大きい', '和と等しい', '差より大きく、和より小さい', '差と等しい', '差より小さい'][t]}ので、${L[t]}`); }, 4],
    [R => { const [d, x, y] = R.pick([[13, 5, 12], [13, 12, 5], [10, 6, 8], [10, 8, 6], [17, 8, 15], [15, 9, 12], [5, 3, 4]]), s = R.int(1, 3), r = s + x; return r + s < d ? m('共通外接線の長さ', `半径 ${r} の円と半径 ${s} の円があり、中心間の距離は ${d} である。共通外接線の接点を A、B とするとき、AB の長さを求めなさい。`, y, [d, r + s, sqrtStr(d * d - (r + s) ** 2 > 0 ? d * d - (r + s) ** 2 : d * d + 1)], '小さい円の中心から、大きい円の半径に垂線を引こう…', `AB = √(${d}² − (${r} − ${s})²) = √(${d * d} − ${x * x}) = ${y}`) : null; }, 3],
    [R => { const x = R.int(2, 6), y = R.int(2, 7), z = R.int(2, 8); return m('内接円と接線の長さ', `△ABC の内接円と辺 AB の接点を P とする。AB = ${x + y}、BC = ${y + z}、CA = ${z + x} のとき、AP の長さを求めなさい。`, x, [y, z, fd(x + y, 2)], '1点から円に引いた2本の接線の長さは等しいよ…', `AP = ⟦AB + CA − BC|2⟧ = ⟦${x + y} + ${z + x} − ${y + z}|2⟧ = ${x}`); }, 3],
    [R => { const b = R.int(2, 5), k = b + R.int(1, 4), g = R.int(2, 9), t = g * b / (k - b); return g >= k + b || g <= k - b ? null : m('外角の二等分線と比', `△ABC で AB = ${k}、AC = ${b}、BC = ${g} とする。∠A の外角の二等分線と辺 BC の延長との交点を D とするとき、CD の長さを求めなさい。`, fd(g * b, k - b), [fd(g * b, k + b), fd(g * k, k - b), fd(g * k, k + b)], 'BD : DC = AB : AC（D は C の側の延長上）…', `CD = x とすると (${g} + x) : x = ${k} : ${b}。x = ${fd(g * b, k - b)}`); }, 3, '外角の二等分線と比'],
    [R => { const [n, V, E, F] = R.pick([['正六面体（立方体）', 8, 12, 6], ['正八面体', 6, 12, 8], ['正十二面体', 20, 30, 12], ['正二十面体', 12, 30, 20]]), t = R.int(0, 2), w = ['頂点', '辺', '面']; return m('正多面体', `${n}の${w[t]}の数はいくつか。`, [V, E, F][t], [[E, F, V + 4], [V, F, E + 6], [V, E, F + 4]][t], '1つの面の形と、頂点に集まる面の数から求めよう。頂点 − 辺 + 面 = 2 …', `頂点 ${V}、辺 ${E}、面 ${F}。${V} − ${E} + ${F} = 2`); }, 3]
  ], facts: [
    ['空間内の直線や平面について正しいものはどれか。', '1つの平面に垂直な2つの直線は平行である', ['1つの直線に垂直な2つの直線は平行である', '1つの平面に平行な2つの直線は平行である', '1つの平面に垂直な2つの平面は平行である'], '空間では、同じ直線に垂直な2直線が、交わったりねじれの位置にあったりすることがある。'],
    ['正多面体は全部で何種類あるか。', '5種類', ['4種類', '6種類', '無数にある'], '正四面体・正六面体・正八面体・正十二面体・正二十面体。'],
    ['三角形の内心について正しいものはどれか。', '3つの辺から等しい距離にある', ['3つの頂点から等しい距離にある', '3つの中線の交点である', 'いつも三角形の外部にある'], '3つの頂点から等しい距離にあるのは外心、中線の交点は重心。'],
    ['四角形 ABCD が円に内接するための条件として正しいものはどれか。', '向かい合う角の和が 180° である', ['となり合う角の和が 180° である', '向かい合う辺の長さが等しい', '対角線の長さが等しい'], '1つの外角が、それととなり合う内角の対角に等しいことも、同じ条件。'],
    ['定規とコンパスで、線分 AB を 3 等分するときに利用する性質はどれか。', '平行線と線分の比', ['円周角の定理', '三平方の定理', '接弦定理'], 'A から引いた半直線上に等しい間隔で3点をとり、最後の点と B を結ぶ線に平行な線を引く。']
  ] });

  A('h-ma-prob', { calc: [
    [R => { const n = R.pick([8, 9, 10, 12]), k = R.int(2, 4), t = R.int(0, 1), T = nCr(n, 2), w = nCr(k, 2), z = nCr(n - k, 2); return m('くじの確率', `${n} 本のくじの中に当たりが ${k} 本ある。同時に 2 本引くとき、${t ? '少なくとも1本は当たる' : '2本とも当たる'}確率を求めなさい。`, t ? fd(T - z, T) : fd(w, T), t ? [fd(z, T), fd(k, n), fd(2 * k, n)] : [fd(k * k, n * n), fd(2, k + n), fd(k, n)], t ? '「少なくとも」は、余事象（2本ともはずれ）を考えよう…' : '全部の引き方と、当たりだけの引き方を数えよう…', t ? `2本ともはずれる確率は ${fd(z, T)}。1 − ${fd(z, T)} = ${fd(T - z, T)}` : `⟦${w}|${T}⟧${fd(w, T) === `⟦${w}|${T}⟧` ? '' : ` = ${fd(w, T)}`}`); }, 4],
    [R => { const k = R.int(4, 7), t = R.int(0, 1), D = Array.from({ length: k + 1 }, (_, i) => i); let v = 0, w = 0; D.forEach(a => D.forEach(b => D.forEach(d => { if (a && a !== b && b !== d && a !== d) { v++; if (d % 2 === 0) w++; } }))); return m('整数をつくる', `${D.join('、')} の ${k + 1} 個の数字から異なる 3 個を選んで3けたの整数をつくる。${t ? '偶数' : '整数'}は全部で何個できるか。`, t ? w : v, [nPr(k + 1, 3), t ? v : w, t ? fl(v / 2) + 1 : k ** 3], t ? '一の位が 0 のときと、0 でない偶数のときに分けよう…' : '百の位に 0 は使えないよ…', t ? `一の位が 0 のとき ${k * (k - 1)} 個。0 以外の偶数のとき ${w - k * (k - 1)} 個。合わせて ${w} 個` : `百の位は 0 以外の ${k} 通り、十の位は残りの ${k} 通り、一の位は ${k - 1} 通り。${k} × ${k} × ${k - 1} = ${v}`); }, 4],
    [R => { const a = R.int(3, 4), b = R.int(2, 3), t = R.int(0, 1), v = t ? nPr(a, 2) * fact(a + b - 2) : fact(a + 1) * fact(b); return m('並び方の条件', `男子 ${a} 人、女子 ${b} 人が1列に並ぶとき、${t ? '両端が男子になる' : `女子 ${b} 人が全員となり合う`}並び方は何通りあるか。`, v, [fact(a + b), t ? 2 * fact(a + b - 2) : fact(a + 1), t ? fact(a) * fact(b) : fact(a) * fact(b)], t ? '先に両端の2人を決めよう…' : 'となり合う人を1つのまとまりとみよう…', t ? `両端は ₐP₂ で ${nPr(a, 2)} 通り。間の ${a + b - 2} 人は ${fact(a + b - 2)} 通り。${nPr(a, 2)} × ${fact(a + b - 2)} = ${v}`.replace('ₐP₂', `${a} × ${a - 1}`) : `女子をひとまとまりとみると ${a + 1}! 通り、女子の中の並びが ${b}! 通り。${fact(a + 1)} × ${fact(b)} = ${v}`); }, 4],
    [R => { const n = R.int(5, 12), t = R.int(0, 1); return t ? m('図形と組合せ', `円周上に異なる ${n} 個の点がある。このうち 3 個を頂点とする三角形は何個できるか。`, nCr(n, 3), [nPr(n, 3), nCr(n, 2), n * 3], '3点を選ぶ組合せだよ…', `${n} 個から 3 個を選ぶので ${nPr(n, 3)} ÷ 6 = ${nCr(n, 3)}`) : m('図形と組合せ', `正 ${n} 角形の対角線は何本あるか。`, n * (n - 3) / 2, [nCr(n, 2), n * (n - 3), n - 3], '2つの頂点を結ぶ線から、辺の数をひこう…', `2点の選び方 ${nCr(n, 2)} から辺の数 ${n} をひいて ${n * (n - 3) / 2} 本`); }, 3],
    [R => { const p = R.pick([60, 70, 80]), a = R.pick([1, 2, 3]), b = R.pick([2, 4, 5, 6].filter(v => v !== a)), x = p * a, y = (100 - p) * b; return m('原因の確率', `ある製品の ${p}% は工場 A で、${100 - p}% は工場 B でつくられる。不良品の割合は、A では ${a}%、B では ${b}% である。1個取り出したら不良品だったとき、それが工場 A の製品である確率を求めなさい。`, fd(x, x + y), [fd(y, x + y), fd(p, 100), fd(a, a + b)], '（A の不良品の確率）÷（不良品全体の確率）…', `不良品である確率は ⟦${p}|100⟧ × ⟦${a}|100⟧ + ⟦${100 - p}|100⟧ × ⟦${b}|100⟧ = ⟦${x + y}|10000⟧。そのうち A は ⟦${x}|10000⟧。⟦${x}|${x + y}⟧${fd(x, x + y) === `⟦${x}|${x + y}⟧` ? '' : ` = ${fd(x, x + y)}`}`); }, 3],
    [R => { const a = R.int(1, 2), b = R.int(3, 5), n = R.pick([10, 20]), v = (1000 * a + 100 * b) / n; return m('くじの期待値', `${n} 本のくじがあり、賞金は 1000 円が ${a} 本、100 円が ${b} 本、残りは 0 円である。1本引くときの賞金の期待値は何円か。`, dec(v), [1000 * a + 100 * b, dec((1000 * a + 100 * b) / (a + b)).slice(0, 5), dec(v * 2)], '（賞金 × その確率）の合計だよ…', `1000 × ⟦${a}|${n}⟧ + 100 × ⟦${b}|${n}⟧ = ${dec(v)} 円`); }, 3],
    [R => { const n = R.int(4, 9); return m('重複を許して選ぶ', `x + y + z = ${n} を満たす 0 以上の整数の組 (x, y, z) は何組あるか。`, nCr(n + 2, 2), [nCr(n, 2), nCr(n + 1, 2), nCr(n + 3, 3)], `○ ${n} 個と、しきり 2 本の並べ方を考えよう…`, `${n + 2} 個の場所から、しきり 2 本の場所を選ぶ。${n + 2} × ${n + 1} ÷ 2 = ${nCr(n + 2, 2)}`); }, 3]
  ] });

  A('h-ma-int', { calc: [
    [R => { const a = R.int(9, 27), b = R.int(5, 20), B = v => v.toString(2); return m('2進法のたし算', `2進法で表された数の計算をして、答えを2進法で書きなさい。\n${B(a)}₍₂₎ + ${B(b)}₍₂₎`, B(a + b), [B(a + b + 1), B(a + b - 1), B(a + b + 2)], '1 + 1 = 10 としてくり上げよう。10進法になおして確かめてもよいよ…', `10進法では ${a} + ${b} = ${a + b}。2進法で ${B(a + b)}₍₂₎`); }, 3],
    [R => { const g = R.pick([6, 8, 12, 14, 15, 18]), [p, q] = R.pick([[3, 4], [4, 5], [5, 7], [3, 5], [5, 6], [2, 5]]), t = R.int(0, 1); return m('最大公約数の利用', `縦 ${g * p} cm、横 ${g * q} cm の長方形の床に、同じ大きさの正方形のタイルをすき間なくしきつめる。できるだけ大きいタイルを使うとき、${t ? 'タイルは何枚必要か。' : 'タイルの1辺は何 cm か。'}`, t ? p * q : g, t ? [p + q, g, p * q * 2] : [fl(g / 2), g * 2, p * q], '1辺は、縦と横の最大公約数だよ…', `${g * p} と ${g * q} の最大公約数は ${g}。${t ? `${p} × ${q} = ${p * q} 枚` : `1辺は ${g} cm`}`); }, 4],
    [R => { const [a, b] = R.pick([[12, 18], [15, 20], [8, 12], [10, 25], [12, 16], [14, 21], [9, 15]]), l = a * b / gcd(a, b); return m('最小公倍数の利用', `ある駅から、バス A は ${a} 分ごと、バス B は ${b} 分ごとに発車する。午前7時に同時に発車したあと、次に同時に発車するのは何分後か。`, l, [a * b, a + b, gcd(a, b)].filter(v => v !== l), '最小公倍数を求めよう…', `${a} と ${b} の最小公倍数は ${l}`); }, 3],
    [R => { const [a, b] = R.pick([[6, 8], [4, 6], [8, 12], [5, 6], [9, 12], [6, 10], [4, 10]]), r = R.int(1, Math.min(a, b) - 1), l = a * b / gcd(a, b), t = fl((99 - r) / l) * l + r; return m('余りの条件', `${a} でわっても ${b} でわっても ${r} 余る2けたの自然数のうち、最も大きいものを求めなさい。`, t, [t - l > 0 ? t - l : t + 1, t - r, t + r > 99 ? t - 1 : t + r], '余りをひいた数は、両方の公倍数だよ…', `${r} をひくと ${a} と ${b} の公倍数（${l} の倍数）。99 以下で最も大きいのは ${t - r} + ${r} = ${t}`); }, 3],
    [R => { const W = '日月火水木金土', s = R.int(0, 6), n = R.pick([50, 75, 100, 150, 200, 300, 500]), v = W[(s + n) % 7]; return c('曜日と余り', `今日は${W[s]}曜日である。今日から ${n} 日後は何曜日か。`, v + '曜日', W.split('').filter(d => d !== v).map(d => d + '曜日').slice(s % 3), '7 でわった余りだけ進むよ…', `${n} = 7 × ${fl(n / 7)} + ${n % 7}。${W[s]}曜日の ${n % 7} 日後なので${v}曜日`); }, 3],
    [R => { const n = R.pick([20, 25, 30, 40, 50, 60, 75, 100]), v = fl(n / 5) + fl(n / 25); return m('階乗と末尾の 0', `${n}!（1 から ${n} までの整数の積）を計算すると、末尾に 0 は連続して何個並ぶか。`, v, [fl(n / 10), fl(n / 5), v + 1].filter(x => x !== v), '0 が1個つくには、2 × 5 が1組必要。5 が何回かけられているか数えよう…', `5 の倍数が ${fl(n / 5)} 個、25 の倍数が ${fl(n / 25)} 個。合わせて 5 が ${v} 回かけられているので ${v} 個`); }, 3],
    [R => { const [k, s] = R.pick([[2, 3], [3, 2], [5, 2], [6, 2], [2, 5], [3, 4], [7, 2], [10, 3], [15, 2], [6, 5]]), n = k * s * s; return m('平方数にする', `√(${n}n) が自然数となるような、最も小さい自然数 n を求めなさい。`, k, [k * 2, s, n].filter(v => v !== k), '素因数分解して、指数が奇数の素数に注目しよう…', `${n} = ${s}² × ${k} なので、n = ${k} のとき √(${s}² × ${k}²) = ${s * k}`); }, 3],
    [R => { const g = R.int(3, 12), [p, q] = R.pick([[2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [2, 7], [5, 6]]); return m('最大公約数と最小公倍数', `2つの自然数の積が ${g * g * p * q}、最大公約数が ${g} のとき、最小公倍数を求めなさい。`, g * p * q, [g * g * p * q, p * q, g * g], '2数の積 = 最大公約数 × 最小公倍数 …', `${g * g * p * q} ÷ ${g} = ${g * p * q}`); }, 3]
  ] });

  // ================= 数学Ⅱ =================
  A('h-m2-poly', { calc: [
    [R => { const p = R.int(-3, 3), q = R.pick([-4, -2, -1, 1, 2, 4].filter(v => v !== p)), a = R.nz(-4, 4), b = R.nz(-4, 4), f = v => (v === 0 ? 'x' : lin(1, v)), w = v => (v === 0 ? 'x' : `(${lin(1, v)})`), top = ex([[a + b, 'x'], [a * q + b * p, '']]); return a + b === 0 && a * q + b * p === 0 ? null : c('部分分数に分ける', `等式 ⟦${top}|${w(p)}${w(q)}⟧ = ⟦a|${f(p)}⟧ + ⟦b|${f(q)}⟧ が x についての恒等式となるように、定数 a, b の値を定めなさい。`, `a = ${N(a)}, b = ${N(b)}`, [`a = ${N(b)}, b = ${N(a)}`, `a = ${N(-a)}, b = ${N(-b)}`, `a = ${N(a + 1)}, b = ${N(b - 1)}`], '両辺に分母をかけて、係数をくらべよう…', `分母をはらうと ${top} = a${w(q)} + b${w(p)}。x = ${N(-p)} と x = ${N(-q)} を代入して a = ${N(a)}、b = ${N(b)}`); }, 3],
    [R => { const t = R.int(0, 1), k = R.int(1, 3); if (t) { const n = R.pick([3, 6]), r = 2 * n / 3; return m('定数項', `(x² + ⟦${k}|x⟧)${sp(n)} を展開したときの定数項を求めなさい。`, nCr(n, r) * k ** r, [nCr(n, r) * k, nCr(n, 1), nCr(n, r) * k ** r + 1], 'x の指数が 0 になる項をさがそう…', `一般項の x の指数は 2(${n} − r) − r = 0 より r = ${r}。係数は ${nCr(n, r)} × ${k}${sp(r)} = ${nCr(n, r) * k ** r}`); } const h = R.int(1, 3), n = 2 * h; return m('定数項', `(x + ⟦${k}|x⟧)${sp(n)} を展開したときの定数項を求めなさい。`, nCr(n, h) * k ** h, [nCr(n, h) * k ** h * 2, nCr(n, 1), k ** n], 'x の指数が 0 になる項をさがそう…', `x と ⟦${k}|x⟧ を ${h} 回ずつかけた項なので、${nCr(n, h)} × ${k}${h === 1 ? '' : sp(h)} = ${nCr(n, h) * k ** h}`); }, 4],
    [R => { const s = R.nz(-5, 6), p = R.nz(-5, 5), t = R.int(0, 1), v = t ? s ** 3 - 3 * p * s : s * s - 4 * p; return m('対称式の値', t ? `x + y = ${N(s)}、xy = ${N(p)} のとき、x³ + y³ の値を求めなさい。` : `x + y = ${N(s)}、xy = ${N(p)} のとき、(x − y)² の値を求めなさい。`, v, t ? [s ** 3, s ** 3 + 3 * p * s, s ** 3 - 3 * p] : [s * s - 2 * p, s * s + 4 * p, s * s], t ? 'x³ + y³ = (x + y)³ − 3xy(x + y) …' : '(x − y)² = (x + y)² − 4xy …', t ? `${P(s)}³ − 3 × ${P(p)} × ${P(s)} = ${N(v)}` : `${P(s)}² − 4 × ${P(p)} = ${N(v)}`); }, 4],
    [R => { const [a, b, d] = R.pick([[2, 3, 4], [1, 2, 3], [2, 3, 5], [3, 4, 5], [1, 3, 4], [1, 2, 4]]); return m('比例式', `⟦x|${a}⟧ = ⟦y|${b}⟧ = ⟦z|${d}⟧ ≠ 0 のとき、⟦xy + yz + zx|x² + y² + z²⟧ の値を求めなさい。`.replace('⟦x|1⟧', 'x'), fd(a * b + b * d + d * a, a * a + b * b + d * d), [fd(a * a + b * b + d * d, a * b + b * d + d * a), fd(a + b + d, a * a + b * b + d * d), fd(a * b + b * d + d * a, (a + b + d) ** 2)], '比の値を k とおいて、x、y、z を k で表そう…', `x = ${a === 1 ? '' : a}k、y = ${b}k、z = ${d}k を代入すると ⟦${a * b + b * d + d * a}k²|${a * a + b * b + d * d}k²⟧ = ${fd(a * b + b * d + d * a, a * a + b * b + d * d)}`); }, 3],
    [R => { const p = R.int(1, 4), q = R.int(1, 5); return m('相加・相乗平均の応用', `a > 0、b > 0 のとき、(a + b)(⟦${p * p}|a⟧ + ⟦${q * q}|b⟧) の最小値を求めなさい。`, (p + q) ** 2, [4 * p * q, p * p + q * q, 2 * p * q], '展開してから、相加平均と相乗平均の大小関係を使おう…', `展開すると ${p * p + q * q} + ⟦${p === 1 ? '' : p * p}b|a⟧ + ⟦${q === 1 ? '' : q * q}a|b⟧ ≧ ${p * p + q * q} + 2 × ${p * q} = ${(p + q) ** 2}`); }, 3],
    [R => { const n = R.int(5, 30), v = (1 + 10 * n) % 100; return m('二項定理と余り', `11${sp(n)} を 100 でわった余りを求めなさい。`, v, [(n * 10) % 100, 1, (v + 10) % 100], '11 = 1 + 10 とみて、二項定理で展開しよう。10² 以上の項は 100 でわり切れるよ…', `(1 + 10)${sp(n)} = 1 + ${n} × 10 +（100 の倍数）。1 + ${n * 10} = ${1 + n * 10} を 100 でわった余りは ${v}`); }, 3]
  ], facts: [
    ['実数 a, b について a² + b² ≧ 2ab が成り立つ。等号が成り立つのはどのようなときか。', 'a = b のとき', ['a = −b のとき', 'a = 0 のとき', 'ab = 1 のとき'], 'a² + b² − 2ab = (a − b)² ≧ 0。等号は a − b = 0 のとき。'],
    ['a + b + c = 0 のとき、a³ + b³ + c³ と等しいものはどれか。', '3abc', ['0', 'abc', '−3abc'], 'a³ + b³ + c³ − 3abc = (a + b + c)(a² + b² + c² − ab − bc − ca) = 0。'],
    ['整式 P(x) が (x − 1)² でわり切れるとき、必ず正しいといえるものはどれか。', 'P(1) = 0', ['P(−1) = 0', 'P(0) = 1', 'P(1) = 1'], 'P(x) = (x − 1)²Q(x) に x = 1 を代入すると 0。'],
    ['相加平均と相乗平均の大小関係 ⟦a + b|2⟧ ≧ √(ab) を使うために必要な条件はどれか。', 'a > 0、b > 0', ['a、b が整数', 'a ≠ b', 'a + b = 1'], '負の数があると、√(ab) が定まらなかったり、不等式が成り立たなかったりする。']
  ] });

  A('h-m2-cplx', { calc: [
    [R => { const b = R.nz(-5, 6), k = R.nz(-6, 7), t = R.int(0, 2), v = [b * b - 4 * k, -(b ** 3) + 3 * b * k, 1][t]; if (t === 2) return m('解の対称式', `2次方程式 ${ex([[1, 'x²'], [b, 'x'], [k, '']])} = 0 の2つの解を α, β とするとき、⟦1|α⟧ + ⟦1|β⟧ の値を求めなさい。`, fd(-b, k), [fd(b, k), fd(-k, b), String(-b)], '通分すると ⟦α + β|αβ⟧ …', `α + β = ${N(-b)}、αβ = ${N(k)}。⟦α + β|αβ⟧ = ${fd(-b, k)}`); return m('解の対称式', `2次方程式 ${ex([[1, 'x²'], [b, 'x'], [k, '']])} = 0 の2つの解を α, β とするとき、${t ? 'α³ + β³' : '(α − β)²'} の値を求めなさい。`, v, t ? [-(b ** 3), b ** 3 - 3 * b * k, -(b ** 3) - 3 * b * k] : [b * b - 2 * k, b * b + 4 * k, b * b], t ? 'α³ + β³ = (α + β)³ − 3αβ(α + β) …' : '(α − β)² = (α + β)² − 4αβ …', `α + β = ${N(-b)}、αβ = ${N(k)}。${t ? `${P(-b)}³ − 3 × ${P(k)} × ${P(-b)}` : `${P(-b)}² − 4 × ${P(k)}`} = ${N(v)}`); }, 5],
    [R => { const p = R.nz(-4, 4), q = R.int(1, 5), z = `${N(p)} + ${q === 1 ? '' : q}i`; return c('1つの虚数解から係数を求める', `実数を係数とする2次方程式 x² + ax + b = 0 の解の1つが ${z} であるとき、a, b の値を求めなさい。`, `a = ${N(-2 * p)}, b = ${p * p + q * q}`, [`a = ${N(2 * p)}, b = ${p * p + q * q}`, `a = ${N(-2 * p)}, b = ${N(p * p - q * q)}`, `a = ${N(-p)}, b = ${p * p + q * q}`], '係数が実数なら、共役な複素数も解になるよ…', `もう1つの解は ${N(p)} − ${q === 1 ? '' : q}i。和 ${N(2 * p)} = −a、積 ${p * p + q * q} = b`); }, 3],
    [R => { const r = R.pick([2, 3]), k = R.nz(-4, 4); return m('解の比から定数を求める', `2次方程式 ${ex([[1, 'x²'], [-(r + 1) * k, 'x']])} + k = 0 の1つの解が、もう1つの解の ${r} 倍であるとき、定数 k の値を求めなさい。`, r * k * k, [k * k, -r * k * k, (r + 1) * k * k], `2つの解を α と ${r}α とおいて、解と係数の関係を使おう…`, `α + ${r}α = ${N((r + 1) * k)} より α = ${N(k)}。k = α × ${r}α = ${r * k * k}`); }, 3],
    [R => { const a = R.int(1, 7), t = R.int(0, 1), s = a === 1 ? '' : a, b = R.int(1, 5); return t ? c('複素数の範囲で因数分解', `${ex([[1, 'x²'], [2 * b, 'x'], [b * b + a * a, '']])} を、複素数の範囲で因数分解しなさい。`, `(x + ${b} + ${s}i)(x + ${b} − ${s}i)`, [`(x − ${b} + ${s}i)(x − ${b} − ${s}i)`, `(x + ${b} + ${a})(x + ${b} − ${a})`, `(x + ${b} + ${s}i)²`], '= 0 とおいた方程式の解を使おう…', `x² + ${2 * b}x + ${b * b + a * a} = 0 の解は x = −${b} ± ${s}i なので (x + ${b} − ${s}i)(x + ${b} + ${s}i)`) : c('複素数の範囲で因数分解', `x² + ${a * a} を、複素数の範囲で因数分解しなさい。`, `(x + ${s}i)(x − ${s}i)`, [`(x + ${a})(x − ${a})`, `(x + ${s}i)²`, `(x + ${a})²`], 'i² = −1 を使おう…', `x² + ${a * a} = x² − (${s}i)² = (x + ${s}i)(x − ${s}i)`); }, 3],
    [R => { const n = R.int(5, 40), t = R.int(0, 1), L = ['1', 'i', '−1', '−i'], r = n % 4; if (t) return c('複素数の累乗', `(⟦1 + i|1 − i⟧)${sp(n)} を計算しなさい。`, L[r], L.filter((_, i) => i !== r), 'まず、かっこの中を計算しよう…', `⟦1 + i|1 − i⟧ = ⟦(1 + i)²|2⟧ = i。i${sp(n)} = ${L[r]}（${n} を 4 でわった余りは ${r}）`); const h = R.int(1, 4), e = 2 * h, v = 2 ** h, w = [v, `${v}i`, -v, `−${v}i`][h % 4]; return c('複素数の累乗', `(1 + i)${sp(e)} を計算しなさい。`, w, [`${v}i`, -v, v, `−${v}i`].filter(x => x !== w), '(1 + i)² = 2i を使おう…', `(1 + i)² = 2i なので (2i)${h === 1 ? '' : sp(h)} = ${typeof w === 'number' ? N(w) : w}`); }, 3],
    [R => { const r = R.shuffle([-3, -2, -1, 1, 2, 3, 4]).slice(0, 3).sort((a, b) => a - b), s = r[0] + r[1] + r[2], q = r[0] * r[1] + r[1] * r[2] + r[2] * r[0], p = r[0] * r[1] * r[2], t = R.int(0, 1); return m('3次方程式の解と係数', `3次方程式 ${ex([[1, 'x³'], [-s, 'x²'], [q, 'x'], [-p, '']])} = 0 の3つの解を α, β, γ とするとき、${t ? 'αβγ' : 'α + β + γ'} の値を求めなさい。`, t ? p : s, t ? [-p, q, s] : [-s, q, p], 'x³ + ax² + bx + c = 0 では、和 = −a、積 = −c …', t ? `αβγ = −(${N(-p)}) = ${N(p)}` : `α + β + γ = −(${N(-s)}) = ${N(s)}`); }, 3],
    [R => { const a = R.int(1, 3), b = R.int(1, 4), t = R.int(0, 1) && a !== b; const s = b === 1 ? '' : b; return t ? c('4次方程式', `方程式 ${ex([[1, 'x⁴'], [-(a * a + b * b), 'x²'], [a * a * b * b, '']])} = 0 を解きなさい。`, `x = ±${Math.min(a, b)}, ±${Math.max(a, b)}`, [`x = ${Math.min(a, b)}, ${Math.max(a, b)}`, `x = ±${a}i, ±${b}i`.replace(/±1i/g, '±i'), `x = ${a * a}, ${b * b}`], 'x² を1つの文字とみよう…', `(x² − ${a * a})(x² − ${b * b}) = 0 より x² = ${a * a}, ${b * b}`) : c('4次方程式', `方程式 ${ex([[1, 'x⁴'], [b * b - a * a, 'x²'], [-a * a * b * b, '']])} = 0 を解きなさい。`, `x = ±${a}, ±${s}i`, [`x = ±${a}`, a === b ? `x = ±${a}, ±${a + 1}` : `x = ±${a}, ±${b}`, `x = ±${a}i, ±${b}`.replace('±1i', '±i')], 'x² を1つの文字とみよう。負の数の平方根は虚数になるよ…', `(x² − ${a * a})(x² + ${b * b}) = 0 より x² = ${a * a}, −${b * b}`); }, 3]
  ] });

  A('h-m2-coord', { calc: [
    [R => { const g = [R.int(-3, 3), R.int(-3, 3)], a = [R.int(-5, 5), R.int(-5, 5)], b = [R.int(-5, 5), R.int(-5, 5)], d = [3 * g[0] - a[0] - b[0], 3 * g[1] - a[1] - b[1]]; return m('三角形の重心', `3点 A${pt(...a)}、B${pt(...b)}、C${pt(...d)} を頂点とする三角形の重心の座標を求めなさい。`, pt(...g), [pt(3 * g[0], 3 * g[1]), pt(-g[0], -g[1]), pt(g[1], g[0])], '3つの頂点の座標の平均だよ…', `x = ⟦${N(3 * g[0])}|3⟧ = ${N(g[0])}、y = ⟦${N(3 * g[1])}|3⟧ = ${N(g[1])}`); }, 3],
    [R => { const p = R.nz(-5, 5), q = R.nz(-5, 5), r = R.int(1, 6), t = R.int(0, 1); return t ? m('円の中心と半径', `円 x² + y² ${p > 0 ? '−' : '+'} ${2 * ab(p)}x ${q > 0 ? '−' : '+'} ${2 * ab(q)}y ${sq(p * p + q * q - r * r)} = 0 の半径を求めなさい。`.replace(' + 0 = 0', ' = 0'), r, [r * r, r + 1, sqrtStr(p * p + q * q)], 'x と y のそれぞれについて平方完成しよう…', `${sh2('x', p)} + ${sh2('y', q)} = ${r * r} より半径は ${r}`) : m('円の中心と半径', `円 x² + y² ${p > 0 ? '−' : '+'} ${2 * ab(p)}x ${q > 0 ? '−' : '+'} ${2 * ab(q)}y ${sq(p * p + q * q - r * r)} = 0 の中心の座標を求めなさい。`.replace(' + 0 = 0', ' = 0'), pt(p, q), [pt(-p, -q), pt(2 * p, 2 * q), pt(p, -q)], 'x と y のそれぞれについて平方完成しよう…', `${sh2('x', p)} + ${sh2('y', q)} = ${r * r} より中心は ${pt(p, q)}`); }, 4],
    [R => { const d = R.int(1, 4), r = d + R.int(1, 5), v = rad(2, 1, r * r - d * d), [a, b, n] = R.pick([[3, 4, 5], [4, -3, 5], [4, 3, 5]]); return m('円が切り取る線分', `直線 ${ex([[a, 'x'], [b, 'y']])} = ${n * d} が円 x² + y² = ${r * r} によって切り取られてできる線分の長さを求めなさい。`, v, [rad(1, 1, r * r - d * d), rad(2, 1, r * r + d * d), String(2 * r)], '中心と直線の距離 d、半径 r、三平方の定理を使おう…', `中心 (0, 0) と直線の距離は ⟦${n * d}|5⟧ = ${d}。長さは 2√(${r * r} − ${d * d}) = ${v}`); }, 3],
    [R => { const a = R.nz(-6, 6), b = R.pick([-6, -5, -4, -3, -2, 2, 3, 4, 5, 6].filter(v => ab(v) !== ab(a))), t = R.int(0, 3), L = [['直線 y = x', pt(b, a)], ['直線 y = −x', pt(-b, -a)], ['原点', pt(-a, -b)], ['x 軸', pt(a, -b)]]; return m('対称な点', `点 ${pt(a, b)} と${L[t][0]}${t === 2 ? '' : ' '}に関して対称な点の座標を求めなさい。`, L[t][1], L.filter((_, i) => i !== t).map(v => v[1]), '図をかいて、x 座標と y 座標がどう変わるか考えよう…', `${L[t][0]}${t === 2 ? '' : ' '}に関する対称移動で、(x, y) は ${['(y, x)', '(−y, −x)', '(−x, −y)', '(x, −y)'][t]} に移る。答えは ${L[t][1]}`); }, 3],
    [R => { let a, b, u, v; do { a = R.nz(-6, 6); b = R.int(-6, 6); u = R.int(-6, 6); v = R.nz(-6, 6); } while (a * v - b * u === 0); const w = ab(a * v - b * u); return m('三角形の面積（座標）', `3点 O(0, 0)、A${pt(a, b)}、B${pt(u, v)} を頂点とする三角形の面積を求めなさい。`, fd(w, 2), [w, fd(ab(a * u - b * v) || w + 2, 2), fd(w, 4)], 'S = ⟦1|2⟧|x₁y₂ − x₂y₁| …', `⟦1|2⟧ × |${P(a)} × ${P(v)} − ${P(u)} × ${P(b)}| = ${fd(w, 2)}`); }, 3],
    [R => { const k = R.nz(-5, 5); return m('頂点の軌跡', `a がすべての実数値をとって変わるとき、放物線 y = x² − 2ax ${sq(k)} の頂点の軌跡の方程式を求めなさい。`, `y = ${ex([[-1, 'x²'], [k, '']])}`, [`y = ${ex([[1, 'x²'], [k, '']])}`, `y = ${ex([[-1, 'x²'], [-k, '']])}`, `y = ${ex([[-2, 'x²'], [k, '']])}`], '頂点を (x, y) として、a を消去しよう…', `頂点は (a, −a² ${sq(k)})。x = a、y = −a² ${sq(k)} から a を消去して y = ${ex([[-1, 'x²'], [k, '']])}`); }, 3],
    [R => { const k = R.int(1, 4), t = R.int(0, 1); const f = (p, r) => `(x − ${p})² + y² = ${r * r}`; return c('アポロニウスの円', `原点 O と点 A(${3 * k}, 0) からの距離の比が ${t ? '2 : 1' : '1 : 2'} である点 P の軌跡の方程式を求めなさい。`, t ? f(4 * k, 2 * k) : `(x + ${k})² + y² = ${4 * k * k}`, t ? [f(2 * k, k), `(x + ${4 * k})² + y² = ${4 * k * k}`, f(4 * k, 4 * k)] : [`(x − ${k})² + y² = ${4 * k * k}`, `(x + ${k})² + y² = ${k * k}`, `(x + ${2 * k})² + y² = ${4 * k * k}`], 'OP と AP の関係を2乗した式で表そう…', t ? `OP² = 4AP² より x² + y² = 4{(x − ${3 * k})² + y²}。整理して ${f(4 * k, 2 * k)}` : `4OP² = AP² より 4(x² + y²) = (x − ${3 * k})² + y²。整理して (x + ${k})² + y² = ${4 * k * k}`); }, 3]
  ], facts: [
    ['不等式 y > x² が表す領域はどれか。', '放物線 y = x² の上側（境界線をふくまない）', ['放物線 y = x² の下側（境界線をふくまない）', '放物線 y = x² の上側（境界線をふくむ）', '放物線 y = x² の右側'], '「>」なので境界線はふくまない。'],
    ['不等式 x² + y² ≦ 9 が表す領域はどれか。', '原点を中心とする半径 3 の円の内部と周', ['原点を中心とする半径 9 の円の内部と周', '原点を中心とする半径 3 の円の外部', '原点を中心とする半径 3 の円の周だけ'], '原点からの距離が 3 以下の点の集まり。'],
    ['直線 ax + by + c = 0 と平行な直線はどれか（a、b は 0 でない）。', '2ax + 2by + 2c + 1 = 0', ['bx − ay + c = 0', 'bx + ay + c = 0', 'ax − by + c = 0'], 'x と y の係数の比が等しいと平行になる。bx − ay + c = 0 は垂直。'],
    ['傾きが m₁、m₂ である2直線が垂直になる条件はどれか。', 'm₁m₂ = −1', ['m₁ = m₂', 'm₁ + m₂ = 0', 'm₁m₂ = 1'], '平行になる条件は m₁ = m₂。']
  ] });

  A('h-m2-trig', { calc: [
    [R => { const r = R.int(2, 9), [n, d] = R.pick([[1, 3], [2, 3], [1, 4], [3, 4], [1, 6], [5, 6], [2, 5]]), t = R.int(0, 1); return m('弧の長さと面積', `半径 ${r}、中心角 ${pf(n, d)} のおうぎ形の${t ? '面積' : '弧の長さ'}を求めなさい。`, t ? pf(r * r * n, 2 * d) : pf(r * n, d), t ? [pf(r * r * n, d), pf(r * n, d), pf(r * n, 2 * d)] : [pf(2 * r * n, d), pf(r * n, 2 * d), pf(r * r * n, 2 * d)], '弧度法では l = rθ、S = ⟦1|2⟧r²θ …', t ? `⟦1|2⟧ × ${r}² × ${pf(n, d)} = ${pf(r * r * n, 2 * d)}` : `${r} × ${pf(n, d)} = ${pf(r * n, d)}`, { acc: t ? pacc(r * r * n, 2 * d) : pacc(r * n, d) }); }, 4],
    [R => { let a, b; do { a = R.int(1, 6); b = R.int(1, 6); } while (a === b || a * b === 1); const t = R.int(0, 1); const n = t ? a + b : a - b, d = t ? 1 - a * b : 1 + a * b; return m('正接の加法定理', `tan α = ${a}、tan β = ${b} のとき、tan(α ${t ? '+' : '−'} β) の値を求めなさい。`, fd(n, d), [fd(n, t ? 1 + a * b : a * b - 1), String(n), fd(-n, d)], t ? 'tan(α + β) = ⟦tan α + tan β|1 − tan α tan β⟧ …' : 'tan(α − β) = ⟦tan α − tan β|1 + tan α tan β⟧ …', `⟦${N(n)}|${N(d)}⟧`.replace(/⟦(.+?)\|1⟧/, '$1') + (fd(n, d) === `⟦${n}|${d}⟧` ? '' : ` = ${fd(n, d)}`)); }, 3],
    [R => { const a = R.nz(-5, 5), b = R.int(-4, 4), f = R.pick(['sin', 'cos']), t = R.int(0, 1), v = t ? b - ab(a) : b + ab(a); return m('三角関数の最大・最小', `0 ≦ θ < 2π のとき、関数 y = ${a === 1 ? '' : a === -1 ? '−' : N(a)}${a === 1 || a === -1 ? '' : ' '}${f} θ${b === 0 ? '' : ' ' + sq(b)} の最${t ? '小' : '大'}値を求めなさい。`, v, [t ? b + ab(a) : b - ab(a), t ? -ab(a) : ab(a), a - b].filter(x => x !== v), `−1 ≦ ${f} θ ≦ 1 だよ…`, `−1 ≦ ${f} θ ≦ 1 より、y は ${N(b - ab(a))} 以上 ${N(b + ab(a))} 以下`); }, 3],
    [R => { const k = R.pick([1, 2, 3, -1, -2, -3]), b = R.int(-3, 3), t = R.int(0, 1), v = 1 + b + (t ? -2 : 2) * ab(k), s = (t ? -1 : 1) * Math.sign(k); return m('2次関数におきかえる', `関数 y = sin²θ ${k < 0 ? '−' : '+'} ${2 * ab(k)} sin θ${b === 0 ? '' : ' ' + sq(b)}（0 ≦ θ < 2π）の最${t ? '小' : '大'}値を求めなさい。`, v, [1 + b - (t ? -2 : 2) * ab(k), b - k * k, b].filter(x => x !== v), 'sin θ = t とおくと、−1 ≦ t ≦ 1 での2次関数の最大・最小になるよ…', `t = sin θ とおくと y = (t ${k < 0 ? '−' : '+'} ${ab(k)})² ${sq(b - k * k)}（−1 ≦ t ≦ 1）。t = ${N(s)} のとき最${t ? '小' : '大'}で ${N(v)}`); }, 3],
    [R => { const L = [['√3 sin θ + cos θ', '2 sin(θ + ⟦π|6⟧)', ['2 sin(θ + ⟦π|3⟧)', '2 sin(θ − ⟦π|6⟧)', '4 sin(θ + ⟦π|6⟧)']], ['sin θ + √3 cos θ', '2 sin(θ + ⟦π|3⟧)', ['2 sin(θ + ⟦π|6⟧)', '2 sin(θ − ⟦π|3⟧)', '4 sin(θ + ⟦π|3⟧)']], ['sin θ + cos θ', '√2 sin(θ + ⟦π|4⟧)', ['2 sin(θ + ⟦π|4⟧)', '√2 sin(θ − ⟦π|4⟧)', '√2 sin(θ + ⟦π|3⟧)']], ['sin θ − cos θ', '√2 sin(θ − ⟦π|4⟧)', ['√2 sin(θ + ⟦π|4⟧)', '2 sin(θ − ⟦π|4⟧)', '√2 sin(θ − ⟦π|6⟧)']], ['sin θ − √3 cos θ', '2 sin(θ − ⟦π|3⟧)', ['2 sin(θ + ⟦π|3⟧)', '2 sin(θ − ⟦π|6⟧)', '4 sin(θ − ⟦π|3⟧)']], ['√3 sin θ − cos θ', '2 sin(θ − ⟦π|6⟧)', ['2 sin(θ + ⟦π|6⟧)', '2 sin(θ − ⟦π|3⟧)', '4 sin(θ − ⟦π|6⟧)']]], [q, a, w] = R.pick(L); return c('合成した形', `${q} を r sin(θ + α) の形に変形しなさい（r > 0、−π < α < π）。`, a, w, 'r = √(a² + b²)。点 (a, b) の動径の角が α …', `${q} = ${a}`); }, 4],
    [R => { const [d, s] = R.pick([['⟦π|3⟧', 1], ['⟦π|4⟧', 1], ['⟦π|6⟧', 1], ['⟦π|3⟧', -1], ['⟦π|4⟧', -1], ['⟦π|6⟧', -1]]), f = R.pick(['sin', 'cos']); return c('グラフの平行移動', `関数 y = ${f}(θ ${s > 0 ? '−' : '+'} ${d}) のグラフは、y = ${f} θ のグラフをどのように平行移動したものか。`, `θ 軸方向に ${s > 0 ? '' : '−'}${d} だけ`, [`θ 軸方向に ${s > 0 ? '−' : ''}${d} だけ`, `y 軸方向に ${s > 0 ? '' : '−'}${d} だけ`, `y 軸方向に ${s > 0 ? '−' : ''}${d} だけ`], 'y = f(θ − p) は、θ 軸方向に p だけ平行移動したグラフ…', `θ ${s > 0 ? '−' : '+'} ${d} ${s > 0 ? '' : ` = θ − (−${d})`} なので、θ 軸方向に ${s > 0 ? '' : '−'}${d} だけ平行移動したもの`); }, 3],
    [R => { const [p, q, s, t, g] = R.pick([[2, 1, 1, 3, 45], [3, 1, 1, 2, 45], [3, 1, -2, 1, 45], [2, 1, -3, 1, 45], [4, 1, 3, 5, 45], [5, 1, 2, 3, 45], [2, 1, -1, 2, 90], [3, 1, -1, 3, 90]]); return c('2直線のなす角', `2直線 y = ${N(p)}x、y = ${fd(s, t)}x のなす角 θ（0° < θ ≦ 90°）を求めなさい。`, `${g}°`, ['30°', '45°', '60°', '90°'].filter(v => v !== `${g}°`), '傾き = tan。正接の加法定理を使おう…', g === 90 ? `傾きの積が ${N(p)} × ${s < 0 ? `(${fd(s, t)})` : fd(s, t)} = −1 なので垂直。90°` : `tan θ = |⟦${N(p)} − ${s < 0 ? `(${fd(s, t)})` : fd(s, t)}|1 + ${N(p)} × ${s < 0 ? `(${fd(s, t)})` : fd(s, t)}⟧|`.replace(/⟦(.*?) − (\(?−?⟦[^⟧]*⟧\)?|\(?−?\d+\)?)\|(.*?)⟧\|$/, '($1 − $2) ÷ ($3)|') + ' = 1 より 45°'); }, 3]
  ], facts: [
    ['0 ≦ θ < 2π のとき、方程式 sin 2θ = sin θ を解きなさい。', 'θ = 0, ⟦π|3⟧, π, ⟦5π|3⟧', ['θ = 0, π', 'θ = ⟦π|3⟧, ⟦5π|3⟧', 'θ = 0, ⟦π|6⟧, π, ⟦5π|6⟧'], '2 sin θ cos θ − sin θ = sin θ(2 cos θ − 1) = 0 より sin θ = 0 または cos θ = ⟦1|2⟧。'],
    ['0 ≦ θ < 2π のとき、方程式 cos 2θ = cos θ を解きなさい。', 'θ = 0, ⟦2π|3⟧, ⟦4π|3⟧', ['θ = 0, π', 'θ = ⟦2π|3⟧, ⟦4π|3⟧', 'θ = 0, ⟦π|3⟧, ⟦5π|3⟧'], '2cos²θ − cos θ − 1 = (2 cos θ + 1)(cos θ − 1) = 0 より cos θ = −⟦1|2⟧, 1。'],
    ['関数 y = sin θ と y = cos θ について正しいものはどれか。', '周期はどちらも 2π である', ['周期はどちらも π である', 'y = cos θ のグラフは原点に関して対称である', 'y = sin θ のグラフは y 軸に関して対称である'], 'sin は奇関数（原点対称）、cos は偶関数（y 軸対称）。tan の周期は π。'],
    ['1 ラジアンは、およそ何度か。', '約 57.3°', ['約 60.0°', '約 45.0°', '約 180°'], '180° ÷ π ≒ 57.3°。']
  ] });

  A('h-m2-exp', { calc: [
    [R => { const k = R.int(3, 8), b = R.pick([2, 3, 5]), t = R.int(0, 1); return m('指数と対称式', `${b}ˣ + ${b}⁻ˣ = ${k} のとき、${t ? `${b}³ˣ + ${b}⁻³ˣ` : `${b * b}ˣ + ${b * b}⁻ˣ`} の値を求めなさい。`, t ? k ** 3 - 3 * k : k * k - 2, t ? [k ** 3, k ** 3 + 3 * k, k ** 3 - 3] : [k * k, k * k + 2, 2 * k], `${b}ˣ × ${b}⁻ˣ = 1 を使おう…`, t ? `(${b}ˣ + ${b}⁻ˣ)³ − 3(${b}ˣ + ${b}⁻ˣ) = ${k ** 3} − ${3 * k} = ${k ** 3 - 3 * k}` : `(${b}ˣ + ${b}⁻ˣ)² − 2 = ${k * k} − 2 = ${k * k - 2}`); }, 3],
    [R => { const b = R.pick([2, 3]), a = R.int(0, 1), d = R.int(a + 1, b === 2 ? 4 : 3), p = b ** a, q = b ** d; return m('おきかえる指数方程式', `方程式 ${b * b}ˣ − ${p + q} · ${b}ˣ + ${p * q} = 0 を解きなさい。`, `x = ${a}, ${d}`, [`x = ${p}, ${q}`, `x = ${d}`, a + 1 === d ? `x = ${a}` : `x = ${a + 1}, ${d}`].filter(s => s !== `x = ${a}, ${d}`), `${b}ˣ = t とおくと、t の2次方程式になるよ…`, `${b}ˣ = t とおくと (t − ${p})(t − ${q}) = 0。${b}ˣ = ${p}, ${q} より x = ${a}, ${d}`); }, 3],
    [R => { const e = R.int(1, 3), k = R.int(-5, 9), v = k - 4 ** e; return m('指数関数の最小値', `関数 y = 4ˣ − 2ˣ${sp('+' + (e + 1))}${k === 0 ? '' : ' ' + sq(k)} の最小値を求めなさい。`, v, [k, k - 2 ** e, k + 4 ** e], '2ˣ = t（t > 0）とおくと、t の2次関数になるよ…', `2ˣ = t とおくと y = t² − ${2 ** (e + 1)}t${k === 0 ? '' : ' ' + sq(k)} = (t − ${2 ** e})² ${sq(v)}。t = ${2 ** e} のとき最小で ${N(v)}`); }, 3],
    [R => { const k = R.int(2, 9), v = Math.ceil(k / 0.301); return m('増え方と常用対数', `1時間ごとに2倍に増える細菌がいる。はじめの数の 10${sp(k)} 倍をはじめてこえるのは何時間後か。整数で答えなさい。ただし log₁₀ 2 = 0.3010 とする。`, v, [v - 1, v + 1, Math.round(10 * k / 2)], `2ⁿ > 10${sp(k)} の両辺の常用対数をとろう…`, `n × 0.3010 > ${k} より n > ${(k / 0.301).toFixed(2)}…。${v} 時間後`); }, 3],
    [R => { const L = [['12', '2a + b'], ['18', 'a + 2b'], ['24', '3a + b'], ['36', '2a + 2b'], ['5', '1 − a'], ['15', '1 − a + b'], ['1.5', 'b − a'], ['20', '1 + a'], ['30', '1 + b'], ['0.6', 'a + b − 1']], [n, a] = R.pick(L); return c('対数を文字で表す', `log₁₀ 2 = a、log₁₀ 3 = b とする。log₁₀ ${n} を a, b で表しなさい。`, a, R.shuffle(L.map(x => x[1]).filter(x => x !== a)).slice(0, 3), n === '5' || n === '15' ? '5 = ⟦10|2⟧ と考えよう…' : '2 と 3（と 10）の積や商で表そう…', { 12: '12 = 2² × 3', 18: '18 = 2 × 3²', 24: '24 = 2³ × 3', 36: '36 = 2² × 3²', 5: '5 = 10 ÷ 2', 15: '15 = 10 ÷ 2 × 3', 1.5: '1.5 = 3 ÷ 2', 20: '20 = 10 × 2', 30: '30 = 10 × 3', 0.6: '0.6 = 2 × 3 ÷ 10' }[n] + ` より ${a}`); }, 4],
    [R => { const e = R.int(2, 6), k = 2 ** e; return m('対数関数の最大値', `関数 y = log₂ x + log₂ (${k} − x) の最大値を求めなさい。`, 2 * (e - 1), [e, 2 * e, 2 ** (2 * (e - 1))], '真数をまとめて、2次関数の最大値を考えよう。真数条件も忘れずに…', `0 < x < ${k} で y = log₂ {−(x − ${k / 2})² + ${k * k / 4}}。x = ${k / 2} のとき最大で log₂ ${k * k / 4} = ${2 * (e - 1)}`); }, 3],
    [R => { const T = R.pick([5, 8, 10, 30]), n = R.int(2, 5); return m('半減期', `ある物質は、${T} 年たつごとに量が半分になる。もとの量の ⟦1|${2 ** n}⟧ になるのは何年後か。`, T * n, [T * 2 ** n, T * (n + 1), T * (n - 1)], '⟦1|2⟧ を何回かけたかを考えよう…', `⟦1|${2 ** n}⟧ = (⟦1|2⟧)${sp(n)} なので ${T} × ${n} = ${T * n} 年後`); }, 3]
  ], facts: [
    ['log₂ 3、log₄ 7、⟦3|2⟧ の大小関係として正しいものはどれか。', 'log₄ 7 < ⟦3|2⟧ < log₂ 3', ['log₂ 3 < ⟦3|2⟧ < log₄ 7', '⟦3|2⟧ < log₄ 7 < log₂ 3', 'log₄ 7 < log₂ 3 < ⟦3|2⟧'], '底を 4 にそろえると、log₄ 9、log₄ 7、log₄ 8。'],
    ['関数 y = (⟦1|2⟧)ˣ のグラフについて正しいものはどれか。', 'x が増加すると y は減少し、点 (0, 1) を通る', ['x が増加すると y も増加し、点 (0, 1) を通る', 'x が増加すると y は減少し、原点を通る', 'y が負の値になることがある'], '底が 0 より大きく 1 より小さいので減少する。y の値はいつも正。'],
    ['関数 y = log₂ x のグラフと直線 y = x に関して対称なグラフはどれか。', 'y = 2ˣ', ['y = −log₂ x', 'y = x²', 'y = (⟦1|2⟧)ˣ'], '指数関数と対数関数は、たがいに逆関数。'],
    ['log₁₀ 0.001 の値はどれか。', '−3', ['3', '−2', '⟦1|3⟧'], '0.001 = 10⁻³。']
  ] });

  A('h-m2-calc', { calc: [
    [R => { const a = R.int(-3, 1), b = a + R.int(1, 5), d = b - a; return m('放物線と直線で囲まれた面積', `放物線 y = x² と直線 y = ${ex([[a + b, 'x'], [-a * b, '']])} で囲まれた部分の面積を求めなさい。`, fd(d ** 3, 6), [fd(d ** 3, 3), fd(d ** 2, 6), fd(d ** 3, 12)], '交点の x 座標を α、β とすると、面積は ⟦1|6⟧(β − α)³ …', `交点は x = ${N(a)}, ${N(b)}。面積は ⟦1|6⟧ × ${d}³ = ${fd(d ** 3, 6)}`); }, 4],
    [R => { const a = R.int(-2, 1), b = a + R.int(1, 4), d = b - a; return m('2つの放物線で囲まれた面積', `2つの放物線 y = x² と y = ${ex([[-1, 'x²'], [2 * (a + b), 'x'], [-2 * a * b, '']])} で囲まれた部分の面積を求めなさい。`, fd(d ** 3, 3), [fd(d ** 3, 6), fd(2 * d ** 3, 3), fd(d ** 2, 3)], '差は 2 次の係数が 2 の式。面積は ⟦2|6⟧(β − α)³ …', `x² = ${ex([[-1, 'x²'], [2 * (a + b), 'x'], [-2 * a * b, '']])} より x = ${N(a)}, ${N(b)}。面積は ⟦2|6⟧ × ${d}³ = ${fd(d ** 3, 3)}`); }, 3],
    [R => { const k = R.int(1, 5), L = 6 * k, t = R.int(0, 1); return m('箱の容積の最大', `1辺 ${L} cm の正方形の厚紙の四すみから、1辺 x cm の正方形を切り取って折り曲げ、ふたのない箱をつくる。${t ? '容積の最大値は何 cm³ か。' : '容積が最大になるのは x が何 cm のときか。'}`, t ? 16 * k ** 3 : k, t ? [8 * k ** 3, 27 * k ** 3, 32 * k ** 3] : [2 * k, 3 * k, fd(3 * k, 2)], `容積は x(${L} − 2x)²（0 < x < ${3 * k}）。微分して増減を調べよう…`, `V = x(${L} − 2x)²、V′ = 12(x − ${k})(x − ${3 * k})。x = ${k} のとき最大で、V = ${k} × ${4 * k}² = ${16 * k ** 3}`); }, 3],
    [R => { const a = R.int(1, 3), M0 = 2 * a ** 3, t = R.int(0, 2), k = [R.int(1, M0 - 1), M0, M0 + R.int(1, 5)][t] * R.pick([1, -1]); return m('方程式の実数解の個数', `方程式 x³ − ${3 * a * a}x ${sq(k)} = 0 の異なる実数解の個数を求めなさい。`, [3, 2, 1][t], [1, 2, 3, 0].filter(v => v !== [3, 2, 1][t]), 'y = x³ + … のグラフの極大値・極小値の符号を調べよう…', `f(x) = x³ − ${3 * a * a}x ${sq(k)} の極大値は f(−${a}) = ${N(M0 + k)}、極小値は f(${a}) = ${N(-M0 + k)}。x 軸との共有点は ${[3, 2, 1][t]} 個`); }, 4],
    [R => { const k = R.int(1, 5); return c('外の点から引いた接線', `点 (0, −${k * k}) から放物線 y = x² に引いた接線の方程式をすべて求めなさい。`, `y = ${2 * k}x − ${k * k}, y = −${2 * k}x − ${k * k}`, [`y = ${2 * k}x − ${k * k}`, `y = ${k === 1 ? '' : k}x − ${k * k}, y = −${k === 1 ? '' : k}x − ${k * k}`, `y = ${2 * k}x + ${k * k}, y = −${2 * k}x + ${k * k}`], '接点を (a, a²) とおいて、接線が点を通る条件を考えよう…', `接線は y = 2ax − a²。(0, −${k * k}) を通るので a² = ${k * k}、a = ±${k}`); }, 3],
    [R => { const a = R.int(1, 3), b = R.nz(-4, 4), k = R.int(-5, 5), p = R.int(1, 2), f = x => a * x ** 3 + b * x + k; return m('導関数からもとの関数を求める', `f′(x) = ${ex([[3 * a, 'x²'], [b, '']])}、f(${p}) = ${N(f(p))} を満たす関数 f(x) を求めなさい。`, `f(x) = ${ex([[a, 'x³'], [b, 'x'], [k, '']])}`, [`f(x) = ${ex([[a, 'x³'], [b, 'x'], [f(p), '']])}`, `f(x) = ${ex([[3 * a, 'x³'], [b, 'x'], [k, '']])}`, `f(x) = ${ex([[6 * a, 'x']])}`].filter(s => s !== `f(x) = ${ex([[a, 'x³'], [b, 'x'], [k, '']])}`), '積分して、積分定数 C を条件から決めよう…', `f(x) = ${ex([[a, 'x³'], [b, 'x']])} + C。f(${p}) = ${N(f(p) - k)} + C = ${N(f(p))} より C = ${N(k)}`); }, 3],
    [R => { const a = R.int(1, 4), b = a + R.int(1, 4), v = a * a + (b - a) ** 2; return m('絶対値をふくむ定積分', `定積分 ∫₀${sp(b)} |x − ${a}| dx を求めなさい。`, fd(v, 2), [fd(ab(b * b - 2 * a * b), 2), fd(b * b, 2), v], `x = ${a} で場合を分けよう…`, `∫₀${sp(a)} (${a} − x) dx + ∫${'₀₁₂₃₄₅₆₇₈₉'[a]}${sp(b)} (x − ${a}) dx = ${fd(a * a, 2)} + ${fd((b - a) ** 2, 2)} = ${fd(v, 2)}`); }, 3],
    [R => { const a = R.int(-2, 2), h = R.int(1, 4), b = a + h, t = R.int(0, 1), v = t ? a * a + a * b + b * b : a + b; return m('平均変化率', `関数 f(x) = ${t ? 'x³' : 'x²'} について、x が ${N(a)} から ${N(b)} まで変わるときの平均変化率を求めなさい。`, v, [t ? 3 * a * a : 2 * a, v * h, v + 1].filter(x => x !== v), '⟦f(b) − f(a)|b − a⟧ …', `⟦${N(t ? b ** 3 : b * b)} − ${P(t ? a ** 3 : a * a)}|${h}⟧ = ${N(v)}`.replace(/⟦(.+?)\|1⟧/, '$1')); }, 3],
    [R => { const a = R.int(1, 4); return m('3次関数と面積', `曲線 y = x²(${a} − x) と x 軸で囲まれた部分の面積を求めなさい。`, fd(a ** 4, 12), [fd(a ** 4, 6), fd(a ** 3, 6), fd(a ** 4, 4)], `0 ≦ x ≦ ${a} で y ≧ 0 だよ…`, `∫₀${sp(a)} (${a === 1 ? '' : a}x² − x³) dx = ${fd(a ** 4, 3)} − ${fd(a ** 4, 4)} = ${fd(a ** 4, 12)}`); }, 2]
  ] });
})(SG);

/* Study Go — 高校数学の問題の追加 その2（v1.5.0）：数学B・Ⅲ・C。書き方は hs2-ma.js と同じ */
(function (SG) {
  'use strict';
  const H = SG.HS_MA; if (!H || !SG.HS) return;
  const { M, C, rad, lin, nCr, dec, pt, sp, pf, pacc, rn } = H;
  const { N, P, fd, ex, sqrtStr } = SG;
  const A = (id, spec) => SG.HS.more('ma', id, spec);
  const m = (tag, q, a, ch, hint, exp, x) => M(Object.assign({ tag, q, a, ch, hint, exp }, x));
  const c = (tag, q, a, ch, hint, exp, x) => C(Object.assign({ tag, q, a, ch, hint, exp }, x));
  const sq = k => (k < 0 ? '−' : '+') + ' ' + Math.abs(k);
  const fl = Math.floor, ab = Math.abs;
  const co = k => (k === 1 ? '' : k === -1 ? '−' : N(k));            // 係数（1 は書かない）
  const dn = f => f.replace(/⟦([^⟦|⟧]+)\|1⟧/g, '$1');               // 分母が 1 の分数を直す

  // ================= 数学B =================
  A('h-mb-seq', { calc: [
    [R => { const a = R.int(1, 6), d = R.int(1, 4), n = R.int(6, 12), t = R.int(0, 1), f = k => a + d * k * (k - 1) / 2; return t ? m('階差型の漸化式', `a₁ = ${a}、aₙ₊₁ = aₙ + ${co(2 * d)}n で定まる数列 {aₙ} の一般項を求めなさい。`, ex([[d, 'n²'], [-d, 'n'], [a, '']]), [ex([[d, 'n²'], [d, 'n'], [a, '']]), ex([[2 * d, 'n²'], [-2 * d, 'n'], [a, '']]), ex([[d, 'n²'], [a, '']])], 'aₙ = a₁ + Σₖ₌₁ⁿ⁻¹ (k の式) …', `aₙ = ${a} + Σₖ₌₁ⁿ⁻¹ ${2 * d}k = ${a} + ${co(d)}n(n − 1) = ${ex([[d, 'n²'], [-d, 'n'], [a, '']])}`) : m('階差型の漸化式', `a₁ = ${a}、aₙ₊₁ = aₙ + ${co(d)}n で定まる数列 {aₙ} の第 ${n} 項を求めなさい。`, f(n), [f(n + 1), f(n) - a, a + d * n], 'aₙ = a₁ + Σₖ₌₁ⁿ⁻¹ (k の式) …', `a${'₀₁₂₃₄₅₆₇₈₉'.split('')[fl(n / 10)] === '₀' ? '' : '₀₁₂₃₄₅₆₇₈₉'[fl(n / 10)]}${'₀₁₂₃₄₅₆₇₈₉'[n % 10]} = ${a} + ${d === 1 ? '' : d + ' × '}(1 + 2 + … + ${n - 1}) = ${a} + ${f(n) - a} = ${f(n)}`); }, 4],
    [R => { const n = R.int(8, 50), t = R.int(0, 1); return t ? m('部分分数を使う和', `⟦1|1·3⟧ + ⟦1|3·5⟧ + ⟦1|5·7⟧ + … + ⟦1|${2 * n - 1}·${2 * n + 1}⟧ の値を求めなさい。`, fd(n, 2 * n + 1), [fd(2 * n, 2 * n + 1), fd(n - 1, 2 * n - 1), fd(1, 2 * n + 1)], '⟦1|(2k − 1)(2k + 1)⟧ = ⟦1|2⟧(⟦1|2k − 1⟧ − ⟦1|2k + 1⟧) …', `⟦1|2⟧(1 − ⟦1|${2 * n + 1}⟧) = ${fd(n, 2 * n + 1)}`) : m('部分分数を使う和', `⟦1|1·2⟧ + ⟦1|2·3⟧ + ⟦1|3·4⟧ + … + ⟦1|${n}·${n + 1}⟧ の値を求めなさい。`, fd(n, n + 1), [fd(1, n + 1), fd(n - 1, n), fd(n + 1, n + 2)], '⟦1|k(k + 1)⟧ = ⟦1|k⟧ − ⟦1|k + 1⟧ …', `1 − ⟦1|${n + 1}⟧ = ${fd(n, n + 1)}`); }, 3],
    [R => { const n = R.int(6, 20), t = R.int(0, 1), f = n * (n - 1) / 2 + 1; return m('群数列', `自然数の列を、1 | 2, 3 | 4, 5, 6 | 7, 8, 9, 10 | … のように、第 n 群に n 個の数が入るように分ける。${t ? `第 ${n} 群に入る数の和` : `第 ${n} 群の最初の数`}を求めなさい。`, t ? n * (n * n + 1) / 2 : f, t ? [f * n, n * (n * n - 1) / 2, n * n * (n + 1) / 2] : [f - 1, n * (n + 1) / 2, f + n], '前の群までに、数が何個あるかを考えよう…', t ? `第 ${n} 群は ${f} から ${f + n - 1} までの ${n} 個。和は ${n} × (${f} + ${f + n - 1}) ÷ 2 = ${n * (n * n + 1) / 2}` : `第 ${n - 1} 群までに 1 + 2 + … + ${n - 1} = ${f - 1} 個ある。最初の数は ${f}`); }, 4],
    [R => { const a = R.pick([500, 1000, 2000]), d = R.pick([100, 200, 500]), v = 6 * (2 * a + 11 * d); return m('等差数列の文章題', `1月に ${a} 円、2月に ${a + d} 円、3月に ${a + 2 * d} 円…と、毎月の貯金を ${d} 円ずつ増やしていく。1月から12月までの貯金の合計は何円か。`, v, [6 * (2 * a + 12 * d), 12 * a + 11 * d, v - a], '初項・公差・項数から、和を求めよう…', `⟦1|2⟧ × 12 × (2 × ${a} + 11 × ${d}) = ${v} 円`); }, 3],
    [R => { const n = R.int(3, 7), v = (n - 1) * 2 ** (n + 1) + 2; return m('（等差）×（等比）の和', `1·2 + 2·2² + 3·2³ + … + ${n}·2${sp(n)} の値を求めなさい。`, v, [(n - 1) * 2 ** (n + 1), n * 2 ** (n + 1), v + 2 ** n], 'S − 2S をつくろう…', `S − 2S = 2 + 2² + … + 2${sp(n)} − ${n}·2${sp(n + 1)} = ${2 ** (n + 1) - 2} − ${n * 2 ** (n + 1)}。S = ${v}`); }, 3],
    [R => { const d = R.int(2, 6), k = R.int(4, 12), r = R.int(1, d - 1), a = d * (k - 1) + r, S = k * (2 * a - (k - 1) * d) / 2, t = R.int(0, 1); return m('等差数列の和の最大', `初項 ${a}、公差 −${d} の等差数列の、初項から第 n 項までの和を Sₙ とする。${t ? 'Sₙ の最大値を求めなさい。' : 'Sₙ が最大となる n の値を求めなさい。'}`, t ? S : k, t ? [S - r, S + d, S - (k - 1)] : [k + 1, k - 1, a], '項が正である間は、和が増え続けるよ…', `第 n 項は ${a + d} − ${d}n。正であるのは n ≦ ${k}。${t ? `S = ⟦1|2⟧ × ${k} × (${a} + ${r}) = ${S}` : `n = ${k} のとき最大`}`); }, 3],
    [R => { const n = R.pick([100, 150, 200]), k = R.int(3, 9), q = fl(n / k), v = k * q * (q + 1) / 2; return m('倍数の和', `1 から ${n} までの整数のうち、${k} の倍数の和を求めなさい。`, v, [k * q * (q - 1) / 2, q * (q + 1) / 2, v + k], '初項・末項・項数を考えよう…', `${k} × (1 + 2 + … + ${q}) = ${k} × ${q * (q + 1) / 2} = ${v}`); }, 3],
    [R => { const r = R.pick([2, 3]), k = R.pick([50, 100, 500, 1000]), a = R.int(1, 3); let n = 1; while (a * r ** (n - 1) <= k) n++; return m('等比数列と不等式', `初項 ${a}、公比 ${r} の等比数列で、はじめて ${k} をこえるのは第何項か。`, n, [n - 1, n + 1, n + 2], `${a === 1 ? '' : a + ' × '}${r}ⁿ⁻¹ > ${k} となる最も小さい n をさがそう…`, `第 ${n - 1} 項は ${a * r ** (n - 2)}、第 ${n} 項は ${a * r ** (n - 1)}`); }, 3]
  ] });

  A('h-mb-stat', { calc: [
    [R => { const n = R.int(2, 10), t = R.int(0, 1); return t ? m('さいころの目の和', `${n} 個のさいころを同時に投げるとき、出た目の和の分散を求めなさい。ただし、1個のさいころの目の分散は ⟦35|12⟧ である。`, fd(35 * n, 12), [fd(35 * n * n, 12), fd(35, 12 * n), fd(7 * n, 2)], '独立な確率変数の和の分散は、分散の和…', `⟦35|12⟧ × ${n} = ${fd(35 * n, 12)}`) : m('さいころの目の和', `${n} 個のさいころを同時に投げるとき、出た目の和の期待値を求めなさい。`, dec(3.5 * n), [3 * n, dec(3.5 * n + 3.5), 6 * n], '1個のさいころの目の期待値は 3.5 …', `3.5 × ${n} = ${dec(3.5 * n)}`); }, 4],
    [R => { const a = R.int(45, 65), s = R.pick([5, 8, 10, 12, 15, 20]), z = R.pick([-1.5, -1, -0.5, 0.5, 1, 1.5, 2]), x = a + s * z, v = 50 + 10 * z; return x % 1 ? null : m('偏差値', `平均点 ${a} 点、標準偏差 ${s} 点のテストで ${x} 点をとった人の偏差値を求めなさい。ただし、偏差値は 50 + 10 × ⟦得点 − 平均点|標準偏差⟧ で求める。`, v, [x, 50 - 10 * z, v + 5], '平均点との差が、標準偏差の何倍かを考えよう…', `50 + 10 × ⟦${N(x - a)}|${s}⟧ = 50 ${z < 0 ? '−' : '+'} ${ab(10 * z)} = ${v}`); }, 4],
    [R => { const [a, s] = R.pick([[50, 10], [60, 8], [170, 5], [100, 20], [40, 4]]), z = R.pick([-2, -1.5, -0.5, 0.5, 1, 1.5, 2.5]), x = a + s * z; return m('標準化', `確率変数 X が正規分布 N(${a}, ${s}²) に従うとき、X = ${x} に対応する Z の値を求めなさい（Z = ⟦X − m|σ⟧）。`, dec(z), [dec(-z), dec(z + 1), dec((x - a) / 2)], 'm は平均、σ は標準偏差…', `⟦${x} − ${a}|${s}⟧ = ${dec(z)}`); }, 3],
    [R => { const [p, n, e] = R.pick([[0.2, 400, 0.02], [0.5, 100, 0.05], [0.1, 900, 0.01], [0.8, 400, 0.02], [0.5, 400, 0.025], [0.5, 2500, 0.01], [0.9, 100, 0.03]]), w = 1.96 * e, f = (a, b) => `${dec(a)} ≦ p ≦ ${dec(b)}`; return c('母比率の推定', `ある町で無作為に選んだ ${n} 人に調査したところ、${Math.round(p * n)} 人が賛成と答えた。母比率 p に対する信頼度 95% の信頼区間を求めなさい。`, f(p - w, p + w), [f(p - e, p + e), f(p - 2.58 * e, p + 2.58 * e), f(p - w / 2, p + w / 2)], '標本比率 R ± 1.96√(⟦R(1 − R)|n⟧) …', `R = ${p}、√(⟦${p} × ${dec(1 - p)}|${n}⟧) = ${e}。1.96 × ${e} = ${dec(w)} より ${f(p - w, p + w)}`); }, 3],
    [R => { const k = R.pick([2, 3, 4, 5, 10]), n = R.pick([25, 36, 50, 100]), t = R.int(0, 1); return t ? m('信頼区間の幅', `母平均の推定で、信頼度と母標準偏差を変えずに、信頼区間の幅を ⟦1|${k}⟧ にするには、標本の大きさを何倍にすればよいか。`, k * k, [k, 2 * k, k ** 3], '幅は ⟦1|√n⟧ に比例するよ…', `√n を ${k} 倍にするので、n は ${k}² = ${k * k} 倍`) : m('信頼区間の幅', `標本の大きさが ${n} のとき、信頼区間の幅が L であった。信頼度を変えずに幅を ⟦L|${k}⟧ にするには、標本の大きさをいくらにすればよいか。`, n * k * k, [n * k, n * k * k + n, fd(n, k * k)], '幅は ⟦1|√n⟧ に比例するよ…', `標本の大きさを ${k}² = ${k * k} 倍にする。${n} × ${k * k} = ${n * k * k}`); }, 3],
    [R => { const a = R.int(2, 9), b = R.int(2, 9), t = R.int(0, 2), v = R.int(1, 6), w = R.int(1, 6); return t === 0 ? m('独立な確率変数', `独立な確率変数 X、Y の期待値がそれぞれ ${a}、${b} のとき、XY の期待値を求めなさい。`, a * b, [a + b, a * b + a, a * a * b], 'X と Y が独立なら E(XY) = E(X)E(Y) …', `${a} × ${b} = ${a * b}`) : t === 1 ? m('独立な確率変数', `独立な確率変数 X、Y の分散がそれぞれ ${v}、${w} のとき、X + Y の分散を求めなさい。`, v + w, [v * w, v * v + w * w, ab(v - w) || v + w + 1], 'X と Y が独立なら V(X + Y) = V(X) + V(Y) …', `${v} + ${w} = ${v + w}`) : m('独立な確率変数', `独立な確率変数 X、Y の分散がそれぞれ ${v}、${w} のとき、2X − Y の分散を求めなさい。`, 4 * v + w, [2 * v - w, 2 * v + w, 4 * v - w].filter(x => x !== 4 * v + w), 'V(aX + bY) = a²V(X) + b²V(Y) …', `4 × ${v} + (−1)² × ${w} = ${4 * v + w}`); }, 3],
    [R => { const [n, x] = R.pick([[100, 62], [100, 58], [400, 225], [400, 215], [100, 60], [900, 480], [900, 470], [100, 38]]), s = Math.sqrt(n) / 2, z = (x - n / 2) / s, rej = ab(z) > 1.96; return c('仮説検定の判断', `あるコインを ${n} 回投げたところ、表が ${x} 回出た。「表と裏の出る確率は等しい」という仮説を、有意水準 5% で両側検定する（|Z| > 1.96 で棄却）。結論として正しいものはどれか。`, rej ? '仮説は棄却される（出方にかたよりがあると判断できる）' : '仮説は棄却されない（かたよりがあるとは判断できない）', [rej ? '仮説は棄却されない（かたよりがあるとは判断できない）' : '仮説は棄却される（出方にかたよりがあると判断できる）', '表と裏の出る確率が等しいことが証明された', `投げる回数が ${n} 回では、何も判断できない`], 'Z = ⟦X − np|√(np(1 − p))⟧ を計算しよう…', `平均 ${n / 2}、標準偏差 ${s}。Z = ⟦${N(x - n / 2)}|${s}⟧ ${Number.isInteger(z * 100) ? '=' : '≒'} ${dec(+z.toFixed(2))}。|Z| は 1.96 より${rej ? '大きい' : '小さい'}`); }, 3]
  ], facts: [
    ['母集団からかたよりなく標本を選ぶことを何というか。', '無作為抽出', ['全数調査', '層別平均', '有意抽出'], '乱数さいや乱数表、コンピュータの乱数などを使う。'],
    ['国勢調査はどちらの調査にあたるか。', '全数調査', ['標本調査', '無作為抽出', '仮説検定'], '対象すべてを調べる調査。テレビの視聴率や世論調査は標本調査。'],
    ['正規分布 N(m, σ²) の曲線について正しいものはどれか。', '直線 x = m に関して対称である', ['σ が大きいほど、山が高くなる', 'x 軸と2点で交わる', 'm が大きいほど、山が低くなる'], 'σ が大きいほど、山は低く横に広がる。'],
    ['信頼度 95% の信頼区間の意味として正しいものはどれか。', '同じ方法で区間を何度もつくると、およそ 95% の区間が母平均をふくむ', ['母集団の 95% の値が、この区間に入る', '標本平均が 95% の確率で正しい', '母平均が 95 である'], '1回の区間に母平均が入る確率ではなく、方法の当たりやすさを表している。']
  ] });

  // ================= 数学Ⅲ =================
  A('h-m3-lim', { calc: [
    [R => { const a = R.nz(-9, 9); return m('関数の極限（x → −∞）', `x → −∞ のとき、√(x² ${a < 0 ? '−' : '+'} ${co(ab(a))}x) + x の極限値を求めなさい。`, fd(-a, 2), [fd(a, 2), String(-a), '0'], 't = −x とおいて、t → ∞ で考えよう…', `t = −x とおくと √(t² ${a < 0 ? '+' : '−'} ${co(ab(a))}t) − t = ⟦${co(-a)}t|√(t² ${a < 0 ? '+' : '−'} ${co(ab(a))}t) + t⟧ → ${fd(-a, 2)}`); }, 3],
    [R => { const a = R.int(1, 8), t = R.int(0, 1), b = R.int(2, 7); return t ? m('三角関数の極限（応用）', `x → 0 のとき、⟦1 − cos ${co(a)}x|x²⟧ の極限値を求めなさい。`, fd(a * a, 2), [fd(a, 2), String(a * a), '0'], '分母と分子に 1 + cos をかけて、sin の形にしよう…', `⟦sin² ${co(a)}x|x²(1 + cos ${co(a)}x)⟧ → ⟦${a * a}|1 + 1⟧ = ${fd(a * a, 2)}`) : m('三角関数の極限（応用）', `x → 0 のとき、⟦sin ${co(a)}x|sin ${b}x⟧ の極限値を求めなさい。`, fd(a, b), [fd(b, a), '1', '0'], '⟦sin x|x⟧ → 1 が使える形にしよう…', `⟦sin ${co(a)}x|${co(a)}x⟧ × ⟦${b}x|sin ${b}x⟧ × ⟦${a}|${b}⟧ → ${fd(a, b)}`); }, 4],
    [R => { const k = R.int(2, 6), t = R.int(0, 1), p = R.nz(-4, 4); return t ? c('無限等比級数の収束条件', `無限等比級数 1 + ⟦x|${k}⟧ + (⟦x|${k}⟧)² + … が収束するような、実数 x の値の範囲を求めなさい。`, `−${k} < x < ${k}`, [`−${k} ≦ x ≦ ${k}`, `x < ${k}`, `−⟦1|${k}⟧ < x < ⟦1|${k}⟧`], '初項が 0 でないとき、収束する条件は |r| < 1 …', `|⟦x|${k}⟧| < 1 より −${k} < x < ${k}`) : c('無限等比級数の収束条件', `無限等比級数 1 + (x ${p < 0 ? '+' : '−'} ${ab(p)}) + (x ${p < 0 ? '+' : '−'} ${ab(p)})² + … が収束するような、実数 x の値の範囲を求めなさい。`, `${N(p - 1)} < x < ${N(p + 1)}`, [`${N(p - 1)} ≦ x ≦ ${N(p + 1)}`, `−1 < x < 1`, `x < ${N(p + 1)}`], '初項が 0 でないとき、収束する条件は |r| < 1 …', `−1 < x ${p < 0 ? '+' : '−'} ${ab(p)} < 1 より ${N(p - 1)} < x < ${N(p + 1)}`); }, 3],
    [R => { const a = R.pick([2, 4, 6, 8, 10]); return m('図形と無限等比級数', `1辺 ${a} の正方形の各辺の中点を結んで正方形をつくり、同じことを限りなくくり返す。最初の正方形もふくめた、すべての正方形の面積の和を求めなさい。`, 2 * a * a, [a * a, fd(4 * a * a, 3), 4 * a * a], '面積は、1回ごとに ⟦1|2⟧ 倍になるよ…', `初項 ${a * a}、公比 ⟦1|2⟧。${a * a} ÷ (1 − ⟦1|2⟧) = ${2 * a * a}`); }, 2],
    [R => { const a = R.int(2, 8), b = R.int(2, 5), t = R.int(0, 2), k = [fd(a, 1), fd(a, 1), fd(a, b)][t]; return m('e と対数の極限', ['x → 0 のとき、⟦e' + sp(a) + 'ˣ − 1|x⟧ の極限値を求めなさい。', `x → 0 のとき、⟦log(1 + ${a}x)|x⟧ の極限値を求めなさい。`, 'x → 0 のとき、⟦e' + sp(a) + `ˣ − 1|sin ${b}x⟧ の極限値を求めなさい。`][t], k, ['1', '0', t === 2 ? fd(b, a) : fd(1, a)], 'x → 0 のとき ⟦eˣ − 1|x⟧ → 1、⟦log(1 + x)|x⟧ → 1 …', [`⟦e${sp(a)}ˣ − 1|${a}x⟧ × ${a} → ${a}`, `⟦log(1 + ${a}x)|${a}x⟧ × ${a} → ${a}`, `⟦e${sp(a)}ˣ − 1|${a}x⟧ × ⟦${b}x|sin ${b}x⟧ × ⟦${a}|${b}⟧ → ${k}`][t]); }, 3],
    [R => { const a = R.int(1, 6), t = R.int(0, 1), n = R.int(2, 6); return R.chance(0.5) ? c('片側からの極限', `x → ${a} ${t ? '− 0' : '+ 0'} のとき、⟦|x − ${a}||x − ${a}⟧`.replace(/⟦\|(.*?)\|\|(.*?)⟧/, '|$1| ÷ ($2)') + ' の極限値を求めなさい。', t ? '−1' : '1', [t ? '1' : '−1', '0', '極限値はない'], `${a} より${t ? '小さい' : '大きい'}ほうから近づくとき、x − ${a} の符号はどうなるかな…`, `x ${t ? '<' : '>'} ${a} では |x − ${a}| = ${t ? `−(x − ${a})` : `x − ${a}`} なので ${t ? '−1' : '1'}`) : c('片側からの極限', `x → ${n} ${t ? '− 0' : '+ 0'} のとき、[x] の極限値を求めなさい（[x] は x をこえない最大の整数）。`, String(t ? n - 1 : n), [String(t ? n : n - 1), String(n + 1), '極限値はない'], `${n} より少し${t ? '小さい' : '大きい'}数で考えよう…`, `${t ? `${n - 1} ≦ x < ${n}` : `${n} ≦ x < ${n + 1}`} では [x] = ${t ? n - 1 : n}`); }, 3],
    [R => { const a = R.nz(-6, 6), b = R.nz(-6, 6); return m('連続になる条件', `関数 f(x) を、x ≠ ${N(a)} のとき f(x) = ⟦${ex([[1, 'x²'], [-(a + b), 'x'], [a * b, '']])}|${lin(1, -a)}⟧、x = ${N(a)} のとき f(x) = k と定める。f(x) が x = ${N(a)} で連続となるような定数 k の値を求めなさい。`, a - b, [b - a, a + b, '0'].filter(v => String(v) !== String(a - b)), `x → ${N(a)} の極限値と f(${N(a)}) が等しければ連続…`, `x → ${N(a)} のとき ⟦(${lin(1, -a)})(${lin(1, -b)})|${lin(1, -a)}⟧ = ${lin(1, -b)} → ${N(a - b)}`); }, 3],
    [R => { const k = R.int(2, 5), L = R.nz(-6, 6), q = L * (k - 1), a = L + R.nz(-5, 5); return m('漸化式と極限', `a₁ = ${N(a)}、aₙ₊₁ = ⟦1|${k}⟧aₙ ${sq(1 * q)}`.replace(/ ([+−]) (\d+)$/, (s, g, v) => (q % k === 0 ? ` ${g} ${ab(q / k)}` : ` ${g} ⟦${ab(q)}|${k}⟧`)) + ' で定まる数列 {aₙ} の極限値を求めなさい。', L, [N(L + 1), N(-L), '0'], 'α = ⟦1|k⟧α + c を満たす α を使って、等比数列の形にしよう…', `aₙ₊₁ − ${P(L)} = ⟦1|${k}⟧(aₙ − ${P(L)})。(⟦1|${k}⟧)ⁿ⁻¹ → 0 なので aₙ → ${N(L)}`); }, 3]
  ] });

  A('h-m3-diff', { calc: [
    [R => { const L = [['sin²x', '2 sin x cos x', ['2 sin x', 'cos²x', '−2 sin x cos x'], 'y′ = 2 sin x × (sin x)′'], ['cos³x', '−3 cos²x sin x', ['3 cos²x sin x', '3 cos²x', '−3 sin²x'], 'y′ = 3 cos²x × (cos x)′'], ['sin(x²)', '2x cos(x²)', ['cos(x²)', '2x sin(x²)', 'cos 2x'], 'y′ = cos(x²) × (x²)′'], ['√(x² + 1)', '⟦x|√(x² + 1)⟧', ['⟦1|2√(x² + 1)⟧', '⟦2x|√(x² + 1)⟧', '2x√(x² + 1)'], 'y′ = ⟦1|2√(x² + 1)⟧ × 2x'], ['log(x² + 1)', '⟦2x|x² + 1⟧', ['⟦1|x² + 1⟧', '⟦2|x⟧', '2x log(x² + 1)'], 'y′ = ⟦(x² + 1)′|x² + 1⟧'], ['log(sin x)', '⟦cos x|sin x⟧', ['⟦1|sin x⟧', '−⟦cos x|sin x⟧', '⟦sin x|cos x⟧'], 'y′ = ⟦(sin x)′|sin x⟧'], ['xˣ（x > 0）', 'xˣ(log x + 1)', ['x · xˣ⁻¹', 'xˣ log x', 'xˣ'], '両辺の対数をとって log y = x log x。⟦y′|y⟧ = log x + 1'], ['tan x', '⟦1|cos²x⟧', ['⟦1|sin²x⟧', '−⟦1|cos²x⟧', '⟦1|cos x⟧'], 'y = ⟦sin x|cos x⟧ を商の微分法で微分する']], [q, a, w, e] = R.pick(L); return c('いろいろな関数の微分', `関数 y = ${q} を微分しなさい。`, `y′ = ${a}`, w.map(s => `y′ = ${s}`), '外側の微分 × 内側の微分…', `${e}。y′ = ${a}`); }, 5],
    [R => { const [a, b] = R.pick([[3, 4], [4, 3], [-3, 4], [4, -3], [5, 12], [12, 5], [1, 2], [2, 1], [-1, 3], [6, -8]]); return m('陰関数の微分', `円 x² + y² = ${a * a + b * b} 上の点 ${pt(a, b)} における、⟦dy|dx⟧ の値を求めなさい。`, fd(-a, b), [fd(a, b), fd(-b, a), fd(b, a)], '両辺を x で微分すると 2x + 2y⟦dy|dx⟧ = 0 …', `⟦dy|dx⟧ = −⟦x|y⟧ = ${fd(-a, b)}`); }, 3],
    [R => { const a = R.int(1, 5), k = R.int(2, 4), t = R.int(0, 1); return t ? m('媒介変数と微分', `x = t²、y = t³ で表される曲線について、t = ${a} における ⟦dy|dx⟧ の値を求めなさい。`, fd(3 * a, 2), [fd(2, 3 * a), 3 * a * a, fd(3 * a * a, 2)], '⟦dy|dx⟧ = ⟦dy/dt|dx/dt⟧ …', `⟦3t²|2t⟧ = ⟦3|2⟧t。t = ${a} で ${fd(3 * a, 2)}`) : m('媒介変数と微分', `x = ${k}t + 1、y = t² で表される曲線について、t = ${a} における ⟦dy|dx⟧ の値を求めなさい。`, fd(2 * a, k), [fd(k, 2 * a), 2 * a, fd(a, k)], '⟦dy|dx⟧ = ⟦dy/dt|dx/dt⟧ …', `⟦2t|${k}⟧ に t = ${a} を代入して ${fd(2 * a, k)}`); }, 3],
    [R => { const a = R.int(-3, 3), b = a + R.int(1, 6), t = R.int(0, 1), h = R.pick([1, 4, 9]), g = R.pick([4, 9, 16, 25].filter(v => v > h)); return t ? m('平均値の定理', `関数 f(x) = x² と区間 [${N(a)}, ${N(b)}] について、平均値の定理の式 ⟦f(b) − f(a)|b − a⟧ = f′(c) を満たす c の値を求めなさい。`, fd(a + b, 2), [String(a + b), fd(b - a, 2), String(b)], '左辺を計算して、f′(c) = 2c とくらべよう…', `左辺は ${N(b)} + ${P(a)} = ${N(a + b)}。2c = ${N(a + b)} より c = ${fd(a + b, 2)}`) : m('平均値の定理', `関数 f(x) = √x と区間 [${h}, ${g}] について、平均値の定理の式 ⟦f(b) − f(a)|b − a⟧ = f′(c) を満たす c の値を求めなさい。`, fd((Math.sqrt(h) + Math.sqrt(g)) ** 2, 4), [fd(h + g, 2), fd(Math.sqrt(h) + Math.sqrt(g), 2), fd((Math.sqrt(h) + Math.sqrt(g)) ** 2, 2)], 'f′(c) = ⟦1|2√c⟧ …', `⟦${Math.sqrt(g)} − ${Math.sqrt(h)}|${g} − ${h}⟧ = ⟦1|${Math.sqrt(g) + Math.sqrt(h)}⟧ = ⟦1|2√c⟧ より √c = ${fd(Math.sqrt(g) + Math.sqrt(h), 2)}、c = ${fd((Math.sqrt(h) + Math.sqrt(g)) ** 2, 4)}`); }, 3],
    [R => { const k = R.int(1, 7), t = R.int(0, 2), a = R.int(1, 5); return t === 0 ? m('関数の最大・最小', `x > 0 のとき、関数 y = x + ⟦${k * k}|x⟧ の最小値を求めなさい。`, 2 * k, [k, k * k + 1, 4 * k], 'y′ = 1 − ⟦k²|x²⟧ …', `y′ = 1 − ⟦${k * k}|x²⟧ = 0 より x = ${k}。最小値は ${2 * k}`) : t === 1 ? c('関数の最大・最小', `関数 y = ${co(a)}x e⁻ˣ の最大値を求めなさい。`, `⟦${a}|e⟧`, [`${co(a)}e`, `⟦${a}|e²⟧`, String(a)], 'y′ = 0 となる x を求め、増減を調べよう…', `y′ = ${co(a)}(1 − x)e⁻ˣ なので x = 1 で最大。最大値は ⟦${a}|e⟧`) : c('関数の最大・最小', `x > 0 のとき、関数 y = ⟦${co(a)}log x|x⟧ の最大値を求めなさい。`.replace(/(\d)log/, '$1 log'), `⟦${a}|e⟧`, [`${co(a)}e`, String(a), `⟦${a}|e²⟧`], 'y′ = ⟦1 − log x|x²⟧ の形になるよ…', `y′ = ⟦${a === 1 ? '' : a}(1 − log x)|x²⟧ なので x = e で最大。最大値は ⟦${a}|e⟧`); }, 3],
    [R => { const p = R.nz(-4, 4), q = R.nz(-5, 5), k = R.int(1, 6); return c('漸近線', `曲線 y = ${lin(1, q)} + ⟦${k}|${lin(1, -p)}⟧ の漸近線の方程式をすべて求めなさい。`, `x = ${N(p)}, y = ${lin(1, q)}`, [`x = ${N(-p)}, y = ${lin(1, q)}`, `x = ${N(p)}, y = ${N(q)}`, `x = ${N(p)}, y = x`], '分母が 0 になる x と、x → ±∞ のときのようすを考えよう…', `x → ${N(p)} で |y| → ∞。x → ±∞ で y − (${lin(1, q)}) → 0`); }, 3],
    [R => { const a = R.int(2, 5), n = R.int(3, 5), t = R.int(0, 1), v = a ** n, w = ["cos x", "−sin x", "−cos x", "sin x"]; return t ? c('第 n 次導関数', `関数 y = e${sp(a)}ˣ の第 ${n} 次導関数を求めなさい。`, `${v}e${sp(a)}ˣ`, [`e${sp(a)}ˣ`, `${a * n}e${sp(a)}ˣ`, `${a}e${sp(a)}ˣ`], '1回微分するごとに、係数がかかるよ…', `1回微分するごとに ${a} 倍になる。${a}${sp(n)} = ${v} より ${v}e${sp(a)}ˣ`) : c('第 n 次導関数', `関数 y = sin x の第 ${n + 3} 次導関数を求めなさい。`, w[(n + 2) % 4], w.filter((_, i) => i !== (n + 2) % 4), '4回微分すると、もとにもどるよ…', `sin x → cos x → −sin x → −cos x → sin x とくり返す。${n + 3} 回で ${w[(n + 2) % 4]}`); }, 3],
    [R => { const a = R.int(1, 5); return m('法線の傾き', `曲線 y = √x 上の点 (${a * a}, ${a}) における法線の傾きを求めなさい。`, -2 * a, [fd(1, 2 * a), 2 * a, fd(-1, 2 * a)], '法線は接線に垂直な直線。傾きの積が −1 …', `接線の傾きは ⟦1|2√${a * a}⟧ = ⟦1|${2 * a}⟧。法線の傾きは −${2 * a}`); }, 2]
  ] });

  A('h-m3-int', { calc: [
    [R => { const L = [['∫₀^π sin²x dx', pf(1, 2), [pf(1, 1), '2', pf(1, 4)], 'sin²x = ⟦1 − cos 2x|2⟧ より [⟦x|2⟧ − ⟦sin 2x|4⟧]₀^π'], ['∫₀^π cos²x dx', pf(1, 2), [pf(1, 1), '0', pf(1, 4)], 'cos²x = ⟦1 + cos 2x|2⟧ より [⟦x|2⟧ + ⟦sin 2x|4⟧]₀^π'], ['∫₀^⟦π|2⟧ sin³x dx', '⟦2|3⟧', ['⟦1|3⟧', '1', '⟦4|3⟧'], 'sin³x = (1 − cos²x) sin x として t = cos x とおく'], ['∫₀^⟦π|2⟧ sin x cos x dx', '⟦1|2⟧', ['1', '⟦1|4⟧', '0'], '⟦1|2⟧ sin 2x を積分する'], ['∫₀^⟦π|2⟧ sin²x cos x dx', '⟦1|3⟧', ['⟦1|2⟧', '⟦2|3⟧', '1'], 't = sin x とおくと ∫₀¹ t² dt'], ['∫₀^⟦π|4⟧ tan²x dx', '1 − ⟦π|4⟧', ['⟦π|4⟧', '1 + ⟦π|4⟧', '⟦1|3⟧'], 'tan²x = ⟦1|cos²x⟧ − 1 より [tan x − x]']], [q, a, w, e] = R.pick(L); return c('三角関数の定積分', `定積分 ${q.replace(/\^⟦π\|(\d)⟧/, '^(π/$1)')} を求めなさい。`, a, w, '半角の公式や置換積分を使おう…', `${e.replace(/\^⟦π\|(\d)⟧/, '^(π/$1)')}。値は ${a}`); }, 4],
    [R => { const a = R.int(1, 6), t = R.int(0, 2); return t === 0 ? m('円の面積と定積分', `定積分 ∫₀${sp(a)} √(${a * a} − x²) dx を求めなさい。`, pf(a * a, 4), [pf(a * a, 2), pf(a * a, 1), pf(a, 4)], 'グラフは円の一部。面積で考えよう…', `半径 ${a} の円の ⟦1|4⟧ の面積。⟦1|4⟧ × π × ${a}² = ${pf(a * a, 4)}`, { acc: pacc(a * a, 4) }) : t === 1 ? m('分母が2次式の定積分', `定積分 ∫₀${sp(a)} ⟦1|x² + ${a * a}⟧ dx を求めなさい。`, pf(1, 4 * a), [pf(1, 4), pf(1, 2 * a), pf(a, 4)], `x = ${co(a)}tan θ とおこう…`, `x = ${co(a)}tan θ とおくと ⟦1|${a}⟧ ∫ dθ（θ は 0 から ⟦π|4⟧）= ${pf(1, 4 * a)}`.replace('⟦1|1⟧ ', ''), { acc: pacc(1, 4 * a) }) : m('分母が2次式の定積分', `定積分 ∫₀^(√3) ⟦1|x² + 1⟧ dx を求めなさい。`, pf(1, 3), [pf(1, 4), pf(1, 6), pf(1, 2)], 'x = tan θ とおこう…', 'x = tan θ とおくと、θ は 0 から ⟦π|3⟧。値は ⟦π|3⟧', { acc: pacc(1, 3) }); }, 4],
    [R => { const h = R.int(2, 9), k = R.int(1, 4), t = R.int(0, 1); return t ? m('y 軸のまわりの回転体', `曲線 y = x² と y 軸、直線 y = ${h} で囲まれた部分を、y 軸のまわりに1回転してできる立体の体積を求めなさい。`, pf(h * h, 2), [pf(h * h, 1), pf(h ** 3, 3), pf(h, 2)], 'V = π∫ x² dy。x² = y …', `V = π∫₀${sp(h)} y dy = ${pf(h * h, 2)}`, { acc: pacc(h * h, 2) }) : m('回転体の体積（球）', `曲線 y = √(${k * k} − x²) と x 軸で囲まれた部分を、x 軸のまわりに1回転してできる立体の体積を求めなさい。`, pf(4 * k ** 3, 3), [pf(2 * k ** 3, 3), pf(4 * k * k, 1), pf(k ** 3, 3)], 'V = π∫ y² dx。できる立体は何かな…', `V = π∫ (${k * k} − x²) dx（−${k} から ${k}）= ${pf(4 * k ** 3, 3)}（半径 ${k} の球）`, { acc: pacc(4 * k ** 3, 3) }); }, 4],
    [R => { const p = R.int(2, 4), t = R.int(0, 1), r = R.int(1, 5); return t ? m('曲線の長さ', `曲線 y = ⟦2|3⟧x√x（0 ≦ x ≦ ${p * p - 1}）の長さを求めなさい。`, fd(2 * (p ** 3 - 1), 3), [fd(p ** 3 - 1, 3), fd(2 * p ** 3, 3), p ** 3 - 1], 'L = ∫ √(1 + (y′)²) dx。y′ = √x …', `L = ∫₀${sp(p * p - 1)} √(1 + x) dx = ⟦2|3⟧(${p}³ − 1) = ${fd(2 * (p ** 3 - 1), 3)}`) : m('曲線の長さ', `x = ${co(r)}${r === 1 ? '' : ' '}cos t、y = ${co(r)}${r === 1 ? '' : ' '}sin t（0 ≦ t ≦ π）で表される曲線の長さを求めなさい。`, pf(r, 1), [pf(2 * r, 1), String(2 * r), r === 1 ? pf(1, 2) : pf(r * r, 1)], 'L = ∫ √((dx/dt)² + (dy/dt)²) dt …', `√(${r === 1 ? '' : r * r + ' '}sin²t + ${r === 1 ? '' : r * r + ' '}cos²t) = ${r}。L = ${r} × π = ${pf(r, 1)}（半径 ${r} の半円）`, { acc: pacc(r, 1) }); }, 3],
    [R => { const n = R.int(2, 9), t = R.int(0, 1); return t ? c('対数になる定積分', `定積分 ∫₁${sp(n)} ⟦1|x(x + 1)⟧ dx を求めなさい。`, `log ${fd(2 * n, n + 1)}`, [`log ${fd(n, n + 1)}`, `log ${fd(n + 1, 2 * n)}`, `log ${2 * n}`], '⟦1|x(x + 1)⟧ = ⟦1|x⟧ − ⟦1|x + 1⟧ と分けよう…', `[log ⟦x|x + 1⟧]₁${sp(n)} = log ⟦${n}|${n + 1}⟧ − log ⟦1|2⟧ = log ${fd(2 * n, n + 1)}`) : c('対数になる定積分', `定積分 ∫₀${sp(n)} ⟦2x|x² + 1⟧ dx を求めなさい。`, `log ${n * n + 1}`, [`2 log ${n * n + 1}`, `log ${n * n}`, `⟦1|2⟧ log ${n * n + 1}`], '分子が分母の微分になっているよ…', `[log(x² + 1)]₀${sp(n)} = log ${n * n + 1} − log 1 = log ${n * n + 1}`); }, 3],
    [R => { const k = R.int(2, 9), t = R.int(0, 1); return t ? m('曲線と面積', `曲線 y = eˣ と x 軸、y 軸、直線 x = log ${k} で囲まれた部分の面積を求めなさい。`, k - 1, [k, k + 1, `log ${k}`], 'e の log k 乗は k …', `[eˣ] = ${k} − 1 = ${k - 1}`) : c('曲線と面積', `曲線 y = ⟦${k}|x⟧ と x 軸、直線 x = 1、x = e で囲まれた部分の面積を求めなさい。`, String(k), [`${k}e`, `${k}(e − 1)`, `⟦${k}|e⟧`], '∫ ⟦1|x⟧ dx = log|x| …', `[${k} log x] = ${k} log e − ${k} log 1 = ${k}`); }, 3],
    [R => { const h = R.pick([3, 6, 9]), a = R.int(1, 3), n = R.int(1, 6), t = R.int(0, 1); return t ? m('断面積と体積', `底面から高さ x（0 ≦ x ≦ ${h}）の平面で切ったときの断面積が ${a === 1 ? '' : a}x² である立体の体積を求めなさい。`, a * h ** 3 / 3, [a * h * h, a * h ** 3, a * h ** 3 / 3 + h], '体積は、断面積の積分…', `∫₀${sp(h)} ${a === 1 ? '' : a}x² dx = ${a * h ** 3 / 3}`) : m('絶対値と三角関数の定積分', `定積分 ∫ |sin x| dx（0 から ${pf(n, 1)} まで）を求めなさい。`, 2 * n, [n, '0', 4 * n].filter(v => String(v) !== String(2 * n)), '|sin x| は、周期 π で同じ形がくり返すよ…', `∫₀^π sin x dx = 2 が ${n} 回分。2 × ${n} = ${2 * n}`); }, 3]
  ], facts: [
    ['連続な関数 f(x) について、∫ₐᵃ f(x) dx の値はどれか。', '0', ['f(a)', '2f(a)', 'a'], '上端と下端が等しいので、面積は 0。'],
    ['0 ≦ x ≦ 1 で x² ≦ x が成り立つことから、正しいといえるものはどれか。', '∫₀¹ x² dx < ∫₀¹ x dx', ['∫₀¹ x² dx > ∫₀¹ x dx', '∫₀¹ x² dx = ∫₀¹ x dx', '∫₀¹ x² dx = 0'], '等号が常に成り立つわけではないので、「<」になる。実際に ⟦1|3⟧ < ⟦1|2⟧。']
  ] });

  // ================= 数学C =================
  A('h-mc-vec', { calc: [
    [R => { const a = [R.nz(-5, 5), R.nz(-5, 5)], d = [R.nz(-4, 4), R.nz(-4, 4)]; return c('直線の媒介変数表示', `点 A${pt(...a)} を通り、d⃗ = ${pt(...d)} に平行な直線を、媒介変数 t を使って表しなさい。`, `x = ${N(a[0])} ${d[0] < 0 ? '−' : '+'} ${co(ab(d[0]))}t、y = ${N(a[1])} ${d[1] < 0 ? '−' : '+'} ${co(ab(d[1]))}t`, [`x = ${N(d[0])} ${a[0] < 0 ? '−' : '+'} ${co(ab(a[0]))}t、y = ${N(d[1])} ${a[1] < 0 ? '−' : '+'} ${co(ab(a[1]))}t`, `x = ${N(a[0])} ${d[0] < 0 ? '+' : '−'} ${co(ab(d[0]))}t、y = ${N(a[1])} ${d[1] < 0 ? '−' : '+'} ${co(ab(d[1]))}t`, `x = ${N(-a[0])} ${d[0] < 0 ? '−' : '+'} ${co(ab(d[0]))}t、y = ${N(-a[1])} ${d[1] < 0 ? '−' : '+'} ${co(ab(d[1]))}t`], 'p⃗ = a⃗ + td⃗ …', `(x, y) = ${pt(...a)} + t${pt(...d)}`); }, 3],
    [R => { const a = R.int(2, 6), b = R.int(2, 6), k = R.nz(-5, 8), D = a * a * b * b - k * k; return D <= 0 ? null : m('三角形の面積（ベクトル）', `△OAB で |OA⃗| = ${a}、|OB⃗| = ${b}、OA⃗・OB⃗ = ${N(k)} のとき、面積を求めなさい。`, rad(1, 2, D), [rad(1, 1, D), fd(a * b, 2), rad(1, 2, a * a * b * b + k * k)], 'S = ⟦1|2⟧√(|a⃗|²|b⃗|² − (a⃗・b⃗)²) …', `⟦1|2⟧√(${a * a} × ${b * b} − ${k * k}) = ⟦1|2⟧√${D}${rad(1, 2, D) === `⟦√${D}|2⟧` ? '' : ` = ${rad(1, 2, D)}`}`); }, 3],
    [R => { const [p, q] = R.pick([[1, 1], [2, 1], [1, 2], [3, 1], [3, 2]]), [u, v] = R.pick([[1, 1], [2, 1], [1, 2], [1, 3], [2, 3]]), sn = p, sd = p + q, tn = u, td = u + v; const D = sd * td - sn * tn, xn = sn * (td - tn), yn = tn * (sd - sn), f = (a, b) => `${co1(a, D)}OA⃗ + ${co1(b, D)}OB⃗`; function co1(n, d) { const s = fd(n, d); return s === '1' ? '' : s; } return c('交点の位置ベクトル', `△OAB で、辺 OA を ${p} : ${q} に内分する点を C、辺 OB を ${u} : ${v} に内分する点を D とし、線分 AD と BC の交点を P とする。OP⃗ を OA⃗、OB⃗ で表しなさい。`, f(xn, yn), [f(yn, xn), `${fd(sn, sd)}OA⃗ + ${fd(tn, td)}OB⃗`, `${fd(sn, sd * 2)}OA⃗ + ${fd(tn, td * 2)}OB⃗`, `⟦1|3⟧OA⃗ + ⟦2|3⟧OB⃗`].filter(s => s !== f(xn, yn)), 'P が AD 上にあること、BC 上にあることを、それぞれ式にしよう…', `OP⃗ = xOA⃗ + yOB⃗ とおくと、AD 上より x + ${dn(fd(td, tn))}y = 1、BC 上より ${dn(fd(sd, sn))}x + y = 1。解いて x = ${fd(xn, D)}、y = ${fd(yn, D)}`); }, 3],
    [R => { const a = [R.int(-4, 4), R.int(-4, 4)], d = [R.nz(-3, 3), R.nz(-3, 3)], k = R.pick([2, 3, -1, -2]); const b = [a[0] + d[0], a[1] + d[1]], x = a[0] + k * d[0], y = a[1] + k * d[1]; return m('3点が一直線上にある条件', `3点 A${pt(...a)}、B${pt(...b)}、C(${N(x)}, y) が一直線上にあるとき、y の値を求めなさい。`, y, [N(a[1] - k * d[1]), N(b[1] + k * d[1]), N(y + 1)].filter(v => v !== N(y)), 'AC⃗ = kAB⃗ となる実数 k を求めよう…', `AB⃗ = ${pt(...d)}、AC⃗ = (${N(x - a[0])}, y − ${P(a[1])})。k = ${N(k)} より y = ${N(a[1])} + ${P(k)} × ${P(d[1])} = ${N(y)}`); }, 3],
    [R => { const [a, b, r] = R.pick([[3, 4, 5], [4, 3, 5], [-3, 4, 5], [5, 12, 13], [8, -6, 10], [-6, -8, 10], [1, 2, 0], [1, -1, 0], [2, 1, 0]]), f = (x, y) => `(${x}, ${y})`; if (!r) { const s = a * a + b * b; return c('単位ベクトル', `a⃗ = ${pt(a, b)} と同じ向きの単位ベクトルを成分で表しなさい。`, f(`${a < 0 ? '−' : ''}⟦${ab(a)}|√${s}⟧`, `${b < 0 ? '−' : ''}⟦${ab(b)}|√${s}⟧`), [f(fd(a, s), fd(b, s)), f(`${a < 0 ? '−' : ''}⟦${ab(b)}|√${s}⟧`, `${b < 0 ? '−' : ''}⟦${ab(a)}|√${s}⟧`), pt(a, b)], '自分の大きさでわると、大きさが 1 になるよ…', `|a⃗| = √${s}。a⃗ を √${s} でわる`); } return c('単位ベクトル', `a⃗ = ${pt(a, b)} と同じ向きの単位ベクトルを成分で表しなさい。`, f(fd(a, r), fd(b, r)), [f(fd(b, r), fd(a, r)), f(fd(-a, r), fd(-b, r)), f(fd(a, r * r), fd(b, r * r))], '自分の大きさでわると、大きさが 1 になるよ…', `|a⃗| = ${r}。a⃗ を ${r} でわって ${f(fd(a, r), fd(b, r))}`); }, 3],
    [R => { const p = [R.nz(-4, 4), R.nz(-4, 4), R.nz(-4, 4)], r = R.int(2, 6), f = (s, q) => ['x', 'y', 'z'].map((v, i) => `(${v} ${s * p[i] < 0 ? '+' : '−'} ${ab(p[i])})²`).join(' + ') + ` = ${q}`; return c('球面の方程式', `中心が点 (${p.map(N).join(', ')})、半径が ${r} の球面の方程式を求めなさい。`, f(1, r * r), [f(-1, r * r), f(1, r), f(-1, r)], '中心からの距離が一定、という条件を式にしよう…', `中心との距離の2乗が ${r}² = ${r * r}`); }, 3],
    [R => { const b = R.pick([[1, 1], [1, 2], [2, 1], [1, -1], [-1, 2], [1, 3]]), s = b[0] ** 2 + b[1] ** 2, k = R.nz(-3, 3), w = R.nz(-3, 3), a = [k * b[0] - w * b[1], k * b[1] + w * b[0]], t = R.int(0, 1); return m('ベクトルの大きさの最小値', `a⃗ = ${pt(...a)}、b⃗ = ${pt(...b)} とする。t が実数全体を動くとき、|a⃗ + tb⃗| ${t ? 'の最小値を求めなさい。' : 'を最小にする t の値を求めなさい。'}`, t ? rn(ab(w), s) : -k, t ? [String(ab(w)), ab(w * w * s), rn(ab(w) + 1, s)] : [k, k + 1, -k * s].filter(v => v !== -k), '|a⃗ + tb⃗|² を t の2次式にしよう…', `|a⃗ + tb⃗|² = ${s}t² ${sq(2 * k * s)}t + ${(k * k + w * w) * s} = ${s}(t ${sq(k)})² + ${w * w * s}。t = ${N(-k)} のとき最小値 √${w * w * s}${sqrtStr(w * w * s) === `√${w * w * s}` ? '' : ` = ${sqrtStr(w * w * s)}`}`); }, 3],
    [R => { const [a, b, e] = R.pick([[2, 3, 6], [3, 4, 12], [2, 4, 4], [2, 6, 6], [4, 6, 12], [3, 6, 6], [2, 5, 10], [3, 3, 3]]), n = e - e / a - e / b; return m('同じ平面上にある条件', `点 P が平面 ABC 上にあり、OP⃗ = ⟦1|${a}⟧OA⃗ + ⟦1|${b}⟧OB⃗ + kOC⃗ と表されるとき、定数 k の値を求めなさい（O は平面 ABC 上にない）。`, fd(n, e), [fd(e / a + e / b, e), fd(-n, e), fd(1, a * b)].filter(s => s !== fd(n, e)), '平面 ABC 上にある条件は、係数の和が 1 …', `⟦1|${a}⟧ + ⟦1|${b}⟧ + k = 1 より k = ${fd(n, e)}`); }, 3]
  ] });

  A('h-mc-curve', { calc: [
    [R => { const a = R.int(1, 5), b = R.pick([1, 2, 3, 4, 5].filter(v => v !== a)), g = (x, y) => { const t = SG.gcd(x, y), l = x * y / t; return [l / x, l / y, 2 * l]; }, [p, q, r] = g(a, b), f = (x, y, z) => `${co(x)}x ${y < 0 ? '−' : '+'} ${co(ab(y))}y = ${z}`; return c('楕円の接線', `楕円 ⟦x²|${2 * a * a}⟧ + ⟦y²|${2 * b * b}⟧ = 1 上の点 (${a}, ${b}) における接線の方程式を求めなさい。`, f(p, q, r), [f(q, p, r), f(p, -q, r), f(p, q, r / 2)], '楕円 ⟦x²|a²⟧ + ⟦y²|b²⟧ = 1 上の点 (x₁, y₁) での接線は ⟦x₁x|a²⟧ + ⟦y₁y|b²⟧ = 1 …', `⟦${co(a)}x|${2 * a * a}⟧ + ⟦${co(b)}y|${2 * b * b}⟧ = 1、つまり ⟦x|${2 * a}⟧ + ⟦y|${2 * b}⟧ = 1 より ${f(p, q, r)}`); }, 3],
    [R => { const p = R.nz(-5, 5), t = R.int(0, 1), v = t ? 'x' : 'y'; return c('放物線の準線', `放物線 ${t ? 'y²' : 'x²'} = ${N(4 * p)}${t ? 'x' : 'y'} の準線の方程式を求めなさい。`, `${v} = ${N(-p)}`, [`${v} = ${N(p)}`, `${v} = ${N(-4 * p)}`, `${t ? 'y' : 'x'} = ${N(-p)}`], '放物線は、焦点と準線から等しい距離にある点の集まり…', `4p = ${N(4 * p)} より p = ${N(p)}。焦点は ${t ? pt(p, 0) : pt(0, p)}、準線は ${v} = ${N(-p)}`); }, 3],
    [R => { const [c0, b, a] = R.pick([[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [6, 8, 10], [8, 6, 10]]), t = R.int(0, 2); if (t === 0) return m('楕円の性質', `楕円 ⟦x²|${a * a}⟧ + ⟦y²|${b * b}⟧ = 1 の長軸の長さを求めなさい。`, 2 * a, [2 * b, a, 2 * c0], '長いほうの軸だよ。a と b の大きいほうの2倍…', `2 × ${a} = ${2 * a}`); if (t === 1) return m('楕円の性質', `楕円 ⟦x²|${a * a}⟧ + ⟦y²|${b * b}⟧ = 1 上の点から、2つの焦点までの距離の和を求めなさい。`, 2 * a, [a, 2 * b, a + b], '和は、長軸の長さと等しいよ…', `2 × ${a} = ${2 * a}`); const f = (x, y) => `⟦x²|${x}⟧ + ⟦y²|${y}⟧ = 1`; return c('楕円の方程式', `2点 (${c0}, 0)、(−${c0}, 0) からの距離の和が ${2 * a} である点の軌跡の方程式を求めなさい。`, f(a * a, b * b), [f(b * b, a * a), f(a * a, c0 * c0 === b * b ? a : c0 * c0), `⟦x²|${a * a}⟧ − ⟦y²|${b * b}⟧ = 1`], '2a = 距離の和、b² = a² − c² …', `a = ${a}、c = ${c0} より b² = ${a * a} − ${c0 * c0} = ${b * b}`); }, 3],
    [R => { const a = R.int(1, 5), t = R.int(0, 1), f = (x, y, r) => (x ? `(x − ${a})² + y² = ${r}` : `x² + (y − ${a})² = ${r}`); return c('極方程式', `極方程式 r = ${2 * a}${t ? ' cos' : ' sin'} θ で表される曲線を、直交座標の方程式で表しなさい。`, f(t, 0, a * a), [f(1 - t, 0, a * a), f(t, 0, 4 * a * a), `x² + y² = ${4 * a * a}`], `両辺に r をかけて、r² = x² + y²、${t ? 'r cos θ = x' : 'r sin θ = y'} を使おう…`, `r² = ${2 * a}r ${t ? 'cos' : 'sin'} θ より x² + y² = ${2 * a}${t ? 'x' : 'y'}。整理して ${f(t, 0, a * a)}`); }, 3],
    [R => { const n = R.int(3, 12), k = R.int(1, 3), t = R.int(0, 1); return t ? m('1 の n 乗根', `方程式 z${sp(n)} = 1 の解は、複素数平面上で正何角形の頂点になるか。数字で答えなさい。`, n, [n - 1, n + 1, 2 * n], '解は、単位円の周を等分するよ…', `解は ${n} 個あり、単位円に内接する正 ${n} 角形の頂点になる`) : c('n 乗根', `方程式 z³ = ${k ** 3} の解をすべて求めなさい。`, k === 1 ? 'z = 1, ⟦−1 ± √3 i|2⟧' : k === 2 ? 'z = 2, −1 ± √3 i' : 'z = 3, ⟦−3 ± 3√3 i|2⟧', [`z = ${k}`, `z = ±${k}`, k === 1 ? 'z = 1, ⟦1 ± √3 i|2⟧' : k === 2 ? 'z = 2, 1 ± √3 i' : 'z = 3, ⟦3 ± 3√3 i|2⟧'], `z³ − ${k ** 3} を因数分解しよう…`, `(z − ${k})(z² + ${co(k)}z + ${k * k}) = 0 を解く`); }, 3],
    [R => { const a = R.nz(-4, 4), b = R.nz(-4, 4), r = R.int(1, 6), t = R.int(0, 1), z = `${N(a)} ${b < 0 ? '−' : '+'} ${co(ab(b))}i`, w = `${N(a)} ${b < 0 ? '+' : '−'} ${co(ab(b))}i`; return t ? c('複素数平面上の図形', `方程式 |z − (${z})| = ${r} を満たす点 z の全体は、どのような図形か。`, `点 ${z} を中心とする半径 ${r} の円`, [`点 ${w} を中心とする半径 ${r} の円`, `点 ${z} を中心とする半径 ${r * r} の円`.replace(r === 1 ? '半径 1 の円' : '!', '半径 2 の円'), `点 ${z} を通る直線`], '|z − α| は、点 z と点 α の距離…', `点 z と点 ${z} の距離がいつも ${r} なので、円になる`) : c('複素数平面上の図形', `方程式 |z − ${ab(a) + 1}| = |z ${b < 0 ? '−' : '+'} ${co(ab(b))}i| を満たす点 z の全体は、どのような図形か。`, `点 ${ab(a) + 1} と点 ${b < 0 ? '' : '−'}${co(ab(b))}i を結ぶ線分の垂直二等分線`, [`点 ${ab(a) + 1} と点 ${b < 0 ? '−' : ''}${co(ab(b))}i を結ぶ線分の垂直二等分線`, `点 ${ab(a) + 1} を中心とする円`, `2点を通る直線`], '2点から等しい距離にある点の集まりだよ…', `点 ${ab(a) + 1} と点 ${b < 0 ? '' : '−'}${co(ab(b))}i から等しい距離にある点の集まり`); }, 4],
    [R => { const L = [[1, 6, 30], [1, 4, 45], [1, 3, 60], [1, 2, 90], [2, 3, 120], [3, 4, 135], [5, 6, 150]], x = R.pick(L), y = R.pick(L.filter(v => v !== x)), r = R.int(2, 5), s = R.int(2, 5), t = R.int(0, 1), dg = t ? x[2] + y[2] : x[2] - y[2]; if (dg <= 0) return null; const p = d => pf(d, 180), z = (k, d) => (String(k) === '1' ? `cos ${p(d)} + i sin ${p(d)}` : `${k}(cos ${p(d)} + i sin ${p(d)})`); return c('極形式の積と商', `z = ${z(r, x[2])}、w = ${z(s, y[2])} のとき、${t ? 'zw' : '⟦z|w⟧'} を極形式で表しなさい（偏角 θ は 0 ≦ θ < 2π）。`, z(t ? r * s : fd(r, s), dg), [z(t ? r + s : ab(r - s) || 2, dg), z(t ? r * s : fd(r, s), t ? ab(x[2] - y[2]) : (x[2] + y[2]) % 360), z(t ? r + s : ab(r - s) || 2, t ? ab(x[2] - y[2]) : x[2] + y[2])], '積は、絶対値をかけて偏角をたす。商は、絶対値をわって偏角をひく…', `絶対値は ${t ? `${r} × ${s} = ${r * s}` : dn(`⟦${r}|${s}⟧`) + (fd(r, s) === `⟦${r}|${s}⟧` ? '' : ' = ' + fd(r, s))}、偏角は ${p(x[2])} ${t ? '+' : '−'} ${p(y[2])} = ${p(dg)}`); }, 3],
    [R => { const a = R.int(2, 6), b = R.int(1, 6), p = R.nz(-5, 5), q = R.nz(-5, 5), t = R.int(0, 1); return a === b ? null : t ? m('双曲線の性質', `双曲線 ⟦x²|${a * a}⟧ − ⟦y²|${b * b}⟧ = 1 上の点から、2つの焦点までの距離の差を求めなさい。`.replace('⟦y²|1⟧', 'y²'), 2 * a, [2 * b, a, a * a], '差は、2つの頂点の間の距離と等しいよ…', `2a = 2 × ${a} = ${2 * a}`) : c('平行移動した楕円', `楕円 ⟦(x ${p < 0 ? '+' : '−'} ${ab(p)})²|${a * a}⟧ + ⟦(y ${q < 0 ? '+' : '−'} ${ab(q)})²|${b * b}⟧ = 1 の中心の座標を求めなさい。`.replace(/⟦(\([^|]*\)²)\|1⟧/, '$1'), pt(p, q), [pt(-p, -q), pt(a, b), pt(q, p)].filter(s => s !== pt(p, q)), '中心が原点の楕円を、どのように平行移動したものかな…', `x 軸方向に ${N(p)}、y 軸方向に ${N(q)} だけ平行移動した楕円なので、中心は ${pt(p, q)}`); }, 3]
  ], facts: [
    ['3点 α、β、γ について ⟦γ − α|β − α⟧ = i が成り立つとき、この3点を頂点とする三角形はどのような三角形か。', '点 α を直角の頂点とする直角二等辺三角形', ['正三角形', '点 β を直角の頂点とする直角二等辺三角形', '1つの角が 60° の直角三角形'], 'i をかけることは、90° の回転を表す。長さの比は |i| = 1。'],
    ['3点 α、β、γ について ⟦γ − α|β − α⟧ = ⟦1 + √3 i|2⟧ が成り立つとき、この3点を頂点とする三角形はどのような三角形か。', '正三角形', ['直角二等辺三角形', '1つの角が 120° の二等辺三角形', '1つの角が 30° の直角三角形'], '絶対値 1、偏角 60° なので、2辺が等しく間の角が 60°。'],
    ['離心率 e が 1 である二次曲線はどれか。', '放物線', ['楕円', '双曲線', '円'], '0 < e < 1 は楕円、e = 1 は放物線、e > 1 は双曲線。'],
    ['双曲線 ⟦x²|a²⟧ − ⟦y²|b²⟧ = 1 について正しいものはどれか。', '2つの焦点からの距離の差が一定である', ['2つの焦点からの距離の和が一定である', '焦点と準線からの距離が等しい', '漸近線をもたない'], '漸近線は y = ±⟦b|a⟧x。']
  ] });
})(SG);

Object.assign(SG.LESSONS = SG.LESSONS || {}, {"h-m1-num":[["展開と因数分解","・(a + b)² ＝ a² ＋ 2ab ＋ b²\n・(a + b)(a − b) ＝ a² − b²\n・(x + a)(x + b) ＝ x² ＋ (a + b)x ＋ ab\n・**たすき掛け**：acx² ＋ (ad + bc)x ＋ bd ＝ (ax + b)(cx + d)","x² ＋ 5x ＋ 6 ＝ (x + 2)(x + 3)","因数分解はまず「共通因数をくくる」から始めよう。"],["根号と有理化","・√a × √b ＝ √(ab)　・√(a²) ＝ |a|\n・**分母の有理化**：分母と分子に同じ数をかけて、分母から√をなくす\n・分母が √a + √b のときは、√a − √b をかける","⟦1|√2⟧ ＝ ⟦√2|2⟧\n⟦1|√3 + 1⟧ ＝ ⟦√3 − 1|2⟧","(√a + √b)(√a − √b) ＝ a − b を使うのがポイントだよ。"],["一次不等式と絶対値","・不等式の両辺に**負の数**をかけたりわったりすると、**不等号の向きが変わる**\n・|x| ＜ a（a ＞ 0）⇔ −a ＜ x ＜ a\n・|x| ＞ a ⇔ x ＜ −a または x ＞ a","−2x ＞ 6 → x ＜ −3","絶対値は「原点からの距離」と考えるとイメージしやすいよ。"]],"h-m1-set":[["集合","・**A ∩ B**：AとBの両方に入っている（共通部分）\n・**A ∪ B**：AかBの少なくとも一方に入っている（和集合）\n・**Ā**：Aに入っていない（補集合）\n・**ド・モルガンの法則**：(A ∪ B)の補集合 ＝ Ā ∩ B̄","A ＝ {1, 2, 3}、B ＝ {2, 3, 4} → A ∩ B ＝ {2, 3}","ベン図をかくと、一気にわかりやすくなるよ。"],["命題と条件","・「p ⇒ q」が真のとき、p は q であるための**十分条件**、q は p であるための**必要条件**\n・p ⇒ q と q ⇒ p がどちらも真なら**必要十分条件**（同値）\n・偽であることを示すには、**反例**を1つあげればよい","x ＝ 1 ⇒ x² ＝ 1 は真。逆は偽（反例 x ＝ −1）","矢印の出発点が「十分」、行き先が「必要」だよ。"],["逆・裏・対偶","・p ⇒ q の　**逆**：q ⇒ p　**裏**：p̄ ⇒ q̄　**対偶**：q̄ ⇒ p̄\n・**もとの命題と対偶の真偽は一致する**\n・**背理法**：結論を否定して矛盾を導く証明法","「√2 は無理数」は背理法で証明する","直接示しにくいときは、対偶を証明するのが便利だよ。"]],"h-m1-quad":[["二次関数のグラフ","・y ＝ a(x − p)² ＋ q の頂点は **(p, q)**、軸は x ＝ p\n・**平方完成**：y ＝ x² − 4x ＋ 1 ＝ (x − 2)² − 3\n・a ＞ 0 なら下に凸、a ＜ 0 なら上に凸","y ＝ 2(x − 1)² ＋ 3 → 頂点 (1, 3)","平方完成ができれば、頂点も最大・最小もすぐわかるよ。"],["二次方程式","・**解の公式**：ax² ＋ bx ＋ c ＝ 0 の解は x ＝ ⟦−b ± √(b² − 4ac)|2a⟧\n・**判別式** D ＝ b² − 4ac\n　D ＞ 0：異なる2つの実数解　D ＝ 0：重解　D ＜ 0：実数解なし","x² − 2x − 3 ＝ 0 → (x − 3)(x + 1) ＝ 0 → x ＝ 3, −1","D はグラフと x 軸の共有点の個数とつながっているよ。"],["二次不等式と最大・最小","・二次不等式はグラフで考える：(x − α)(x − β) ＞ 0（α ＜ β）→ x ＜ α, β ＜ x\n・(x − α)(x − β) ＜ 0 → α ＜ x ＜ β\n・定義域があるときは、**頂点と両はし**の y の値をくらべる","0 ≦ x ≦ 3 で y ＝ (x − 1)² ＋ 2 → 最小 2（x ＝ 1）、最大 6（x ＝ 3）","軸が定義域の中にあるか外にあるかで場合分けしよう。"]],"h-m1-trig":[["三角比","・直角三角形で　sin θ ＝ ⟦対辺|斜辺⟧、cos θ ＝ ⟦底辺|斜辺⟧、tan θ ＝ ⟦対辺|底辺⟧\n・**sin²θ ＋ cos²θ ＝ 1**、tan θ ＝ ⟦sin θ|cos θ⟧\n・sin 30° ＝ ⟦1|2⟧、cos 30° ＝ ⟦√3|2⟧、sin 45° ＝ ⟦√2|2⟧","sin 60° ＝ ⟦√3|2⟧、tan 45° ＝ 1","30°・45°・60° の三角形の辺の比（1 : √3 : 2、1 : 1 : √2）を覚えておこう。"],["正弦定理と余弦定理","・**正弦定理**：⟦a|sin A⟧ ＝ ⟦b|sin B⟧ ＝ ⟦c|sin C⟧ ＝ 2R（R は外接円の半径）\n・**余弦定理**：a² ＝ b² ＋ c² − 2bc cos A\n・2辺とその間の角 → 余弦定理、角と向かいの辺 → 正弦定理","b ＝ 3、c ＝ 5、A ＝ 60° → a² ＝ 9 ＋ 25 − 15 ＝ 19","3辺がわかれば、余弦定理で角も求められるよ。"],["三角形の面積","・**S ＝ ⟦1|2⟧ bc sin A**（2辺とその間の角）\n・内接円の半径 r：S ＝ ⟦1|2⟧ r(a ＋ b ＋ c)\n・鈍角の三角比：sin(180° − θ) ＝ sin θ、cos(180° − θ) ＝ −cos θ","b ＝ 4、c ＝ 6、A ＝ 30° → S ＝ ⟦1|2⟧ × 4 × 6 × ⟦1|2⟧ ＝ 6","sin を使う面積の公式は、底辺×高さ÷2 と同じ意味なんだ。"]],"h-m1-data":[["代表値と四分位数","・**平均値**・**中央値**（真ん中の値）・**最頻値**（いちばん多い値）\n・**四分位数**：データを4等分する値（Q₁・Q₂・Q₃）\n・**四分位範囲** ＝ Q₃ − Q₁、箱ひげ図で表す","1, 3, 4, 6, 8, 9 → 中央値 ⟦4 + 6|2⟧ ＝ 5","データが偶数個のときは、真ん中の2つの平均が中央値だよ。"],["分散と標準偏差","・**分散** s² ＝（偏差の2乗）の平均 ＝（x² の平均）−（x の平均）²\n・**標準偏差** s ＝ √分散\n・データの散らばりが大きいほど、分散・標準偏差は大きい","2, 4, 6 → 平均 4、分散 ⟦4 + 0 + 4|3⟧ ＝ ⟦8|3⟧","偏差は「平均との差」。2乗するのは、プラスとマイナスが打ち消し合わないようにするためだよ。"],["相関と仮説検定","・**相関係数** r：−1 ≦ r ≦ 1。1に近いほど強い正の相関、−1に近いほど強い負の相関\n・r ＝ ⟦共分散|（xの標準偏差）×（yの標準偏差）⟧\n・**仮説検定**：ある仮説のもとで、起こる確率がとても小さい（基準はふつう5%）ことが起きたら、仮説は正しくないと判断する","r ＝ −0.9 → 強い負の相関","相関があっても、因果関係があるとは限らないよ。"]],"h-ma-geo":[["三角形の五心","・**重心**：中線の交点。中線を **2 : 1** に分ける\n・**外心**：辺の垂直二等分線の交点（外接円の中心）\n・**内心**：角の二等分線の交点（内接円の中心）\n・**垂心**：頂点から対辺への垂線の交点","中線の長さが 9 → 頂点から重心まで 6","外心は「3頂点から等距離」、内心は「3辺から等距離」だよ。"],["円の性質","・**円周角の定理**：同じ弧に対する円周角は等しく、中心角の半分\n・**接弦定理**：接線と弦のつくる角は、その内側の弧に対する円周角に等しい\n・**方べきの定理**：PA × PB ＝ PC × PD\n・円に内接する四角形の向かい合う角の和は **180°**","PA ＝ 2、PB ＝ 6、PC ＝ 3 → PD ＝ 4","方べきの定理は、交点 P からの長さをかけ算するよ。"],["チェバ・メネラウスと空間図形","・**チェバの定理**：⟦AR|RB⟧ × ⟦BP|PC⟧ × ⟦CQ|QA⟧ ＝ 1\n・**メネラウスの定理**も、頂点と分点を順にたどって比をかける\n・**オイラーの多面体定理**：v − e ＋ f ＝ 2（頂点 − 辺 ＋ 面）","立方体：8 − 12 ＋ 6 ＝ 2","チェバもメネラウスも「ぐるっと一周たどる」のがコツだよ。"]],"h-ma-prob":[["順列と組合せ","・**順列** ₙPᵣ ＝ n(n − 1)…(n − r ＋ 1)（並べる）\n・**組合せ** ₙCᵣ ＝ ⟦ₙPᵣ|r!⟧（選ぶだけ）\n・**円順列**：(n − 1)!　・**重複順列**：nʳ","₅P₂ ＝ 20、₅C₂ ＝ 10","「順番を区別するか」で P と C を使い分けよう。"],["確率","・P(A) ＝ ⟦A の起こる場合の数|全体の場合の数⟧（どれも同様に確からしいとき）\n・**余事象**：P(Ā) ＝ 1 − P(A)。「少なくとも1つ」は余事象で\n・**独立な試行**：P ＝ P(A) × P(B)\n・**反復試行**：ₙCᵣ pʳ (1 − p)ⁿ⁻ʳ","さいころを3回投げて1の目がちょうど1回 → ₃C₁ × ⟦1|6⟧ × (⟦5|6⟧)²","「少なくとも」が出たら、まず余事象を考えてみよう。"],["条件付き確率と期待値","・**条件付き確率** P_A(B) ＝ ⟦P(A ∩ B)|P(A)⟧\n・**乗法定理**：P(A ∩ B) ＝ P(A) × P_A(B)\n・**期待値** ＝（値 × その確率）の和","さいころの目の期待値 ＝ (1 ＋ 2 ＋ … ＋ 6) × ⟦1|6⟧ ＝ ⟦7|2⟧","期待値は「くり返したときの平均」だよ。"]],"h-ma-int":[["約数と倍数","・**素因数分解**：72 ＝ 2³ × 3²\n・約数の個数：(3 ＋ 1)(2 ＋ 1) ＝ 12 個\n・**最大公約数 G**、**最小公倍数 L** のとき、**ab ＝ GL**","12 と 18 → G ＝ 6、L ＝ 36、12 × 18 ＝ 6 × 36","約数の個数は、指数に1をたしてかけるんだ。"],["ユークリッドの互除法","・a を b でわった余りを r とすると、**gcd(a, b) ＝ gcd(b, r)**\n・余りが 0 になったときのわる数が最大公約数\n・**一次不定方程式** ax ＋ by ＝ c は、互除法をさかのぼって解を見つける","gcd(91, 35)：91 ＝ 35 × 2 ＋ 21 → 35 ＝ 21 × 1 ＋ 14 → 21 ＝ 14 × 1 ＋ 7 → 14 ＝ 7 × 2 → 7","大きい数でも、わり算をくり返すだけで最大公約数がわかるよ。"],["n 進法","・**2進法**：0 と 1 だけで表す。各位は 1, 2, 4, 8, 16, …\n・n 進法 → 10進法：各位の数 × nᵏ の和\n・10進法 → n 進法：n でわり続けて、**余りを下から**並べる","1011₍₂₎ ＝ 8 ＋ 0 ＋ 2 ＋ 1 ＝ 11","コンピュータの中は2進法で動いているよ。"]],"h-m2-poly":[["整式の除法と剰余の定理","・A ＝ BQ ＋ R（R の次数 ＜ B の次数）\n・**剰余の定理**：P(x) を x − a でわった余りは **P(a)**\n・**因数定理**：P(a) ＝ 0 ⇔ P(x) は x − a で割り切れる","P(x) ＝ x³ − 2x ＋ 1 を x − 1 でわった余り → P(1) ＝ 0","わり算をしなくても、代入するだけで余りがわかるよ。"],["二項定理","・(a ＋ b)ⁿ ＝ Σ ₙCₖ aⁿ⁻ᵏ bᵏ\n・係数は**パスカルの三角形**でも求められる\n・特定の項の係数：一般項 ₙCₖ aⁿ⁻ᵏ bᵏ から考える","(x ＋ 2)⁴ の x² の係数 → ₄C₂ × 2² ＝ 24","一般項を書いて、指数を合わせるのがコツだよ。"],["恒等式と不等式の証明","・**恒等式**：どんな x でも成り立つ → 係数を比較するか、数値を代入\n・**相加平均 ≧ 相乗平均**：a ＞ 0、b ＞ 0 のとき ⟦a + b|2⟧ ≧ √(ab)\n・不等式の証明は「**（左辺）−（右辺）≧ 0**」を示す","x ＞ 0 のとき x ＋ ⟦1|x⟧ ≧ 2（等号は x ＝ 1）","相加・相乗平均は、最小値を求める問題でよく使うよ。"]],"h-m2-cplx":[["複素数","・**i² ＝ −1** となる数 i を虚数単位という\n・複素数 a ＋ bi（a, b は実数）\n・**共役複素数**：a ＋ bi に対して a − bi\n・(a ＋ bi)(a − bi) ＝ a² ＋ b²","(2 ＋ i)(3 − i) ＝ 6 − 2i ＋ 3i − i² ＝ 7 ＋ i","i² が出てきたら、すぐ −1 におきかえよう。"],["解と係数の関係","・ax² ＋ bx ＋ c ＝ 0 の2つの解を α, β とすると\n　**α ＋ β ＝ −⟦b|a⟧、αβ ＝ ⟦c|a⟧**\n・α² ＋ β² ＝ (α ＋ β)² − 2αβ","x² − 3x ＋ 5 ＝ 0 → α ＋ β ＝ 3、αβ ＝ 5","解を求めなくても、和と積はすぐわかるんだ。"],["高次方程式","・**因数定理**で1つの解を見つけ、組立除法などで次数を下げる\n・x³ ＝ 1 の虚数解の1つを ω とすると、**ω³ ＝ 1、ω² ＋ ω ＋ 1 ＝ 0**\n・判別式 D ＜ 0 のとき、2つの虚数解（共役）","x³ − 1 ＝ (x − 1)(x² ＋ x ＋ 1)","定数項の約数を代入して、0 になるものをさがそう。"]],"h-m2-coord":[["点と直線","・2点間の距離：√((x₂ − x₁)² ＋ (y₂ − y₁)²)\n・**m : n に内分する点**：(⟦nx₁ + mx₂|m + n⟧, ⟦ny₁ + my₂|m + n⟧)\n・2直線が**平行** ⇔ 傾きが等しい、**垂直** ⇔ 傾きの積が −1\n・点と直線の距離：⟦｜ax₀ + by₀ + c｜|√(a² + b²)⟧","(1, 2) と (5, 6) の中点 → (3, 4)","垂直の条件「傾きの積が −1」はよく使うよ。"],["円の方程式","・中心 (a, b)、半径 r の円：**(x − a)² ＋ (y − b)² ＝ r²**\n・x² ＋ y² ＋ lx ＋ my ＋ n ＝ 0 は平方完成して中心と半径を出す\n・円と直線の位置関係：中心と直線の距離 d と r をくらべる","x² ＋ y² − 4x ＋ 6y ＝ 0 → (x − 2)² ＋ (y ＋ 3)² ＝ 13","d ＜ r なら2点で交わり、d ＝ r なら接するよ。"],["軌跡と領域","・**軌跡**：条件を満たす点 P(x, y) の関係式を求める\n・y ＞ f(x) はグラフの**上側**、y ＜ f(x) は**下側**\n・(x − a)² ＋ (y − b)² ＜ r² は円の**内部**","2点 A, B から等距離の点の軌跡 → 線分 AB の垂直二等分線","領域は、境界線をかいてから、点を1つ代入して確かめよう。"]],"h-m2-trig":[["弧度法と一般角","・**180° ＝ π ラジアン**\n・扇形の弧の長さ l ＝ rθ、面積 S ＝ ⟦1|2⟧ r²θ\n・単位円上の点 (cos θ, sin θ)\n・周期：sin、cos は 2π、tan は π","60° ＝ ⟦π|3⟧、⟦3π|4⟧ ＝ 135°","単位円をかけば、どんな角の三角関数もわかるよ。"],["加法定理","・sin(α ± β) ＝ sin α cos β ± cos α sin β\n・cos(α ± β) ＝ cos α cos β ∓ sin α sin β\n・**2倍角**：sin 2α ＝ 2 sin α cos α、cos 2α ＝ 1 − 2sin²α\n・**合成**：a sin θ ＋ b cos θ ＝ √(a² ＋ b²) sin(θ ＋ α)","sin 75° ＝ sin(45° ＋ 30°) ＝ ⟦√6 + √2|4⟧","加法定理から2倍角も半角も導けるよ。"],["グラフと方程式","・y ＝ sin θ のグラフ：周期 2π、値の範囲 −1 ≦ y ≦ 1\n・y ＝ a sin kθ：振幅 |a|、周期 ⟦2π|k⟧\n・方程式は**単位円**で、条件を満たす角をさがす","0 ≦ θ ＜ 2π で sin θ ＝ ⟦1|2⟧ → θ ＝ ⟦π|6⟧, ⟦5π|6⟧","単位円で y 座標が ⟦1|2⟧ になる点は2つあるよ。"]],"h-m2-exp":[["指数法則","・aᵐ × aⁿ ＝ aᵐ⁺ⁿ、(aᵐ)ⁿ ＝ aᵐⁿ\n・a⁰ ＝ 1、a⁻ⁿ ＝ ⟦1|aⁿ⟧\n・a の ⟦1|n⟧ 乗 ＝ ⁿ√a（n 乗根）","8 の ⟦2|3⟧ 乗 ＝ (∛8)² ＝ 4","分数の指数は「根号」に直して考えよう。"],["対数","・**aˣ ＝ M ⇔ x ＝ logₐ M**\n・logₐ MN ＝ logₐ M ＋ logₐ N、logₐ ⟦M|N⟧ ＝ logₐ M − logₐ N\n・logₐ Mʳ ＝ r logₐ M\n・**底の変換**：logₐ b ＝ ⟦log₁₀ b|log₁₀ a⟧（どんな底にそろえてもよい）","log₂ 8 ＝ 3、log₁₀ 1000 ＝ 3","対数は「何乗したらその数になるか」を表すんだ。"],["グラフと常用対数","・y ＝ aˣ と y ＝ logₐ x は、**y ＝ x について対称**\n・a ＞ 1 なら増加、0 ＜ a ＜ 1 なら減少（不等式の向きに注意）\n・**常用対数**（底10）で、けた数を求める：log₁₀ N の整数部分 ＋ 1","log₁₀ 2 ＝ 0.3010 → 2³⁰ のけた数：30 × 0.3010 ＝ 9.03 → 10けた","底が1より小さいと、不等号の向きが逆になるよ。"]],"h-m2-calc":[["導関数","・(xⁿ)′ ＝ nxⁿ⁻¹、（定数）′ ＝ 0\n・f′(a) は、x ＝ a での**接線の傾き**\n・接線の方程式：**y − f(a) ＝ f′(a)(x − a)**","f(x) ＝ x³ − 3x → f′(x) ＝ 3x² − 3","微分は「その点での瞬間の変化の割合」だよ。"],["増減と極値","・f′(x) ＞ 0 の区間で**増加**、f′(x) ＜ 0 の区間で**減少**\n・f′(x) の符号が ＋ から − に変わる点で**極大**、− から ＋ で**極小**\n・**増減表**をかいて調べる","f(x) ＝ x³ − 3x：x ＝ −1 で極大 2、x ＝ 1 で極小 −2","f′(x) ＝ 0 になる x を求めてから、増減表をかこう。"],["積分と面積","・∫xⁿ dx ＝ ⟦1|n + 1⟧ xⁿ⁺¹ ＋ C\n・**定積分**：∫ₐᵇ f(x) dx ＝ F(b) − F(a)\n・面積：上のグラフ − 下のグラフ を積分する\n・α から β まで (x − α)(x − β) を積分すると −⟦1|6⟧(β − α)³","∫₀² x² dx ＝ ⟦8|3⟧","面積は「上 − 下」を積分すれば、いつでもプラスになるよ。"]],"h-mb-seq":[["等差数列と等比数列","・**等差数列**：aₙ ＝ a ＋ (n − 1)d、和 Sₙ ＝ ⟦n(a₁ + aₙ)|2⟧\n・**等比数列**：aₙ ＝ arⁿ⁻¹、和 Sₙ ＝ ⟦a(rⁿ − 1)|r − 1⟧（r ≠ 1）","2, 5, 8, … → aₙ ＝ 3n − 1","等差は「たす」、等比は「かける」だよ。"],["Σ（シグマ）","・Σₖ₌₁ⁿ k ＝ ⟦n(n + 1)|2⟧\n・Σₖ₌₁ⁿ k² ＝ ⟦n(n + 1)(2n + 1)|6⟧\n・Σₖ₌₁ⁿ k³ ＝ {⟦n(n + 1)|2⟧}²\n・**階差数列**：bₙ ＝ aₙ₊₁ − aₙ のとき aₙ ＝ a₁ ＋ Σₖ₌₁ⁿ⁻¹ bₖ（n ≧ 2）","Σₖ₌₁¹⁰ k ＝ 55","階差数列の公式は、n ≧ 2 の条件をわすれずに。"],["漸化式と数学的帰納法","・aₙ₊₁ ＝ paₙ ＋ q は、**α ＝ pα ＋ q** となる α を使って aₙ₊₁ − α ＝ p(aₙ − α) に変形\n・**数学的帰納法**：① n ＝ 1 で成り立つ ② n ＝ k で成り立つなら n ＝ k ＋ 1 でも成り立つ","aₙ₊₁ ＝ 2aₙ ＋ 1、a₁ ＝ 1 → aₙ ＋ 1 ＝ 2ⁿ → aₙ ＝ 2ⁿ − 1","帰納法はドミノたおしのイメージだよ。"]],"h-mb-stat":[["確率分布","・**期待値** E(X) ＝ Σ xₖpₖ\n・**分散** V(X) ＝ E(X²) − {E(X)}²、標準偏差 σ(X) ＝ √V(X)\n・E(aX ＋ b) ＝ aE(X) ＋ b、V(aX ＋ b) ＝ a²V(X)","E(X) ＝ 3 → E(2X ＋ 1) ＝ 7","分散には定数 b が関係しないのがポイントだよ。"],["二項分布と正規分布","・**二項分布** B(n, p)：E(X) ＝ np、V(X) ＝ np(1 − p)\n・**正規分布** N(m, σ²)：平均 m を中心とした左右対称の山形\n・**標準化**：Z ＝ ⟦X − m|σ⟧ で N(0, 1) にする","B(100, ⟦1|2⟧) → 平均 50、標準偏差 5","n が大きいとき、二項分布は正規分布で近似できるよ。"],["推定と検定","・標本平均 X̄ の平均は m、標準偏差は ⟦σ|√n⟧\n・母平均の**95%信頼区間**：X̄ ± 1.96 × ⟦σ|√n⟧\n・**検定**：帰無仮説を立て、有意水準（5%など）で棄却できるか調べる","標本の大きさを4倍にすると、信頼区間の幅は半分","「1.96」は 95% のときの大事な数字だよ。"]],"h-m3-lim":[["数列の極限","・n → ∞ のとき、**収束**（一定の値に近づく）か**発散**\n・⟦∞|∞⟧ の形は、**最高次の項**で分母と分子をわる\n・rⁿ：|r| ＜ 1 なら 0 に収束、r ＝ 1 なら 1","lim ⟦2n + 1|n + 3⟧ ＝ 2","分母のいちばん大きい項でわるのが基本だよ。"],["無限級数","・**無限等比級数** a ＋ ar ＋ ar² ＋ … は、**|r| ＜ 1** のとき収束して **⟦a|1 − r⟧**\n・部分和 Sₙ の極限が無限級数の和","1 ＋ ⟦1|2⟧ ＋ ⟦1|4⟧ ＋ … ＝ ⟦1|1 − 1/2⟧ ＝ 2","0.999、 ＝ 1 も無限等比級数で説明できるよ。"],["関数の極限","・**lim(x→0) ⟦sin x|x⟧ ＝ 1**\n・lim(h→0) (1 ＋ h) の ⟦1|h⟧ 乗 ＝ **e**（2.718…）\n・⟦0|0⟧ の形は、因数分解や有理化で約分する","lim(x→0) ⟦sin 3x|x⟧ ＝ 3","sin の極限は、角度の部分と分母をそろえよう。"]],"h-m3-diff":[["いろいろな関数の微分","・(sin x)′ ＝ cos x、(cos x)′ ＝ −sin x、(tan x)′ ＝ ⟦1|cos²x⟧\n・(eˣ)′ ＝ eˣ、(log x)′ ＝ ⟦1|x⟧\n・**積の微分**：(fg)′ ＝ f′g ＋ fg′\n・**合成関数**：{f(g(x))}′ ＝ f′(g(x)) g′(x)","(sin 2x)′ ＝ 2 cos 2x","合成関数は「外側を微分 × 内側を微分」だよ。"],["商の微分","・**(⟦f|g⟧)′ ＝ ⟦f′g − fg′|g²⟧**\n・逆関数の微分：⟦dy|dx⟧ ＝ ⟦1|dx/dy⟧\n・媒介変数：⟦dy|dx⟧ ＝ ⟦dy/dt|dx/dt⟧","(⟦1|x⟧)′ ＝ −⟦1|x²⟧","商の微分は、分子の引き算の順番に気をつけてね。"],["微分の応用","・**第2次導関数** f″(x) ＞ 0 → 下に凸、f″(x) ＜ 0 → 上に凸\n・**変曲点**：凹凸が変わる点\n・速度 v ＝ ⟦dx|dt⟧、加速度 a ＝ ⟦dv|dt⟧","f(x) ＝ x³ → f″(x) ＝ 6x → 変曲点 (0, 0)","グラフの形は、増減と凹凸をあわせて調べるよ。"]],"h-m3-int":[["いろいろな関数の積分","・∫⟦1|x⟧ dx ＝ log|x| ＋ C\n・∫eˣ dx ＝ eˣ ＋ C\n・∫sin x dx ＝ −cos x ＋ C、∫cos x dx ＝ sin x ＋ C","0 から π まで sin x を積分 → [−cos x] ＝ 1 − (−1) ＝ 2","微分の公式を逆にたどれば、積分の公式になるよ。"],["置換積分と部分積分","・**置換積分**：t ＝ g(x) とおき、dx を dt に直す（積分区間も変える）\n・**部分積分**：∫f g′ dx ＝ fg − ∫f′g dx\n・x eˣ、x sin x などは部分積分","∫x eˣ dx ＝ x eˣ − eˣ ＋ C","部分積分は、微分すると簡単になるほうを f にしよう。"],["面積と体積","・面積：∫ₐᵇ {f(x) − g(x)} dx\n・**回転体の体積**（x 軸のまわり）：V ＝ π∫ₐᵇ y² dx\n・区分求積法：lim ⟦1|n⟧ Σ f(⟦k|n⟧) ＝ ∫₀¹ f(x) dx","y ＝ x（0 ≦ x ≦ 1）を回転 → π∫₀¹ x² dx ＝ ⟦π|3⟧","回転体は、断面の円の面積 πy² を足し合わせるイメージだよ。"]],"h-mc-vec":[["ベクトルの基本","・ベクトルは**向きと大きさ**をもつ量\n・a⃗ ＝ (a₁, a₂) の大きさ |a⃗| ＝ √(a₁² ＋ a₂²)\n・**内積** a⃗・b⃗ ＝ |a⃗||b⃗| cos θ ＝ a₁b₁ ＋ a₂b₂","a⃗ ＝ (1, 2)、b⃗ ＝ (3, −1) → a⃗・b⃗ ＝ 3 − 2 ＝ 1","内積が 0 なら、2つのベクトルは垂直だよ。"],["位置ベクトル","・AB を m : n に内分する点：⟦na⃗ + mb⃗|m + n⟧\n・三角形の**重心**：⟦a⃗ + b⃗ + c⃗|3⟧\n・3点が一直線上 ⇔ AC⃗ ＝ k AB⃗","中点 ＝ ⟦a⃗ + b⃗|2⟧","図形の問題も、ベクトルにすると計算で解けるんだ。"],["空間ベクトル","・a⃗ ＝ (a₁, a₂, a₃)、|a⃗| ＝ √(a₁² ＋ a₂² ＋ a₃²)\n・内積：a₁b₁ ＋ a₂b₂ ＋ a₃b₃\n・点 P が平面 ABC 上 ⇔ AP⃗ ＝ s AB⃗ ＋ t AC⃗","(1, 2, 2) の大きさ → √9 ＝ 3","平面のときの公式に、z 成分を足すだけだよ。"]],"h-mc-curve":[["二次曲線","・**放物線** y² ＝ 4px：焦点 (p, 0)、準線 x ＝ −p\n・**楕円** ⟦x²|a²⟧ ＋ ⟦y²|b²⟧ ＝ 1：2つの焦点からの距離の和が一定（2a）\n・**双曲線** ⟦x²|a²⟧ − ⟦y²|b²⟧ ＝ 1：距離の差が一定。漸近線 y ＝ ±⟦b|a⟧x","⟦x²|25⟧ ＋ ⟦y²|9⟧ ＝ 1 → 焦点 (±4, 0)","楕円は c² ＝ a² − b²、双曲線は c² ＝ a² ＋ b² だよ。"],["媒介変数と極座標","・円 x² ＋ y² ＝ r² → x ＝ r cos θ、y ＝ r sin θ\n・**極座標** (r, θ)：x ＝ r cos θ、y ＝ r sin θ、r² ＝ x² ＋ y²\n・極方程式 r ＝ 2 は、原点中心・半径2の円","直交座標 (1, 1) → 極座標 (√2, ⟦π|4⟧)","極座標は「距離と角度」で点を表すんだ。"],["複素数平面","・z ＝ a ＋ bi を点 (a, b) で表す。|z| ＝ √(a² ＋ b²)\n・**極形式**：z ＝ r(cos θ ＋ i sin θ)\n・かけ算：絶対値はかけ算、偏角はたし算\n・**ド・モアブルの定理**：(cos θ ＋ i sin θ)ⁿ ＝ cos nθ ＋ i sin nθ","i をかける → 原点のまわりに ⟦π|2⟧ 回転","複素数のかけ算は「回転と拡大」なんだ。"]]});
