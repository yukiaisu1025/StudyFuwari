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

/* Study Go — 高校英語（追加の問題は hs2-en.js）
   英文法13単元・語彙／熟語・長文読解・会話／英作文 */
(function (SG) {
  'use strict';
  const BL = '（　）';
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const KEEP = /^(I|I'm|Ken|Tom|Emma|Mary|Yuki|Mt\.|Tokyo|Kyoto|Japan|English)$/; // 文頭でも大文字のままにする語（固有名詞など）
  const put = (s, a) => (a === '（なし）' ? s.replace('___ ', '') : s.replace('___', a));
  // 選択式：'英文（___ が空所）|答え|まちがい/まちがい/まちがい|和訳|ポイント'
  const C = line => {
    const [s, a, w, ja, pt] = line.split('|');
    return { inp: 'en', mode: 'choice', q: `${BL}に入る最も適切なものを選びなさい。\n${s.replace('___', BL)}\n（${ja}）`, a, ch: w.split('/'), exp: `${put(s, a)}\n（${ja}）` + (pt ? `\n${pt}` : '') };
  };
  // 会話の選択式：'会話（___ が空所）|答え|まちがい/…|和訳'
  const D = line => {
    const [s, a, w, ja] = line.split('|');
    return { tag: '会話表現', inp: 'en', mode: 'choice', q: `会話が成り立つように、${BL}に入る最も適切なものを選びなさい。\n${s.replace('___', BL)}`, a, ch: w.split('/'), exp: `${put(s, a)}\n${ja}` };
  };
  // 記述式：'日本語|英文（___ が空所）|答え（, で別解）|まちがい/…|ポイント'
  const W = line => {
    const [ja, s, a, w, pt] = line.split('|'); const as = a.split(',');
    return { inp: 'en', q: `日本語に合うように、${BL}に入る英語を書きなさい。\n${ja}\n${s.replace('___', BL)}`, a: as[0], acc: as.slice(1), ch: w.split('/'), exp: put(s, as[0]) + (pt ? `\n${pt}` : ''), hint: `最初の文字は「${as[0][0]}」だよ…` };
  };
  // 並べかえ：'日本語|英文（_ でつないだ語は1つのカード）|ポイント'
  const O = line => {
    const [ja, s, pt] = line.split('|'); const end = /\?$/.test(s) ? '?' : '.';
    const body = s.replace(/[.?]$/, ''); const tokens = body.split(' ').map(t => t.replace(/_/g, ' '));
    if (!KEEP.test(tokens[0].split(' ')[0])) tokens[0] = tokens[0].charAt(0).toLowerCase() + tokens[0].slice(1);
    const sent = cap(body.replace(/_/g, ' ')) + end;
    return { tag: '並べかえ', inp: 'en', w: 'order', mode: 'order', q: `日本語に合うように、語句を並べかえなさい。\n${ja}`, a: sent, order: tokens, exp: sent + (pt ? `\n${pt}` : '') };
  };
  SG.HS.en = { C, D, W, O }; // 追加の問題（hs2-en.js）でも使う
  const U = (id, hint, c, w, o, extra) => SG.HS.unit('en', id, Object.assign({ hint, facts: c.map(C).concat(w.map(W), o.map(O)) }, extra || {}));

  // ---------- 品詞・文型 ----------
  U('h-e-bunkei', '動詞のあとの形（O・C・原形・to 不定詞・分詞）に注目しよう…', [
    `The news made her ___.|happy|happily/happiness/to happy|その知らせは彼女を幸せにした。|SVOC（第5文型）。C には形容詞が入る。`,
    `We ___ the problem for hours.|discussed|discussed about/talked/spoke|私たちはその問題について何時間も話し合った。|discuss（〜について話し合う）は他動詞。about は不要。`,
    `Please ___ the room quietly.|enter|enter into/get/arrive|静かに部屋に入ってください。|enter（〜に入る）は他動詞。`,
    `She ___ her son a new bike.|bought|bought for/bought to/was bought|彼女は息子に新しい自転車を買ってあげた。|SVOO（第4文型）：buy 人 物。`,
    `I had my bike ___ yesterday.|repaired|repair/repairing/to repair|私は昨日、自転車を修理してもらった。|have＋O＋過去分詞「O を〜してもらう」。`,
    `My mother made me ___ my room.|clean|to clean/cleaning/cleaned|母は私に部屋を掃除させた。|使役動詞 make＋O＋原形不定詞「（むりやり）〜させる」。`,
    `My father let me ___ his car.|use|to use/using/used|父は私に車を使わせてくれた。|let＋O＋原形「O に〜させてやる（許可）」。`,
    `I heard someone ___ my name.|call|to call/called/calls|だれかが私の名前を呼ぶのが聞こえた。|知覚動詞 hear＋O＋原形「O が〜するのが聞こえる」。`,
    `I saw a cat ___ across the road.|running|to run/ran/runs|ネコが道を走って横切っているのが見えた。|知覚動詞 see＋O＋〜ing「O が〜しているところを見る」。`,
    `I got him ___ my homework.|to check|check/checking/checked|私は彼に宿題をチェックしてもらった。|get＋O＋to 不定詞「O に〜してもらう」。`,
    `The soup tastes ___.|good|well/goodly/to good|そのスープはおいしい。|SVC：taste のあとは形容詞。`,
    `He ___ on the sofa and fell asleep.|lay|laid/lied/layed|彼はソファーに横になり、眠ってしまった。|lie（横になる）- lay - lain。laid は lay（〜を横たえる）の過去形。`,
    `She ___ her bag on the desk.|laid|lay/lied/lain|彼女はかばんを机の上に置いた。|lay（〜を置く・横たえる）- laid - laid は他動詞。`,
    `The sun ___ in the east.|rises|raises/rise/is raised|太陽は東からのぼる。|rise（上がる）は自動詞、raise（〜を上げる）は他動詞。`,
    `Please ___ your hand if you know the answer.|raise|rise/arise/rising|答えがわかったら手を挙げてください。|raise は他動詞「〜を上げる」。`,
    `Can I ___ you a question?|ask|say/speak/talk|質問してもいいですか。|ask 人 物（第4文型）。`,
    `This machine will ___ you a lot of time.|save|keep from/spend/protect|この機械を使えば、時間が大いに節約できる。|save 人 物「人の〜を省く」。`,
    `We ___ him our captain.|elected|voted/chose for/elected to|私たちは彼をキャプテンに選んだ。|SVOC：elect O C「O を C に選ぶ」。`,
    `Leave the door ___.|open|opening/opens/to open|ドアを開けたままにしておいて。|leave O C「O を C のままにしておく」。open は形容詞。`,
    `The teacher ___ us to be quiet.|told|said/spoke/talked|先生は私たちに静かにするように言った。|tell＋O＋to 不定詞「O に〜するように言う」。`,
    `I will ___ you know the result.|let|make/get/tell|結果をお知らせします。|let＋O＋know「O に知らせる」。`,
    `Her parents wouldn't ___ her go to the concert alone.|let|allow/permit/make to|両親は、彼女が一人でコンサートに行くのを許さなかった。|allow・permit なら allow her to go の形になる。`
  ], [
    `私は彼女が歌うのを聞いた。|I heard her ___ a song.|sing,singing|sang/to sing/sung|知覚動詞 hear＋O＋原形（〜ing でもよい）。`,
    `私は髪を切ってもらった。|I had my hair ___.|cut|cutting/to cut/cuts|have＋O＋過去分詞。cut の過去分詞は cut。`,
    `その映画は私を悲しくさせた。|The movie made me ___.|sad|sadly/sadness/to sad|SVOC：make O C。`,
    `メアリーは私に本を貸してくれた。|Mary lent ___ a book.|me|I/my/mine|SVOO：lend 人 物。`,
    `彼は息子を医者にした。|He made his son a ___.|doctor|doctors/doctoring/doctored|SVOC：make O C「O を C にする」。`
  ], [
    `その知らせを聞いて、彼女はとてもうれしくなった。|The news made her very happy.`,
    `母は私に毎日ピアノを練習させる。|My mother makes me practice the piano every day.|make＋O＋原形。`,
    `父は私に車を運転させてくれなかった。|My father didn't let me drive his car.|let＋O＋原形。`,
    `私はだれかがドアをノックするのを聞いた。|I heard someone knock on the door.|hear＋O＋原形。`
  ]);

  // ---------- 時制 ----------
  U('h-e-tense', '「いつのことか」と「その時点までの継続・完了か」を考えよう…', [
    `I ___ in Osaka since 2015.|have lived|lived/am living/live|私は2015年から大阪に住んでいる。|since があるので現在完了（継続）。`,
    `When I got to the station, the train ___.|had already left|has already left/already leaves/is already leaving|私が駅に着いたとき、電車はもう出発していた。|過去のある時点より前に完了したこと → 過去完了。`,
    `I will call you when he ___ home.|comes|will come/came/would come|彼が帰ってきたら電話します。|時を表す副詞節の中では、未来のことも現在形で表す。`,
    `If it ___ tomorrow, the game will be canceled.|rains|will rain/rained/rain|明日雨が降れば、試合は中止になるだろう。|条件を表す副詞節の中では、未来のことも現在形。`,
    `I don't know if he ___ tomorrow.|will come|comes/came/has come|彼が明日来るかどうかわからない。|この if 節は know の目的語（名詞節）なので、未来は will で表す。`,
    `Water ___ at 100℃.|boils|is boiling/boiled/will have boiled|水は100℃で沸騰する。|変わらない真理は現在形。`,
    `She ___ TV when I called her.|was watching|watches/has watched/is watching|私が電話したとき、彼女はテレビを見ていた。|過去のある時点で進行中の動作 → 過去進行形。`,
    `By next year, I ___ here for ten years.|will have worked|have worked/will work/had worked|来年で、私はここで10年働いたことになる。|未来のある時点までの継続 → 未来完了。`,
    `I ___ this book three times so far.|have read|read/am reading/had been reading|私はこれまでにこの本を3回読んだことがある。|経験は現在完了。`,
    `He ___ to London last year.|went|has gone/has been/goes|彼は昨年ロンドンに行った。|last year など過去を表す語句は、現在完了といっしょに使えない。`,
    `He ___ to London, so he isn't here now.|has gone|has been/had gone/is going|彼はロンドンに行ってしまって、今ここにいない。|have gone to「〜に行ってしまった（今はいない）」。`,
    `I ___ for an hour when she finally arrived.|had been waiting|have been waiting/am waiting/will be waiting|彼女がようやく着いたとき、私は1時間待ち続けていた。|過去の時点までの動作の継続 → 過去完了進行形。`,
    `It has been five years since we ___.|met|have met/meet/had met|私たちが出会ってから5年になる。|since の後は過去形。`,
    `I ___ him since we graduated.|haven't seen|didn't see/don't see/wasn't seeing|卒業以来、彼に会っていない。|since＋過去 → 主節は現在完了。`,
    `When ___ you buy that bag?|did|have/do/had|そのかばんはいつ買ったの？|When は過去の一点をたずねるので、現在完了とは使わない。`,
    `This bag ___ to me.|belongs|is belonging/belonged by/belong|このかばんは私のものです。|belong は状態動詞なので、ふつう進行形にしない。`,
    `I ___ to Kyoto next week.|am going|went/have gone/had gone|私は来週京都に行く予定です。|現在進行形で近い未来の予定を表せる。`,
    `The train ___ at 9:00 tomorrow morning.|leaves|left/has left/had left|電車は明朝9時に出発する。|時刻表など確定した予定は現在形で表せる。`,
    `I lost the pen that my father ___ me.|had given|has given/gives/will give|私は父がくれたペンをなくした。|なくした（過去）より前のこと → 過去完了（大過去）。`,
    `How long ___ you known each other?|have|did/do/are|あなたたちは知り合ってどのくらいですか。|How long＋現在完了で継続の期間をたずねる。`
  ], [
    `私はちょうど宿題を終えたところだ。|I have just ___ my homework.|finished|finish/finishing/to finish|現在完了（完了）。`,
    `彼が来たとき、私はもう夕食を食べてしまっていた。|When he came, I had already ___ dinner.|eaten,had|ate/eat/eating|過去完了。eat - ate - eaten。`,
    `明日晴れたら、ピクニックに行こう。|If it ___ sunny tomorrow, let's go on a picnic.|is|will be/was/be|条件の副詞節では未来のことも現在形。`,
    `私は3年間ずっと英語を勉強している。|I have ___ studying English for three years.|been|be/being/was|現在完了進行形 have been 〜ing。`,
    `ロンドンに行ったことがありますか。|Have you ever ___ to London?|been|gone/went/go|have been to「〜に行ったことがある」。`
  ], [
    `彼が戻ってくるまでここで待ちます。|I will wait here until he comes back.|時の副詞節の中は現在形。`,
    `私は子どものころからずっと彼を知っている。|I have known him since I was a child.`,
    `私が駅に着いたとき、電車はもう出てしまっていた。|The train had already left when I arrived at the station.|過去完了。`
  ]);

  // ---------- 助動詞 ----------
  U('h-e-aux', '助動詞＋have＋過去分詞は「過去のことへの推量・後悔」だよ…', [
    `He ___ be sick. He looks pale.|must|can't/needn't/shouldn't|彼は具合が悪いにちがいない。顔色が悪い。|must「〜にちがいない」。`,
    `She ___ be Mary. Mary is in Paris now.|can't|must/should/will|彼女がメアリーのはずがない。メアリーは今パリにいる。|can't「〜のはずがない」。`,
    `You ___ have seen him yesterday. He was in the hospital.|can't|must/should/would|昨日彼を見たはずがない。彼は入院していた。|can't have＋過去分詞「〜したはずがない」。`,
    `The ground is wet. It ___ have rained last night.|must|can't/should/needn't|地面がぬれている。昨夜雨が降ったにちがいない。|must have＋過去分詞「〜したにちがいない」。`,
    `You ___ have studied harder. Then you would have passed.|should|must/can/would|もっと勉強すべきだったのに。そうすれば合格していただろう。|should have＋過去分詞「〜すべきだったのに（しなかった）」。`,
    `You ___ have bought it. I already had one.|needn't|mustn't/can't/won't|それを買う必要はなかったのに。もう持っていたよ。|need not have＋過去分詞「〜する必要はなかったのに」。`,
    `You ___ not park here.|must|need/have/will|ここに駐車してはいけない。|must not「〜してはいけない（禁止）」。`,
    `You ___ to see a doctor.|ought|should/must/can|医者にみてもらうべきだ。|ought to＋原形「〜すべきだ」。`,
    `You ___ better go home now.|had|would/should/have|もう家に帰ったほうがいい。|had better＋原形「〜したほうがよい」。`,
    `You had better ___ late again.|not be|be not/don't be/not to be|二度と遅刻しないほうがいい。|had better の否定は had better not＋原形。`,
    `I ___ rather stay home than go out.|would|had/should/will|出かけるより家にいたい。|would rather A than B「B するより A したい」。`,
    `We used ___ in this town.|to live|living/live/lived|私たちは以前この町に住んでいた。|used to＋原形「以前は〜だった（今はちがう）」。`,
    `I'm used to ___ up early.|getting|get/got/be getting|私は早起きに慣れている。|be used to 〜ing「〜することに慣れている」。to は前置詞。`,
    `He ___ often go fishing when he was young.|would|used/should/must|彼は若いころ、よく釣りに行ったものだ。|would (often)「よく〜したものだ（過去の習慣）」。`,
    `You ___ well be right.|may|must/should/can|あなたはたぶん正しいだろう。|may well「たぶん〜だろう／〜するのももっともだ」。`,
    `You might as ___ throw your money away as lend it to him.|well|good/much/soon|彼に金を貸すくらいなら、捨てたほうがましだ。|might as well A as B「B するくらいなら A したほうがましだ」。`,
    `I cannot ___ laughing at his joke.|help|stop to/avoid to/keep|彼の冗談に笑わずにはいられない。|cannot help 〜ing「〜せずにはいられない」。`,
    `You cannot be too ___ when you drive.|careful|carefully/care/caring|運転するときは、いくら注意してもしすぎることはない。|cannot … too 〜「いくら〜してもしすぎることはない」。`,
    `It is necessary that he ___ there.|go|going/went/will go|彼がそこに行くことが必要だ。|必要・提案などを表す that 節では、should＋原形か原形を使う。`,
    `She suggested that we ___ a break.|take|took/taking/will take|彼女は私たちが休憩をとることを提案した。|suggest that S (should)＋原形。`,
    `Shall ___ dance?|we|you/they/us|踊りましょうか。|Shall we 〜?「（いっしょに）〜しましょうか」。`,
    `___ you mind opening the window?|Would|Shall/May/Must|窓を開けていただけませんか。|Would you mind 〜ing?「〜していただけませんか」。`
  ], [
    `もっと早く起きるべきだった。|I should have ___ up earlier.|got,gotten|get/getting/to get|should have＋過去分詞。`,
    `彼は家にいるにちがいない。|He ___ be at home.|must|can't/may/should|must「〜にちがいない」。`,
    `傘を持って行ったほうがいい。|You had ___ take an umbrella.|better|best/good/well|had better＋原形。`,
    `私は以前、この川でよく泳いだものだ。|I ___ to swim in this river.|used|use/using/was used|used to＋原形。`,
    `彼がそんなことを言ったはずがない。|He can't ___ said such a thing.|have|has/had/be|can't have＋過去分詞。`
  ], [
    `彼女は試験に合格したにちがいない。|She must have passed the exam.|must have＋過去分詞。`,
    `暗くなる前に帰ったほうがいい。|You had better go home before it gets dark.|had better＋原形。`,
    `あなたが駅で彼を見たはずがない。|You cannot have seen him at the station.|cannot have＋過去分詞。`
  ]);

  // ---------- 受動態 ----------
  U('h-e-pass', '「〜される」は be＋過去分詞。by 以外の前置詞にも注意…', [
    `This temple ___ in the 8th century.|was built|built/has built/is building|この寺は8世紀に建てられた。|受動態 be＋過去分詞。`,
    `English ___ in many countries.|is spoken|speaks/is speaking/has spoken|英語は多くの国で話されている。`,
    `The bridge ___ now.|is being repaired|is repairing/has repaired/repairs|その橋は今修理されているところだ。|進行形の受動態 be being＋過去分詞。`,
    `The work ___ by tomorrow.|will be finished|will finish/is finishing/finishes|その仕事は明日までに仕上げられるだろう。|助動詞の受動態 will be＋過去分詞。`,
    `The letter ___ already.|has been sent|has sent/was sending/is sending|その手紙はすでに送られた。|完了形の受動態 have been＋過去分詞。`,
    `I was spoken ___ by a stranger.|to|by/with/at|私は見知らぬ人に話しかけられた。|speak to の受動態 → be spoken to by。`,
    `The baby was taken care ___ by her aunt.|of|for/with/to|その赤ちゃんはおばに世話をされた。|take care of の受動態 → be taken care of by。`,
    `He was seen ___ the building.|to enter|enter/entered/to entering|彼はその建物に入るところを見られた。|知覚動詞の受動態では原形が to 不定詞になる。`,
    `She was made ___ the work alone.|to do|do/doing/done|彼女は一人でその仕事をさせられた。|使役 make の受動態 → be made to do。`,
    `The mountain is covered ___ snow.|with|by/of/from|その山は雪でおおわれている。|be covered with 〜。`,
    `I was surprised ___ the news.|at|of/in/with|私はその知らせに驚いた。|be surprised at 〜。`,
    `He is known ___ everyone in this town.|to|with/for/as|彼はこの町のみんなに知られている。|be known to 〜「〜に知られている」。`,
    `This city is known ___ its beautiful temples.|for|to/as/by|この町は美しい寺で有名だ。|be known for 〜「〜で有名だ」。`,
    `Wine is made ___ grapes.|from|of/by/into|ワインはぶどうから作られる。|原料（形が変わる）は be made from。`,
    `This desk is made ___ wood.|of|from/by/with|この机は木でできている。|材料（見た目に残る）は be made of。`,
    `Many people were ___ in the accident.|injured|injuring/injure/injury|その事故で多くの人がけがをした。|be injured「けがをする」。`,
    `The meeting was put ___ because of the storm.|off|out/up/on|嵐のため会議は延期された。|put off「延期する」の受動態。`,
    `It is said ___ he is a genius.|that|what/which/as|彼は天才だと言われている。|It is said that 〜「〜と言われている」。`,
    `He is said ___ rich when he was young.|to have been|to be/being/that he was|彼は若いころ金持ちだったと言われている。|S is said to have＋過去分詞（述語より前のこと）。`,
    `By whom ___ this picture painted?|was|did/has/is being|この絵はだれによって描かれたのですか。|By whom was 〜 done?`,
    `I got my wallet ___ on the train.|stolen|steal/stealing/to steal|私は電車で財布を盗まれた。|get（have）＋O＋過去分詞「O を〜される（被害）」。`
  ], [
    `この本は多くの人に読まれている。|This book is ___ by many people.|read|reading/reads/readed|受動態。read の過去分詞は read。`,
    `その部屋は毎日掃除される。|The room is ___ every day.|cleaned|clean/cleaning/cleans|受動態 be＋過去分詞。`,
    `その窓はだれかに割られた。|The window was ___ by someone.|broken|broke/breaking/break|break - broke - broken。`,
    `このカメラは日本で作られた。|This camera was ___ in Japan.|made|make/making/maked|make - made - made。`,
    `彼はみんなに笑われた。|He was laughed ___ by everyone.|at|to/of/by|laugh at の受動態 → be laughed at by。`
  ], [
    `この歌は世界中で愛されている。|This song is loved all over the world.`,
    `その会議は来週開かれる予定だ。|The meeting will be held next week.|助動詞の受動態 will be＋過去分詞。`,
    `その少女は祖母に育てられた。|The girl was brought up by her grandmother.|bring up の受動態。`
  ]);

  // ---------- 不定詞 ----------
  U('h-e-inf', '名詞的・形容詞的・副詞的のどの用法かを考えよう…', [
    `It is important ___ every day.|to exercise|exercise/exercised/for exercise|毎日運動することは大切だ。|形式主語 It … to 〜。`,
    `It is difficult ___ me to solve this problem.|for|of/to/with|私がこの問題を解くのは難しい。|不定詞の意味上の主語は for＋人。`,
    `It is kind ___ you to help me.|of|for/to/by|手伝ってくれるなんて親切ですね。|人の性質を表す形容詞のときは of＋人。`,
    `I have a lot of homework ___.|to do|doing/done/do|私にはやるべき宿題がたくさんある。|形容詞的用法。`,
    `She went to the library ___ some books.|to borrow|borrowing/borrow/borrowed|彼女は本を借りるために図書館に行った。|副詞的用法（目的）。`,
    `I was glad ___ the news.|to hear|hearing/heard/hear|その知らせを聞いてうれしかった。|副詞的用法（感情の原因）。`,
    `He grew up ___ a famous pianist.|to be|being/be/been|彼は成長して有名なピアニストになった。|副詞的用法（結果）。`,
    `I don't know what ___.|to do|doing/do/done|何をすればよいかわからない。|疑問詞＋to 不定詞。`,
    `Please tell me how ___ to the station.|to get|getting/get/got|駅への行き方を教えてください。|how to 〜「〜のしかた」。`,
    `He seems ___ ill yesterday.|to have been|to be/being/was|彼は昨日具合が悪かったようだ。|完了不定詞 to have＋過去分詞（述語より前のこと）。`,
    `She seems ___ happy now.|to be|to have been/being/is|彼女は今幸せそうだ。|seem to＋原形。`,
    `This box is too heavy for me ___.|to carry|carrying/carry/carried|この箱は重すぎて私には運べない。|too 〜 to …「…するには〜すぎる」。`,
    `He is rich enough ___ a house.|to buy|buying/buy/for buying|彼は家を買えるほど金持ちだ。|〜 enough to …「…できるほど〜」。`,
    `Be careful not ___ a cold.|to catch|catching/catch/to catching|かぜをひかないように気をつけて。|不定詞の否定は not to 〜。`,
    `I got up early in order ___ the first train.|to catch|catching/catch/for catching|始発電車に乗るために早起きした。|in order to 〜「〜するために」。`,
    `He worked hard so as ___ his family.|to support|support/supporting/supported|彼は家族を養うために懸命に働いた。|so as to 〜「〜するために」。`,
    `I want you ___ me.|to help|help/helping/helped|あなたに手伝ってほしい。|want＋O＋to 不定詞。`,
    `My mother told me not ___ out at night.|to go|going/go/went|母は私に夜外出しないように言った。|tell＋O＋not to 〜。`,
    `To tell the ___, I don't like him.|truth|true/fact/real|実を言うと、私は彼が好きではない。|独立不定詞 to tell the truth「実を言うと」。`,
    `___ say nothing of English, he can speak French.|To|For/With/In|英語は言うまでもなく、彼はフランス語も話せる。|to say nothing of 〜「〜は言うまでもなく」。`,
    `He is the last person ___ such a thing.|to do|doing/does/did|彼はそんなことを最もしそうにない人だ。|the last 人 to 〜「最も〜しそうにない人」。`,
    `I found it easy ___ the book.|to read|reading/read/for reading|その本を読むのは簡単だとわかった。|形式目的語 it … to 〜。`,
    `He was about ___ when the phone rang.|to leave|leaving/leave/left|電話が鳴ったとき、彼はちょうど出かけるところだった。|be about to 〜「まさに〜しようとしている」。`,
    `You are ___ finish this by noon.|to|going/will/must to|正午までにこれを終えなければならない。|be to 不定詞（義務・予定・可能など）。`
  ], [
    `彼女は医者になるために一生懸命勉強した。|She studied hard ___ become a doctor.|to,in order to,so as to|for/become/becoming|目的を表す不定詞。`,
    `何か飲むものをください。|Please give me something ___ drink.|to|for/of/in|形容詞的用法。`,
    `どこに行けばよいか教えてください。|Please tell me where ___ go.|to|I/for/can|疑問詞＋to 不定詞。`,
    `英語を話すのは楽しい。|It is fun ___ speak English.|to|for/of/that|形式主語 It … to 〜。`,
    `その知らせを聞いて悲しかった。|I was sad ___ hear the news.|to|for/of/that|感情の原因を表す不定詞。`
  ], [
    `私が毎朝走るのは簡単ではない。|It is not easy for me to run every morning.|It is … for 人 to 〜。`,
    `彼はそれを知らないふりをした。|He pretended not to know it.|不定詞の否定は not to 〜。`,
    `彼女は親切にも私を手伝ってくれた。|She was kind enough to help me.|〜 enough to …。`
  ]);

  // ---------- 動名詞 ----------
  U('h-e-ger', '動名詞をとる動詞（enjoy・finish・mind など）を思い出そう…', [
    `I enjoyed ___ with you.|talking|to talk/talk/talked|あなたと話して楽しかった。|enjoy は動名詞を目的語にとる。`,
    `He finished ___ the report.|writing|to write/write/written|彼は報告書を書き終えた。|finish 〜ing。`,
    `I want ___ abroad.|to study|studying/study/studied|留学したい。|want は不定詞を目的語にとる。`,
    `Would you mind ___ the window?|closing|to close/close/closed|窓を閉めていただけませんか。|mind 〜ing。`,
    `I remember ___ him at the party.|meeting|to meet/meet/met|パーティーで彼に会ったことを覚えている。|remember 〜ing「（過去に）〜したことを覚えている」。`,
    `Remember ___ this letter.|to send|sending/send/sent|忘れずにこの手紙を出してね。|remember to 〜「（これから）忘れずに〜する」。`,
    `I forgot ___ my homework.|to bring|bringing/bring/brought|宿題を持ってくるのを忘れた。|forget to 〜「〜し忘れる」。`,
    `He stopped ___ for his health.|smoking|to smoke/smoke/smoked|彼は健康のためにたばこをやめた。|stop 〜ing「〜するのをやめる」。`,
    `He stopped ___ a picture.|to take|taking/take/took|彼は写真を撮るために立ち止まった。|stop to 〜「〜するために立ち止まる」。`,
    `I tried ___ the door, but it was locked.|to open|opening/open/opened|ドアを開けようとしたが、鍵がかかっていた。|try to 〜「〜しようとする」。`,
    `I'm sorry for ___ late.|being|be/to be/been|遅れてすみません。|前置詞のあとは動名詞。`,
    `I look forward to ___ you.|seeing|see/seen/saw|お会いできるのを楽しみにしています。|look forward to 〜ing。to は前置詞。`,
    `I don't like ___ treated like a child.|being|be/been/to being|子どもあつかいされるのは好きではない。|動名詞の受動態 being＋過去分詞。`,
    `I'm proud of my father ___ a doctor.|being|be/is/to be|父が医者であることを誇りに思う。|動名詞の意味上の主語（my father）。`,
    `She is proud of ___ won the prize.|having|have/had/to have|彼女はその賞をとったことを誇りに思っている。|完了動名詞 having＋過去分詞（述語より前のこと）。`,
    `Do you mind ___ smoking here?|my|I/mine/for me|ここでたばこを吸ってもかまいませんか。|動名詞の意味上の主語は所有格（または目的格）。`,
    `It is no use ___ over spilt milk.|crying|to cry/cry/cried|こぼれたミルクを嘆いてもむだだ（覆水盆に返らず）。|It is no use 〜ing「〜してもむだだ」。`,
    `There is no ___ what will happen.|telling|tell/to tell/told|何が起こるかわからない。|There is no 〜ing「〜することはできない」。`,
    `I feel like ___ out tonight.|going|to go/go/went|今夜は出かけたい気分だ。|feel like 〜ing「〜したい気がする」。`,
    `This book is worth ___.|reading|to read/read/being read|この本は読む価値がある。|be worth 〜ing「〜する価値がある」。`,
    `On ___ the news, she began to cry.|hearing|hear/heard/to hear|その知らせを聞くとすぐに、彼女は泣き出した。|on 〜ing「〜するとすぐに」。`,
    `He is busy ___ for the exam.|preparing|to prepare/prepare/prepared|彼は試験の準備で忙しい。|be busy 〜ing「〜するのに忙しい」。`,
    `He gave up ___ to be a pilot.|trying|to try/try/tried|彼はパイロットになろうとするのをあきらめた。|give up 〜ing。`,
    `She avoided ___ his eyes.|meeting|to meet/meet/met|彼女は彼と目を合わせるのを避けた。|avoid 〜ing。`
  ], [
    `英語を話すことは簡単ではない。|___ English is not easy.|Speaking,To speak|Speak/Spoke/Spoken|動名詞（または不定詞）が主語。`,
    `雨がやんだ。|It stopped ___.|raining|to rain/rain/rained|stop 〜ing「〜するのをやめる」。`,
    `彼は何も言わずに出て行った。|He left without ___ anything.|saying|say/to say/said|前置詞のあとは動名詞。`,
    `テニスをするのはどうですか。|How about ___ tennis?|playing|play/to play/played|How about 〜ing?`,
    `私は早起きに慣れている。|I am used to ___ up early.|getting|get/got/gotten|be used to 〜ing。`
  ], [
    `あなたに会えるのを楽しみにしています。|I am looking forward to seeing you.|look forward to 〜ing。`,
    `彼女は私にさよならを言わずに去った。|She left without saying goodbye to me.`,
    `その映画は見る価値がある。|The movie is worth watching.|be worth 〜ing。`
  ]);

  // ---------- 分詞 ----------
  U('h-e-part', '「〜している」は現在分詞、「〜された」は過去分詞…', [
    `Look at the ___ baby.|sleeping|slept/sleep/to sleep|眠っている赤ちゃんを見て。|現在分詞「〜している」。`,
    `I have a car ___ in Germany.|made|making/make/to make|私はドイツ製の車を持っている。|過去分詞「〜された」。`,
    `The boy ___ with a dog is my brother.|playing|played/plays/to playing|犬と遊んでいる少年は私の弟だ。|分詞の後置修飾。`,
    `The game was very ___.|exciting|excited/excite/excitement|その試合はとてもわくわくするものだった。|exciting「（人を）わくわくさせる」。`,
    `I was ___ at the result.|disappointed|disappointing/disappoint/disappointment|私はその結果にがっかりした。|disappointed「（人が）がっかりした」。`,
    `She sat ___ by her children.|surrounded|surrounding/surround/to surround|彼女は子どもたちに囲まれて座っていた。|SVC の C に分詞（受け身の意味 → 過去分詞）。`,
    `He kept me ___ for an hour.|waiting|waited/wait/to wait|彼は私を1時間待たせた。|keep＋O＋〜ing「O を〜させておく」。`,
    `___ along the street, I met an old friend.|Walking|Walked/To walk/Walk|通りを歩いていると、旧友に会った。|分詞構文（時）。`,
    `___ from a distance, the rock looks like a face.|Seen|Seeing/See/To see|遠くから見ると、その岩は顔のように見える。|受け身の意味の分詞構文は過去分詞で始める。`,
    `___ what to do, I asked for help.|Not knowing|Knowing not/Don't know/Not known|何をしたらよいかわからなかったので、助けを求めた。|分詞構文の否定は not を分詞の前に置く。`,
    `___ finished my work, I went home.|Having|Being/Had/To have|仕事を終えたので、家に帰った。|完了形の分詞構文 Having＋過去分詞。`,
    `It ___ fine, we went on a picnic.|being|was/been/is|天気がよかったので、ピクニックに行った。|独立分詞構文（分詞の意味上の主語 it を残す）。`,
    `___ speaking, he is a good student.|Generally|General/Generalize/Generalized|一般的に言えば、彼はよい生徒だ。|慣用的な分詞構文 generally speaking。`,
    `He was listening to music with his eyes ___.|closed|closing/close/to close|彼は目を閉じて音楽を聞いていた。|付帯状況 with＋O＋過去分詞。`,
    `Don't talk with your mouth ___.|full|filling/fill/to fill|口にものを入れたまま話してはいけない。|with＋O＋形容詞。`,
    `She was standing with her arms ___.|folded|folding/fold/to fold|彼女は腕を組んで立っていた。|with＋O＋過去分詞。`,
    `I heard my name ___.|called|calling/call/to call|自分の名前が呼ばれるのが聞こえた。|知覚動詞＋O＋過去分詞（O が〜される）。`,
    `Do you know the language ___ in Brazil?|spoken|speaking/speaks/to speak|ブラジルで話されている言語を知っていますか。|過去分詞の後置修飾。`,
    `The ___ window was repaired.|broken|breaking/broke/break|割れた窓は修理された。|過去分詞の前置修飾。`,
    `All things ___, the plan was a success.|considered|considering/consider/to consider|すべてを考慮すると、その計画は成功だった。|all things considered「すべてを考慮すると」。`,
    `Judging ___ his accent, he is from Osaka.|from|at/with/of|なまりから判断すると、彼は大阪出身だ。|judging from 〜「〜から判断すると」。`,
    `He came ___ into the room.|running|ran/run/to run|彼は部屋に走って入ってきた。|come 〜ing「〜しながら来る」。`
  ], [
    `英語で書かれた手紙|a letter ___ in English|written|writing/wrote/write|過去分詞の後置修飾。`,
    `あそこで歌っている少女はだれですか。|Who is the girl ___ over there?|singing|sung/sing/sang|現在分詞の後置修飾。`,
    `私はその知らせに驚いた。|I was ___ at the news.|surprised|surprising/surprise/surprises|surprised「（人が）驚いた」。`,
    `左に曲がると、病院が見えます。|___ left, you will see the hospital.|Turning|Turned/Turns/To turned|分詞構文（条件）。`,
    `彼は足を組んで座っていた。|He sat with his legs ___.|crossed|crossing/cross/crosses|with＋O＋過去分詞。`
  ], [
    `窓を開けたまま寝てはいけない。|Don't sleep with the window open.|with＋O＋形容詞。`,
    `公園で走っている少年は私の弟だ。|The boy running in the park is my brother.|現在分詞の後置修飾。`,
    `私は庭で本を読みながら座っていた。|I sat reading a book in the garden.|SVC の C に現在分詞。`
  ]);

  // ---------- 関係詞 ----------
  U('h-e-rel', '先行詞は人か物か、空所のあとに主語・目的語が欠けているかを見よう…', [
    `I have a friend ___ lives in Canada.|who|which/whose/whom|私にはカナダに住んでいる友だちがいる。|先行詞が人で主格 → who。`,
    `This is the book ___ I bought yesterday.|which|who/whose/what|これは私が昨日買った本だ。|先行詞が物で目的格 → which（that）。`,
    `I know a girl ___ father is a pilot.|whose|who/which/that|お父さんがパイロットである少女を知っている。|所有格 → whose。`,
    `___ he said is true.|What|That/Which/Who|彼が言ったことは本当だ。|what＝the thing(s) which。先行詞をふくむ。`,
    `This is the house ___ I was born.|where|which/when/what|これは私が生まれた家だ。|場所の関係副詞 where。`,
    `This is the house ___ I was born in.|which|where/when/what|これは私が生まれた家だ。|前置詞 in の目的語 → 関係代名詞 which。`,
    `I remember the day ___ we first met.|when|where/which/what|私たちが初めて会った日を覚えている。|時の関係副詞 when。`,
    `That is the reason ___ I was late.|why|which/what/where|それが私が遅れた理由だ。|理由の関係副詞 why。`,
    `This is ___ he solved the problem.|how|what/which/the way how|このようにして彼はその問題を解いた。|how（＝the way）。the way how とは言わない。`,
    `He said nothing, ___ made her angry.|which|that/what/it|彼は何も言わなかったが、そのことが彼女を怒らせた。|非制限用法の which は前の文全体を先行詞にできる。that は非制限用法で使えない。`,
    `The man ___ I talked with was kind.|whom|whose/what/which|私が話した男性は親切だった。|前置詞の目的語（人）→ whom（who・that も可）。`,
    `The man with ___ I talked was kind.|whom|who/that/which|私が話した男性は親切だった。|前置詞の直後には whom を使う（who・that は不可）。`,
    `You can take ___ you like.|whatever|whenever/however/wherever|好きなものは何でも取っていいよ。|複合関係代名詞 whatever「〜するものは何でも」。`,
    `___ hard you try, you can't finish it in a day.|However|Whatever/Whenever/Whoever|どんなに頑張っても、1日では終えられない。|However＋形容詞・副詞「どんなに〜しても」。`,
    `___ comes first will get the prize.|Whoever|Whatever/Whichever/Whenever|最初に来た人はだれでも賞をもらえる。|whoever「〜する人はだれでも」。`,
    `You can visit us ___ you like.|whenever|whatever/whoever/however|いつでも好きなときに訪ねてきていいよ。|whenever「〜するときはいつでも」。`,
    `He is not ___ he used to be.|what|which/that/who|彼は昔の彼ではない。|what S used to be「昔の S」。`,
    `This is the most beautiful place ___ I have ever visited.|that|what/where/whose|ここは私が今まで訪れた中で最も美しい場所だ。|visited の目的語なので関係代名詞。最上級の先行詞には that がよく使われる。`,
    `Kyoto, ___ I visited last year, is a beautiful city.|which|where/that/what|京都は、私が昨年訪れたのだが、美しい町だ。|visit の目的語なので which。非制限用法で that は使えない。`,
    `Kyoto, ___ I stayed for a week, is a beautiful city.|where|which/that/what|京都は、私が1週間滞在したのだが、美しい町だ。|stay は自動詞なので関係副詞 where。`,
    `He is a man ___ I believe is honest.|who|whom/which/whose|彼は、私が正直だと信じている人だ。|I believe をはさんでも、is の主語なので who。`
  ], [
    `私には英語を上手に話す姉がいる。|I have a sister ___ speaks English well.|who,that|which/whose/whom|主格の関係代名詞 who（that）。`,
    `これは私がずっとほしかったカメラだ。|This is the camera ___ I have wanted for a long time.|which,that|who/whose/what|目的格の関係代名詞 which（that）。`,
    `あなたに必要なのは休息だ。|___ you need is a rest.|What|Which/That/Who|what「〜もの・こと」。`,
    `ここは私たちがよく遊んだ公園だ。|This is the park ___ we often played.|where|which/when/what|関係副詞 where。`,
    `屋根が赤い家が見えますか。|Can you see the house ___ roof is red?|whose|which/that/what|所有格 whose。`
  ], [
    `これは私の父が作ったいすだ。|This is the chair which my father made.|目的格の関係代名詞。`,
    `彼が言ったことは本当ではなかった。|What he said was not true.|what＝the thing which。`,
    `私は彼が生まれた町を訪れた。|I visited the town where he was born.|関係副詞 where。`
  ]);

  // ---------- 比較 ----------
  U('h-e-comp', '原級・比較級・最上級と、比較の慣用表現を思い出そう…', [
    `This bag is ___ than that one.|lighter|light/lightest/more light|このかばんはあのかばんより軽い。|比較級＋than。`,
    `He is the ___ student in our class.|tallest|taller/tall/most tall|彼は私たちのクラスで一番背が高い生徒だ。|the＋最上級。`,
    `This question is ___ difficult than that one.|more|much/most/very|この問題はあの問題より難しい。|長い形容詞は more＋原級。`,
    `My room is ___ larger than yours.|much|very/more/most|私の部屋はあなたの部屋よりずっと広い。|比較級の強調は much・far・even など。very は使えない。`,
    `She is as ___ as her mother.|tall|taller/tallest/more tall|彼女は母親と同じくらいの背の高さだ。|as＋原級＋as。`,
    `This room is three times as ___ as that one.|large|larger/largest/more large|この部屋はあの部屋の3倍の広さだ。|倍数＋as＋原級＋as。`,
    `He is not so ___ as he looks.|old|older/oldest/more old|彼は見かけほど年をとっていない。|not so（as）＋原級＋as「〜ほど…でない」。`,
    `Please answer as soon as ___.|possible|possibly/possibility/you possible|できるだけ早く答えてください。|as 〜 as possible「できるだけ〜」。`,
    `The ___ you practice, the better you will play.|more|most/much/many|練習すればするほど、上手になる。|The＋比較級 〜, the＋比較級 …「〜すればするほど…」。`,
    `It is getting ___.|colder and colder|cold and cold/coldest and coldest/more and more cold|ますます寒くなっている。|比較級 and 比較級「ますます〜」。`,
    `Tokyo is larger than ___ other city in Japan.|any|all/every/some|東京は日本のほかのどの都市よりも大きい。|比較級＋than any other＋単数名詞（最上級の意味）。`,
    `___ other mountain in Japan is as high as Mt. Fuji.|No|Any/All/Not|日本のほかのどの山も富士山ほど高くない。|No other＋単数名詞＋as＋原級＋as（最上級の意味）。`,
    `Mt. Fuji is the highest mountain ___ Japan.|in|of/at/among|富士山は日本で一番高い山だ。|最上級の範囲：場所・集団は in。`,
    `He is the youngest ___ the five.|of|in/at/than|彼は5人の中で一番若い。|最上級の範囲：複数の人・物は of。`,
    `This is ___ the best movie I have ever seen.|by far|very/more/so|これは今まで見た中でずば抜けて最高の映画だ。|最上級の強調は by far・much など。`,
    `I prefer tea ___ coffee.|to|than/from/over than|私はコーヒーより紅茶が好きだ。|prefer A to B。than は使わない。`,
    `He is superior ___ me in math.|to|than/from/for|彼は数学で私より優れている。|superior to 〜（than は使わない）。`,
    `I have no ___ than 1,000 yen.|more|less/most/much|私は千円しか持っていない。|no more than＝only「〜しか」。`,
    `He has no ___ than ten cars.|less|more/most/much|彼は10台もの車を持っている。|no less than＝as many（much）as「〜も」。`,
    `She is ___ a singer than an actress.|more|much/most/better|彼女は女優というよりむしろ歌手だ。|more A than B「B というよりむしろ A」。`,
    `He can't swim, ___ less run a marathon.|much|more/very/even|彼は泳げない、ましてマラソンなど走れない。|much（still）less「まして〜ない」。`,
    `This is the ___ interesting book that I have ever read.|most|more/much/very|これは今まで読んだ中で最もおもしろい本だ。|the most＋原級。`
  ], [
    `私の兄は私より3歳年上だ。|My brother is three years ___ than I.|older|elder/old/oldest|差を表す語句は比較級の前に置く。`,
    `これは世界で一番長い川だ。|This is the ___ river in the world.|longest|longer/long/most long|最上級。`,
    `できるだけゆっくり話してください。|Please speak as slowly as ___.|possible,you can|possibly/can/able|as 〜 as possible（as you can）。`,
    `彼は私ほど速く走れない。|He can't run as ___ as I.|fast|faster/fastest/more fast|not as＋原級＋as。`,
    `早ければ早いほどよい。|The sooner, the ___.|better|good/best/well|The＋比較級, the＋比較級。`
  ], [
    `この本はあの本の2倍の厚さだ。|This book is twice as thick as that one.|倍数＋as＋原級＋as。`,
    `彼女はクラスのほかのどの生徒よりも速く走る。|She runs faster than any other student in her class.|比較級＋than any other＋単数名詞。`,
    `健康ほど大切なものはない。|Nothing is more important than health.|Nothing is＋比較級＋than 〜（最上級の意味）。`
  ]);

  // ---------- 仮定法 ----------
  U('h-e-subj', '仮定法は「時制を1つ過去にずらす」。今のこと→過去形、過去のこと→過去完了…', [
    `If I ___ rich, I would buy a big house.|were|am/will be/had been|もし私が金持ちなら、大きな家を買うのに。|仮定法過去：If S＋過去形（be は were）, S would＋原形。`,
    `If I had known the truth, I ___ you.|would have told|would tell/will tell/had told|もし真実を知っていたら、あなたに話していただろう。|仮定法過去完了：If S had＋過去分詞, S would have＋過去分詞。`,
    `If I ___ the bus, I would have arrived on time.|had caught|caught/have caught/would catch|もしバスに間に合っていたら、時間通りに着いていただろう。|仮定法過去完了。`,
    `I wish I ___ a bird.|were|am/will be/have been|鳥だったらいいのに。|I wish＋仮定法過去（今の願望）。`,
    `I wish I ___ harder when I was young.|had studied|studied/have studied/would study|若いころもっと勉強していたらよかったのに。|I wish＋仮定法過去完了（過去への後悔）。`,
    `He talks as if he ___ everything.|knew|has known/had known/will know|彼はまるで何でも知っているかのように話す。|as if＋仮定法過去。`,
    `She looked as if she ___ a ghost.|had seen|saw/sees/has seen|彼女はまるで幽霊でも見たかのような顔をしていた。|as if＋仮定法過去完了（それより前のこと）。`,
    `If it ___ for your help, I couldn't finish the work.|were not|is not/had not been/was being|もしあなたの助けがなければ、その仕事は終えられないだろう。|If it were not for 〜「もし〜がなければ」。`,
    `If it had not ___ for his advice, I would have failed.|been|be/being/was|もし彼の助言がなかったら、私は失敗していただろう。|If it had not been for 〜「もし〜がなかったら」。`,
    `___ your help, I couldn't have succeeded.|Without|Unless/If/Except|あなたの助けがなければ、成功できなかっただろう。|Without 〜（＝But for 〜）。`,
    `___ I you, I wouldn't do that.|Were|If/Am/Had|もし私があなたなら、そんなことはしないだろう。|if の省略による倒置：Were I you＝If I were you。`,
    `___ I known that, I would have helped you.|Had|If/Have/Did|それを知っていたら、手伝ったのに。|Had I known＝If I had known。`,
    `It's time you ___ to bed.|went|go/will go/had gone|もう寝る時間だよ。|It's time＋仮定法過去「もう〜してよいころだ」。`,
    `If you ___ win the lottery, what would you do?|were to|are/will/had|万一宝くじに当たったら、どうしますか。|If S were to 〜（実現の可能性が低い仮定）。`,
    `If you ___ need help, please call me.|should|would/were/had|万一助けが必要なら、電話してください。|If S should 〜「万一〜なら」。`,
    `If I had taken the medicine last night, I ___ better now.|would feel|would have felt/will feel/felt|昨夜その薬を飲んでいたら、今ごろ気分がよいだろうに。|if 節は過去完了、主節は would＋原形（今のこと）。`,
    `I would rather you ___ home now.|went|go/will go/have gone|あなたには今、家に帰ってほしいのだが。|would rather＋S＋仮定法過去。`,
    `A wise man ___ not do such a thing.|would|will/does/had|賢い人ならそんなことはしないだろう。|主語に「もし〜なら」の意味がふくまれている。`,
    `If only I ___ more time!|had|have/will have/had had|もっと時間があればなあ。|If only＋仮定法過去（＝I wish）。`,
    `Suppose you ___ a million yen, what would you buy?|had|have/will have/would have|100万円あるとしたら、何を買う？|Suppose（that）〜＝If 〜。`
  ], [
    `もし私があなたなら、彼に謝るだろう。|If I ___ you, I would apologize to him.|were|had/am/be|仮定法過去（be 動詞は were）。`,
    `空を飛べたらいいのに。|I wish I ___ fly.|could|can/will/may|I wish＋仮定法過去。`,
    `もし雨が降らなかったら、試合に勝っていただろう。|If it had not rained, we would ___ won the game.|have|had/has/be|仮定法過去完了。`,
    `彼はまるで王様のようにふるまう。|He behaves as ___ he were a king.|if,though|so/like/that|as if（as though）＋仮定法過去。`,
    `水がなければ、何も生きられない。|___ water, nothing could live.|Without,But for|With/Unless/Except|Without 〜＝If it were not for 〜。`
  ], [
    `時間があれば、あなたを手伝うのに。|I would help you if I had time.|仮定法過去。`,
    `彼女の電話番号を知っていればなあ。|I wish I knew her phone number.|I wish＋仮定法過去。`,
    `彼はまるで何事もなかったかのように話した。|He talked as if nothing had happened.|as if＋仮定法過去完了。`
  ]);

  // ---------- 否定・疑問・話法 ----------
  U('h-e-neg', '部分否定・準否定語・付加疑問・間接疑問の語順に注意…', [
    `Not ___ students like math.|all|every/any/each|すべての生徒が数学を好きなわけではない。|部分否定 not all。`,
    `I don't ___ agree with you.|always|never/ever/seldom|私はいつもあなたに賛成するわけではない。|部分否定 not always「いつも〜とは限らない」。`,
    `Rich people are not ___ happy.|necessarily|never/hardly/any|金持ちが必ずしも幸せとは限らない。|not necessarily「必ずしも〜とは限らない」。`,
    `I ___ know what to say.|hardly|hard/almost/nearly|何と言えばよいかほとんどわからない。|hardly「ほとんど〜ない」（準否定語）。`,
    `He ___ goes out on weekends.|seldom|always/often/usually|彼は週末にめったに外出しない。|seldom・rarely「めったに〜ない」。`,
    `There were ___ people in the park.|few|a few/little/a little|公園にはほとんど人がいなかった。|few＋数えられる名詞「ほとんどない」。`,
    `I have ___ money left.|little|few/a few/many|お金がほとんど残っていない。|little＋数えられない名詞「ほとんどない」。`,
    `She is a teacher, ___ she?|isn't|is/doesn't/wasn't|彼女は先生ですよね。|付加疑問：肯定文には否定の付加疑問。`,
    `You don't like cats, ___ you?|do|don't/are/aren't|あなたはネコが好きではないよね。|否定文には肯定の付加疑問。`,
    `Let's go shopping, ___ we?|shall|will/don't/do|買い物に行きましょうよ。|Let's 〜, shall we?`,
    `Open the window, ___ you?|will|shall/do/are|窓を開けてくれますか。|命令文の付加疑問は will you?`,
    `Do you know ___?|where he lives|where does he live/where lives he/does he live where|彼がどこに住んでいるか知っていますか。|間接疑問は「疑問詞＋S＋V」の語順。`,
    `___ do you think he is?|Who|Do/Does/If|彼はだれだと思いますか。|do you think の文では疑問詞を文頭に置く。`,
    `He said that he ___ tired.|was|is/be/has|彼は疲れていると言った。|時制の一致：主節が過去なら that 節も過去にする。`,
    `She said to me, "I like you." → She told me that she ___ me.|liked|likes/like/had liked|彼女は私に「あなたが好き」と言った。|直接話法 → 間接話法：時制の一致、代名詞の変化。`,
    `He asked me ___ I was busy.|if|that/what/which|彼は私に忙しいかどうかたずねた。|Yes/No 疑問文の間接話法は if（whether）。`,
    `My teacher told me ___ late.|not to be|to not being/don't be/not be|先生は私に遅刻しないように言った。|否定の命令文 → tell＋O＋not to 〜。`,
    `I never see this picture ___ thinking of my mother.|without|with/but/unless|この写真を見ると必ず母を思い出す。|never A without B「A すると必ず B する」。`,
    `He is ___ from perfect.|far|free/long/apart|彼は決して完璧ではない。|far from 〜「決して〜ではない」。`,
    `This is the ___ thing I expected.|last|least/first/latest|これは私が最も予想しなかったことだ。|the last 〜「最も〜しそうにない」。`,
    `He is anything ___ a gentleman.|but|than/without/only|彼は決して紳士なんかではない。|anything but 〜「決して〜ではない」。`
  ], [
    `彼女は何も言わなかった。|She said ___.|nothing|anything/something/everything|nothing「何も〜ない」。`,
    `彼がいつ来るか知っていますか。|Do you know when ___ come?|he will|will he/does he/he does|間接疑問：疑問詞＋S＋V。`,
    `あなたは疲れていますよね。|You are tired, ___ you?|aren't|are/don't/isn't|付加疑問。`,
    `彼は私にそこにいるように言った。|He told me ___ stay there.|to|that/for/not|命令文 → tell＋O＋to 〜。`,
    `お金がすべてではない。|Money is not ___.|everything|nothing/anything/something|not everything「すべてではない」（部分否定）。`
  ], [
    `私は彼がどこに住んでいるのか知らない。|I don't know where he lives.|間接疑問の語順。`,
    `すべての鳥が飛べるわけではない。|Not all birds can fly.|部分否定。`,
    `その本はどこで買えると思いますか。|Where do you think I can buy the book?|疑問詞＋do you think＋S＋V？`
  ]);

  // ---------- 名詞・冠詞・代名詞・前置詞・接続詞 ----------
  U('h-e-noun', '数えられる名詞か、どの前置詞・接続詞を使うかを考えよう…', [
    `I need some ___.|information|informations/an information/many information|情報が必要だ。|information は数えられない名詞。`,
    `He gave me a lot of ___.|advice|advices/an advice/many advice|彼は私にたくさんの助言をくれた。|advice は数えられない名詞。`,
    `We bought two pieces of ___.|furniture|furnitures/a furniture/furnitured|私たちは家具を2点買った。|furniture は数えられない名詞。数えるときは a piece of。`,
    `She plays ___ piano very well.|the|a/an/（なし）|彼女はとても上手にピアノをひく。|楽器には the をつける。`,
    `He goes to school by ___.|bus|a bus/the bus/buses|彼はバスで通学している。|by＋交通手段は冠詞をつけない。`,
    `I met ___ honest man.|an|a/（なし）/any|私は正直な男性に会った。|honest は母音の音で始まるので an。`,
    `This is my friend's bike, not ___.|mine|my/me/I|これは友だちの自転車で、私のではない。|所有代名詞 mine「私のもの」。`,
    `I lost my umbrella, so I have to buy ___.|one|it/that/this|かさをなくしたので、（新しいのを）買わなければならない。|不特定の同じ種類の物は one。特定の物は it。`,
    `I have two brothers. One is a doctor, and ___ is a teacher.|the other|another/other/others|兄が2人いる。1人は医者で、もう1人は先生だ。|2つのうち残りの1つは the other。`,
    `This shirt is too small. Show me ___.|another|the other/other/others|このシャツは小さすぎます。別のを見せてください。|不特定の別の1つは another。`,
    `Some people like dogs, and ___ like cats.|others|another/the other/other|犬が好きな人もいれば、猫が好きな人もいる。|Some 〜, others …「〜な人もいれば…な人もいる」。`,
    `The population of Tokyo is larger than ___ of Osaka.|that|this/it/one|東京の人口は大阪の人口より多い。|同じ名詞のくり返しをさけるには that（複数なら those）。`,
    `Please help ___ to the cake.|yourself|you/your/yours|ケーキをご自由にどうぞ。|help oneself to 〜「〜を自由にとって食べる」。`,
    `I will be back ___ an hour.|in|after/for/since|1時間後に戻ります。|in＋時間「（今から）〜後に」。`,
    `Please finish it ___ Friday.|by|until/till/since|金曜日までにそれを終えてください。|by「〜までに（期限）」、until「〜までずっと（継続）」。`,
    `I waited for him ___ six o'clock.|until|by/at/in|私は6時まで彼を待った。|until「〜までずっと」。`,
    `She has been sick ___ last week.|since|for/from/during|彼女は先週から病気だ。|since＋起点。`,
    `I stayed in Kyoto ___ the summer vacation.|during|while/for/since|夏休みの間、京都に滞在した。|during＋名詞、while＋文。`,
    `I fell asleep ___ I was watching TV.|while|during/for/by|テレビを見ている間に眠ってしまった。|while＋S＋V。`,
    `___ it was raining, we went out.|Though|Despite/Because/In spite of|雨が降っていたけれど、私たちは出かけた。|though＋文、despite・in spite of＋名詞。`,
    `We went out ___ the rain.|in spite of|though/although/even if|雨にもかかわらず私たちは出かけた。|in spite of＋名詞。`,
    `Hurry up, ___ you will miss the bus.|or|and/but/so|急ぎなさい、さもないとバスに乗り遅れるよ。|命令文, or …「〜しなさい、さもないと…」。`,
    `He is ___ a good singer but also a good dancer.|not only|both/either/neither|彼は歌が上手なだけでなく、ダンスも上手だ。|not only A but also B。`,
    `You can have ___ tea or coffee.|either|both/neither/not only|紅茶かコーヒーのどちらかを飲めます。|either A or B。`,
    `I will tell him ___ he comes back.|as soon as|so that/even though/unless|彼が戻ったらすぐに伝えます。|as soon as「〜するとすぐに」。`,
    `Speak louder ___ everyone can hear you.|so that|as soon as/even if/unless|みんなに聞こえるように、もっと大きな声で話して。|so that S can 〜「〜できるように」。`
  ], [
    `彼女は毎日ピアノを練習する。|She practices ___ piano every day.|the|a/an/this|楽器には the。`,
    `この辞書は私のものだ。|This dictionary is ___.|mine|my/me/I|所有代名詞。`,
    `私は月曜日から金曜日まで働く。|I work ___ Monday to Friday.|from|since/at/in|from A to B。`,
    `もし明日雨なら、家にいます。|I will stay home ___ it rains tomorrow.|if|unless/though/while|条件の if。`,
    `彼は疲れていたので、早く寝た。|He went to bed early ___ he was tired.|because,as,since|though/if/so|理由の because。`
  ], [
    `彼女は英語だけでなくフランス語も話す。|She speaks not only English but also French.|not only A but also B。`,
    `急がないと、電車に乗り遅れるよ。|Hurry up or you will miss the train.|命令文, or …。`,
    `寒かったけれど、彼は上着を着なかった。|He didn't wear a jacket though it was cold.|though＋S＋V。`
  ]);

  // ---------- 特殊構文 ----------
  U('h-e-special', '強調構文は It is 〜 that …。否定語が文頭に出ると倒置が起こる…', [
    `It was Tom ___ broke the window.|that|what/which/when|窓を割ったのはトムだった。|強調構文 It is（was）〜 that …。`,
    `It was in this room ___ the meeting was held.|that|which/what/who|会議が開かれたのはこの部屋だった。|強調構文で副詞句（in this room）を強調。`,
    `Never ___ such a beautiful sunset.|have I seen|I have seen/I saw/seen I have|こんなに美しい夕日は見たことがない。|否定語が文頭に出ると倒置（疑問文の語順）。`,
    `Little ___ that he was watching me.|did I know|I knew/I did know/knew I|彼が私を見ているとは少しも知らなかった。|Little＋倒置「少しも〜ない」。`,
    `Not until yesterday ___ the news.|did I hear|I heard/heard I/I did hear|昨日になって初めてその知らせを聞いた。|Not until 〜＋倒置「〜して初めて…」。`,
    `Hardly had I arrived ___ it started to rain.|when|than/then/that|到着するとすぐに雨が降り始めた。|Hardly had S＋過去分詞 when（before）…「〜するとすぐに…」。`,
    `No sooner had I left home ___ it began to rain.|than|when/then/before|家を出るとすぐに雨が降り出した。|No sooner had S＋過去分詞 than …。`,
    `"I'm tired." "So ___ I."|am|do/have/did|「疲れた」「私も」|So＋be 動詞・助動詞＋S「S もそうだ」。`,
    `"I don't like coffee." "Neither ___ I."|do|am/don't/like|「コーヒーは好きじゃない」「私も」|Neither（Nor）＋助動詞＋S「S も〜ない」。`,
    `Here ___ the bus.|comes|come/coming/is come|ほら、バスが来た。|Here＋V＋S（名詞が主語のときは倒置）。`,
    `This road will ___ you to the station.|take|bring up/go/come|この道を行けば駅に出ます。|無生物主語：This road will take you to 〜。`,
    `A few minutes' walk ___ me to the park.|brought|went/came/arrived|数分歩くと公園に着いた。|無生物主語：「数分の歩きが私を公園に連れてきた」。`,
    `Heavy snow ___ us from going out.|prevented|kept off/let/made|大雪のため、私たちは外出できなかった。|prevent（keep）O from 〜ing「O が〜するのを妨げる」。`,
    `What ___ you come to Japan?|made|let/caused/did|なぜ日本に来たのですか。|What made you 〜?「何があなたに〜させたのか」→「なぜ〜したのか」。`,
    `I do ___ you are right.|think|thinking/thought/to think|あなたは本当に正しいと思う。|動詞の強調：do（does・did）＋原形。`,
    `While ___ in London, he studied art.|staying|stayed/stay/stays|ロンドンに滞在中、彼は美術を勉強した。|接続詞のあとの「S＋be 動詞」の省略（While he was staying）。`,
    `What on ___ are you doing?|earth|world/ground/time|いったい何をしているの？|疑問詞＋on earth（in the world）で強調。`,
    `He didn't come to the party, ___ did his wife.|nor|or/so/but|彼はパーティーに来なかったし、彼の妻も来なかった。|nor＋倒置「〜もまた…ない」。`,
    `Only then ___ the truth.|did I realize|I realized/realized I/I did realize|そのとき初めて真実に気づいた。|Only＋副詞（句）が文頭 → 倒置。`,
    `So tired ___ that he fell asleep at once.|was he|he was/he is/is he|彼はとても疲れていたので、すぐに眠った。|So＋形容詞が文頭 → 倒置＋that …。`,
    `It is not what you say ___ how you say it that matters.|but|and/or/also|大切なのは何を言うかではなく、どう言うかだ。|It is not A but B that 〜（強調構文）。`,
    `This photo ___ me of my childhood.|reminds|remembers/recalls/memorizes|この写真を見ると子どものころを思い出す。|remind A of B「A に B を思い出させる」（無生物主語）。`
  ], [
    `その本を書いたのは彼女だった。|It was she ___ wrote the book.|that,who|what/which/whom|強調構文。`,
    `私は二度とそこへは行かない。|Never again ___ I go there.|will,shall|do/am/won't|否定語が文頭 → 倒置。`,
    `その知らせを聞いて私たちは驚いた。|The news ___ us.|surprised|surprise/surprising/was surprised|無生物主語。`,
    `「私は泳げる」「私もです」|"I can swim." "So ___ I."|can|do/am/will|So＋助動詞＋S。`,
    `いったいだれがそんなことを言ったのか。|Who ___ the world said such a thing?|in|on/at/of|疑問詞＋in the world。`
  ], [
    `私が昨日会ったのはケンだった。|It was Ken that I met yesterday.|強調構文。`,
    `この写真を見ると楽しい日々を思い出す。|This picture reminds me of happy days.|remind A of B。`,
    `そんなことが起こるとは夢にも思わなかった。|Little did I dream that such a thing would happen.|Little＋倒置。`
  ]);

  // ---------- 語彙・熟語 ----------
  const WORDS = [
    ['achieve', '達成する'], ['acquire', '習得する・手に入れる'], ['adapt', '適応する'], ['analyze', '分析する'], ['appreciate', '正しく評価する・感謝する'],
    ['assume', '仮定する・思いこむ'], ['attitude', '態度'], ['available', '利用できる・手に入る'], ['avoid', '避ける'], ['benefit', '利益・恩恵'],
    ['capable', '能力がある'], ['consequence', '（よくない）結果・影響'], ['consider', 'よく考える'], ['contribute', '貢献する'], ['convenient', '便利な'],
    ['decline', '減少する・断る'], ['demand', '需要・要求'], ['determine', '決定する'], ['efficient', '効率のよい'], ['environment', '環境'],
    ['essential', '不可欠な'], ['evidence', '証拠'], ['expand', '拡大する'], ['factor', '要因'], ['generation', '世代'],
    ['identify', '特定する・見分ける'], ['impact', '影響・衝撃'], ['indicate', '示す'], ['maintain', '維持する'], ['obvious', '明らかな'],
    ['opportunity', '機会'], ['participate', '参加する'], ['prefer', '〜のほうを好む'], ['previous', '以前の'], ['reduce', '減らす'],
    ['require', '必要とする'], ['resource', '資源'], ['significant', '重要な・かなりの'], ['sufficient', '十分な'], ['tradition', '伝統']
  ];
  const IDIOMS = [
    ['look forward to', '〜を楽しみに待つ'], ['take part in', '〜に参加する'], ['put off', '〜を延期する'], ['look up to', '〜を尊敬する'], ['look down on', '〜を見下す'],
    ['get along with', '〜とうまくやっていく'], ['come up with', '〜を思いつく'], ['give up', '〜をあきらめる'], ['carry out', '〜を実行する'], ['make up for', '〜の埋め合わせをする'],
    ['turn down', '〜を断る'], ['figure out', '〜を理解する・解決する'], ['run out of', '〜を使い果たす'], ['put up with', '〜をがまんする'], ['take after', '（親など）に似ている'],
    ['depend on', '〜に頼る・〜次第である'], ['deal with', '〜に対処する'], ['be responsible for', '〜に責任がある'], ['be likely to', '〜しそうである'], ['in spite of', '〜にもかかわらず'],
    ['instead of', '〜の代わりに'], ['according to', '〜によれば'], ['as a result', 'その結果'], ['on purpose', 'わざと'], ['by chance', '偶然に']
  ];
  function vocab(list, tag) {
    const out = [];
    list.forEach(([en, ja], j) => {
      const others = list.filter((_, k) => k !== j);
      out.push({ tag, inp: 'en', mode: 'choice', q: `「${en}」の意味として最も適切なものはどれか。`, a: ja, ch: others.map(x => x[1]), exp: `${en}：${ja}` });
      // 同じ文字で始まる語を先に、足りなければ近くの語でうめる（3つだけ渡す）
      const near = list.slice(j + 1).concat(list.slice(0, j)).map(x => x[0]);
      const ch = SG.HS.uniq(near.filter(w => w[0] === en[0]).concat(near)).slice(0, 3);
      out.push({ tag, inp: 'en', q: `「${ja}」を表す英語を書きなさい。（${en[0]} で始まる）`, a: en, ch, exp: `${en}：${ja}`, hint: `最初の文字は「${en[0]}」だよ…` });
    });
    return out;
  }
  SG.HS.en.vocab = vocab;
  SG.HS.unit('en', 'h-e-vocab', { hint: '単語は意味とつづりをセットで覚えよう…', facts: vocab(WORDS, '重要単語').concat(vocab(IDIOMS, '重要熟語')) });

  // ---------- 長文読解・英文解釈 ----------
  const PASS = [
    [`Every year, millions of tons of plastic end up in the ocean. Much of it comes from things we use only once, such as bags, bottles, and straws. Sea animals often mistake plastic for food, and many of them die as a result. Some countries have started to ban plastic bags, and many shops now charge customers for them. However, laws alone cannot solve the problem. Each of us needs to think about how much plastic we use in our daily lives. Carrying your own bag and bottle is a small but important step.`, [
      ['本文の内容によると、多くの海の動物が死ぬ理由は何か。', 'プラスチックを食べ物とまちがえるから', ['海水の温度が上がっているから', '漁船にぶつかるから', 'レジ袋の値段が上がったから']],
      ['筆者の考えに最も近いものはどれか。', '法律だけでなく、一人ひとりの行動も必要だ', ['法律を作れば問題はすぐに解決する', 'プラスチックは今後いっさい使ってはいけない', '店はレジ袋を無料で配るべきだ']],
      ['本文の内容と合うものはどれか。', 'レジ袋を禁止し始めた国がある', ['すべての国がレジ袋を禁止した', '海のプラスチックの大部分は工場から出る', '自分の水筒を持ち歩くことは意味がない']]
    ]],
    [`Many high school students do not get enough sleep. They stay up late to study, play games, or use social media. Scientists say that teenagers need about eight to ten hours of sleep every night. When we sleep, our brain organizes the information we learned during the day. This means that sleeping well can actually help us remember things better. If you want to do well on a test, staying up all night may not be a good idea. Instead, try to go to bed at the same time every day and put your phone away an hour before bedtime.`, [
      ['科学者によると、10代に必要な睡眠時間はどれくらいか。', '毎晩およそ8〜10時間', ['毎晩およそ5〜6時間', '毎晩およそ6〜7時間', '毎晩12時間以上']],
      ['眠っている間に脳がしていることとして、本文に書かれているものはどれか。', '昼間に学んだ情報を整理している', ['新しい言葉を作っている', '体温を上げている', '次の日の予定を立てている']],
      ['筆者がすすめていることはどれか。', '毎日同じ時間に寝て、寝る1時間前にはスマホをしまう', ['テストの前日は徹夜で勉強する', '寝る直前までSNSを使う', '週末にまとめて長く寝る']]
    ]],
    [`Dear Yuki,\nWe are so happy that you will stay with us this summer! Our house is about twenty minutes from the airport by car, so we will pick you up when you arrive. Please bring some warm clothes, because it can get cold at night even in August. Our daughter, Emma, is the same age as you, and she is looking forward to showing you around the city. If you have any food allergies, please let us know before you come.\nBest wishes,\nThe Brown Family`, [
      ['ブラウン家の人たちは、ユキが到着したらどうするつもりか。', '空港まで車でむかえに行く', ['駅でバスを待つように伝える', 'タクシーを予約しておく', '家の前で待っている']],
      ['ユキが持ってくるように頼まれているものは何か。', '暖かい服', ['水着', '日本のお菓子', '辞書']],
      ['ユキが来る前に知らせるように頼まれていることは何か。', '食べ物のアレルギーがあるかどうか', ['到着する飛行機の便名', 'エマへのプレゼント', '好きなスポーツ']]
    ]],
    [`Machine translation has improved greatly in recent years. Today, anyone with a smartphone can translate a sentence into dozens of languages in seconds. Some people say that we no longer need to learn foreign languages. However, others disagree. They point out that language is not just a tool for exchanging information. When we learn a language, we also learn about the culture and the way of thinking of the people who speak it. Moreover, machines still make mistakes, especially with jokes and expressions that depend on context.`, [
      ['外国語を学ぶ必要はないと言う人がいる理由として、本文から読み取れるものはどれか。', '機械翻訳が大きく進歩したから', ['外国語は難しすぎるから', '世界中の人が英語を話すようになったから', '外国に行く人が減ったから']],
      ['反対する人たちの考えとして、本文に書かれているものはどれか。', '言語を学ぶことで、その文化や考え方も学べる', ['機械翻訳はまったく役に立たない', 'スマートフォンは高すぎる', '外国語は一つだけ学べば十分だ']],
      ['機械がまだよくまちがえるものとして挙げられているのはどれか。', '冗談や文脈に左右される表現', ['数字や日付', '短いあいさつ', '人の名前や地名']]
    ]],
    [`When Ken was ten, he found a small bird with a broken wing in the park. He took it home and took care of it every day. He gave it water and food and kept it warm in a box. After three weeks, the bird could fly again. Ken was sad to say goodbye, but he knew it belonged in the sky. He opened the window, and the bird flew away. Years later, Ken became an animal doctor. He says that the little bird taught him how important it is to help those who cannot help themselves.`, [
      ['ケンが公園で見つけたのはどんな鳥か。', '翼が折れた小さな鳥', ['巣から落ちたひな鳥', '足をけがした大きな鳥', 'かごから逃げた鳥']],
      ['鳥が再び飛べるようになったのはいつか。', '3週間後', ['3日後', '1週間後', '3か月後']],
      ['ケンが大人になってついた仕事は何か。', '獣医', ['動物園の飼育員', 'パイロット', '学校の先生']]
    ]],
    [`City Library Notice\nFrom April 1, the library will open at 9:00 a.m. instead of 10:00 a.m. on weekdays. On weekends, opening hours will not change (10:00 a.m. to 6:00 p.m.). The library will be closed every Monday. Students can now borrow up to ten books at a time, but DVDs are limited to two. Books must be returned within two weeks. If you return a book late, you will not be able to borrow anything for one week.`, [
      ['4月1日から、平日の開館時刻はどう変わるか。', '午前10時から午前9時に早くなる', ['午前9時から午前10時に遅くなる', '午前8時から午前9時に遅くなる', '変わらない']],
      ['学生が一度に借りられるDVDの数はいくつか。', '2枚まで', ['10枚まで', '5枚まで', '1枚まで']],
      ['本の返却が遅れるとどうなるか。', '1週間、何も借りられなくなる', ['罰金を払わなければならない', '2週間、図書館に入れなくなる', 'DVDだけ借りられなくなる']]
    ]]
  ];
  const TRANS = [
    ['It was not until I lost my health that I realized its value.', '健康を失って初めて、その大切さに気づいた。', ['健康を失うまで、その大切さに気づかないことはなかった。', '健康を失ったが、その大切さには気づかなかった。', '健康の大切さに気づいたので、健康を失わなかった。'], 'It is not until 〜 that …「〜して初めて…」'],
    ['The book is too difficult for me to read.', 'その本は難しすぎて私には読めない。', ['その本は難しいが、私は読むことができる。', '私はその本を読むのが難しいとは思わない。', 'その本を読むために、私は難しい勉強をした。'], 'too 〜 to …「…するには〜すぎる」'],
    ['He is not so much a scholar as a writer.', '彼は学者というよりむしろ作家だ。', ['彼は作家というよりむしろ学者だ。', '彼は学者でも作家でもない。', '彼は学者であり、作家でもある。'], 'not so much A as B「A というよりむしろ B」'],
    ['I cannot see this picture without remembering my school days.', 'この写真を見ると、必ず学生時代を思い出す。', ['この写真を見なければ、学生時代を思い出せない。', '学生時代を思い出さずに、この写真を見ることができる。', 'この写真を見ても、学生時代は思い出せない。'], 'cannot A without B「A すると必ず B する」'],
    ['What made you change your mind?', 'なぜ考えを変えたのですか。', ['何があなたの心を作ったのですか。', 'あなたは何を変えたいのですか。', 'だれがあなたの考えを変えさせたのですか。'], '無生物主語：What made you 〜?「なぜ〜したのか」'],
    ['Had it not been for your advice, I would have failed.', 'あなたの助言がなかったら、私は失敗していただろう。', ['あなたの助言があったのに、私は失敗した。', 'あなたの助言がなかったので、私は失敗した。', 'あなたの助言がなくても、私は失敗しなかっただろう。'], 'Had it not been for 〜＝If it had not been for 〜'],
    ['No one knows what will happen tomorrow.', '明日何が起こるかはだれにもわからない。', ['明日起こることを知っている人がいる。', 'だれも明日のことを気にしない。', '明日はだれにも何も起こらない。'], 'No one〜「だれも〜ない」'],
    ['The more you read, the more you learn.', '読めば読むほど、多くを学ぶ。', ['多く読むより、多く学ぶほうがよい。', '読んだこと以上に多くを学ぶ。', '読む量が多いと、学ぶことは少なくなる。'], 'The＋比較級 〜, the＋比較級 …'],
    ['Not every student passed the exam.', 'すべての生徒が試験に合格したわけではない。', ['どの生徒も試験に合格しなかった。', 'すべての生徒が試験に合格した。', '試験を受けなかった生徒がいる。'], '部分否定 not every'],
    ['She left the room without saying a word.', '彼女は一言も言わずに部屋を出て行った。', ['彼女は一言だけ言って部屋を出て行った。', '彼女は部屋を出ずに、一言も言わなかった。', '彼女は言葉を残して部屋を出て行った。'], 'without 〜ing「〜せずに」'],
    ['It is said that he lived in Paris when he was young.', '彼は若いころパリに住んでいたと言われている。', ['彼は若いころパリに住みたいと言っていた。', '彼は若い人がパリに住んでいると言った。', '彼は今パリに住んでいると言われている。'], 'It is said that 〜「〜と言われている」'],
    ['Little did I dream that I would win the prize.', '自分が賞をとるとは夢にも思わなかった。', ['自分が賞をとる夢を少しだけ見た。', '賞をとることが小さいころからの夢だった。', '賞をとったが、うれしくはなかった。'], 'Little＋倒置「少しも〜ない」']
  ];
  const readF = [];
  PASS.forEach(([text, qs]) => qs.forEach(([q, a, ch]) => readF.push({ tag: '長文読解', mode: 'choice', q: `次の英文を読んで、問いに答えなさい。\n\n${text}\n\n問　${q}`, a, ch, exp: `答え：${a}` })));
  TRANS.forEach(([en, ja, ch, pt]) => readF.push({ tag: '英文解釈', mode: 'choice', q: `次の英文の意味として最も適切なものはどれか。\n${en}`, a: ja, ch, exp: `${en}\n→ ${ja}\n${pt}` }));
  SG.HS.unit('en', 'h-e-read', { hint: '問いを先に読んで、答えがありそうな文をさがそう…', facts: readF });

  // ---------- 会話表現・英作文 ----------
  SG.HS.unit('en', 'h-e-comm', {
    hint: '場面と相手の言葉に合う返事を考えよう…',
    sets: [
      { tag: '会話の決まり文句', qa: '「{t}」の意味として最も適切なものはどれか。', qb: '次の場面で使う英語として最も適切なものはどれか。\n「{d}」', list: [
        ['Here you are.', '（物を手渡して）はい、どうぞ。'], ['Take it easy.', '無理しないでね・気楽にね。'], ['Long time no see.', '久しぶりだね。'], ['It\'s up to you.', 'あなた次第だよ。'],
        ['I\'m just looking.', '（店で）見ているだけです。'], ['Help yourself.', '（食べ物などを）ご自由にどうぞ。'], ['I\'m afraid I can\'t.', '残念ながら、できません。'], ['Never mind.', '気にしないで。']
      ] }
    ],
    facts: [
      `A: Thank you for helping me.\nB: ___|You're welcome.|Yes, I do./That's too bad./Here you are.|A「手伝ってくれてありがとう」B「どういたしまして」`,
      `A: Would you like some more tea?\nB: ___|No, thank you. I'm full.|Yes, I would like./No, I wouldn't./Yes, you would.|A「紅茶をもう少しいかがですか」B「いいえ、けっこうです。おなかがいっぱいです」`,
      `A: I failed the test again.\nB: ___|That's too bad. Don't give up.|Congratulations!/You're welcome./Me neither.|A「またテストに落ちた」B「それは残念。あきらめないで」`,
      `A: Excuse me. Could you tell me the way to the station?\nB: ___|Sure. Go straight and turn left at the second corner.|Yes, it is a station./I'm going to school./It costs ten yen.|A「すみません、駅への道を教えていただけますか」B「いいですよ。まっすぐ行って、2つ目の角を左に曲がってください」`,
      `A: May I use your pen?\nB: ___|Sure. Go ahead.|No, you may./Yes, I may./Not at all, thanks.|A「ペンを使ってもいい？」B「どうぞ」`,
      `A: Do you mind if I open the window?\nB: ___|Not at all.|Yes, please open it./Sure, I mind./No, I mind.|A「窓を開けてもかまいませんか」B「ええ、どうぞ（まったくかまいません）」　mind は「いやがる」なので、OK のときは No や Not at all で答える。`,
      `A: How about going to the movies this weekend?\nB: ___|That sounds great!|Yes, I went./I'm fine, thank you./It's on the desk.|A「今週末、映画に行かない？」B「いいね！」`,
      `A: Hello. May I speak to Mr. Sato?\nB: ___|I'm sorry, he's out right now.|Speaking of which./Yes, you speak./I'm Mr. Sato's.|A「もしもし、佐藤さんはいらっしゃいますか」B「すみません、今外出しています」`,
      `A: Can I take a message?\nB: ___|Yes, please tell him to call me back.|No, I can't take it./Yes, take it with you./Here you are.|A「伝言をうかがいましょうか」B「はい、折り返し電話するよう伝えてください」`,
      `A: What's wrong? You look pale.\nB: ___|I have a terrible headache.|I'm looking at it./Nothing is better./Yes, I'm wrong.|A「どうしたの？顔色が悪いよ」B「ひどい頭痛がするんだ」`,
      `A: I'm going to study abroad next year.\nB: ___|Really? That's wonderful!|Sorry to hear that./You're welcome./Same to you.|A「来年留学するんだ」B「本当？すばらしいね！」`,
      `A: Could you help me carry this box?\nB: ___|Sure. Where should I put it?|No, I couldn't./Yes, you could./Thank you for the box.|A「この箱を運ぶのを手伝ってもらえますか」B「いいですよ。どこに置きましょうか」`,
      `A: Have a nice weekend!\nB: ___|Thanks. You too.|Yes, I have./No, I don't./I'm sorry.|A「よい週末を！」B「ありがとう。あなたもね」`,
      `A: I'm sorry I'm late.\nB: ___|That's all right.|You're welcome./Me too./Good idea.|A「遅れてごめんなさい」B「だいじょうぶだよ」`,
      `A: Which do you like better, summer or winter?\nB: ___|I like summer better.|Yes, I like both./No, I don't./I like it very much.|A「夏と冬、どちらが好き？」B「夏のほうが好き」`,
      `A: Shall I carry your bag?\nB: ___|Thank you. That's very kind of you.|Yes, let's./No, you shan't./Yes, I shall.|A「かばんを持ちましょうか」B「ありがとう。ご親切に」`
    ].map(D).concat([
      `私は将来、医者になりたい。|I want to ___ a doctor in the future.|be,become|being/became/to be|want to＋原形。`,
      `駅までどのくらい時間がかかりますか。|How long does it ___ to get to the station?|take|takes/spend/cost|It takes＋時間＋to 〜。`,
      `窓を開けてもいいですか。|___ I open the window?|May,Can|Shall/Will/Must|許可を求める May（Can）I 〜?`,
      `私の意見では、制服は必要だ。|In my ___, school uniforms are necessary.|opinion|think/thought/idea|In my opinion「私の意見では」。`,
      `まず第一に、運動は健康によい。|First of ___, exercise is good for your health.|all|first/every/them|First of all「まず第一に」。`,
      `たとえば、毎日歩くことができる。|For ___, you can walk every day.|example,instance|examples/sample/case|For example（For instance）「たとえば」。`,
      `そういうわけで、私は彼に賛成だ。|That is ___ I agree with him.|why|because/what/how|That is why 〜「そういうわけで〜」。`,
      `その一方で、欠点もある。|On the other ___, there are some disadvantages.|hand|side/way/part|On the other hand「その一方で」。`
    ].map(l => Object.assign(W(l), { tag: '英作文' })), [
      `駅への行き方を教えていただけますか。|Could you tell me how to get to the station?|Could you 〜?「〜していただけますか」。`,
      `もう一度言っていただけますか。|Could you say that again?`,
      `私はあなたの意見に賛成です。|I agree with your opinion.|agree with 〜「〜に賛成する」。`
    ].map(O))
  });
})(SG);

/* Study Go — 高校英語の問題の追加（v1.5.0）。書き方は hs-en.js と同じ */
(function (SG) {
  'use strict';
  const { C, D, W, O, vocab } = SG.HS.en;
  const A = (id, hint, c, w, o) => SG.HS.more('en', id, { hint, facts: c.map(C).concat((w || []).map(W), (o || []).map(O)) });

  A('h-e-bunkei', '動詞のあとにいくつの要素が必要か、数えてみよう…', [
    `She ___ me the truth.|told|said/spoke/talked|彼女は私に本当のことを話してくれた。|tell 人 物（第4文型）。say は「say 物 to 人」。`,
    `Your idea ___ interesting.|sounds|hears/listens/tells|あなたの考えはおもしろそうだ。|SVC：sound＋形容詞「〜のように聞こえる」。`,
    `He remained ___ during the meeting.|silent|silently/silence/to silence|彼は会議の間ずっと黙っていた。|SVC：remain＋形容詞「〜のままである」。`,
    `The leaves turned ___ in autumn.|red|redly/to red/redness|秋になると葉が赤くなった。|SVC：turn＋形容詞「〜になる」。`,
    `We must keep our classroom ___.|clean|cleanly/to clean/cleanness|私たちは教室をきれいにしておかなければならない。|SVOC：keep O C「O を C にしておく」。`,
    `She ___ him in 2010.|married|married with/got married/was married|彼女は2010年に彼と結婚した。|marry は他動詞。marry 人（＝get married to 人）。`,
    `My sister ___ our father.|resembles|resembles to/is resembling/resembles with|姉は父に似ている。|resemble は他動詞で、ふつう進行形にしない。`,
    `We ___ the top of the mountain at noon.|reached|arrived/reached to/got|私たちは正午に山頂に着いた。|reach は他動詞（＝arrive at・get to）。`,
    `He explained the rule ___ us.|to|for/with/（なし）|彼は私たちに規則を説明した。|explain 物 to 人。「explain 人 物」とは言わない。`,
    `The accident ___ him his leg.|cost|made/took off/paid|その事故で彼は片足を失った。|cost 人 物「人に〜を失わせる」。`,
    `Would you ___ me a favor?|do|make/take/have|お願いがあるのですが。|do 人 a favor「人の頼みを聞く」。`,
    `I found the book very ___.|useful|usefully/use/to use|その本はとても役に立つとわかった。|SVOC：find O C「O が C だとわかる」。`,
    `They ___ the baby Emma.|named|said/told/spoke|彼らはその赤ちゃんをエマと名づけた。|SVOC：name O C。`,
    `The doctor ___ him to stop smoking.|advised|suggested/said/made|医者は彼にたばこをやめるように助言した。|advise＋O＋to 不定詞。suggest はこの形をとらない。`,
    `His kindness ___ me to try again.|encouraged|made/let/had|彼の親切に励まされて、もう一度やってみようと思った。|encourage＋O＋to 不定詞。make・let・have なら原形になる。`
  ], [
    `彼は私に駅までの道を教えてくれた。|He ___ me the way to the station.|told,showed|taught/said/spoke|道を教えるときは tell・show を使う。teach は学科などを教えるとき。`,
    `その花はよいにおいがする。|The flower ___ sweet.|smells|smell/smelling/smelled at|SVC：smell＋形容詞。`,
    `私は彼を正直だと思った。|I thought him ___.|honest|honestly/honesty/to honest|SVOC：think O C。`
  ], [
    `先生は私たちに教科書を閉じさせた。|The teacher had us close our textbooks.|have＋O＋原形「O に〜させる・してもらう」。`,
    `彼女は自分の部屋をいつもきれいにしている。|She always keeps her room clean.|keep O C。`
  ]);

  A('h-e-tense', '「いつの話か」を示す語句（since・by・ago など）をさがそう…', [
    `I ___ my grandparents twice this year.|have visited|visited since/am visiting/had been visited|私は今年、祖父母を2回訪ねた。|this year はまだ終わっていない期間なので現在完了が使える。`,
    `He ___ out ten minutes ago.|went|has gone/goes/had been going|彼は10分前に出かけた。|〜 ago は過去を表すので過去形。`,
    `My brother ___ breakfast now.|is eating|eats/has eaten/eat|兄は今、朝食を食べているところだ。|現在進行形。`,
    `This time tomorrow, I ___ over the Pacific.|will be flying|fly/have flown/was flying|明日の今ごろは、太平洋の上を飛んでいるだろう。|未来のある時点で進行中 → 未来進行形。`,
    `The movie ___ by the time we get there.|will have started|has started/started/had started|私たちが着くころには、映画は始まってしまっているだろう。|未来のある時点までの完了 → 未来完了。`,
    `She has just ___ from abroad.|returned|return/returning/to return|彼女はちょうど海外から戻ったところだ。|現在完了（完了）。`,
    `I ___ him before, so I recognized him at once.|had met|have met/meet/would meet|以前会ったことがあったので、すぐに彼だとわかった。|過去の時点までの経験 → 過去完了。`,
    `We ___ each other for more than ten years.|have known|are knowing/know/knew since|私たちは知り合って10年以上になる。|know は状態動詞なので、継続でも進行形にしない。`,
    `He ___ his bike when it began to rain.|was riding|rides/has ridden/is riding|雨が降り始めたとき、彼は自転車に乗っていた。|過去進行形。`,
    `Please wait until I ___ this email.|finish|will finish/finished/would finish|このメールを書き終えるまで待ってください。|until の節（時の副詞節）では未来のことも現在形。`,
    `I'm sure she ___ the exam next month.|will pass|passes when/passed/has passed|彼女は来月きっと試験に合格すると思う。|I'm sure の that 節は名詞節なので will を使う。`,
    `It ___ since this morning.|has been raining|rains/is raining/rained|今朝からずっと雨が降っている。|現在まで続く動作 → 現在完了進行形。`,
    `Three years have ___ since he left Japan.|passed|past/pass/been passing by|彼が日本を離れてから3年がたった。|期間＋have passed since 〜。past は形容詞・前置詞など。`,
    `I ___ my key, so I can't enter my house.|have lost|had lost/lose/was losing|かぎをなくしてしまったので、家に入れない。|現在完了（結果）：今もない。`
  ], [
    `私は彼に2回会ったことがある。|I have ___ him twice.|met,seen|meet/meeting/to meet|現在完了（経験）。`,
    `彼女は3時間ずっと本を読んでいる。|She has been ___ for three hours.|reading|read/reads/to read|現在完了進行形。`,
    `あなたが来るころには、私は宿題を終えているだろう。|I will have ___ my homework by the time you come.|finished,done|finish/finishing/to finish|未来完了。`
  ], [
    `父は先週からずっと忙しい。|My father has been busy since last week.|現在完了（継続）。`,
    `私はそんなに美しい鳥を見たことがなかった。|I had never seen such a beautiful bird.|過去完了（経験）。`,
    `電話が鳴ったとき、私はおふろに入っていた。|I was taking a bath when the phone rang.|過去進行形。`
  ]);

  A('h-e-aux', '助動詞の意味（義務・推量・許可・後悔）を思い出そう…', [
    `You ___ not come if you are busy.|need|must/can/may have|忙しければ来る必要はありません。|need not「〜する必要はない」（＝don't have to）。`,
    `He may ___ the train.|have missed|missed/had missed/has missed|彼は電車に乗り遅れたのかもしれない。|may have＋過去分詞「〜したかもしれない」。`,
    `She ___ have left her umbrella on the bus.|might|can/must to/had|彼女はバスにかさを忘れたのかもしれない。|might have＋過去分詞「〜したかもしれない」。`,
    `You should not ___ such a thing to her.|have said|had said/said/saying|彼女にあんなことを言うべきではなかったのに。|should not have＋過去分詞「〜すべきではなかったのに」。`,
    `The door ___ not open. I pushed it hard.|would|should/must/may|ドアはどうしても開かなかった。強く押したのだが。|would not「どうしても〜しようとしなかった」。`,
    `There ___ to be a movie theater here.|used|would/must/was|以前ここに映画館があった。|過去の状態は used to で表す。would は過去の習慣的な動作だけ。`,
    `I ___ like to have a cup of coffee.|would|will/should be/could|コーヒーを1杯いただきたいのですが。|would like to 〜「〜したい（ていねい）」。`,
    `It is natural that parents ___ worry about their children.|should|would have/ought/had|親が子どもを心配するのは当然だ。|It is natural that S should 〜（感情・判断の should）。`,
    `He demanded that the money ___ at once.|be paid|was paid/is paid/will be paid|彼は金をすぐに支払うよう要求した。|demand that S (should)＋原形。`,
    `You ___ have to wear a uniform on Sundays.|don't|aren't/mustn't/needn't|日曜日は制服を着る必要はない。|don't have to「〜する必要はない」。`,
    `I ___ to work late last night.|had|must/should/ought|昨夜は遅くまで働かなければならなかった。|must に過去形はないので had to を使う。`,
    `You ___ be tired after such a long trip.|must|can't/need/had|そんなに長い旅のあとでは、お疲れでしょう。|must「〜にちがいない」。`,
    `He was able ___ the mountain in three hours.|to climb|climb/climbing/climbed|彼は3時間でその山に登ることができた。|be able to＋原形。`,
    `You ___ drive without a license.|must not|don't have to/need not/may well|免許なしで運転してはいけない。|must not は禁止、don't have to は「必要がない」。`
  ], [
    `私は彼の助言に従うべきだった。|I should have ___ his advice.|followed,taken|follow/following/to follow|should have＋過去分詞。`,
    `彼女は道に迷ったのかもしれない。|She may have ___ her way.|lost|lose/losing/loss|may have＋過去分詞。`,
    `私は笑わずにはいられなかった。|I couldn't help ___.|laughing|laugh/to laugh/laughed|cannot help 〜ing（＝cannot help but＋原形）。`
  ], [
    `あなたはそんなに急ぐ必要はなかったのに。|You need not have hurried so much.|need not have＋過去分詞。`,
    `私は外食するより家で食べたい。|I would rather eat at home than eat out.|would rather A than B。`,
    `ここには昔、大きな木があった。|There used to be a big tree here.|There used to be 〜「以前〜があった」。`
  ]);

  A('h-e-pass', '「〜される」の形と、いっしょに使う前置詞に注意…', [
    `A lot of trees ___ last year.|were planted|planted/have planted/were planting|昨年、多くの木が植えられた。|受動態（過去）。`,
    `This room must ___ clean.|be kept|keep/be keeping/have kept|この部屋はきれいにしておかなければならない。|助動詞＋be＋過去分詞。`,
    `The children were ___ to by their grandmother.|read|reading/reads/to read|子どもたちは祖母に本を読んでもらった。|read to 人 の受動態。`,
    `He was given ___ by the teacher.|a book|to a book/for a book/of a book|彼は先生から本をもらった。|第4文型の受動態：人 is given 物。`,
    `She was ___ Kate by her friends.|called|called as/called to/calling|彼女は友だちにケイトと呼ばれていた。|第5文型の受動態：be called C。`,
    `I am interested ___ history.|in|at/for/with|私は歴史に興味がある。|be interested in 〜。`,
    `The box was filled ___ old letters.|with|of/by/in|その箱は古い手紙でいっぱいだった。|be filled with 〜（＝be full of 〜）。`,
    `He was caught ___ a shower on his way home.|in|by/with/at|彼は帰り道でにわか雨にあった。|be caught in 〜「（雨など）にあう」。`,
    `The project has already ___.|been completed|completed been/completing/be completed|その計画はすでに完了している。|完了形の受動態。`,
    `The road ___ when I passed there.|was being repaired|was repairing/is being repaired/has repaired|そこを通ったとき、道路は修理中だった。|過去進行形の受動態 was being＋過去分詞。`,
    `Milk is made ___ butter and cheese.|into|from/of/by|牛乳はバターやチーズになる。|be made into 〜「（加工されて）〜になる」。`,
    `She was dressed ___ white.|in|with/by/for|彼女は白い服を着ていた。|be dressed in＋色・服。`,
    `The old man was run ___ by a car.|over|up/out/off|その老人は車にひかれた。|run over「（車が）ひく」の受動態。`,
    `I was ___ by the beautiful scenery.|impressed|impressing/impress/impression|私は美しい景色に感動した。|be impressed by（with）〜。`,
    `It ___ believed that the earth was flat.|was|has/did/had|地球は平らだと信じられていた。|It was believed that 〜。`
  ], [
    `その知らせに彼は満足した。|He was satisfied ___ the news.|with|of/at/in|be satisfied with 〜。`,
    `この城は500年前に建てられた。|This castle was ___ 500 years ago.|built|build/building/builded|build - built - built。`,
    `彼女の名前はみんなに知られている。|Her name is known ___ everyone.|to|for/as/with|be known to 〜。`
  ], [
    `その問題は明日話し合われるだろう。|The problem will be discussed tomorrow.|助動詞の受動態。`,
    `彼は約束を破ったことがないと言われている。|It is said that he has never broken his promise.|It is said that 〜。`
  ]);

  A('h-e-inf', '意味上の主語（for・of）や、完了・否定の形にも注意…', [
    `It is careless ___ you to leave the door unlocked.|of|for/to/in|かぎをかけずに出るなんて、あなたは不注意だ。|人の性質を表す形容詞＋of 人＋to 〜。`,
    `She has no friends ___.|to talk with|to talk/talking/talk with|彼女には話し相手の友だちがいない。|talk with friends の関係なので with が必要。`,
    `I need a chair ___.|to sit on|to sit/sitting/sit on it|私にはすわるいすが必要だ。|sit on a chair の関係なので on が必要。`,
    `The problem is ___ to solve.|hard|hardly/harder than/hardness|その問題は解くのが難しい。|S is＋形容詞＋to 〜「S は〜するのが…だ」。`,
    `She must be rich ___ such a big house.|to have|having to/have/had|そんなに大きな家を持っているなんて、彼女は金持ちにちがいない。|副詞的用法（判断の根拠）。`,
    `He hurried to the station, only ___ the train.|to miss|missing to/miss/missed|彼は駅へ急いだが、結局電車に乗り遅れた。|only to 〜「（努力したが）結局〜した」。`,
    `He left his hometown, never ___.|to return|returning to/return/returned|彼は故郷を離れ、二度と戻らなかった。|never to 〜「二度と〜しなかった」（結果）。`,
    `I am sorry ___ you waiting so long.|to have kept|keep/to keeping/having keep|長い間お待たせしてすみません。|完了不定詞 to have＋過去分詞。`,
    `The company decided ___ a new factory.|to build|building/build/built|その会社は新しい工場を建てることに決めた。|decide は to 不定詞を目的語にとる。`,
    `She refused ___ the question.|to answer|answering/answer/answered|彼女はその質問に答えることを断った。|refuse to 〜。`,
    `They expect the train ___ on time.|to arrive|arriving/arrive/arrives|彼らは電車が時間通りに着くと思っている。|expect＋O＋to 不定詞。`,
    `Would you show me how ___ this machine?|to use|using/use/used|この機械の使い方を教えてくれませんか。|how to 〜。`,
    `I don't know ___ to laugh or cry.|whether|if/that/what|笑えばよいのか泣けばよいのかわからない。|whether to 〜 or …。if は to 不定詞の前では使えない。`,
    `Needless ___, health is important.|to say|saying/say/said|言うまでもなく、健康は大切だ。|独立不定詞 needless to say「言うまでもなく」。`,
    `He is, so ___ speak, a walking dictionary.|to|for/as/of|彼はいわば生き字引だ。|so to speak「いわば」。`
  ], [
    `彼は泣くほかなかった。|He had no choice but ___ cry.|to|for/in/of|have no choice but to 〜「〜するほかない」。`,
    `彼女は約束を守ることに失敗した。|She failed ___ keep her promise.|to|in/for/at|fail to 〜「〜しない・しそこなう」。`
  ], [
    `彼女に会えて私はとてもうれしかった。|I was very glad to meet her.|副詞的用法（感情の原因）。`,
    `この川は泳ぐには危険だ。|This river is dangerous to swim in.|swim in this river の関係なので in が残る。`,
    `彼は何を言えばよいかわからなかった。|He didn't know what to say.|疑問詞＋to 不定詞。`
  ]);

  A('h-e-ger', '動名詞をとる動詞・前置詞のあとの形・慣用表現を確認しよう…', [
    `She practices ___ English every day.|speaking|to speak/speak/spoken|彼女は毎日英語を話す練習をしている。|practice 〜ing。`,
    `We should put off ___ until next week.|meeting|to meet/meet/met|会うのは来週まで延期したほうがいい。|put off（＝postpone）〜ing。`,
    `He denied ___ the window.|breaking|to break/break/broke|彼は窓を割ったことを否定した。|deny 〜ing。`,
    `I regret ___ that to her.|saying|to saying/say/said|彼女にそう言ったことを後悔している。|regret 〜ing「〜したことを後悔する」。`,
    `The house needs ___.|painting|to paint/paint/being paint|その家はペンキをぬる必要がある。|need 〜ing（＝need to be painted）「〜される必要がある」。`,
    `She is good at ___.|cooking|to cook/cook/cooked|彼女は料理が得意だ。|前置詞 at のあとは動名詞。`,
    `Thank you for ___ me.|inviting|invite/to invite/invited|招待してくれてありがとう。|Thank you for 〜ing。`,
    `He insisted on ___ the bill.|paying|pay/to pay/paid|彼は自分が勘定を払うと言い張った。|insist on 〜ing。`,
    `I can't imagine ___ without music.|living|to live/live/lived|音楽なしで暮らすなんて想像できない。|imagine 〜ing。`,
    `She spent the whole day ___ her room.|cleaning|to clean/clean/cleaned|彼女は一日中部屋の掃除をして過ごした。|spend＋時間＋〜ing。`,
    `I had difficulty ___ his house.|finding|to find/find/found|彼の家を見つけるのに苦労した。|have difficulty（trouble）(in) 〜ing。`,
    `We are considering ___ to a new house.|moving|to move/move/moved|私たちは新しい家への引っ越しを考えている。|consider 〜ing。`,
    `He is accustomed to ___ alone.|living|live/lived/lives|彼は一人で暮らすことに慣れている。|be accustomed to 〜ing。to は前置詞。`,
    `He is ashamed of ___ told a lie.|having|have/had/to have|彼はうそをついたことを恥じている。|完了動名詞 having＋過去分詞。`,
    `When it comes to ___, he is the best in our class.|singing|sing/to sing/sung|歌うことにかけては、彼がクラスで一番だ。|when it comes to 〜ing「〜のこととなると」。`,
    `The rain prevented us from ___ tennis.|playing|play/to play/played|雨のためテニスができなかった。|prevent O from 〜ing。`
  ], [
    `写真を撮ることは私の趣味だ。|___ pictures is my hobby.|Taking,To take|Take/Took/Taken|動名詞が主語。`,
    `彼女は歌うのをやめた。|She stopped ___.|singing|to sing/sing/sang|stop 〜ing。`
  ], [
    `彼は遅刻したことを謝った。|He apologized for being late.|apologize for 〜ing。`,
    `今さら彼を説得しようとしてもむだだ。|It is no use trying to persuade him now.|It is no use 〜ing。`
  ]);

  A('h-e-part', '名詞が「する」のか「される」のかを考えよう…', [
    `The people ___ in line looked tired.|waiting|waited/wait/to waiting|列に並んで待っている人たちは疲れているようだった。|現在分詞の後置修飾。`,
    `The result was ___.|surprising|surprised/surprise/surprisingly|結果は驚くべきものだった。|surprising「（人を）驚かせるような」。`,
    `He looked ___ with his new job.|satisfied|satisfying/satisfy/satisfaction|彼は新しい仕事に満足しているようだった。|satisfied「（人が）満足した」。`,
    `The long lecture was ___.|boring|bored/bore/boredom|その長い講義は退屈だった。|boring「退屈な」、bored「退屈した」。`,
    `The mountain ___ with snow is Mt. Asama.|covered|covering/covers/to cover|雪でおおわれている山は浅間山だ。|過去分詞の後置修飾。`,
    `___ tired, she went to bed early.|Feeling|Felt/Feel/To felt|疲れを感じたので、彼女は早く寝た。|分詞構文（理由）。`,
    `___ in simple English, this book is easy to read.|Written|Writing/Write/To write|やさしい英語で書かれているので、この本は読みやすい。|受け身の分詞構文（Being が省略された形）。`,
    `The train left at six, ___ Osaka at nine.|arriving in|arrived in/arrive in/to arriving|電車は6時に出発し、9時に大阪に着いた。|分詞構文（連続する動作）。`,
    `There ___ no bus, we had to walk.|being|was/is/been|バスがなかったので、歩かなければならなかった。|There is 〜 の分詞構文は There being 〜。`,
    `___ seen the movie before, I knew the ending.|Having|Have/Had/To|以前その映画を見たことがあったので、結末を知っていた。|完了形の分詞構文。`,
    `Weather ___, we will hold the event outside.|permitting|permitted/permits/to permit|天気が許せば、行事は外で行います。|weather permitting「天気が許せば」。`,
    `She was sitting with tears ___ down her face.|running|run/ran/to run|彼女は涙を流しながらすわっていた。|付帯状況 with＋O＋現在分詞（涙が流れている）。`,
    `I couldn't make myself ___ in English.|understood|understand/understanding/to understand|私は英語で自分の言いたいことを伝えられなかった。|make oneself understood「自分の言うことをわかってもらう」。`,
    `Strictly ___, this is not correct.|speaking|spoken/speak/to speak|厳密に言えば、これは正しくない。|strictly speaking「厳密に言えば」。`,
    `I smelled something ___ in the kitchen.|burning|burned to/burns/to burn|台所で何かがこげているにおいがした。|smell＋O＋〜ing。`
  ], [
    `盗まれた自転車が公園で見つかった。|The ___ bike was found in the park.|stolen|stealing/steal/stole|過去分詞の前置修飾。`,
    `その話はとても退屈だったので、みんな退屈していた。|The story was so dull that everyone was ___.|bored|boring/bore/bores|bored「（人が）退屈した」。`,
    `手をふっている男性は私の先生だ。|The man ___ his hand is my teacher.|waving|waved/wave/waves|現在分詞の後置修飾。`
  ], [
    `これは10年前に撮られた写真だ。|This is a picture taken ten years ago.|過去分詞の後置修飾。`,
    `彼女は犬を後ろに従えて歩いていた。|She was walking with her dog following her.|with＋O＋現在分詞。`
  ]);

  A('h-e-rel', '関係詞のあとの文に「足りないもの」があるかを確かめよう…', [
    `The boy ___ you met yesterday is my cousin.|that|whose/what/which|あなたが昨日会った少年は私のいとこだ。|目的格の関係代名詞（人）。that・who(m) を使う。`,
    `She has two sons, ___ are doctors.|both of whom|both of them/both of which/who both of|彼女には息子が2人いて、2人とも医者だ。|前置詞＋whom。them だと接続詞が必要になる。`,
    `This is the village ___ my mother grew up.|where|which/what/whose|ここは母が育った村だ。|grow up は自動詞なので関係副詞 where。`,
    `Is there anything ___ I can do for you?|that|what/who/whose|何か私にできることはありますか。|先行詞が anything のときは、that がよく使われる。`,
    `All you have to ___ is wait here.|do|doing/done/be|あなたはここで待ちさえすればよい。|All (that) you have to do is (to) 〜。`,
    `He gave me ___ money he had.|what|which/that/whose|彼は持っているお金を全部私にくれた。|what＋名詞「〜するすべての」。`,
    `Reading is to the mind ___ food is to the body.|what|which/that/how|読書と心の関係は、食べ物と体の関係と同じだ。|A is to B what C is to D「A と B の関係は C と D の関係と同じ」。`,
    `She is ___ is called a genius.|what|which/that/who|彼女はいわゆる天才だ。|what is called（what we call）「いわゆる」。`,
    `The house, the roof ___ is blue, is ours.|of which|which/whose/of that|屋根が青いその家は、私たちの家だ。|the roof of which ＝ whose roof。`,
    `He was late, ___ is often the case with him.|as|that/what/it|彼は遅刻したが、それは彼にはよくあることだ。|as is often the case with 〜「〜にはよくあることだが」。`,
    `___ happens, I will support you.|Whatever|Whenever/However/Wherever|何が起ころうとも、私はあなたを支える。|whatever happens「何が起ころうとも」。`,
    `Give this ticket to ___ wants it.|whoever|whomever/whatever/whose|このチケットをほしい人ならだれにでもあげてください。|wants の主語なので whoever。`,
    `___ you go, I will follow you.|Wherever|Whatever/Whoever/Whichever|あなたがどこへ行こうとも、ついて行きます。|wherever「どこへ〜しようとも」。`,
    `I like the way ___ she smiles.|that|which/what/how|私は彼女の笑い方が好きだ。|the way (that) S＋V。the way how とは言わない。`,
    `The day will come ___ people can travel to Mars.|when|which/where/what|人々が火星に旅行できる日が来るだろう。|先行詞 The day と関係副詞 when が離れている。`
  ], [
    `これが私が話していた本だ。|This is the book ___ I was talking about.|that,which|what/who/whose|前置詞 about の目的語。`,
    `次の日曜日は、私がひまな日だ。|Next Sunday is the day ___ I am free.|when,that|which/where/what|時の関係副詞。`,
    `今の私があるのは母のおかげだ。|My mother has made me ___ I am.|what,who|that/which/how|what S is「今の S」。`
  ], [
    `私は、母親がフランス人である少年に会った。|I met a boy whose mother is French.|所有格の関係代名詞 whose。`,
    `あなたが興味を持っていることを話してください。|Tell me about what you are interested in.|what＝先行詞をふくむ関係代名詞。`
  ]);

  A('h-e-comp', '比べているもの・差・倍数・慣用表現に注目しよう…', [
    `He is ___ taller than his brother.|far|very/so/most|彼は弟よりはるかに背が高い。|比較級の強調は far・much・even・still など。`,
    `The climate of Japan is milder than ___ of Russia.|that|it/this/one|日本の気候はロシアの気候より温暖だ。|比べるものをそろえる：the climate → that。`,
    `She is the ___ of the two sisters.|taller|tallest/tall/most tall|彼女は2人の姉妹のうち背が高いほうだ。|the＋比較級＋of the two「2つのうち〜なほう」。`,
    `I like him all the ___ for his faults.|better|best/good/well|欠点があるからこそ、いっそう彼が好きだ。|all the＋比較級＋for 〜「〜だからいっそう…」。`,
    `This book is ___ more interesting than that one.|even|very/so/more|この本はあの本よりさらにおもしろい。|even＋比較級「さらに〜」。`,
    `She is not so much a teacher ___ a friend.|as|than/but/like|彼女は先生というよりむしろ友だちだ。|not so much A as B「A というよりむしろ B」。`,
    `A whale is no ___ a fish than a horse is.|more|less/better/most|馬が魚でないのと同様に、クジラも魚ではない。|A is no more B than C is D「C が D でないのと同様に A は B でない」。`,
    `He knows ___ than to do such a thing.|better|more well/best/good|彼はそんなことをするほどばかではない。|know better than to 〜「〜しないだけの分別がある」。`,
    `I have ___ books as you.|as many|as much/more/so many than|私はあなたと同じくらい多くの本を持っている。|as many＋複数名詞＋as。`,
    `This box is ___ of the three.|the heaviest|heavier/heavy/the most heavy|この箱は3つの中で一番重い。|3つ以上なら最上級。`,
    `She sings ___ of all the students.|best|better/good/most well|彼女は全生徒の中で一番上手に歌う。|副詞 well の最上級 best。`,
    `This is the second ___ lake in Japan.|largest|larger/large/most large|これは日本で2番目に大きい湖だ。|the＋序数＋最上級「〜番目に…」。`,
    `He is one of the most famous ___ in the world.|scientists|scientist/a scientist/science|彼は世界で最も有名な科学者の1人だ。|one of the＋最上級＋複数名詞。`,
    `At ___, one hundred people were at the party.|least|less/little/last|少なくとも100人がパーティーにいた。|at least「少なくとも」。`,
    `He is junior ___ me by two years.|to|than/from/of|彼は私より2歳年下だ。|junior to 〜（than は使わない）。`,
    `The sooner you start, the ___ you will finish.|earlier|earliest/early/more early|早く始めれば始めるほど、早く終わる。|The＋比較級, the＋比較級。`
  ], [
    `私の部屋はあなたの部屋の半分の広さだ。|My room is ___ as large as yours.|half|twice/much/less|half as＋原級＋as「半分の〜」。`,
    `彼は以前ほど忙しくない。|He is ___ busy than before.|less|more/least/not|less＋原級＋than「〜ほど…でない」。`
  ], [
    `時間ほど貴重なものはない。|Nothing is as precious as time.|Nothing is as＋原級＋as 〜（最上級の意味）。`,
    `彼女は見た目よりずっと若い。|She is much younger than she looks.|比較級の強調 much。`
  ]);

  A('h-e-subj', '「事実とはちがうこと」を、時制をずらして表そう…', [
    `If I ___ his address, I would write to him.|knew|know/will know/have known|彼の住所を知っていれば、手紙を書くのに。|仮定法過去。`,
    `If he had worked harder, he ___ the exam.|could have passed|can pass/could pass/passed|もっと努力していれば、彼は試験に合格できただろうに。|仮定法過去完了：could have＋過去分詞。`,
    `What would you do if you ___ one million yen?|had|have/will have/have had|もし100万円あったら、あなたはどうしますか。|仮定法過去。`,
    `I wish I ___ swim like a dolphin.|could|can/will/may|イルカのように泳げたらいいのになあ。|I wish＋仮定法過去。`,
    `I wish you ___ there with us yesterday.|had been|were/have been/are|昨日あなたも私たちといっしょにそこにいたらよかったのに。|I wish＋仮定法過去完了。`,
    `He treats me as if I ___ a child.|were|am/be/have been|彼は私をまるで子どものようにあつかう。|as if＋仮定法過去。`,
    `___ for the rain, we would have enjoyed the picnic.|But|If/Because/Had|雨が降らなかったら、ピクニックを楽しめただろうに。|But for 〜（＝Without 〜）「〜がなければ」。`,
    `With a little more time, I ___ the work.|could have finished|can finish/finish/have finished|もう少し時間があったら、その仕事を終えられただろう。|With 〜「〜があれば」が if 節の代わり。`,
    `I took a taxi; otherwise I ___ the train.|would have missed|will miss/miss/had missed|タクシーに乗った。そうしなければ電車に乗り遅れていただろう。|otherwise「そうでなければ」＝If I had not taken a taxi。`,
    `It is high time you ___ working.|started|start/will start/have started|あなたはもう働き始めてもいいころだ。|It is high time＋仮定法過去。`,
    `___ you should have any questions, please ask me.|If|Unless/Though/That|万一質問があれば、私に聞いてください。|If S should 〜「万一〜なら」。`,
    `___ she been there, she would have helped us.|Had|If/Should/Were|彼女がそこにいたなら、私たちを助けてくれただろう。|if の省略による倒置：Had she been there＝If she had been there。`,
    `If the sun ___ to disappear, all living things would die.|were|is/will/has|もし太陽が消えるようなことがあれば、すべての生き物は死ぬだろう。|If S were to 〜。`,
    `He speaks English as if he ___ an American.|were|is/will be/has been|彼はまるでアメリカ人のように英語を話す。|as if＋仮定法過去。`
  ], [
    `もっとお金を持っていたら、それを買えたのに。|If I had ___ more money, I could have bought it.|had|have/has/having|仮定法過去完了 had had。`,
    `あなたが今ここにいてくれたらなあ。|I wish you ___ here now.|were|are/be/have been|I wish＋仮定法過去。`,
    `もし私があなたの立場なら、同じことをするだろう。|If I were in your place, I ___ do the same thing.|would|will/am/had|仮定法過去の主節。`
  ], [
    `もし翼があったら、あなたのところへ飛んで行くのに。|If I had wings, I would fly to you.|仮定法過去。`,
    `もっと早く家を出ていたら、遅刻しなかっただろう。|If I had left home earlier, I would not have been late.|仮定法過去完了。`,
    `もし雨が降っていなければ、散歩に行くのに。|If it were not raining, I would go for a walk.|仮定法過去（今の事実に反する）。`
  ]);

  A('h-e-neg', '「全部ではない」のか「まったくない」のかを区別しよう…', [
    `I don't like ___ of these two pictures.|either|both/neither/none|私はこの2枚の絵のどちらも好きではない。|not … either「どちらも〜ない」（＝neither）。not both なら「両方とも好きなわけではない」。`,
    `___ of the three answers is correct.|None|Neither/Either/No|3つの答えのどれも正しくない。|3つ以上なら none、2つなら neither。`,
    `I have ___ seen a panda.|never|ever/not ever since/any|私はパンダを一度も見たことがない。|never「一度も〜ない」。`,
    `I don't know both of them. I know ___ of them.|only one|both/none/two|両方とも知っているわけではない。片方だけ知っている。|not both は部分否定「両方とも〜というわけではない」。`,
    `He has already finished it, ___ he?|hasn't|doesn't/isn't/didn't|彼はもうそれを終えましたよね。|現在完了の付加疑問は hasn't（haven't）。`,
    `There is a post office near here, ___ there?|isn't|is/doesn't/aren't|この近くに郵便局がありますよね。|There is 〜 の付加疑問は isn't there?`,
    `Tom can speak Japanese, ___ he?|can't|can/doesn't/isn't|トムは日本語を話せますよね。|助動詞の付加疑問。`,
    `I wonder ___ this bag is.|whose|who/whom/what of|このかばんはだれのものだろうか。|間接疑問：whose「だれのもの」。`,
    `Tell me how long ___ to get there.|it takes|does it take/takes it/it does take|そこまでどのくらい時間がかかるか教えてください。|間接疑問の語順（S＋V）。`,
    `He asked me where ___.|I lived|did I live/do I live/lived I|彼は私にどこに住んでいるのかたずねた。|疑問詞の疑問文の間接話法：疑問詞＋S＋V、時制の一致。`,
    `She said, "I will come tomorrow." → She said that she would come ___.|the next day|tomorrow/yesterday/the day before|彼女は翌日来ると言った。|間接話法では tomorrow → the next（following）day。`,
    `Our teacher told us that water ___ at 0℃.|freezes|froze/had frozen/was frozen|先生は、水は0℃でこおると教えてくれた。|変わらない真理は時制の一致を受けない。`,
    `He ordered them ___ there.|to stay|stay/staying/stayed|彼は彼らにそこにいるように命じた。|命令文の間接話法：order・tell＋O＋to 〜。`,
    `She is ___ no means stupid.|by|in/of/for|彼女は決しておろかではない。|by no means「決して〜ない」。`,
    `It will not be ___ before he comes back.|long|soon/far/early|彼はまもなく戻ってくるだろう。|It will not be long before 〜「まもなく〜するだろう」。`
  ], [
    `ここにいる人はだれも彼を知らない。|___ here knows him.|Nobody|Anybody/Somebody/Everybody|nobody「だれも〜ない」。`,
    `彼女はめったに怒らない。|She ___ gets angry.|seldom,rarely|often/usually/always|準否定語。`,
    `あなたは昨日ここに来ませんでしたよね。|You didn't come here yesterday, ___ you?|did|didn't/do/were|否定文には肯定の付加疑問。`
  ], [
    `これがだれの本か知っていますか。|Do you know whose book this is?|間接疑問の語順。`,
    `彼は私にいつ出発するのかとたずねた。|He asked me when I would leave.|間接話法・時制の一致。`
  ]);

  A('h-e-noun', '数えられるかどうか、名詞か文かを見分けよう…', [
    `There is ___ in this room.|too much furniture|too many furniture/too many furnitures/a lot furniture|この部屋には家具が多すぎる。|furniture は数えられない名詞なので much。`,
    `I had two ___ of coffee this morning.|cups|cup/glass/piece|今朝コーヒーを2杯飲んだ。|数えられない名詞は容器などで数える。`,
    `Mathematics ___ my favorite subject.|is|are/were/have|数学は私の大好きな教科だ。|学問名は形が複数でも単数あつかい。`,
    `The police ___ looking for the man.|are|is/was/has been|警察はその男をさがしている。|the police は複数あつかい。`,
    `Each of the students ___ a tablet.|has|have/are having/having|生徒はそれぞれタブレットを持っている。|each は単数あつかい。`,
    `Ten kilometers ___ a long way to walk.|is|are/were/have been|10キロは歩くには長い道のりだ。|距離・時間・金額は1つのまとまりと考えて単数あつかい。`,
    `The rich ___ not always happy.|are|is/has/does|金持ちがいつも幸せとは限らない。|the＋形容詞「〜な人々」は複数あつかい。`,
    `She took me ___ the hand.|by|in/with/at|彼女は私の手をとった。|take＋人＋by the＋体の部分。`,
    `Eggs are sold by ___.|the dozen|dozen/a dozen/dozens|卵はダース単位で売られている。|by the＋単位「〜単位で」。`,
    `He enjoyed ___ at the party.|himself|him/his/he|彼はパーティーで楽しく過ごした。|enjoy oneself「楽しく過ごす」。`,
    `It is ___ that he will win.|certain|surely/sure of/certainly|彼が勝つことは確かだ。|It is certain that 〜。sure は It を主語にしてこの形では使わない。`,
    `He was absent ___ school yesterday.|from|in/at/of|彼は昨日学校を休んだ。|be absent from 〜。`,
    `There is a bridge ___ the river.|over|into/of/among|川に橋がかかっている。|over「〜の上をこえて」。`,
    `The secret is ___ you and me.|between|among/in/with|その秘密はあなたと私だけのものだ。|2つの間は between、3つ以上は among。`,
    `We arrived ___ Tokyo Station at noon.|at|to/in to/on|私たちは正午に東京駅に着いた。|arrive at＋地点（駅など）、in＋広い場所。`,
    `___ you are here, let's begin.|Now that|So that/Even if/Unless|あなたが来たからには、始めましょう。|now that 〜「今や〜なので」。`,
    `___ I know, he is not married.|As far as|As long as/As soon as/As well as|私の知るかぎり、彼は結婚していない。|as far as「〜するかぎりでは（範囲）」、as long as「〜するかぎりは（条件）」。`,
    `You can go out ___ you come back by six.|as long as|as far as/as soon as/even though|6時までに帰ってくるなら、出かけてもいいよ。|as long as「〜しさえすれば（条件）」。`,
    `He was ___ tired that he couldn't walk.|so|such/too/very|彼はとても疲れていたので歩けなかった。|so＋形容詞＋that …。`,
    `It was ___ a hot day that we went swimming.|such|so/very/too|とても暑い日だったので、泳ぎに行った。|such＋(a)＋形容詞＋名詞＋that …。`
  ], [
    `私は紙を1枚必要としている。|I need a ___ of paper.|sheet,piece|cup/slice/pair|a sheet（piece）of paper。`,
    `彼は病気にもかかわらず出かけた。|He went out in ___ of his illness.|spite|space/front/case|in spite of＋名詞。`
  ], [
    `雨がふらないかぎり、試合は行われる。|The game will be held unless it rains.|unless「〜しないかぎり」（＝if … not）。`,
    `彼女も彼女の妹もここにいない。|Neither she nor her sister is here.|neither A nor B：動詞は B に合わせる。`
  ]);

  A('h-e-special', '文の頭に注目。強調・倒置・無生物主語を見ぬこう…', [
    `It was ___ that I lost my wallet.|yesterday|in yesterday/on yesterday/at yesterday|私が財布をなくしたのは昨日だった。|強調構文で副詞 yesterday を強調。`,
    `Who was it ___ told you the story?|that|what/which one/when|その話をあなたにしたのは、いったいだれだったのですか。|疑問詞の強調構文：疑問詞＋is it that …?`,
    `Not only ___ English, but she also speaks French.|does she speak|she speaks/speaks she/she does speak|彼女は英語を話すだけでなく、フランス語も話す。|Not only が文頭 → 倒置。`,
    `Under no circumstances ___ open this door.|should you|you should/you may/do you should|どんなことがあっても、このドアを開けてはならない。|否定の副詞句が文頭 → 倒置。`,
    `Among the guests ___ a famous actor.|was|were/has/did|客の中に有名な俳優がいた。|場所を表す語句＋V＋S の倒置。`,
    `She did ___ to the meeting, but she said nothing.|come|came/comes/coming|彼女は確かに会議に来たが、何も言わなかった。|動詞の強調 did＋原形。`,
    `The bad weather ___ us to cancel the trip.|forced|made/let/prevented|悪天候のため、旅行を中止せざるをえなかった。|force＋O＋to 〜（無生物主語）。`,
    `His pride did not ___ him to ask for help.|allow|let/make/stop|彼はプライドが高くて助けを求められなかった。|allow＋O＋to 〜（無生物主語）。`,
    `The money ___ me to study abroad.|enabled|made/let/had|そのお金のおかげで留学できた。|enable＋O＋to 〜「O が〜できるようにする」。`,
    `This medicine will ___ you feel better.|make|cause/enable/force|この薬を飲めば気分がよくなるでしょう。|make＋O＋原形（無生物主語）。`,
    `The newspaper ___ that there was a big fire.|says|tells to/speaks/is told|新聞によると、大きな火事があったそうだ。|The newspaper says that 〜「新聞によると〜」。`,
    `Correct errors, if ___.|any|some/ever/not|誤りがあれば、直しなさい。|if any「もしあれば」。`,
    `He seldom, if ___, watches TV.|ever|any/never/not|彼がテレビを見ることは、たとえあるとしてもめったにない。|seldom, if ever「たとえあるにしても、めったに〜ない」。`,
    `"Will it rain tomorrow?" "I hope ___."|not|no/don't/it isn't|「明日は雨かな」「降らないといいね」|I hope not.（＝I hope it will not rain.）`,
    `I bought the bag, ___ I had wanted for a long time.|which|that/what/who|私はそのかばんを買ったが、それは長い間ほしかったものだ。|挿入・補足の関係代名詞（非制限用法）。`
  ], [
    `「私はおなかがすいていない」「私もです」|"I'm not hungry." "Neither ___ I."|am|do/have/not|Neither＋be 動詞＋S。`,
    `10分歩くと湖に着いた。|Ten minutes' walk ___ me to the lake.|brought,took|came/went/arrived|無生物主語。`,
    `彼がその試合に勝ったのは1998年だった。|It was in 1998 ___ he won the game.|that|which/what/who|強調構文。`
  ], [
    `大切なのはあなたが最善をつくすことだ。|What is important is that you do your best.|What is … is that 〜「…なのは〜だ」。`,
    `私は一度も彼にうそをついたことがない。|Never have I told him a lie.|否定語が文頭 → 倒置。`
  ]);

  const WORDS2 = [['abandon', '捨てる・あきらめる'], ['accurate', '正確な'], ['affect', '影響を与える（動詞）'], ['approach', '近づく・取り組み方'], ['atmosphere', '大気・雰囲気'], ['attempt', '試みる・試み'], ['aware', '気づいている'], ['behavior', 'ふるまい・行動'], ['characteristic', '特徴・特徴的な'], ['circumstance', '状況・事情'],
    ['community', '地域社会・共同体'], ['complicated', '複雑な'], ['concentrate', '集中する'], ['conclusion', '結論'], ['conscious', '意識している'], ['crucial', '決定的に重要な'], ['define', '定義する'], ['depend', '頼る・〜次第である'], ['emphasize', '強調する'], ['encourage', '励ます'],
    ['establish', '設立する・確立する'], ['estimate', '見積もる'], ['exist', '存在する'], ['familiar', 'よく知られた・なじみのある'], ['function', '機能・働き'], ['global', '地球全体の'], ['hesitate', 'ためらう'], ['ignore', '無視する'], ['improve', '改善する・よくなる'], ['independent', '独立した・自立した'],
    ['influence', '影響（名詞）・影響を及ぼす'], ['inform', '知らせる'], ['involve', '巻きこむ・関係させる'], ['lack', '不足・欠けている'], ['method', '方法'], ['necessary', '必要な'], ['observe', '観察する'], ['patient', 'がまん強い・患者'], ['policy', '政策・方針'], ['population', '人口'],
    ['positive', '積極的な・肯定的な'], ['predict', '予測する'], ['prove', '証明する'], ['recognize', '見てそれとわかる・認める'], ['reject', '拒絶する'], ['responsible', '責任がある'], ['satisfy', '満足させる'], ['specific', '具体的な・特定の'], ['variety', '多様性・種類'], ['willing', '〜する気がある']];
  const IDIOMS2 = [['call off', '〜を中止する'], ['get over', '〜を乗りこえる・（病気など）から回復する'], ['look after', '〜の世話をする'], ['look for', '〜をさがす'], ['look into', '〜を調査する'], ['take over', '〜を引き継ぐ'], ['take off', '（服など）を脱ぐ・離陸する'], ['turn up', '現れる・（音量）を上げる'], ['bring about', '〜を引き起こす'], ['bring up', '〜を育てる'],
    ['catch up with', '〜に追いつく'], ['keep up with', '〜に遅れずについて行く'], ['do away with', '〜を廃止する'], ['get rid of', '〜を取り除く'], ['pay attention to', '〜に注意を払う'], ['take advantage of', '〜を利用する'], ['make sense', '意味が通じる'], ['be fond of', '〜が好きである'], ['be aware of', '〜に気づいている'], ['be familiar with', '〜をよく知っている'],
    ['be based on', '〜に基づいている'], ['on the contrary', 'それどころか'], ['in advance', '前もって'], ['for the time being', '当分の間'], ['sooner or later', '遅かれ早かれ'], ['as a matter of fact', '実を言うと'], ['by all means', 'ぜひとも'], ['on behalf of', '〜を代表して・〜のために'], ['in terms of', '〜の観点から'], ['at the expense of', '〜を犠牲にして']];
  SG.HS.more('en', 'h-e-vocab', { hint: '単語は意味とつづりをセットで覚えよう…', facts: vocab(WORDS2, '重要単語').concat(vocab(IDIOMS2, '重要熟語')) });

  const PASS2 = [
    [`Have you ever wondered why the sky is blue? Sunlight looks white, but it is actually made up of many colors, like the ones we see in a rainbow. When sunlight enters the air around the earth, it hits tiny gas molecules and is scattered in all directions. Blue light is scattered much more than red light. That is why we see blue wherever we look in the sky during the day. In the evening, however, sunlight has to travel through more air to reach us. Most of the blue light is lost on the way, so the sky near the sun looks red or orange.`, [
      ['太陽の光について、本文の内容と合うものはどれか。', '白く見えるが、実際には多くの色からできている', ['青い光だけでできている', '赤い光は地球に届かない', '夜になると色が増える']],
      ['昼間の空が青く見えるのはなぜか。', '青い光のほうが赤い光よりずっと多く散らばるから', ['海の色が空にうつるから', '空気そのものが青いから', '赤い光が太陽から出ていないから']],
      ['夕方の空が赤く見える理由として、本文に書かれているものはどれか。', '光が通る空気の層が長くなり、青い光の多くが途中で失われるから', ['太陽の温度が下がるから', '空気中の水蒸気が赤くなるから', '赤い光が新しく作られるから']]]],
    [`When Mika joined the school volunteer club, she was too shy to talk to strangers. Her first job was to visit a home for elderly people every Saturday. At first, she just stood in the corner and watched. One day, an old man asked her to play Japanese chess with him. She did not know the rules, so he taught her patiently. Week after week, they played together and talked about his younger days. A year later, Mika gave a speech about her experience in front of the whole school. "I thought I was there to help them," she said, "but in fact, they helped me."`, [
      ['クラブに入ったばかりのころのミカは、どのような様子だったか。', '知らない人と話せないほど内気だった', ['だれとでもすぐに話した', '将棋がとても強かった', 'お年寄りのことが苦手で行かなかった']],
      ['ミカとおじいさんが親しくなったきっかけは何か。', 'おじいさんが将棋にさそってくれたこと', ['ミカがスピーチをしたこと', 'ミカが歌を歌ったこと', 'おじいさんが学校に来たこと']],
      ['ミカがスピーチで最も伝えたかったことはどれか。', '助けるつもりが、自分のほうが助けられていた', ['将棋のルールは難しい', 'ボランティアは一人でするべきだ', 'お年寄りは昔の話をしたがらない']]]],
    [`The number of convenience stores that close late at night is slowly growing in Japan. For many years, being open 24 hours a day was their biggest selling point. However, it has become harder to find people who will work late at night, and wages have gone up. In addition, keeping the lights and air conditioners on uses a lot of electricity. Some customers say that they will miss the late-night service. On the other hand, others think that shorter hours are better for workers and for the environment.`, [
      ['深夜に閉まるコンビニが増えている理由として、本文に書かれていないものはどれか。', '深夜の客がまったくいなくなったこと', ['深夜に働く人を見つけにくくなったこと', '賃金が上がったこと', '多くの電気を使うこと']],
      ['かつてコンビニの一番の売りは何だったか。', '24時間開いていること', ['値段が安いこと', '駐車場が広いこと', '料理を店で作ること']],
      ['営業時間が短くなることに賛成する人の考えはどれか。', '働く人にも環境にもよい', ['商品の値段が下がる', '店の数が増える', '夜の町が明るくなる']]]],
    [`Subject: Change of Schedule\nDear members of the English Club,\nOur next meeting was planned for Wednesday, June 5, but the classroom will be used for another event that day. Therefore, we have decided to meet on Friday, June 7, at 4:00 p.m. in Room 302 instead. We will practice for the speech contest, so please bring your script. If you cannot attend, please reply to this email by Tuesday.\nThank you,\nAya Mori`, [
      ['このメールの主な目的は何か。', '集まりの日程の変更を知らせること', ['スピーチ大会の結果を伝えること', '新しい部員を集めること', '教室の掃除をたのむこと']],
      ['集まりの日が変わったのはなぜか。', '教室がほかの行事で使われるから', ['先生が病気だから', '天気が悪いから', '参加者が少ないから']],
      ['出席できない人は何をするように言われているか。', '火曜日までに返信する', ['金曜日に電話する', '原稿を提出する', '302教室に行く']]]],
    [`Bees are small, but they do an important job for humans. When a bee visits a flower to collect food, pollen sticks to its body and is carried to the next flower. Thanks to this, plants can produce fruit and seeds. It is said that many of the crops we eat depend on insects such as bees. In recent years, however, the number of bees has been decreasing in some parts of the world. Scientists think that the use of chemicals, disease, and the loss of flowers may be the causes. Planting flowers in our gardens is one thing we can do to help them.`, [
      ['ハチが人間にとって大切な仕事をしているといえるのは、なぜか。', '花粉を運んで、植物が実や種をつけるのを助けるから', ['畑の害虫を全部食べるから', '花を新しく植えるから', '人に危険を知らせるから']],
      ['ハチが減っている原因として、本文で挙げられていないものはどれか。', '人がハチを食べること', ['化学薬品の使用', '病気', '花が減ったこと']],
      ['筆者がすすめている、私たちにできることは何か。', '庭に花を植えること', ['ハチを家で飼うこと', '作物を食べないこと', 'はちみつを買わないこと']]]]
  ];
  const TRANS2 = [
    ['It is no use crying over spilt milk.', '過ぎたことを悔やんでもしかたがない。', ['こぼしたミルクはふくべきだ。', '泣く子にはミルクを飲ませるとよい。', 'ミルクをこぼすと、だれでも泣く。'], 'It is no use 〜ing「〜してもむだだ」'],
    ['He was too proud to admit his mistake.', '彼はプライドが高すぎて、自分の誤りを認められなかった。', ['彼は自分の誤りを認めたことを誇りに思った。', '彼は誤りを認めるほど立派だった。', '彼は誇りをもって誤りを正した。'], 'too 〜 to …'],
    ['You cannot be too careful in choosing your friends.', '友だちを選ぶときは、いくら注意してもしすぎることはない。', ['友だちを選ぶときに、注意しすぎてはいけない。', '注意深い友だちを選ぶことはできない。', '友だちを選ぶのに、注意はいらない。'], 'cannot be too 〜「いくら〜してもしすぎることはない」'],
    ['It will not be long before spring comes.', 'まもなく春が来るだろう。', ['春が来るのは、ずっと先だろう。', '春は長く続かないだろう。', '春が来る前は長くない。'], 'It will not be long before 〜「まもなく〜するだろう」'],
    ['A little more patience would have made him successful.', 'もう少しがまん強ければ、彼は成功していただろう。', ['少しのがまんで、彼は成功した。', '彼はがまんしたのに、成功しなかった。', '彼は成功するために、がまんしなかった。'], '主語に「もし〜なら」の意味がふくまれる仮定法過去完了'],
    ['She is the last person to tell a lie.', '彼女は決してうそをつくような人ではない。', ['彼女は最後にうそをついた人だ。', '彼女はうそをつく最後の機会をのがした。', '彼女だけが最後までうそをついていた。'], 'the last person to 〜「最も〜しそうにない人」'],
    ['All you have to do is press this button.', 'あなたはこのボタンを押すだけでよい。', ['あなたはすべてのボタンを押さなければならない。', 'このボタンを押したら、すべてが終わる。', 'あなたがしなければならないことは、まだたくさんある。'], 'All you have to do is 〜「〜しさえすればよい」'],
    ['Whether you like it or not, you must do it.', '好むと好まざるとにかかわらず、あなたはそれをしなければならない。', ['あなたがそれを好きなら、しなければならない。', 'あなたはそれが好きかどうかを決めなければならない。', 'それをすれば、好きかどうかがわかる。'], 'whether A or not「A であろうとなかろうと」'],
    ['Nothing gives me more pleasure than listening to music.', '音楽を聞くことほど楽しいことはない。', ['音楽を聞いても、何も楽しくない。', '音楽を聞くより楽しいことがたくさんある。', '楽しい音楽は何もない。'], 'Nothing … 比較級 than 〜（最上級の意味）'],
    ['He had hardly finished lunch when the phone rang.', '彼が昼食を終えるとすぐに電話が鳴った。', ['電話が鳴ったので、彼は昼食を食べ終えられなかった。', '彼は電話が鳴る前に、とっくに昼食を終えていた。', '彼は昼食をほとんど食べずに電話をかけた。'], 'hardly … when 〜「…するとすぐに〜」']
  ];
  const rf = [];
  PASS2.forEach(([text, qs]) => qs.forEach(([q, a, ch]) => rf.push({ tag: '長文読解', mode: 'choice', q: `次の英文を読んで、問いに答えなさい。\n\n${text}\n\n問　${q}`, a, ch, exp: `答え：${a}` })));
  TRANS2.forEach(([en, ja, ch, pt]) => rf.push({ tag: '英文解釈', mode: 'choice', q: `次の英文の意味として最も適切なものはどれか。\n${en}`, a: ja, ch, exp: `${en}\n→ ${ja}\n${pt}` }));
  SG.HS.more('en', 'h-e-read', { hint: '問いを先に読んで、答えがありそうな文をさがそう…', facts: rf });

  SG.HS.more('en', 'h-e-comm', {
    hint: '場面と相手の言葉に合う返事を考えよう…',
    facts: [
      `A: What do you do?\nB: ___|I'm a nurse.|I'm doing fine./I'm eating lunch./Yes, I do.|A「お仕事は何ですか」B「看護師です」　What do you do? は職業をたずねる表現。`,
      `A: How do you like Japan?\nB: ___|I love it. The food is great.|By plane./Yes, I like./I came here last week.|A「日本はいかがですか」B「大好きです。食べ物がとてもおいしいです」`,
      `A: I got the first prize!\nB: ___|Congratulations!|Take care./That's too bad./Never mind.|A「1等賞をとったよ！」B「おめでとう！」`,
      `A: Excuse me. Is this seat taken?\nB: ___|No, go ahead.|Yes, please sit down./I took it home./It takes ten minutes.|A「すみません、この席は空いていますか（だれか使っていますか）」B「いいえ、どうぞ」`,
      `A: I'll have a hamburger.\nB: ___|For here or to go?|How do you do?/Where are you from?/What's the matter?|A「ハンバーガーをください」B「店内でめしあがりますか、お持ち帰りですか」`,
      `A: How long will it take to fix my phone?\nB: ___|About two hours.|Two weeks ago./It's 5,000 yen./Very often.|A「電話の修理にどのくらいかかりますか」B「2時間くらいです」`,
      `A: May I try this jacket on?\nB: ___|Certainly. The fitting room is over there.|No, I'm just looking./Yes, I will buy it./It's not my size.|A「このジャケットを試着してもいいですか」B「もちろんです。試着室はあちらです」`,
      `A: Would you mind turning down the music?\nB: ___|Oh, sorry. I'll do it right away.|Yes, I like music./No, you can't./Thank you for the music.|A「音楽の音量を下げていただけませんか」B「あ、すみません。すぐにします」`,
      `A: I've lost my passport. What should I do?\nB: ___|You should go to the police first.|You should be happy./It's very cheap./I have two passports.|A「パスポートをなくしました。どうすればいいですか」B「まず警察に行ったほうがいいですよ」`,
      `A: See you tomorrow at seven.\nB: ___|All right. Don't be late!|I saw it yesterday./It's seven years old./No, I'm not.|A「明日7時にね」B「わかった。遅れないでね！」`
    ].map(D).concat([
      `私は2つの理由でその計画に反対だ。|I am ___ the plan for two reasons.|against|for/with/from|be against 〜「〜に反対である」、be for 〜「〜に賛成である」。`,
      `さらに、それは環境にもよい。|In ___, it is good for the environment.|addition|add/more/plus|In addition「さらに」。`,
      `結論として、私たちはもっと本を読むべきだ。|In ___, we should read more books.|conclusion|conclude/end/last|In conclusion「結論として」。`,
      `その結果、多くの人がその店に来るようになった。|As a ___, many people came to the store.|result|cause/reason/fact|As a result「その結果」。`,
      `私は、スマートフォンは授業で役に立つと思う。|I ___ that smartphones are useful in class.|think,believe|thought/hope for/am thinking to|I think（believe）that 〜。`
    ].map(l => Object.assign(W(l), { tag: '英作文' })), [
      `私は若い人がもっと投票に行くべきだと思う。|I think young people should vote more often.`,
      `インターネットのおかげで、私たちは簡単に情報を得られる。|Thanks to the Internet, we can get information easily.|Thanks to 〜「〜のおかげで」。`,
      `将来、人々の役に立つ仕事がしたい。|I want to do a job that helps people in the future.`
    ].map(O))
  });
})(SG);

Object.assign(SG.LESSONS = SG.LESSONS || {}, {"h-e-bunkei":[["5つの文型","・**第1文型** S V：I run.\n・**第2文型** S V C（S ＝ C）：She is happy.\n・**第3文型** S V O：I like music.\n・**第4文型** S V O O（人に物を）：He gave me a book.\n・**第5文型** S V O C（O ＝ C）：We call him Ken.","The news made me sad.（第5文型：me ＝ sad）","C は「イコールの関係」、O は「動作の相手」だよ。"],["自動詞と他動詞","・**自動詞**：目的語をとらない（前置詞が必要）。go to, listen to, arrive at\n・**他動詞**：目的語をすぐにとる。discuss, enter, reach, marry\n・まちがえやすい：✕ discuss about → ○ discuss the plan","We reached the station.（✕ reached to）","日本語の「〜について」につられて about をつけないようにね。"],["使役動詞と知覚動詞","・**make / have / let ＋ O ＋ 原形**：O に〜させる\n・**get ＋ O ＋ to 不定詞**：O に〜してもらう\n・**see / hear / feel ＋ O ＋ 原形・〜ing**：O が〜する（している）のを見る・聞く\n・have ＋ O ＋ 過去分詞：O を〜してもらう（される）","I had my hair cut.（髪を切ってもらった）","make は「むりやり」、let は「許可して」させる感じだよ。"]],"h-e-tense":[["現在完了","・**have ＋ 過去分詞**：過去のことが今とつながっている\n・用法：**完了**（already, just）・**経験**（ever, never）・**継続**（for, since）\n・**現在完了進行形** have been 〜ing：ずっと〜し続けている\n・yesterday や 〜 ago など、過去をはっきり表す語とは使えない","I have lived here for ten years.","「いつ」がはっきりしているなら、過去形を使おう。"],["過去完了と未来完了","・**過去完了** had ＋ 過去分詞：過去のある時点までの完了・経験・継続\n・**大過去**：過去のできごとより前のこと\n・**未来完了** will have ＋ 過去分詞：未来のある時点までに〜しているだろう","When I arrived, the train had already left.","時間の線をかいて、どこが基準かを考えるとわかりやすいよ。"],["時・条件の副詞節","・**when, if, before, after, until, as soon as** などが「時・条件」を表すとき、未来のことでも**現在形**を使う\n・ただし、名詞節（〜かどうか、いつ〜か）なら will を使う","I will call you when I **arrive**.\nI don't know when he **will come**.","「〜したら」は現在形、「いつ〜するか」は will だよ。"]],"h-e-aux":[["助動詞の意味","・**must**：〜しなければならない／〜にちがいない\n・**may**：〜してもよい／〜かもしれない\n・**should**：〜すべきだ／〜のはずだ\n・**can't**：〜のはずがない\n・must not：〜してはいけない、need not：〜する必要はない","He must be tired.（疲れているにちがいない）","must not と don't have to のちがいはよく出るよ。"],["助動詞 ＋ have ＋ 過去分詞","・**must have done**：〜したにちがいない\n・**can't have done**：〜したはずがない\n・**may have done**：〜したかもしれない\n・**should have done**：〜すべきだったのに（しなかった）","You should have told me.（言ってくれればよかったのに）","過去のことを「今」推測したり後悔したりする形だよ。"],["助動詞の慣用表現","・**had better 〜**：〜したほうがよい（強めの忠告）\n・**would rather A than B**：B するよりむしろ A したい\n・**may well 〜**：〜するのももっともだ\n・**used to 〜**：以前は〜したものだ","You had better go now.","had better not の not の位置に気をつけて。"]],"h-e-pass":[["受動態の基本","・**be ＋ 過去分詞**：〜される\n・行為者は **by 〜** で表す（言わなくてよいときは省略）\n・時制は be 動詞で表す：is made / was made / has been made / will be made","This bridge was built in 1990.","主語が「する側」か「される側」かを最初に考えよう。"],["いろいろな受動態","・**進行形**の受動態：be being ＋ 過去分詞\n・**助動詞**の受動態：can be seen\n・**第4文型**：I was given a book. / A book was given to me.\n・**第5文型**：He is called Ken.","The room is being cleaned now.","「されているところ」は being を入れるよ。"],["by 以外の前置詞","・be **interested in**：〜に興味がある\n・be **surprised at**：〜におどろく\n・be **covered with**：〜でおおわれている\n・be **known to**：〜に知られている\n・be **made of**（材料）／ be **made from**（原料）","Wine is made from grapes.","見た目で材料がわかるなら of、変化していたら from だよ。"]],"h-e-inf":[["不定詞の3用法","・**名詞的用法**：〜すること（To read is fun.）\n・**形容詞的用法**：〜するための・〜すべき（something to drink）\n・**副詞的用法**：〜するために（目的）／〜して（感情の原因）","I was glad to see you.（感情の原因）","「何を修飾しているか」で用法を見分けよう。"],["形式主語と意味上の主語","・**It is 〜 to …**：…することは〜だ（It ＝ to 以下）\n・**意味上の主語**：for ＋ 人（It is hard for me to …）\n・人の性質を表す形容詞（kind, wise など）は **of ＋ 人**","It is kind of you to help me.","「人がどんな人か」を言うときは of だよ。"],["いろいろな不定詞","・**完了不定詞** to have done：述語動詞より前のこと\n・**too 〜 to …**：〜すぎて…できない\n・**〜 enough to …**：…するのに十分〜\n・**疑問詞 ＋ to**：how to swim（泳ぎ方）\n・**原形不定詞**：使役・知覚動詞のあと","He seems to have been sick.（病気だったようだ）","to have done は「1つ前の時制」を表すよ。"]],"h-e-ger":[["動名詞の基本","・**〜ing** で「〜すること」\n・主語・補語・目的語・**前置詞の目的語**になる\n・意味上の主語は、所有格か目的格で前に置く","I'm proud of **his** being a doctor.","前置詞のあとの動詞は、必ず 〜ing だよ。"],["動名詞と不定詞の使い分け","・**動名詞だけ**：enjoy, finish, mind, avoid, give up, stop\n・**不定詞だけ**：want, hope, decide, plan, promise\n・**意味が変わる**：remember 〜ing（〜したことを覚えている）／remember to 〜（忘れずに〜する）\n・stop 〜ing（〜するのをやめる）／stop to 〜（〜するために立ち止まる）","Don't forget **to call** me.","動名詞は「過去・実際にしたこと」、不定詞は「これから」のイメージ。"],["動名詞の慣用表現","・**look forward to 〜ing**：〜するのを楽しみに待つ\n・**be used to 〜ing**：〜するのに慣れている\n・**There is no 〜ing**：〜することはできない\n・**It is no use 〜ing**：〜してもむだだ\n・**feel like 〜ing**：〜したい気がする","I'm looking forward to **seeing** you.","look forward to の to は前置詞！ だから 〜ing なんだ。"]],"h-e-part":[["名詞を修飾する分詞","・**現在分詞**（〜ing）：〜している（能動）\n・**過去分詞**：〜された（受動）\n・1語なら名詞の前、2語以上なら名詞の**後ろ**\n・感情：exciting（わくわくさせる）／excited（わくわくした）","a sleeping baby / a letter written in English","「人がわくわくする」は excited。主語がわくわくさせられているんだ。"],["分詞構文","・接続詞と主語を省いて、分詞で始める文\n・意味：**時・理由・条件・譲歩・付帯状況**\n・**完了形** having done：主節より前のこと\n・否定は not を分詞の前に置く","Walking along the street, I met Ken.\n（通りを歩いていると、ケンに会った）","文脈に合わせて「〜して・〜なので・〜しながら」と訳そう。"],["付帯状況の with","・**with ＋ O ＋ 分詞**：O が〜している（された）状態で\n・O が「する」なら 〜ing、「される」なら過去分詞\n・with ＋ O ＋ 形容詞・副詞もある","He listened with his eyes **closed**.（目を閉じて）","目は「閉じられる」側だから closed だよ。"]],"h-e-rel":[["関係代名詞","・**who**（人）・**which**（物）・**that**（人・物）・**whose**（所有）\n・主格・目的格・所有格がある。目的格は**省略できる**\n・**what**：〜すること・もの（先行詞をふくむ）","This is what I wanted.（これが私のほしかったものだ）","what の前には先行詞がないのがポイントだよ。"],["関係副詞","・**where**（場所）・**when**（時）・**why**（理由）・**how**（方法）\n・関係副詞のあとは**完全な文**（S V O がそろっている）\n・the way how とは言わない（the way か how のどちらか）","This is the house where I was born.","あとが不完全な文なら関係代名詞、完全な文なら関係副詞だよ。"],["非制限用法と複合関係詞","・**コンマ ＋ which / who**：補足説明（that は使えない）\n・, which は前の文全体を受けることもある\n・**whoever**：〜する人はだれでも\n・**whatever**：〜するものは何でも／何が〜しても\n・**however ＋ 形容詞**：どんなに〜でも","However hard you try, you can't finish it today.","コンマのあとの which は「そしてそれは」と訳すとわかりやすいよ。"]],"h-e-comp":[["原級・比較級・最上級","・**as 〜 as**：同じくらい〜\n・**比較級 ＋ than**：…より〜\n・**the ＋ 最上級 ＋ in / of**：…の中でいちばん〜\n・比較級の強調は **much / far / even**（very は✕）","This is much better than that.","in は場所や集団、of は「〜の中で」（複数）だよ。"],["比較の慣用表現","・**The 比較級 〜, the 比較級 …**：〜すればするほど…\n・**比較級 and 比較級**：ますます〜\n・**no more than**：たった〜（＝ only）\n・**no less than**：〜も（＝ as much as）\n・**not so much A as B**：A というよりむしろ B","The more you read, the more you learn.","no more than は「少ない」気持ち、no less than は「多い」気持ちだよ。"],["最上級の言いかえ","・最上級 ＝ **No other 〜 is as … as A**\n・＝ **No other 〜 is 比較級 than A**\n・＝ **A is 比較級 than any other 単数名詞**\n・倍数表現：**twice as 〜 as**、three times as 〜 as","Mt. Fuji is higher than any other mountain in Japan.","any other のあとは単数形！ よく出るよ。"]],"h-e-subj":[["仮定法過去と過去完了","・**仮定法過去**：If S 過去形, S would 原形（今の事実の反対）\n・be 動詞は主語にかかわらず **were** がふつう\n・**仮定法過去完了**：If S had 過去分詞, S would have 過去分詞（過去の事実の反対）","If I were a bird, I could fly to you.","時制を1つ過去にずらすのが仮定法のサインだよ。"],["I wish と as if","・**I wish ＋ 仮定法過去**：今〜ならいいのに\n・**I wish ＋ 仮定法過去完了**：あのとき〜だったらよかったのに\n・**as if ＋ 仮定法**：まるで〜のように\n・**It is time ＋ 仮定法過去**：もう〜してもよいころだ","I wish I had more time.","I wish のあとは「かなわない願い」なんだ。"],["いろいろな仮定法","・**If it were not for 〜** ＝ **Without 〜**：〜がなければ\n・**if の省略**：Were I you… / Had I known… （倒置）\n・**混合型**：If I had studied, I would be happy now.（過去の仮定 → 今の結果）\n・**If S should 〜**：万一〜なら","Had I known the truth, I would have told you.","if を省略すると、疑問文のような語順になるよ。"]],"h-e-neg":[["部分否定と全体否定","・**部分否定**：not ＋ all / every / always / both → 「すべてが〜というわけではない」\n・**全体否定**：no, none, never, neither → 「まったく〜ない」\n・**準否定語**：hardly, scarcely（ほとんど〜ない）、seldom, rarely（めったに〜ない）","Not all students like math.（全員が好きなわけではない）","not と all がいっしょなら部分否定だよ。"],["付加疑問と間接疑問","・**付加疑問**：肯定文 → 否定の疑問、否定文 → 肯定の疑問\n・Let's 〜, shall we? ／命令文, will you?\n・**間接疑問**：疑問詞 ＋ **S ＋ V**（ふつうの語順）","Do you know where he lives?（✕ where does he live）","文の中に入った疑問文は、ふつうの語順にもどるよ。"],["話法の転換","・**直接話法** → **間接話法**：引用符をなくし、代名詞・時制・時の表現を変える\n・this → that、here → there、now → then、yesterday → the day before\n・疑問文は ask ＋ if / 疑問詞、命令文は tell ＋ 人 ＋ to 〜","He said, \"I am busy.\" → He said that he was busy.","言った時が過去なら、時制も1つ過去にずらすよ。"]],"h-e-noun":[["名詞と冠詞","・**数えられない名詞**：information, advice, furniture, news（a も複数形も✕）\n・数えるときは a piece of advice\n・**a / an**：はじめて話題にするもの、**the**：おたがいにわかっているもの\n・by bus, go to school：冠詞なし","He gave me some useful advice.","advice や information に s をつけないように気をつけて。"],["代名詞","・**one**：同じ種類の不特定のもの（it は特定のもの）\n・**another**：別のもう1つ、**the other**：（2つのうち）残りの1つ\n・**the others**：残り全部、**others**：ほかの人たち","I have two pens. One is red, and the other is blue.","残りが決まっているときは the をつけるんだ。"],["前置詞と接続詞","・時の前置詞：**at**（時刻）・**on**（日・曜日）・**in**（月・年・季節）\n・**by**（までに：期限）／**until**（までずっと：継続）\n・**during**（前置詞 ＋ 名詞）／**while**（接続詞 ＋ S V）\n・**because of**（前置詞）／**because**（接続詞）","I slept **during** the movie. / I slept **while** I was watching it.","あとが名詞なら前置詞、文なら接続詞を選ぼう。"]],"h-e-special":[["強調構文","・**It is 〜 that …**：…なのは〜だ\n・強調するものが人なら that の代わりに who も使える\n・It is と that を取り去っても文が成り立てば強調構文","It was Ken that broke the window.\n（窓を割ったのはケンだった）","形式主語の It との見分け方は「取り去ってみる」だよ。"],["倒置","・**否定語が文頭**に来ると、疑問文の語順になる\n　Never have I seen such a thing.\n・**Only ＋ 副詞（句）** が文頭でも倒置\n・**So ＋ V ＋ S**：S もそうだ／**Neither ＋ V ＋ S**：S もちがう","Little did I dream that I would win.","否定語を前に出して「強調」するときに倒置が起こるよ。"],["無生物主語と省略","・**無生物主語**：物やことがらが主語 → 「〜によって（のおかげで）…する」と訳す\n　This road will take you to the station.\n・**省略**：when 〜 などの副詞節で、S ＋ be 動詞を省くことがある（When young, …）","The news made her happy.（その知らせで彼女はうれしくなった）","無生物主語は、主語を「原因」として訳すと自然な日本語になるよ。"]],"h-e-vocab":[["単語の覚え方","・**接頭辞**：un-（否定）、re-（再び）、pre-（前に）、inter-（間）\n・**接尾辞**：-tion（名詞）、-ful（形容詞）、-ly（副詞）、-ize（動詞）\n・**派生語**をセットで：decide → decision、succeed → success / successful","international ＝ inter（間）＋ national（国の）","単語のパーツを知ると、知らない単語の意味も予想できるよ。"],["まちがえやすい単語","・**borrow**（借りる）／**lend**（貸す）\n・**rise**（上がる・自動詞）／**raise**（上げる・他動詞）\n・**lie**（横たわる）／**lay**（横たえる）\n・**economic**（経済の）／**economical**（節約になる）","Please raise your hand.","自動詞と他動詞のペアは、目的語があるかで見分けよう。"],["熟語","・**take part in**：〜に参加する\n・**put off**：〜を延期する\n・**look after**：〜の世話をする\n・**come up with**：〜を思いつく\n・**make use of**：〜を利用する","The game was put off because of the rain.","熟語は例文ごと覚えると忘れにくいよ。"]],"h-e-read":[["長文の読み方","・まず**設問**に目を通して、何をさがすか決める\n・各段落の**最初と最後の文**に要点があることが多い\n・**However, Therefore, For example** などのつなぎ言葉に注目\n・知らない単語は、前後の文脈から意味を予想する","However のあと → 筆者の主張が来やすい","一語一語訳すより、段落ごとの要点をつかもう。"],["英文解釈のコツ","・まず **S と V** を見つける\n・長い主語（関係詞・不定詞・動名詞）にまどわされない\n・**修飾語**（前置詞句・分詞・関係詞節）を（　）でくくる\n・That 〜 is … の That が接続詞のこともある","The man [who is standing there] is my uncle.\nS ＝ The man、V ＝ is","カッコでくくると、文の骨組みが見えてくるよ。"],["内容一致問題","・選択肢の**キーワード**を本文でさがし、その前後を読む\n・数字・固有名詞・**否定語**のちがいに注意\n・本文の言いかえ（パラフレーズ）が正解になることが多い","本文 \"not expensive\" → 選択肢 \"cheap\"","本文と同じ単語ばかりの選択肢は、ひっかけのこともあるよ。"]],"h-e-comm":[["会話表現","・依頼：**Could you 〜?** / **Would you mind 〜ing?**（Not at all. ＝ いいですよ）\n・提案：**Why don't we 〜?** / **How about 〜ing?**\n・あいづち：**That sounds great.** / **I see.**\n・聞き返し：**Pardon?** / **Could you say that again?**","Would you mind opening the window? ― Not at all.","Would you mind 〜? には「No」で答えるとOKの意味になるよ。"],["英作文のコツ","・日本語を**かんたんな日本語に言いかえて**から英語にする\n・知っている文型・単語で書く\n・主語と動詞の一致（三単現の s）、時制、冠詞をチェック","「雨のせいで行けなかった」→ I couldn't go because it rained.","むずかしい表現より、まちがいのない文を書くほうが点になるよ。"],["意見を書く型","・**I think (that) 〜.**（意見）\n・**First, … Second, …**（理由を2つ）\n・**For example, …**（具体例）\n・**For these reasons, …**（まとめ）","I think students should read more books. First, …","「意見 → 理由2つ → まとめ」の型で書くと、まとまりやすいよ。"]]});
