/* Study Go — 数学 question generators. Each unit: gen(i, R) -> question. Deterministic per index. */
(function (SG) {
  'use strict';
  const { N, P, fd, fa, ex, F, gcd, SQ, sqrtSimp, sqrtStr, MINUS } = SG;
  const U = {};

  // distractors for a number
  function nd(ans, R, extra) {
    const c = new Set((extra || []).filter(v => v !== ans && Number.isFinite(v)));
    const cand = [ans + 1, ans - 1, -ans, ans + 2, ans - 2, ans * 2, ans + 10, ans - 10];
    R.shuffle(cand).forEach(v => { if (c.size < 3 && v !== ans) c.add(v); });
    return [...c].slice(0, 5);
  }
  const ndN = (ans, R, extra) => nd(ans, R, extra).map(N);
  const uniq = arr => [...new Set(arr)];
  // build a question object quickly
  function Q(o) { o.inp = o.inp || 'math'; return o; }
  // signed constant term for equations like x + 3 / x − 3
  const sc = n => (n < 0 ? ' ' + MINUS + ' ' + (-n) : ' + ' + n);
  const lin = (a, b, v) => ex([[a, v || 'x'], [b, '']]);

  // ================= 1年 数と式 =================
  U['m1-num'] = function (i, R) {
    const k = i % 8;
    if (k === 0) {
      const a = R.nz(-9, 9), b = R.nz(-9, 9), c = R.nz(-9, 9);
      const s1 = R.sign(), s2 = R.sign();
      const v = a + s1 * b + s2 * c;
      const q = `${N(a)} ${s1 > 0 ? '+' : MINUS} ${P(b)} ${s2 > 0 ? '+' : MINUS} ${P(c)}`;
      return Q({ tag: '正負の数の加減', q: '次の計算をしなさい。\n' + q, a: N(v), ch: ndN(v, R, [a - s1 * b + s2 * c, -(v)]), hint: 'ひく数はたす数に直せるよ…「−(−3)」は「+3」になるの…', exp: `${q} = ${N(v)}` });
    }
    if (k === 1) {
      const b = R.nz(-6, 6), c = R.nz(-5, 5), ans = R.nz(-9, 9);
      const a = ans * c; // a × b ÷ c ... make a*b/c integer: choose a = ans*c/b? use (a × b) ÷ c with a = c*m
      const m = R.nz(-4, 4);
      const A = c * m; const v = A * b / c;
      const q = `${P(A)} × ${P(b)} ÷ ${P(c)}`;
      return Q({ tag: '正負の数の乗除', q: '次の計算をしなさい。\n' + q, a: N(v), ch: ndN(v, R, [-v]), hint: 'まず符号を決めよう…マイナスの数が奇数個なら答えはマイナスだよ…', exp: `符号を先に決めて ${q} = ${N(v)}` });
    }
    if (k === 2) {
      const a = R.int(2, 5), b = R.int(2, 3);
      const forms = [
        [`(${MINUS}${a})${SQ}`, a * a, '(−a)² はマイナスごと2回かけるからプラスになるよ…'],
        [`${MINUS}${a}${SQ}`, -a * a, '−a² は a² にマイナスがつくだけだよ…'],
        [`(${MINUS}${b})${SG.CU}`, -b * b * b, '3回かけるとマイナスが残るよ…'],
        [`${MINUS}${a}${SQ} + (${MINUS}${b})${SQ}`, -a * a + b * b, '累乗を先に計算するよ…']
      ];
      const f = forms[Math.floor(i / 8) % 4];
      const c = R.nz(-4, 4);
      const q = f[0] + ` × ${P(c)}`;
      const v = f[1] * c;
      return Q({ tag: '累乗を含む計算', q: '次の計算をしなさい。\n' + q, a: N(v), ch: ndN(v, R, [-v, Math.abs(f[1]) * c]), hint: f[2], exp: `累乗を先に計算します。${f[0]} = ${N(f[1])} なので、${N(f[1])} × ${P(c)} = ${N(v)}` });
    }
    if (k === 3) {
      const a = R.nz(-9, 9), b = R.nz(-6, 6), c = R.nz(-6, 6), d = R.int(2, 5);
      const forms = [
        [`${N(a)} + ${P(b)} × ${P(c)}`, a + b * c, a * 0 + (a + b) * c],
        [`(${N(a)} ${MINUS} ${P(b)}) × ${P(c)}`, (a - b) * c, a - b * c],
        [`${N(b * d)} ÷ ${P(d)} ${MINUS} ${P(c)}`, b * d / d - c, b * d / (d - c) || 0]
      ];
      const f = forms[Math.floor(i / 8) % 3];
      return Q({ tag: '四則の混じった計算', q: '次の計算をしなさい。\n' + f[0], a: N(f[1]), ch: ndN(f[1], R, [f[2]]), hint: 'かけ算・わり算は、たし算・ひき算より先だよ…かっこがあればかっこが一番先…', exp: `計算の順序（かっこ→乗除→加減）に注意して ${N(f[1])}` });
    }
    if (k === 4) {
      const n = R.int(2, 9);
      const items = [
        [`a × b × ${n}`, `${n}ab`, [`ab${n}`, `${n}a+b`, `a${n}b`], '数は文字の前に書くよ…'],
        [`x × x × y`, `x${SQ}y`, ['2xy', 'xxy', `xy${SQ}`], '同じ文字の積は累乗の指数で表すよ…'],
        [`a ÷ ${n}`, `⟦a|${n}⟧`, [`${n}a`, `⟦${n}|a⟧`, `a${n}`], 'わり算は分数の形で表すよ…'],
        [`(x + y) × ${n}`, `${n}(x + y)`, [`${n}x + y`, `(x + y)${n}`, `x + ${n}y`], 'かっこのまとまりの前に数を書くよ…'],
        [`x × (${MINUS}1)`, `${MINUS}x`, [`${MINUS}1x`, 'x', `x${MINUS}1`], '1 は省略するよ…'],
        [`a × ${n} ${MINUS} b ÷ 2`, `${n}a ${MINUS} ⟦b|2⟧`, [`${n}a ${MINUS} 2b`, `a${n} ${MINUS} ⟦2|b⟧`, `${n}(a ${MINUS} b)`], '× と ÷ を一つずつ書き直してみて…']
      ];
      const it = items[Math.floor(i / 8) % items.length];
      const acc = [SG.plain(it[1]).replace(/⟦|⟧/g, ''), it[1].replace(/⟦([^|]+)\|([^⟧]+)⟧/g, '$1/$2')];
      return Q({ tag: '文字式の表し方', q: `${it[0]} を、文字式の表し方にしたがって表しなさい。`, a: it[1], acc, ch: it[2], hint: it[3], exp: `${it[0]} = ${it[1]}` });
    }
    if (k === 5) {
      const x = R.nz(-5, 5), a = R.nz(-6, 6), b = R.nz(-9, 9);
      const type = Math.floor(i / 8) % 3;
      if (type === 0) {
        const v = a * x + b;
        return Q({ tag: '式の値', q: `x = ${N(x)} のとき、${lin(a, b)} の値を求めなさい。`, a: N(v), ch: ndN(v, R, [-a * x + b, a + x + b]), hint: '負の数を代入するときは、かっこをつけて代入しよう…', exp: `${a === 1 ? '' : a === -1 ? MINUS : N(a) + ' × '}${P(x)} ${b < 0 ? MINUS : '+'} ${Math.abs(b)} = ${N(v)}` });
      }
      if (type === 1) {
        const v = x * x;
        return Q({ tag: '式の値', q: `x = ${N(x)} のとき、x${SQ} の値を求めなさい。`, a: N(v), ch: ndN(v, R, [-v, 2 * x]), hint: 'x² = x × x だよ…負の数ならかっこをつけて (−3)² のように…', exp: `${P(x)}${SQ} = ${N(v)}` });
      }
      const v = -x * x + a;
      return Q({ tag: '式の値', q: `x = ${N(x)} のとき、${MINUS}x${SQ} ${a < 0 ? MINUS : '+'} ${Math.abs(a)} の値を求めなさい。`, a: N(v), ch: ndN(v, R, [x * x + a, -v]), hint: '−x² は −(x²) という意味だよ…', exp: `${MINUS}${P(x)}${SQ} ${a < 0 ? MINUS : '+'} ${Math.abs(a)} = ${N(-x * x)} ${a < 0 ? MINUS : '+'} ${Math.abs(a)} = ${N(v)}` });
    }
    if (k === 6) {
      const type = Math.floor(i / 8) % 3;
      const a = R.nz(-6, 6), b = R.nz(-9, 9), c = R.nz(-6, 6), d = R.nz(-9, 9);
      if (type === 0) {
        const q = `${lin(a, b)} ${c < 0 ? MINUS : '+'} ${Math.abs(c) === 1 ? '' : Math.abs(c)}x ${d < 0 ? MINUS : '+'} ${Math.abs(d)}`;
        const A = a + c, B = b + d;
        const ans = lin(A, B);
        return Q({ tag: '文字式の計算', q: '次の計算をしなさい。\n' + q, a: ans, ch: [lin(a - c, B), lin(A, b - d), lin(A + B, 0)], hint: '文字の項どうし、数の項どうしをまとめよう…', exp: `x の項：${N(a)} ${c < 0 ? MINUS : '+'} ${Math.abs(c)} = ${N(A)}、数の項：${N(b)} ${d < 0 ? MINUS : '+'} ${Math.abs(d)} = ${N(B)} → ${ans}` });
      }
      if (type === 1) {
        const m = R.int(2, 5), n = R.nz(-4, 4);
        const q = `${m}(${lin(a, b)}) ${n < 0 ? MINUS : '+'} ${Math.abs(n) === 1 ? '' : Math.abs(n)}(${lin(c, d)})`;
        const A = m * a + n * c, B = m * b + n * d;
        const ans = lin(A, B);
        return Q({ tag: '文字式の計算', q: '次の計算をしなさい。\n' + q, a: ans, ch: [lin(m * a + c * n, m * b + d), lin(m * a - n * c, m * b - n * d), lin(A, B + 2)], hint: '分配法則でかっこをはずそう…かっこの前がマイナスなら符号が変わるよ…', exp: `${lin(m * a, m * b)} ${n * c < 0 ? MINUS : '+'} … とかっこをはずして ${ans}` });
      }
      const m = R.int(2, 5);
      const A = R.nz(-5, 5), B = R.nz(-6, 6);
      const q = `(${lin(A * m, B * m)}) ÷ ${m}`;
      const ans = lin(A, B);
      return Q({ tag: '文字式の計算', q: '次の計算をしなさい。\n' + q, a: ans, ch: [lin(A, B * m), lin(A * m, B), lin(A, -B)], hint: 'それぞれの項をわる数でわろう…', exp: `${N(A * m)}x ÷ ${m} = ${N(A)}x、${N(B * m)} ÷ ${m} = ${N(B)} → ${ans}` });
    }
    // k === 7 数量を文字式で
    const n = R.int(2, 8), m = R.int(2, 6);
    const items = [
      [`1個 a 円のりんごを ${n} 個と、1本 b 円のジュースを ${m} 本買ったときの代金（円）`, `${n}a + ${m}b`, [`${n}a${m}b`, `${n + m}ab`, `${m}a + ${n}b`], '（1個の値段）×（個数）を合計するよ…'],
      [`x km の道のりを時速 ${n} km で歩いたときにかかる時間（時間）`, `⟦x|${n}⟧`, [`${n}x`, `⟦${n}|x⟧`, `x + ${n}`], '時間 = 道のり ÷ 速さ だよ…'],
      [`1000 円を持っていて、1冊 a 円のノートを ${n} 冊買ったときのおつり（円）`, `1000 ${MINUS} ${n}a`, [`${n}a ${MINUS} 1000`, `1000 ${MINUS} a`, `1000${n}a`], 'おつり = 持っているお金 − 代金…'],
      [`a 人の ${n} 割の人数（人）`, `⟦${n}a|10⟧`, [`${n}a`, `⟦a|${n}⟧`, `10${n}a`], '1割は ⟦1|10⟧ だよ…'],
      [`十の位が a、一の位が b の2けたの自然数`, `10a + b`, ['ab', 'a + b', '10b + a'], '十の位の数は 10 倍になっているよ…'],
      [`1辺が x cm の正方形の周の長さ（cm）`, '4x', [`x${SQ}`, 'x + 4', '2x'], '正方形の辺は4本あるよ…']
    ];
    const it = items[Math.floor(i / 8) % items.length];
    return Q({ tag: '数量を文字式で表す', q: '次の数量を文字式で表しなさい。\n' + it[0], a: it[1], acc: [it[1].replace(/⟦([^|]+)\|([^⟧]+)⟧/g, '$1/$2')], ch: it[2], hint: it[3], exp: `答え：${it[1]}` });
  };

  // ================= 1年 一次方程式 =================
  U['m1-eq'] = function (i, R) {
    const k = i % 6;
    const x = R.nz(-9, 9);
    const wrong = (v) => ndN(v, R, [-v]);
    if (k === 0) {
      const a = R.nz(-7, 7) || 2, b = R.nz(-12, 12);
      const A = a === 1 || a === -1 ? a * 3 : a;
      const c = A * x + b;
      return Q({ tag: '基本の方程式', q: '次の方程式を解きなさい。\n' + `${lin(A, b)} = ${N(c)}`, a: 'x = ' + N(x), ch: wrong(x).map(v => 'x = ' + v), hint: '数の項を右辺に移項してから、x の係数でわろう…', exp: `${N(A)}x = ${N(c)} ${b < 0 ? '+' : MINUS} ${Math.abs(b)} = ${N(c - b)} → x = ${N(x)}` });
    }
    if (k === 1) {
      let a = R.nz(-8, 8), c = R.nz(-8, 8); if (a === c) c = a + 2; if (c === 0) c = 1;
      const b = R.nz(-12, 12); const d = (a - c) * x + b;
      return Q({ tag: '移項して解く方程式', q: '次の方程式を解きなさい。\n' + `${lin(a, b)} = ${lin(c, d)}`, a: 'x = ' + N(x), ch: wrong(x).map(v => 'x = ' + v), hint: 'x の項を左辺、数の項を右辺に集めよう…移項すると符号が変わるよ…', exp: `${N(a - c)}x = ${N(d - b)} → x = ${N(x)}` });
    }
    if (k === 2) {
      const a = R.int(2, 5), b = R.nz(-6, 6), c = R.nz(-4, 6), d = R.nz(-9, 9);
      // a(x + b) = c x + e
      const e = a * (x + b) - c * x;
      if (a === c) return U['m1-eq'](i + 6 * 31, R);
      const q = `${a}(x ${b < 0 ? MINUS : '+'} ${Math.abs(b)}) = ${lin(c, e)}`;
      return Q({ tag: 'かっこを含む方程式', q: '次の方程式を解きなさい。\n' + q, a: 'x = ' + N(x), ch: wrong(x).map(v => 'x = ' + v), hint: 'まず分配法則でかっこをはずそう…', exp: `${a}x ${a * b < 0 ? MINUS : '+'} ${Math.abs(a * b)} = ${lin(c, e)} → ${N(a - c)}x = ${N(e - a * b)} → x = ${N(x)}` });
    }
    if (k === 3) {
      // 0.a x + 0.b = 0.c x + 0.d
      let a = R.nz(-9, 9), c = R.nz(-9, 9); if (a === c) c = a === 9 ? 3 : a + 1;
      const b = R.nz(-30, 30); const d = (a - c) * x + b;
      const dec = n => N(n / 10);
      const q = `${a === 10 ? '' : dec(a)}x ${b < 0 ? MINUS : '+'} ${Math.abs(b) / 10} = ${dec(c)}x ${d < 0 ? MINUS : '+'} ${Math.abs(d) / 10}`;
      return Q({ tag: '小数を含む方程式', q: '次の方程式を解きなさい。\n' + q, a: 'x = ' + N(x), ch: wrong(x).map(v => 'x = ' + v), hint: '両辺を10倍して小数をなくそう…', exp: `両辺を10倍すると ${lin(a, b)} = ${lin(c, d)} → x = ${N(x)}` });
    }
    if (k === 4) {
      const p = R.pick([2, 3, 4, 5, 6]); let q2 = R.pick([2, 3, 4, 6]); if (q2 === p) q2 = p === 2 ? 3 : 2;
      const L = SG.lcm(p, q2);
      const X = L * R.nz(-3, 3);
      const b = R.nz(-6, 6);
      const rhs = X / p - X / q2 + b; // x/p + b = x/q2 + rhs ... rearrange: x/p − x/q2 = rhs − b
      const qq = `⟦x|${p}⟧ ${b < 0 ? MINUS : '+'} ${Math.abs(b)} = ⟦x|${q2}⟧ ${(rhs - X / p + X / q2) < 0 ? MINUS : '+'} ${Math.abs(rhs - X / p + X / q2)}`;
      // ensure consistent: x/p + b = x/q2 + c, with c = X/p + b − X/q2
      const c = X / p + b - X / q2;
      const q3 = `⟦x|${p}⟧ ${b < 0 ? MINUS : '+'} ${Math.abs(b)} = ⟦x|${q2}⟧ ${c < 0 ? MINUS : '+'} ${Math.abs(c)}`;
      void qq;
      return Q({ tag: '分数を含む方程式', q: '次の方程式を解きなさい。\n' + q3, a: 'x = ' + N(X), ch: wrong(X).map(v => 'x = ' + v), hint: `分母の最小公倍数 ${L} を両辺にかけて、分母をはらおう…`, exp: `両辺に ${L} をかけると ${L / p}x ${b * L < 0 ? MINUS : '+'} ${Math.abs(b * L)} = ${L / q2}x ${c * L < 0 ? MINUS : '+'} ${Math.abs(c * L)} → x = ${N(X)}` });
    }
    // k===5 比例式 or 文章題
    const t = Math.floor(i / 6) % 6;
    if (t === 0) {
      const b = R.int(2, 9), c = R.int(2, 9), m = R.int(1, 6);
      const a = c * m; // x : b = a : c  -> x = a*b/c = m*b
      return Q({ tag: '比例式', q: `次の比例式を解きなさい。\nx : ${b} = ${a} : ${c}`, a: 'x = ' + (m * b), ch: [m * b + 1, a * c / b | 0, b * c].filter(v => v !== m * b).map(v => 'x = ' + v), hint: 'a : b = c : d なら ad = bc だよ…外側どうし、内側どうしをかけよう…', exp: `${c}x = ${b} × ${a} → x = ${m * b}` });
    }
    if (t === 1) {
      const p = R.int(6, 15) * 10, n = R.int(3, 9), box = R.int(1, 3) * 50;
      const total = p * n + box;
      return Q({ tag: '方程式の文章題', q: `1個 ${p} 円のお菓子を何個かと、${box} 円の箱を1つ買ったら、代金の合計は ${total} 円でした。お菓子は何個買いましたか。`, a: n + '個', acc: [String(n)], ch: [n + 1, n - 1, n + 2].map(v => v + '個'), hint: 'お菓子の個数を x 個として、代金の式をつくろう…', exp: `${p}x + ${box} = ${total} → x = ${n}` });
    }
    if (t === 2) {
      const child = R.int(8, 14), k2 = R.int(3, 4), yrs = R.int(1, 6);
      const father = k2 * (child + yrs) - yrs;
      return Q({ tag: '方程式の文章題', q: `現在、父は ${father} 歳、子は ${child} 歳です。父の年齢が子の年齢の ${k2} 倍になるのは何年後ですか。`, a: yrs + '年後', acc: [String(yrs)], ch: [yrs + 1, yrs + 2, Math.max(1, yrs - 1) === yrs ? yrs + 3 : Math.max(1, yrs - 1)].map(v => v + '年後'), hint: 'x 年後には、2人とも x 歳ずつ年をとるよ…', exp: `${father} + x = ${k2}(${child} + x) → x = ${yrs}` });
    }
    if (t === 3) {
      const kids = R.int(5, 12), a = R.int(2, 4), c = a + R.int(1, 2), extra = R.int(1, 8);
      const pencils = a * kids + extra; const short = c * kids - pencils;
      if (short <= 0) return U['m1-eq'](i + 6 * 37, R);
      return Q({ tag: '方程式の文章題', q: `何人かの子どもに鉛筆を配ります。1人 ${a} 本ずつ配ると ${extra} 本余り、1人 ${c} 本ずつ配ると ${short} 本たりません。子どもの人数を求めなさい。`, a: kids + '人', acc: [String(kids)], ch: [kids + 1, kids - 1, kids + 2].map(v => v + '人'), hint: '子どもを x 人として、鉛筆の本数を2通りの式で表そう…', exp: `${a}x + ${extra} = ${c}x − ${short} → x = ${kids}` });
    }
    if (t === 4) {
      const n = R.int(5, 30);
      const s = 3 * n + 3;
      return Q({ tag: '方程式の文章題', q: `連続する3つの整数の和が ${s} です。この3つの整数のうち、最も小さい数を求めなさい。`, a: String(n), ch: [n + 1, n - 1, n + 2].map(String), hint: '最も小さい数を x とすると、3つの数は x, x+1, x+2 だよ…', exp: `x + (x + 1) + (x + 2) = ${s} → 3x = ${s - 3} → x = ${n}` });
    }
    const v1 = R.int(3, 6) * 10, v2 = v1 + R.int(2, 5) * 10, t1 = R.int(4, 12);
    // 弟が分速v1で出発、t1分後に兄が分速v2で追う。兄は何分後に追いつく? v2*x = v1*(t1+x)
    const num = v1 * t1, den = v2 - v1;
    if (num % den) return U['m1-eq'](i + 6 * 41, R);
    const ans = num / den;
    return Q({ tag: '方程式の文章題', q: `弟が家を出発して分速 ${v1} m で歩いています。弟が出発してから ${t1} 分後に、兄が分速 ${v2} m で同じ道を追いかけました。兄は出発してから何分後に弟に追いつきますか。`, a: ans + '分後', acc: [String(ans), ans + '分'], ch: [ans + 2, ans + t1, Math.max(1, ans - 2)].filter(v => v !== ans).map(v => v + '分後'), hint: '追いつくとき、2人の進んだ道のりは等しいよ…', exp: `${v2}x = ${v1}(x + ${t1}) → x = ${ans}` });
  };

  // ================= 1年 比例・反比例 =================
  U['m1-func'] = function (i, R) {
    const k = i % 7;
    if (k === 0 || k === 2) {
      const a = R.nz(-5, 5), x = R.nz(-6, 6), y = a * x;
      if (k === 0) return Q({ tag: '比例の式', q: `y は x に比例し、x = ${N(x)} のとき y = ${N(y)} です。y を x の式で表しなさい。`, a: `y = ${ex([[a, 'x']])}`, ch: [`y = ${ex([[-a, 'x']])}`, `y = ⟦${y}|x⟧`.replace('-', MINUS), `y = ${ex([[a, 'x']])} + ${Math.abs(x)}`], hint: '比例の式は y = ax だよ…x と y の値を代入して a を求めよう…', exp: `${N(y)} = a × ${P(x)} → a = ${N(a)}` });
      const x2 = R.nz(-8, 8);
      return Q({ tag: '比例の値', q: `y は x に比例し、x = ${N(x)} のとき y = ${N(y)} です。x = ${N(x2)} のときの y の値を求めなさい。`, a: N(a * x2), ch: ndN(a * x2, R, [-a * x2]), hint: 'まず比例定数 a を求めよう…', exp: `y = ${ex([[a, 'x']])} に x = ${N(x2)} を代入して y = ${N(a * x2)}` });
    }
    if (k === 1 || k === 3) {
      const a = R.pick([6, 8, 12, 18, 24, 36, -6, -12, -24]);
      const divs = []; for (let d = 1; d <= Math.abs(a); d++) if (a % d === 0) divs.push(d, -d);
      const x = R.pick(divs), y = a / x;
      if (k === 1) return Q({ tag: '反比例の式', q: `y は x に反比例し、x = ${N(x)} のとき y = ${N(y)} です。y を x の式で表しなさい。`, a: `y = ${a < 0 ? MINUS : ''}⟦${Math.abs(a)}|x⟧`, acc: [`y=${a}/x`], ch: [`y = ${ex([[a, 'x']])}`, `y = ${a < 0 ? '' : MINUS}⟦${Math.abs(a)}|x⟧`, `y = ⟦x|${Math.abs(a)}⟧`], hint: '反比例の式は y = a/x だよ…a = xy で求められるよ…', exp: `a = xy = ${P(x)} × ${P(y)} = ${N(a)}` });
      const x2 = R.pick(divs.filter(d => d !== x));
      return Q({ tag: '反比例の値', q: `y は x に反比例し、x = ${N(x)} のとき y = ${N(y)} です。x = ${N(x2)} のときの y の値を求めなさい。`, a: N(a / x2), ch: ndN(a / x2, R, [-a / x2, a * x2]), hint: 'xy の値はいつも一定だよ…', exp: `xy = ${N(a)} なので y = ${N(a)} ÷ ${P(x2)} = ${N(a / x2)}` });
    }
    if (k === 4) {
      const a = R.pick([1, 2, 3, -1, -2, -3, 0.5, -0.5]);
      let px = a === 0.5 || a === -0.5 ? 2 : 1; const py = a * px;
      if (Math.abs(py) < 2) px *= 2;
      const A = a, PX = px, PY = A * px;
      const disp = Number.isInteger(A) ? `y = ${ex([[A, 'x']])}` : `y = ${A < 0 ? MINUS : ''}⟦1|2⟧x`;
      const accs = Number.isInteger(A) ? [] : [`y=${A < 0 ? '-' : ''}1/2x`, `y=${A < 0 ? '-' : ''}x/2`, `y=${A}x`];
      const wrongs = Number.isInteger(A) ? [`y = ${ex([[-A, 'x']])}`, `y = ${ex([[A * 2, 'x']])}`, `y = ⟦1|${Math.abs(A) === 1 ? 2 : Math.abs(A)}⟧x`] : [`y = 2x`.replace('2', A < 0 ? MINUS + '2' : '2'), `y = ${A < 0 ? '' : MINUS}⟦1|2⟧x`, 'y = x + 2'];
      return Q({ tag: 'グラフの読み取り', q: '右の図の直線は比例のグラフです。y を x の式で表しなさい。', fig: { t: 'graph', r: [-5, 5, -5, 5], fns: [{ k: 'lin', a: A, b: 0 }], pts: [{ x: PX, y: PY, n: `(${PX}, ${N(PY)})` }] }, a: disp, acc: accs, ch: wrongs, hint: 'グラフが通る点 (x, y) を見つけて y = ax に代入しよう…', exp: `点 (${PX}, ${N(PY)}) を通るので a = ${N(PY)} ÷ ${PX} = ${A}` });
    }
    if (k === 5) {
      const x = R.nz(-5, 5), y = R.nz(-5, 5);
      const quad = x > 0 ? (y > 0 ? 'A' : 'D') : (y > 0 ? 'B' : 'C');
      return Q({ tag: '座標', q: '右の図の点 P の座標を答えなさい。', fig: { t: 'graph', r: [-6, 6, -6, 6], pts: [{ x, y, n: 'P' }] }, a: `(${N(x)}, ${N(y)})`, ch: [`(${N(y)}, ${N(x)})`, `(${N(-x)}, ${N(y)})`, `(${N(x)}, ${N(-y)})`], hint: '座標は (x座標, y座標) の順に書くよ…', exp: `x 座標が ${N(x)}、y 座標が ${N(y)} なので P(${N(x)}, ${N(y)})${quad ? '' : ''}` });
    }
    const items = [
      ['1辺 x cm の正方形の周の長さ y cm', '比例する', 'y = 4x'],
      ['面積が 24 cm² の長方形の縦の長さ x cm と横の長さ y cm', '反比例する', 'y = 24/x'],
      ['1本 80 円の鉛筆を x 本買ったときの代金 y 円', '比例する', 'y = 80x'],
      ['60 km の道のりを時速 x km で進むときにかかる時間 y 時間', '反比例する', 'y = 60/x'],
      ['1日のうち、昼の長さ x 時間と夜の長さ y 時間', 'どちらでもない', 'y = 24 − x'],
      ['毎分 3 L ずつ水を入れるとき、入れた時間 x 分と水の量 y L', '比例する', 'y = 3x'],
      ['36 個のあめを x 人で等しく分けるときの1人分の個数 y 個', '反比例する', 'y = 36/x'],
      ['x 歳の人の 5 年後の年齢 y 歳', 'どちらでもない', 'y = x + 5'],
      ['半径 x cm の円の周の長さ y cm', '比例する', 'y = 2πx'],
      ['1000 円で 1 個 x 円の品物を買うときに買える個数 y 個（ちょうど買えるとき）', '反比例する', 'y = 1000/x'],
      ['1000 円出して x 円の品物を買ったときのおつり y 円', 'どちらでもない', 'y = 1000 − x'],
      ['底辺 6 cm、高さ x cm の三角形の面積 y cm²', '比例する', 'y = 3x']
    ];
    const it = items[Math.floor(i / 7) % items.length];
    return Q({ tag: '比例と反比例の判別', mode: 'choice', q: `次の x と y の関係はどれにあたりますか。\n${it[0]}`, a: it[1], ch: ['比例する', '反比例する', 'どちらでもない'].filter(v => v !== it[1]), hint: 'まず y を x の式で表してみよう…y = ax なら比例、y = a/x なら反比例…', exp: `${it[2]} と表せるので「${it[1]}」` });
  };

  // ================= 1年 データの活用 =================
  function stats(arr) {
    const s = arr.slice().sort((a, b) => a - b), n = s.length;
    const sum = s.reduce((a, b) => a + b, 0);
    const med = n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2;
    return { s, n, sum, mean: sum / n, med, range: s[n - 1] - s[0] };
  }
  U['m1-data'] = function (i, R) {
    const k = i % 6;
    if (k < 4) {
      const n = R.pick([5, 6, 7, 8, 9]);
      let arr;
      for (let tries = 0; tries < 50; tries++) {
        arr = Array.from({ length: n }, () => R.int(2, 10));
        if (k === 2) { const m = R.int(3, 9); arr[0] = m; arr[1] = m; arr[2] = m; }
        if (k === 0 && stats(arr).sum % n === 0) break;
        if (k !== 0) break;
      }
      const st = stats(arr);
      const list = R.shuffle(arr).join('、');
      const head = `次のデータは、${n} 人の生徒の小テスト（10点満点）の得点です。\n${list}（点）\n`;
      if (k === 0) {
        if (st.sum % n !== 0) { arr[n - 1] += n - (st.sum % n); }
        const s2 = stats(arr); const L = R.shuffle(arr).join('、');
        return Q({ tag: '平均値', q: `次のデータは、${n} 人の生徒の小テストの得点です。\n${L}（点）\n平均値を求めなさい。`, a: s2.mean + '点', acc: [String(s2.mean)], ch: [s2.med, s2.mean + 1, s2.mean - 1].filter(v => v !== s2.mean).map(v => v + '点'), hint: '平均値 = 合計 ÷ 人数 だよ…', exp: `合計 ${s2.sum} 点 ÷ ${n} 人 = ${s2.mean} 点` });
      }
      if (k === 1) {
        return Q({ tag: '中央値', q: head + '中央値（メジアン）を求めなさい。', a: st.med + '点', acc: [String(st.med)], ch: uniq([st.mean.toFixed(1).replace('.0', ''), st.s[Math.floor(n / 2) + 1], st.med + 1, st.med - 1].map(String)).filter(v => v !== String(st.med)).map(v => v + '点'), hint: '小さい順に並べて、真ん中の値を見つけよう…偶数個なら真ん中2つの平均…', exp: `小さい順に ${st.s.join('、')}。中央値は ${st.med} 点` });
      }
      if (k === 2) {
        const cnt = {}; arr.forEach(v => { cnt[v] = (cnt[v] || 0) + 1; });
        const mx = Math.max(...Object.values(cnt)); const modes = Object.keys(cnt).filter(v => cnt[v] === mx);
        if (modes.length > 1) return U['m1-data'](i + 6 * 13, R);
        const mo = +modes[0];
        return Q({ tag: '最頻値', q: head + '最頻値（モード）を求めなさい。', a: mo + '点', acc: [String(mo)], ch: uniq([st.med, st.s[n - 1], mx, mo + 1].map(String)).filter(v => v !== String(mo)).map(v => v + '点'), hint: 'いちばん多く出てくる値だよ…', exp: `${mo} 点が ${mx} 回で最も多い` });
      }
      return Q({ tag: '範囲', q: head + '範囲（レンジ）を求めなさい。', a: st.range + '点', acc: [String(st.range)], ch: uniq([st.s[n - 1], st.range + 1, st.s[n - 1] + st.s[0]].map(String)).filter(v => v !== String(st.range)).map(v => v + '点'), hint: '範囲 = 最大値 − 最小値 だよ…', exp: `${st.s[n - 1]} − ${st.s[0]} = ${st.range} 点` });
    }
    // 度数分布表
    const classes = ['140 以上 145 未満', '145 〜 150', '150 〜 155', '155 〜 160', '160 〜 165'];
    const total = R.pick([20, 25, 40, 50]);
    let f = [R.int(1, 4), R.int(2, 6), R.int(4, 10), R.int(2, 7)];
    let last = total - f.reduce((a, b) => a + b, 0);
    if (last < 1) { f = [2, 4, 6, 5]; last = total - 17; }
    f.push(last);
    const rows = classes.map((c, j) => [c, String(f[j])]);
    rows.push(['合計', String(total)]);
    const fig = { t: 'table', head: ['身長（cm）', '度数（人）'], rows };
    const j = R.int(1, 3);
    if (k === 4) {
      const rf = f[j] / total;
      const ans = rf.toFixed(2);
      return Q({ tag: '相対度数', q: `右の度数分布表は、あるクラスの生徒の身長をまとめたものです。${classes[j].replace(' 〜 ', ' cm 以上 ')} cm 未満の階級の相対度数を、小数第2位まで求めなさい。`, fig, a: ans, acc: [String(+ans)], ch: uniq([(f[j] / 100).toFixed(2), ((f[j] + 1) / total).toFixed(2), (total / 100).toFixed(2), (f[j] / (total + 10)).toFixed(2)]).filter(v => v !== ans), hint: '相対度数 = その階級の度数 ÷ 度数の合計 だよ…', exp: `${f[j]} ÷ ${total} = ${ans}` });
    }
    const cum = f.slice(0, j + 1).reduce((a, b) => a + b, 0);
    return Q({ tag: '累積度数', q: `右の度数分布表で、${classes[j].replace(/.*〜 /, '')} cm 未満の生徒は全部で何人ですか（累積度数）。`, fig, a: cum + '人', acc: [String(cum)], ch: uniq([f[j], cum + f[j + 1], cum - f[0], total - cum].map(String)).filter(v => v !== String(cum)).map(v => v + '人'), hint: '最初の階級からその階級までの度数を全部たそう…', exp: `${f.slice(0, j + 1).join(' + ')} = ${cum} 人` });
  };

  // ================= 2年 単項式・多項式 =================
  const mono = (c, vs) => { // vs like {x:2,y:1}
    let v = ''; Object.entries(vs).forEach(([k, e]) => { if (e > 0) v += k + (e === 1 ? '' : e === 2 ? SQ : SG.CU); });
    return ex([[c, v]]);
  };
  U['m2-exp'] = function (i, R) {
    const k = i % 6;
    if (k === 0) {
      const a = R.nz(-7, 7), ex1 = R.int(1, 3), ey = R.int(0, 2);
      const t = Math.floor(i / 6) % 2;
      if (t === 0) {
        const deg = ex1 + ey;
        return Q({ tag: '次数', q: `単項式 ${mono(a, { x: ex1, y: ey })} の次数を答えなさい。`, a: String(deg), ch: ndN(deg, R, [Math.abs(a), ex1]).filter(v => +v > 0), hint: 'かけ合わされている文字の個数が次数だよ…', exp: `文字が ${deg} 個かけ合わされているので次数は ${deg}` });
      }
      const p = R.int(2, 3);
      const q = `${mono(R.nz(2, 6), { x: p, y: 1 })} ${MINUS} ${mono(R.int(2, 7), { x: 1, y: 1 })} + ${R.int(1, 9)}`;
      return Q({ tag: '次数', q: `多項式 ${q} は何次式ですか。`, a: (p + 1) + '次式', acc: [String(p + 1)], ch: [p + '次式', '2次式', (p + 2) + '次式', '3次式'].filter(v => v !== (p + 1) + '次式'), hint: '多項式の次数は、各項の次数のうち最も大きいものだよ…', exp: `最も次数の高い項の次数が ${p + 1} なので ${p + 1} 次式` });
    }
    if (k === 1) {
      const a = R.nz(-6, 6), b = R.nz(-6, 6), c = R.nz(-6, 6), d = R.nz(-6, 6);
      const q = `${ex([[a, 'x'], [b, 'y']])} ${c < 0 ? MINUS : '+'} ${Math.abs(c) === 1 ? '' : Math.abs(c)}x ${d < 0 ? MINUS : '+'} ${Math.abs(d) === 1 ? '' : Math.abs(d)}y`;
      const ans = ex([[a + c, 'x'], [b + d, 'y']]);
      return Q({ tag: '同類項の計算', q: '次の計算をしなさい。\n' + q, a: ans, ch: uniq([ex([[a - c, 'x'], [b + d, 'y']]), ex([[a + c, 'x'], [b - d, 'y']]), ex([[a + c + b + d, 'xy']])]).filter(v => v !== ans), hint: '文字の部分が同じ項（同類項）どうしをまとめよう…', exp: `x の項：${N(a + c)}x、y の項：${N(b + d)}y → ${ans}` });
    }
    if (k === 2) {
      const a = R.nz(-5, 5), b = R.nz(-5, 5), c = R.nz(-5, 5), d = R.nz(-5, 5), m = R.int(1, 4), n = R.int(1, 4);
      const t = Math.floor(i / 6) % 2;
      if (t === 0) {
        const q = `(${ex([[a, 'a'], [b, 'b']])}) ${MINUS} (${ex([[c, 'a'], [d, 'b']])})`;
        const ans = ex([[a - c, 'a'], [b - d, 'b']]);
        return Q({ tag: '多項式の加減', q: '次の計算をしなさい。\n' + q, a: ans, ch: uniq([ex([[a - c, 'a'], [b + d, 'b']]), ex([[a + c, 'a'], [b + d, 'b']]), ex([[a - c, 'a'], [d - b, 'b']])]).filter(v => v !== ans), hint: 'ひく式のかっこをはずすと、すべての項の符号が変わるよ…', exp: `${ex([[a, 'a'], [b, 'b']])} ${(-c) < 0 ? MINUS : '+'} ${Math.abs(c)}a ${(-d) < 0 ? MINUS : '+'} ${Math.abs(d)}b = ${ans}` });
      }
      const q = `${m}(${ex([[a, 'x'], [b, 'y']])}) + ${n}(${ex([[c, 'x'], [d, 'y']])})`;
      const ans = ex([[m * a + n * c, 'x'], [m * b + n * d, 'y']]);
      return Q({ tag: '多項式の加減', q: '次の計算をしなさい。\n' + q, a: ans, ch: uniq([ex([[m * a + c, 'x'], [m * b + d, 'y']]), ex([[a + n * c, 'x'], [b + n * d, 'y']]), ex([[m * a + n * c, 'x'], [m * b - n * d, 'y']])]).filter(v => v !== ans), hint: '分配法則でかっこをはずしてから同類項をまとめよう…', exp: `${ex([[m * a, 'x'], [m * b, 'y']])} + ${ex([[n * c, 'x'], [n * d, 'y']])} = ${ans}`.replace('+ −', MINUS) });
    }
    if (k === 3) {
      const t = Math.floor(i / 6) % 3;
      const a = R.nz(-6, 6), b = R.nz(-5, 5);
      if (t === 0) {
        const q = `${mono(a, { x: 1 })} × (${mono(b, { x: 1, y: 1 })})`;
        const ans = mono(a * b, { x: 2, y: 1 });
        return Q({ tag: '単項式の乗除', q: '次の計算をしなさい。\n' + q, a: ans, ch: uniq([mono(a * b, { x: 1, y: 1 }), mono(-a * b, { x: 2, y: 1 }), mono(a + b, { x: 2, y: 1 })]).filter(v => v !== ans), hint: '係数どうし、文字どうしをかけよう…', exp: `${N(a)} × ${P(b)} = ${N(a * b)}、x × xy = x²y → ${ans}` });
      }
      if (t === 1) {
        const c = R.int(2, 5), m = R.nz(-4, 4);
        const q = `${mono(c * m, { a: 2, b: 1 })} ÷ ${mono(c, { a: 1 })}`;
        const ans = mono(m, { a: 1, b: 1 });
        return Q({ tag: '単項式の乗除', q: '次の計算をしなさい。\n' + q, a: ans, ch: uniq([mono(m, { a: 2, b: 1 }), mono(c * m * c, { a: 1, b: 1 }), mono(-m, { a: 1, b: 1 })]).filter(v => v !== ans), hint: 'わり算は分数の形にして約分しよう…', exp: `⟦${N(c * m)}a²b|${c}a⟧ = ${ans}` });
      }
      const c = R.int(2, 4), m = R.nz(-3, 3), n = R.int(2, 3);
      const q = `${mono(c * m * 2, { x: 2, y: 1 })} ÷ ${mono(2 * c, { x: 1 })} × ${mono(n, { y: 1 })}`;
      const ans = mono(m * n, { x: 1, y: 2 });
      return Q({ tag: '単項式の乗除', q: '次の計算をしなさい。\n' + q, a: ans, ch: uniq([mono(m * n, { x: 1, y: 1 }), mono(m, { x: 1, y: 2 }), mono(-m * n, { x: 1, y: 2 })]).filter(v => v !== ans), hint: 'わる式を分母、かける式を分子において1つの分数にしよう…', exp: `= ${ans}` });
    }
    if (k === 4) {
      const x = R.nz(-4, 4), y = R.nz(-4, 4), a = R.nz(-4, 4), b = R.nz(-3, 3), c = R.int(2, 3), d = R.nz(-3, 3), e = R.nz(-3, 3);
      // 2(ax + by) − c(dx + ey)
      const A = 2 * a - c * d, B = 2 * b - c * e;
      if (A === 0 && B === 0) return U['m2-exp'](i + 6 * 17, R);
      const v = A * x + B * y;
      const q = `x = ${N(x)}、y = ${N(y)} のとき、2(${ex([[a, 'x'], [b, 'y']])}) ${MINUS} ${c}(${ex([[d, 'x'], [e, 'y']])}) の値を求めなさい。`;
      return Q({ tag: '式の値', q, a: N(v), ch: ndN(v, R, [2 * (a * x + b * y) + c * (d * x + e * y)]), hint: 'まず式を簡単にしてから代入すると楽だよ…', exp: `式を整理すると ${ex([[A, 'x'], [B, 'y']])}。代入して ${N(v)}` });
    }
    const items = [
      ['2x + 3y = 6 を y について解きなさい。', 'y = ⟦6 − 2x|3⟧', ['y = 6 − 2x', 'y = ⟦6 + 2x|3⟧', 'y = 2 − 2x'], 'まず 2x を右辺に移項して、両辺を 3 でわろう…', '3y = 6 − 2x → y = (6 − 2x)/3'],
      ['S = ⟦1|2⟧ah を h について解きなさい。', 'h = ⟦2S|a⟧', ['h = ⟦S|2a⟧', 'h = 2Sa', 'h = ⟦a|2S⟧'], '両辺を 2 倍してから a でわろう…', '2S = ah → h = 2S/a'],
      ['ℓ = 2(a + b) を a について解きなさい。', 'a = ⟦ℓ|2⟧ − b', ['a = 2ℓ − b', 'a = ⟦ℓ − b|2⟧', 'a = ℓ − 2b'], '両辺を 2 でわってから b を移項しよう…', 'ℓ/2 = a + b → a = ℓ/2 − b'],
      ['V = ⟦1|3⟧Sh を S について解きなさい。', 'S = ⟦3V|h⟧', ['S = ⟦V|3h⟧', 'S = 3Vh', 'S = ⟦h|3V⟧'], '両辺を 3 倍して h でわろう…', '3V = Sh → S = 3V/h'],
      ['x − 4y = 8 を x について解きなさい。', 'x = 4y + 8', ['x = 8 − 4y', 'x = 4y − 8', 'x = ⟦8|4y⟧'], '−4y を右辺に移項しよう…', 'x = 8 + 4y'],
      ['3a − b = c を b について解きなさい。', 'b = 3a − c', ['b = c − 3a', 'b = 3a + c', 'b = ⟦c|3a⟧'], 'b を右辺、c を左辺に移項しよう…', '3a − c = b'],
      ['y = 5x − 2 を x について解きなさい。', 'x = ⟦y + 2|5⟧', ['x = ⟦y − 2|5⟧', 'x = 5y + 2', 'x = ⟦y|5⟧ − 2'], '−2 を左辺に移項してから 5 でわろう…', 'y + 2 = 5x → x = (y + 2)/5'],
      ['m = ⟦a + b|2⟧ を b について解きなさい。', 'b = 2m − a', ['b = ⟦m|2⟧ − a', 'b = 2m + a', 'b = 2(m − a)'], '両辺に 2 をかけよう…', '2m = a + b → b = 2m − a']
    ];
    const it = items[Math.floor(i / 6) % items.length];
    return Q({ tag: '等式の変形', mode: 'choice', q: it[0], a: it[1], ch: it[2], hint: it[3], exp: it[4] });
  };

  // ================= 2年 連立方程式 =================
  U['m2-sim'] = function (i, R) {
    const k = i % 4;
    const x = R.nz(-5, 8), y = R.nz(-5, 8);
    const ans = `x = ${N(x)}, y = ${N(y)}`;
    const acc = [`x=${x},y=${y}`, `(${x},${y})`];
    const chs = [`x = ${N(y)}, y = ${N(x)}`, `x = ${N(-x)}, y = ${N(y)}`, `x = ${N(x)}, y = ${N(-y)}`, `x = ${N(x + 1)}, y = ${N(y - 1)}`].filter(v => v !== ans);
    if (k === 0) {
      let a, b, c, d;
      for (let t = 0; t < 30; t++) { a = R.nz(-4, 5); b = R.nz(-4, 5); c = R.nz(-4, 5); d = R.nz(-4, 5); if (a * d - b * c !== 0 && (Math.abs(b) === Math.abs(d) || Math.abs(a) === Math.abs(c) || t > 20)) break; }
      const e = a * x + b * y, f = c * x + d * y;
      return Q({ tag: '加減法', cmp: 'xy', q: `次の連立方程式を解きなさい。\n${ex([[a, 'x'], [b, 'y']])} = ${N(e)}\n${ex([[c, 'x'], [d, 'y']])} = ${N(f)}`, a: ans, acc, ch: chs, hint: 'どちらかの文字の係数の絶対値をそろえて、2つの式をたすかひいて消去しよう…', exp: `一方の文字を消去して解くと ${ans}` });
    }
    if (k === 1) {
      const a = R.nz(-3, 4), b = y - a * x; let c = R.nz(-4, 5), d = R.nz(-4, 5);
      if (c + d * a === 0) c += 1;
      const e = c * x + d * y;
      return Q({ tag: '代入法', cmp: 'xy', q: `次の連立方程式を解きなさい。\ny = ${lin(a, b)}\n${ex([[c, 'x'], [d, 'y']])} = ${N(e)}`, a: ans, acc, ch: chs, hint: '上の式を下の式の y に代入しよう…', exp: `y = ${lin(a, b)} を代入して x = ${N(x)}、y = ${N(y)}` });
    }
    if (k === 2) {
      const a = R.int(2, 3), b = R.nz(-3, 3), c = R.nz(-3, 3);
      // a(x + b) + y = e ; 0.1? use: a(x − c) + 2y = e, x + y = f
      const e = a * (x + b) + 2 * y, f = x + y;
      return Q({ tag: 'いろいろな連立方程式', cmp: 'xy', q: `次の連立方程式を解きなさい。\n${a}(x ${b < 0 ? MINUS : '+'} ${Math.abs(b)}) + 2y = ${N(e)}\nx + y = ${N(f)}`, a: ans, acc, ch: chs, hint: 'かっこをはずして ax + by = c の形に整理しよう…', exp: `整理すると ${a}x + 2y = ${N(e - a * b)}。これと x + y = ${N(f)} から ${ans}`.replace(/\(c\)/, String(c)) });
    }
    const t = Math.floor(i / 4) % 4;
    if (t === 0) {
      const p1 = R.int(8, 15) * 10, p2 = R.int(3, 7) * 10, n1 = R.int(2, 8), n2 = R.int(2, 9);
      const tot = n1 + n2, cost = p1 * n1 + p2 * n2;
      return Q({ tag: '連立方程式の文章題', q: `1個 ${p1} 円のりんごと1個 ${p2} 円のみかんを合わせて ${tot} 個買ったところ、代金は ${cost} 円でした。りんごは何個買いましたか。`, a: n1 + '個', acc: [String(n1)], ch: [n2, n1 + 1, Math.abs(n1 - 1) || n1 + 2].filter(v => v !== n1).map(v => v + '個'), hint: 'りんごを x 個、みかんを y 個として、個数と代金の2つの式をつくろう…', exp: `x + y = ${tot}、${p1}x + ${p2}y = ${cost} → x = ${n1}、y = ${n2}` });
    }
    if (t === 1) {
      const a = R.int(1, 8), b = R.int(1, 9);
      if (a >= b) return U['m2-sim'](i + 4 * 19, R);
      const num = 10 * a + b, s = a + b, d = (10 * b + a) - num;
      return Q({ tag: '連立方程式の文章題', q: `2けたの自然数があります。十の位の数と一の位の数の和は ${s} で、十の位と一の位を入れかえた数は、もとの数より ${d} 大きくなります。もとの数を求めなさい。`, a: String(num), ch: [10 * b + a, num + 9, num - 9].filter(v => v !== num).map(String), hint: '十の位を x、一の位を y とすると、もとの数は 10x + y だよ…', exp: `x + y = ${s}、10y + x = 10x + y + ${d} → x = ${a}、y = ${b}` });
    }
    if (t === 2) {
      const v1 = R.int(6, 8) * 10, v2 = R.int(12, 20) * 10, t1 = R.int(5, 15), t2 = R.int(3, 10);
      const d1 = v1 * t1, d2 = v2 * t2, total = d1 + d2;
      return Q({ tag: '連立方程式の文章題', q: `家から ${total} m 離れた駅まで行くのに、はじめは分速 ${v1} m で歩き、途中から分速 ${v2} m で走ったところ、全部で ${t1 + t2} 分かかりました。歩いた道のりは何 m ですか。`, a: d1 + 'm', acc: [String(d1)], ch: [d2, d1 + v1, d1 - v1].filter(v => v !== d1 && v > 0).map(v => v + 'm'), hint: '歩いた道のりを x m、走った道のりを y m として、道のりと時間の式をつくろう…（時間 = 道のり ÷ 速さ）', exp: `x + y = ${total}、x/${v1} + y/${v2} = ${t1 + t2} → x = ${d1}` });
    }
    const big = R.int(6, 15), small = R.int(5, 15), legs = big * 4 + small * 2;
    return Q({ tag: '連立方程式の文章題', q: `鶴と亀が合わせて ${big + small} 匹います。足の数の合計が ${legs} 本のとき、亀は何匹いますか。`, a: big + '匹', acc: [String(big)], ch: [small, big + 1, big - 1].filter(v => v !== big).map(v => v + '匹'), hint: '鶴の足は2本、亀の足は4本だよ…', exp: `x + y = ${big + small}、2x + 4y = ${legs}（x：鶴、y：亀）→ y = ${big}` });
  };

  // ================= 2年 一次関数 =================
  U['m2-lin'] = function (i, R) {
    const k = i % 7;
    const a = R.nz(-4, 4), b = R.nz(-6, 6);
    const eq = `y = ${lin(a, b)}`;
    const eqW = [`y = ${lin(-a, b)}`, `y = ${lin(a, -b)}`, `y = ${lin(b, a)}`].filter(v => v !== eq);
    if (k === 0) {
      const t = Math.floor(i / 7) % 2;
      if (t === 0) return Q({ tag: '変化の割合', q: `一次関数 ${eq} の変化の割合を答えなさい。`, a: N(a), ch: ndN(a, R, [b]), hint: '一次関数 y = ax + b の変化の割合はいつも a だよ…', exp: `変化の割合 = a = ${N(a)}` });
      const p = R.int(-3, 2), q = p + R.int(2, 5);
      return Q({ tag: '変化の割合', q: `一次関数 ${eq} で、x の値が ${N(p)} から ${N(q)} まで増加するときの y の増加量を求めなさい。`, a: N(a * (q - p)), ch: ndN(a * (q - p), R, [a, a * q + b]), hint: 'y の増加量 = 変化の割合 × x の増加量 だよ…', exp: `${N(a)} × ${q - p} = ${N(a * (q - p))}` });
    }
    if (k === 1) {
      const x1 = R.int(-4, 2), x2 = x1 + R.int(1, 4);
      return Q({ tag: '式を求める', q: `2点 (${N(x1)}, ${N(a * x1 + b)})、(${N(x2)}, ${N(a * x2 + b)}) を通る直線の式を求めなさい。`, a: eq, ch: eqW, hint: 'まず傾き =（y の増加量）÷（x の増加量）を求めよう…', exp: `傾き = ${N(a * (x2 - x1))} ÷ ${x2 - x1} = ${N(a)}。代入して切片 ${N(b)} → ${eq}` });
    }
    if (k === 2) {
      const p = R.nz(-4, 4);
      return Q({ tag: '式を求める', q: `傾きが ${N(a)} で、点 (${N(p)}, ${N(a * p + b)}) を通る直線の式を求めなさい。`, a: eq, ch: eqW, hint: 'y = ax + b の a に傾きを入れて、通る点を代入して b を求めよう…', exp: `${N(a * p + b)} = ${N(a)} × ${P(p)} + b → b = ${N(b)}` });
    }
    if (k === 3) {
      const aa = R.pick([1, 2, -1, -2, 3, -3]), bb = R.int(-3, 3);
      const e2 = `y = ${lin(aa, bb)}`;
      return Q({ tag: 'グラフの読み取り', q: '右の図の直線の式を求めなさい。', fig: { t: 'graph', r: [-5, 5, -5, 5], fns: [{ k: 'lin', a: aa, b: bb }] }, a: e2, ch: [`y = ${lin(-aa, bb)}`, `y = ${lin(aa, -bb)}`, `y = ${lin(bb || 1, aa)}`].filter(v => v !== e2), hint: 'y 軸との交点（切片）と、右に1進むと上下にいくつ動くか（傾き）を読もう…', exp: `切片 ${N(bb)}、傾き ${N(aa)} → ${e2}` });
    }
    if (k === 4) {
      let c = R.nz(-4, 4); if (c === a) c = -a;
      const x = R.int(-3, 3); const y = a * x + b; const d = y - c * x;
      return Q({ tag: '2直線の交点', cmp: 'xy', q: `2直線 y = ${lin(a, b)} と y = ${lin(c, d)} の交点の座標を求めなさい。`, a: `(${N(x)}, ${N(y)})`, acc: [`(${x},${y})`, `x=${x},y=${y}`], ch: [`(${N(y)}, ${N(x)})`, `(${N(-x)}, ${N(y)})`, `(${N(x)}, ${N(-y)})`].filter(v => v !== `(${N(x)}, ${N(y)})`), hint: '2つの式を連立方程式として解くと、交点の座標がわかるよ…', exp: `${lin(a, b)} = ${lin(c, d)} → x = ${N(x)}、y = ${N(y)}` });
    }
    if (k === 5) {
      return Q({ tag: '切片', q: `一次関数 ${eq} のグラフの切片を答えなさい。`, a: N(b), ch: ndN(b, R, [a, -b]), hint: 'y = ax + b の b が切片だよ…グラフと y 軸との交点の y 座標…', exp: `切片は ${N(b)}` });
    }
    const t = Math.floor(i / 7) % 3;
    if (t === 0) {
      const init = R.int(2, 10) * 5, rate = R.int(2, 6);
      return Q({ tag: '一次関数の利用', q: `水が ${init} L 入っている水そうに、毎分 ${rate} L ずつ水を入れます。x 分後の水の量を y L として、y を x の式で表しなさい。`, a: `y = ${rate}x + ${init}`, ch: [`y = ${init}x + ${rate}`, `y = ${rate}x ${MINUS} ${init}`, `y = ${rate + init}x`], hint: 'はじめの量 + 1分あたりに増える量 × 時間…', exp: `y = ${rate}x + ${init}` });
    }
    if (t === 1) {
      const L0 = R.int(10, 20), r = R.pick([0.5, 1, 2]);
      const tt = R.int(2, 5);
      const left = L0 - r * tt;
      return Q({ tag: '一次関数の利用', q: `長さ ${L0} cm の線香に火をつけると、毎分 ${r} cm ずつ短くなります。火をつけてから ${tt} 分後の線香の長さは何 cm ですか。`, a: left + 'cm', acc: [String(left)], ch: [L0 + r * tt, left - r, r * tt].filter(v => v !== left).map(v => v + 'cm'), hint: 'y = −(1分で短くなる長さ)x + はじめの長さ だよ…', exp: `y = −${r}x + ${L0} に x = ${tt} を代入して ${left} cm` });
    }
    const base = R.int(1, 4) * 500, per = R.int(1, 4) * 20, n = R.int(5, 20);
    return Q({ tag: '一次関数の利用', q: `ある携帯電話の料金は、基本料金 ${base} 円に、1分あたり ${per} 円の通話料が加わります。${n} 分通話したときの料金は何円ですか。`, a: (base + per * n) + '円', acc: [String(base + per * n)], ch: [base * n + per, per * n, base + per * (n + 1)].map(v => v + '円'), hint: 'y = (1分の料金)x + 基本料金 だよ…', exp: `${per} × ${n} + ${base} = ${base + per * n} 円` });
  };

  // ================= 2年 図形 =================
  function parQ(i, R) {
    const th = R.pick([40, 50, 55, 60, 65, 70, 110, 115, 120, 125, 130]);
    const pos = ['ur', 'ul', 'll', 'lr'];
    const val = p => (p === 'ur' || p === 'll') ? th : 180 - th;
    const kinds = [
      ['同位角', p => p],
      ['錯角', p => ({ lr: 'ul', ll: 'ur', ur: 'll', ul: 'lr' }[p])],
      ['同側内角', p => ({ lr: 'ur', ll: 'ul', ur: 'lr', ul: 'll' }[p])]
    ];
    const kd = kinds[Math.floor(i / 9) % 3];
    let gp = R.pick(pos);
    if (kd[0] !== '同位角') gp = R.pick(['lr', 'll']); // interior at top line (below ℓ)
    const xp = kd[1](gp);
    const xv = val(xp), gv = val(gp);
    return Q({ tag: '平行線と角', q: `右の図で ℓ ∥ m のとき、∠x の大きさを求めなさい。`, fig: { t: 'par', th, marks: [{ l: 0, pos: gp, label: gv + '°' }, { l: 1, pos: xp, label: 'x' }] }, a: xv + '°', acc: [String(xv)], ch: uniq([180 - xv, xv + 10, 90 - Math.abs(90 - xv) + 20].filter(v => v !== xv && v > 0)).map(v => v + '°'), hint: kd[0] === '同側内角' ? '平行線の同じ側の内角の和は 180° だよ…' : `平行線の${kd[0]}は等しいよ…`, exp: kd[0] === '同側内角' ? `${gv}° と x は和が 180° → x = ${xv}°` : `平行線の${kd[0]}は等しいので x = ${xv}°（${xv === gv ? '' : '一直線は 180° も使うよ'}）` });
  }
  const PROOFS = [
    { fig: { t: 'poly', P: { A: [130, 20], B: [30, 120], C: [130, 220], D: [230, 120] }, S: ['AB', 'BC', 'CD', 'DA', 'AC'], T: { AB: 1, AD: 1, BC: 2, DC: 2 } },
      text: '【証明】△ABC と △ADC において\n仮定より AB = AD …①、BC = DC …②\n（ア）は共通 …③\n①②③より、（イ）がそれぞれ等しいので △ABC ≡ △ADC',
      blanks: [['ア', 'AC', ['BD', 'AB', 'BC']], ['イ', '3組の辺', ['2組の辺とその間の角', '1組の辺とその両端の角', '2組の角']]] },
    { fig: { t: 'poly', P: { A: [30, 40], B: [230, 200], C: [30, 200], D: [230, 40], O: [130, 120] }, S: ['AB', 'CD'], T: { AO: 1, OB: 1, CO: 2, OD: 2 }, lp: { O: [0, -1] } },
      text: '【証明】△AOC と △BOD において\n仮定より AO = BO …①、CO = DO …②\n（ア）は等しいので ∠AOC = ∠BOD …③\n①②③より、（イ）がそれぞれ等しいので △AOC ≡ △BOD',
      blanks: [['ア', '対頂角', ['同位角', '錯角', '円周角']], ['イ', '2組の辺とその間の角', ['3組の辺', '1組の辺とその両端の角', '2組の角']]] },
    { fig: { t: 'poly', P: { A: [130, 20], B: [40, 200], C: [220, 200], D: [130, 200] }, S: ['AB', 'AC', 'BC', 'AD'], T: { AB: 1, AC: 1, BD: 2, DC: 2 } },
      text: '【証明】AB = AC の二等辺三角形 ABC で、D は BC の中点\n△ABD と △ACD において\nAB = AC（仮定）…①、BD = CD（仮定）…②\nAD は共通 …③\n①②③より（ア）がそれぞれ等しいので △ABD ≡ △ACD\n合同な図形の（イ）は等しいので ∠B = ∠C',
      blanks: [['ア', '3組の辺', ['2組の辺とその間の角', '1組の辺とその両端の角', '2組の角']], ['イ', '対応する角', ['対頂角', '同位角', '外角']]] },
    { fig: { t: 'poly', P: { A: [40, 40], B: [40, 200], C: [240, 200], D: [240, 40], O: [140, 120] }, S: ['AC', 'BD', 'AB', 'CD'], par: ['AB', 'DC'], lp: { O: [0, -1] } },
      text: '【証明】AB ∥ DC、AB = DC のとき、AC と BD の交点を O とする\n△ABO と △CDO において\nAB = CD（仮定）…①\nAB ∥ DC より（ア）は等しいので ∠BAO = ∠DCO …②、∠ABO = ∠CDO …③\n①②③より（イ）がそれぞれ等しいので △ABO ≡ △CDO',
      blanks: [['ア', '錯角', ['同位角', '対頂角', '内角']], ['イ', '1組の辺とその両端の角', ['3組の辺', '2組の辺とその間の角', '2組の角']]] },
    { fig: { t: 'poly', P: { A: [40, 40], B: [40, 200], C: [240, 200], D: [240, 40] }, S: ['AB', 'BC', 'CD', 'DA', 'BD'] },
      text: '【証明】平行四辺形 ABCD で、対角線 BD をひく\n△ABD と △CDB において\n平行四辺形の対辺は等しいので AB = CD …①、AD = CB …②\nBD は共通 …③\n①②③より（ア）がそれぞれ等しいので △ABD ≡ △CDB\nよって ∠A = ∠C。このように「平行四辺形の（イ）はそれぞれ等しい」ことがいえる',
      blanks: [['ア', '3組の辺', ['2組の辺とその間の角', '1組の辺とその両端の角', '2組の角']], ['イ', '対角', ['対辺の和', '対頂角', '外角']]] }
  ];
  U['m2-geo'] = function (i, R) {
    const k = i % 9;
    if (k === 0 || k === 1) return parQ(i, R);
    if (k === 2) {
      const a = R.int(20, 40), b = R.int(25, 50);
      return Q({ tag: '平行線と角', q: '右の図で ℓ ∥ m のとき、∠x の大きさを求めなさい。', fig: { t: 'wedge', a: a + '°', b: b + '°', x: 'x' }, a: (a + b) + '°', acc: [String(a + b)], ch: [180 - a - b, Math.abs(a - b) || a * 2, 2 * (a + b)].map(v => v + '°'), hint: '折れ曲がった点を通り ℓ に平行な線をひいてみよう…', exp: `錯角を使うと ∠x = ${a}° + ${b}° = ${a + b}°` });
    }
    if (k === 3) {
      const A = R.int(40, 80), B = R.int(30, 70);
      const t = Math.floor(i / 9) % 2;
      if (t === 0) return Q({ tag: '三角形の角', q: '右の図で、∠x の大きさを求めなさい。', fig: SG.fig.FIG.tri({ ang: { A: A + '°', B: B + '°', C: 'x' } }), a: (180 - A - B) + '°', acc: [String(180 - A - B)], ch: [A + B, 180 - A, 90 - B + 10].filter(v => v !== 180 - A - B).map(v => v + '°'), hint: '三角形の内角の和は 180° だよ…', exp: `180° − ${A}° − ${B}° = ${180 - A - B}°` });
      return Q({ tag: '三角形の角', q: '右の図で、∠x の大きさを求めなさい。（x は ∠C の外角）', fig: SG.fig.FIG.tri({ ang: { A: A + '°', B: B + '°' }, ext: 'x' }), a: (A + B) + '°', acc: [String(A + B)], ch: [180 - A - B, 180 - A, 180 - B].filter(v => v !== A + B).map(v => v + '°'), hint: '三角形の外角は、それととなり合わない2つの内角の和に等しいよ…', exp: `${A}° + ${B}° = ${A + B}°` });
    }
    if (k === 4) {
      const t = Math.floor(i / 9) % 4;
      const n = R.int(5, 12);
      if (t === 0) return Q({ tag: '多角形の角', q: `${n}角形の内角の和を求めなさい。`, a: (180 * (n - 2)) + '°', acc: [String(180 * (n - 2))], ch: [180 * n, 180 * (n - 1), 360 * (n - 2)].map(v => v + '°'), hint: 'n 角形は1つの頂点から対角線をひくと (n − 2) 個の三角形に分けられるよ…', exp: `180° × (${n} − 2) = ${180 * (n - 2)}°` });
      if (t === 1) { const m = R.pick([5, 6, 8, 9, 10, 12]); const v = 180 * (m - 2) / m; return Q({ tag: '多角形の角', q: `正${m}角形の1つの内角の大きさを求めなさい。`, a: v + '°', acc: [String(v)], ch: [360 / m, 180 - v + 10, v + 10].filter(x => x !== v).map(x => x + '°'), hint: '内角の和を求めて、角の数でわろう…または 180° − 1つの外角…', exp: `180° − 360° ÷ ${m} = ${v}°` }); }
      if (t === 2) { const m = R.pick([5, 6, 8, 9, 10, 12, 15, 18]); return Q({ tag: '多角形の角', q: `1つの外角が ${360 / m}° の正多角形は、正何角形ですか。`, a: `正${m}角形`, acc: [String(m)], ch: [`正${m + 1}角形`, `正${m - 1}角形`, `正${m * 2}角形`], hint: '多角形の外角の和はいつも 360° だよ…', exp: `360° ÷ ${360 / m}° = ${m}` }); }
      return Q({ tag: '多角形の角', q: `${n}角形の外角の和を求めなさい。`, a: '360°', acc: ['360'], ch: [180 * (n - 2), 180 * n, 180].map(v => v + '°'), hint: 'どんな多角形でも外角の和は同じだよ…', exp: '多角形の外角の和は常に 360°' });
    }
    if (k === 5) {
      const items = [
        ['AB = DE、BC = EF、CA = FD', '3組の辺がそれぞれ等しい'],
        ['AB = DE、BC = EF、∠B = ∠E', '2組の辺とその間の角がそれぞれ等しい'],
        ['BC = EF、∠B = ∠E、∠C = ∠F', '1組の辺とその両端の角がそれぞれ等しい'],
        ['AC = DF、∠A = ∠D、∠C = ∠F', '1組の辺とその両端の角がそれぞれ等しい'],
        ['AB = DE、AC = DF、∠A = ∠D', '2組の辺とその間の角がそれぞれ等しい'],
        ['AB = DE、BC = EF、∠C = ∠F', '合同とはいえない']
      ];
      const it = items[Math.floor(i / 9) % items.length];
      const all = ['3組の辺がそれぞれ等しい', '2組の辺とその間の角がそれぞれ等しい', '1組の辺とその両端の角がそれぞれ等しい', '合同とはいえない'];
      return Q({ tag: '三角形の合同条件', mode: 'choice', q: `△ABC と △DEF で、次のことがわかっています。\n${it[0]}\nこのとき使える合同条件はどれですか。`, a: it[1], ch: all.filter(v => v !== it[1]), hint: '「間の角」かどうか、「両端の角」かどうかをよく確認しよう…', exp: `${it[0]} → ${it[1]}` });
    }
    if (k === 6) {
      const n = Math.floor(i / 9);
      const pf = PROOFS[n % PROOFS.length]; const bl = pf.blanks[Math.floor(n / PROOFS.length) % pf.blanks.length];
      return Q({ tag: '合同の証明', mode: 'choice', q: `次の証明の（${bl[0]}）にあてはまるものを選びなさい。\n${pf.text}`, fig: pf.fig, a: bl[1], ch: bl[2], hint: '仮定・共通な辺・対頂角など、何が等しいかを確認しよう…', exp: `（${bl[0]}）は「${bl[1]}」` });
    }
    if (k === 7) {
      const t = Math.floor(i / 9) % 2;
      if (t === 0) { const A = R.pick([30, 40, 50, 36, 44, 70, 80, 100, 120]); const v = (180 - A) / 2; return Q({ tag: '二等辺三角形', q: `AB = AC の二等辺三角形 ABC で、∠A = ${A}° のとき、∠B の大きさを求めなさい。`, fig: SG.fig.FIG.tri({ shape: 'iso', ang: { A: A + '°', B: 'x' }, tick: { AB: 1, CA: 1 } }), a: v + '°', acc: [String(v)], ch: [180 - A, A, 90 - A / 2 + 10].filter(x => x !== v).map(x => x + '°'), hint: '二等辺三角形の底角は等しいよ…', exp: `(180° − ${A}°) ÷ 2 = ${v}°` }); }
      const B = R.pick([35, 40, 50, 55, 65, 70, 75]); const v = 180 - 2 * B;
      return Q({ tag: '二等辺三角形', q: `AB = AC の二等辺三角形 ABC で、∠B = ${B}° のとき、∠A の大きさを求めなさい。`, fig: SG.fig.FIG.tri({ shape: 'iso', ang: { B: B + '°', A: 'x' }, tick: { AB: 1, CA: 1 } }), a: v + '°', acc: [String(v)], ch: [180 - B, B, 90 - B].filter(x => x !== v && x > 0).map(x => x + '°'), hint: '∠B = ∠C だよ…', exp: `180° − ${B}° × 2 = ${v}°` });
    }
    const t = Math.floor(i / 9) % 3;
    if (t === 0) { const A = R.int(55, 125); return Q({ tag: '平行四辺形', q: `平行四辺形 ABCD で ∠A = ${A}° のとき、∠B の大きさを求めなさい。`, fig: { t: 'poly', P: { A: [70, 30], B: [30, 170], C: [230, 170], D: [270, 30] }, S: ['AB', 'BC', 'CD', 'DA'], A: [['A', 'D', 'B', A + '°'], ['B', 'A', 'C', 'x']] }, a: (180 - A) + '°', acc: [String(180 - A)], ch: [A, 360 - A, 90].filter(x => x !== 180 - A).map(x => x + '°'), hint: '平行四辺形のとなり合う角の和は 180° だよ…', exp: `180° − ${A}° = ${180 - A}°` }); }
    const items = [
      ['平行四辺形の対角線は、それぞれの（　）で交わる。', '中点', ['頂点', '垂直', '直角']],
      ['ひし形の対角線は（　）に交わる。', '垂直', ['平行', '同じ長さで', '中点で交わらず']],
      ['長方形の対角線は（　）。', '長さが等しい', ['垂直に交わる', '平行である', '長さが異なる']],
      ['2組の対辺がそれぞれ平行な四角形を（　）という。', '平行四辺形', ['台形', 'ひし形', '正方形']],
      ['1組の対辺が平行で、その長さが等しい四角形は（　）である。', '平行四辺形', ['台形', '長方形', 'ひし形']],
      ['4つの角がすべて等しい四角形を（　）という。', '長方形', ['ひし形', '台形', '平行四辺形']],
      ['底辺が共通で、高さが等しい三角形どうしは（　）が等しい。', '面積', ['周の長さ', '角の大きさ', '形']]
    ];
    const it = items[(Math.floor(i / 27) + t) % items.length];
    return Q({ tag: '平行四辺形', mode: R.chance(0.6) ? 'choice' : 'any', inp: 'ja', q: `（　）にあてはまることばを答えなさい。\n${it[0]}`, a: it[1], ch: it[2], hint: '四角形の定義と性質を思い出そう…', exp: it[0].replace('（　）', `【${it[1]}】`) });
  };

  // ================= 2年 データ（箱ひげ図・確率）=================
  function quart(s) {
    const n = s.length, h = Math.floor(n / 2);
    const lowH = s.slice(0, h), upH = s.slice(n % 2 ? h + 1 : h);
    const med = a => (a.length % 2 ? a[(a.length - 1) / 2] : (a[a.length / 2 - 1] + a[a.length / 2]) / 2);
    return { q1: med(lowH), q2: med(s), q3: med(upH), min: s[0], max: s[n - 1] };
  }
  U['m2-data'] = function (i, R) {
    const k = i % 6;
    if (k === 0 || k === 1) {
      const n = R.pick([7, 8, 9, 10, 11]);
      const s = Array.from({ length: n }, () => R.int(1, 30)).sort((a, b) => a - b);
      const qq = quart(s);
      const t = (Math.floor(i / 6) + k) % 4;
      const head = `次のデータは、${n} 人の生徒が1か月に読んだ本の冊数を小さい順に並べたものです。\n${s.join('、')}\n`;
      const fmtv = v => String(v);
      if (t === 0) return Q({ tag: '四分位数', q: head + '第1四分位数を求めなさい。', a: fmtv(qq.q1), ch: uniq([qq.q2, qq.q3, qq.q1 + 1, s[1]].map(fmtv)).filter(v => v !== fmtv(qq.q1)), hint: '中央値で前半と後半に分けて、前半の中央値を求めよう…', exp: `前半 ${s.slice(0, Math.floor(n / 2)).join('、')} の中央値 → ${qq.q1}` });
      if (t === 1) return Q({ tag: '四分位数', q: head + '第3四分位数を求めなさい。', a: fmtv(qq.q3), ch: uniq([qq.q2, qq.q1, qq.q3 + 1, s[n - 2]].map(fmtv)).filter(v => v !== fmtv(qq.q3)), hint: '後半のデータの中央値だよ…', exp: `後半の中央値 → ${qq.q3}` });
      if (t === 2) return Q({ tag: '四分位数', q: head + '第2四分位数（中央値）を求めなさい。', a: fmtv(qq.q2), ch: uniq([qq.q1, qq.q3, qq.q2 + 1, +(s.reduce((a, b) => a + b, 0) / n).toFixed(1)].map(fmtv)).filter(v => v !== fmtv(qq.q2)), hint: 'データ全体の真ん中の値だよ…', exp: `中央値は ${qq.q2}` });
      const iqr = qq.q3 - qq.q1;
      return Q({ tag: '四分位範囲', q: head + '四分位範囲を求めなさい。', a: fmtv(iqr), ch: uniq([qq.max - qq.min, qq.q3 - qq.q2, iqr + 1].map(fmtv)).filter(v => v !== fmtv(iqr)), hint: '四分位範囲 = 第3四分位数 − 第1四分位数 だよ…', exp: `${qq.q3} − ${qq.q1} = ${iqr}` });
    }
    if (k === 2) {
      const min = R.int(1, 4) * 5, q1 = min + R.int(1, 3) * 5, q2 = q1 + R.int(1, 3) * 5, q3 = q2 + R.int(1, 3) * 5, max = q3 + R.int(1, 4) * 5;
      const fig = { t: 'box', min, q1, q2, q3, max, lo: 0, hi: Math.ceil((max + 5) / 10) * 10, step: 10, unit: '(点)' };
      const t = Math.floor(i / 6) % 4;
      const items = [
        ['範囲', max - min, '範囲 = 最大値 − 最小値（ひげの端から端）…'],
        ['四分位範囲', q3 - q1, '箱の長さが四分位範囲だよ…'],
        ['中央値', q2, '箱の中の線が中央値だよ…'],
        ['第1四分位数', q1, '箱の左端が第1四分位数だよ…']
      ];
      const it = items[t];
      return Q({ tag: '箱ひげ図の読み取り', q: `右の箱ひげ図は、あるクラスの小テストの得点を表したものです。${it[0]}を求めなさい。`, fig, a: it[1] + '点', acc: [String(it[1])], ch: uniq([max - min, q3 - q1, q2, q1, q3].filter(v => v !== it[1])).slice(0, 3).map(v => v + '点'), hint: it[2], exp: `最小値 ${min}、第1四分位数 ${q1}、中央値 ${q2}、第3四分位数 ${q3}、最大値 ${max} → ${it[0]} = ${it[1]}点` });
    }
    const fr = (n, d) => fd(n, d);
    const facc = (n, d) => [fa(n, d)];
    const fch = (n, d, alts) => uniq(alts.map(([a, b]) => fd(a, b))).filter(v => v !== fd(n, d));
    if (k === 3) {
      const t = Math.floor(i / 6) % 6;
      if (t === 0) { const s = R.int(4, 10); let c = 0; for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) if (a + b === s) c++; return Q({ tag: '確率（さいころ）', q: `大小2つのさいころを同時に投げるとき、出る目の数の和が ${s} になる確率を求めなさい。`, a: fr(c, 36), acc: facc(c, 36), ch: fch(c, 36, [[c + 1, 36], [c, 12], [1, s], [c, 6]]), hint: '目の出方は全部で 6 × 6 = 36 通り。表をかいて数えてみよう…', exp: `和が ${s} になるのは ${c} 通り → ${c}/36 = ${fa(c, 36)}` }); }
      if (t === 1) return Q({ tag: '確率（さいころ）', q: '大小2つのさいころを同時に投げるとき、同じ目が出る確率を求めなさい。', a: fr(6, 36), acc: facc(6, 36), ch: fch(6, 36, [[1, 36], [1, 12], [1, 3]]), hint: '(1,1)、(2,2)… と数えてみよう…', exp: '6 通り → 6/36 = 1/6' });
      if (t === 2) { let c = 0; for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) if ((a * b) % 2 === 0) c++; return Q({ tag: '確率（さいころ）', q: '大小2つのさいころを同時に投げるとき、出る目の数の積が偶数になる確率を求めなさい。', a: fr(c, 36), acc: facc(c, 36), ch: fch(c, 36, [[1, 2], [1, 4], [2, 3]]), hint: '積が奇数になるのは、両方とも奇数のときだけ…そこから考えよう…', exp: '奇数×奇数 = 9 通り → 偶数は 36 − 9 = 27 通り → 3/4' }); }
      if (t === 3) { const m = R.pick([2, 3]); return Q({ tag: '確率（さいころ）', q: `1つのさいころを投げるとき、${m} の倍数の目が出る確率を求めなさい。`, a: fr(6 / m, 6), acc: facc(6 / m, 6), ch: fch(6 / m, 6, [[1, 6], [1, m === 2 ? 3 : 2], [2, 3]]), hint: '1〜6 の中に ' + m + ' の倍数はいくつある？', exp: `${6 / m} 通り → ${fa(6 / m, 6)}` }); }
      if (t === 4) { const s = R.int(9, 11); let c = 0; for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) if (a + b >= s) c++; return Q({ tag: '確率（さいころ）', q: `大小2つのさいころを同時に投げるとき、出る目の数の和が ${s} 以上になる確率を求めなさい。`, a: fr(c, 36), acc: facc(c, 36), ch: fch(c, 36, [[c - 1, 36], [c + 2, 36], [1, 6]]), hint: '和が ' + s + '、' + (s + 1) + '…となる場合を全部数えよう…', exp: `${c} 通り → ${fa(c, 36)}` }); }
      return Q({ tag: '確率（さいころ）', q: '大小2つのさいころを同時に投げるとき、少なくとも1つは 1 の目が出る確率を求めなさい。', a: fr(11, 36), acc: facc(11, 36), ch: fch(11, 36, [[1, 6], [1, 3], [12, 36], [25, 36]]), hint: '「少なくとも」は (1 − どちらも1が出ない確率) で考えよう…', exp: '1 − 25/36 = 11/36' });
    }
    if (k === 4) {
      const t = Math.floor(i / 6) % 5;
      const items = [
        ['2枚の硬貨を同時に投げるとき、2枚とも表が出る確率', 1, 4, [[1, 2], [1, 3], [3, 4]], '表表・表裏・裏表・裏裏の4通りだよ…'],
        ['2枚の硬貨を同時に投げるとき、1枚が表で1枚が裏になる確率', 2, 4, [[1, 4], [1, 3], [3, 4]], '表裏と裏表は別の出方だよ…'],
        ['3枚の硬貨を同時に投げるとき、3枚とも裏が出る確率', 1, 8, [[1, 3], [1, 6], [3, 8]], '出方は 2 × 2 × 2 = 8 通り…'],
        ['3枚の硬貨を同時に投げるとき、少なくとも1枚は表が出る確率', 7, 8, [[1, 8], [3, 4], [1, 2]], '1 − (3枚とも裏の確率) で考えよう…'],
        ['3枚の硬貨を同時に投げるとき、ちょうど2枚が表になる確率', 3, 8, [[1, 4], [2, 3], [1, 2]], '樹形図をかいて数えてみよう…']
      ];
      const it = items[t];
      return Q({ tag: '確率（硬貨）', q: it[0] + 'を求めなさい。', a: fr(it[1], it[2]), acc: facc(it[1], it[2]), ch: fch(it[1], it[2], it[3]), hint: it[4], exp: `${it[1]}/${it[2]} = ${fa(it[1], it[2])}` });
    }
    const t = Math.floor(i / 6) % 5;
    const r = R.int(2, 5), w = R.int(1, 4), n = r + w;
    if (t === 0) return Q({ tag: '確率（玉・カード）', q: `袋の中に赤玉が ${r} 個、白玉が ${w} 個入っています。この中から1個取り出すとき、赤玉が出る確率を求めなさい。`, fig: { t: 'balls', r, w }, a: fr(r, n), acc: facc(r, n), ch: fch(r, n, [[w, n], [r, w], [1, n]]), hint: '全部で何個ある？そのうち赤玉は何個？', exp: `${r}/${n} = ${fa(r, n)}` });
    if (t === 1) { const tot = n * (n - 1) / 2, rr = r * (r - 1) / 2; return Q({ tag: '確率（玉・カード）', q: `袋の中に赤玉が ${r} 個、白玉が ${w} 個入っています。同時に2個取り出すとき、2個とも赤玉である確率を求めなさい。`, fig: { t: 'balls', r, w }, a: fr(rr, tot), acc: facc(rr, tot), ch: fch(rr, tot, [[r, n], [rr + 1, tot], [r * r, n * n]]), hint: '玉に番号をつけて、2個の組み合わせを全部数えよう…', exp: `組み合わせは全部で ${tot} 通り、赤赤は ${rr} 通り → ${fa(rr, tot)}` }); }
    if (t === 2) { const tot = n * (n - 1) / 2, rw = r * w; return Q({ tag: '確率（玉・カード）', q: `袋の中に赤玉が ${r} 個、白玉が ${w} 個入っています。同時に2個取り出すとき、赤玉と白玉が1個ずつである確率を求めなさい。`, fig: { t: 'balls', r, w }, a: fr(rw, tot), acc: facc(rw, tot), ch: fch(rw, tot, [[1, 2], [rw, n * n], [r, n]]), hint: '赤の選び方 × 白の選び方 で数えられるよ…', exp: `${r} × ${w} = ${rw} 通り、全部で ${tot} 通り → ${fa(rw, tot)}` }); }
    if (t === 3) { const m = R.int(5, 10), d = R.pick([2, 3]); const c = Math.floor(m / d); return Q({ tag: '確率（玉・カード）', q: `1 から ${m} までの数が書かれた ${m} 枚のカードから1枚引くとき、${d} の倍数のカードを引く確率を求めなさい。`, a: fr(c, m), acc: facc(c, m), ch: fch(c, m, [[c + 1, m], [1, d], [c, m + 1]]), hint: `1〜${m} の中の ${d} の倍数を数えよう…`, exp: `${c} 枚 → ${fa(c, m)}` }); }
    const cards = R.int(3, 4); const tot = cards * (cards - 1);
    let even = 0; for (let a = 1; a <= cards; a++) for (let b = 1; b <= cards; b++) if (a !== b && b % 2 === 0) even++;
    return Q({ tag: '確率（玉・カード）', q: `1 から ${cards} までの数字が書かれた ${cards} 枚のカードから続けて2枚引き、1枚目を十の位、2枚目を一の位として2けたの整数をつくります。その整数が偶数になる確率を求めなさい。`, a: fr(even, tot), acc: facc(even, tot), ch: fch(even, tot, [[1, 3], [1, 4], [2, 3]]).concat([fd(even + 1, tot)]), hint: '一の位が偶数なら偶数だよ…できる整数をすべて書き出そう…', exp: `全部で ${tot} 通り、偶数は ${even} 通り → ${fa(even, tot)}` });
  };

  // ================= 3年 数と式（展開・因数分解）=================
  const fx = (a) => (a === 0 ? '' : (a < 0 ? ' ' + MINUS + ' ' + (-a) : ' + ' + a));
  const fac = (a, b) => `(x${fx(a)})(x${fx(b)})`;
  const facAcc = (a, b, pre) => uniq([`${pre || ''}(x${a < 0 ? a : '+' + a})(x${b < 0 ? b : '+' + b})`, `${pre || ''}(x${b < 0 ? b : '+' + b})(x${a < 0 ? a : '+' + a})`]);
  const quadStr = (p, q, lead) => ex([[lead || 1, 'x' + SQ], [p, 'x'], [q, '']]);
  U['m3-fac'] = function (i, R) {
    const k = i % 7;
    const a = R.nz(-7, 7); let b = R.nz(-7, 7);
    if (k === 0) {
      const t = Math.floor(i / 7) % 3;
      if (t === 0) { const q = fac(a, b); const ans = quadStr(a + b, a * b); return Q({ tag: '乗法公式による展開', q: '次の式を展開しなさい。\n' + q, a: ans, ch: uniq([quadStr(a * b, a + b), quadStr(a - b, a * b), quadStr(a + b, -a * b)]).filter(v => v !== ans), hint: '(x + a)(x + b) = x² + (a + b)x + ab だよ…', exp: `x² + (${N(a)} + ${P(b)})x + ${P(a)} × ${P(b)} = ${ans}` }); }
      if (t === 1) { const ans = quadStr(2 * a, a * a); return Q({ tag: '乗法公式による展開', q: `次の式を展開しなさい。\n(x${fx(a)})${SQ}`, a: ans, ch: uniq([quadStr(0, a * a), quadStr(a, a * a), quadStr(2 * a, 2 * a)]).filter(v => v !== ans), hint: '(x + a)² = x² + 2ax + a² だよ…真ん中の項を忘れずに…', exp: `x² + 2 × ${P(a)} × x + ${P(a)}² = ${ans}` }); }
      const A = Math.abs(a); const ans = quadStr(0, -A * A); return Q({ tag: '乗法公式による展開', q: `次の式を展開しなさい。\n(x + ${A})(x ${MINUS} ${A})`, a: ans, ch: uniq([quadStr(0, A * A), quadStr(-2 * A, -A * A), quadStr(2 * A, A * A)]).filter(v => v !== ans), hint: '(x + a)(x − a) = x² − a² だよ…', exp: `x² − ${A}² = ${ans}` });
    }
    if (k === 1 || k === 2) {
      if (a === -b) b = b + 1 || 2;
      const q = quadStr(a + b, a * b);
      return Q({ tag: '因数分解（公式）', q: '次の式を因数分解しなさい。\n' + q, a: fac(a, b), acc: facAcc(a, b), ch: uniq([fac(-a, -b), fac(a, -b), fac(a + b, 1)]).filter(v => v !== fac(a, b)), hint: `かけて ${N(a * b)}、たして ${N(a + b)} になる2つの数を探そう…`, exp: `${N(a)} と ${N(b)} → ${fac(a, b)}` });
    }
    if (k === 3) {
      const t = Math.floor(i / 7) % 2; const A = Math.abs(a);
      if (t === 0) { const s = R.sign() * A; const q = quadStr(2 * s, s * s); const ans = `(x${fx(s)})${SQ}`; return Q({ tag: '因数分解（公式）', q: '次の式を因数分解しなさい。\n' + q, a: ans, acc: [`(x${s < 0 ? s : '+' + s})^2`], ch: [`(x${fx(-s)})${SQ}`, `(x${fx(s)})(x${fx(-s)})`, `(x${fx(2 * s)})${SQ}`], hint: 'x² + 2ax + a² = (x + a)² の形になっていないかな…', exp: `${s * s} = ${P(s)}²、${N(2 * s)} = 2 × ${P(s)} → ${ans}` }); }
      const q = quadStr(0, -A * A); return Q({ tag: '因数分解（公式）', q: '次の式を因数分解しなさい。\n' + q, a: fac(A, -A), acc: facAcc(A, -A), ch: [`(x ${MINUS} ${A})${SQ}`, `(x + ${A})${SQ}`, `(x + ${A * A})(x ${MINUS} 1)`], hint: 'x² − a² = (x + a)(x − a) だよ…', exp: `${A * A} = ${A}² → ${fac(A, -A)}` });
    }
    if (k === 4) {
      const m = R.int(2, 5); const t = Math.floor(i / 7) % 3;
      if (t === 0) { const c = R.nz(-6, 6); const q = ex([[m, 'x' + SQ], [m * c, 'x']]); const ans = `${m}x(x${fx(c)})`; return Q({ tag: '因数分解（共通因数）', q: '次の式を因数分解しなさい。\n' + q, a: ans, acc: [`${m}x(x${c < 0 ? c : '+' + c})`], ch: [`x(${m}x${fx(m * c)})`, `${m}(x${SQ}${fx(c)}x)`, `${m}x(x${fx(-c)})`], hint: 'すべての項に共通な因数をくくり出そう…数も文字も最大限に…', exp: `共通因数 ${m}x をくくり出して ${ans}` }); }
      if (b === -a) b += 1;
      const q = ex([[m, 'x' + SQ], [m * (a + b), 'x'], [m * a * b, '']]);
      const ans = `${m}${fac(a, b)}`;
      return Q({ tag: '因数分解（いろいろ）', q: '次の式を因数分解しなさい。\n' + q, a: ans, acc: facAcc(a, b, String(m)), ch: uniq([fac(a, b), `${m}${fac(-a, -b)}`, `${m}(x${SQ}${fx(a + b)}x${fx(a * b)})`]).filter(v => v !== ans), hint: 'まず共通因数をくくり出してから、公式を使おう…', exp: `${m}(${quadStr(a + b, a * b)}) = ${ans}` });
    }
    if (k === 5) {
      const t = Math.floor(i / 7) % 5;
      const sqs = [[2, 3], [2, 5], [3, 2], [2, 2], [3, 3], [4, 2], [5, 2], [2, 7], [3, 5], [4, 3], [2, 6], [5, 3]];
      const [p, r] = sqs[Math.floor(i / 35) % sqs.length];
      if (t === 0) { const n = p * p * r; const ans = `${p}√${r}`; return Q({ tag: '平方根の計算', q: `√${n} を a√b の形に表しなさい。`, a: ans, ch: [`${r}√${p}`, `${p * p}√${r}`, `${p}√${r * 2}`], hint: '根号の中を「平方数 × ほかの数」に分けよう…', exp: `√${n} = √(${p * p} × ${r}) = ${ans}` }); }
      if (t === 1) { const m = R.int(1, 3), n2 = R.int(1, 3) + m; const ans = `${(m + n2)}√${r}`; return Q({ tag: '平方根の計算', q: `次の計算をしなさい。\n√${m * m * r} + √${n2 * n2 * r}`, a: ans, ch: [`√${m * m * r + n2 * n2 * r}`, `${m * n2}√${r}`, `${m + n2}√${r * 2}`], hint: 'それぞれを a√b の形にしてから、同じ √ どうしをまとめよう…', exp: `${m === 1 ? '' : m}√${r} + ${n2}√${r} = ${ans}` }); }
      if (t === 2) { const x = R.pick([2, 3, 5, 6]), y = R.pick([3, 6, 10, 12, 15]); const s = sqrtStr(x * y); return Q({ tag: '平方根の計算', q: `次の計算をしなさい。\n√${x} × √${y}`, a: s, ch: uniq([`√${x + y}`, `${x}√${y}`, sqrtStr(x * y * 2), `√${x * y}`]).filter(v => v !== s), hint: '√a × √b = √ab。答えは簡単な形にしよう…', exp: `√${x * y} = ${s}` }); }
      if (t === 3) { const m = R.pick([2, 3, 4, 6]) * r; const ans = (m / r === 1 ? '' : m / r) + '√' + r; return Q({ tag: '平方根の計算', q: `次の数の分母を有理化しなさい。\n⟦${m}|√${r}⟧`, a: ans, ch: [`${m}√${r}`, `⟦√${r}|${m}⟧`, `${m * r}√${r}`], hint: '分母と分子に同じ √ をかけよう…', exp: `⟦${m}√${r}|${r}⟧ = ${ans}` }); }
      const v = R.int(2, 9); return Q({ tag: '平方根の計算', q: `${v * v} の平方根を答えなさい。`, a: `±${v}`, acc: [`±${v}`, `${v},-${v}`], cmp: 'set', ch: [String(v), `${MINUS}${v}`, `±${v * v}`], hint: '2乗すると ' + v * v + ' になる数は、プラスとマイナスの2つあるよ…', exp: `${v}² = ${v * v}、(−${v})² = ${v * v} → ±${v}` });
    }
    const t = Math.floor(i / 7) % 3;
    if (t === 0) { const n = R.pick([99, 101, 98, 102, 49, 51]); const base = n > 90 ? 100 : 50; const d = n - base; const v = n * n; return Q({ tag: '式の計算の利用', q: `乗法公式を利用して ${n}${SQ} を計算しなさい。`, a: String(v), ch: ndN(v, R, [base * base + d * d, v + 100]), hint: `${n} = ${base} ${d < 0 ? '−' : '+'} ${Math.abs(d)} と考えて (a + b)² を使おう…`, exp: `(${base} ${d < 0 ? MINUS : '+'} ${Math.abs(d)})² = ${base * base} ${d < 0 ? MINUS : '+'} ${Math.abs(2 * base * d)} + ${d * d} = ${v}` }); }
    if (t === 1) { const m = R.pick([51, 52, 53, 63, 75]), n = 100 - m; const v = m * m - n * n; return Q({ tag: '式の計算の利用', q: `因数分解を利用して ${m}${SQ} ${MINUS} ${n}${SQ} を計算しなさい。`, a: String(v), ch: ndN(v, R, [(m - n) * (m - n), m - n]), hint: 'a² − b² = (a + b)(a − b) を使おう…', exp: `(${m} + ${n})(${m} − ${n}) = 100 × ${m - n} = ${v}` }); }
    const x = R.pick([97, 98, 96, 48, 47]); const c = (x > 90 ? 100 : 50) - x; const v = (x + c) * (x + c);
    return Q({ tag: '式の計算の利用', q: `x = ${x} のとき、x${SQ} + ${2 * c}x + ${c * c} の値を求めなさい。`, a: String(v), ch: ndN(v, R, [x * x, v + c]), hint: 'まず因数分解すると計算が楽になるよ…', exp: `(x + ${c})² = (${x} + ${c})² = ${v}` });
  };

  // ================= 3年 関数 y = ax² =================
  U['m3-quad'] = function (i, R) {
    const k = i % 6;
    const aList = [1, 2, 3, -1, -2, -3, 0.5, -0.5];
    const a = R.pick(aList);
    const aS = v => (Number.isInteger(v) ? (v === 1 ? '' : v === -1 ? MINUS : N(v)) : (v < 0 ? MINUS : '') + '⟦1|2⟧');
    const eq = v => `y = ${aS(v)}x${SQ}`;
    const eqAcc = v => (Number.isInteger(v) ? [`y=${v === 1 ? '' : v === -1 ? '-' : v}x^2`] : [`y=${v < 0 ? '-' : ''}1/2x^2`, `y=${v < 0 ? '-' : ''}x^2/2`, `y=${v}x^2`, `y=${v < 0 ? '-' : ''}(1/2)x^2`]);
    if (k === 0) {
      const x = R.nz(-4, 4) * (Number.isInteger(a) ? 1 : 2); const y = a * x * x;
      return Q({ tag: '式を求める', q: `y は x の2乗に比例し、x = ${N(x)} のとき y = ${N(y)} です。y を x の式で表しなさい。`, a: eq(a), acc: eqAcc(a), ch: uniq([eq(-a), eq(a * 2), `y = ${N(y / x)}x`]).filter(v => v !== eq(a)), hint: 'y = ax² に x と y を代入して a を求めよう…', exp: `${N(y)} = a × ${P(x)}² → a = ${Number.isInteger(a) ? N(a) : (a < 0 ? '−' : '') + '1/2'}` });
    }
    if (k === 1) {
      const A = R.nz(-3, 3), x = R.nz(-5, 5); const y = A * x * x;
      return Q({ tag: '値を求める', q: `関数 y = ${aS(A)}x${SQ} で、x = ${N(x)} のときの y の値を求めなさい。`, a: N(y), ch: ndN(y, R, [-y, A * x * 2, A * x]), hint: '負の数を代入するときはかっこをつけて2乗しよう…', exp: `${A === 1 ? '' : N(A) + ' × '}${P(x)}² = ${N(y)}` });
    }
    if (k === 2) {
      const A = R.pick([1, 2, -1, -2]); const p = R.int(-4, -1), q = R.int(1, 4);
      const mx = Math.max(p * p, q * q) * A;
      const lo = A > 0 ? 0 : mx, hi = A > 0 ? mx : 0;
      const ans = `${N(lo)} ≦ y ≦ ${N(hi)}`;
      const w1 = A > 0 ? `${N(A * p * p)} ≦ y ≦ ${N(A * q * q)}` : `${N(A * q * q)} ≦ y ≦ ${N(A * p * p)}`;
      return Q({ tag: '変域', q: `関数 y = ${aS(A)}x${SQ} で、x の変域が ${N(p)} ≦ x ≦ ${N(q)} のとき、y の変域を求めなさい。`, fig: { t: 'graph', r: [-5, 5, A > 0 ? -2 : -16, A > 0 ? 16 : 2], fns: [{ k: 'quad', a: A }], lab: 5, step: 1 }, a: ans, acc: [`${lo}<=y<=${hi}`], ch: uniq([w1, `${N(A * p * p)} ≦ y ≦ ${N(A * q * q)}`.replace(/^(.*)$/, '$1'), `${N(lo)} ≦ y ≦ ${N(hi * 2 || -1)}`]).filter(v => v !== ans), hint: 'x の変域に 0 がふくまれるときは、y = 0 が最小（または最大）になるよ…グラフで確かめよう…', exp: `x = 0 のとき y = 0、x = ${Math.abs(p) > q ? N(p) : q} のとき y = ${N(mx)} → ${ans}` });
    }
    if (k === 3) {
      const A = R.nz(-3, 3), p = R.int(-3, 3); const q = p + R.int(1, 4);
      const v = A * (p + q);
      return Q({ tag: '変化の割合', q: `関数 y = ${aS(A)}x${SQ} で、x の値が ${N(p)} から ${N(q)} まで増加するときの変化の割合を求めなさい。`, a: N(v), ch: ndN(v, R, [A * (q * q - p * p), A * (q - p)]), hint: '変化の割合 = (y の増加量) ÷ (x の増加量) …y = ax² では一定ではないよ…', exp: `(${N(A * q * q)} − ${P(A * p * p)}) ÷ (${N(q)} − ${P(p)}) = ${N(v)}` });
    }
    if (k === 4) {
      const A = R.pick([1, 2, -1, -2, 0.5, -0.5]);
      const px = Number.isInteger(A) ? R.pick([1, 2, -1, -2]) : R.pick([2, -2, 4]);
      const py = A * px * px;
      return Q({ tag: 'グラフ', q: '右の図の放物線は、関数 y = ax² のグラフです。a の値を求めなさい。', fig: { t: 'graph', r: [-5, 5, A > 0 ? -2 : -9, A > 0 ? 9 : 2], fns: [{ k: 'quad', a: A }], pts: [{ x: px, y: py, n: `(${N(px)}, ${N(py)})` }] }, a: Number.isInteger(A) ? N(A) : (A < 0 ? MINUS : '') + '⟦1|2⟧', acc: [Number.isInteger(A) ? String(A) : (A < 0 ? '-1/2' : '1/2'), String(A)], ch: uniq([N(-A === Math.trunc(-A) ? -A : -A), N(A * 2), N(py)]).map(String).filter(v => v !== N(A)), hint: 'グラフが通る点の座標を y = ax² に代入しよう…', exp: `${N(py)} = a × ${P(px)}² → a = ${A}` });
    }
    const t = Math.floor(i / 6) % 3;
    if (t === 0) { const s = R.int(2, 6); return Q({ tag: '関数 y = ax² の利用', q: `物を落とすとき、落ち始めてから x 秒間に落ちる距離を y m とすると、y = 5x² という関係があります。${s} 秒間に落ちる距離を求めなさい。`, a: (5 * s * s) + 'm', acc: [String(5 * s * s)], ch: [10 * s, 5 * s, 25 * s].map(v => v + 'm'), hint: 'x = ' + s + ' を代入しよう…', exp: `5 × ${s}² = ${5 * s * s} m` }); }
    if (t === 1) { const items = [['グラフは原点を通る', '正しい'], ['a > 0 のとき、グラフは下に開いている', '正しくない'], ['グラフは y 軸について対称である', '正しい'], ['a の絶対値が大きいほど、グラフの開き方は大きい', '正しくない'], ['a < 0 のとき、x = 0 で y は最大値 0 をとる', '正しい'], ['y = ax² と y = −ax² のグラフは x 軸について対称である', '正しい']]; const it = items[Math.floor(i / 18) % items.length]; return Q({ tag: 'グラフ', mode: 'choice', q: `関数 y = ax² のグラフについて、次の文は正しいですか。\n「${it[0]}」`, a: it[1], ch: [it[1] === '正しい' ? '正しくない' : '正しい'], hint: 'グラフの形（放物線）を思い出そう…', exp: `「${it[0]}」は${it[1]}` }); }
    const sp = R.pick([2, 3, 4]); const tt = R.pick([2, 3, 5]);
    return Q({ tag: '関数 y = ax² の利用', q: `ボールが斜面を転がるとき、転がり始めてから x 秒間に転がる距離を y m とすると、y = ${sp}x² という関係があります。${tt} 秒後から ${tt + 1} 秒後までの平均の速さ（m/秒）を求めなさい。`, a: String(sp * (2 * tt + 1)), acc: [String(sp * (2 * tt + 1))], ch: ndN(sp * (2 * tt + 1), R, [sp * tt * 2, sp * (tt + 1) * (tt + 1)]), hint: '平均の速さ = 変化の割合 だよ…', exp: `${sp}(${tt} + ${tt + 1}) = ${sp * (2 * tt + 1)} m/秒` });
  };

  // ================= 3年 二次方程式 =================
  U['m3-qeq'] = function (i, R) {
    const k = i % 6;
    if (k === 0) {
      const t = Math.floor(i / 6) % 3;
      if (t === 0) { const v = R.int(2, 9); return Q({ tag: '平方根の考えで解く', cmp: 'set', q: `次の方程式を解きなさい。\nx${SQ} = ${v * v}`, a: `x = ±${v}`, acc: [`x=±${v}`], ch: [`x = ${v}`, `x = ±${v * v}`, `x = ${v * v / 2}`], hint: '2乗して ' + v * v + ' になる数は2つあるよ…', exp: `x = ±√${v * v} = ±${v}` }); }
      if (t === 1) { const n = R.pick([2, 3, 5, 6, 7, 8, 12, 18, 20, 27]); const s = sqrtStr(n); const c = R.int(2, 3); return Q({ tag: '平方根の考えで解く', cmp: 'set', q: `次の方程式を解きなさい。\n${c}x${SQ} = ${c * n}`, a: `x = ±${s}`, acc: [`x=±${s}`], ch: [`x = ±${n}`, `x = ${s}`, `x = ±${sqrtStr(c * n)}`].filter(v => v !== `x = ±${s}`), hint: '両辺を ' + c + ' でわってから平方根を考えよう…', exp: `x² = ${n} → x = ±${s}` }); }
      const p = R.nz(-5, 5), v = R.int(1, 5); const r1 = -p + v, r2 = -p - v;
      return Q({ tag: '平方根の考えで解く', cmp: 'set', q: `次の方程式を解きなさい。\n(x${fx(p)})${SQ} = ${v * v}`, a: `x = ${N(r1)}, ${N(r2)}`, acc: [`x=${r1},${r2}`], ch: [`x = ${N(p + v)}, ${N(p - v)}`, `x = ±${v}`, `x = ${N(r1)}`], hint: 'x + a = ±b として考えよう…', exp: `x ${p < 0 ? '−' : '+'} ${Math.abs(p)} = ±${v} → x = ${N(r1)}, ${N(r2)}` });
    }
    if (k === 1 || k === 2) {
      let a = R.nz(-8, 8), b = R.nz(-8, 8); if (a === b) b = -a || 1;
      const q = quadStr(-(a + b), a * b) + ' = 0';
      const ans = `x = ${N(a)}, ${N(b)}`;
      return Q({ tag: '因数分解で解く', cmp: 'set', q: '次の方程式を解きなさい。\n' + q, a: ans, acc: [`x=${a},${b}`], ch: [`x = ${N(-a)}, ${N(-b)}`, `x = ${N(a)}, ${N(-b)}`, `x = ${N(a * b)}, ${N(a + b)}`], hint: '左辺を因数分解して、(x − a)(x − b) = 0 なら x = a または x = b…', exp: `${fac(-a, -b)} = 0 → ${ans}` });
    }
    if (k === 3) {
      const list = [[1, 3, 1], [1, 5, 3], [1, -3, 1], [1, 1, -1], [2, 5, 1], [2, -3, -1], [1, 7, 5], [3, 5, 1], [1, -5, 2], [2, 1, -2], [1, 3, -1], [1, -1, -3], [3, -1, -1], [2, 7, 2], [1, 4, 1], [1, -6, 4], [1, 2, -4], [2, 4, 1]];
      const [A, B, C] = list[Math.floor(i / 6) % list.length];
      const Dd = B * B - 4 * A * C;
      // simplify (−B ± √D)/(2A)
      const s = sqrtSimp(Dd); let num = -B, k2 = s.k, den = 2 * A;
      const g = gcd(gcd(Math.abs(num), k2), den);
      num /= g; k2 /= g; den /= g;
      const rt = (k2 === 1 ? '' : k2) + '√' + s.r;
      const top = `${num === 0 ? '' : N(num) + ' '}± ${rt}`.trim();
      const ans = den === 1 ? `x = ${top}` : `x = ⟦${top}|${den}⟧`;
      const accA = den === 1 ? `x=${num === 0 ? '' : num}±${rt}` : `x=(${num === 0 ? '' : num}±${rt})/${den}`;
      const w1 = `x = ⟦${N(B)} ± √${Dd}|${2 * A}⟧`, w2 = `x = ⟦${N(-B)} ± √${B * B + 4 * A * C}|${2 * A}⟧`, w3 = `x = ⟦${N(-B)} ± √${Dd}|${A}⟧`;
      return Q({ tag: '解の公式', mode: 'choice', q: '次の方程式を解の公式を使って解きなさい。\n' + quadStr(B, C, A) + ' = 0', a: ans, acc: [accA], ch: uniq([w1, w2, w3]).filter(v => v !== ans), hint: 'x = (−b ± √(b² − 4ac)) / 2a に a、b、c を代入しよう…', exp: `a = ${A}、b = ${N(B)}、c = ${N(C)} → b² − 4ac = ${Dd} → ${ans.replace(/⟦([^|]+)\|([^⟧]+)⟧/, '($1)/$2')}` });
    }
    if (k === 4) {
      const t = Math.floor(i / 6) % 2;
      if (t === 0) { const m = R.nz(-9, 9); return Q({ tag: 'いろいろな二次方程式', cmp: 'set', q: `次の方程式を解きなさい。\nx${SQ} = ${m < 0 ? MINUS : ''}${Math.abs(m) === 1 ? '' : Math.abs(m)}x`, a: `x = 0, ${N(m)}`, acc: [`x=0,${m}`], ch: [`x = ${N(m)}`, `x = 0, ${N(-m)}`, `x = ±${Math.abs(m)}`], hint: '右辺を移項して、共通因数 x でくくろう…両辺を x でわってはダメだよ…', exp: `x(x ${m < 0 ? '+' : '−'} ${Math.abs(m)}) = 0 → x = 0, ${N(m)}` }); }
      let a = R.nz(-6, 6), b = R.nz(-6, 6); if (a + b === 0) b++;
      // x(x − (a+b)) = −ab
      const s = a + b, c = -a * b;
      return Q({ tag: 'いろいろな二次方程式', cmp: 'set', q: `次の方程式を解きなさい。\nx(x ${s < 0 ? '+' : MINUS} ${Math.abs(s)}) = ${N(c)}`, a: `x = ${N(a)}, ${N(b)}`, acc: [`x=${a},${b}`], ch: [`x = ${N(-a)}, ${N(-b)}`, `x = 0, ${N(s)}`, `x = ${N(c)}`], hint: 'かっこをはずして、右辺を 0 にしてから因数分解しよう…', exp: `${quadStr(-s, -c)} = 0 → x = ${N(a)}, ${N(b)}` });
    }
    const t = Math.floor(i / 6) % 4;
    if (t === 0) { const n = R.int(3, 15); return Q({ tag: '二次方程式の文章題', q: `連続する2つの正の整数があり、その積は ${n * (n + 1)} です。小さいほうの整数を求めなさい。`, a: String(n), ch: [n + 1, n - 1, n * 2].map(String), hint: '小さいほうを x とすると x(x + 1) = ' + n * (n + 1) + '…正の整数という条件を忘れずに…', exp: `x(x + 1) = ${n * (n + 1)} → x = ${n}, ${-n - 1}。正の整数なので ${n}` }); }
    if (t === 1) { const n = R.int(2, 12); const s = n * n - 2 * n; return Q({ tag: '二次方程式の文章題', q: `ある正の数 x を2乗した数は、x を2倍した数より ${s} 大きくなります。x を求めなさい。`, a: String(n), ch: [n + 1, n - 2, s].filter(v => v !== n && v > 0).map(String), hint: 'x² = 2x + ' + s + ' という方程式をつくろう…', exp: `x² − 2x − ${s} = 0 → (x − ${n})(x + ${n - 2}) = 0 → x = ${n}` }); }
    if (t === 2) { const x = R.int(5, 15), w = R.int(1, 3); const area = (x + w) * (x - w) ; return Q({ tag: '二次方程式の文章題', q: `正方形の土地の縦を ${w} m 長くし、横を ${w} m 短くした長方形の土地の面積は ${area} m² になりました。もとの正方形の1辺の長さを求めなさい。`, a: x + 'm', acc: [String(x)], ch: [x + w, x - w, x + 1].map(v => v + 'm'), hint: '1辺を x m とすると (x + ' + w + ')(x − ' + w + ') = ' + area + '…', exp: `x² − ${w * w} = ${area} → x² = ${x * x} → x = ${x}` }); }
    const W = R.int(10, 20), L = W + R.int(4, 10), road = R.int(1, 3);
    const area = (W - road) * (L - road);
    return Q({ tag: '二次方程式の文章題', q: `縦 ${W} m、横 ${L} m の長方形の土地に、縦と横に同じ幅の道を1本ずつつくり、残りを畑にしたところ、畑の面積は ${area} m² になりました。道の幅を求めなさい。`, a: road + 'm', acc: [String(road)], ch: [road + 1, road + 2, W - road].map(v => v + 'm'), hint: '道を端に寄せて考えると、畑は (縦 − x)(横 − x) の長方形になるよ…', exp: `(${W} − x)(${L} − x) = ${area} → x = ${road}（もう一つの解は条件に合わない）` });
  };

  // ================= 3年 図形 =================
  const TRIPLES = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15], [7, 24, 25], [12, 16, 20], [20, 21, 29]];
  U['m3-geo'] = function (i, R) {
    const k = i % 10;
    if (k === 0) {
      const a = R.int(3, 8), m = R.pick([1.5, 2, 3, 2.5]); const b = R.int(3, 9);
      const A2 = a * m, B2 = b * m;
      if (!Number.isInteger(A2) || !Number.isInteger(B2)) return U['m3-geo'](i + 10 * 23, R);
      const fig = { t: 'poly', P: { A: [60, 20], B: [20, 120], C: [130, 120], D: [230, 0], E: [170, 150], F: [335, 150] }, S: ['AB', 'BC', 'CA', 'DE', 'EF', 'FD'], L: { AB: String(a), BC: String(b), DE: String(A2), EF: 'x' } };
      return Q({ tag: '相似な図形の性質', q: `右の図で △ABC ∽ △DEF のとき、x の値を求めなさい。`, fig, a: String(B2), ch: ndN(B2, R, [b + (A2 - a), a * b / A2 | 0]), hint: '対応する辺の比は等しいよ…AB : DE = BC : EF…', exp: `${a} : ${A2} = ${b} : x → x = ${B2}` });
    }
    if (k === 1) {
      const items = [
        ['AB : DE = BC : EF = CA : FD', '3組の辺の比がすべて等しい'],
        ['AB : DE = BC : EF、∠B = ∠E', '2組の辺の比とその間の角がそれぞれ等しい'],
        ['∠A = ∠D、∠B = ∠E', '2組の角がそれぞれ等しい'],
        ['∠B = ∠E、∠C = ∠F', '2組の角がそれぞれ等しい'],
        ['AC : DF = AB : DE、∠A = ∠D', '2組の辺の比とその間の角がそれぞれ等しい']
      ];
      const it = items[Math.floor(i / 10) % items.length];
      return Q({ tag: '三角形の相似条件', mode: 'choice', q: `△ABC と △DEF で、次のことがわかっています。\n${it[0]}\nこのとき使える相似条件はどれですか。`, a: it[1], ch: ['3組の辺の比がすべて等しい', '2組の辺の比とその間の角がそれぞれ等しい', '2組の角がそれぞれ等しい', '1組の辺とその両端の角がそれぞれ等しい'].filter(v => v !== it[1]), hint: '相似条件は「比」と「角」に注目…', exp: it[1] });
    }
    if (k === 2) {
      const pfs = [
        { text: '【証明】△ABC で、DE ∥ BC のとき\n△ADE と △ABC において\n∠A は共通 …①\nDE ∥ BC より（ア）は等しいので ∠ADE = ∠ABC …②\n①②より（イ）がそれぞれ等しいので △ADE ∽ △ABC', fig: { t: 'poly', P: { A: [130, 15], B: [30, 200], C: [240, 200], D: [83, 102], E: [181, 102] }, S: ['AB', 'BC', 'CA', 'DE'], par: ['DE', 'BC'] }, blanks: [['ア', '同位角', ['錯角', '対頂角', '円周角']], ['イ', '2組の角', ['3組の辺の比', '2組の辺の比とその間の角', '1組の辺とその両端の角']]] },
        { text: '【証明】円の2つの弦 AB、CD が点 P で交わるとき\n△PAC と △PDB において\n弧 BC に対する（ア）は等しいので ∠PAC = ∠PDB …①\n対頂角は等しいので ∠APC = ∠DPB …②\n①②より（イ）がそれぞれ等しいので △PAC ∽ △PDB', fig: { t: 'poly', C: { c: [130, 115], r: 95 }, P: { A: [45, 75], B: [215, 155], C: [95, 204], D: [170, 29], P: [125, 115] }, S: ['AB', 'CD', 'AC', 'DB'], lp: { P: [0, 1] } }, blanks: [['ア', '円周角', ['中心角', '同位角', '錯角']], ['イ', '2組の角', ['3組の辺の比', '2組の辺の比とその間の角', '1組の辺とその両端の角']]] },
        { text: '【証明】∠ACB = 90° の直角三角形 ABC で、C から AB に垂線 CD をひく\n△ABC と △ACD において\n∠ACB = ∠ADC = 90° …①\n∠A は（ア）…②\n①②より（イ）がそれぞれ等しいので △ABC ∽ △ACD', fig: { t: 'poly', P: { A: [20, 180], B: [260, 180], C: [80, 60], D: [80, 180] }, S: ['AB', 'BC', 'CA', 'CD'], R: [['C', 'A', 'B'], ['D', 'C', 'B']] }, blanks: [['ア', '共通', ['対頂角', '錯角', '90°']], ['イ', '2組の角', ['3組の辺の比', '2組の辺とその間の角', '2組の辺の比とその間の角']]] }
      ];
      const n = Math.floor(i / 10); const pf = pfs[n % pfs.length]; const bl = pf.blanks[Math.floor(n / pfs.length) % 2];
      return Q({ tag: '相似の証明', mode: 'choice', q: `次の証明の（${bl[0]}）にあてはまるものを選びなさい。\n${pf.text}`, fig: pf.fig, a: bl[1], ch: bl[2], hint: '等しい角を2組見つけるのが相似の証明の基本だよ…', exp: `（${bl[0]}）は「${bl[1]}」` });
    }
    // ---- 三角形と比の定理（2段階） ----
    if (k === 3) {
      const t = Math.floor(i / 10) % 3;
      if (t === 0) {
        const ad = R.int(2, 6), db = R.int(1, 5), m = R.int(1, 3);
        const de = ad * m, bc = (ad + db) * m;
        const fig = { t: 'poly', P: { A: [130, 15], B: [30, 200], C: [240, 200], D: [130 - 100 * ad / (ad + db), 15 + 185 * ad / (ad + db)], E: [130 + 110 * ad / (ad + db), 15 + 185 * ad / (ad + db)] }, S: ['AB', 'BC', 'CA', 'DE'], par: ['DE', 'BC'], L: { AD: String(ad), DB: String(db), DE: String(de), BC: 'x' }, in: { DE: 1 } };
        return Q({ tag: '三角形と比の定理', q: '右の図で DE ∥ BC のとき、x の値を求めなさい。', fig, a: String(bc), ch: uniq([de * db / ad, de + db, de * (ad + db) / db].map(v => +v.toFixed(2)).filter(v => v !== bc && v > 0).map(String)).slice(0, 3), hint: 'AD : AB = DE : BC だよ…AB = AD + DB をわすれずに…', exp: `AB = ${ad} + ${db} = ${ad + db}。${ad} : ${ad + db} = ${de} : x → x = ${bc}` });
      }
      if (t === 1) {
        // 角の二等分線と比：BD : DC = AB : AC
        const pr = [[3, 2], [4, 3], [5, 3], [5, 4], [5, 2], [7, 4]][Math.floor(i / 30) % 6];
        const [p, q] = pr; const m = R.int(2, 3), kk = m - 1 || 1;
        const c = p * m, b = q * m, a = (p + q) * kk, bd = p * kk;
        const s = 220 / a; const ax = (c * c - b * b + a * a) / (2 * a), ay = Math.sqrt(Math.max(1, c * c - ax * ax));
        const B = [20, 20 + ay * s], C = [20 + a * s, 20 + ay * s], A = [20 + ax * s, 20], D = [20 + bd * s, 20 + ay * s];
        const r1 = v => Math.round(v * 10) / 10;
        const fig = { t: 'poly', P: { A: A.map(r1), B: B.map(r1), C: C.map(r1), D: D.map(r1) }, S: ['AB', 'BC', 'CA', 'AD'], A: [['A', 'B', 'D', '○', 20], ['A', 'D', 'C', '○', 26]], L: { AB: String(c), AC: String(b), BD: 'x' }, lp: { D: [0, 1] } };
        return Q({ tag: '三角形の角の二等分線と比', q: `右の図の △ABC で、AD は ∠A の二等分線です。BC = ${a} cm のとき、x の値を求めなさい。`, fig, a: String(bd), ch: uniq([a - bd, a / 2, q * kk + 1, bd + 1].filter(v => v !== bd && v > 0).map(String)).slice(0, 3), hint: '角の二等分線は、向かい合う辺を AB : AC に分けるよ…BD : DC = AB : AC…', exp: `BD : DC = AB : AC = ${c} : ${b} = ${p} : ${q}。BD = ${a} × ${p}/${p + q} = ${bd}` });
      }
      // 平行線と線分の比（3本の平行線）
      const a = R.int(2, 6), bb = R.int(2, 7), m = R.pick([1.5, 2, 3]);
      const c = a * m; const x = bb * m;
      if (!Number.isInteger(c) || !Number.isInteger(x)) return U['m3-geo'](i + 10 * 31, R);
      const y0 = 26, y1 = y0 + 70, y2 = y1 + 70 * bb / a;
      const L1 = y => [50 + (y - y0) * 0.35, y], L2 = y => [230 - (y - y0) * 0.55, y];
      const r1 = v => Math.round(v * 10) / 10;
      const fig = { t: 'poly', P: { A: L1(y0).map(r1), B: L1(y1).map(r1), C: L1(y2).map(r1), D: L2(y0).map(r1), E: L2(y1).map(r1), F: L2(y2).map(r1) }, S: ['AC', 'DF'], X: [[20, y0, 270, y0], [20, y1, 270, y1], [20, r1(y2), 270, r1(y2)]], L: { AB: String(a), BC: String(bb), DE: String(c), EF: 'x' }, in: { AB: 1, BC: 1 } };
      return Q({ tag: '平行線と線分の比', q: '右の図で、3本の直線 ℓ、m、n は平行です。x の値を求めなさい。（上から ℓ、m、n）', fig, a: String(x), ch: uniq([c * a / bb, c + bb - a, bb * a / c, c + bb, x + 1, x * 2].filter(v => Number.isInteger(v) && v !== x && v > 0).map(String)).slice(0, 3), hint: '平行線にはさまれた線分の比は等しいよ…AB : BC = DE : EF…', exp: `${a} : ${bb} = ${c} : x → x = ${x}` });
    }
    // ---- 中点連結定理（2段階） ----
    if (k === 4) {
      const t = Math.floor(i / 10) % 4;
      if (t === 0) {
        const ac = R.int(4, 12) * 2, bd = R.int(4, 12) * 2; const per = ac + bd;
        const P0 = { A: [70, 18], B: [18, 150], C: [196, 196], D: [262, 54] };
        const mid = (p, q) => [(P0[p][0] + P0[q][0]) / 2, (P0[p][1] + P0[q][1]) / 2];
        const fig = { t: 'poly', P: Object.assign({}, P0, { P: mid('A', 'B'), Q: mid('B', 'C'), R: mid('C', 'D'), S: mid('D', 'A') }), S: ['AB', 'BC', 'CD', 'DA', 'PQ', 'QR', 'RS', 'SP', 'AC', 'BD'], dash: ['AC', 'BD'] };
        return Q({ tag: '中点連結定理', q: `右の図の四角形 ABCD で、点 P、Q、R、S はそれぞれ辺 AB、BC、CD、DA の中点です。対角線 AC = ${ac} cm、BD = ${bd} cm のとき、四角形 PQRS の周の長さを求めなさい。`, fig, a: per + 'cm', acc: [String(per)], ch: uniq([per * 2, per / 2, ac * bd / 4, ac + bd / 2].filter(v => v !== per && Number.isInteger(v)).map(v => v + 'cm')).slice(0, 3), hint: '△ABC で PQ = ½AC、△ACD で SR = ½AC…BD についても同じように考えよう…', exp: `中点連結定理より PQ = SR = ${ac} ÷ 2 = ${ac / 2}、PS = QR = ${bd} ÷ 2 = ${bd / 2}。周の長さは (${ac / 2} + ${bd / 2}) × 2 = ${per} cm` });
      }
      const ad = R.int(2, 8) * 2, bc = ad + R.int(2, 6) * 2;
      const TP = { A: [80, 20], D: [200, 20], B: [20, 170], C: [260, 170], M: [50, 95], N: [230, 95] };
      if (t === 1) {
        const mn = (ad + bc) / 2;
        const fig = { t: 'poly', P: TP, S: ['AD', 'BC', 'AB', 'DC', 'MN'], par: ['AD', 'BC'], T: { AM: 1, MB: 1, DN: 2, NC: 2 }, L: { AD: String(ad), BC: String(bc), MN: 'x' }, in: { MN: 1 } };
        return Q({ tag: '中点連結定理（台形）', q: '右の図で、AD ∥ BC の台形 ABCD の辺 AB、DC の中点をそれぞれ M、N とします。x の値を求めなさい。', fig, a: String(mn), ch: uniq([bc / 2, ad + bc, bc - ad, (bc - ad) / 2].filter(v => v !== mn).map(String)).slice(0, 3), hint: '対角線 AC をひいて、△ABC と △CDA で中点連結定理を使おう…', exp: `AC と MN の交点を Q とすると、MQ = ${bc} ÷ 2 = ${bc / 2}、QN = ${ad} ÷ 2 = ${ad / 2}。x = ${bc / 2} + ${ad / 2} = ${mn}` });
      }
      if (t === 2) {
        const pq = (bc - ad) / 2;
        const fig = { t: 'poly', P: Object.assign({}, TP, { P: [110, 95], Q: [170, 95] }), S: ['AD', 'BC', 'AB', 'DC', 'MN', 'AC', 'BD'], par: ['AD', 'BC'], T: { AM: 1, MB: 1, DN: 2, NC: 2 }, L: { AD: String(ad), BC: String(bc) }, lp: { P: [-0.4, -1], Q: [0.4, -1] } };
        return Q({ tag: '中点連結定理（台形）', q: '右の図で、AD ∥ BC の台形 ABCD の辺 AB、DC の中点を M、N とし、MN と対角線 BD、AC との交点をそれぞれ P、Q とします。PQ の長さを求めなさい。', fig, a: pq + 'cm', acc: [String(pq)], ch: uniq([(ad + bc) / 2, bc - ad, ad / 2, bc / 2].filter(v => v !== pq).map(v => v + 'cm')).slice(0, 3), hint: 'MQ は △ABC、MP は △ABD で中点連結定理を使うと求められるよ…PQ = MQ − MP…', exp: `MQ = ${bc} ÷ 2 = ${bc / 2}、MP = ${ad} ÷ 2 = ${ad / 2}。PQ = ${bc / 2} − ${ad / 2} = ${pq} cm` });
      }
      const ab = R.int(5, 12), bc2 = R.int(6, 13), ca = R.int(Math.abs(ab - bc2) + 2, ab + bc2 - 2); const tot = ab + bc2 + ca;
      const half = tot / 2;
      const fig = { t: 'poly', P: { A: [120, 15], B: [20, 190], C: [260, 190], D: [70, 102.5], E: [190, 102.5], F: [140, 190] }, S: ['AB', 'BC', 'CA', 'DE', 'EF', 'FD'], T: { AD: 1, DB: 1, AE: 2, EC: 2, BF: 3, FC: 3 }, lp: { F: [0, 1] } };
      return Q({ tag: '中点連結定理', q: `右の図の △ABC で、点 D、E、F はそれぞれ辺 AB、AC、BC の中点です。AB = ${ab} cm、BC = ${bc2} cm、CA = ${ca} cm のとき、△DEF の周の長さを求めなさい。`, fig, a: half + 'cm', acc: [String(half)], ch: uniq([tot, tot / 4, half + 1].filter(v => v !== half).map(v => v + 'cm')).slice(0, 3), hint: 'DE、EF、FD は、それぞれ向かい合う辺の半分だよ…', exp: `DE = ${bc2}/2、EF = ${ab}/2、FD = ${ca}/2 なので、周の長さは (${ab} + ${bc2} + ${ca}) ÷ 2 = ${half} cm` });
    }
    // ---- 相似比と面積比・体積比（2段階） ----
    if (k === 5) {
      const t = Math.floor(i / 10) % 4;
      const a = R.int(1, 4), b = a + R.int(1, 3);
      if (t === 0) {
        const S = R.int(1, 5) * a * a; const big = S / (a * a) * b * b; const trap = big - S;
        const fig = { t: 'poly', P: { A: [130, 15], B: [30, 200], C: [240, 200], D: [130 - 100 * a / b, 15 + 185 * a / b], E: [130 + 110 * a / b, 15 + 185 * a / b] }, S: ['AB', 'BC', 'CA', 'DE'], par: ['DE', 'BC'] };
        return Q({ tag: '相似比と面積比', q: `右の図で DE ∥ BC、AD : DB = ${a} : ${b - a} です。△ADE の面積が ${S} cm² のとき、四角形 DBCE の面積を求めなさい。`, fig, a: trap + 'cm²', acc: [String(trap), trap + 'cm2'], ch: uniq([big, S * (b - a) / a, trap + S].filter(v => v !== trap && Number.isInteger(v)).map(v => v + 'cm²')).slice(0, 3), hint: '△ADE と △ABC の相似比は AD : AB だよ…面積比はその2乗…', exp: `相似比 AD : AB = ${a} : ${b}、面積比 ${a * a} : ${b * b}。△ABC = ${big} cm² なので、四角形 DBCE = ${big} − ${S} = ${trap} cm²` });
      }
      if (t === 1) return Q({ tag: '相似比と面積比・体積比', q: `相似な2つの立体 P、Q の表面積の比が ${a * a} : ${b * b} です。P と Q の体積比を求めなさい。`, a: `${a ** 3} : ${b ** 3}`, acc: [`${a ** 3}:${b ** 3}`], ch: [`${a * a} : ${b * b}`, `${a} : ${b}`, `${a ** 4} : ${b ** 4}`], hint: '表面積の比から、まず相似比を求めよう…', exp: `表面積の比 ${a * a} : ${b * b} → 相似比 ${a} : ${b} → 体積比 ${a ** 3} : ${b ** 3}` });
      if (t === 2) {
        const n = R.pick([2, 3]); const V = R.int(2, 9) * 2; const whole = V * n ** 3; const frus = whole - V;
        return Q({ tag: '相似比と体積比', q: `円錐を、底面に平行な平面で、高さが頂点から ${n === 2 ? '半分' : '3分の1'} のところで切ります。上の小さい円錐の体積が ${V} cm³ のとき、下の立体（円錐台）の体積を求めなさい。`, a: frus + 'cm³', acc: [String(frus), frus + 'cm3'], ch: uniq([whole, V * n * n - V, V * n - V, V * (n ** 3 - 2)].filter(v => v !== frus && v > 0).map(v => v + 'cm³')).slice(0, 3), hint: '小さい円錐ともとの円錐は相似だよ…体積比は相似比の3乗…', exp: `相似比 1 : ${n}、体積比 1 : ${n ** 3}。もとの円錐 = ${V} × ${n ** 3} = ${whole}。円錐台 = ${whole} − ${V} = ${frus} cm³` });
      }
      const V = R.int(1, 4) * a ** 3; const bigV = V / a ** 3 * b ** 3;
      return Q({ tag: '相似比と体積比', q: `相似な2つの立体があり、相似比は ${a} : ${b} です。小さいほうの体積が ${V} cm³ のとき、大きいほうの体積を求めなさい。`, a: bigV + 'cm³', acc: [String(bigV), bigV + 'cm3'], ch: uniq([V / (a * a) * b * b, V / a * b, bigV - V].filter(v => v !== bigV && Number.isInteger(v)).map(v => v + 'cm³')).slice(0, 3), hint: '体積比は相似比の3乗だよ…', exp: `体積比 ${a ** 3} : ${b ** 3} = ${V} : x → x = ${bigV} cm³` });
    }
    // ---- 円周角の定理（2段階） ----
    if (k === 6) {
      const t = Math.floor(i / 10) % 4;
      const on = d => { const r = d * Math.PI / 180; return [Math.round((130 + 100 * Math.cos(r)) * 10) / 10, Math.round((120 - 100 * Math.sin(r)) * 10) / 10]; };
      if (t === 0) {
        const a = R.pick([15, 20, 25, 30, 35, 40, 50, 55, 60, 65]); const x = 90 - a;
        const fig = { t: 'poly', C: { c: [130, 120], r: 100 }, P: { O: [130, 120], A: on(210), B: on(330), C: on(100) }, S: ['OA', 'OB', 'AB', 'CA', 'CB'], A: [['A', 'O', 'B', a + '°', 30], ['C', 'A', 'B', 'x', 24]], lp: { O: [0, -1] } };
        return Q({ tag: '円周角の定理', q: '右の図で、点 A、B、C は円 O の周上にあります。∠x の大きさを求めなさい。', fig, a: x + '°', acc: [String(x)], ch: uniq([180 - 2 * a, a, 2 * a, 180 - a].filter(v => v !== x && v > 0 && v < 180).map(v => v + '°')).slice(0, 3), hint: '△OAB は OA = OB の二等辺三角形だよ…まず中心角 ∠AOB を求めよう…', exp: `OA = OB なので ∠AOB = 180° − ${a}° × 2 = ${180 - 2 * a}°。∠x = ${180 - 2 * a}° ÷ 2 = ${x}°` });
      }
      if (t === 1) {
        const a = R.pick([20, 25, 30, 35, 40, 50, 55, 60, 65, 70]); const x = 90 - a;
        const fig = { t: 'poly', C: { c: [130, 120], r: 100 }, P: { A: [30, 120], B: [230, 120], C: on(70), D: on(250), O: [130, 120] }, S: ['AB', 'AC', 'BC', 'AD', 'DC'], A: [['A', 'C', 'B', a + '°', 26], ['D', 'A', 'C', 'x', 24]], R: [['C', 'A', 'B']], lp: { O: [0.5, 1] } };
        return Q({ tag: '円周角の定理', q: '右の図で、AB は円 O の直径で、点 C、D は円周上の点です。∠x の大きさを求めなさい。', fig, a: x + '°', acc: [String(x)], ch: uniq([a, 2 * a, 90 + a, 180 - 2 * a].filter(v => v !== x && v > 0 && v < 180).map(v => v + '°')).slice(0, 3), hint: '直径に対する円周角は 90° …∠x と同じ弧 AC に対する円周角はどれかな…', exp: `∠ACB = 90° なので ∠ABC = 180° − 90° − ${a}° = ${x}°。∠x と ∠ABC は弧 AC に対する円周角なので ∠x = ${x}°` });
      }
      if (t === 2) {
        const a = R.pick([25, 30, 35, 40, 45, 50]), b = R.pick([20, 25, 30, 35, 40, 45]); const x = a + b;
        const A = on(150), B = on(220), C = on(330), D = on(40);
        const ix = (p1, p2, p3, p4) => { const d = (p1[0] - p2[0]) * (p3[1] - p4[1]) - (p1[1] - p2[1]) * (p3[0] - p4[0]); const tt = ((p1[0] - p3[0]) * (p3[1] - p4[1]) - (p1[1] - p3[1]) * (p3[0] - p4[0])) / d; return [Math.round((p1[0] + tt * (p2[0] - p1[0])) * 10) / 10, Math.round((p1[1] + tt * (p2[1] - p1[1])) * 10) / 10]; };
        const P0 = ix(A, C, B, D);
        const fig = { t: 'poly', C: { c: [130, 120], r: 100 }, P: { A, B, C, D, P: P0 }, S: ['AB', 'AC', 'BD', 'CD'], A: [['A', 'B', 'C', a + '°', 28], ['C', 'A', 'D', b + '°', 30], ['P', 'B', 'C', 'x', 18]], lp: { P: [0, -1] } };
        return Q({ tag: '円周角の定理', q: '右の図で、点 A、B、C、D は円周上にあり、AC と BD の交点を P とします。∠x の大きさを求めなさい。', fig, a: x + '°', acc: [String(x)], ch: uniq([180 - x, Math.abs(a - b) || a * 2, 2 * a, 2 * b].filter(v => v !== x && v > 0 && v < 180).map(v => v + '°')).slice(0, 3), hint: '∠ACD と同じ弧 AD に対する円周角を見つけよう…そのあと三角形の外角を使うよ…', exp: `弧 AD に対する円周角なので ∠ABD = ∠ACD = ${b}°。△ABP の外角なので ∠x = ${a}° + ${b}° = ${x}°` });
      }
      const sets = [[2, 3, 4], [1, 2, 3], [3, 4, 5], [1, 3, 5], [2, 5, 5], [4, 5, 6], [2, 3, 5], [1, 4, 5]];
      const [p, q, r] = sets[Math.floor(i / 40) % sets.length]; const tot = p + q + r;
      const x = 180 * p / tot;
      const fig = { t: 'poly', C: { c: [130, 120], r: 100 }, P: { A: on(200), B: on(330), C: on(95) }, S: ['AB', 'BC', 'CA'], A: [['C', 'A', 'B', 'x', 24]] };
      return Q({ tag: '円周角と弧', q: `右の図で、点 A、B、C は円周上にあり、弧 AB : 弧 BC : 弧 CA = ${p} : ${q} : ${r} です（それぞれ、ほかの点をふくまない弧）。∠x（∠ACB）の大きさを求めなさい。`, fig, a: N(+x.toFixed(1)) + '°', acc: [String(+x.toFixed(1))], ch: uniq([360 * p / tot, 180 * q / tot, 180 * r / tot, 90 * p / tot].map(v => +v.toFixed(1)).filter(v => v !== +x.toFixed(1)).map(v => v + '°')).slice(0, 3), hint: '円周角の大きさは弧の長さに比例するよ…円周全体に対する円周角の和は 180°…', exp: `3つの円周角の和は 180° なので、∠ACB = 180° × ${p}/${tot} = ${N(+x.toFixed(1))}°` });
    }
    // ---- 三平方の定理（2段階） ----
    if (k === 7 || k === 8) {
      const t = (Math.floor(i / 10) * 2 + (k - 7)) % 8;
      const [p, q, r] = TRIPLES[Math.floor(i / 80) % TRIPLES.length];
      if (t === 0) {
        const area = p * q;
        const fig = { t: 'poly', P: { A: [130, 20], B: [40, 170], C: [220, 170], H: [130, 170] }, S: ['AB', 'AC', 'BC', 'AH'], dash: ['AH'], R: [['H', 'A', 'C']], L: { AB: String(r), AC: String(r), BC: String(2 * p) }, T: {}, lp: { H: [0, 1] } };
        return Q({ tag: '三平方の定理（二等辺三角形）', q: `右の図で、AB = AC = ${r} cm、BC = ${2 * p} cm の二等辺三角形 ABC の面積を求めなさい。`, fig, a: area + 'cm²', acc: [String(area), area + 'cm2'], ch: uniq([2 * area, r * p, p * r * 2, q * 2 * p + 1].filter(v => v !== area).map(v => v + 'cm²')).slice(0, 3), hint: '頂点 A から BC に垂線 AH をひくと、H は BC の中点になるよ…まず AH を三平方の定理で…', exp: `BH = ${p}、AH² = ${r}² − ${p}² = ${q * q} → AH = ${q}。面積 = ${2 * p} × ${q} ÷ 2 = ${area} cm²` });
      }
      if (t === 1) {
        const a = R.int(2, 6); const ans = `${a}√6`;
        const fig = { t: 'poly', P: { A: [89, 40], B: [20, 160], H: [89, 160], C: [209, 160] }, S: ['AB', 'AC', 'BC', 'AH'], dash: ['AH'], R: [['H', 'A', 'C']], A: [['B', 'A', 'C', '60°', 22], ['C', 'A', 'B', '45°', 26]], L: { AB: String(2 * a), AC: 'x' }, lp: { H: [0, 1] } };
        return Q({ tag: '三平方の定理（特別な直角三角形）', q: '右の図の △ABC で、AH ⊥ BC です。x の値を求めなさい。', fig, a: ans, acc: [`${a}√6cm`], ch: [`${a}√3`, `${2 * a}√2`, `${a}√2`], hint: '△ABH は 1 : 2 : √3、△AHC は 1 : 1 : √2 の直角三角形だよ…まず AH を求めよう…', exp: `△ABH で AB : AH = 2 : √3 なので AH = ${a}√3。△AHC で AC = AH × √2 = ${a}√6` });
      }
      if (t === 2) {
        const d = p, rr = r, ch2 = 2 * q; const hx = Math.sqrt(90 * 90 - 50 * 50);
        const fig = { t: 'poly', C: { c: [130, 100], r: 90 }, P: { O: [130, 100], A: [Math.round((130 - hx) * 10) / 10, 150], B: [Math.round((130 + hx) * 10) / 10, 150], H: [130, 150] }, S: ['OA', 'OH', 'AB'], R: [['H', 'O', 'B']], L: { OA: String(rr), OH: String(d) }, lp: { H: [0, 1], O: [0, -1] } };
        return Q({ tag: '三平方の定理（弦の長さ）', q: `右の図で、円 O の半径は ${rr} cm、中心 O から弦 AB までの距離 OH は ${d} cm です。弦 AB の長さを求めなさい。`, fig, a: ch2 + 'cm', acc: [String(ch2)], ch: uniq([q, 2 * (rr - d), rr + d, 2 * rr].filter(v => v !== ch2).map(v => v + 'cm')).slice(0, 3), hint: '中心から弦にひいた垂線は、弦を2等分するよ…まず AH を求めよう…', exp: `AH² = ${rr}² − ${d}² = ${q * q} → AH = ${q}。AB = ${q} × 2 = ${ch2} cm` });
      }
      if (t === 3) {
        const fig = { t: 'poly', C: { c: [90, 110], r: 60 }, P: { O: [90, 110], A: [112.5, 54.4], P: [250, 110] }, S: ['OA', 'AP', 'OP'], R: [['A', 'O', 'P']], L: { OA: String(p), OP: String(r), AP: 'x' } };
        return Q({ tag: '三平方の定理（接線の長さ）', q: '右の図で、直線 PA は点 A で円 O に接しています。x の値を求めなさい。', fig, a: String(q), ch: uniq([r - p, r + p, sqrtStr(r * r + p * p)].filter(v => String(v) !== String(q)).map(String)).slice(0, 3), hint: '円の接線は、接点を通る半径に垂直だよ…∠OAP = 90°…', exp: `∠OAP = 90° なので x² = ${r}² − ${p}² = ${q * q} → x = ${q}` });
      }
      if (t === 4) {
        const cones = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17], [12, 5, 13], [4, 3, 5], [6, 8, 10]];
        const [cr, ch3, cl] = cones[Math.floor(i / 80) % cones.length]; const V = cr * cr * ch3 / 3;
        if (!Number.isInteger(V)) return U['m3-geo'](i + 80, R);
        return Q({ tag: '三平方の定理（円錐の体積）', q: `底面の半径が ${cr} cm、母線の長さが ${cl} cm の円錐の体積を求めなさい。ただし、円周率は π とします。`, a: V + 'πcm³', acc: [V + 'π', V + 'πcm3'], ch: uniq([cr * cr * ch3, cr * cr * cl / 3, cr * ch3 * 2].filter(v => v !== V && Number.isInteger(v)).map(v => v + 'πcm³')).concat([`${V}cm³`]).slice(0, 3), hint: 'まず三平方の定理で高さを求めよう…体積は ⅓ × 底面積 × 高さ…', exp: `高さ = √(${cl}² − ${cr}²) = ${ch3}。体積 = ⅓ × π × ${cr}² × ${ch3} = ${V}π cm³` });
      }
      if (t === 5) {
        const m = R.int(1, 4), s = 2 * m; const l = R.int(m + 2, m + 6); const h2 = l * l - 2 * m * m; const h = sqrtStr(h2);
        return Q({ tag: '三平方の定理（正四角錐）', q: `底面が1辺 ${s} cm の正方形で、側面の辺（OA など）の長さがどれも ${l} cm の正四角錐の高さを求めなさい。`, a: h + 'cm', acc: [h], ch: uniq([sqrtStr(l * l - m * m), sqrtStr(l * l + 2 * m * m), sqrtStr(l * l + m * m), String(l - m)].filter(v => v !== h && !/^0|√0/.test(v)).map(v => v + 'cm')).slice(0, 3), hint: '底面の対角線の半分を1辺とする直角三角形を考えよう…底面の対角線は 1辺 × √2…', exp: `底面の対角線の半分 = ${s}√2 ÷ 2 = ${m === 1 ? '' : m}√2。高さ² = ${l}² − (${m === 1 ? '' : m}√2)² = ${l * l} − ${2 * m * m} = ${h2} → 高さ = ${h} cm` });
      }
      if (t === 6) {
        let dx = R.int(1, 6), dy = R.int(1, 6); if (Number.isInteger(Math.sqrt(dx * dx + dy * dy))) dy += 1;
        const x1 = R.int(-4, 2), y1 = R.int(-4, 2); const d = sqrtStr(dx * dx + dy * dy);
        return Q({ tag: '三平方の定理（2点間の距離）', q: `座標平面上の2点 A(${N(x1)}, ${N(y1)})、B(${N(x1 + dx)}, ${N(y1 - dy)}) の間の距離を求めなさい。`, a: d, ch: uniq([String(dx + dy), dx === dy ? String(dx * 2) : sqrtStr(Math.abs(dx * dx - dy * dy)), sqrtStr(dx * dx + dy * dy + 2)].filter(v => v !== d && !/√0/.test(v))).slice(0, 3), hint: 'x 座標の差と y 座標の差を2辺とする直角三角形をつくろう…', exp: `x 座標の差 ${dx}、y 座標の差 ${dy}。AB = √(${dx}² + ${dy}²) = √${dx * dx + dy * dy} = ${d}` });
      }
      const a = R.int(2, 6), b = R.int(2, 6), c = R.int(3, 8); const d2 = a * a + b * b + c * c; const d = sqrtStr(d2);
      return Q({ tag: '三平方の定理（直方体の対角線）', q: `縦 ${a} cm、横 ${b} cm、高さ ${c} cm の直方体の対角線の長さを求めなさい。`, a: d + 'cm', acc: [d], ch: uniq([String(a + b + c), sqrtStr(a * a + b * b), sqrtStr(d2 + 1)].filter(v => v !== d).map(v => v + 'cm')).slice(0, 3), hint: 'まず底面の長方形の対角線を求めて、もう一度三平方の定理…まとめると √(縦² + 横² + 高さ²)…', exp: `√(${a}² + ${b}² + ${c}²) = √${d2} = ${d} cm` });
    }
    // ---- 三平方の定理の利用（応用的な基本問題） ----
    const t = Math.floor(i / 10) % 6;
    if (t === 0) {
      const folds = [[8, 10, 3], [16, 20, 6], [4, 5, 1.5], [12, 15, 4.5], [24, 30, 9], [8, 17, 3.75]];
      const [ab, ad, ec] = folds[Math.floor(i / 60) % folds.length]; const bf = Math.sqrt(ad * ad - ab * ab); const fc = ad - bf;
      const s = 200 / ad; const H = ab * s; const r1 = v => Math.round(v * 10) / 10;
      const fig = { t: 'poly', P: { A: [30, 20], B: [30, r1(20 + H)], C: [r1(30 + ad * s), r1(20 + H)], D: [r1(30 + ad * s), 20], F: [r1(30 + bf * s), r1(20 + H)], E: [r1(30 + ad * s), r1(20 + H - ec * s)] }, S: ['AB', 'BC', 'CD', 'DA', 'AE', 'AF', 'EF'], dash: ['AE'], L: { AB: String(ab), AD: String(ad) }, lp: { F: [0, 1], E: [1, 0] } };
      return Q({ tag: '三平方の定理（折り返し）', q: `右の図は、AB = ${ab} cm、AD = ${ad} cm の長方形 ABCD を、頂点 D が辺 BC 上の点 F に重なるように、線分 AE で折り返したものです。CE の長さを求めなさい。`, fig, a: N(ec) + 'cm', acc: [String(ec)], ch: uniq([fc, ab - ec, ab - fc, bf / 2, ab / 2, ec * 2].map(v => +v.toFixed(2)).filter(v => v !== ec && v > 0).map(v => v + 'cm')).slice(0, 3), hint: 'AF = AD だよ…まず BF、FC を求めて、CE = x として △ECF で三平方の定理…', exp: `AF = AD = ${ad} より BF = √(${ad}² − ${ab}²) = ${bf}、FC = ${ad} − ${bf} = ${fc}。CE = x とすると EF = ED = ${ab} − x。x² + ${fc}² = (${ab} − x)² → x = ${N(ec)} cm` });
    }
    if (t === 1) { const a = R.int(1, 5) * 2; const k2 = a * a / 4; const ans = `${k2 === 1 ? '' : k2}√3`; return Q({ tag: '三平方の定理の利用', q: `1辺が ${a} cm の正三角形の面積を求めなさい。`, a: ans + 'cm²', acc: [ans, ans + 'cm2'], ch: uniq([`${a * a / 2}√3`, `${a / 2}√3`, `${a * a}√3`, String(a * a / 2)].filter(v => v !== ans).map(v => v + 'cm²')).slice(0, 3), hint: 'まず高さを求めよう…正三角形の高さは 1辺 × √3/2…', exp: `高さ = ${a} × √3 ÷ 2 = ${a / 2 === 1 ? '' : a / 2}√3。面積 = ${a} × ${a / 2 === 1 ? '' : a / 2}√3 ÷ 2 = ${ans} cm²` }); }
    if (t === 2) {
      const hs = [[6, 8, 10], [9, 12, 15], [12, 16, 20], [15, 20, 25], [3, 4, 5], [18, 24, 30]];
      const [p, q, r] = hs[Math.floor(i / 60) % hs.length]; const h = +(p * q / r).toFixed(2);
      const fig = { t: 'poly', P: { C: [40, 30], A: [40, 190], B: [250, 190] }, S: ['CA', 'AB', 'BC'], R: [['A', 'C', 'B']], L: { CA: String(p), AB: String(q) } };
      return Q({ tag: '三平方の定理の利用', q: `右の図の直角三角形 ABC（∠A = 90°）で、頂点 A から斜辺 BC にひいた垂線の長さを求めなさい。`, fig, a: N(h) + 'cm', acc: [String(h), `${p * q / gcd(p * q, r)}/${r / gcd(p * q, r)}`], ch: uniq([r / 2, (p + q) / 2, +(p * q / 2 / r).toFixed(2), p * q / 2].filter(v => v !== h).map(v => v + 'cm')).slice(0, 3), hint: 'まず斜辺 BC を求めよう…面積を「BC × 高さ ÷ 2」でも表すと…', exp: `BC = √(${p}² + ${q}²) = ${r}。面積 = ${p} × ${q} ÷ 2 = ${p * q / 2}。${r} × h ÷ 2 = ${p * q / 2} → h = ${N(h)} cm` });
    }
    if (t === 3) {
      const [p, q, r] = TRIPLES[Math.floor(i / 60) % 6]; const area = 2 * p * q;
      return Q({ tag: '三平方の定理の利用', q: `1辺が ${r} cm で、一方の対角線の長さが ${2 * p} cm のひし形の面積を求めなさい。`, a: area + 'cm²', acc: [String(area), area + 'cm2'], ch: uniq([p * q, 4 * p * q, r * 2 * p, 2 * p * r].filter(v => v !== area).map(v => v + 'cm²')).slice(0, 3), hint: 'ひし形の対角線は垂直に交わって、たがいに2等分するよ…もう一方の対角線を求めよう…', exp: `もう一方の対角線の半分 = √(${r}² − ${p}²) = ${q}、対角線 = ${2 * q}。面積 = ${2 * p} × ${2 * q} ÷ 2 = ${area} cm²` });
    }
    if (t === 4) { const a = R.int(1, 4) * 2; const k2 = 3 * a * a / 2; const ans = `${k2}√3`; return Q({ tag: '三平方の定理の利用', q: `1辺が ${a} cm の正六角形の面積を求めなさい。`, a: ans + 'cm²', acc: [ans, ans + 'cm2'], ch: uniq([`${a * a / 4 * 6}`, `${3 * a * a}√3`, `${a * a}√3`, `${k2}√2`].filter(v => v !== ans).map(v => v + 'cm²')).slice(0, 3), hint: '正六角形は、合同な正三角形6つに分けられるよ…', exp: `1辺 ${a} cm の正三角形の面積は ${a * a / 4 === 1 ? '' : a * a / 4}√3。その6つ分で ${ans} cm²` }); }
    const a = R.int(2, 9); return Q({ tag: '三平方の定理の利用', q: `1辺が ${a} cm の立方体の対角線の長さを求めなさい。`, a: `${a}√3cm`, acc: [`${a}√3`], ch: [`${a}√2cm`, `${3 * a}cm`, `${a * a}√3cm`], hint: 'まず底面の正方形の対角線（1辺 × √2）を求めて、もう一度三平方の定理…', exp: `底面の対角線 = ${a}√2。対角線 = √(${a}² + (${a}√2)²) = √${3 * a * a} = ${a}√3 cm` });
  };

  // ================= 3年 標本調査 =================
  U['m3-samp'] = function (i, R) {
    const k = i % 4;
    if (k === 0 || k === 1) {
      const items = [
        ['国勢調査', '全数調査'], ['学校で行う健康診断', '全数調査'], ['テレビ番組の視聴率調査', '標本調査'], ['缶詰の品質検査', '標本調査'],
        ['選挙の出口調査', '標本調査'], ['高校の入学試験', '全数調査'], ['電球の寿命の検査', '標本調査'], ['新聞社が行う世論調査', '標本調査'],
        ['クラス全員の進路希望調査', '全数調査'], ['川の水質調査', '標本調査'], ['ある工場で作られた花火の品質検査', '標本調査'], ['学校で行う体力テスト', '全数調査'],
        ['空港での手荷物検査', '全数調査'], ['全国の中学生の睡眠時間の調査', '標本調査'], ['ある湖にすむ魚の数の調査', '標本調査'], ['会社で行う社員の健康診断', '全数調査'], ['ある工場で作られた電池の寿命検査', '標本調査'], ['学校の生徒会選挙', '全数調査'], ['全国の小学生の好きな給食の調査', '標本調査'], ['市内のすべての世帯に行う防災アンケート', '全数調査'], ['ある米の産地の米の品質検査', '標本調査'], ['運転免許の試験', '全数調査'], ['桜の開花状況の調査', '標本調査'], ['ある学年全員の身長測定', '全数調査'], ['インターネット利用時間の全国調査', '標本調査'], ['ジュースの味の検査', '標本調査']
      ];
      const it = items[(Math.floor(i / 4) * 2 + k) % items.length];
      return Q({ tag: '全数調査と標本調査', mode: 'choice', q: `次の調査は、全数調査と標本調査のどちらが適していますか。\n「${it[0]}」`, a: it[1], ch: [it[1] === '全数調査' ? '標本調査' : '全数調査'], hint: '全部調べると製品がなくなる・時間や費用がかかりすぎる場合は標本調査…一人ひとりに必要な調査は全数調査…', exp: `「${it[0]}」は${it[1]}` });
    }
    if (k === 2) {
      const N0 = R.pick([300, 450, 600, 720, 800]), n = R.pick([30, 40, 50, 60]);
      const t = Math.floor(i / 4) % 3;
      if (t === 0) return Q({ tag: '母集団と標本', q: `ある中学校の生徒 ${N0} 人から、無作為に ${n} 人を選んで調査しました。標本の大きさを答えなさい。`, a: n + '人', acc: [String(n)], ch: [N0, N0 - n, N0 / n].map(v => v + '人'), hint: '標本は、母集団から取り出して実際に調べたものだよ…', exp: `標本の大きさは ${n}` });
      if (t === 1) return Q({ tag: '母集団と標本', mode: 'choice', q: `ある中学校の生徒 ${N0} 人から、無作為に ${n} 人を選んで調査しました。この調査の母集団はどれですか。`, a: `中学校の生徒 ${N0} 人`, ch: [`選ばれた ${n} 人`, `選ばれなかった ${N0 - n} 人`, '全国の中学生'], hint: '母集団は、調べたい集団全体のことだよ…', exp: `母集団は中学校の生徒 ${N0} 人` });
      const items = [['標本を選ぶとき、かたよりがないように選ぶことを何といいますか。', '無作為に抽出する', ['くじ引きで決める', '代表を選ぶ', '全数調査をする']], ['標本調査で、母集団の性質を推定するときに大切なことはどれですか。', '標本をかたよりなく選ぶこと', ['標本をできるだけ少なくすること', '調べやすい人だけを選ぶこと', '結果を四捨五入すること']]];
      const it = items[Math.floor(i / 12) % items.length];
      return Q({ tag: '母集団と標本', mode: 'choice', q: it[0], a: it[1], ch: it[2], hint: '「無作為」という言葉を思い出そう…', exp: it[1] });
    }
    const t = Math.floor(i / 4) % 3;
    if (t === 0) { const total = R.pick([400, 500, 600, 800, 1000]), take = R.pick([20, 40, 50]); const white = R.int(3, take / 2); const est = Math.round(total * white / take); return Q({ tag: '標本から推定する', q: `袋の中に白玉と黒玉が合わせて ${total} 個入っています。よくかき混ぜて ${take} 個取り出したところ、白玉が ${white} 個ふくまれていました。袋の中の白玉はおよそ何個と考えられますか。`, a: `およそ${est}個`, acc: [String(est), est + '個'], ch: [est * 2, total - est, white * 10].filter(v => v !== est).map(v => `およそ${v}個`), hint: '標本での白玉の割合 = 母集団での白玉の割合 と考えよう…', exp: `${total} × ${white}/${take} = ${est}` }); }
    if (t === 1) { const marked = R.pick([30, 40, 50, 60]), caught = R.pick([40, 50, 60]), m2 = R.pick([4, 5, 6, 8, 10]); const est = Math.round(marked * caught / m2); return Q({ tag: '標本から推定する', q: `池の魚の数を調べるために、${marked} 匹の魚をつかまえて印をつけ、池にもどしました。数日後、${caught} 匹をつかまえたところ、印のついた魚が ${m2} 匹いました。池の魚はおよそ何匹と考えられますか。`, a: `およそ${est}匹`, acc: [String(est), est + '匹'], ch: [est + marked, marked + caught, est * 2].map(v => `およそ${v}匹`), hint: '印のついた魚の割合は、池全体でも同じと考えよう…', exp: `x : ${marked} = ${caught} : ${m2} → x = ${est}` }); }
    const total = R.pick([300, 500, 600]), n = R.pick([30, 50, 60]), yes = R.int(5, n - 5); const est = Math.round(total * yes / n);
    return Q({ tag: '標本から推定する', q: `ある中学校の生徒 ${total} 人から無作為に ${n} 人を選んで、毎朝朝食を食べているかを調べたところ、${yes} 人が「食べている」と答えました。全校で朝食を食べている生徒はおよそ何人と考えられますか。`, a: `およそ${est}人`, acc: [String(est), est + '人'], ch: [yes * 10, total - est, est + 20].filter(v => v !== est).map(v => `およそ${v}人`), hint: '（標本での割合）×（母集団の人数）で推定するよ…', exp: `${total} × ${yes}/${n} = ${est}` });
  };

  // ================= 入試問題（数学）=================
  const NY_SRC = ['m1-num', 'm1-eq', 'm1-func', 'm2-exp', 'm2-sim', 'm2-lin', 'm2-geo', 'm2-data', 'm3-fac', 'm3-quad', 'm3-qeq', 'm3-geo', 'm3-samp'];
  U['m-nyushi'] = function (i, R) {
    const k = i % 5;
    if (k === 4) {
      const t = Math.floor(i / 5) % 4;
      if (t === 0) {
        // y = ax^2 and line through A(p, a p^2), B(q, a q^2)
        const a = R.pick([1, 0.5]), p = -R.int(1, 3) * (a === 0.5 ? 2 : 1), q = R.int(1, 3) * (a === 0.5 ? 2 : 1);
        const yA = a * p * p, yB = a * q * q; const m = (yB - yA) / (q - p), b = yA - m * p;
        const area = Math.abs(b) * (q - p) / 2;
        const sub = Math.floor(i / 20) % 2;
        if (sub === 0) return Q({ tag: '入試：関数と図形', q: `関数 y = ${a === 1 ? '' : '⟦1|2⟧'}x${SQ} のグラフ上に、x 座標がそれぞれ ${N(p)}、${q} である2点 A、B があります。直線 AB の式を求めなさい。`, fig: { t: 'graph', r: [-5, 5, -1, 9], fns: [{ k: 'quad', a }, { k: 'lin', a: m, b, c: 2 }], pts: [{ x: p, y: yA, n: 'A', dx: -12 }, { x: q, y: yB, n: 'B' }] }, a: `y = ${lin(m, b)}`, ch: [`y = ${lin(-m || 1, b)}`, `y = ${lin(m, -b || 2)}`, `y = ${lin(b || 1, m)}`].filter(v => v !== `y = ${lin(m, b)}`), hint: 'まず A、B の y 座標を求めて、2点を通る直線の式を出そう…', exp: `A(${N(p)}, ${yA})、B(${q}, ${yB}) → 傾き ${N(m)}、切片 ${N(b)}` });
        return Q({ tag: '入試：関数と図形', q: `関数 y = ${a === 1 ? '' : '⟦1|2⟧'}x${SQ} のグラフ上に、x 座標がそれぞれ ${N(p)}、${q} である2点 A、B があります。原点を O とするとき、△OAB の面積を求めなさい。`, fig: { t: 'graph', r: [-5, 5, -1, 9], fns: [{ k: 'quad', a }, { k: 'lin', a: m, b, c: 2 }], pts: [{ x: p, y: yA, n: 'A', dx: -12 }, { x: q, y: yB, n: 'B' }] }, a: String(area), ch: ndN(area, R, [area * 2, Math.abs(b) * q]), hint: '直線 AB と y 軸の交点で △OAB を2つの三角形に分けよう…', exp: `直線 AB の切片は ${b}。面積 = ${b} × (${q} + ${-p}) ÷ 2 = ${area}` });
      }
      if (t === 1) {
        const a0 = R.int(2, 4), d = R.int(2, 4), n = R.int(6, 15);
        return Q({ tag: '入試：規則性', q: `同じ大きさの正方形のタイルを並べて図形をつくります。1番目は ${a0} 枚、2番目は ${a0 + d} 枚、3番目は ${a0 + 2 * d} 枚、…と、${d} 枚ずつ増えていきます。${n} 番目の図形に使うタイルは何枚ですか。`, a: (a0 + (n - 1) * d) + '枚', acc: [String(a0 + (n - 1) * d)], ch: [a0 + n * d, a0 * n, a0 + (n - 2) * d].map(v => v + '枚'), hint: 'n 番目の枚数を n の式で表してみよう…', exp: `${a0} + ${d} × (${n} − 1) = ${a0 + (n - 1) * d} 枚` });
      }
      if (t === 2) {
        const n = R.int(3, 8);
        return Q({ tag: '入試：規則性', q: `1辺に碁石を ${n} 個ずつ並べて正方形の形をつくります（角の碁石は両方の辺に数えます）。碁石は全部で何個必要ですか。`, a: (4 * n - 4) + '個', acc: [String(4 * n - 4)], ch: [4 * n, n * n, 4 * n - 2].map(v => v + '個'), hint: '角の碁石を2回数えないように注意しよう…', exp: `4 × ${n} − 4 = ${4 * n - 4} 個` });
      }
      const price = R.int(10, 30) * 100, off = R.pick([10, 20, 30]);
      const sale = price * (100 - off) / 100;
      return Q({ tag: '入試：方程式の利用', q: `ある商品を定価の ${off}% 引きで買ったところ、代金は ${sale} 円でした。この商品の定価は何円ですか。`, a: price + '円', acc: [String(price)], ch: [sale + sale * off / 100, price - 100, price + 100].map(v => Math.round(v) + '円'), hint: '定価を x 円とすると、x × (1 − ' + off / 100 + ') = ' + sale + '…', exp: `${(100 - off) / 100}x = ${sale} → x = ${price}` });
    }
    const src = NY_SRC[(i * 7 + Math.floor(i / NY_SRC.length)) % NY_SRC.length];
    const q = U[src](i * 3 + 1, R);
    q.tag = '入試：' + (SG.UNIT_NAMES && SG.UNIT_NAMES[src] ? SG.UNIT_NAMES[src] : q.tag);
    return q;
  };

  SG.mathGen = Object.assign(SG.mathGen || {}, U);
})(SG);

