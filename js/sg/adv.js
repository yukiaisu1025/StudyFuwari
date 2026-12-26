/* Study Go — 数学 応用モード（各単元60問・かなり難しい問題）
   どの問題も記述式で答える。gen(i, R) は決まった i に対して同じ問題を返す */
(function (SG) {
  'use strict';
  const { N, P, fd, fa, ex, F, gcd, SQ, sqrtSimp, sqrtStr, MINUS } = SG;
  const A = SG.advGen = SG.advGen || {};

  // ---------- 分数の計算 ----------
  const fr = (n, d) => F(n, d === undefined ? 1 : d);
  const add = (a, b) => fr(a.n * b.d + b.n * a.d, a.d * b.d);
  const sub = (a, b) => fr(a.n * b.d - b.n * a.d, a.d * b.d);
  const mul = (a, b) => fr(a.n * b.n, a.d * b.d);
  const dvd = (a, b) => fr(a.n * b.d, a.d * b.n);
  const pw = (a, k) => { let r = fr(1); for (let j = 0; j < k; j++) r = mul(r, a); return r; };
  const fD = a => fd(a.n, a.d); // 表示
  const fA = a => fa(a.n, a.d); // 答え
  const fP = a => (a.d === 1 ? P(a.n) : '(' + fd(a.n, a.d) + ')'); // かっこつき
  const Q = o => { o.inp = o.inp || 'math'; o.adv = 1; return o; };
  const sgn = n => (n < 0 ? ' ' + MINUS + ' ' + (-n) : ' + ' + n);
  const lin = (a, b, v) => ex([[a, v || 'x'], [b, '']]);
  const PYT = [[3, 4, 5], [5, 12, 13], [6, 8, 10], [8, 15, 17], [9, 12, 15], [7, 24, 25], [12, 16, 20], [20, 21, 29]];
  const nd = (a, R) => [a + 1, a - 1, a * 2, -a, a + 2].filter(v => v !== a).slice(0, 3).map(N);
  // k 番目のテンプレートを順に使う
  // 重複をさけるため、2周目以降（i ≥ 2520）はテンプレートもランダムに選ぶ
  const rot = (T) => function (i, R) { return T[i >= 2520 ? R.int(0, T.length - 1) : i % T.length](R, i); };

  // ================= 1年 数と式 =================
  A['m1-num'] = rot([
    R => { // 累乗・分数をふくむ四則
      const a = R.int(2, 4), p = R.pick([2, 3]), q = R.pick([3, 4, 5]), c = R.int(2, 3);
      const f1 = fr(-p, q), s1 = fr(-(a * a)); const f3 = pw(f1, 3); const d = fr(p * p, q * q);
      const val = sub(dvd(mul(s1, f3), d), pw(fr(-c), 3));
      return Q({ tag: '正負の数の四則', q: `次の計算をしなさい。\n${MINUS}${a}${SQ} × (${MINUS}${fd(p, q)})³ ÷ ${fd(p * p, q * q)} ${MINUS} (${MINUS}${c})³`, a: fA(val), exp: `${MINUS}${a}${SQ} = ${MINUS}${a * a}、(${MINUS}${fd(p, q)})³ = ${fD(f3)}。累乗 → 乗除 → 加減の順に計算して ${fD(val)}`, hint: '−a² と (−a)² のちがいに注意。累乗を先に計算しよう…' });
    },
    R => { // 式の値
      const a = R.nz(-3, 3), b = fr(R.pick([1, -1]), R.pick([2, 3]));
      const k1 = R.int(2, 6) * (b.d === 2 ? 4 : 9), k2 = R.int(2, 5) * b.d;
      const val = sub(mul(fr(k1 * a), pw(b, 2)), mul(fr(k2 * a * a), b));
      return Q({ tag: '式の値', q: `a = ${N(a)}、b = ${fD(b)} のとき、${k1}ab${SQ} ${MINUS} ${k2}a${SQ}b の値を求めなさい。`, a: fA(val), exp: `${k1} × ${P(a)} × ${fP(b)}${SQ} ${MINUS} ${k2} × ${P(a)}${SQ} × ${fP(b)} = ${fD(val)}`, hint: '負の数や分数は、かっこをつけて代入しよう…' });
    },
    R => { // 分数をふくむ文字式
      let a, b, c, d, p, q;
      do { p = R.pick([2, 3, 4]); q = R.pick([3, 5, 6]); a = R.int(1, 5); b = R.nz(-5, 5); c = R.int(1, 4); d = R.nz(-5, 5); } while (p === q || (a * q - c * p) === 0);
      const L = p * q / gcd(p, q); const X = a * (L / p) - c * (L / q), C0 = b * (L / p) - d * (L / q);
      const g = gcd(gcd(X, C0), L); const num = ex([[X / g, 'x'], [C0 / g, '']]); const den = L / g;
      const ans = den === 1 ? num : `⟦${num}|${den}⟧`;
      return Q({ tag: '分数の文字式', q: `次の計算をしなさい。\n⟦${lin(a, b)}|${p}⟧ ${MINUS} ⟦${lin(c, d)}|${q}⟧`, a: ans, acc: den === 1 ? [] : [`(${num.replace(/ /g, '')})/${den}`], exp: `通分すると ⟦${a * (L / p)}x${sgn(b * (L / p))} ${MINUS} (${c * (L / q)}x${sgn(d * (L / q))})|${L}⟧ = ${ans}`, hint: '通分したら、ひく式全体にかっこをつけて符号を変えよう…' });
    },
    R => { // 素因数分解の利用
      const base = R.pick([2, 3, 5, 6, 7, 10, 14, 15]); const k = R.pick([2, 3, 4, 6]); const n = base * k * k;
      return Q({ tag: '素因数分解', q: `${n} にできるだけ小さい自然数をかけて、ある自然数の2乗にしたい。どんな数をかければよいか。`, a: String(base), ch: nd(base, R), exp: `${n} = ${base} × ${k}${SQ}。${base} をかけると (${base * k})${SQ} になる`, hint: '素因数分解して、指数が奇数の素因数を探そう…' });
    },
    R => { // 整数の個数
      const a = R.int(2, 9) + R.pick([0.3, 0.5, 0.8]), b = R.int(1, 7) + R.pick([0.2, 0.6, 0.9]);
      const lo = -Math.floor(a), hi = Math.floor(b); const cnt = hi - lo + 1;
      return Q({ tag: '数の大小', q: `${MINUS}${a} より大きく ${b} より小さい整数は全部で何個あるか。`, a: String(cnt), acc: [cnt + '個'], exp: `${N(lo)} から ${hi} までの整数で ${cnt} 個（0 も数える）`, hint: '0 も整数だよ。数直線をかいて数えよう…' });
    },
    R => { // 仮平均
      const base = R.int(5, 15) * 10; const dev = []; let s;
      do { dev.length = 0; for (let j = 0; j < 5; j++) dev.push(R.int(-12, 12)); s = dev.reduce((x, y) => x + y, 0); } while (s % 5 !== 0 || s === 0);
      return Q({ tag: '正負の数の利用', q: `5人の数学のテストの点数を、基準 ${base} 点との差で表すと\n${dev.map(N).join('、')}\nでした。5人の平均点を求めなさい。`, a: String(base + s / 5), acc: [(base + s / 5) + '点'], exp: `差の平均 = (${dev.map(P).join(' + ')}) ÷ 5 = ${N(s / 5)}。平均点 = ${base} ${s < 0 ? MINUS : '+'} ${Math.abs(s / 5)} = ${base + s / 5}`, hint: '基準との差の平均を出して、基準に加えよう…' });
    },
    R => { // 規則性（文字式の利用）
      const n = R.int(8, 30);
      return Q({ tag: '文字式の利用', q: `マッチ棒を並べて正方形を横一列につなげていく。正方形を ${n} 個つくるとき、マッチ棒は何本必要か。`, a: String(3 * n + 1), acc: [(3 * n + 1) + '本'], exp: `1個目は4本、その後は1個ふえるごとに3本ずつふえるので 3n + 1 本。n = ${n} で ${3 * n + 1} 本`, hint: '正方形が1個ふえると、マッチ棒は何本ふえる？' });
    }
  ]);

  // ================= 1年 一次方程式 =================
  A['m1-eq'] = rot([
    R => { // 分数係数
      const x = R.nz(-6, 8), p = R.pick([2, 3, 4]), q = R.pick([3, 5, 6]); if (p === q) return null;
      const a = R.int(1, 4), b = R.nz(-5, 5), c = R.int(1, 3), d = R.nz(-6, 6);
      const v = sub(fr(a * x + b, p), fr(c * x + d, q));
      return Q({ tag: '分数をふくむ方程式', q: `方程式 ⟦${lin(a, b)}|${p}⟧ ${MINUS} ⟦${lin(c, d)}|${q}⟧ = ${fD(v)} を解きなさい。`, a: `x = ${N(x)}`, exp: `両辺に ${p * q / gcd(p, q)} をかけて分母をはらうと x = ${N(x)}`, hint: '両辺に分母の最小公倍数をかけよう。ひく式はかっこごと…' });
    },
    R => { // 小数係数
      const x = R.nz(-8, 10) * 2, a = R.pick([0.3, 0.4, 0.6, 0.7]), b = R.nz(-4, 4), c = R.pick([0.25, 0.15, 0.05]);
      const rhs = +(a * (x + b) - c * x).toFixed(2);
      return Q({ tag: '小数をふくむ方程式', q: `方程式 ${a}(x${sgn(b)}) = ${c}x${sgn(rhs).replace('+ -', '− ')} を解きなさい。`.replace(/\+ −/g, '−'), a: `x = ${N(x)}`, exp: `両辺を100倍して整理すると x = ${N(x)}`, hint: '両辺を 100 倍して、小数をなくそう…' });
    },
    R => { // 比例式
      let x, a, b, c, d, p, q;
      for (let t = 0; t < 40; t++) { x = R.int(1, 9); a = R.nz(-4, 4); b = R.int(1, 3); c = R.nz(-4, 4); p = R.int(2, 5); q = R.int(2, 7); if ((x + a) * q === p * (b * x + c) && x + a > 0 && b * x + c > 0) break; x = null; }
      if (x === null) { x = R.int(2, 8); a = 2; p = 3; q = 4; b = 1; c = (x + 2) * 4 / 3 - x; if (!Number.isInteger(c)) return null; }
      return Q({ tag: '比例式', q: `比例式 (x${sgn(a)}) : ${p} = (${lin(b, c)}) : ${q} を解きなさい。`, a: `x = ${N(x)}`, exp: `外項の積 = 内項の積 より ${q}(x${sgn(a)}) = ${p}(${lin(b, c)})。これを解いて x = ${x}`, hint: 'a : b = c : d ならば ad = bc だよ…' });
    },
    R => { // 追いつき
      const v1 = R.pick([60, 70, 80]), v2 = R.pick([180, 200, 240, 210]), a = R.int(4, 15);
      const t = v1 * a / (v2 - v1); if (!Number.isInteger(t)) return null;
      return Q({ tag: '方程式の利用（速さ）', q: `弟が家を出て分速 ${v1} m で歩いて駅に向かった。その ${a} 分後に、兄が同じ道を分速 ${v2} m で自転車で追いかけた。兄は家を出てから何分後に弟に追いつくか。`, a: String(t), acc: [t + '分後', t + '分'], exp: `x 分後に追いつくとすると ${v2}x = ${v1}(x + ${a})。x = ${t}`, hint: '追いつくとき、2人が進んだ道のりは等しいよ…' });
    },
    R => { // 過不足
      const n = R.int(8, 30), a = R.int(3, 5), c = a + R.int(1, 2), b = R.int(2, 12), d = (c - a) * n - b;
      if (d <= 0) return null;
      return Q({ tag: '方程式の利用（過不足）', q: `何人かの生徒に鉛筆を配る。1人 ${a} 本ずつ配ると ${b} 本余り、1人 ${c} 本ずつ配ると ${d} 本足りない。鉛筆は全部で何本あるか。`, a: String(a * n + b), acc: [(a * n + b) + '本'], exp: `生徒を x 人とすると ${a}x + ${b} = ${c}x ${MINUS} ${d}。x = ${n}。鉛筆は ${a} × ${n} + ${b} = ${a * n + b} 本`, hint: '生徒の人数を x 人として、鉛筆の本数を2通りに表そう…' });
    },
    R => { // 食塩水
      const p1 = R.pick([3, 4, 5, 6]), p2 = R.pick([10, 12, 15]), w1 = R.int(2, 6) * 100, pm = R.int(p1 + 1, p2 - 1);
      const w2 = w1 * (pm - p1) / (p2 - pm); if (!Number.isInteger(w2)) return null;
      return Q({ tag: '方程式の利用（濃度）', q: `${p1}% の食塩水 ${w1} g に ${p2}% の食塩水を何 g 混ぜると、${pm}% の食塩水になるか。`, a: String(w2), acc: [w2 + 'g'], exp: `x g 混ぜるとすると ${w1} × ⟦${p1}|100⟧ + x × ⟦${p2}|100⟧ = (${w1} + x) × ⟦${pm}|100⟧。x = ${w2}`, hint: 'ふくまれる食塩の重さで方程式をつくろう…' });
    },
    R => { // 原価と利益
      const cost = R.int(8, 40) * 100, r = R.pick([2, 3, 4, 5]), off = R.int(1, 5) * 100;
      const price = cost * (10 + r) / 10; const prof = price - off - cost; if (prof <= 0) return null;
      return Q({ tag: '方程式の利用（割合）', q: `ある品物に、原価の ${r} 割の利益を見こんで定価をつけたが、売れなかったので定価から ${off} 円引きで売ったところ、利益は ${prof} 円になった。この品物の原価は何円か。`, a: String(cost), acc: [cost + '円'], exp: `原価を x 円とすると ${(10 + r) / 10}x ${MINUS} ${off} ${MINUS} x = ${prof}。x = ${cost}`, hint: '定価は原価の (1 + 0.' + r + ') 倍だよ…' });
    },
    R => { // 解から係数
      const x = R.nz(-5, 6), a = R.nz(-6, 6), b = R.int(2, 4);
      const c = b * x - a * (x + 1); // ax + c = bx − a の解が x
      return Q({ tag: '解と係数', q: `x についての方程式 ax${sgn(c)} = ${b}x ${MINUS} a の解が x = ${N(x)} のとき、a の値を求めなさい。`.replace(' + 0 =', ' ='), a: `a = ${N(a)}`, acc: [N(a)], exp: `x = ${N(x)} を代入すると ${N(x)}a${sgn(c)} = ${b * x} ${MINUS} a。これを a について解くと a = ${N(a)}`, hint: '解を x に代入すると、a についての方程式になるよ…' });
    }
  ]);

  // ================= 1年 比例・反比例 =================
  const divs = n => { let c = 0; for (let k = 1; k <= n; k++) if (n % k === 0) c++; return c; };
  A['m1-func'] = rot([
    R => { const a = R.pick([6, 8, 12, 16, 18, 20, 24, 30, 36]); const c = divs(a) * 2;
      return Q({ tag: '反比例のグラフ', q: `反比例 y = ⟦${a}|x⟧ のグラフ上の点のうち、x 座標と y 座標がともに整数である点は全部で何個あるか。`, a: String(c), acc: [c + '個'], exp: `x は ${a} の約数（正負）。正の約数が ${divs(a)} 個なので ${c} 個`, hint: 'x が負のときも考えよう。x は ' + a + ' の約数…' }); },
    R => { const p = R.int(1, 4), q = R.int(2, 6); const a = p * q; const m = fr(q, p); const S = (p * q) / 2; // y = ax と y = a/x の交点、△OAH
      return Q({ tag: '比例と反比例', q: `比例 y = mx のグラフと反比例 y = ⟦${a}|x⟧ のグラフが、x 座標が ${p} の点 A で交わっている。m の値を求めなさい。`, a: fA(m), acc: [`m=${fA(m)}`], exp: `A(${p}, ${q})。y = mx に代入して ${q} = ${p}m より m = ${fD(m)}`, hint: 'まず反比例の式から点 A の y 座標を求めよう…' }); },
    R => { const a = R.int(3, 8), b = R.int(6, 12), k = R.int(1, Math.floor(a * b / 2) - 1);
      const t = fr(2 * k, a);
      return Q({ tag: '比例の利用（動点）', q: `AB = ${a} cm、BC = ${b} cm の長方形 ABCD がある。点 P は B を出発して辺 BC 上を C まで毎秒 1 cm で動く。△ABP の面積が ${k} cm${SQ} になるのは、出発してから何秒後か。`, a: fA(t), acc: [fA(t) + '秒後'], exp: `x 秒後の面積は y = ⟦${a}|2⟧x。${k} = ⟦${a}|2⟧x より x = ${fD(t)}`, hint: '△ABP の底辺は BP、高さは AB だよ…' }); },
    R => { const a = R.pick([12, 18, 24, 36, 48]), p = R.pick([2, 3, 4]), r = R.pick([6, 12, 8]); if (r <= p || a % p || a % r) return null;
      const inc = a / r - a / p;
      return Q({ tag: '反比例の変化', q: `y は x に反比例し、x = ${p} のとき y = ${a / p} である。x の値が ${p} から ${r} まで増加するとき、y の増加量を求めなさい。`, a: N(inc).replace(MINUS, '-'), acc: [N(inc)], exp: `y = ⟦${a}|x⟧。x = ${r} のとき y = ${a / r}。増加量は ${a / r} ${MINUS} ${a / p} = ${N(inc)}`, hint: '増加量 = 変化後 − 変化前。減ったら負の数になるよ…' }); },
    R => { const p = R.int(2, 5), a = R.int(2, 4) * p, b = R.int(1, 4); // A(p, a/p ...) 三角形の面積
      const yA = a / p; const S = yA * b; // 点 A(p, yA), B(-b, 0)... area of △OAB with B on x-axis at (2b,0)
      return Q({ tag: '座標と面積', q: `反比例 y = ⟦${a}|x⟧ のグラフ上に x 座標が ${p} の点 A をとる。x 軸上に点 B(${2 * b}, 0) をとるとき、原点 O と A、B を結んだ △OAB の面積を求めなさい。`, a: String(S), acc: [S + 'cm2'], exp: `A(${p}, ${yA})。底辺 OB = ${2 * b}、高さ ${yA} なので ${2 * b} × ${yA} ÷ 2 = ${S}`, hint: 'OB を底辺とすると、高さは A の y 座標だよ…' }); },
    R => { const g = R.pick([['くぎ', '本', 4], ['画用紙', '枚', 6], ['ビー玉', '個', 5], ['ねじ', '本', 3]]); const n0 = R.int(2, 5) * 10, w0 = n0 * g[2] + R.int(0, 0); const n = R.int(12, 60) * 5; const w = g[2] * n;
      return Q({ tag: '比例の利用', q: `同じ${g[0]} ${n0}${g[1]}の重さをはかると ${w0} g だった。同じ${g[0]}をたくさん用意して重さをはかると ${w} g だった。${g[0]}はおよそ何${g[1]}あるか。`, a: String(n), acc: [n + g[1]], exp: `1${g[1]}あたり ${w0} ÷ ${n0} = ${g[2]} g。${w} ÷ ${g[2]} = ${n}`, hint: '重さは数に比例するよ。1つあたりの重さを求めよう…' }); }
  ]);

  // ================= 1年 データの活用 =================
  A['m1-data'] = rot([
    R => { // 度数分布表から平均
      const w = R.pick([5, 10]); const lo = R.int(1, 4) * w; const f = [R.int(1, 4), R.int(3, 8), R.int(5, 10), R.int(2, 6), R.int(1, 3)];
      const n = f.reduce((x, y) => x + y, 0); const mids = f.map((_, k) => lo + w * k + w / 2); const s = mids.reduce((x, m, k) => x + m * f[k], 0);
      const mean = +(s / n).toFixed(1);
      return Q({ tag: '度数分布表と平均', q: `右の度数分布表から、平均値を求めなさい（小数第2位を四捨五入）。`, fig: { t: 'table', head: ['階級', '度数'], rows: f.map((c, k) => [`${lo + w * k}以上${lo + w * (k + 1)}未満`, String(c)]).concat([['合計', String(n)]]) }, a: String(mean), exp: `（階級値 × 度数）の合計 ${s} ÷ ${n} = ${mean}`, hint: '各階級の真ん中の値（階級値）に度数をかけてたそう…' });
    },
    R => { // 累積相対度数
      const f = [R.int(1, 5), R.int(3, 8), R.int(4, 9), R.int(2, 6), R.int(1, 4)]; const n = f.reduce((x, y) => x + y, 0); const k = R.int(1, 3);
      const c = f.slice(0, k + 1).reduce((x, y) => x + y, 0); const v = +(c / n).toFixed(2);
      const w = 10, lo = 140;
      return Q({ tag: '累積相対度数', q: `右の表は、ある学級の身長の度数分布表である。${lo + w * (k + 1)} cm 未満の生徒の累積相対度数を求めなさい（小数第3位を四捨五入）。`, fig: { t: 'table', head: ['身長（cm）', '度数'], rows: f.map((x, j) => [`${lo + w * j}以上${lo + w * (j + 1)}未満`, String(x)]) }, a: String(v), exp: `${lo + w * (k + 1)} cm 未満は ${c} 人。${c} ÷ ${n} = ${v}`, hint: 'いちばん小さい階級から度数をたしてから、合計でわろう…' });
    },
    R => { // 平均から未知数
      const n = R.int(5, 8); const m = R.int(60, 80); const vals = []; for (let j = 0; j < n - 1; j++) vals.push(m + R.int(-15, 15));
      const x = m * n - vals.reduce((a, b) => a + b, 0); if (x < 0 || x > 100) return null;
      return Q({ tag: '平均値', q: `${n} 人のテストの得点は ${vals.join('、')}、x 点で、平均点は ${m} 点だった。x の値を求めなさい。`, a: String(x), acc: [x + '点'], exp: `合計は ${m} × ${n} = ${m * n}。x = ${m * n} ${MINUS} ${vals.reduce((a, b) => a + b, 0)} = ${x}`, hint: '平均 × 人数 = 合計 だよ…' });
    },
    R => { // 中央値
      const n = R.pick([8, 10, 12]); const vs = []; for (let j = 0; j < n; j++) vs.push(R.int(1, 30));
      const s = vs.slice().sort((a, b) => a - b); const med = (s[n / 2 - 1] + s[n / 2]) / 2;
      return Q({ tag: '中央値', q: `次のデータの中央値を求めなさい。\n${R.shuffle(vs).join('、')}`, a: String(med), exp: `小さい順に並べると ${s.join('、')}。${n / 2} 番目と ${n / 2 + 1} 番目の平均で ${med}`, hint: 'データが偶数個のときは、真ん中の2つの平均だよ…' });
    },
    R => { // 最頻値と範囲を同時に
      const base = R.int(20, 40), m = R.int(1, 4), lo = R.int(2, 6), hi = R.int(5, 12); const vs = [base, base + m, base + m, base + R.int(3, 4), base - lo, base + m, base + hi, base - 1]; const mode = base + m; const rng = hi + lo;
      return Q({ tag: '代表値と範囲', q: `次のデータの「最頻値」と「範囲」の和を求めなさい。\n${R.shuffle(vs).join('、')}`, a: String(mode + rng), exp: `最頻値 ${mode}、範囲 ${base + hi} ${MINUS} ${base - lo} = ${rng}。和は ${mode + rng}`, hint: '範囲 = 最大値 − 最小値 だよ…' });
    },
    R => { // 相対度数から度数
      const n = R.pick([40, 50, 25, 20]); const r = R.pick([0.15, 0.2, 0.24, 0.32, 0.36, 0.4]); const c = n * r; if (!Number.isInteger(c)) return null;
      return Q({ tag: '相対度数', q: `全体で ${n} 人のデータで、ある階級の相対度数が ${r} だった。この階級の度数は何人か。`, a: String(c), acc: [c + '人'], exp: `度数 = 相対度数 × 総度数 = ${r} × ${n} = ${c}`, hint: '相対度数 = その階級の度数 ÷ 総度数 だよ…' });
    }
  ]);

  // ================= 2年 単項式・多項式 =================
  const FORMULAS = [
    ['S = ⟦1|2⟧(a + b)h', 'b', 'b = ⟦2S|h⟧ − a', ['b=2s/h-a', 'b=(2s-ah)/h']],
    ['V = ⟦1|3⟧πr²h', 'h', 'h = ⟦3V|πr²⟧', ['h=3v/πr2', 'h=3v/(πr2)']],
    ['ℓ = 2(a + b)', 'a', 'a = ⟦ℓ|2⟧ − b', ['a=ℓ/2-b', 'a=(ℓ-2b)/2']],
    ['m = ⟦a + b + c|3⟧', 'c', 'c = 3m − a − b', ['c=3m-a-b', 'c=-a-b+3m']],
    ['3x − 2y = 6', 'y', 'y = ⟦3|2⟧x − 3', ['y=3/2x-3', 'y=(3x-6)/2', 'y=3x/2-3']],
    ['S = 2πr(r + h)', 'h', 'h = ⟦S|2πr⟧ − r', ['h=s/2πr-r', 'h=s/(2πr)-r', 'h=(s-2πr2)/2πr']],
    ['4a − 3b + 2c = 0', 'b', 'b = ⟦4a + 2c|3⟧', ['b=(4a+2c)/3', 'b=4/3a+2/3c']],
    ['y = ⟦2x − z|5⟧', 'x', 'x = ⟦5y + z|2⟧', ['x=(5y+z)/2', 'x=5/2y+1/2z']]
  ];
  A['m2-exp'] = rot([
    R => { // 単項式の乗除と式の値
      const x = fr(R.pick([-1, 1]), R.pick([2, 3])), y = fr(R.nz(-3, 3));
      const a = R.int(2, 6) * 3, b = R.int(2, 4), c = R.int(1, 3);
      // a x^2 y ÷ (−b x) × c y = -(a c / b) x y^2
      const coef = fr(-a * c, b); const val = mul(mul(coef, x), pw(y, 2));
      return Q({ tag: '式の値', q: `x = ${fD(x)}、y = ${N(y.n)} のとき、${a}x${SQ}y ÷ (${MINUS}${b}x) × ${c}y の値を求めなさい。`, a: fA(val), exp: `式を簡単にすると ${fD(coef).replace('⟦', '⟦')}xy${SQ}。代入して ${fD(val)}`, hint: '先に式を簡単にしてから代入すると楽だよ…' });
    },
    R => { // 分数の多項式
      let a, b, c, d, p, q;
      do { p = R.pick([2, 3, 4]); q = R.pick([3, 6, 4, 5]); a = R.int(1, 5); b = R.nz(-4, 4); c = R.int(1, 4); d = R.nz(-4, 4); } while (p === q);
      const L = p * q / gcd(p, q); const X = a * L / p - c * L / q, Y = b * L / p - d * L / q; if (!X || !Y) return null;
      const g = gcd(gcd(X, Y), L); const num = ex([[X / g, 'x'], [Y / g, 'y']]); const den = L / g;
      return Q({ tag: '多項式の計算', q: `次の計算をしなさい。\n⟦${ex([[a, 'x'], [b, 'y']])}|${p}⟧ ${MINUS} ⟦${ex([[c, 'x'], [d, 'y']])}|${q}⟧`, a: den === 1 ? num : `⟦${num}|${den}⟧`, acc: den === 1 ? [] : [`(${num.replace(/ /g, '')})/${den}`], exp: `通分して分子を計算すると ${den === 1 ? num : `⟦${num}|${den}⟧`}`, hint: '通分したら、ひく式の分子にかっこをつけよう…' });
    },
    R => { const f = R.pick(FORMULAS);
      return Q({ tag: '等式の変形', q: `等式 ${f[0]} を ${f[1]} について解きなさい。`, a: f[2], acc: f[3], exp: f[2], hint: `${f[1]} 以外の文字を数と考えて、${f[1]} = の形にしよう…` }); },
    R => { // 多項式の加減（3つ）
      const c = [R.nz(-5, 5), R.nz(-5, 5), R.nz(-5, 5), R.nz(-5, 5)]; const k = R.int(2, 4), m = R.int(2, 4);
      const X = k * c[0] - m * c[2], Y = k * c[1] - m * c[3];
      return Q({ tag: '多項式の計算', q: `次の計算をしなさい。\n${k}(${ex([[c[0], 'a'], [c[1], 'b']])}) ${MINUS} ${m}(${ex([[c[2], 'a'], [c[3], 'b']])})`, a: ex([[X, 'a'], [Y, 'b']]), exp: `分配法則でかっこをはずして同類項をまとめると ${ex([[X, 'a'], [Y, 'b']])}`, hint: 'ひく方のかっこは、すべての項の符号が変わるよ…' }); },
    R => { // 文字式の利用（2けたの数）
      const s = R.pick([9, 11]); const d = R.int(2, 7);
      return Q({ tag: '式による説明', q: s === 9 ? `2けたの自然数から、その数の十の位の数と一の位の数を入れかえた数をひくと、差はいつも何の倍数になるか（1より大きい最大のもの）。` : `2けたの自然数と、その数の十の位の数と一の位の数を入れかえた数の和は、いつも何の倍数になるか（1より大きい最大のもの）。`, a: String(s), ch: ['3', '10', String(20 - s)], exp: s === 9 ? '(10a + b) − (10b + a) = 9(a − b)。9の倍数' : '(10a + b) + (10b + a) = 11(a + b)。11の倍数', hint: '十の位を a、一の位を b として 10a + b と表そう…' }); },
    R => { // 体積比
      const k = R.int(2, 3);
      return Q({ tag: '文字式の利用', q: `円柱 A の底面の半径を ${k} 倍、高さを ⟦1|${k * k * 2}⟧ にした円柱 B をつくる。B の体積は A の体積の何倍か。`, a: '1/2', acc: ['0.5'], exp: `V = πr²h。(${k}r)² × ⟦h|${k * k * 2}⟧ = ⟦1|2⟧r²h。⟦1|2⟧倍`, hint: '半径を k 倍すると底面積は k² 倍だよ…' }); }
  ]);

  // ================= 2年 連立方程式 =================
  const xyAns = (x, y) => ({ a: `x = ${N(x)}, y = ${N(y)}`, acc: [`x=${x},y=${y}`, `(${x},${y})`], cmp: 'xy' });
  A['m2-sim'] = rot([
    R => { // 分数・小数をふくむ
      const x = R.nz(-6, 6) * 2, y = R.nz(-6, 6) * 3; const a = R.pick([2, 4]), b = 3;
      const e1 = fr(x, a); const v1 = add(e1, fr(y, b));
      const c = R.pick([0.2, 0.3, 0.5]), d = R.pick([0.1, 0.4]); const v2 = +(c * x - d * y).toFixed(2);
      return Q(Object.assign({ tag: '分数・小数の連立方程式', q: `次の連立方程式を解きなさい。\n⟦x|${a}⟧ + ⟦y|${b}⟧ = ${fD(v1)}\n${c}x ${MINUS} ${d}y = ${N(v2)}`, exp: `上の式に ${a * b / gcd(a, b)}、下の式に 10 をかけて整数にしてから解くと x = ${N(x)}, y = ${N(y)}`, hint: '分数は分母の最小公倍数、小数は 10 をかけて整数にしよう…' }, xyAns(x, y)));
    },
    R => { // 解から係数
      const x = R.nz(-4, 5), y = R.nz(-4, 5), a = R.nz(-4, 4), b = R.nz(-4, 4); if (a === b || x === y) return null;
      const c1 = a * x + b * y, c2 = b * x + a * y;
      return Q({ tag: '連立方程式と係数', q: `x, y についての連立方程式\nax + by = ${N(c1)}\nbx + ay = ${N(c2)}\nの解が x = ${N(x)}, y = ${N(y)} のとき、a, b の値を求めなさい。`, a: `a = ${N(a)}, b = ${N(b)}`, acc: [`a=${a},b=${b}`, `(${a},${b})`], cmp: 'xy', exp: `解を代入すると a, b の連立方程式 ${ex([[x, 'a'], [y, 'b']])} = ${N(c1)}、${ex([[y, 'a'], [x, 'b']])} = ${N(c2)}。解くと a = ${N(a)}, b = ${N(b)}`, hint: '解を代入すると、a と b についての連立方程式になるよ…' });
    },
    R => { // 2けたの数
      const t = R.int(1, 8), o = R.int(t + 1, 9); const s = t + o, d = 9 * (o - t);
      return Q({ tag: '連立方程式の利用（整数）', q: `2けたの自然数があり、十の位の数と一の位の数の和は ${s} である。また、十の位の数と一の位の数を入れかえた数は、もとの数より ${d} 大きい。もとの自然数を求めなさい。`, a: String(10 * t + o), exp: `十の位を x、一の位を y とすると x + y = ${s}、(10y + x) − (10x + y) = ${d}。x = ${t}, y = ${o}`, hint: '十の位を x、一の位を y として、数は 10x + y と表すよ…' });
    },
    R => { // 速さ（2区間）
      const v1 = R.pick([3, 4]), v2 = R.pick([12, 15, 10]), x = R.int(2, 9), y = R.int(3, 12); const T = fr(x * v2 + y * v1, v1 * v2);
      if (T.d !== 1 && T.d !== 2 && T.d !== 4 && T.d !== 3) return null;
      const min = T.n * 60 / T.d; if (!Number.isInteger(min)) return null;
      return Q({ tag: '連立方程式の利用（速さ）', q: `A 町から ${x + y} km 離れた B 町まで行くのに、途中の P 地点までは時速 ${v1} km で歩き、P 地点から B 町までは時速 ${v2} km の自転車で進んだところ、全体で ${min} 分かかった。A 町から P 地点までの道のりは何 km か。`, a: String(x), acc: [x + 'km'], exp: `AP = x km、PB = y km とすると x + y = ${x + y}、⟦x|${v1}⟧ + ⟦y|${v2}⟧ = ⟦${min}|60⟧。x = ${x}`, hint: '時間 = 道のり ÷ 速さ。分は時間になおそう…' });
    },
    R => { // 割合の増減
      const m = R.int(10, 30) * 10, f = R.int(10, 30) * 10, a = R.pick([5, 10, 20]), b = R.pick([5, 10, 15]); const dm = m * a / 100, df = f * b / 100; const tot = dm - df;
      if (!Number.isInteger(dm) || !Number.isInteger(df) || tot === 0) return null;
      return Q({ tag: '連立方程式の利用（割合）', q: `ある中学校の昨年の生徒数は ${m + f} 人だった。今年は昨年より男子が ${a}% 増え、女子が ${b}% 減ったので、全体で ${Math.abs(tot)} 人${tot > 0 ? '増えた' : '減った'}。今年の男子の生徒数は何人か。`, a: String(m + dm), acc: [(m + dm) + '人'], exp: `昨年の男子を x、女子を y とすると x + y = ${m + f}、⟦${a}|100⟧x − ⟦${b}|100⟧y = ${tot}。x = ${m}。今年の男子は ${m} × ${(100 + a) / 100} = ${m + dm}`, hint: 'まず昨年の男子・女子を x, y として式をつくろう。答えは今年の人数だよ…' });
    },
    R => { // 3つの式（A = B = C 型）
      const x = R.nz(-5, 5), y = R.nz(-5, 5), a = R.int(1, 4), b = R.nz(-3, 3), c = R.int(1, 3); const C = a * x + b * y; const d = (C - c * x) / y;
      if (!Number.isInteger(d) || d === 0 || a * d - b * c === 0) return null;
      return Q(Object.assign({ tag: 'A = B = C の形', q: `次の方程式を解きなさい。\n${ex([[a, 'x'], [b, 'y']])} = ${ex([[c, 'x'], [d, 'y']])} = ${N(C)}`, exp: `${ex([[a, 'x'], [b, 'y']])} = ${N(C)} と ${ex([[c, 'x'], [d, 'y']])} = ${N(C)} を連立して解くと x = ${N(x)}, y = ${N(y)}`, hint: 'A = C、B = C の2つの式をつくろう…' }, xyAns(x, y)));
    }
  ]);

  // ================= 2年 一次関数 =================
  A['m2-lin'] = rot([
    R => { // 2点を通る直線と別の直線の交点
      const x1 = R.int(-4, 0), x2 = R.int(1, 4); const m = R.nz(-3, 3), b = R.nz(-4, 4); const y1 = m * x1 + b, y2 = m * x2 + b;
      const m2 = R.nz(-3, 3); if (m2 === m) return null; const X = R.int(-4, 4); const Y = m * X + b; const b2 = Y - m2 * X;
      return Q({ tag: '2直線の交点', cmp: 'xy', q: `2点 (${N(x1)}, ${N(y1)})、(${x2}, ${N(y2)}) を通る直線と、直線 y = ${lin(m2, b2)} の交点の座標を求めなさい。`, a: `(${N(X)}, ${N(Y)})`, acc: [`(${X},${Y})`, `x=${X},y=${Y}`], exp: `2点を通る直線は y = ${lin(m, b)}。連立して解くと (${N(X)}, ${N(Y)})`, hint: 'まず2点を通る直線の式を求めよう…' });
    },
    R => { // 2直線とx軸でできる三角形
      let a, b, c, d, X, Y;
      for (let t = 0; t < 40; t++) { X = R.int(-3, 3); Y = R.int(2, 6); a = R.int(1, 3); c = -R.int(1, 3); b = Y - a * X; d = Y - c * X; if ((-b / a) !== (-d / c) && Number.isInteger(b / a * 2) && Number.isInteger(d / c * 2)) break; }
      const p = -b / a, q = -d / c; const S = Math.abs(q - p) * Y / 2;
      return Q({ tag: '直線と面積', q: `2直線 y = ${lin(a, b)}、y = ${lin(c, d)} と x 軸で囲まれた三角形の面積を求めなさい。`, a: String(S), acc: [String(S)], exp: `x 軸との交点は x = ${N(p)}、${N(q)}。2直線の交点は (${N(X)}, ${Y})。面積は ${Math.abs(q - p)} × ${Y} ÷ 2 = ${S}`, hint: '底辺は x 軸上の2点の間、高さは2直線の交点の y 座標…' });
    },
    R => { // 面積を2等分する直線
      const A0 = [R.int(-2, 2) * 2, R.int(3, 6) * 2], B0 = [-R.int(1, 4) * 2, 0], C0 = [R.int(1, 4) * 2, 0];
      const M = [(B0[0] + C0[0]) / 2, 0]; if (M[0] === A0[0]) return null; const m = fr(A0[1] - M[1], A0[0] - M[0]); const bb = sub(fr(A0[1]), mul(m, fr(A0[0])));
      const ans = `y = ${m.d === 1 ? lin(m.n, 0).replace(/ \+ 0$/, '') : fD(m) + 'x'}${bb.n === 0 ? '' : (bb.n < 0 ? ' − ' : ' + ') + fD(fr(Math.abs(bb.n), bb.d))}`;
      return Q({ tag: '面積の2等分', q: `3点 A(${N(A0[0])}, ${A0[1]})、B(${N(B0[0])}, 0)、C(${C0[0]}, 0) を頂点とする △ABC がある。点 A を通り、△ABC の面積を2等分する直線の式を求めなさい。`, a: ans.replace('1x', 'x').replace('y = −1x', 'y = −x'), acc: [`y=${fA(m)}x${bb.n < 0 ? '' : '+'}${fA(bb)}`.replace('+0', '').replace(/^y=1x/, 'y=x').replace(/^y=-1x/, 'y=-x')], exp: `BC の中点 M(${N(M[0])}, 0) を通ればよい。2点 A、M を通る直線の式は ${ans}`, hint: '頂点を通って面積を2等分する直線は、向かいの辺の中点を通るよ…' });
    },
    R => { // 3直線が1点で交わる
      const X = R.nz(-3, 3), Y = R.nz(-4, 4); const a = R.nz(-2, 3), c = R.nz(-3, 2); if (a === c) return null; const b = Y - a * X, d = Y - c * X;
      const k = R.nz(-3, 3); if (X === 0) return null; const m = (Y - k) / X; if (!Number.isInteger(m)) return null;
      return Q({ tag: '交点を通る直線', q: `3直線 y = ${lin(a, b)}、y = ${lin(c, d)}、y = ax${sgn(k)} が1点で交わるとき、a の値を求めなさい。`, a: `a = ${N(m)}`, acc: [N(m)], exp: `はじめの2直線の交点は (${N(X)}, ${N(Y)})。y = ax${sgn(k)} に代入して ${N(Y)} = ${N(X)}a${sgn(k)}。a = ${N(m)}`, hint: 'まず2直線の交点を求めて、3本目の式に代入しよう…' });
    },
    R => { // 動点（グラフ）
      const a = R.int(4, 8), b = R.int(6, 10), t = R.int(a + 1, a + b - 1);
      const y = a * (t - a) / 2; if (!Number.isInteger(y * 2)) return null;
      return Q({ tag: '一次関数と動点', q: `AB = ${a} cm、BC = ${b} cm の長方形 ABCD の周上を、点 P が A を出発して A → B → C の順に毎秒 1 cm で進む。出発して ${t} 秒後の △ABP の面積を求めなさい。`, a: String(y), acc: [y + 'cm2'], exp: `${t} 秒後、P は BC 上で BP = ${t - a} cm。△ABP = ${a} × ${t - a} ÷ 2 = ${y}`, hint: `P が辺 BC 上にあるのは ${a} 秒後から。BP の長さを考えよう…` });
    },
    R => { // 料金のグラフ（一次関数の利用）
      const base = R.int(5, 15) * 100, per = R.int(2, 6) * 10, base2 = base + R.int(5, 15) * 100, per2 = per - R.int(1, 2) * 10; if (per2 <= 0) return null;
      const x = (base2 - base) / (per - per2); if (!Number.isInteger(x)) return null;
      return Q({ tag: '一次関数の利用', q: `携帯電話の料金プランがある。A プランは基本料金 ${base} 円で、1分あたり ${per} 円。B プランは基本料金 ${base2} 円で、1分あたり ${per2} 円。2つのプランの料金が等しくなるのは、通話時間が何分のときか。`, a: String(x), acc: [x + '分'], exp: `${base} + ${per}x = ${base2} + ${per2}x より x = ${x}`, hint: '料金を y 円、通話時間を x 分として2つの式をつくろう…' });
    }
  ]);

  // ================= 2年 図形 =================
  A['m2-geo'] = rot([
    R => { const a = R.int(3, 14) * 4; const ans = 90 + a / 2; return Q({ tag: '三角形の角', q: `△ABC で ∠A = ${a}° である。∠B と ∠C の二等分線の交点を P とするとき、∠BPC の大きさを求めなさい。`, a: String(ans), acc: [ans + '°'], exp: `∠B + ∠C = ${180 - a}°。その半分は ${(180 - a) / 2}°。∠BPC = 180° − ${(180 - a) / 2}° = ${ans}°`, hint: '∠PBC + ∠PCB は (∠B + ∠C) の半分だよ…' }); },
    R => { const a = R.int(3, 14) * 4; const ans = 90 - a / 2; return Q({ tag: '三角形の角', q: `△ABC で ∠A = ${a}° である。頂点 B、C における外角の二等分線の交点を Q とするとき、∠BQC の大きさを求めなさい。`, a: String(ans), acc: [ans + '°'], exp: `B、C の外角の和は 360° − (180° − ${a}°) = ${180 + a}°。その半分 ${(180 + a) / 2}° を 180° からひいて ${ans}°`, hint: '外角 = 180° − 内角。2つの外角の半分の和を考えよう…' }); },
    R => { const n = R.int(5, 20); const ext = 360 / n; if (!Number.isInteger(ext)) return null; const diag = n * (n - 3) / 2;
      return Q({ tag: '多角形の角', q: `1つの外角が ${ext}° である正多角形の対角線は全部で何本あるか。`, a: String(diag), acc: [diag + '本'], exp: `360 ÷ ${ext} = ${n} より正${n}角形。対角線は ${n} × (${n} − 3) ÷ 2 = ${diag} 本`, hint: 'まず何角形かを求めよう。n 角形の対角線は n(n − 3) ÷ 2 本…' }); },
    R => { const k = R.int(2, 5); const n = 2 * k + 2; return Q({ tag: '多角形の角', q: `内角の和が外角の和の ${k} 倍になる多角形は何角形か。`, a: `${n}角形`, acc: [String(n)], exp: `180(n − 2) = 360 × ${k} より n = ${n}`, hint: '外角の和はいつも 360° だよ…' }); },
    R => { const a = R.int(4, 8), b = a + R.int(2, 6); return Q({ tag: '平行四辺形', q: `平行四辺形 ABCD で AB = ${a} cm、AD = ${b} cm である。∠A の二等分線と辺 BC の交点を E とするとき、EC の長さを求めなさい。`, a: String(b - a), acc: [(b - a) + 'cm'], exp: `AD ∥ BC より ∠DAE = ∠AEB（錯角）。∠BAE = ∠AEB なので △ABE は二等辺三角形で BE = ${a}。EC = ${b} − ${a} = ${b - a} cm`, hint: '錯角を使うと、二等辺三角形が見つかるよ…' }); },
    R => { const a = R.int(20, 50), b = R.int(20, 60); const x = a + b; return Q({ tag: '平行線と角', q: `2本の平行な直線 ℓ、m の間に点 P がある。ℓ 上の点 A、m 上の点 B と P を結ぶと、ℓ と AP のつくる角が ${a}°、m と BP のつくる角が ${b}°（どちらも P の側の角）になった。∠APB の大きさを求めなさい。`, a: String(x), acc: [x + '°'], exp: `P を通り ℓ に平行な直線をひくと、錯角より ∠APB = ${a}° + ${b}° = ${x}°`, hint: 'P を通って ℓ、m に平行な補助線をひいてみよう…' }); },
    R => { const a0 = R.int(20, 40) * 2, a = a0 < 60 ? a0 : a0 - 26; const x = (180 - a) / 2 - (180 - (180 - a) / 2 * 2) / 2; const base = (180 - a) / 2;
      return Q({ tag: '二等辺三角形', q: `AB = AC の二等辺三角形 ABC で、∠A = ${a}° である。辺 AC 上に BC = BD となる点 D をとるとき、∠ABD の大きさを求めなさい。`, a: String(base - (180 - 2 * base)), acc: [(base - (180 - 2 * base)) + '°'], exp: `底角は ${base}°。△BCD も二等辺三角形で ∠BDC = ${base}°、∠DBC = ${180 - 2 * base}°。∠ABD = ${base}° − ${180 - 2 * base}° = ${base - (180 - 2 * base)}°`, hint: '△BCD も二等辺三角形。2つの二等辺三角形の底角を順に求めよう…' }); }
  ]);

  // ================= 2年 データ（箱ひげ図・確率） =================
  const dice = (f) => { let c = 0; for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) if (f(a, b)) c++; return fr(c, 36); };
  const DICE = [
    ['出た目の和が素数になる', (a, b) => [2, 3, 5, 7, 11].includes(a + b)],
    ['出た目の積が偶数になる', (a, b) => (a * b) % 2 === 0],
    ['a ÷ b が整数になる', (a, b) => a % b === 0],
    ['点 (a, b) が直線 y = x + 1 より上にある', (a, b) => b > a + 1],
    ['10a + b が 4 の倍数になる', (a, b) => (10 * a + b) % 4 === 0],
    ['a と b の最大公約数が 1 になる', (a, b) => gcd(a, b) === 1],
    ['√(ab) が整数になる', (a, b) => Number.isInteger(Math.sqrt(a * b))],
    ['2a + b ≦ 8 になる', (a, b) => 2 * a + b <= 8],
    ['出た目の差の絶対値が 2 以上になる', (a, b) => Math.abs(a - b) >= 2],
    ['a ＞ b かつ a + b が奇数になる', (a, b) => a > b && (a + b) % 2 === 1]
  ];
  A['m2-data'] = rot([
    R => { const d = R.pick(DICE); const p = dice(d[1]); return Q({ tag: '2つのさいころ', q: `大小2つのさいころを同時に投げ、大きいさいころの出た目を a、小さいさいころの出た目を b とする。${d[0]}確率を求めなさい。`, a: fA(p), exp: `36通りのうち、条件にあうのは ${p.n * 36 / p.d} 通り。確率 ${fD(p)}`, hint: '表をかいて 36 通りを調べよう…' }); },
    R => { const n = R.int(4, 6); const m = R.pick([3, 4]); let c = 0, t = 0; for (let a = 1; a <= n; a++) for (let b = 1; b <= n; b++) if (a !== b) { t++; if ((10 * a + b) % m === 0) c++; } const p = fr(c, t); if (!c) return null;
      return Q({ tag: 'カードの確率', q: `1 から ${n} までの数字を1つずつ書いた ${n} 枚のカードから続けて2枚ひき、1枚目を十の位、2枚目を一の位として2けたの数をつくる。この数が ${m} の倍数になる確率を求めなさい。`, a: fA(p), exp: `できる数は ${t} 通り。${m} の倍数は ${c} 通り。確率 ${fD(p)}`, hint: '樹形図で全部の数を書き出そう…' }); },
    R => { const n = R.pick([3, 4]); const k = R.int(1, n - 1); let c = 0; const C = (a, b) => { let r = 1; for (let j = 0; j < b; j++) r = r * (a - j) / (j + 1); return r; }; for (let j = k; j <= n; j++) c += C(n, j); const p = fr(c, 2 ** n);
      return Q({ tag: '硬貨の確率', q: `${n} 枚の硬貨を同時に投げるとき、表が ${k} 枚以上出る確率を求めなさい。`, a: fA(p), exp: `全部で ${2 ** n} 通り。表が ${k} 枚以上は ${c} 通り。確率 ${fD(p)}`, hint: '「〜以上」は、反対の場合を考えると楽なこともあるよ…' }); },
    R => { const r = R.int(2, 4), w = R.int(2, 3); const t = (r + w) * (r + w - 1) / 2; const same = r * (r - 1) / 2 + w * (w - 1) / 2; const p = fr(same, t);
      return Q({ tag: '玉の確率', q: `袋の中に赤玉が ${r} 個、白玉が ${w} 個入っている。この袋から同時に2個取り出すとき、2個が同じ色である確率を求めなさい。`, a: fA(p), exp: `取り出し方は全部で ${t} 通り。同じ色は 赤赤 ${r * (r - 1) / 2} 通り + 白白 ${w * (w - 1) / 2} 通り = ${same} 通り。確率 ${fD(p)}`, hint: '玉に 赤1、赤2… と番号をつけて区別しよう…' }); },
    R => { const n = R.pick([9, 11]); const vs = []; for (let j = 0; j < n; j++) vs.push(R.int(10, 60)); const s = vs.slice().sort((a, b) => a - b);
      const h = (n - 1) / 2; const lo = s.slice(0, h), hi = s.slice(h + 1); const q = l => (l.length % 2 ? l[(l.length - 1) / 2] : (l[l.length / 2 - 1] + l[l.length / 2]) / 2); const iqr = q(hi) - q(lo);
      return Q({ tag: '四分位範囲', q: `次のデータの四分位範囲を求めなさい。\n${R.shuffle(vs).join('、')}`, a: String(iqr), exp: `小さい順に ${s.join('、')}。第1四分位数 ${q(lo)}、第3四分位数 ${q(hi)}。四分位範囲は ${iqr}`, hint: '中央値で前半・後半に分けて、それぞれの中央値を求めよう（データが奇数個なら中央値はどちらにも入れない）…' }); },
    R => { const n = R.int(4, 5); const t = n * (n - 1) * (n - 2) / 6; const nm = ['A', 'B', 'C', 'D', 'E'].slice(0, n); const p = fr((n - 1) * (n - 2) / 2, t);
      return Q({ tag: 'くじ引きと組み合わせ', q: `${nm.join('、')} の ${n} 人の中から、くじびきで3人の代表を選ぶ。A が選ばれる確率を求めなさい。`, a: fA(p), exp: `3人の選び方は ${t} 通り。A をふくむのは残り ${n - 1} 人から2人を選ぶ ${(n - 1) * (n - 2) / 2} 通り。確率 ${fD(p)}`, hint: '選ばれない2人（または選ばれる3人）の組を書き出そう…' }); }
  ]);

  // ================= 3年 因数分解 =================
  A['m3-fac'] = rot([
    R => { const a = R.int(2, 5), p = R.int(1, 6); return Q({ tag: '共通因数と公式', q: `次の式を因数分解しなさい。\n${a}x${SQ}y ${MINUS} ${a * p * p}y`, a: `${a}y(x + ${p})(x − ${p})`, acc: [`${a}y(x-${p})(x+${p})`], exp: `共通因数 ${a}y をくくり出すと ${a}y(x${SQ} − ${p * p})。さらに ${a}y(x + ${p})(x − ${p})`, hint: 'まず共通因数をくくり出してから公式を使おう…' }); },
    R => { const p = R.nz(-5, 5), q = R.nz(-5, 5); if (p === q) return null; const s = -(p + q), t = p * q; const k = R.int(1, 4);
      // (x+k)^2 + s(x+k) + t = (x+k-p)(x+k-q)
      const f1 = k - p, f2 = k - q; const fx = v => (v === 0 ? 'x' : `(x${sgn(v)})`);
      return Q({ tag: '置きかえ', q: `次の式を因数分解しなさい。\n(x + ${k})${SQ}${s === 0 ? '' : ` ${s < 0 ? MINUS : '+'} ${Math.abs(s) === 1 ? '' : Math.abs(s)}(x + ${k})`}${sgn(t)}`, a: `${fx(f1)}${fx(f2)}`, acc: [`${fx(f2)}${fx(f1)}`.replace(/ /g, '')], exp: `x + ${k} = M とおくと M${SQ}${sgn(s)}M${sgn(t)} = (M${sgn(-p)})(M${sgn(-q)})。M をもどして ${fx(f1)}${fx(f2)}`, hint: '同じかたまり (x + ' + k + ') を M とおきかえよう…' }); },
    R => { const n = R.int(2, 9) * 10 + R.pick([1, 9, 2, 8]); const m = Math.round(n / 10) * 10; const d = Math.abs(n - m); const ans = n * n;
      return Q({ tag: '計算のくふう', q: `乗法公式を利用して、${n}${SQ} を計算しなさい。`, a: String(ans), exp: `${n}${SQ} = (${m} ${n > m ? '+' : MINUS} ${d})${SQ} = ${m * m} ${n > m ? '+' : MINUS} ${2 * m * d} + ${d * d} = ${ans}`, hint: 'きりのよい数との和や差で表そう…' }); },
    R => { const a = R.int(5, 9) * 10 + R.int(1, 4), b = 100 - a + R.int(-1, 1) * 0; return Q({ tag: '計算のくふう', q: `次の計算をしなさい。\n${a}${SQ} ${MINUS} ${b}${SQ}`, a: String(a * a - b * b), exp: `(${a} + ${b})(${a} − ${b}) = ${a + b} × ${a - b} = ${a * a - b * b}`, hint: 'a² − b² = (a + b)(a − b) を使おう…' }); },
    R => { const r = R.pick([2, 3, 5, 6, 7]), k = R.int(1, 5); // x = √r + k → x^2 - 2kx + k^2 = r
      return Q({ tag: '式の値', q: `x = √${r} + ${k} のとき、x${SQ} ${MINUS} ${2 * k}x + ${k * k} の値を求めなさい。`, a: String(r), exp: `x${SQ} − ${2 * k}x + ${k * k} = (x − ${k})${SQ} = (√${r})${SQ} = ${r}`, hint: '式を因数分解してから代入しよう…' }); },
    R => { const s = R.nz(-6, 6), p = R.nz(-8, 8); const ans = s * s - 2 * p; return Q({ tag: '式の値', q: `a + b = ${N(s)}、ab = ${N(p)} のとき、a${SQ} + b${SQ} の値を求めなさい。`, a: String(ans), exp: `a${SQ} + b${SQ} = (a + b)${SQ} − 2ab = ${s * s} − (${2 * p}) = ${ans}`.replace('− (-', '+ (').replace(/\(([0-9]+)\)/, '$1'), hint: '(a + b)² = a² + 2ab + b² を変形しよう…' }); },
    R => { const a = R.nz(-4, 5), b = R.nz(-5, 4), c = R.nz(-3, 3); // (x+a)(x+b) - (x+c)^2
      const X = a + b - 2 * c, C = a * b - c * c; return Q({ tag: '式の展開', q: `次の計算をしなさい。\n(x${sgn(a)})(x${sgn(b)}) ${MINUS} (x${sgn(c)})${SQ}`, a: ex([[X, 'x'], [C, '']]), exp: `x${SQ}${sgn(a + b)}x${sgn(a * b)} − (x${SQ}${sgn(2 * c)}x${sgn(c * c)}) = ${ex([[X, 'x'], [C, '']])}`, hint: 'ひく方の展開はかっこをつけたままにして、符号に注意…' }); }
  ]);

  // ================= 3年 二次関数 =================
  A['m3-quad'] = rot([
    R => { const a = R.pick([1, 2, 3, -1, -2, 0.5]), p = R.nz(-4, 3), q = R.int(p + 1, p + 5); const r = a * (p + q);
      return Q({ tag: '変化の割合', q: `関数 y = ${a === 1 ? '' : a === -1 ? MINUS : a === 0.5 ? '⟦1|2⟧' : N(a)}x${SQ} について、x の値が ${N(p)} から ${N(q)} まで増加するときの変化の割合を求めなさい。`, a: N(r).replace(MINUS, '-'), acc: [N(r)], exp: `y = ax² で x が p から q まで増加するときの変化の割合は a(p + q) = ${N(a)} × (${N(p)} + ${N(q)}) = ${N(r)}`, hint: '(y の増加量) ÷ (x の増加量) を計算しよう…' }); },
    R => { const a = R.pick([1, 2, -1, -2, 0.5]), p = -R.int(1, 4), q = R.int(1, 5); const m = Math.max(p * p, q * q) * a; const lo = a > 0 ? 0 : m, hi = a > 0 ? m : 0;
      const s = `${N(lo)} ≦ y ≦ ${N(hi)}`;
      return Q({ tag: '変域', q: `関数 y = ${a === 1 ? '' : a === -1 ? MINUS : a === 0.5 ? '⟦1|2⟧' : N(a)}x${SQ} で、x の変域が ${N(p)} ≦ x ≦ ${q} のとき、y の変域を求めなさい。`, a: s, acc: [`${lo}<=y<=${hi}`], exp: `x = 0 をふくむので、y は 0 が${a > 0 ? '最小' : '最大'}。x = ${Math.abs(p) > q ? N(p) : q} で y = ${N(m)}。${s}`, hint: 'x の変域に 0 がふくまれるときは、y = 0 が最大か最小になるよ…' }); },
    R => { const a = R.pick([1, 0.5]); const p = -R.int(1, 3) * (a === 0.5 ? 2 : 1), q = R.int(1, 3) * (a === 0.5 ? 2 : 1); const b = -a * p * q; const S = b * (q - p) / 2;
      return Q({ tag: '放物線と面積', q: `関数 y = ${a === 1 ? '' : '⟦1|2⟧'}x${SQ} のグラフと直線 ℓ が2点 A、B で交わり、A、B の x 座標はそれぞれ ${N(p)}、${q} である。原点を O とするとき、△OAB の面積を求めなさい。`, a: String(S), acc: [String(S)], exp: `直線 AB と y 軸の交点は (0, ${b})。△OAB = ${b} × ${q - p} ÷ 2 = ${S}`, hint: '直線と y 軸の交点で、△OAB を2つの三角形に分けよう…' }); },
    R => { const a = R.int(2, 5), t1 = R.int(1, 3), t2 = t1 + R.int(1, 3); const v = a * (t1 + t2);
      return Q({ tag: '二次関数の利用', q: `ある斜面でボールを転がすと、転がり始めてから x 秒間に転がる距離は y = ${a}x${SQ} (m) で表される。${t1} 秒後から ${t2} 秒後までの平均の速さは秒速何 m か。`, a: String(v), acc: [v + 'm'], exp: `変化の割合 = ${a}(${t1} + ${t2}) = ${v}。秒速 ${v} m`, hint: '平均の速さは変化の割合と同じだよ…' }); },
    R => { const m = R.nz(-3, 3) * 2, p = R.int(1, 3); const q = m - p; if (q === p) return null; // a(p+q) = slope with a=1
      const s = R.nz(-6, 6) * 2, pp = R.nz(-3, 3), qq = pp + 2; const a = fr(s, pp + qq); if (pp + qq === 0) return null;
      return Q({ tag: '変化の割合と比例定数', q: `関数 y = ax${SQ} で、x の値が ${N(pp)} から ${N(qq)} まで増加するときの変化の割合が、一次関数 y = ${s}x + 3 の変化の割合と等しい。a の値を求めなさい。`, a: fA(a), acc: [`a=${fA(a)}`], exp: `a(${N(pp)} + ${N(qq)}) = ${s} より a = ${fD(a)}`, hint: 'y = ax² の変化の割合は a(p + q) だよ…' }); },
    R => { const a = R.pick([1, 2]), k = R.int(2, 5); const y = a * k * k; const t = 2 * k; const S = t * y / 2; // 点A(k,y) B(-k,y) と O の三角形
      return Q({ tag: '放物線と図形', q: `関数 y = ${a === 1 ? '' : a}x${SQ} のグラフ上に y 座標が ${y} の点 A、B をとる（A の x 座標は正）。△OAB の面積を求めなさい。`, a: String(S), acc: [String(S)], exp: `A(${k}, ${y})、B(${MINUS}${k}, ${y})。AB = ${t}、高さ ${y}。面積 ${S}`, hint: 'y 座標が同じ2点は y 軸について対称だよ…' }); }
  ]);

  // ================= 3年 二次方程式 =================
  const quadStr = (b, c) => `x${SQ}${b === 0 ? '' : ' ' + (b < 0 ? MINUS : '+') + ' ' + (Math.abs(b) === 1 ? '' : Math.abs(b)) + 'x'}${c === 0 ? '' : sgn(c)}`;
  A['m3-qeq'] = rot([
    R => { const b = R.nz(-7, 7), c = R.nz(-6, 6); const D = b * b - 4 * c; const s = Math.sqrt(D); if (D <= 0 || Number.isInteger(s)) return null;
      const sp = sqrtSimp(D); let num, den = 2; let k = sp.k; const g = gcd(gcd(Math.abs(b), k), 2);
      const bb = -b / g, kk = k / g; den = 2 / g; const rt = (kk === 1 ? '' : kk) + '√' + sp.r; num = `${bb === 0 ? '' : N(bb) + ' '}± ${rt}`;
      const ans = den === 1 ? `x = ${num}` : `x = ⟦${num}|${den}⟧`;
      return Q({ tag: '解の公式', q: `二次方程式 ${quadStr(b, c)} = 0 を解きなさい。`, a: ans, acc: [ans.replace('x = ', '').replace(/⟦(.*)\|(\d)⟧/, '($1)/$2')], exp: `解の公式より x = ⟦${N(-b)} ± √${D}|2⟧ = ${ans.replace('x = ', '')}`, hint: 'x = (−b ± √(b² − 4ac)) ÷ 2a。ルートの中を簡単にして約分しよう…' }); },
    R => { const r1 = R.nz(-6, 6), r2 = R.nz(-6, 6); if (r1 === r2) return null; const b = -(r1 + r2), c = r1 * r2;
      return Q({ tag: '解と係数', q: `二次方程式 x${SQ} + ax ${c < 0 ? MINUS : '+'} ${Math.abs(c)} = 0 の解の1つが x = ${N(r1)} のとき、a の値ともう1つの解を「a = 〇, x = 〇」の形で答えなさい。`, a: `a = ${N(b)}, x = ${N(r2)}`, acc: [`a=${b},x=${r2}`], cmp: 'xy', exp: `x = ${N(r1)} を代入すると ${r1 * r1} + ${P(r1)}a ${c < 0 ? MINUS : '+'} ${Math.abs(c)} = 0 より a = ${N(b)}。${quadStr(b, c)} = 0 を解くと x = ${N(r1)}, ${N(r2)}。もう1つの解は ${N(r2)}`, hint: 'まず解を代入して a を求め、もとの方程式を解こう…' }); },
    R => { const a = R.int(10, 20), b = R.int(12, 24), w = R.int(1, 3); const S = (a - w) * (b - w);
      return Q({ tag: '二次方程式の利用（道幅）', q: `縦 ${a} m、横 ${b} m の長方形の土地に、縦と横に同じ幅の道を1本ずつ十字につくり、残りを畑にしたところ、畑の面積は ${S} m${SQ} になった。道の幅は何 m か。`, a: String(w), acc: [w + 'm'], exp: `道の幅を x m とすると (${a} − x)(${b} − x) = ${S}。x = ${w}（もう一方の解は問題に合わない）`, hint: '道をはしに寄せて考えると、畑は1つの長方形になるよ…' }); },
    R => { const n = R.int(4, 15); const p = n * (n + 1); return Q({ tag: '二次方程式の利用（整数）', q: `連続する2つの正の整数があり、それぞれの2乗の和は ${n * n + (n + 1) * (n + 1)} である。この2つの整数のうち小さい方を求めなさい。`, a: String(n), exp: `x${SQ} + (x + 1)${SQ} = ${n * n + (n + 1) * (n + 1)} を解くと x = ${n}, ${MINUS}${n + 1}。x は正なので ${n}`, hint: '小さい方を x とすると、大きい方は x + 1…' }); },
    R => { const a = R.int(8, 14), t = R.int(2, a - 2); const S = t * (a - t) / 2; // P from A to B, Q from B to C, both 1cm/s; △PBQ: PB = a - t, BQ = t
      if (!Number.isInteger(S * 2)) return null; const other = a - t;
      return Q({ tag: '二次方程式の利用（動点）', q: `1辺 ${a} cm の正方形 ABCD で、点 P は A を出発して辺 AB 上を B まで、点 Q は P と同時に B を出発して辺 BC 上を C まで、どちらも毎秒 1 cm で動く。△PBQ の面積が ${S} cm${SQ} になるのは何秒後か。小さい方を答えなさい。`, a: String(Math.min(t, other)), acc: [Math.min(t, other) + '秒後'], exp: `x 秒後、PB = ${a} − x、BQ = x。⟦1|2⟧x(${a} − x) = ${S} より x = ${Math.min(t, other)}, ${Math.max(t, other)}`, hint: 'x 秒後の PB と BQ を x で表そう…' }); },
    R => null
  ]);
  // 最後のテンプレートは解が2つ正になることがあるので、確実に1つにしぼれる形に置きかえる
  A['m3-qeq'] = (function (base) {
    // 6番目のテンプレートは下の fix を使う
    const fix = R => { const k = R.int(3, 12); const m = R.int(1, k - 1); // x^2 - m x = k^2 - m k  → x = k or x = m-k (<0)
      const c = k * k - m * k; return Q({ tag: '二次方程式の利用', q: `ある正の数を2乗した数から、その数の ${m} 倍をひくと ${c} になった。ある正の数を求めなさい。`, a: String(k), exp: `x${SQ} − ${m}x − ${c} = 0 → (x − ${k})(x + ${k - m}) = 0。x は正なので ${k}`, hint: '式を整理して因数分解しよう。負の解は問題に合わないよ…' }); };
    return function (i, R) { const k = i >= 2520 ? R.int(0, 5) : i % 6; return k === 5 ? fix(R) : base(k, R); };
  })(A['m3-qeq']);

  // ================= 3年 相似・円・三平方 =================
  A['m3-geo'] = rot([
    R => { const [a, b, c] = R.pick(PYT); const k = R.int(1, 2); const x1 = R.int(-4, 2), y1 = R.int(-4, 2); return Q({ tag: '2点間の距離', q: `2点 A(${N(x1)}, ${N(y1)})、B(${N(x1 + a * k)}, ${N(y1 + b * k)}) の距離を求めなさい。`, a: String(c * k), exp: `√(${a * k}${SQ} + ${b * k}${SQ}) = ${c * k}`, hint: 'x 座標の差と y 座標の差を2辺とする直角三角形を考えよう…' }); },
    R => { const a = R.int(2, 6), b = R.int(2, 6), c = R.int(2, 8); const d2 = a * a + b * b + c * c; return Q({ tag: '直方体の対角線', q: `縦 ${a} cm、横 ${b} cm、高さ ${c} cm の直方体の対角線の長さを求めなさい。`, a: sqrtStr(d2), acc: [sqrtStr(d2) + 'cm'], exp: `√(${a}${SQ} + ${b}${SQ} + ${c}${SQ}) = √${d2} = ${sqrtStr(d2)}`, hint: '対角線² = 縦² + 横² + 高さ² だよ…' }); },
    R => { const a = R.int(1, 6) * 2; const S = a * a / 4; return Q({ tag: '正三角形の面積', q: `1辺 ${a} cm の正三角形の面積を求めなさい。`, a: `${S === 1 ? '' : S}√3`, acc: [`${S}√3cm2`], exp: `高さは ${a / 2}√3 cm。面積 ${a} × ${a / 2}√3 ÷ 2 = ${S}√3`, hint: '高さは 1辺 × √3/2 だよ…' }); },
    R => { const p = R.int(2, 6), q = R.int(2, 6), r = R.int(3, 9) * (p + q); const de = r * p / (p + q); return Q({ tag: '平行線と線分の比', q: `△ABC の辺 AB 上に点 D、辺 AC 上に点 E があり、DE ∥ BC である。AD = ${p} cm、DB = ${q} cm、BC = ${r} cm のとき、DE の長さを求めなさい。`, a: String(de), acc: [de + 'cm'], exp: `AD : AB = DE : BC より ${p} : ${p + q} = x : ${r}。x = ${de}`, hint: 'DE : BC は AD : DB ではなく AD : AB だよ…' }); },
    R => { const a = R.int(2, 4), b = R.int(a + 1, 6); const V = R.int(2, 6) * a ** 3; const W = V / a ** 3 * b ** 3; return Q({ tag: '相似な立体', q: `相似な2つの立体 P、Q があり、相似比は ${a} : ${b} である。P の体積が ${V} cm³ のとき、Q の体積を求めなさい。`, a: String(W), acc: [W + 'cm3'], exp: `体積比は ${a}³ : ${b}³ = ${a ** 3} : ${b ** 3}。${V} × ⟦${b ** 3}|${a ** 3}⟧ = ${W}`, hint: '相似比 a : b のとき、体積比は a³ : b³…' }); },
    R => { const a = R.int(50, 130), b = R.int(55, 125); return Q({ tag: '円に内接する四角形', q: `円に内接する四角形 ABCD で、∠ABC = ${a}°、∠BAD = ${b}° である。辺 DC を C の方へ延長した直線上に点 E をとるとき、∠BCE と ∠ADC の大きさの和を求めなさい。`, a: String(b + 180 - a), acc: [(b + 180 - a) + '°'], exp: `円に内接する四角形の外角は、となりあう内角の対角に等しいので ∠BCE = ∠BAD = ${b}°。対角の和は 180° なので ∠ADC = ${180 - a}°。和は ${b + 180 - a}°`, hint: '対角の和は 180°。外角は、そのとなりの内角の対角と等しいよ…' }); },
    R => { const [r, h, l] = R.pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15]]); const V = r * r * h / 3; return Q({ tag: '円錐の体積', q: `底面の半径が ${r} cm、母線の長さが ${l} cm の円錐の体積を求めなさい（円周率は π）。`, a: `${V}π`, acc: [`${V}πcm3`], exp: `高さは √(${l}${SQ} − ${r}${SQ}) = ${h}。体積 ⟦1|3⟧ × π × ${r}${SQ} × ${h} = ${V}π`, hint: 'まず三平方の定理で高さを求めよう…' }); },
    R => { const ab = R.int(3, 8), ac = R.int(3, 8), bc = Math.max(Math.abs(ab - ac) + 1, Math.min(ab + ac - 1, R.int(4, 12))); if (ab === ac) return null; const bd = fr(bc * ab, ab + ac); return Q({ tag: '角の二等分線と比', q: `△ABC で AB = ${ab} cm、AC = ${ac} cm、BC = ${bc} cm である。∠A の二等分線と辺 BC の交点を D とするとき、BD の長さを求めなさい。`, a: fA(bd), acc: [fA(bd) + 'cm'], exp: `BD : DC = AB : AC = ${ab} : ${ac}。BD = ${bc} × ⟦${ab}|${ab + ac}⟧ = ${fD(bd)}`, hint: '角の二等分線は、向かいの辺を2辺の比に分けるよ…' }); },
    R => { const a = R.int(20, 70); return Q({ tag: '円周角', q: `円 O の周上に3点 A、B、C があり、∠AOB = ${2 * a}°（中心角）である。点 C が弧 AB をふくまない側にあるとき ∠ACB の大きさを求めなさい。`, a: String(a), acc: [a + '°'], exp: `円周角は同じ弧に対する中心角の半分。${2 * a}° ÷ 2 = ${a}°`, hint: '円周角 = 中心角 ÷ 2…' }); }
  ]);

  // ================= 3年 標本調査 =================
  A['m3-samp'] = rot([
    R => { const m = R.int(5, 20) * 10, n = R.int(4, 10) * 10, k = R.int(2, 8); const N0 = m * n / k; if (!Number.isInteger(N0 / 10)) return null;
      return Q({ tag: '標本調査（捕獲・再捕獲）', q: `池にいる魚の数を調べるため、${m} 匹をつかまえて印をつけて池にもどした。数日後に ${n} 匹をつかまえたところ、印のついた魚が ${k} 匹いた。池にいる魚はおよそ何匹と考えられるか。`, a: String(N0), acc: [N0 + '匹', '約' + N0], exp: `${k} : ${n} = ${m} : x より x = ${N0}`, hint: '標本の中の割合と、池全体の割合が等しいと考えよう…' }); },
    R => { const b = R.int(2, 6) * 50, n = R.int(3, 8) * 10, k = R.int(2, 8); const tot = b * n / k; const w = tot - b; if (!Number.isInteger(w / 10)) return null;
      return Q({ tag: '標本調査（推定）', q: `袋の中に白い碁石がたくさん入っている。この袋に黒い碁石 ${b} 個を入れてよく混ぜ、${n} 個取り出したところ、黒い碁石が ${k} 個ふくまれていた。袋の中の白い碁石はおよそ何個と考えられるか。`, a: String(w), acc: [w + '個'], exp: `全体を x 個とすると ${k} : ${n} = ${b} : x より x = ${tot}。白は ${tot} − ${b} = ${w} 個`, hint: '求めるのは白い碁石だけ。黒の分をひくのを忘れずに…' }); },
    R => { const n = R.pick([200, 250, 400, 500]), d = R.int(2, 9), N0 = R.int(2, 9) * 10000; const x = N0 * d / n;
      return Q({ tag: '標本調査（不良品）', q: `ある工場で作った製品から ${n} 個を無作為に取り出して調べると、${d} 個が不良品だった。この工場で ${N0} 個の製品を作るとき、不良品はおよそ何個ふくまれると考えられるか。`, a: String(x), acc: [x + '個'], exp: `${N0} × ⟦${d}|${n}⟧ = ${x}`, hint: '標本での不良品の割合を、全体にかけよう…' }); },
    R => { const n = R.int(3, 6) * 10, k = R.int(5, 20), tot = R.int(3, 8) * 100; const x = Math.round(tot * k / n / 10) * 10;
      return Q({ tag: '標本調査（推定）', q: `ある中学校の生徒 ${tot} 人から ${n} 人を無作為に選んで調べたところ、毎朝朝食を食べない人が ${k} 人いた。全校で朝食を食べない生徒はおよそ何人と考えられるか。一の位を四捨五入して答えなさい。`, a: String(x), acc: [x + '人'], exp: `${tot} × ⟦${k}|${n}⟧ = ${+(tot * k / n).toFixed(2)}。一の位を四捨五入して ${x}`, hint: '全体 × 標本での割合。最後に四捨五入…' }); },
    R => { const m = R.int(3, 8) * 10, s = R.int(2, 5) * 10, k = R.int(1, 4) + 1; const x = m * s / k; if (!Number.isInteger(x)) return null;
      return Q({ tag: '標本調査（推定）', q: `ある本のページ数は ${m * 10} ページである。無作為に選んだ ${k * 2} ページに出てくる「の」の字を数えると、合計 ${s * k * 2 / k} 個だった。この本全体の「の」の字はおよそ何個と考えられるか。`.replace(`${s * k * 2 / k}`, String(s * 2)), a: String(m * 10 * s / k), acc: [String(m * 10 * s / k) + '個'], exp: `1ページあたり ${s * 2} ÷ ${k * 2} = ${s / k} 個。${m * 10} × ${s / k} = ${m * 10 * s / k}`, hint: 'まず1ページあたりの平均を求めよう…' }); }
  ]);

  // ================= 入試（各単元の応用からまんべんなく） =================
  const MA = ['m1-num', 'm1-eq', 'm1-func', 'm1-data', 'm2-exp', 'm2-sim', 'm2-lin', 'm2-geo', 'm2-data', 'm3-fac', 'm3-quad', 'm3-qeq', 'm3-geo', 'm3-samp'];
  A['m-nyushi'] = function (i, R) {
    const src = MA[(i * 5 + Math.floor(i / MA.length)) % MA.length];
    const q = A[src](i * 7 + 3, R); if (!q) return null;
    q.tag = '入試：' + ((SG.UNIT_NAMES && SG.UNIT_NAMES[src]) || q.tag);
    return q;
  };
})(SG);

/* Study Go — 応用モード（国語・英語・理科・社会）
   ふだんの問題データから、むずかしい形式の問題をつくる。
   ・正誤の組み合わせ／誤っているもの／正しいものの数（理科・社会）
   ・用語を漢字で書く、2〜3問の連問（すべて正解で得点）
   ・英文の誤りを見つけて直す、和文英訳、不要な語が1つある並べかえ（英語）
   ・誤字の訂正、作品名と作者、季語と季節と作者（国語）
   連問は w:'fill'（図なし）で、blanks に {k, q, a, acc, inp} を入れる */
(function (SG) {
  'use strict';
  const A = SG.advGen = SG.advGen || {};
  const KK = ['ア', 'イ', 'ウ', 'エ', 'オ'];
  const NUMS = ['1', '2', '3'];
  const uniq = a => [...new Set(a)];
  const rot = (T) => function (i, R) { return T[i >= 2520 ? R.int(0, T.length - 1) : i % T.length](R, i); };
  // 連問（すべて正解で得点）
  function multi(o) {
    const blanks = o.parts.map((p, j) => ({ k: NUMS[j], q: p.q, a: String(p.a), acc: p.acc || [], inp: p.inp || 'kana', un: p.un || '', ph: p.ph || '' }));
    return { q: o.q, w: 'fill', mode: 'fill', blanks, a: blanks.map(b => `（${b.k}）${b.a}`).join('　'), tag: o.tag, exp: o.exp || '', hint: o.hint || 'ひとつずつ落ちついて考えよう…', passage: o.passage };
  }
  // 2つの問いの答えの組み合わせ（選択式）
  function combo(o) {
    const [x, y] = o.items; const f = (a, b) => `（1）${a}　（2）${b}`;
    const wx = x.ch.filter(c => c !== x.a), wy = y.ch.filter(c => c !== y.a); if (!wx.length || !wy.length) return null;
    const ans = f(x.a, y.a);
    const ch = uniq([f(x.a, wy[0]), f(wx[0], y.a), f(wx[wx.length > 1 ? 1 : 0], wy[wy.length > 1 ? 1 : 0])]).filter(c => c !== ans);
    return { q: `${o.q}\n（1）${x.q}\n（2）${y.q}`, a: ans, ch, mode: 'choice', tag: o.tag, exp: o.exp || `（1）${x.a}　（2）${y.a}`, hint: o.hint || '2つとも正しいものだけが正解だよ…', passage: o.passage };
  }

  // ================= 理科・社会：用語集（G）・知識（F）・年表（E）・テンプレート（C）から =================
  const stmt = (g, d) => `「${g.t}」は、${d}である。`;
  // にせの説明：同じ分野で、同じ種類のもの（「〜法則」「〜人物」など語尾が同じ）の説明と入れかえる
  const tail = d => String(d).slice(-2);
  const swapD = (G, g, R) => {
    const pool = G.filter(x => x !== g && x.d !== g.d && x.t !== g.t);
    const tiers = [x => x.tag === g.tag && tail(x.d) === tail(g.d), x => tail(x.d) === tail(g.d), x => x.tag === g.tag, () => true];
    for (const f of tiers) { const c = pool.filter(f); if (c.length) return R.pick(c).d; }
    return null;
  };
  function knowFormats(gen, field) {
    const G = gen.G || [], F = gen.F || [], E = (gen.E || []), C = gen.C || [];
    const T = [];
    const pickG = (R, k) => { for (let t = 0; t < 20; t++) { const s = R.sample(G, k); if (new Set(s.map(x => x.t)).size === k && new Set(s.map(x => x.d)).size === k) return s; } return null; };
    if (G.length >= 6) {
      // 正誤の組み合わせ
      T.push(R => {
        const s = pickG(R, 2); if (!s) return null; const tv = [R.chance(0.5), R.chance(0.5)];
        const ds = s.map((g, j) => (tv[j] ? g.d : swapD(G, g, R))); if (ds.some(d => !d)) return null;
        const lab = v => (v ? '正' : '誤'); const a = `X：${lab(tv[0])}　Y：${lab(tv[1])}`;
        const all = ['X：正　Y：正', 'X：正　Y：誤', 'X：誤　Y：正', 'X：誤　Y：誤'];
        return { q: `次の文 X・Y の正誤の組み合わせとして正しいものを選びなさい。\nX　${stmt(s[0], ds[0])}\nY　${stmt(s[1], ds[1])}`, a, ch: all.filter(c => c !== a), mode: 'choice', tag: '正誤の判断', exp: s.map((g, j) => `${'XY'[j]}：${tv[j] ? '正しい' : '誤り'}。「${g.t}」は${g.d}。`).join('\n'), hint: 'どちらか一方だけ知っていても選べないよ。1文ずつ正誤を決めよう…' };
      });
      // 誤っているものを選ぶ（4文）
      T.push(R => {
        const s = pickG(R, 4); if (!s) return null; const k = R.int(0, 3); const d = swapD(G, s[k], R); if (!d) return null;
        const lines = s.map((g, j) => `${KK[j]}　${stmt(g, j === k ? d : g.d)}`);
        return { q: `次のうち、誤っているものを1つ選びなさい。\n${lines.join('\n')}`, a: KK[k], ch: KK.slice(0, 4).filter((_, j) => j !== k), mode: 'choice', tag: '誤りの発見', exp: `${KK[k]} が誤り。「${s[k].t}」は${s[k].d}。（${d}のは「${(G.find(x => x.d === d) || {}).t || '別の用語'}」）`, hint: '4つすべての文を確かめよう。用語と説明の組み合わせに注意…' };
      });
      // 正しいものの数
      T.push(R => {
        const s = pickG(R, 4); if (!s) return null; const tv = s.map(() => R.chance(0.5)); if (!tv.some(Boolean)) tv[R.int(0, 3)] = true; const n = tv.filter(Boolean).length;
        const ds = s.map((g, j) => (tv[j] ? g.d : swapD(G, g, R))); if (ds.some(d => !d)) return null;
        return { q: `次の文のうち、正しいものはいくつあるか。\n${s.map((g, j) => `${KK[j]}　${stmt(g, ds[j])}`).join('\n')}`, a: `${n}つ`, ch: ['1', '2', '3', '4'].filter(v => +v !== n).map(v => v + 'つ'), mode: 'choice', tag: '正誤の判断', exp: s.map((g, j) => `${KK[j]}：${tv[j] ? '正' : '誤（「' + g.t + '」は' + g.d + '）'}`).join('\n') + `\n正しいものは ${n} つ。`, hint: '「ぜんぶ正しい」こともあるよ。1文ずつ確かめよう…' };
      });
      // 用語を漢字（またはカタカナ）で書く
      T.push(R => {
        const g = R.pick(G); const kan = /[\u4e00-\u9fff]/.test(g.t);
        return { q: `${g.d}を何というか。${kan ? '漢字' : 'カタカナ'}で書きなさい。`, a: g.t, acc: g.alt.filter(x => /[\u4e00-\u9fff]/.test(x) || !kan), inp: 'ja', mode: 'input', tag: g.tag || '用語', exp: `${g.t}（${g.r}）：${g.d}。`, hint: `${g.t.length}文字の用語だよ…` };
      });
      // 用語2つの連問
      T.push(R => {
        const s = pickG(R, 2); if (!s) return null;
        return multi({ q: '次の（1）・（2）にあてはまる用語をそれぞれ書きなさい（ひらがなでもよい）。', parts: s.map(g => ({ q: g.d, a: g.t, acc: [g.r].concat(g.alt), inp: 'kana' })), tag: '用語の連問', exp: s.map((g, j) => `（${j + 1}）${g.t}：${g.d}。`).join('\n') });
      });
    }
    if (F.length >= 2) {
      // 知識問題2つの組み合わせ
      T.push(R => {
        const s = R.sample(F.filter(f => (f[2] || []).length >= 2 && String(f[1]).length <= 22 && !(f[5] && f[5].fig)), 2); if (s.length < 2 || s[0][0] === s[1][0]) return null;
        return combo({ q: '次の（1）・（2）の答えの組み合わせとして正しいものを選びなさい。', items: s.map(f => ({ q: f[0], a: String(f[1]), ch: f[2].map(String) })), tag: '知識の組み合わせ', exp: s.map((f, j) => `（${j + 1}）${f[1]}。${f[4] || ''}`).join('\n') });
      });
    }
    if (C.length) {
      // 計算・図の問題を記述で（選択肢なし）
      T.push((R, i) => {
        for (let t = 0; t < 8; t++) { let q = null; try { q = R.pick(C)(R, R.int(0, 2519)); } catch (e) { q = null; } if (q && q.mode !== 'choice' && !q.w) { q = Object.assign({}, q, { mode: 'input' }); q.tag = q.tag || '計算'; return q; } }
        return null;
      });
      // 計算2つの連問
      T.push(R => {
        const qs = [];
        for (let t = 0; t < 16 && qs.length < 2; t++) { let q = null; try { q = R.pick(C)(R, R.int(0, 2519)); } catch (e) { q = null; } if (q && q.inp === 'num' && !q.fig && !q.w && !qs.some(x => x.q === q.q)) qs.push(q); }
        if (qs.length < 2) return null;
        return multi({ q: '次の（1）・（2）に答えなさい（数字で）。', parts: qs.map(q => ({ q: q.q, a: q.a, acc: q.acc, inp: 'num', un: q.un })), tag: '計算の連問', exp: qs.map((q, j) => `（${j + 1}）${q.exp || q.a}`).join('\n'), hint: '単位に気をつけて、1問ずつ計算しよう…' });
      });
    }
    if (E.filter(e => !e.ap).length >= 6) {
      // 4つのできごとを古い順に（記号の並べかえ）
      T.push(R => {
        let s = null; for (let t = 0; t < 30; t++) { const c = R.sample(E.filter(e => e.y > -5000), 4); if (c.length === 4 && new Set(c.map(e => e.y)).size === 4) { s = c; break; } } if (!s) return null;
        const lab = KK.slice(0, 4); const sorted = s.map((e, k) => [e, lab[k]]).sort((a, b) => a[0].y - b[0].y); const ans = sorted.map(x => x[1]);
        return { q: `次のできごとを古い順に並べかえ、記号で答えなさい。\n${s.map((e, k) => `${lab[k]}　${e.ev}`).join('\n')}`, a: ans.join('→'), order: ans, w: 'order', sep: '→', mode: 'order', tag: '年代の並べかえ', exp: sorted.map(x => `${x[1]}（${SG.SO ? SG.SO.yTxt(x[0]) : x[0].y + '年'}）`).join('→'), hint: 'まず、いちばん古いものと新しいものを決めよう…' };
      });
      // 年の連問
      T.push(R => {
        const ad = E.filter(e => e.y > 0 && !e.ap); const s = R.sample(ad, 2); if (s.length < 2 || s[0].y === s[1].y) return null;
        return multi({ q: '次のできごとが起こった年を、それぞれ西暦で答えなさい。', parts: s.map(e => ({ q: e.ev, a: String(e.y), inp: 'num', un: '年' })), tag: '年代', exp: s.map((e, j) => `（${j + 1}）${e.y}年：${e.ev}`).join('\n'), hint: '前後のできごととのつながりで年を思い出そう…' });
      });
    }
    return T;
  }

  // ================= 英語 =================
  const EN = s => s;
  // 「（　）」をふくむ問題から、完成した英文と日本語訳をとり出す
  function enSrc(q) {
    if (q.passage || q.w) return null;
    const lines = String(q.q).split('\n'); if (lines.length < 2) return null;
    const ix = lines.findIndex((l, k) => k > 0 && /（　）/.test(l) && /[A-Za-z]/.test(l)); if (ix < 0) return null;
    const ln = lines[ix]; if ((ln.match(/（　）/g) || []).length !== 1 || /=|—|\?\s*—|A:|B:/.test(ln)) return null;
    const ja = (lines[ix + 1] || '').match(/^（(.+)）$/); if (!ja) return null;
    const eng = ln.replace(/\s*\([a-z ]+\)\s*$/, '').trim(); if (!/[.?!]$/.test(eng)) return null;
    const full = eng.replace('（　）', q.a);
    return { tpl: eng, full, ja: ja[1], a: q.a, ch: (q.ch || []).filter(c => c && c !== q.a) };
  }
  function orderSrc(q) {
    if (q.w !== 'order' || !q.order) return null;
    const m = String(q.q).split('\n'); const ja = m[m.length - 1];
    if (!/[ぁ-んァ-ヶ一-龯]/.test(ja)) return null;
    return { tokens: q.order.slice(), full: q.a, ja, wrongs: (q.ch || []) };
  }
  const tok = s => String(s).replace(/[.?!,]/g, ' ').trim().split(/\s+/).filter(Boolean);
  const CONF = { is: 'are', are: 'is', am: 'is', was: 'were', were: 'was', do: 'does', does: 'do', did: 'does', have: 'has', has: 'have', a: 'an', an: 'a', to: 'for', for: 'to', in: 'at', at: 'in', on: 'in', than: 'then', which: 'who', who: 'which', can: 'could', will: 'would', it: 'its', him: 'his', her: 'she', me: 'my', my: 'me', them: 'their', us: 'our', by: 'with', with: 'by', of: 'in', been: 'be', be: 'been', more: 'most', most: 'more', the: 'a' };
  function extraWord(src, R) {
    // 不要な語：まちがいの文にだけある語、なければよく似た語
    const have = new Set(src.tokens.map(t => t.toLowerCase()));
    const cands = [];
    src.wrongs.forEach(w => tok(w).forEach(t => { if (!have.has(t.toLowerCase())) cands.push(t); }));
    const c2 = uniq(cands.filter(t => /^[a-zA-Z']+$/.test(t)));
    if (c2.length) return R.pick(c2);
    const conf = src.tokens.map(t => CONF[t.toLowerCase()]).filter(t => t && !have.has(t));
    return conf.length ? R.pick(conf) : null;
  }
  function enFormats(bank) {
    const fills = bank.map(enSrc).filter(Boolean);
    const ords = bank.map(orderSrc).filter(Boolean);
    const writes = bank.filter(q => !q.passage && !q.w && q.mode !== 'choice' && q.inp === 'en' && String(q.a).split(' ').length <= 4);
    const reads = bank.filter(q => q.passage && q.mode === 'choice');
    const T = [];
    if (fills.length) {
      // 誤りを見つけて直す
      T.push(R => {
        const s = R.pick(fills); if (!s.ch.length) return null; const wrong = R.pick(s.ch);
        const pre = s.tpl.split('（　）')[0], post = s.tpl.split('（　）')[1];
        const preT = pre.trim().split(/\s+/).filter(Boolean), postT = post.trim().split(/\s+/).filter(Boolean);
        const words = []; preT.forEach((w, k) => words.push({ w, k: 'p' + k })); words.push({ w: wrong, k: 'X' }); postT.forEach((w, k) => words.push({ w, k: 's' + k }));
        const plain = words.filter(x => x.k !== 'X' && /^[A-Za-z']+[.,?!]?$/.test(x.w) && x.w.replace(/[.,?!]$/, '').length >= 2);
        if (plain.length < 3) return null;
        const marks = new Set(R.sample(plain, 3).map(x => x.k).concat(['X']));
        let n = 0; const labOf = {}; words.forEach(x => { if (marks.has(x.k)) labOf[x.k] = KK[n++]; });
        const sent = words.map(x => { if (!marks.has(x.k)) return x.w; const m = x.w.match(/^(.*?)([.,?!]?)$/); return `**${labOf[x.k]}**〔${m[1]}〕${m[2]}`; }).join(' ');
        return multi({ q: `次の英文には誤りが1か所ある。（1）誤っている部分の記号と、（2）正しい形を答えなさい。\n${sent}\n（${s.ja}）`, parts: [{ q: '誤っている部分の記号（ア〜エ）', a: labOf.X, inp: 'kana' }, { q: '正しい形（英語）', a: s.a, inp: 'en' }], tag: '誤りの訂正', exp: `${labOf.X} の「${wrong}」が誤り。正しくは「${s.a}」。\n${s.full}`, hint: '日本語の意味と、文法（時制・主語・語の形）を1語ずつ確かめよう…' });
      });
      // 和文英訳
      T.push(R => {
        const s = R.pick(fills); const n = tok(s.full).length; if (n < 3 || n > 12) return null;
        return { q: `次の日本語を英語に直しなさい（${n}語）。\n${s.ja}`, a: s.full, inp: 'en', mode: 'input', tag: '和文英訳', exp: s.full, hint: `「${tok(s.full)[0]}」で始まる ${n} 語の文だよ…` };
      });
      // 2つの空所を記述で
      T.push(R => {
        const s = R.sample(fills, 2); if (s.length < 2 || s[0].tpl === s[1].tpl) return null;
        return multi({ q: '次の英文の（　）に入る語句を、それぞれ英語で書きなさい。', parts: s.map(x => ({ q: `${x.tpl}\n（${x.ja}）`, a: x.a, inp: 'en' })), tag: '語形・語句の連問', exp: s.map((x, j) => `（${j + 1}）${x.full}`).join('\n'), hint: '日本語の意味から、時制や語の形を考えよう…' });
      });
    }
    if (ords.length) {
      // 不要な語が1つある並べかえ
      T.push(R => {
        const s = R.pick(ords); const ex = extraWord(s, R); if (!ex) return null;
        return { q: `日本語に合うように、語を並べかえなさい。ただし、不要な語が1つある。\n${s.ja}`, a: s.full, order: s.tokens, extra: [ex], w: 'order', mode: 'order', inp: 'en', tag: '並べかえ（不要語あり）', exp: `${s.full}（不要な語：${ex}）`, hint: 'まず主語と動詞を決めよう。使わない語が1つあるよ…' };
      });
      // 並べかえの文を自分で書く
      T.push(R => {
        const s = R.pick(ords); const n = s.tokens.length;
        return { q: `次の日本語を英語に直しなさい（${n}語）。\n${s.ja}`, a: s.full, inp: 'en', mode: 'input', tag: '和文英訳', exp: s.full, hint: `「${s.tokens[0]}」で始まる ${n} 語の文だよ…` };
      });
    }
    if (writes.length >= 2) {
      T.push(R => {
        const s = R.sample(writes, 2); if (s.length < 2 || s[0].q === s[1].q) return null;
        return multi({ q: '次の（1）・（2）に英語で答えなさい。', parts: s.map(q => ({ q: q.q, a: q.a, acc: q.acc, inp: 'en' })), tag: '英語の連問', exp: s.map((q, j) => `（${j + 1}）${q.a}`).join('\n') });
      });
    }
    if (reads.length) {
      // 同じ本文の2問の組み合わせ
      T.push(R => {
        const q1 = R.pick(reads); const same = reads.filter(q => q.passage === q1.passage && q.q !== q1.q && String(q.a).length <= 40); if (!same.length || String(q1.a).length > 40) return null;
        const q2 = R.pick(same);
        return combo({ q: '本文について、次の（1）・（2）の答えの組み合わせとして正しいものを選びなさい。', items: [q1, q2].map(q => ({ q: q.q, a: String(q.a), ch: (q.ch || []).map(String) })), tag: '長文読解（組み合わせ）', passage: q1.passage, exp: `（1）${q1.a}　（2）${q2.a}` });
      });
      // 短い答えを英語で書く
      T.push(R => {
        const c = reads.filter(q => /^[A-Za-z]/.test(q.q) && tok(q.a).length <= 3); if (!c.length) return null; const q = R.pick(c);
        const a = String(q.a).replace(/\.$/, ''); const core = a.replace(/^(In|At|On|By|To|For) /, '');
        return { q: `${q.q}\n本文の内容に合うように、英語で答えなさい（語句でよい）。`, a, acc: uniq([core, q.a, `${core}.`]), inp: 'en', mode: 'input', passage: q.passage, tag: '長文読解（記述）', exp: q.a, hint: '質問の中のキーワードを本文から探そう…' };
      });
    }
    return T;
  }

  // ================= 国語 =================
  function kokuFormats(id) {
    const K = SG.kokuData; const T = [];
    const kata = K.toKata;
    const kanjiW = R => { const e = R.pick(K.KANJI); return e; };
    if (id === 'k-kanji' || id === 'k-nyushi') {
      T.push(R => { // 書き取り3問
        const s = R.sample(K.KANJI, 3); if (new Set(s.map(e => e.w)).size < 3) return null;
        return multi({ q: '次の――線部のカタカナを漢字に直しなさい（送りがなが必要なものはひらがなで）。', parts: s.map(e => ({ q: e.s.replace(`〔${e.w}〕`, `〔${kata(e.r)}〕`), a: e.w, inp: 'ja' })), tag: '漢字の書き（連問）', exp: s.map((e, j) => `（${j + 1}）${e.w}（${e.r}）`).join('\n'), hint: '同じ読みの別の漢字に気をつけよう…' });
      });
      T.push(R => { // 誤字の訂正
        for (let t = 0; t < 20; t++) {
          const e = kanjiW(R); const cs = [...e.w].map((c, k) => [c, k]).filter(([c]) => K.SIM[c]); if (!cs.length) continue;
          const [c, k] = R.pick(cs); const w = R.pick([...K.SIM[c]]); if (!/[\u4e00-\u9fff]/.test(w)) continue;
          const bad = [...e.w]; bad[k] = w; const sent = e.s.replace(`〔${e.w}〕`, bad.join(''));
          return multi({ q: `次の文には、まちがって使われている漢字が1字ある。（1）まちがっている字と（2）正しい字を書きなさい。\n${sent}`, parts: [{ q: 'まちがっている字', a: w, inp: 'ja' }, { q: '正しい字', a: c, inp: 'ja' }], tag: '誤字の訂正', exp: `「${bad.join('')}」→「${e.w}（${e.r}）」`, hint: '形や音の似た漢字に注意して、熟語を1つずつ確かめよう…' });
        }
        return null;
      });
      T.push(R => { // 読み3問
        const s = R.sample(K.KANJI, 3); if (new Set(s.map(e => e.w)).size < 3) return null;
        return multi({ q: '次の――線部の読みを、ひらがなで書きなさい。', parts: s.map(e => ({ q: e.s, a: e.r, inp: 'kana' })), tag: '漢字の読み（連問）', exp: s.map((e, j) => `（${j + 1}）${e.w}：${e.r}`).join('\n') });
      });
      T.push(R => { // 同音異義語の書き分け
        const c = K.KANJI.filter(e => e.h.length); if (!c.length) return null; const e = R.pick(c);
        return { q: `次の――線部のカタカナを漢字に直しなさい。（同じ読みの「${e.h.join('・')}」とまちがえないように）\n${e.s.replace(`〔${e.w}〕`, `〔${kata(e.r)}〕`)}`, a: e.w, inp: 'ja', mode: 'input', tag: '同音異義語', exp: `${e.w}（${e.r}）。同じ読みの「${e.h.join('・')}」は意味がちがう。`, hint: '文の意味に合う熟語を選ぼう…' };
      });
    }
    if (id === 'k-koten' || id === 'k-nyushi') {
      T.push(R => { const w = R.pick(K.WORKS.filter(x => x[4])); return multi({ q: `次の文で始まる作品について答えなさい。\n「${w[4]}」`, parts: [{ q: '作品名', a: w[0], inp: 'ja' }, { q: '作者（作者不明の場合は「作者不明」）', a: w[1], inp: 'ja', acc: w[1] === '兼好法師' ? ['吉田兼好'] : [] }], tag: '古典の作品', exp: `${w[0]}（${w[1]}・${w[2]}・${w[3]}）`, hint: '冒頭の文はよく出るので覚えておこう…' }); });
      T.push(R => { const h = R.pick(K.HAIKU); return multi({ q: `次の俳句について答えなさい。\n${h[0]}`, parts: [{ q: '季語', a: h[1], inp: 'ja' }, { q: '季節（春・夏・秋・冬）', a: h[2], inp: 'ja' }, { q: '作者', a: h[3], inp: 'ja' }], tag: '俳句', exp: `季語「${h[1]}」（${h[2]}）・作者 ${h[3]}`, hint: '季語の季節は、昔のこよみ（旧暦）で考えるよ…' }); });
      T.push(R => { const s = R.sample(K.KANA, 3); return multi({ q: '次の歴史的仮名遣いを、現代仮名遣いに直してひらがなで書きなさい。', parts: s.map(x => ({ q: `「${x[0]}」`, a: x[1], inp: 'kana' })), tag: '歴史的仮名遣い（連問）', exp: s.map((x, j) => `（${j + 1}）${x[0]} → ${x[1]}`).join('\n'), hint: 'は行→わ行、ゐ・ゑ・を→い・え・お、「au」→「ô」…' }); });
      T.push(R => { const s = R.sample(K.KOGO, 2); return combo({ q: '次の古語の意味の組み合わせとして正しいものを選びなさい。', items: s.map(x => ({ q: `「${x[0]}」`, a: x[1], ch: R.sample(K.KOGO.filter(y => y !== x).map(y => y[1]), 2) })), tag: '古語の意味', exp: s.map((x, j) => `（${j + 1}）${x[0]}：${x[1]}`).join('\n') }); });
      T.push(R => { const k = R.pick(K.KANBUN); return { q: k[0] + '（ひらがなと漢字で書きなさい）', a: k[1], inp: 'ja', mode: 'input', tag: '漢文（書き下し）', exp: k[1], hint: k[3] || '返り点の順に読もう…' }; });
      T.push(R => { const k = R.pick(K.KOJI); return { q: `「${k[1]}」という意味の故事成語を書きなさい。`, a: k[0], inp: 'ja', mode: 'input', tag: '故事成語', exp: `${k[0]}：${k[1]}`, hint: `${[...k[0]].length}文字の言葉だよ…` }; });
    }
    if (id === 'k-bunpo' || id === 'k-nyushi') {
      T.push(R => { const s = R.sample(K.POS, 3); return multi({ q: `次の単語の品詞名を書きなさい（${K.POSL.join('・')}）。`, parts: s.map(x => ({ q: `「${x[0]}」`, a: x[1], inp: 'ja' })), tag: '品詞（連問）', exp: s.map((x, j) => `（${j + 1}）${x[0]}：${x[1]}`).join('\n'), hint: '活用するか、言い切りの形は何か、を考えよう…' }); });
      T.push(R => { const k = R.pick(K.KEIGO.filter(x => x[1] && x[2])); return multi({ q: `「${k[0]}」を敬語に直しなさい（特別な動詞で）。`, parts: [{ q: '尊敬語', a: k[1], inp: 'ja' }, { q: '謙譲語', a: k[2], inp: 'ja' }], tag: '敬語', exp: `${k[0]}：尊敬語「${k[1]}」・謙譲語「${k[2]}」`, hint: '相手を高めるのが尊敬語、自分がへりくだるのが謙譲語…' }); });
      T.push(R => { const k = R.pick(K.KFORM); const v = R.pick(K.KATSU); return multi({ q: '次の問いに答えなさい。', parts: [{ q: `「${k[0]}」の「${k[1]}」の活用形`, a: k[2], inp: 'ja' }, { q: `動詞「${v[0]}」の活用の種類`, a: v[1], inp: 'ja', acc: [v[1].replace('活用', '')] }], tag: '活用（連問）', exp: `（1）${k[2]}　（2）${v[1]}`, hint: '「ない」をつけて、直前の音で活用の種類を見分けよう…' }); });
      T.push(R => { const s = R.sample(K.TECH, 2); if (s[0][1] === s[1][1]) return null; return multi({ q: `次の文に使われている表現技法を書きなさい（${K.TECHS.join('・')}）。`, parts: s.map(x => ({ q: x[0], a: x[1], inp: 'ja' })), tag: '表現技法（連問）', exp: s.map((x, j) => `（${j + 1}）${x[1]}`).join('\n') }); });
      T.push(R => { const s = R.sample(K.KEIGO_T, 3); return multi({ q: '次の文の――線部の敬語の種類を書きなさい（尊敬語・謙譲語・丁寧語）。', parts: s.map(x => ({ q: x[0], a: x[1], inp: 'ja' })), tag: '敬語の種類（連問）', exp: s.map((x, j) => `（${j + 1}）${x[1]}`).join('\n'), hint: 'だれの動作かを考えよう…' }); });
    }
    if (id === 'k-nyushi') {
      T.push(R => { const s = R.sample(K.TAIGI, 3); return multi({ q: '次の熟語の対義語を漢字で書きなさい。', parts: s.map(x => ({ q: `「${x[0]}」`, a: x[1], inp: 'ja' })), tag: '入試：対義語', exp: s.map((x, j) => `（${j + 1}）${x[0]} ⇔ ${x[1]}`).join('\n') }); });
      T.push(R => { const y = R.pick(K.YOJI); return { q: `「${y[1]}」という意味の四字熟語を漢字で書きなさい。`, a: y[0], inp: 'ja', mode: 'input', tag: '入試：四字熟語', exp: `${y[0]}：${y[1]}`, hint: '数字が入る四字熟語も多いよ…' }; });
      T.push(R => { const s = R.sample(K.KANYO, 2); return multi({ q: '次の意味になるように、慣用句の（　）に入る漢字1字を書きなさい。', parts: s.map(x => ({ q: `${x[0].replace(x[2], '（　）')}（${x[1]}）`, a: x[2], inp: 'ja' })), tag: '入試：慣用句', exp: s.map((x, j) => `（${j + 1}）${x[0]}：${x[1]}`).join('\n') }); });
      T.push(R => { const s = R.sample(K.KOSEI, 3); return multi({ q: `次の熟語の構成を書きなさい（${Object.keys(K.KOSEI_L).join('・')}）。`, parts: s.map(x => ({ q: `「${x[0]}」`, a: x[1], inp: 'ja' })), tag: '入試：熟語の構成', exp: s.map((x, j) => `（${j + 1}）${x[0]}：${K.KOSEI_L[x[1]]}`).join('\n') }); });
    }
    return T;
  }

  // ================= 単元ごとに組み立てる =================
  function srcGen(u) {
    if (u.sub === 'sc') return SG.sciGen[u.id];
    if (u.sub === 'so') return SG.socGen[u.id];
    return null;
  }
  const NY = { sc: 's-nyushi', so: 'so-nyushi', en: 'e-nyushi' };
  function build(u) {
    if (u.sub === 'ma') return null; // 数学は adv-math.js
    let T = [];
    if (u.sub === 'sc' || u.sub === 'so') {
      if (u.nyushi) {
        const ids = SG.UNITS.filter(x => x.sub === u.sub && !x.nyushi && !x.elem && !x.hs).map(x => x.id);
        return function (i, R) { const src = ids[(i * 7 + Math.floor(i / ids.length)) % ids.length]; const q = SG.advBuild(src)(i * 3 + 1, R); if (q) q.tag = '入試：' + (SG.UNIT_NAMES[src] || q.tag); return q; };
      }
      T = knowFormats(srcGen(u), u.field);
    } else if (u.sub === 'en') {
      if (u.nyushi) {
        const ids = SG.UNITS.filter(x => x.sub === 'en' && !x.nyushi && !x.elem && !x.hs).map(x => x.id); const own = enFormats(SG.bank(u.id));
        return function (i, R) { if (i % 3 === 0 && own.length) { const f = own[(i / 3) % own.length]; const q = f(R, i); if (q) { q.tag = '入試：' + q.tag; return q; } } const src = ids[(i * 5 + Math.floor(i / ids.length)) % ids.length]; const q = SG.advBuild(src)(i * 3 + 1, R); if (q) q.tag = '入試：' + (SG.UNIT_NAMES[src] || q.tag); return q; };
      }
      T = enFormats(SG.bank(u.id));
    } else if (u.sub === 'ja') {
      T = kokuFormats(u.id);
    }
    if (!T.length) return null;
    return rot(T);
  }
  // advGen は catalog.js の bank から使う（必要になったときに組み立てる）
  SG.advBuild = function (id) {
    if (A[id]) return A[id];
    const u = SG.UNIT[id]; if (!u) return null;
    const g = build(u); if (g) A[id] = g;
    return g;
  };
  void EN;
})(SG);