Object.assign(SG.LESSONS = SG.LESSONS || {}, {"m1-num":[["正の数・負の数","0より大きい数を**正の数**、0より小さい数を**負の数**というよ。0は正でも負でもない。\n数直線で原点からの距離を**絶対値**というよ。","−5 の絶対値は 5　／　−3 < −1 < 0 < 2","負の数は、数字が大きいほど小さいんだよ。"],["加法・減法","・同符号の和：絶対値の和に共通の符号\n・異符号の和：絶対値の差に、絶対値の大きいほうの符号\n・ひき算は「**符号を変えてたし算**」にする","(−3) − (−5) = (−3) + (+5) = 2","ひく数の符号を変えるのを忘れないでね。"],["乗法・除法と累乗","・負の数が**偶数個** → 答えは＋、**奇数個** → 答えは−\n・累乗：(−2)² = 4、−2² = −4 に注意\n・計算の順序：累乗・かっこ → 乗除 → 加減","(−2)³ = −8　／　−3² = −9","かっこがあるかないかで答えが変わるよ。"],["文字式","・× は省略、数字は文字の前：a × 3 = 3a\n・÷ は分数で：a ÷ 4 = ⟦a|4⟧\n・**同類項**をまとめる：3x + 2x = 5x\n・代入：x = −2 のとき 3x + 1 = 3 × (−2) + 1 = −5","2(x + 3) − (x − 1) = 2x + 6 − x + 1 = x + 7","負の数を代入するときはかっこをつけよう。"]],"m1-eq":[["方程式とは","文字に特定の値を入れたときだけ成り立つ等式を**方程式**、その値を**解**というよ。\n等式は、両辺に同じ数をたしても、ひいても、かけても、わっても成り立つ。","x + 3 = 7 → x = 4","てんびんがつり合っているイメージだよ。"],["移項","項を符号を変えて、反対の辺に移すことを**移項**というよ。\n文字の項を左辺、数の項を右辺に集めて ax = b の形にしよう。","3x − 5 = x + 7\n3x − x = 7 + 5\n2x = 12\nx = 6","移項したら符号が変わる！ここが大事。"],["いろいろな方程式","・かっこ → 分配法則ではずす\n・小数 → 両辺を10倍、100倍\n・分数 → 両辺に分母の**最小公倍数**をかける\n・比例式 a : b = c : d → **ad = bc**","x : 6 = 2 : 3 → 3x = 12 → x = 4","分数はまず分母をはらうとすっきりするよ。"],["方程式の利用","① わからない数量を x とおく\n② 等しい関係を見つけて方程式をつくる\n③ 解いて、答えが問題に合っているか確かめる","1個 x 円のりんご3個と100円のみかんで400円\n→ 3x + 100 = 400 → x = 100","「何を x にしたか」をはっきりさせよう。"]],"m1-func":[["比例","y = ax の形で表せるとき、y は x に**比例**するというよ。a を**比例定数**という。\nグラフは**原点を通る直線**。a > 0 なら右上がり、a < 0 なら右下がり。","x = 2 のとき y = 6 → a = 3 → y = 3x","x が2倍、3倍になると y も2倍、3倍だよ。",{"t":"graph","r":[-5,5,-5,5],"fns":[{"k":"lin","a":2,"b":0},{"k":"lin","a":-0.5,"b":0}],"pts":[]}],["反比例","y = ⟦a|x⟧ の形で表せるとき、y は x に**反比例**するというよ。\nxy = a（一定）。グラフは**双曲線**になるよ。","x = 2 のとき y = 6 → a = 12 → y = ⟦12|x⟧","x が2倍になると y は半分になるよ。",{"t":"graph","r":[-6,6,-6,6],"fns":[{"k":"inv","a":6}],"pts":[]}],["座標","点の位置を (x, y) で表すよ。x 軸と y 軸の交わる点が**原点** O (0, 0)。\nグラフから式を求めるときは、通る点の座標を読み取って代入しよう。","点 (2, 4) を通る比例のグラフ → 4 = 2a → a = 2","座標は「横、たて」の順番だよ。",{"t":"graph","r":[-5,5,-5,5],"fns":[{"k":"lin","a":2,"b":0}],"pts":[{"x":2,"y":4,"n":"(2, 4)"}]}]],"m1-data":[["度数分布表とヒストグラム","データをいくつかの区間（**階級**）に分けて、それぞれに入る個数（**度数**）を表にしたものが**度数分布表**。柱状グラフにしたものが**ヒストグラム**。","階級の真ん中の値 → **階級値**","「以上」「未満」の区切りに注意してね。"],["代表値","・**平均値**：合計 ÷ 個数\n・**中央値**（メジアン）：大きさ順に並べた真ん中の値（偶数個なら真ん中2つの平均）\n・**最頻値**（モード）：いちばん多く出てくる値\n・**範囲**：最大値 − 最小値","3, 5, 5, 7, 10 → 平均6、中央値5、最頻値5、範囲7","中央値はまず並べかえてから！"],["相対度数と累積度数","・**相対度数** = その階級の度数 ÷ 度数の合計\n・**累積度数**：最初の階級からその階級までの度数の合計\n・相対度数は、ことがらの起こりやすさ（確率）の目安にもなるよ。","度数 8、合計 40 → 相対度数 0.2","相対度数を全部たすと 1 になるよ。"]],"m2-exp":[["単項式と多項式","数や文字のかけ算だけでできた式が**単項式**、単項式の和の形の式が**多項式**。\nかけ合わされている文字の個数を**次数**というよ。","3x²y の次数は 3　／　x² + 5x − 2 は2次式","多項式の次数は、いちばん次数の高い項で決まるよ。"],["多項式の計算","・同類項をまとめる\n・ひき算はかっこをはずすとき**符号を全部変える**\n・数 × 多項式は分配法則","(3a + 2b) − (a − 4b) = 2a + 6b","うしろのかっこの中、全部の符号が変わるよ。"],["単項式の乗除","・かけ算：係数どうし、文字どうしをかける\n・わり算：分数の形にするか、逆数をかける","6x²y ÷ 2x = 3xy　／　(−2a)² = 4a²","わり算は逆数のかけ算にするとミスが減るよ。"],["式の値と等式の変形","・式を簡単にしてから代入すると楽になる\n・等式の変形：方程式と同じように移項して「○ = 」の形に","2x + y = 6 を y について解く → y = 6 − 2x","解く文字を左辺に残すのがコツ。"]],"m2-sim":[["連立方程式とは","2つの文字をふくむ2つの方程式を組にしたものを**連立方程式**、両方を同時に成り立たせる x、y の値の組を**解**というよ。","x + y = 5、x − y = 1 → x = 3、y = 2","文字を1つ消すのがポイントだよ。"],["加減法","2つの式をたしたりひいたりして、1つの文字を消すよ。係数がそろっていなければ、式を何倍かしてそろえる。","2x + y = 7 … ①\nx − y = 2 … ②\n① + ② → 3x = 9 → x = 3、y = 1","符号が同じならひく、違うならたす。"],["代入法","「y = 〜」や「x = 〜」の形の式があるときは、もう一方の式に**代入**して文字を消すよ。","y = 2x … ①、x + y = 9 … ②\n②に①を代入 → x + 2x = 9 → x = 3、y = 6","代入するときはかっこをつけるのを忘れずに。"],["連立方程式の利用","わからない数量が2つあるときは、x と y でおいて、2つの関係から式を2つつくるよ。","1個50円のあめと1個80円のガムを合わせて10個、640円\n→ x + y = 10、50x + 80y = 640","「個数の式」と「代金の式」をつくるのが定番。"]],"m2-lin":[["一次関数","y = ax + b の形で表される関数を**一次関数**というよ。\na は**傾き**（変化の割合）、b は**切片**（y 軸との交点）。","y = 2x + 1：傾き 2、切片 1","比例は b = 0 の一次関数なんだ。",{"t":"graph","r":[-5,5,-5,5],"fns":[{"k":"lin","a":2,"b":1}],"pts":[{"x":0,"y":1,"n":"切片 1"}]}],["変化の割合","変化の割合 = ⟦yの増加量|xの増加量⟧\n一次関数では、変化の割合はいつも一定で **a** に等しいよ。","y = 3x − 2 で x が 1 から 4 まで増えると、y は 9 増える","一次関数なら計算しなくても a が答えだよ。"],["直線の式の求め方","・傾きと1点 → y = ax + b に代入して b を求める\n・2点 → まず傾きを求めてから、1点を代入\n・2直線の交点 → 2つの式を連立方程式として解く","(1, 3)、(3, 7) を通る → 傾き ⟦7 − 3|3 − 1⟧ = 2 → y = 2x + 1","交点は連立方程式！これは入試でもよく出るよ。",{"t":"graph","r":[-5,5,-5,5],"fns":[{"k":"lin","a":1,"b":1},{"k":"lin","a":-1,"b":3}],"pts":[{"x":1,"y":2,"n":"交点 (1, 2)"}]}]],"m2-geo":[["平行線と角","・**対頂角**は等しい\n・平行線の**同位角**・**錯角**は等しい\n・逆に、同位角や錯角が等しければ2直線は平行","ℓ ∥ m のとき、錯角が等しいので ∠x = 50°","Zの形が錯角、Fの形が同位角だよ。"],["三角形と多角形の角","・三角形の内角の和は **180°**\n・外角は、となりにない2つの内角の和に等しい\n・n角形の内角の和は **180° × (n − 2)**\n・多角形の外角の和はいつでも **360°**","五角形の内角の和 = 180° × 3 = 540°","外角の和が360°なのは何角形でも同じ！"],["三角形の合同条件","① 3組の辺がそれぞれ等しい\n② 2組の辺とその間の角がそれぞれ等しい\n③ 1組の辺とその両端の角がそれぞれ等しい\n証明は「仮定 → 根拠 → 結論」の順に書くよ。","△ABC ≡ △DEF（対応する頂点の順に書く）","「その間の角」「その両端の角」を忘れないでね。"],["二等辺三角形と平行四辺形","・二等辺三角形の**底角は等しい**。頂角の二等分線は底辺を垂直に二等分する\n・平行四辺形：2組の対辺・対角がそれぞれ等しい、対角線はそれぞれの中点で交わる\n・長方形・ひし形・正方形は特別な平行四辺形","平行四辺形の対角線 → たがいに他を二等分","定義と性質を区別して覚えるとかんぺき。"]],"m2-data":[["四分位数","データを小さい順に並べて4等分する位置の値を**四分位数**というよ。\n・第1四分位数 Q1、第2四分位数 Q2（＝中央値）、第3四分位数 Q3\n・**四分位範囲** = Q3 − Q1","1,2,4,5,7,8,9,10 → Q1 = 3、Q2 = 6、Q3 = 8.5","まず中央値で前半と後半に分けてね。"],["箱ひげ図","最小値・Q1・中央値・Q3・最大値を、箱とひげで表した図。\n箱の中に、真ん中の約半分のデータが入っているよ。","箱が長い → データの散らばりが大きい","ひげの端が最小値と最大値だよ。",{"t":"box","min":20,"q1":40,"q2":55,"q3":70,"max":90,"lo":10,"hi":100,"step":10,"unit":"(点)"}],["確率","どの結果が起こることも同じ程度に期待できるとき、\n確率 = ⟦ことがらの起こる場合の数|すべての場合の数⟧\n・さいころ2個 → 全部で 36 通り\n・硬貨2枚 → 4 通り、3枚 → 8 通り\n・「〜でない確率」= 1 − 「〜である確率」","さいころ1個で偶数 → ⟦3|6⟧ = ⟦1|2⟧","表や樹形図で、もれなく数えよう。"]],"m3-fac":[["乗法公式","① (x + a)(x + b) = x² + (a + b)x + ab\n② (x + a)² = x² + 2ax + a²\n③ (x − a)² = x² − 2ax + a²\n④ (x + a)(x − a) = x² − a²","(x + 3)(x − 5) = x² − 2x − 15","公式を使うと展開がすごく速くなるよ。"],["因数分解","多項式を積の形に表すことを**因数分解**というよ。乗法公式を逆に使う。\n① まず**共通因数**をくくり出す\n② x² + px + q → 「たして p、かけて q」になる2数をさがす","x² + 5x + 6 = (x + 2)(x + 3)\nx² − 9 = (x + 3)(x − 3)","かけて q になる組から探すと見つけやすいよ。"],["平方根","2乗すると a になる数を a の**平方根**という。正の数の平方根は ±√a の2つ。\n・√a × √b = √ab\n・√(a²b) = a√b（根号の中をできるだけ小さく）\n・分母の有理化：⟦1|√2⟧ = ⟦√2|2⟧","√12 = 2√3　／　√2 × √8 = 4","√の中の2乗の数を外に出そう。"]],"m3-quad":[["関数 y = ax²","y = ax² の形で表されるとき、y は x の**2乗に比例**するというよ。\nグラフは原点を頂点とする**放物線**で、y 軸について対称。\na > 0 なら上に開き、a < 0 なら下に開く。","x = 2 のとき y = 12 → 12 = a × 4 → a = 3","a の絶対値が大きいほど、グラフの開き方は小さくなるよ。",{"t":"graph","r":[-5,5,-6,8],"fns":[{"k":"quad","a":1},{"k":"quad","a":-0.5}],"pts":[]}],["変域","x の変域に **0 がふくまれる**ときは要注意！\na > 0 なら y の最小値は 0 になるよ。グラフをかいて確かめよう。","y = x²、−2 ≦ x ≦ 3 → 0 ≦ y ≦ 9","端の値だけで決めるとまちがえやすいよ。"],["変化の割合","y = ax² で x が p から q まで増加するときの変化の割合は\n⟦aq² − ap²|q − p⟧ = **a(p + q)**\n一次関数と違って、一定ではないよ。","y = 2x²、x が 1 → 3 のとき 2 × (1 + 3) = 8","a(p + q) の公式は時短になるよ。"]],"m3-qeq":[["二次方程式とは","(x の二次式) = 0 の形の方程式を**二次方程式**というよ。解はふつう2つある。","x² − 5x + 6 = 0 → x = 2, 3","まず右辺を 0 にするのが基本。"],["因数分解で解く","AB = 0 ならば A = 0 または B = 0 を使うよ。","x² + x − 12 = 0\n(x + 4)(x − 3) = 0\nx = −4, 3","符号に気をつけて！(x + 4) なら x = −4 だよ。"],["平方根の考え・解の公式","・x² = k → x = ±√k\n・(x + m)² = k → x + m = ±√k\n・**解の公式**：ax² + bx + c = 0 の解は\nx = ⟦−b ± √(b² − 4ac)|2a⟧","2x² + 5x + 1 = 0 → x = ⟦−5 ± √17|4⟧","解の公式は因数分解できないときの切り札だよ。"],["二次方程式の利用","① x をおいて方程式をつくる\n② 解く\n③ 解が問題に合うか確かめる（長さや個数が負にならないか）","連続する2つの正の整数の積が 30 → x(x + 1) = 30 → x = 5","負の解を答えにしちゃダメな問題が多いよ。"]],"m3-geo":[["相似","形が同じで大きさが違う図形を**相似**といい、∽ で表すよ。\n対応する辺の比（**相似比**）は等しく、対応する角も等しい。\n三角形の相似条件：\n① 3組の辺の比がすべて等しい\n② 2組の辺の比とその間の角がそれぞれ等しい\n③ **2組の角がそれぞれ等しい**","相似比 2 : 3 → 面積比 4 : 9、体積比 8 : 27","証明では③の「2組の角」がいちばんよく使われるよ。"],["平行線と線分の比","DE ∥ BC のとき\n・AD : AB = AE : AC = DE : BC\n・AD : DB = AE : EC\n**中点連結定理**：MN ∥ BC、MN = ⟦1|2⟧BC","AD = 4、DB = 2、AE = 6 → EC = 3","どの辺どうしの比か、指でなぞって確かめよう。",{"t":"poly","P":{"A":[130,15],"B":[30,200],"C":[240,200],"D":[63,138],"E":[203,138]},"S":["AB","BC","CA","DE"],"par":["DE","BC"]}],["円周角の定理","・1つの弧に対する円周角は、中心角の**半分**\n・同じ弧に対する円周角はすべて等しい\n・半円の弧（直径）に対する円周角は **90°**","中心角 100° → 円周角 50°","直径を見つけたら 90° を思い出してね。",{"t":"poly","C":{"c":[130,120],"r":100},"P":{"O":[130,120],"A":[45,173],"B":[215,173],"P":[130,20]},"S":["PA","PB","OA","OB"]}],["三平方の定理","直角三角形の直角をはさむ2辺を a、b、斜辺を c とすると\n**a² + b² = c²**\n・正方形の対角線：1辺 × √2\n・正三角形の高さ：1辺 × ⟦√3|2⟧\n・2点間の距離も三平方で求められる","3, 4, 5　／　5, 12, 13　／　8, 15, 17","よく出る整数の組は覚えておくと速いよ。",{"t":"poly","P":{"A":[40,20],"B":[40,170],"C":[240,170]},"S":["AB","BC","CA"],"R":[["B","A","C"]],"L":{"AB":"a","BC":"b","CA":"c"}}]],"m3-samp":[["全数調査と標本調査","・**全数調査**：対象全部を調べる（国勢調査、健康診断）\n・**標本調査**：一部を取り出して調べ、全体を推定する（視聴率、品質検査）\n全部調べると時間や費用がかかりすぎる、または調べると製品がこわれるときは標本調査。","缶詰の品質検査 → 標本調査","「全部調べたら売る物がなくなっちゃう」ものは標本調査。"],["母集団と標本","・**母集団**：調べたい集団全体\n・**標本**：取り出した一部\n・**標本の大きさ**：標本の個数\n標本は、かたよりがないように**無作為に抽出**するよ。","生徒600人から50人を選ぶ → 母集団600人、標本の大きさ50","くじ引きや乱数で選ぶのが無作為抽出だよ。"],["標本から推定する","標本での割合と、母集団での割合はほぼ等しいと考えて計算するよ。","400個の玉から40個取り出し、白玉が6個\n→ 白玉はおよそ 400 × ⟦6|40⟧ = 60 個","答えには「およそ」をつけるのがポイント。"]],"m-nyushi":[["入試数学の進め方","・最初の**計算問題**は全問正解をねらう\n・関数・図形・確率などの大問は、(1) が誘導になっていることが多い\n・時間配分を決め、わからない問題にこだわりすぎない","大問の (1) → (2) → (3) とヒントがつながっている","見直しの時間を5分残しておこう。"],["関数と図形","放物線と直線の交点は、2つの式を連立して求めるよ。\n交点の x 座標が p、q のとき、y = ax² と直線の式は\n**傾き a(p + q)、切片 −apq** になる。","y = x² 上の x = −1、2 の点を通る直線 → y = x + 2","三角形の面積は y 軸で2つに分けると計算しやすいよ。",{"t":"graph","r":[-4,4,-1,8],"fns":[{"k":"quad","a":1},{"k":"lin","a":1,"b":2}],"pts":[{"x":-1,"y":1,"n":"A"},{"x":2,"y":4,"n":"B"}]}],["規則性と割合","・規則性：はじめのいくつかを書き出して、増え方を見つける（n 番目 → 式で表す）\n・割合：a % 増 → × (1 + ⟦a|100⟧)、a % 引き → × (1 − ⟦a|100⟧)","1, 4, 7, 10, … → n 番目は 3n − 2","表をつくって規則を見つけよう。"]]});
